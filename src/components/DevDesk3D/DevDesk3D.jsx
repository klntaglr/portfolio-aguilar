import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { HOTSPOTS } from "./hotspots";
import "./DevDesk3D.css";

/* three.js + r3f + postprocessing only download when the card nears the viewport */
const DeskCanvas = lazy(() => import("./DeskCanvas"));

const hasWebGL = () => {
    try {
        const c = document.createElement("canvas");
        return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
        return false;
    }
};

const FOCUSABLE = 'button, [href], [tabindex]:not([tabindex="-1"])';

export default function DevDesk3D({ onOpenChange }) {
    const cardRef = useRef(null);
    const overlayRef = useRef(null);
    const closeRef = useRef(null);
    const openerRef = useRef(null);
    const pointerRef = useRef({ x: 0, y: 0 });

    const [near, setNear] = useState(false);
    const [visible, setVisible] = useState(false);
    const [tabHidden, setTabHidden] = useState(false);
    const [open, setOpen] = useState(false);
    const [focus, setFocus] = useState(null);
    const [env, setEnv] = useState({ webgl: true, reduced: false, lowPower: false });

    useEffect(() => {
        setEnv({
            webgl: hasWebGL(),
            reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
            lowPower: window.matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency || 8) <= 4,
        });
        const onVis = () => setTabHidden(document.hidden);
        document.addEventListener("visibilitychange", onVis);
        return () => document.removeEventListener("visibilitychange", onVis);
    }, []);

    /* load early, render only while on screen */
    useEffect(() => {
        const el = cardRef.current;
        if (!el || typeof IntersectionObserver === "undefined") { setNear(true); setVisible(true); return undefined; }
        const near$ = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "500px" });
        const vis$ = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
        near$.observe(el);
        vis$.observe(el);
        return () => { near$.disconnect(); vis$.disconnect(); };
    }, []);

    const onMove = useCallback((e) => {
        const r = e.currentTarget.getBoundingClientRect();
        pointerRef.current = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -(((e.clientY - r.top) / r.height) * 2 - 1) };
    }, []);
    const onLeave = useCallback(() => { pointerRef.current = { x: 0, y: 0 }; }, []);

    const openDesk = () => {
        openerRef.current = document.activeElement;
        setFocus(null);
        setOpen(true);
        onOpenChange?.(true);
    };

    const closeDesk = useCallback(() => {
        const el = overlayRef.current;
        const done = () => {
            setOpen(false);
            setFocus(null);
            onOpenChange?.(false);
            openerRef.current?.focus?.();
        };
        if (!el || env.reduced) { done(); return; }
        const r = cardRef.current.getBoundingClientRect();
        gsap.to(el, {
            clipPath: `inset(${r.top}px ${window.innerWidth - r.right}px ${window.innerHeight - r.bottom}px ${r.left}px round 6px)`,
            duration: 0.7,
            ease: "expo.inOut",
            onComplete: done,
        });
    }, [env.reduced, onOpenChange]);

    /* grow the overlay out of the card's rectangle */
    useLayoutEffect(() => {
        if (!open) return undefined;
        const el = overlayRef.current;
        closeRef.current?.focus({ preventScroll: true });
        if (!el || env.reduced) return undefined;
        const r = cardRef.current.getBoundingClientRect();
        const tween = gsap.fromTo(
            el,
            { clipPath: `inset(${r.top}px ${window.innerWidth - r.right}px ${window.innerHeight - r.bottom}px ${r.left}px round 6px)` },
            { clipPath: "inset(0px 0px 0px 0px round 0px)", duration: 0.9, ease: "expo.inOut" }
        );
        return () => tween.kill();
    }, [open, env.reduced]);

    /* Esc to close, Tab stays inside the dialog */
    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => {
            if (e.key === "Escape") { e.preventDefault(); closeDesk(); return; }
            if (e.key !== "Tab" || !overlayRef.current) return;
            const items = Array.from(overlayRef.current.querySelectorAll(FOCUSABLE)).filter((n) => !n.disabled && n.offsetParent !== null);
            if (!items.length) return;
            const first = items[0];
            const last = items[items.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, closeDesk]);

    const pick = useCallback((id) => setFocus((cur) => (cur === id ? null : id)), []);
    const active = HOTSPOTS.find((h) => h.id === focus);
    const cardActive = near && visible && !open && !tabHidden;

    return (
        <>
            <div className="dd-card" ref={cardRef} onPointerMove={onMove} onPointerLeave={onLeave}>
                {env.webgl && near && (
                    <Suspense fallback={null}>
                        <DeskCanvas mode="card" active={cardActive} focus={null} onFocus={() => {}} pointerRef={pointerRef} reduced={env.reduced} lowPower={env.lowPower} />
                    </Suspense>
                )}
                {!env.webgl && <p className="dd-card__nogl">3D preview needs WebGL.</p>}
                {env.webgl && (
                    <button type="button" className="dd-card__hit" onClick={openDesk} aria-label="Open the interactive 3D developer desk">
                        <span className="dd-card__pill">
                            Explore
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                                <path d="M7 1h4v4M5 7l6-6M11 8v3H1V1h3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </span>
                    </button>
                )}
            </div>

            {open &&
                createPortal(
                    <div
                        className="dd-overlay"
                        ref={overlayRef}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Interactive 3D developer desk"
                        onPointerMove={onMove}
                        onPointerLeave={onLeave}
                    >
                        <div className="dd-canvas">
                            <Suspense fallback={<p className="dd-loading">Setting up the desk...</p>}>
                                <DeskCanvas mode="full" active={!tabHidden} focus={focus} onFocus={pick} pointerRef={pointerRef} reduced={env.reduced} lowPower={env.lowPower} />
                            </Suspense>
                        </div>

                        <header className="dd-bar">
                            <p className="dd-bar__title">Vibe coding :D</p>
                            <button type="button" className="dd-close" ref={closeRef} onClick={closeDesk} aria-label="Close the 3D desk">
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                                    <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                                </svg>
                            </button>
                        </header>

                        <section className="dd-info" aria-live="polite" key={focus || "intro"}>
                            <h3 className="dd-info__title">{active ? active.title : "A working desk"}</h3>
                            <p className="dd-info__body">
                                {active ? active.body : "Drag to look around. Tap a dot, or pick something below, to move in closer."}
                            </p>
                        </section>

                        <nav className="dd-chips" aria-label="Areas of the desk">
                            <button type="button" className={`dd-chip${focus ? "" : " is-active"}`} onClick={() => setFocus(null)} aria-pressed={!focus}>Overview</button>
                            {HOTSPOTS.map((h) => (
                                <button key={h.id} type="button" className={`dd-chip${focus === h.id ? " is-active" : ""}`} onClick={() => setFocus(h.id)} aria-pressed={focus === h.id}>
                                    {h.label}
                                </button>
                            ))}
                        </nav>
                        <p className="dd-hint" aria-hidden="true">Drag to orbit. Scroll to zoom.</p>
                    </div>,
                    document.body
                )}
        </>
    );
}