import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { RoundedBox, useCursor } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { createBraid, createKeyLegends } from "./textures";

/* ─────────────────────────────────────────────
   Constants. 1 unit = 1 m. Local y = 0 is the case bottom.
───────────────────────────────────────────── */
export const KB_ORIGIN = new THREE.Vector3(-0.08, 0.011, 0.17);
const TILT = 0.1;
const AX = new THREE.Vector3(1, 0, 0);
const toWorld = (x, y, z) => new THREE.Vector3(x, y, z).applyAxisAngle(AX, TILT).add(KB_ORIGIN);

const P = 0.019;                 /* key pitch */
const GAP = 0.0016;
const COLS = 16;
const ROWS = 6;
const BEZEL = 0.0085;
const CW = COLS * P + BEZEL * 2;
const CD = ROWS * P + BEZEL * 2;
const OW = COLS * P + 0.0008;
const OD = ROWS * P + 0.0008;
const SLAB_H = 0.01;
const FRAME_H = 0.0085;
const PLATE_Y = 0.0125;          /* plate top */
const HOUSE_H = 0.006;
const TRAVEL = 0.0036;
const CAP_Y = PLATE_Y + HOUSE_H + TRAVEL;
const CAP_H = 0.0088;
const TOP_DIP = 0.00022;
const LEG = 0.0105;
const LEG_Y = CAP_H + 0.0004;
const LQ = [[-LEG / 2, -LEG / 2], [LEG / 2, -LEG / 2], [LEG / 2, LEG / 2], [-LEG / 2, LEG / 2]];
const TILT_ROW = [0.05, 0.17, 0.11, 0.05, 0, -0.07];
const BZ = -CD / 2;
const PORT_X = 0.012;
const PORT_Y = 0.0058;
const KNOB = { x: (COLS - 0.5 - 8) * P, z: -2.5 * P };

/* ─────────────────────────────────────────────
   Layout: [id, shifted legend, main legend, width in u]
───────────────────────────────────────────── */
const alpha = (s) => [...s].map((c) => [c, "", c.toUpperCase(), 1]);
const sym = (a) => a.map(([m, s]) => [m, s, m, 1]);
const fk = Array.from({ length: 12 }, (_, i) => [`F${i + 1}`, "", `F${i + 1}`, 1]);
const LAYOUT = [
    [["esc", "", "Esc", 1], ...fk, ["_", "", "", 1], ["Del", "", "Del", 1]],
    [...sym([["`", "~"], ["1", "!"], ["2", "@"], ["3", "#"], ["4", "$"], ["5", "%"], ["6", "^"], ["7", "&"], ["8", "*"], ["9", "("], ["0", ")"], ["-", "_"], ["=", "+"]]), ["bksp", "", "←", 2], ["Home", "", "Home", 1]],
    [["Tab", "", "Tab", 1.5], ...alpha("qwertyuiop"), ...sym([["[", "{"], ["]", "}"]]), ["\\", "|", "\\", 1.5], ["PgUp", "", "PgUp", 1]],
    [["Caps", "", "Caps", 1.75], ...alpha("asdfghjkl"), [";", ":", ";", 1], ["'", "\"", "'", 1], ["Enter", "", "Enter", 2.25], ["PgDn", "", "PgDn", 1]],
    [["ShiftL", "", "Shift", 2.25], ...alpha("zxcvbnm"), [",", "<", ",", 1], [".", ">", ".", 1], ["/", "?", "/", 1], ["ShiftR", "", "Shift", 1.75], ["↑", "", "↑", 1], ["End", "", "End", 1]],
    [["CtrlL", "", "Ctrl", 1.25], ["Win", "", "Win", 1.25], ["AltL", "", "Alt", 1.25], ["space", "", "", 6.25], ["AltR", "", "Alt", 1], ["Fn", "", "Fn", 1], ["CtrlR", "", "Ctrl", 1], ["←", "", "←", 1], ["↓", "", "↓", 1], ["→", "", "→", 1]],
];

const KEYS = [];
LAYOUT.forEach((row, r) => {
    let cursor = 0;
    row.forEach(([id, alt, main, w]) => {
        const cx = cursor + w / 2;
        cursor += w;
        if (id === "_") return;
        KEYS.push({ id, alt, main, w, r, cx, x: (cx - 8) * P, z: (r - 2.5) * P, i: KEYS.length });
    });
});
const N = KEYS.length;
const WIDTHS = [...new Set(KEYS.map((k) => k.w))].sort((a, b) => a - b);
const GROUPS = WIDTHS.map((w) => ({ w, keys: KEYS.filter((k) => k.w === w).map((k) => k.i) }));
KEYS.forEach((k) => { k.g = WIDTHS.indexOf(k.w); k.slot = GROUPS[k.g].keys.indexOf(k.i); });
const INDEX = new Map(KEYS.map((k) => [k.id, k.i]));

const STAB_OFF = { 2: 0.0119, 2.25: 0.0119, 6.25: 0.05 };
const STABS = [];
const WIRES = [];
KEYS.forEach((k) => {
    const o = STAB_OFF[k.w];
    if (!o) return;
    STABS.push([k.x - o, k.z], [k.x + o, k.z]);
    WIRES.push([k.x, k.z, o * 2]);
});

const CODE_ID = {
    Escape: "esc", Backspace: "bksp", Tab: "Tab", CapsLock: "Caps", Enter: "Enter", ShiftLeft: "ShiftL", ShiftRight: "ShiftR",
    ControlLeft: "CtrlL", ControlRight: "CtrlR", AltLeft: "AltL", AltRight: "AltR", MetaLeft: "Win", Space: "space",
    ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", Delete: "Del", Home: "Home", End: "End", PageUp: "PgUp", PageDown: "PgDn",
    Minus: "-", Equal: "=", BracketLeft: "[", BracketRight: "]", Backslash: "\\", Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/", Backquote: "`",
};
const codeToId = (c) => (/^Key[A-Z]$/.test(c) ? c[3].toLowerCase() : /^Digit\d$/.test(c) ? c[5] : /^F\d{1,2}$/.test(c) ? c : CODE_ID[c]);

/* ─────────────────────────────────────────────
   Geometry builders
───────────────────────────────────────────── */
const _o = new THREE.Object3D();
const _v = new THREE.Vector3();
const _c = new THREE.Color();

class Coil extends THREE.Curve {
    getPoint(t, target = new THREE.Vector3()) {
        const a = t * 5 * Math.PI * 2;
        return target.set(Math.cos(a) * 0.0021, t * 0.0034, Math.sin(a) * 0.0021);
    }
}

function rr(t, w, h, r) {
    const x = -w / 2;
    const y = -h / 2;
    t.moveTo(x + r, y);
    t.lineTo(x + w - r, y); t.quadraticCurveTo(x + w, y, x + w, y + r);
    t.lineTo(x + w, y + h - r); t.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    t.lineTo(x + r, y + h); t.quadraticCurveTo(x, y + h, x, y + h - r);
    t.lineTo(x, y + r); t.quadraticCurveTo(x, y, x + r, y);
    return t;
}

function chassis(depth, bevel, hole) {
    const s = rr(new THREE.Shape(), CW, CD, 0.006);
    if (hole) s.holes.push(rr(new THREE.Path(), OW, OD, 0.002));
    return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 10 });
}

/* keycap: lofted rounded-rect rings (taper + shoulder) closed by a cylindrically dished top */
function buildCap(wu) {
    const W = wu * P - GAP;
    const D = P - GAP;
    const TW = W - 0.0052;
    const TD = D - 0.0056;
    const R = 0.0018;
    const seg = 4;
    const ring = (w, d) => {
        const out = [];
        [[w / 2 - R, d / 2 - R], [-w / 2 + R, d / 2 - R], [-w / 2 + R, -d / 2 + R], [w / 2 - R, -d / 2 + R]].forEach(([cx, cz], q) => {
            for (let i = 0; i <= seg; i += 1) {
                const a = ((q + i / seg) * Math.PI) / 2;
                out.push([cx + Math.cos(a) * R, cz + Math.sin(a) * R]);
            }
        });
        return out;
    };
    const M = 4 * (seg + 1);
    const dip = (x) => TOP_DIP * (1 - (x / (TW / 2)) ** 2);
    const prof = [[0, 0], [0.86, CAP_H * 0.72], [0.955, CAP_H * 0.9], [0.99, CAP_H * 0.97], [1, CAP_H]];
    const pos = [];
    prof.forEach(([t, y], li) => {
        ring(W - t * (W - TW), D - t * (D - TD)).forEach(([x, z]) => pos.push(x, li >= prof.length - 2 ? y - dip(x) : y, z));
    });
    const top = ring(TW, TD);
    const shrink = [0.8, 0.58, 0.36, 0.16];
    shrink.forEach((s) => top.forEach(([x, z]) => pos.push(x * s, CAP_H - dip(x * s), z * s)));
    pos.push(0, CAP_H - TOP_DIP, 0);
    const rings = prof.length + shrink.length;
    const idx = [];
    for (let r = 0; r < rings - 1; r += 1) {
        for (let j = 0; j < M; j += 1) {
            const j2 = (j + 1) % M;
            const a = r * M;
            const b = (r + 1) * M;
            idx.push(a + j, b + j, a + j2, a + j2, b + j, b + j2);
        }
    }
    const c = rings * M;
    for (let j = 0; j < M; j += 1) idx.push((rings - 1) * M + j, c, (rings - 1) * M + ((j + 1) % M));
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    if (g.attributes.normal.getY(c) < 0) { /* wrong winding: flip once */
        const arr = g.index.array;
        for (let i = 0; i < arr.length; i += 3) { const t = arr[i + 1]; arr[i + 1] = arr[i + 2]; arr[i + 2] = t; }
        g.index.needsUpdate = true;
        g.computeVertexNormals();
    }
    return g;
}

/* one dynamic quad per key. Positions follow the key, colors carry per-key brightness */
function buildLegendGeo(cols, rows) {
    const position = new Float32Array(N * 12);
    const color = new Float32Array(N * 12);
    const uv = new Float32Array(N * 8);
    const index = new Uint16Array(N * 6);
    KEYS.forEach((k, i) => {
        const u0 = (i % cols) / cols;
        const u1 = u0 + 1 / cols;
        const v1 = 1 - Math.floor(i / cols) / rows;
        const v0 = v1 - 1 / rows;
        uv.set([u0, v1, u1, v1, u1, v0, u0, v0], i * 8);
        index.set([i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2], i * 6);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(position, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("color", new THREE.BufferAttribute(color, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.setIndex(new THREE.BufferAttribute(index, 1));
    return g;
}

/* ─────────────────────────────────────────────
   Component
───────────────────────────────────────────── */
export default function MechKeyboard({ interactive = false, reduced = false, lowPower = false, brightness = 0.85, inspect = false, dot }) {
    const invalidate = useThree((s) => s.invalidate);
    const [hot, setHot] = useState(false);
    useCursor(hot && interactive);

    const capRefs = useRef([]);
    const baseRef = useRef(null);
    const shellRef = useRef(null);
    const stemRef = useRef(null);
    const springRef = useRef(null);
    const ledRef = useRef(null);
    const leakRef = useRef(null);
    const stabRef = useRef(null);
    const wireRef = useRef(null);
    const legendRef = useRef(null);
    const knobRef = useRef(null);
    const lightRef = useRef(null);
    const seen = useRef(false);

    const S = useMemo(() => ({
        pos: new Float32Array(N), vel: new Float32Array(N), tgt: new Uint8Array(N), flash: new Float32Array(N),
        active: new Set(), hover: -1, held: -1, lift: 0, b: brightness, wave: reduced ? 1 : 0, boost: 0, all: true,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }), []);

    const res = useMemo(() => {
        const legends = createKeyLegends(KEYS);
        const braid = createBraid();
        braid.repeat.set(130, 2);
        const box = (w, h, d, y = 0) => new THREE.BoxGeometry(w, h, d).translate(0, y, 0);

        const knob = new THREE.CylinderGeometry(0.0086, 0.0086, 0.0125, 144, 1);
        const kp = knob.attributes.position;
        for (let i = 0; i < kp.count; i += 1) {
            const x = kp.getX(i);
            const z = kp.getZ(i);
            if (Math.hypot(x, z) > 0.008) {
                const s = 1 + 0.03 * Math.sin(Math.atan2(z, x) * 36);
                kp.setXYZ(i, x * s, kp.getY(i), z * s);
            }
        }
        knob.computeVertexNormals();

        const curve = new THREE.CatmullRomCurve3([
            toWorld(PORT_X, PORT_Y, BZ - 0.0475),
            toWorld(PORT_X, PORT_Y, BZ - 0.075),
            new THREE.Vector3(-0.062, 0.0225, 0.015),
            new THREE.Vector3(-0.05, 0.006, -0.015),
            new THREE.Vector3(-0.03, 0.0058, -0.045),
            new THREE.Vector3(-0.01, 0.0024, -0.085),
            new THREE.Vector3(0.012, 0.0022, -0.16),
            new THREE.Vector3(0.03, 0.0022, -0.25),
            new THREE.Vector3(0.022, 0.0022, -0.33),
            new THREE.Vector3(0.0, 0.0022, -0.385),
            new THREE.Vector3(-0.012, -0.01, -0.412),
            new THREE.Vector3(-0.015, -0.05, -0.425),
        ], false, "centripetal");

        const geo = {
            caps: GROUPS.map((g) => buildCap(g.w)),
            houseBase: box(0.0142, 0.0022, 0.0142, 0.0011),
            houseShell: mergeGeometries([box(0.0138, 0.0028, 0.0138, 0.0036), box(0.0126, 0.001, 0.0126, 0.0055)]),
            stem: mergeGeometries([box(0.003, 0.0034, 0.003, 0.0037), box(0.0044, 0.0046, 0.0013, 0.0077), box(0.0013, 0.0046, 0.0044, 0.0077)]),
            spring: new THREE.TubeGeometry(new Coil(), 40, 0.00028, 4, false),
            led: box(0.0036, 0.0007, 0.002),
            leak: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
            stab: box(0.0062, 0.006, 0.012, 0.003),
            wire: new THREE.CylinderGeometry(0.0004, 0.0004, 1, 8).rotateZ(Math.PI / 2),
            legend: buildLegendGeo(legends.cols, legends.rows),
            slab: chassis(SLAB_H - 0.0016, 0.0008, false),
            frame: chassis(FRAME_H - 0.0012, 0.0006, true),
            knob,
            cable: new THREE.TubeGeometry(curve, 260, 0.0018, 8, false),
        };
        const mat = {
            cap: new THREE.MeshStandardMaterial({ color: "#14161d", roughness: 0.58, metalness: 0.02 }),
            alu: new THREE.MeshStandardMaterial({ color: "#17181d", roughness: 0.46, metalness: 0.9 }),
            plate: new THREE.MeshStandardMaterial({ color: "#0b0c10", roughness: 0.5, metalness: 0.8 }),
            base: new THREE.MeshStandardMaterial({ color: "#0c0c0f", roughness: 0.6, metalness: 0.1 }),
            shell: new THREE.MeshStandardMaterial({ color: "#2b2e3a", roughness: 0.25, transparent: true, opacity: 0.55, depthWrite: false, emissive: new THREE.Color("#dfe6ff"), emissiveIntensity: 0 }),
            stem: new THREE.MeshStandardMaterial({ color: "#6b6f80", roughness: 0.4, metalness: 0.2 }),
            spring: new THREE.MeshStandardMaterial({ color: "#aeb3c2", roughness: 0.3, metalness: 1 }),
            led: new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }),
            leak: new THREE.MeshBasicMaterial({ map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
            legend: new THREE.MeshBasicMaterial({ map: legends.texture, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }),
            metal: new THREE.MeshStandardMaterial({ color: "#2a2c33", roughness: 0.3, metalness: 1 }),
            rubber: new THREE.MeshStandardMaterial({ color: "#0a0a0c", roughness: 0.75 }),
            knob: new THREE.MeshStandardMaterial({ color: "#121318", roughness: 0.38, metalness: 0.95 }),
            mark: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.4, 2.4), toneMapped: false }),
            braid: new THREE.MeshStandardMaterial({ map: braid, roughness: 0.9 }),
        };
        const args = {
            base: [geo.houseBase, mat.base, N], shell: [geo.houseShell, mat.shell, N], stem: [geo.stem, mat.stem, N],
            spring: [geo.spring, mat.spring, N], led: [geo.led, mat.led, N], leak: [geo.leak, mat.leak, N],
            stab: [geo.stab, mat.base, STABS.length], wire: [geo.wire, mat.metal, WIRES.length],
            caps: GROUPS.map((g, gi) => [geo.caps[gi], mat.cap, g.keys.length]),
        };
        return { geo, mat, args, tex: [legends.texture, braid] };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => () => {
        res.geo.caps.forEach((g) => g.dispose());
        Object.entries(res.geo).forEach(([k, g]) => { if (k !== "caps") g.dispose(); });
        Object.values(res.mat).forEach((m) => m.dispose());
        res.tex.forEach((t) => t.dispose());
    }, [res]);

    /* ── writers ── */
    const writeKey = useCallback((i) => {
        const k = KEYS[i];
        const caps = capRefs.current[k.g];
        if (!caps || !stemRef.current || !springRef.current) return;
        _o.scale.set(1, 1, 1);
        _o.rotation.set(TILT_ROW[k.r], 0, 0);
        _o.position.set(k.x, CAP_Y + S.lift - S.pos[i], k.z);
        _o.updateMatrix();
        caps.setMatrixAt(k.slot, _o.matrix);
        caps.instanceMatrix.needsUpdate = true;
        const lg = legendRef.current;
        if (lg) {
            const a = lg.geometry.attributes.position;
            for (let c = 0; c < 4; c += 1) {
                _v.set(LQ[c][0], LEG_Y, LQ[c][1]).applyMatrix4(_o.matrix);
                a.setXYZ(i * 4 + c, _v.x, _v.y, _v.z);
            }
            a.needsUpdate = true;
        }
        _o.rotation.set(0, 0, 0);
        _o.position.set(k.x, PLATE_Y - S.pos[i], k.z);
        _o.updateMatrix();
        stemRef.current.setMatrixAt(i, _o.matrix);
        _o.position.set(k.x, PLATE_Y + 0.0022, k.z);
        _o.scale.set(1, 1 - 0.55 * (S.pos[i] / TRAVEL), 1);
        _o.updateMatrix();
        springRef.current.setMatrixAt(i, _o.matrix);
        stemRef.current.instanceMatrix.needsUpdate = true;
        springRef.current.instanceMatrix.needsUpdate = true;
    }, [S]);

    const glowKey = useCallback((i) => {
        const k = KEYS[i];
        const led = ledRef.current;
        const leak = leakRef.current;
        if (!led || !leak) return;
        const f = THREE.MathUtils.clamp((S.wave * 1.6 - k.cx / COLS) / 0.3, 0, 1);
        const L = S.b * f * (1 + S.boost + S.flash[i] * 0.9 + (S.hover === i ? 0.3 : 0));
        led.setColorAt(i, _c.setScalar(2.6 * L));
        leak.setColorAt(i, _c.setScalar(0.55 * L));
        led.instanceColor.needsUpdate = true;
        leak.instanceColor.needsUpdate = true;
        const col = legendRef.current?.geometry.attributes.color;
        if (col) {
            const v = 1.9 * L;
            for (let c = 0; c < 4; c += 1) col.setXYZ(i * 4 + c, v, v, v);
            col.needsUpdate = true;
        }
    }, [S]);

    const applyAll = useCallback(() => {
        for (let i = 0; i < N; i += 1) glowKey(i);
        const master = S.b * THREE.MathUtils.clamp(S.wave * 1.2, 0, 1) * (1 + S.boost);
        res.mat.shell.emissiveIntensity = 0.4 * master;
        if (lightRef.current) lightRef.current.intensity = 0.3 * master;
    }, [S, glowKey, res]);

    /* static instances + first paint (before the first frame) */
    useLayoutEffect(() => {
        const put = (mesh, i, x, y, z, sx = 1, sy = 1, sz = 1) => {
            _o.rotation.set(0, 0, 0);
            _o.position.set(x, y, z);
            _o.scale.set(sx, sy, sz);
            _o.updateMatrix();
            mesh.setMatrixAt(i, _o.matrix);
        };
        KEYS.forEach((k, i) => {
            put(baseRef.current, i, k.x, PLATE_Y, k.z);
            put(shellRef.current, i, k.x, PLATE_Y, k.z);
            put(ledRef.current, i, k.x, PLATE_Y + 0.0004, k.z - 0.0082);
            put(leakRef.current, i, k.x, PLATE_Y + 0.0003, k.z, k.w * P * 1.4, 1, P * 1.4);
        });
        STABS.forEach(([x, z], i) => put(stabRef.current, i, x, PLATE_Y, z));
        WIRES.forEach(([x, z, len], i) => put(wireRef.current, i, x, PLATE_Y + 0.0016, z + 0.006, len, 1, 1));
        [baseRef, shellRef, ledRef, leakRef, stabRef, wireRef].forEach((r) => { r.current.instanceMatrix.needsUpdate = true; });
        for (let i = 0; i < N; i += 1) writeKey(i);
        applyAll();
    }, [writeKey, applyAll]);

    /* ── physics: spring press, bottom-out, top-out bounce ── */
    useFrame((_, dtRaw) => {
        const dt = Math.min(dtRaw, 1 / 30);
        if (S.all) { for (let i = 0; i < N; i += 1) writeKey(i); S.all = false; }
        if (!S.active.size) return;
        S.active.forEach((i) => {
            const down = S.tgt[i] === 1;
            const k = down ? 2200 : 700;
            const c = 2 * Math.sqrt(k) * (down ? 0.95 : 0.34);
            S.vel[i] += (k * ((down ? TRAVEL : 0) - S.pos[i]) - c * S.vel[i]) * dt;
            S.pos[i] += S.vel[i] * dt;
            if (S.pos[i] > TRAVEL) { S.pos[i] = TRAVEL; S.vel[i] *= -0.15; }
            if (S.pos[i] < 0) { S.pos[i] = 0; S.vel[i] *= -0.3; }
            S.flash[i] *= Math.exp(-dt * (down ? 1.5 : 5));
            if (!down && S.pos[i] < 2e-5 && Math.abs(S.vel[i]) < 0.01 && S.flash[i] < 0.01) {
                S.pos[i] = 0; S.vel[i] = 0; S.flash[i] = 0;
                S.active.delete(i);
            }
            writeKey(i);
            glowKey(i);
        });
        if (S.active.size) invalidate();
    });

    const press = useCallback((i) => {
        if (i == null || i < 0) return;
        S.tgt[i] = 1;
        S.flash[i] = 1;
        S.vel[i] = Math.max(S.vel[i], 0.08);
        S.active.add(i);
        invalidate();
    }, [S, invalidate]);

    const release = useCallback((i) => {
        if (i == null || i < 0) return;
        S.tgt[i] = 0;
        S.active.add(i);
        invalidate();
    }, [S, invalidate]);

    /* real keyboard drives the 3D one, mouse release is caught on window */
    useEffect(() => {
        if (!interactive) return undefined;
        const down = (e) => { if (e.repeat) return; const i = INDEX.get(codeToId(e.code)); if (i !== undefined) press(i); };
        const up = (e) => { const i = INDEX.get(codeToId(e.code)); if (i !== undefined) release(i); };
        const letGo = () => {
            if (S.held >= 0) { release(S.held); S.held = -1; }
        };
        const blur = () => { for (let i = 0; i < N; i += 1) if (S.tgt[i]) release(i); };
        window.addEventListener("keydown", down);
        window.addEventListener("keyup", up);
        window.addEventListener("pointerup", letGo);
        window.addEventListener("pointercancel", letGo);
        window.addEventListener("blur", blur);
        return () => {
            window.removeEventListener("keydown", down);
            window.removeEventListener("keyup", up);
            window.removeEventListener("pointerup", letGo);
            window.removeEventListener("pointercancel", letGo);
            window.removeEventListener("blur", blur);
        };
    }, [interactive, press, release, S]);

    /* ── GSAP: backlight level, boot sweep, knob pulse, switch inspection ── */
    useEffect(() => {
        const t = gsap.to(S, { b: brightness, duration: reduced ? 0 : 0.5, ease: "power2.out", onUpdate: () => { applyAll(); invalidate(); } });
        return () => t.kill();
    }, [brightness, reduced, S, applyAll, invalidate]);

    useEffect(() => {
        S.wave = reduced ? 1 : 0;
        applyAll();
        invalidate();
        if (reduced) return undefined;
        const t = gsap.to(S, { wave: 1, duration: 2.4, delay: 0.5, ease: "power2.inOut", onUpdate: () => { applyAll(); invalidate(); } });
        return () => t.kill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (!inspect && !seen.current) return undefined;
        seen.current = true;
        const dur = reduced ? 0 : 0.9;
        const cap = res.mat.cap;
        cap.transparent = true;
        cap.depthWrite = !inspect;
        const tl = gsap.timeline();
        tl.to(S, {
            lift: inspect ? 0.012 : 0, duration: dur, ease: "expo.inOut",
            onUpdate: () => { S.all = true; invalidate(); },
            onComplete: () => capRefs.current.forEach((m) => m?.computeBoundingSphere?.()),
        }, 0)
            .to(cap, { opacity: inspect ? 0.14 : 1, duration: dur, ease: "power2.inOut", onComplete: () => { if (!inspect) { cap.transparent = false; cap.depthWrite = true; } } }, 0)
            .to(res.mat.legend, { opacity: inspect ? 0 : 1, duration: dur * 0.6 }, 0);
        return () => tl.kill();
    }, [inspect, reduced, res, S, invalidate]);

    const onKnob = (e) => {
        if (!interactive) return;
        e.stopPropagation();
        gsap.to(knobRef.current.rotation, { y: `+=${Math.PI / 5}`, duration: 0.35, ease: "back.out(2.2)", onUpdate: invalidate });
        gsap.killTweensOf(S, "boost");
        gsap.fromTo(S, { boost: 0.7 }, { boost: 0, duration: 1.1, ease: "power2.out", onUpdate: () => { applyAll(); invalidate(); } });
    };

    const hoverKey = (i) => {
        if (S.hover === i) return;
        const prev = S.hover;
        S.hover = i;
        if (prev >= 0) glowKey(prev);
        if (i >= 0) glowKey(i);
        invalidate();
    };

    const { geo, mat, args } = res;
    return (
        <>
            <group position={KB_ORIGIN.toArray()} rotation={[TILT, 0, 0]}>
                {/* chassis + plate */}
                <mesh geometry={geo.slab} material={mat.alu} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0008, 0]} />
                <mesh geometry={geo.frame} material={mat.alu} rotation={[-Math.PI / 2, 0, 0]} position={[0, SLAB_H + 0.0006, 0]} />
                <mesh position={[0, PLATE_Y - 0.00075, 0]} material={mat.plate}><boxGeometry args={[COLS * P + 0.0004, 0.0015, ROWS * P + 0.0004]} /></mesh>
                {!lowPower && <pointLight ref={lightRef} position={[0, 0.075, 0.01]} intensity={0} distance={0.55} decay={2} color="#e6ecff" />}

                {/* USB-C port + detachable plug (cable runs in world space below) */}
                <RoundedBox args={[0.0112, 0.0052, 0.0016]} radius={0.0014} smoothness={3} position={[PORT_X, PORT_Y, BZ - 0.0002]} material={mat.metal} />
                <group position={[PORT_X, PORT_Y, BZ]}>
                    <RoundedBox args={[0.0084, 0.0026, 0.014]} radius={0.0012} smoothness={3} position={[0, 0, -0.0045]} material={mat.metal} />
                    <RoundedBox args={[0.0148, 0.0074, 0.021]} radius={0.0026} smoothness={4} position={[0, 0, -0.022]} material={mat.rubber} />
                    <mesh position={[0, 0, -0.04]} rotation={[Math.PI / 2, 0, 0]} material={mat.rubber}><cylinderGeometry args={[0.0036, 0.0021, 0.015, 20]} /></mesh>
                </group>

                {/* switch internals */}
                <instancedMesh ref={baseRef} args={args.base} frustumCulled={false} />
                <instancedMesh ref={stemRef} args={args.stem} frustumCulled={false} />
                <instancedMesh ref={springRef} args={args.spring} frustumCulled={false} />
                <instancedMesh ref={stabRef} args={args.stab} frustumCulled={false} />
                <instancedMesh ref={wireRef} args={args.wire} frustumCulled={false} />
                <instancedMesh ref={ledRef} args={args.led} frustumCulled={false} />
                <instancedMesh ref={leakRef} args={args.leak} frustumCulled={false} renderOrder={1} />
                <instancedMesh
                    ref={shellRef}
                    args={args.shell}
                    frustumCulled={false}
                    renderOrder={2}
                    onPointerDown={(e) => { if (!interactive) return; e.stopPropagation(); S.held = e.instanceId; press(e.instanceId); }}
                />

                {/* keycaps, one instanced mesh per width, every key its own instance */}
                {GROUPS.map((g, gi) => (
                    <instancedMesh
                        key={g.w}
                        ref={(el) => { capRefs.current[gi] = el; }}
                        args={args.caps[gi]}
                        frustumCulled={false}
                        onPointerDown={(e) => { if (!interactive) return; e.stopPropagation(); const i = g.keys[e.instanceId]; S.held = i; press(i); }}
                        onPointerMove={(e) => { if (!interactive) return; e.stopPropagation(); hoverKey(g.keys[e.instanceId]); setHot(true); }}
                        onPointerOut={() => { hoverKey(-1); setHot(false); }}
                    />
                ))}
                <mesh ref={legendRef} geometry={geo.legend} material={mat.legend} frustumCulled={false} renderOrder={3} />

                {/* rotary knob */}
                <group position={[KNOB.x, PLATE_Y, KNOB.z]} onClick={onKnob} onPointerOver={() => setHot(true)} onPointerOut={() => setHot(false)}>
                    <mesh position={[0, 0.001, 0]} material={mat.metal}><cylinderGeometry args={[0.0092, 0.0094, 0.002, 48]} /></mesh>
                    <group ref={knobRef} position={[0, 0.002, 0]}>
                        <mesh geometry={geo.knob} material={mat.knob} position={[0, 0.00625, 0]} />
                        <mesh position={[0, 0.0128, 0]} material={mat.metal}><cylinderGeometry args={[0.0066, 0.0066, 0.0006, 48]} /></mesh>
                        <mesh position={[0, 0.0133, -0.005]} material={mat.mark}><boxGeometry args={[0.0007, 0.0004, 0.003]} /></mesh>
                    </group>
                </group>
            </group>

            <mesh geometry={geo.cable} material={mat.braid} />
        </>
    );
}