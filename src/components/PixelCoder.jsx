import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

const px = (x, y, w, h, fill, className) => (
    <rect x={x} y={y} width={w} height={h} fill={fill} className={className} />
);

export default function PixelCoder() {
    const ref = useRef(null);

    useLayoutEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
        const ctx = gsap.context(() => {
            gsap.to(".eye", { scaleY: 0.15, transformOrigin: "50% 50%", duration: 0.08, yoyo: true, repeat: -1, repeatDelay: 2.4 });
            gsap.to(".tail", { rotation: 14, svgOrigin: "19 18", duration: 0.7, ease: "sine.inOut", yoyo: true, repeat: -1 });
            gsap.to(".paw", { y: -1, duration: 0.16, ease: "steps(1)", yoyo: true, repeat: -1, stagger: 0.16 });
        }, ref);
        return () => ctx.revert();
    }, []);

    return (
        <svg ref={ref} className="pixel-coder" viewBox="0 0 24 22" shapeRendering="crispEdges" overflow="visible" aria-hidden="true">
            {/* buntot */}
            <g className="tail">
                {px(18, 17, 4, 2, "#34343d")}
                {px(21, 11, 2, 7, "#34343d")}
                {px(21, 10, 2, 1, "#6a6a76")}
            </g>

            {/* tainga na may tuft */}
            {px(4, 0, 1, 2, "#6a6a76")}
            {px(4, 2, 3, 4, "#34343d")}
            {px(17, 0, 1, 2, "#6a6a76")}
            {px(15, 2, 3, 4, "#34343d")}
            {px(5, 4, 1, 2, "#7a5560")}
            {px(16, 4, 1, 2, "#7a5560")}

            {/* ulo: ibabaw maliwanag, kanan madilim para 3D */}
            {px(4, 5, 14, 9, "#34343d")}
            {px(4, 5, 14, 1, "#565662")}
            {px(18, 6, 2, 9, "#17171b")}
            {px(2, 10, 2, 3, "#34343d")}

            {/* mata */}
            <g className="eye">{px(6, 8, 3, 3, "#e8ecdf")}{px(7, 8, 1, 3, "#050505")}</g>
            <g className="eye">{px(13, 8, 3, 3, "#e8ecdf")}{px(14, 8, 1, 3, "#050505")}</g>
            {px(10, 11, 2, 1, "#e394a6")}

            {/* laptop */}
            {px(5, 14, 12, 6, "#a4a4ae")}
            {px(17, 15, 1, 6, "#60606a")}
            {px(10, 16, 2, 2, "#fff")}
            {px(3, 20, 16, 1, "#d0d0d8")}
            {px(4, 21, 16, 1, "#60606a")}

            {/* paws */}
            {px(2, 18, 3, 2, "#565662", "paw")}
            {px(17, 18, 3, 2, "#565662", "paw")}
        </svg>
    );
}