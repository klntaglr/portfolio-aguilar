import { useEffect, useRef } from "react";
import "./AsciiPortrait.css";

const CELL = 3;    // dot grid in px, smaller = more detail
const ZOOM = 1.7;  // 1 = whole body, higher = closer to the face
const RADIUS = 70; // cursor reach in px
const PUSH = 18;   // how far dots move
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export default function AsciiPortrait({ src, alt = "", className = "" }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const img = new Image();
        const mouse = { x: -999, y: -999 };
        let cells = [], w = 0, h = 0, frame = 0, dead = false;

        const draw = () => {
            frame = 0;
            let moving = false;
            ctx.clearRect(0, 0, w, h);
            for (const c of cells) {
                const dx = c.x + c.ox - mouse.x;
                const dy = c.y + c.oy - mouse.y;
                const d = Math.hypot(dx, dy) || 1;
                const force = d < RADIUS ? 1 - d / RADIUS : 0;
                const tx = still ? 0 : (dx / d) * force * PUSH;
                const ty = still ? 0 : (dy / d) * force * PUSH;
                c.vx = (c.vx + (tx - c.ox) * 0.12) * 0.76;
                c.vy = (c.vy + (ty - c.oy) * 0.12) * 0.76;
                c.ox += c.vx;
                c.oy += c.vy;
                if (Math.abs(c.vx) + Math.abs(c.vy) > 0.02) moving = true;
                ctx.fillStyle = c.color;
                ctx.fillRect(c.x + c.ox, c.y + c.oy, CELL - 0.6, CELL - 0.6);
            }
            if (moving) frame = requestAnimationFrame(draw);
        };
        const wake = () => { if (!frame) frame = requestAnimationFrame(draw); };

        const build = () => {
            w = canvas.clientWidth;
            h = canvas.clientHeight;
            if (!w || !h || !img.naturalWidth) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const cols = Math.ceil(w / CELL), rows = Math.ceil(h / CELL);
            const off = document.createElement("canvas");
            off.width = cols;
            off.height = rows;
            const o = off.getContext("2d", { willReadFrequently: true });
            const fit = Math.min(w / img.naturalWidth, h / img.naturalHeight) * ZOOM;
            const iw = (img.naturalWidth * fit) / CELL, ih = (img.naturalHeight * fit) / CELL;
            // head stays near the top, the body runs off the bottom edge
            o.drawImage(img, (cols - iw) / 2, rows * 0.08, iw, ih);
            const px = o.getImageData(0, 0, cols, rows).data;

            cells = [];
            for (let y = 0; y < rows; y++) {
                for (let x = 0; x < cols; x++) {
                    const i = (y * cols + x) * 4;
                    if (px[i + 3] < 128) continue;
                    const lum = (px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114) / 255;
                    const dither = (BAYER[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * 0.14;
                    const v = Math.max(0, Math.min(1, Math.pow(lum, 0.75) * 1.05 + 0.06 + dither));
                    const gain = v / Math.max(lum, 0.08);
                    const r = Math.round(Math.min(255, px[i] * gain));
                    const g = Math.round(Math.min(255, px[i + 1] * gain));
                    const b = Math.round(Math.min(255, px[i + 2] * gain));
                    cells.push({ x: x * CELL, y: y * CELL, color: `rgb(${r},${g},${b})`, ox: 0, oy: 0, vx: 0, vy: 0 });
                }
            }
            wake();
        };

        const move = (e) => {
            const r = canvas.getBoundingClientRect();
            mouse.x = (e.clientX - r.left) * (w / r.width);
            mouse.y = (e.clientY - r.top) * (h / r.height);
            wake();
        };
        const leave = () => { mouse.x = mouse.y = -999; wake(); };
        const events = { pointermove: move, pointerdown: move, pointerleave: leave, pointerup: leave, pointercancel: leave };
        Object.entries(events).forEach(([n, f]) => canvas.addEventListener(n, f));

        const ro = new ResizeObserver(build);
        img.onload = () => { if (!dead) ro.observe(canvas); };
        img.src = src;

        return () => {
            dead = true;
            ro.disconnect();
            cancelAnimationFrame(frame);
            Object.entries(events).forEach(([n, f]) => canvas.removeEventListener(n, f));
        };
    }, [src]);

    return (
        <div className={`ascii ${className}`}>
            <canvas ref={canvasRef} role="img" aria-label={alt} />
        </div>
    );
}