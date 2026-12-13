import { CanvasTexture, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace } from "three";

const MONO = 'Inter,system-ui,sans-serif';
const SANS = 'Inter,system-ui,sans-serif';

/* black & white pass: one-time luminance conversion, kills every tint (violet, green, orange) */
function gray(ctx, w, h) {
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
        const l = (d[i] * 0.2126 + d[i + 1] * 0.7152 + d[i + 2] * 0.0722) | 0;
        d[i] = d[i + 1] = d[i + 2] = l;
    }
    ctx.putImageData(img, 0, 0);
}

const P = {
    bg: "#1e1e1e", editor: "#1e1e1e", side: "#252526", act: "#333333", panel: "#1f1e1d",
    line: "#3c3c3c", text: "#d4d4d4", dim: "#858585", faint: "#5a5a5a",
    purple: "#0078d4", accent: "#007acc", green: "#89d185", red: "#f48771", claude: "#d97757",
};

/* ── helpers ── */
const mk = (w, h) => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    return { canvas, ctx: canvas.getContext("2d") };
};

const toTex = (canvas, aniso = 8) => {
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = aniso;
    t.minFilter = LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    return t;
};

function rrPath(ctx, x, y, w, h, r) {
    const rad = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
}
const fillRR = (ctx, x, y, w, h, r, fill) => { rrPath(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); };
const strokeRR = (ctx, x, y, w, h, r, stroke, lw = 1) => { rrPath(ctx, x, y, w, h, r); ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); };
const circle = (ctx, x, y, r, fill) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); };

function txt(ctx, s, x, y, font, color, align = "left") {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(s, x, y);
}

function wrap(ctx, s, maxW) {
    const lines = [];
    let cur = "";
    for (const w of s.split(" ")) {
        const t = cur ? `${cur} ${w}` : w;
        if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
    }
    if (cur) lines.push(cur);
    return lines;
}

function spark(ctx, cx, cy, r, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.5, r * 0.2);
    ctx.lineCap = "round";
    for (let i = 0; i < 8; i += 1) {
        const a = (i * Math.PI) / 4;
        const long = i % 2 === 0 ? 1 : 0.78;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r * 0.22, cy + Math.sin(a) * r * 0.22);
        ctx.lineTo(cx + Math.cos(a) * r * long, cy + Math.sin(a) * r * long);
        ctx.stroke();
    }
    ctx.lineCap = "butt";
}

const pad2 = (n) => String(n).padStart(2, "0");
const clock = (offsetMin = 0) => {
    const d = new Date(Date.now() - offsetMin * 60000);
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};

/* ── tiny JS/JSX tokenizer for the editor ── */
const KW = new Set(["import", "from", "export", "default", "function", "const", "let", "return", "new", "if", "else"]);
const CTRL = new Set(["import", "from", "export", "default", "return", "if", "else"]);
const SYN = { kw: "#569cd6", ctrl: "#c586c0", str: "#ce9178", fn: "#dcdcaa", num: "#b5cea8", type: "#4ec9b0", prop: "#9cdcfe", tag: "#569cd6", cmt: "#6a9955", punc: "#cccccc", id: "#9cdcfe" };
function tokenize(line) {
    const re = /(\/\/.*$)|("(?:[^"\\]|\\.)*")|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|(\s+)|(.)/g;
    const out = [];
    let m;
    let prev = "";
    while ((m = re.exec(line))) {
        const [t, cm, str, num, id, ws] = m;
        let c = SYN.punc;
        if (cm) c = SYN.cmt;
        else if (str) c = SYN.str;
        else if (num) c = SYN.num;
        else if (id) {
            const next = line[re.lastIndex] || "";
            if (KW.has(id)) c = CTRL.has(id) ? SYN.ctrl : SYN.kw;
            else if (prev === "<" || prev === "/") c = SYN.tag;
            else if (next === "(") c = SYN.fn;
            else if (prev === ".") c = SYN.prop;
            else if (/^[A-Z]/.test(id)) c = SYN.type;
            else c = SYN.id;
        }
        out.push([t, c]);
        if (!ws) prev = t;
    }
    return out;
}

const CODE = [
    'import { useLayoutEffect, useRef } from "react";',
    'import gsap from "gsap";',
    'import { SplitText } from "gsap/SplitText";',
    "",
    "gsap.registerPlugin(SplitText);",
    "",
    "export default function Hero({ title }) {",
    "  const root = useRef(null);",
    "",
    "  useLayoutEffect(() => {",
    "    const ctx = gsap.context(() => {",
    '      const s = SplitText.create(".title", { type: "lines" });',
    "      gsap.from(s.lines, {",
    "        yPercent: 110,",
    "        stagger: 0.08,",
    "        duration: 0.9,",
    '        ease: "expo.out",',
    "      });",
    "    }, root);",
    "    return () => ctx.revert();",
    "  }, []);",
    "",
    '  return <h1 ref={root} className="title">{title}</h1>;',
    "}",
];

/* ─────────────────────────────────────────────
   MacBook screen: VS Code + terminal + Claude Code panel
───────────────────────────────────────────── */
function paintIDE(ctx, carets) {
    const W = 1536;
    const H = 998;
    carets.length = 0;
    ctx.fillStyle = P.editor;
    ctx.fillRect(0, 0, W, H);

    /* title bar */
    ctx.fillStyle = P.act;
    ctx.fillRect(0, 0, W, 40);
    [["#ff5f57", 24], ["#febc2e", 46], ["#28c840", 68]].forEach(([c, x]) => circle(ctx, x, 20, 6, c));
    txt(ctx, "File    Edit    Selection    View    Go    Run    Terminal", 100, 20, `13px ${SANS}`, P.dim);
    txt(ctx, "portfolio", W - 24, 20, `13px ${SANS}`, P.dim, "right");

    /* activity bar */
    ctx.fillStyle = P.act;
    ctx.fillRect(0, 40, 56, H - 68);
    fillRR(ctx, 0, 62, 2, 36, 1, P.purple);
    const ico = (i, y) => {
        ctx.strokeStyle = i === 0 ? "#e9e5f7" : P.dim;
        ctx.lineWidth = 2;
        if (i === 0) strokeRR(ctx, 19, y - 11, 17, 22, 3, ctx.strokeStyle, 2);
        if (i === 1) { ctx.beginPath(); ctx.arc(26, y - 3, 7, 0, 7); ctx.moveTo(31, y + 3); ctx.lineTo(37, y + 10); ctx.stroke(); }
        if (i === 2) { circle(ctx, 24, y - 9, 3, ctx.strokeStyle); circle(ctx, 24, y + 9, 3, ctx.strokeStyle); circle(ctx, 35, y - 2, 3, ctx.strokeStyle); ctx.beginPath(); ctx.moveTo(24, y - 6); ctx.lineTo(24, y + 6); ctx.stroke(); }
        if (i === 3) { ctx.beginPath(); ctx.moveTo(22, y - 10); ctx.lineTo(36, y); ctx.lineTo(22, y + 10); ctx.closePath(); ctx.stroke(); }
        if (i === 4) { [[20, y - 11], [30, y - 11], [20, y - 1], [30, y + 1]].forEach(([a, b]) => strokeRR(ctx, a, b, 8, 8, 1, ctx.strokeStyle, 2)); }
    };
    [80, 140, 200, 260, 320].forEach((y, i) => ico(i, y));

    /* sidebar */
    ctx.fillStyle = P.side;
    ctx.fillRect(56, 40, 214, H - 68);
    txt(ctx, "EXPLORER", 76, 66, `600 11px ${SANS}`, P.dim);
    const tree = [
        ["portfolio", 0, "dir"], ["src", 1, "dir"], ["components", 2, "dir"],
        ["Hero.jsx", 3, "#61dafb", true], ["DevDesk3D.jsx", 3, "#61dafb"], ["TiltMenu.jsx", 3, "#61dafb"],
        ["pages", 2, "dir"], ["Aboutv2.jsx", 3, "#61dafb"], ["Aboutv2.css", 3, P.purple],
        ["lib", 2, "dir"], ["package.json", 1, "#fbbf24"], ["vite.config.js", 1, "#fbbf24"],
    ];
    tree.forEach(([name, depth, kind, active], i) => {
        const y = 100 + i * 28;
        if (active) ctx.fillStyle = "#37373d", ctx.fillRect(56, y - 13, 214, 26);
        const x = 74 + depth * 16;
        if (kind === "dir") txt(ctx, "v", x, y, `12px ${MONO}`, P.dim);
        else circle(ctx, x + 4, y, 4, kind);
        txt(ctx, name, x + 18, y, `14px ${SANS}`, active ? "#fff" : kind === "dir" ? P.text : "#a9a4c0");
    });

    /* editor tabs */
    ctx.fillStyle = P.act;
    ctx.fillRect(270, 40, 740, 40);
    ctx.fillStyle = P.editor;
    ctx.fillRect(270, 40, 150, 40);
    ctx.fillStyle = P.purple;
    ctx.fillRect(270, 40, 150, 2);
    circle(ctx, 288, 61, 4, "#61dafb");
    txt(ctx, "Hero.jsx", 302, 61, `13px ${SANS}`, "#fff");
    txt(ctx, "x", 402, 60, `13px ${SANS}`, P.dim);
    circle(ctx, 446, 61, 4, P.purple);
    txt(ctx, "Aboutv2.css", 460, 61, `13px ${SANS}`, P.dim);
    txt(ctx, "src  >  components  >  Hero.jsx", 290, 96, `12px ${SANS}`, P.faint);

    /* code */
    const LH = 22;
    const top = 124;
    const ACTIVE = 15; /* 0-based: "duration: 0.9," */
    ctx.fillStyle = "#282828";
    ctx.fillRect(270, top + ACTIVE * LH - LH / 2, 740, LH);
    CODE.forEach((line, i) => {
        const y = top + i * LH;
        txt(ctx, String(i + 1), 318, y, `13px ${MONO}`, i === ACTIVE ? "#cfc9e6" : P.faint, "right");
        ctx.font = `14px ${MONO}`;
        let x = 340;
        tokenize(line).forEach(([t, c]) => {
            txt(ctx, t, x, y, `14px ${MONO}`, c);
            x += ctx.measureText(t).width;
        });
        if (i === ACTIVE) carets.push({ x: x + 1, y: y - 9, w: 2, h: 18, color: "#fff" });
    });
    /* minimap */
    CODE.forEach((line, i) => {
        if (!line) return;
        const w = Math.min(60, line.length * 1.1);
        ctx.fillStyle = "rgba(204,204,204,0.25)";
        ctx.fillRect(944 + (line.search(/\S/)) * 1.1, 124 + i * 5, w, 2);
    });

    /* terminal */
    ctx.fillStyle = P.editor;
    ctx.fillRect(270, 652, 740, 318);
    ctx.fillStyle = P.line;
    ctx.fillRect(270, 652, 740, 1);
    [["PROBLEMS", 290], ["OUTPUT", 380], ["DEBUG CONSOLE", 450]].forEach(([s, x]) => txt(ctx, s, x, 676, `600 11px ${SANS}`, P.dim));
    txt(ctx, "TERMINAL", 580, 676, `600 11px ${SANS}`, "#fff");
    ctx.fillStyle = P.purple;
    ctx.fillRect(578, 691, 66, 2);
    txt(ctx, "zsh", 990, 676, `12px ${MONO}`, P.dim, "right");

    const seg = (parts, y) => {
        let x = 290;
        parts.forEach(([t, c, bg]) => {
            ctx.font = `14px ${MONO}`;
            const w = ctx.measureText(t).width;
            if (bg) fillRR(ctx, x - 3, y - 10, w + 6, 20, 3, bg);
            txt(ctx, t, x, y, `14px ${MONO}`, c);
            x += w;
        });
        return x;
    };
    let ty = 716;
    const step = 23;
    seg([["~/portfolio", "#67e8f9"], [" main", P.purple], [" > ", P.green], ["npm run dev", P.text]], ty); ty += step;
    seg([["> portfolio@0.0.0 dev", P.dim]], ty); ty += step;
    seg([["> vite", P.dim]], ty); ty += step * 1.4;
    seg([["  VITE ", "#0b2e1a", "#86efac"], ["  ready in ", P.text], ["312 ms", "#fff"]], ty); ty += step * 1.3;
    seg([["  > ", P.green], ["Local:   ", P.text], ["http://localhost:5173/", "#7dd3fc"]], ty); ty += step;
    seg([["  > ", P.dim], ["Network: use --host to expose", P.dim]], ty); ty += step * 1.3;
    seg([[clock(3), P.dim], [" [vite] ", "#67e8f9"], ["hmr update ", P.text], ["/src/components/Hero.jsx", P.dim]], ty); ty += step;
    seg([[clock(1), P.dim], [" [vite] ", "#67e8f9"], ["hmr update ", P.text], ["/src/pages/Aboutv2.jsx", P.dim]], ty); ty += step * 1.3;
    const px = seg([["~/portfolio", "#67e8f9"], [" main", P.purple], [" > ", P.green]], ty);
    carets.push({ x: px + 2, y: ty - 9, w: 8, h: 18, color: "rgba(230,226,245,0.85)" });

    /* Claude Code panel */
    const X0 = 1010;
    ctx.fillStyle = P.panel;
    ctx.fillRect(X0, 40, W - X0, H - 68);
    ctx.fillStyle = P.line;
    ctx.fillRect(X0, 40, 1, H - 68);
    spark(ctx, X0 + 30, 62, 10, P.claude);
    txt(ctx, "Claude Code", X0 + 52, 62, `600 15px ${SANS}`, "#fff");
    txt(ctx, "...", W - 28, 60, `700 16px ${SANS}`, P.dim, "right");

    [["figma", 0], ["github", 86]].forEach(([n, dx]) => {
        const w = n === "figma" ? 72 : 82;
        strokeRR(ctx, X0 + 24 + dx, 90, w, 26, 13, "#3a3836", 1);
        circle(ctx, X0 + 38 + dx, 103, 3.5, P.green);
        txt(ctx, n, X0 + 48 + dx, 103, `12px ${SANS}`, "#b9b4d0");
    });
    txt(ctx, "MCP", X0 + 24 + 86 + 100, 103, `12px ${SANS}`, P.faint);

    const bx = X0 + 24;
    const bw = W - X0 - 48;
    ctx.font = `15px ${SANS}`;
    let y = 140;
    const u = wrap(ctx, "Hero reveal feels slow. Match the Figma frame and keep it under a second.", bw - 28);
    fillRR(ctx, bx, y, bw, u.length * 22 + 24, 8, "#2a2928");
    strokeRR(ctx, bx, y, bw, u.length * 22 + 24, 8, "#3a3836", 1);
    u.forEach((l, i) => txt(ctx, l, bx + 14, y + 23 + i * 22, `15px ${SANS}`, P.text));
    y += u.length * 22 + 24 + 22;

    ctx.font = `15px ${SANS}`;
    wrap(ctx, "Reading the frame spec through Figma MCP first, then the component.", bw).forEach((l, i) => txt(ctx, l, bx, y + i * 22, `15px ${SANS}`, "#cfcbe0"));
    y += 22 * 2 + 14;

    [["figma", "get_design_context", ""], ["Read", "src/components/Hero.jsx", ""], ["Edit", "src/components/Hero.jsx", "+2 -2"]].forEach(([a, b, d]) => {
        strokeRR(ctx, bx, y, bw, 32, 6, "#3a3836", 1);
        txt(ctx, "ok", bx + 12, y + 16, `600 11px ${MONO}`, P.green);
        txt(ctx, a, bx + 38, y + 16, `600 13px ${MONO}`, "#d9d4f0");
        txt(ctx, b, bx + 38 + a.length * 8 + 14, y + 16, `13px ${MONO}`, P.dim);
        if (d) txt(ctx, d, bx + bw - 12, y + 16, `12px ${MONO}`, P.green, "right");
        y += 40;
    });
    y += 6;

    const diff = [["-", "  stagger: 0.2,", "rgba(252,165,165,0.12)", P.red], ["+", "  stagger: 0.08,", "rgba(134,239,172,0.12)", P.green], ["-", "  duration: 1.6,", "rgba(252,165,165,0.12)", P.red], ["+", "  duration: 0.9,", "rgba(134,239,172,0.12)", P.green]];
    fillRR(ctx, bx, y, bw, diff.length * 24 + 12, 6, "#1a1918");
    diff.forEach(([s, t, bg, c], i) => {
        ctx.fillStyle = bg;
        ctx.fillRect(bx, y + 6 + i * 24, bw, 24);
        txt(ctx, s, bx + 12, y + 18 + i * 24, `13px ${MONO}`, c);
        txt(ctx, t, bx + 30, y + 18 + i * 24, `13px ${MONO}`, c);
    });
    y += diff.length * 24 + 12 + 18;

    strokeRR(ctx, bx, y, bw, 32, 6, "#3a3836", 1);
    txt(ctx, "ok", bx + 12, y + 16, `600 11px ${MONO}`, P.green);
    txt(ctx, "Bash", bx + 38, y + 16, `600 13px ${MONO}`, "#d9d4f0");
    txt(ctx, "npm run lint", bx + 38 + 4 * 8 + 14, y + 16, `13px ${MONO}`, P.dim);
    txt(ctx, "0 errors", bx + bw - 12, y + 16, `12px ${MONO}`, P.green, "right");
    y += 52;

    ctx.font = `15px ${SANS}`;
    wrap(ctx, "Stagger is 0.08s and the full reveal lands at 0.9s. HMR picked it up. Checking prefers-reduced-motion next.", bw).forEach((l, i) => txt(ctx, l, bx, y + i * 22, `15px ${SANS}`, "#cfcbe0"));
    y += 22 * 3 + 12;
    spark(ctx, bx + 8, y + 4, 8, P.claude);
    txt(ctx, "Working...", bx + 26, y + 4, `italic 14px ${SANS}`, P.claude);

    /* input */
    const iy = H - 28 - 104;
    fillRR(ctx, bx, iy, bw, 84, 10, "#2a2928");
    strokeRR(ctx, bx, iy, bw, 84, 10, "#4a4744", 1);
    txt(ctx, "Ask Claude to change something", bx + 16, iy + 26, `14px ${SANS}`, P.faint);
    carets.push({ x: bx + 14, y: iy + 16, w: 2, h: 20, color: P.claude });
    txt(ctx, "Auto-accept edits", bx + 16, iy + 62, `12px ${SANS}`, P.dim);
    circle(ctx, bx + bw - 24, iy + 58, 14, P.accent);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx + bw - 24, iy + 65); ctx.lineTo(bx + bw - 24, iy + 51);
    ctx.moveTo(bx + bw - 30, iy + 57); ctx.lineTo(bx + bw - 24, iy + 51); ctx.lineTo(bx + bw - 18, iy + 57);
    ctx.stroke();

    /* status bar */
    ctx.fillStyle = P.accent;
    ctx.fillRect(0, H - 28, W, 28);
    txt(ctx, "main    0 errors    0 warnings", 14, H - 14, `12px ${SANS}`, "#fff");
    txt(ctx, "Ln 16, Col 20      Spaces: 2      JavaScript React      Prettier", W - 14, H - 14, `12px ${SANS}`, "#fff", "right");

    /* notch */
    fillRR(ctx, W / 2 - 100, -24, 200, 56, 14, "#000");
}

export function createIDE() {
    const base = mk(1536, 998);
    const view = mk(1536, 998);
    const carets = [];
    const texture = toTex(view.canvas);
    let on = true;
    const render = (state = on) => {
        on = state;
        view.ctx.drawImage(base.canvas, 0, 0);
        if (on) carets.forEach((c) => { view.ctx.fillStyle = c.color; view.ctx.fillRect(c.x, c.y, c.w, c.h); });
        texture.needsUpdate = true;
    };
    const paint = () => { paintIDE(base.ctx, carets); render(true); };
    paint();
    return { texture, render, dispose: () => texture.dispose() };
}

/* ─────────────────────────────────────────────
   Second monitor: Figma-style design canvas
───────────────────────────────────────────── */
function cursorArrow(ctx, x, y, color, label) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x, y + 20); ctx.lineTo(x + 5, y + 15); ctx.lineTo(x + 13, y + 15);
    ctx.closePath();
    ctx.fill();
    ctx.font = `600 12px ${SANS}`;
    const w = ctx.measureText(label).width + 18;
    fillRR(ctx, x + 12, y + 20, w, 22, 11, color);
    txt(ctx, label, x + 21, y + 31, `600 12px ${SANS}`, "#fff");
}
function paintFigma(ctx) {
    const W = 1600;
    const H = 900;
    const BLUE = "#0d99ff";
    ctx.fillStyle = "#1e1e1e";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#2a2a2a";
    for (let x = 262; x < 1300; x += 24) for (let y = 56; y < H; y += 24) ctx.fillRect(x, y, 2, 2);

    /* top bar */
    ctx.fillStyle = "#2c2c2c";
    ctx.fillRect(0, 0, W, 44);
    ctx.fillStyle = "#e5e5e5";
    [14, 21, 28].forEach((y) => ctx.fillRect(18, y, 16, 2));
    txt(ctx, "Drafts  /  portfolio-v3  /  About", W / 2, 22, `13px ${SANS}`, "#d6d6d6", "center");
    circle(ctx, 1410, 22, 12, "#8b5cf6");
    txt(ctx, "R", 1410, 23, `600 12px ${SANS}`, "#fff", "center");
    circle(ctx, 1436, 22, 12, P.claude);
    spark(ctx, 1436, 22, 7, "#fff");
    txt(ctx, "62%", 1488, 22, `13px ${SANS}`, "#d6d6d6", "center");
    fillRR(ctx, 1524, 8, 62, 28, 6, BLUE);
    txt(ctx, "Share", 1555, 22, `600 13px ${SANS}`, "#fff", "center");

    /* layers */
    ctx.fillStyle = "#2c2c2c";
    ctx.fillRect(0, 44, 250, H - 44);
    ctx.fillStyle = "#3a3a3a";
    ctx.fillRect(250, 44, 1, H - 44);
    txt(ctx, "Layers", 18, 70, `600 13px ${SANS}`, "#fff");
    txt(ctx, "Assets", 82, 70, `13px ${SANS}`, "#8a8a8a");
    [["About / Desktop", 0, 1], ["Hero", 1, 0], ["Bento grid", 1, 0], ["Portrait", 2, 0], ["Brief", 2, 0], ["Music", 2, 0], ["Tools", 2, 0], ["Services", 2, 0], ["Vibe coding", 2, 0], ["Certifications", 1, 0], ["Footer", 1, 0], ["Components", 0, 0]].forEach(([n, d, sel], i) => {
        const y = 110 + i * 32;
        if (sel) { ctx.fillStyle = "rgba(13,153,255,0.28)"; ctx.fillRect(0, y - 15, 250, 30); }
        const x = 18 + d * 18;
        if (d === 0) strokeRR(ctx, x, y - 6, 12, 12, 2, sel ? BLUE : "#9a9a9a", 1.5);
        else txt(ctx, "#", x + 5, y, `600 11px ${SANS}`, "#9a9a9a", "center");
        txt(ctx, n, x + 22, y, `13px ${SANS}`, sel ? "#fff" : "#d0d0d0");
    });

    /* frame */
    const F = { x: 280, y: 100, w: 1000, h: 760 };
    txt(ctx, "About / Desktop", F.x, F.y - 14, `12px ${SANS}`, BLUE);
    ctx.save();
    rrPath(ctx, F.x, F.y, F.w, F.h, 2);
    ctx.clip();
    ctx.fillStyle = "#0a0a0a";
    ctx.fillRect(F.x, F.y, F.w, F.h);

    /* hero */
    const hg = ctx.createRadialGradient(F.x + 760, F.y + 80, 10, F.x + 760, F.y + 80, 520);
    hg.addColorStop(0, "#3a3480"); hg.addColorStop(0.5, "#17153a"); hg.addColorStop(1, "#0a0a0a");
    ctx.fillStyle = hg;
    ctx.fillRect(F.x, F.y, F.w, 250);
    txt(ctx, "= Menu", F.x + 40, F.y + 34, `500 14px ${SANS}`, "#fff");
    circle(ctx, F.x + F.w - 50, F.y + 34, 12, "#f5f3ff");
    const two = (x, y, a, b, size) => {
        const f = `500 ${size}px ${SANS}`;
        ctx.font = f;
        const w = ctx.measureText(a).width;
        txt(ctx, a, x, y, f, "#a6a6a6");
        txt(ctx, b, x + w, y, f, "#fff");
    };
    two(F.x + 40, F.y + 100, "A little about", " who I am.", 46);
    two(F.x + 40, F.y + 152, "Check out", " my story.", 46);
    txt(ctx, "When I'm not designing, I'm usually somewhere enjoying the little things,", F.x + 40, F.y + 202, `13px ${SANS}`, "#a6a6a6");
    txt(ctx, "trying something new, or finding my next obsession.", F.x + 40, F.y + 222, `13px ${SANS}`, "#a6a6a6");

    /* bento */
    const gap = 6;
    const rh = 140;
    const c1 = 300;
    const c2 = 330;
    const c3 = 318;
    const X1 = F.x + 20;
    const X2 = X1 + c1 + gap;
    const X3 = X2 + c2 + gap;
    const Y1 = F.y + 270;
    const Y2 = Y1 + rh + gap;
    const Y3 = Y2 + rh + gap;
    const card = (x, y, w, h) => { fillRR(ctx, x, y, w, h, 5, "#111111"); strokeRR(ctx, x, y, w, h, 5, "rgba(255,255,255,0.1)", 1); };

    const ph = rh * 2 + gap;
    card(X1, Y1, c1, ph);
    const pg = ctx.createLinearGradient(X1, Y1, X1 + c1, Y1 + ph);
    pg.addColorStop(0, "#6366f1"); pg.addColorStop(1, "#14121f");
    fillRR(ctx, X1 + 5, Y1 + 5, c1 - 10, ph - 10, 4, pg);
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    for (let px = X1 + 14; px < X1 + c1 - 14; px += 6) {
        for (let py = Y1 + 30; py < Y1 + ph - 32; py += 6) {
            const dx = px - (X1 + c1 / 2);
            const head = dx * dx + (py - (Y1 + 100)) ** 2 < 42 * 42;
            const body = (dx * dx) / (95 * 95) + ((py - (Y1 + 255)) ** 2) / (95 * 95) < 1;
            if (head || body) ctx.fillRect(px, py, 2.5, 2.5);
        }
    }
    fillRR(ctx, X1 + 12, Y1 + ph - 36, 170, 22, 4, "rgba(48,48,48,0.92)");
    txt(ctx, "Currently working at Enov8tive", X1 + 20, Y1 + ph - 25, `11px ${SANS}`, "#d6d6d6");

    card(X2, Y1, c2 + gap + c3, rh);
    txt(ctx, "Making design that feels deeply human", X2 + 20, Y1 + 40, `500 26px ${SANS}`, "#f0f0f0");
    txt(ctx, "I'm a UI/UX designer drawn to work you feel before you can explain it.", X2 + 20, Y1 + 86, `13px ${SANS}`, "#b8b8b8");
    txt(ctx, "I turn research, interfaces, and code into thoughtful products.", X2 + 20, Y1 + 106, `13px ${SANS}`, "#b8b8b8");

    card(X2, Y2, c2, rh);
    fillRR(ctx, X2 + 90, Y2 + 14, c2 - 180, 70, 3, "#efe8d2");
    fillRR(ctx, X2 + 106, Y2 + 26, c2 - 212, 4, 2, "#c99e2c");
    fillRR(ctx, X2 + 118, Y2 + 42, c2 - 236, 5, 2, "#b8b098");
    fillRR(ctx, X2 + 128, Y2 + 56, c2 - 256, 5, 2, "#b8b098");
    txt(ctx, "Most Promising New Hire at Enov8tive", X2 + c2 / 2, Y2 + 104, `12px ${SANS}`, "#f4f4f4", "center");
    circle(ctx, X2 + c2 / 2 - 8, Y2 + 124, 3.5, "#fff");
    circle(ctx, X2 + c2 / 2 + 8, Y2 + 124, 3.5, "rgba(255,255,255,0.28)");

    card(X3, Y2, c3, rh);
    txt(ctx, "Tools I love", X3 + 18, Y2 + 28, `500 22px ${SANS}`, "#fff");
    ["Fg", "Fr", "Cl", "Gs", "Gh"].forEach((l, i) => {
        fillRR(ctx, X3 + 18 + i * 56, Y2 + 80, 48, 40, 6, "#555555");
        txt(ctx, l, X3 + 42 + i * 56, Y2 + 100, `600 13px ${SANS}`, "#fff", "center");
    });

    const sw = c1 + gap + c2;
    card(X1, Y3, sw, rh);
    txt(ctx, "What I do", X1 + 18, Y3 + 28, `500 22px ${SANS}`, "#fff");
    txt(ctx, "View all ->", X1 + sw - 18, Y3 + 28, `500 12px ${SANS}`, "#fff", "right");
    let px = X1 + 18;
    let py = Y3 + 52;
    ["UI/UX Design", "Web Design", "User Research", "Design Systems", "Motion Design", "Landing Pages", "Mobile App Design", "Prototyping", "Frontend Dev"].forEach((p) => {
        ctx.font = `500 12px ${SANS}`;
        const w = ctx.measureText(p).width + 20;
        if (px + w > X1 + sw - 18) { px = X1 + 18; py += 30; }
        fillRR(ctx, px, py, w, 24, 4, "#4a4a4a");
        strokeRR(ctx, px, py, w, 24, 4, "#747474", 1);
        txt(ctx, p, px + 10, py + 12, `500 12px ${SANS}`, "#fff");
        px += w + 6;
    });

    card(X3, Y3, c3, rh);
    fillRR(ctx, X3 + 6, Y3 + 6, c3 - 12, 96, 4, "#1a1a1a");
    fillRR(ctx, X3 + 60, Y3 + 30, 70, 40, 2, "#2c2d3a");
    fillRR(ctx, X3 + 140, Y3 + 30, 70, 40, 2, "#2c2d3a");
    fillRR(ctx, X3 + 226, Y3 + 28, 30, 48, 2, "#e6e7ec");
    txt(ctx, "Vibe coding", X3 + 18, Y3 + 120, `500 14px ${SANS}`, "#fff");
    ctx.restore();

    /* selection */
    strokeRR(ctx, F.x, F.y, F.w, F.h, 1, BLUE, 2);
    [[F.x, F.y], [F.x + F.w, F.y], [F.x, F.y + F.h], [F.x + F.w, F.y + F.h]].forEach(([x, y]) => { fillRR(ctx, x - 5, y - 5, 10, 10, 1, "#fff"); strokeRR(ctx, x - 5, y - 5, 10, 10, 1, BLUE, 1.5); });
    fillRR(ctx, F.x + F.w / 2 - 48, F.y + F.h + 8, 96, 22, 4, BLUE);
    txt(ctx, "1440 x 900", F.x + F.w / 2, F.y + F.h + 19, `12px ${SANS}`, "#fff", "center");

    /* design panel */
    ctx.fillStyle = "#2c2c2c";
    ctx.fillRect(1300, 44, 300, H - 44);
    ctx.fillStyle = "#3a3a3a";
    ctx.fillRect(1300, 44, 1, H - 44);
    txt(ctx, "Design", 1322, 70, `600 13px ${SANS}`, "#fff");
    txt(ctx, "Prototype", 1388, 70, `13px ${SANS}`, "#8a8a8a");
    ctx.fillRect(1300, 92, 300, 1);
    const field = (l, v, x, y, w) => { fillRR(ctx, x, y, w, 30, 5, "#383838"); txt(ctx, l, x + 10, y + 15, `12px ${SANS}`, "#8a8a8a"); txt(ctx, v, x + 32, y + 15, `13px ${SANS}`, "#fff"); };
    txt(ctx, "Frame", 1322, 118, `600 13px ${SANS}`, "#fff");
    field("X", "0", 1322, 140, 126); field("Y", "0", 1460, 140, 126);
    field("W", "1440", 1322, 178, 126); field("H", "900", 1460, 178, 126);
    ctx.fillStyle = "#3a3a3a"; ctx.fillRect(1300, 228, 300, 1);
    txt(ctx, "Auto layout", 1322, 254, `600 13px ${SANS}`, "#fff");
    field("V", "Vertical", 1322, 274, 126); field("G", "6", 1460, 274, 126);
    ctx.fillStyle = "#3a3a3a"; ctx.fillRect(1300, 324, 300, 1);
    txt(ctx, "Fill", 1322, 350, `600 13px ${SANS}`, "#fff");
    fillRR(ctx, 1322, 372, 22, 22, 4, "#0a0a0a"); strokeRR(ctx, 1322, 372, 22, 22, 4, "#555", 1);
    txt(ctx, "0A0A0A", 1358, 383, `13px ${SANS}`, "#fff"); txt(ctx, "100%", 1560, 383, `13px ${SANS}`, "#8a8a8a", "right");
    ctx.fillStyle = "#3a3a3a"; ctx.fillRect(1300, 416, 300, 1);
    txt(ctx, "Text style", 1322, 442, `600 13px ${SANS}`, "#fff");
    fillRR(ctx, 1322, 462, 264, 56, 6, "#383838");
    txt(ctx, "Display / 46", 1338, 480, `600 13px ${SANS}`, "#fff");
    txt(ctx, "Medium, 46 / 50, -6%", 1338, 502, `12px ${SANS}`, "#8a8a8a");
    ctx.fillStyle = "#3a3a3a"; ctx.fillRect(1300, 540, 300, 1);
    txt(ctx, "Color tokens", 1322, 566, `600 13px ${SANS}`, "#fff");
    ["#0a0a0a", "#111111", "#a6a6a6", "#ffffff", "#6366f1"].forEach((c, i) => { circle(ctx, 1334 + i * 40, 604, 14, c); ctx.strokeStyle = "#555"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(1334 + i * 40, 604, 14, 0, 7); ctx.stroke(); });

    cursorArrow(ctx, 640, 500, "#8b5cf6", "russell");
    cursorArrow(ctx, 980, 430, P.claude, "Claude");
}

export function createFigma() {
    const { canvas, ctx } = mk(1600, 900);
    paintFigma(ctx);
    return toTex(canvas);
}
/* ─────────────────────────────────────────────
   MacBook top deck: keys, speaker grilles, trackpad
───────────────────────────────────────────── */
export function createDeck() {
    const W = 1500;
    const H = 1048;
    const { canvas, ctx } = mk(W, H);
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#35353b"); g.addColorStop(1, "#27272c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 500; i += 1) {
        ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.025})`;
        ctx.fillRect(0, Math.random() * H, W, 1);
    }

    /* speaker grilles */
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    [[28, 74], [1420, 74]].forEach(([x0]) => {
        for (let r = 0; r < 38; r += 1) for (let c = 0; c < 5; c += 1) {
            ctx.beginPath(); ctx.arc(x0 + c * 11 + 8, 90 + r * 11, 2.1, 0, 7); ctx.fill();
        }
    });

    const f = Array.from({ length: 12 }, (_, i) => [`F${i + 1}`, 1]);
    const ch = (s) => s.split("").map((c) => [c, 1]);
    const rows = [
        [["esc", 1.5], ...f, ["", 1]],
        [...ch("`1234567890-="), ["delete", 1.5]],
        [["tab", 1.5], ...ch("qwertyuiop[]\\")],
        [["caps", 1.75], ...ch("asdfghjkl;'"), ["return", 1.75]],
        [["shift", 2.25], ...ch("zxcvbnm,./"), ["shift", 2.25]],
    ];
    const U = 90;
    const x0 = (W - 14.5 * U) / 2;
    rows.forEach((row, r) => {
        const y = r === 0 ? 40 : 100 + (r - 1) * 92;
        const h = r === 0 ? 52 : 84;
        let x = x0;
        row.forEach(([label, w]) => {
            fillRR(ctx, x + 4, y, w * U - 8, h, 9, "#0b0b0e");
            strokeRR(ctx, x + 4.5, y + 0.5, w * U - 9, h - 1, 9, "rgba(255,255,255,0.07)", 1);
            if (label) txt(ctx, label, x + w * U / 2, y + h / 2, label.length > 1 ? `${r === 0 ? 17 : 18}px ${SANS}` : `28px ${SANS}`, "#8f8ca3", "center");
            x += w * U;
        });
    });
    /* bottom row */
    const bottom = [["fn", 1], ["ctrl", 1], ["opt", 1], ["cmd", 1.25], ["", 5], ["cmd", 1.25], ["opt", 1], ["<", 1], ["^v", 1], [">", 1]];
    let bx = x0;
    const by = 100 + 4 * 92;
    bottom.forEach(([label, w]) => {
        if (label === "^v") {
            [0, 1].forEach((k) => { fillRR(ctx, bx + 4, by + k * 44, w * U - 8, 40, 7, "#0b0b0e"); txt(ctx, k ? "v" : "^", bx + w * U / 2, by + k * 44 + 20, `20px ${SANS}`, "#8f8ca3", "center"); });
        } else {
            fillRR(ctx, bx + 4, by, w * U - 8, 84, 9, "#0b0b0e");
            strokeRR(ctx, bx + 4.5, by + 0.5, w * U - 9, 83, 9, "rgba(255,255,255,0.07)", 1);
            if (label) txt(ctx, label, bx + w * U / 2, by + 42, `18px ${SANS}`, "#8f8ca3", "center");
        }
        bx += w * U;
    });

    /* trackpad */
    const tw = 790;
    const tx = (W - tw) / 2;
    fillRR(ctx, tx, 596, tw, 404, 16, "#2c2c32");
    strokeRR(ctx, tx, 596, tw, 404, 16, "rgba(255,255,255,0.09)", 2);
    strokeRR(ctx, tx + 3, 599, tw - 6, 398, 14, "rgba(0,0,0,0.35)", 2);
    return toTex(canvas);
}

/* ─────────────────────────────────────────────
   Phone lock screen
───────────────────────────────────────────── */
export function createPhone() {
    const W = 512;
    const H = 1081;
    const { canvas, ctx } = mk(W, H);
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#241344"); bg.addColorStop(0.5, "#0e0a1c"); bg.addColorStop(1, "#06050a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W * 0.7, 120, 10, W * 0.7, 120, 380);
    glow.addColorStop(0, "rgba(139,92,246,0.45)"); glow.addColorStop(1, "rgba(139,92,246,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    fillRR(ctx, W / 2 - 66, 26, 132, 38, 19, "#000");
    const date = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    txt(ctx, date, W / 2, 130, `500 24px ${SANS}`, "rgba(255,255,255,0.85)", "center");
    txt(ctx, clock(0), W / 2, 220, `200 150px ${SANS}`, "#fff", "center");

    const note = (y, title, when, body, claude) => {
        fillRR(ctx, 24, y, W - 48, 124, 26, "rgba(255,255,255,0.13)");
        fillRR(ctx, 42, y + 22, 40, 40, 10, claude ? "#1c1410" : "#2a2733");
        if (claude) spark(ctx, 62, y + 42, 14, P.claude); else circle(ctx, 62, y + 42, 12, "#e6e2f5");
        txt(ctx, title, 98, y + 34, `600 22px ${SANS}`, "#fff");
        txt(ctx, when, W - 44, y + 34, `20px ${SANS}`, "rgba(255,255,255,0.55)", "right");
        ctx.font = `21px ${SANS}`;
        wrap(ctx, body, W - 150).forEach((l, i) => txt(ctx, l, 98, y + 66 + i * 26, `21px ${SANS}`, "rgba(255,255,255,0.8)"));
    };
    note(640, "Claude", "now", "Preview is live. 0 errors, 0 warnings.", true);
    note(780, "GitHub", "2m ago", "Merged: hero reveal timing", false);

    circle(ctx, 70, H - 90, 32, "rgba(255,255,255,0.14)");
    circle(ctx, W - 70, H - 90, 32, "rgba(255,255,255,0.14)");
    fillRR(ctx, W / 2 - 70, H - 26, 140, 6, 3, "rgba(255,255,255,0.8)");
    return toTex(canvas, 4);
}

/* ─────────────────────────────────────────────
   Desk grain + soft steam sprite
───────────────────────────────────────────── */
export function createWood() {
    const { canvas, ctx } = mk(1024, 512);
    ctx.fillStyle = "#6b4d36";
    ctx.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 360; i += 1) {
        const y = Math.random() * 512;
        const dark = Math.random() > 0.5;
        ctx.strokeStyle = dark ? `rgba(0,0,0,${0.05 + Math.random() * 0.1})` : `rgba(255,220,180,${0.015 + Math.random() * 0.03})`;
        ctx.lineWidth = 0.6 + Math.random() * 1.8;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(300, y + (Math.random() - 0.5) * 12, 700, y + (Math.random() - 0.5) * 12, 1024, y + (Math.random() - 0.5) * 8);
        ctx.stroke();
    }

    const t = toTex(canvas, 4);
    t.wrapS = RepeatWrapping;
    t.wrapT = RepeatWrapping;
    return t;
}

export function createSoftDot() {
    const { canvas, ctx } = mk(64, 64);
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return toTex(canvas, 1);
}

/* grey low-poly mousepad: white -> black gradient */
export function createMousepad() {
    const W = 1200;
    const H = 504;
    const { canvas, ctx } = mk(W, H);
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const cols = 12;
    const rows = 6;
    const cw = W / cols;
    const ch = H / rows;
    const pts = [];
    for (let r = 0; r <= rows; r += 1) {
        pts[r] = [];
        for (let c = 0; c <= cols; c += 1) {
            const x = c * cw + (c === 0 || c === cols ? 0 : (rnd() - 0.5) * cw * 0.7);
            const y = r * ch + (r === 0 || r === rows ? 0 : (rnd() - 0.5) * ch * 0.7);
            pts[r][c] = [x, y];
        }
    }
    const tri = (a, b, c) => {
        const cx = (a[0] + b[0] + c[0]) / 3;
        const cy = (a[1] + b[1] + c[1]) / 3;
        const l = Math.max(18, Math.min(245, 240 - 215 * (0.75 * (cy / H) + 0.25 * (cx / W)) + (rnd() - 0.5) * 42)) | 0;
        ctx.fillStyle = `rgb(${l},${l},${l})`;
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
    };
    for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
            const p00 = pts[r][c], p10 = pts[r][c + 1], p01 = pts[r + 1][c], p11 = pts[r + 1][c + 1];
            tri(p00, p10, p01);
            tri(p10, p11, p01);
        }
    }
    return toTex(canvas, 8);
}

/* PCB: near-black board with faint copper traces and vias */
export function createPCB() {
    const S = 512;
    const { canvas, ctx } = mk(S, S);
    ctx.fillStyle = "#07080a";
    ctx.fillRect(0, 0, S, S);
    let s = 11;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let i = 0; i < 90; i += 1) {
        let x = rnd() * S;
        let y = rnd() * S;
        ctx.beginPath();
        ctx.moveTo(x, y);
        const n = 2 + ((rnd() * 3) | 0);
        for (let k = 0; k < n; k += 1) {
            if (rnd() > 0.5) x += (rnd() - 0.5) * 160; else y += (rnd() - 0.5) * 160;
            ctx.lineTo(x, y);
            if (rnd() > 0.5) { x += (rnd() - 0.5) * 50; y += (rnd() - 0.5) * 50; ctx.lineTo(x, y); }
        }
        const a = 0.1 + rnd() * 0.14;
        ctx.strokeStyle = `rgba(150,160,185,${a})`;
        ctx.lineWidth = 1 + rnd() * 1.6;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, 7);
        ctx.fillStyle = `rgba(190,200,225,${a + 0.1})`;
        ctx.fill();
    }
    return toTex(canvas, 8);
}

/* braided sleeve for tubes and cables */
export function createBraid() {
    const { canvas, ctx } = mk(64, 64);
    ctx.fillStyle = "#17181c";
    ctx.fillRect(0, 0, 64, 64);
    ctx.lineWidth = 7;
    for (let i = -64; i < 128; i += 16) {
        ctx.strokeStyle = "#2b2d34";
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 64, 64); ctx.stroke();
        ctx.strokeStyle = "#0e0f12";
        ctx.beginPath(); ctx.moveTo(i + 64, 0); ctx.lineTo(i, 64); ctx.stroke();
    }
    const t = toTex(canvas, 8);
    t.wrapS = RepeatWrapping;
    t.wrapT = RepeatWrapping;
    t.repeat.set(70, 2);
    return t;
}

/* small case LCD */
export function createLCD() {
    const { canvas, ctx } = mk(256, 448);
    ctx.fillStyle = "#050506";
    ctx.fillRect(0, 0, 256, 448);
    const g = ctx.createRadialGradient(128, 170, 10, 128, 170, 150);
    g.addColorStop(0, "rgba(220,230,255,0.35)");
    g.addColorStop(1, "rgba(220,230,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 448);
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(128, 170, 86, Math.PI * 0.75, Math.PI * 2.25);
    ctx.stroke();
    txt(ctx, clock(0), 128, 170, `600 54px ${SANS}`, "#fff", "center");
    txt(ctx, "CPU  41°C", 128, 330, `500 22px ${SANS}`, "#b9b9c2", "center");
    txt(ctx, "GPU  36°C", 128, 366, `500 22px ${SANS}`, "#b9b9c2", "center");
    return toTex(canvas, 4);
}

/* legend atlas: one cell per key, dual legends on symbol keys, soft glow baked in */
export function createKeyLegends(keys, cols = 10, cell = 128) {
    const rows = Math.ceil(keys.length / cols);
    const { canvas, ctx } = mk(cols * cell, rows * cell);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(255,255,255,0.9)";
    ctx.shadowBlur = cell * 0.05;
    const font = (f) => `700 ${Math.round(cell * f)}px ${SANS}`;
    keys.forEach((k, i) => {
        const cx = ((i % cols) + 0.5) * cell;
        const cy = (Math.floor(i / cols) + 0.5) * cell;
        if (k.alt) {
            ctx.font = font(0.3); ctx.fillText(k.alt, cx, cy - cell * 0.2);
            ctx.font = font(0.36); ctx.fillText(k.main, cx, cy + cell * 0.2);
        } else if (k.main) {
            const n = k.main.length;
            ctx.font = font(n <= 1 ? 0.5 : Math.min(0.36, 1 / n + 0.06));
            ctx.fillText(k.main, cx, cy);
        }
    });
    return { texture: toTex(canvas, 8), cols, rows };
}