import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import "./PageLoader.css";

/* ─────────────────────────────────────────────────────────────
   PageLoader — Russell Aguilar
   desktop: ink line → full screen → logo slices glitch in → logo window zooms open
   phones / low-end: ink line → full screen → logo → fade (transform + opacity only)
   ───────────────────────────────────────────────────────────── */

const BLOCK_D = "M111.5 89.5H309.5V179.5H211.5V274.5H111.5Z";
const R_D =
    "M389 410.3L281 410.4L274 409.9L271.8 408L212.7 342L212.5 278L213 276.2L232 276.2L249 275.5L264 273.3L273 271.1L285 266.4L295 260.3L298.6 257L302.3 253L305.5 248L308.3 242L309.3 238L310.3 227L310.3 182L310.3 181L311 180.4L410 180.3L411.5 181L411.5 227L410.5 241L408.2 252L405.3 261L401.5 269L397.3 276L391.3 284L384 291.5L376 298.3L363 307.4L342 318.3L335 321.3L314.8 328L315.8 330L389.6 409L389.7 410Z";
const LOGO_D = `${BLOCK_D}${R_D}`;

const BOX = { x: 111.5, y: 89.5, w: 300, h: 321 };
const PIVOT = { x: 162, y: 182 };
const PIVOT_CLEAR = 48;
const BANDS = 5;
const BAND_H = BOX.h / BANDS;
const MAX_WAIT = 6000;
const FAILSAFE = 15000;

const withTimeout = (promise, ms) =>
    Promise.race([promise, new Promise((resolve) => setTimeout(resolve, ms))]);

const preloadImage = (src) => {
    const img = new Image();
    img.src = src;
    return img.decode
        ? img.decode().catch(() => {})
        : new Promise((resolve) => {
              img.onload = img.onerror = resolve;
          });
};

const isLiteDevice = () =>
    window.matchMedia("(pointer: coarse)").matches ||
    (navigator.hardwareConcurrency || 8) <= 4 ||
    (navigator.deviceMemory || 8) <= 4;

export default function PageLoader({ preload = [], onMountSite, onDone }) {
    const rootRef = useRef(null);
    const cbs = useRef({ onMountSite, onDone });
    cbs.current = { onMountSite, onDone };

    useLayoutEffect(() => {
        const el = rootRef.current;
        if (!el) return undefined;

        const q = gsap.utils.selector(el);
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const lite = isLiteDevice();
        const live = [];
        const zoom = { s: 1 };

        let dead = false;
        let finished = false;
        let siteMounted = false;
        let vw = 0;
        let vh = 0;
        let k = 1;
        let tx = 0;
        let ty = 0;

        const layout = () => {
            vw = el.clientWidth;
            vh = el.clientHeight;
            const size = Math.min(vw * 0.46, vh * 0.36, 280);
            k = size / BOX.h;
            tx = vw / 2 - k * (BOX.x + BOX.w / 2);
            ty = vh / 2 - k * (BOX.y + BOX.h / 2);
            q(".pl__place").forEach((p) => p.setAttribute("transform", `translate(${tx} ${ty}) scale(${k})`));
        };
        layout();
        window.addEventListener("resize", layout);

        const stop = (e) => e.preventDefault();
        const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);
        const onKey = (e) => SCROLL_KEYS.has(e.key) && e.preventDefault();
        el.addEventListener("wheel", stop, { passive: false });
        el.addEventListener("touchmove", stop, { passive: false });
        window.addEventListener("keydown", onKey);

        const mountSite = () => {
            if (siteMounted || dead) return;
            siteMounted = true;
            cbs.current.onMountSite?.();
        };
        const finish = () => {
            if (finished || dead) return;
            finished = true;
            mountSite();
            cbs.current.onDone?.();
        };
        const failsafe = window.setTimeout(finish, FAILSAFE);

        const fontsReady = document.fonts?.ready ?? Promise.resolve();
        const windowLoaded =
            document.readyState === "complete"
                ? Promise.resolve()
                : new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
        const ready = withTimeout(
            Promise.all([fontsReady, windowLoaded, ...preload.map(preloadImage)]),
            MAX_WAIT
        );

        const ctx = gsap.context(() => {
            const [paper] = q(".pl__paper");
            const [ink] = q(".pl__ink");
            const [cut] = q(".pl__cut");
            const [logo] = q(".pl__logo");
            const bands = q(".pl__band");
            const ghosts = q(".pl__ghost");
            const whole = q(".pl__whole");

            if (reduce) {
                gsap.set(paper, { autoAlpha: 0 });
                gsap.set(ink, { scale: 1 });
                gsap.set([logo, whole], { autoAlpha: 1 });
                const hold = new Promise((resolve) => setTimeout(resolve, 600));
                Promise.all([ready, hold]).then(() => {
                    if (dead) return;
                    mountSite();
                    live.push(gsap.to(el, { autoAlpha: 0, duration: 0.4, onComplete: finish }));
                });
                return;
            }

            const applyZoom = () => {
                const { x, y } = PIVOT;
                const m = `translate(${x} ${y}) scale(${zoom.s}) translate(${-x} ${-y})`;
                q(".pl__zoom").forEach((n) => n.setAttribute("transform", m));
            };

            /* desktop only: the logo becomes a window onto the site */
            const reveal = () => {
                if (dead) return;
                const px = tx + k * PIVOT.x;
                const py = ty + k * PIVOT.y;
                const far = Math.hypot(Math.max(px, vw - px), Math.max(py, vh - py));
                live.push(
                    gsap.to(zoom, {
                        s: (far / (PIVOT_CLEAR * k)) * 1.06,
                        duration: 1.3,
                        ease: "expo.in",
                        onUpdate: applyZoom,
                        onComplete: finish,
                    })
                );
            };

            const outro = () => {
                layout();
                const tl = gsap.timeline();
                live.push(tl);

                /* one div, two scales: line draws out, then opens */
                tl.fromTo(ink, { scaleX: 0, scaleY: 2 / vh }, { scaleX: 1, duration: 0.45, ease: "expo.inOut" })
                    .to(ink, { scaleY: 1, duration: 0.8, ease: "expo.inOut" })
                    .set(paper, { autoAlpha: 0 });

                if (lite) {
                    tl.set(whole, { autoAlpha: 1 })
                        .fromTo(logo, { autoAlpha: 0, scale: 0.86 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "power3.out" })
                        .call(mountSite) // site renders while the screen is still
                        .to(logo, { autoAlpha: 0, scale: 1.12, duration: 0.3, ease: "power2.in" }, "+=0.5")
                        .to(el, { autoAlpha: 0, duration: 0.4, ease: "power1.out", onComplete: finish });
                    return;
                }

                const dir = (i) => (i % 2 ? 1 : -1);
                const off = BOX.w * 0.7;
                const slide = { x: 0, autoAlpha: 1, duration: 0.8, ease: "expo.out", stagger: 0.06 };

                tl.set(logo, { autoAlpha: 1 })
                    .addLabel("logo", "-=0.3")
                    .fromTo(bands, { x: (i) => dir(i) * off, autoAlpha: 0 }, slide, "logo")
                    .fromTo(ghosts, { x: (i) => dir(i) * off, autoAlpha: 0 }, slide, "logo+=0.1")
                    .to(bands, { x: (i) => dir(i) * 18, duration: 0.06, ease: "none" }, "logo+=1.1")
                    .to(ghosts, { x: (i) => -dir(i) * 24, duration: 0.06, ease: "none" }, "logo+=1.13")
                    .to([...bands, ...ghosts], { x: 0, duration: 0.22, ease: "expo.out" }, "logo+=1.3")
                    .to(ghosts, { autoAlpha: 0, duration: 0.3 }, "logo+=1.6")
                    .set(whole, { autoAlpha: 1 }, "logo+=1.65")
                    .set(bands, { autoAlpha: 0 }, "logo+=1.65")
                    .call(mountSite, null, "logo+=1.8")
                    /* swap the ink div for the masked svg only now */
                    .set(cut, { autoAlpha: 1 }, "logo+=2.3")
                    .set(ink, { autoAlpha: 0 }, "logo+=2.3")
                    .to(zoom, { s: 0.88, duration: 0.45, ease: "power2.inOut", onUpdate: applyZoom }, "logo+=2.3")
                    .to(logo, { autoAlpha: 0, duration: 0.45 }, "logo+=2.3")
                    .to(q(".pl__zoom-hole"), { opacity: 1, duration: 0.45 }, "logo+=2.3")
                    .call(reveal, null, "logo+=2.75");
            };

            const beat = new Promise((resolve) => setTimeout(resolve, lite ? 250 : 600));
            Promise.all([ready, beat]).then(() => {
                if (!dead) ctx.add(outro);
            });
        }, el);

        return () => {
            dead = true;
            window.clearTimeout(failsafe);
            window.removeEventListener("resize", layout);
            window.removeEventListener("keydown", onKey);
            el.removeEventListener("wheel", stop);
            el.removeEventListener("touchmove", stop);
            live.forEach((t) => t.kill());
            ctx.revert();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="pl" ref={rootRef} role="status" aria-live="polite">
            <span className="pl__sr">Loading</span>
            <div className="pl__paper" />
            <div className="pl__ink" />

            <svg className="pl__svg pl__cut" aria-hidden="true" focusable="false">
                <defs>
                    <mask id="pl-hole" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
                        <rect width="100%" height="100%" fill="#fff" />
                        <g className="pl__place">
                            <g className="pl__zoom pl__zoom-hole" fill="#000" opacity="0">
                                <path d={LOGO_D} />
                            </g>
                        </g>
                    </mask>
                </defs>
                <rect className="pl__cut-ink" width="100%" height="100%" mask="url(#pl-hole)" />
            </svg>

            <svg className="pl__svg pl__logo" aria-hidden="true" focusable="false">
                <defs>
                    <path id="pl-r" d={LOGO_D} />
                    {Array.from({ length: BANDS }, (_, i) => (
                        <clipPath id={`pl-band-${i}`} key={i}>
                            <rect x={BOX.x - 80} y={BOX.y + i * BAND_H - 0.5} width={BOX.w + 160} height={BAND_H + 1} />
                        </clipPath>
                    ))}
                </defs>
                <g className="pl__place">
                    <g className="pl__zoom">
                        {["pl__ghost", "pl__band"].map((name) =>
                            Array.from({ length: BANDS }, (_, i) => (
                                <g className={name} key={`${name}-${i}`} clipPath={`url(#pl-band-${i})`}>
                                    <use href="#pl-r" />
                                </g>
                            ))
                        )}
                        <g className="pl__whole">
                            <use href="#pl-r" />
                        </g>
                    </g>
                </g>
            </svg>
        </div>
    );
}