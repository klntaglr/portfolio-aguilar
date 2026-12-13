import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const EASE = "expo.out";
export const FRAMER_EASE = [0.16, 1, 0.3, 1];
export const START = "top 88%";
export const TOGGLE = "play none none none";
export const SMOOTHER = { smooth: 1.2, effects: true };

/* kapareho ng media query sa Russell.css at ng touch branch ng Russell.jsx */
export const IS_TOUCH_QUERY = "(pointer: coarse), (max-width: 767px)";
export const IS_TOUCH = typeof window !== "undefined" && window.matchMedia(IS_TOUCH_QUERY).matches;
const isTouch = () => window.matchMedia(IS_TOUCH_QUERY).matches;

/* touch: walang auto-refresh, kasi nagre-refresh ang ScrollTrigger kapag nagpakita o nawala ang address bar at nagjo-jump ang scroll */
ScrollTrigger.config({
    ignoreMobileResize: true,
    ...(IS_TOUCH && { autoRefreshEvents: "none" }),
});

/* dahil walang auto-refresh, mano-manong refresh lang kapag nag-rotate */
if (IS_TOUCH) {
    window.addEventListener("orientationchange", () => setTimeout(() => ScrollTrigger.refresh(), 400));
}
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* masked word reveal (headings) */
export function revealWords(words, trigger) {
    const useBlur = !isTouch();
    return gsap.fromTo(
        words,
        { yPercent: 60, opacity: 0, ...(useBlur && { filter: "blur(8px)" }) },
        {
            yPercent: 0,
            opacity: 1,
            ...(useBlur && { filter: "blur(0px)", clearProps: "filter" }),
            duration: 1.3,
            ease: EASE,
            stagger: 0.08,
            scrollTrigger: { trigger, start: START, toggleActions: TOGGLE },
        }
    );
}

/* premium fade-up: opacity + rise + soft blur that resolves to sharp */
export function fadeUp(targets, trigger, { y = 32, delay = 0, stagger = 0.1, start = START, blur = true } = {}) {
    const useBlur = blur && !isTouch();
    return gsap.fromTo(
        targets,
        { y, opacity: 0, ...(useBlur && { filter: "blur(6px)" }) },
        {
            y: 0,
            opacity: 1,
            ...(useBlur && { filter: "blur(0px)", clearProps: "filter" }),
            duration: 1.3,
            delay,
            stagger,
            ease: EASE,
            scrollTrigger: { trigger, start, toggleActions: TOGGLE },
        }
    );
}

/* same fade, but every element gets its own trigger */
export function fadeUpEach(targets, opts) {
    gsap.utils.toArray(targets).forEach((el) => fadeUp(el, el, opts));
}

/* framer-motion props for hero text on load */
export function heroIn(delay = 0, y = 48) {
    if (reduced()) return { initial: false, animate: { opacity: 1, y: 0 } };
    return {
        initial: { opacity: 0, y, filter: "blur(8px)" },
        animate: { opacity: 1, y: 0, filter: "blur(0px)" },
        transition: { duration: 1.2, delay, ease: FRAMER_EASE },
    };
}

/* footer curtain reveal: content starts tucked up, slides down as the footer scrolls into view */
export function footerReveal(scope) {
    const footer = document.querySelector(scope);
    if (!footer || isTouch()) return;
    gsap.fromTo(
        Array.from(footer.children),
        { y: () => -window.innerHeight * 0.35, opacity: 0.15 },
        {
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
                trigger: footer,
                start: "top bottom",
                end: "bottom bottom",
                scrub: true,
                invalidateOnRefresh: true,
            },
        }
    );
}

/* one trigger for a whole group: staggered fade, plays once and stays */
export function fadeUpGroup(targets, trigger, { y = 40, stagger = 0.12, start = "top 80%" } = {}) {
    return gsap.fromTo(
        targets,
        { y, opacity: 0 },
        {
            y: 0,
            opacity: 1,
            duration: 1.3,
            ease: EASE,
            stagger,
            scrollTrigger: { trigger, start, once: true },
        }
    );
}