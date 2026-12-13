import { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { useGSAP } from "@gsap/react";
import { SplitText as GSAPSplitText } from "gsap/SplitText";
import { Link } from "react-router-dom";
gsap.registerPlugin(ScrollTrigger, ScrollSmoother, useGSAP, GSAPSplitText);
ScrollTrigger.config({
    ignoreMobileResize: true,
    /* touch: never auto-refresh. a refresh moves the page scroll and pulls you back mid-swipe */
    ...(window.matchMedia("(pointer: coarse), (max-width: 767px)").matches && { autoRefreshEvents: "none" }),
});
import "./Russell.css";
import { revealWords, fadeUp, footerReveal, heroIn, SMOOTHER } from "../lib/motion";

import TiltMenu from "../components/TiltMenu";
import { FiCheck } from "react-icons/fi";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cursor02Icon, MousePointerClickIcon } from "@hugeicons/core-free-icons";
import logoImage from "../assets/logo.png";
import projectImage from "../assets/CI.svg";
import corpoImage from "../assets/corpo.svg";
import reseImage from "../assets/rese.svg";
import kanrielImage from "../assets/Kanriel.svg";
import bangkalImage from "../assets/bangkalproject.png";
import portraitImage from "../assets/grad.jpg";
import portraitImage1 from "../assets/mockup4.jpg";
// ← your about photo
import boothPhoto from "../assets/booth_photo 1.svg";
import enov8tiveLogo from "../assets/enov8tive.png";
import rtcImage from "../assets/RTC.png";
import microsoftCert from "../assets/MicrosoftUX.png";
import googleCert from "../assets/GoogleUX.png";
import responsiveCert from "../assets/responsive.png";
import frontendCert from "../assets/frontend.png";
import bestDesignCert from "../assets/bestdesign.png";
import citeCert from "../assets/CITE1.png";
import enoCerti from "../assets/enocerti.jpg";
import spiralBackground from "../assets/spiralbg.webp";
export function MagneticButton({ children, href, ...props }) {
    const btnRef = useRef(null);
    const fillRef = useRef(null);

    const handleMouseMove = useCallback((e) => {
        if (!window.matchMedia("(hover: hover)").matches) return;
        const btn = btnRef.current;
        if (!btn) return;
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        gsap.to(btn, {
            x: x * 0.35,
            y: y * 0.35,
            duration: 0.4,
            ease: "power2.out",
        });
    }, []);
    const handleMouseEnter = useCallback((e) => {
        if (!window.matchMedia("(hover: hover)").matches) return;
        const btn = btnRef.current;
        const fill = fillRef.current;
        if (!btn || !fill) return;
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        gsap.killTweensOf(fill);
        gsap.set(fill, {
            x: x,
            y: y,
            xPercent: -50,
            yPercent: -50,
            scale: 0,
            left: 0,
            top: 0,
        });
        gsap.to(fill, {
            scale: 120,
            duration: 4.5,
            ease: "expo.out",
        });
    }, []);

    const handleMouseLeave = useCallback((e) => {
        if (!window.matchMedia("(hover: hover)").matches) return;
        const btn = btnRef.current;
        const fill = fillRef.current;
        if (!btn || !fill) return;
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        gsap.killTweensOf(fill);
        gsap.set(fill, {
            x: x,
            y: y,
            xPercent: -50,
            yPercent: -50,
            left: 0,
            top: 0,
        });
        gsap.to(fill, {
            scale: 0,
            duration: 0.7,
            ease: "power2.inOut",
        });
        gsap.to(btn, {
            x: 0,
            y: 0,
            duration: 0.7,
            ease: "elastic.out(1, 0.35)",
        });
    }, []);

    const Component = href ? Link : "button";

    return (
        <Component
            ref={btnRef}
            to={href}
            type={href ? undefined : "button"}
            className={`magnetic-btn${props.className ? ` ${props.className}` : ""}`}
            onClick={props.onClick}
            onMouseMove={handleMouseMove}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            <span ref={fillRef} className="magnetic-btn__fill" />
            <span className="magnetic-btn__text">{children}</span>
        </Component>
    );
}

function CertPreview({ pos, visible, imgSrc, imageFit = "cover", showButton = true }) {
    return (
        <motion.div
            className="certs__preview"
            animate={{
                x: pos.x,
                y: pos.y,
                opacity: visible ? 1 : 0,
                scale: visible ? 1 : 0.85,
            }}
            transition={{
                x: { duration: 0.06, ease: "linear" },
                y: { duration: 0.06, ease: "linear" },
                opacity: { duration: 0.2 },
                scale: { duration: 0.25, ease: [0.16, 1, 0.3, 1] },
            }}
        >
            {imgSrc && <img src={imgSrc} alt="cert preview" style={{ objectFit: imageFit }} />}
            {showButton && (
                <div className="certs__preview-circle">
                    <span>Verify</span>
                </div>
            )}
        </motion.div>
    );
}
/* ── SplitText: masked word-by-word reveal ── */
function SplitText({ as: Tag = "h2", className = "", children, ...rest }) {
    const words = String(children).split(" ");
    return (
        <Tag className={className} {...rest}>
            {words.map((w, i) => (
                <span key={i}>
                    <span className="rs-mask">
                        <span className="rs-mask__inner">{w}</span>
                    </span>
                    {i < words.length - 1 ? " " : ""}
                </span>
            ))}
        </Tag>
    );
}

export default function Russell() {
    const rootRef = useRef(null);
    const showcaseRef = useRef(null);
    const rollingRef = useRef(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [copiedLabel, setCopiedLabel] = useState("");
    const [certPreview, setCertPreview] = useState({ visible: false, x: 0, y: 0, img: null, imageFit: "cover", hasLink: true });
    const certsRef = useRef(null);

    const experienceData = [
        {
            id: "enov8tive",
            logo: enov8tiveLogo,
            company: "Enov8tive",
            role: "UI/UX Designer",
            date: "June 2026 - Present",
            location: "Taguig City",
            preview: boothPhoto,
            previewFit: "contain",
            current: true,
        },
        {
            id: "rtc",
            logo: null,
            company: "Regional Trial Court",
            role: "UI/UX Designer & Frontend Dev Intern",
            date: "Feb – May 2026",
            location: "Malolos, Bulacan",
            preview: rtcImage,
            current: false,
        },
    ];

    const earnedData = [
        {
            id: "microsoft",
            issuer: "Microsoft",
            title: "UX Design Professional Certificate",
            date: "2026",
            source: "Coursera",
            preview: microsoftCert,
            link: "https://www.coursera.org/account/accomplishments/specialization/P5944BGSCQGU",
        },
        {
            id: "google",
            issuer: "Google",
            title: "UX Design Certificate",
            date: "2026",
            source: "Coursera",
            preview: googleCert,
            link: "https://www.coursera.org/account/accomplishments/specialization/VV2F4V6ODWAJ",
        },
        {
            id: "responsive",
            issuer: "freeCodeCamp",
            title: "Responsive Web Design",
            date: "Jan 2026",
            source: "Self-paced",
            preview: responsiveCert,
            link: "https://freecodecamp.org/certification/klntaglr/responsive-web-design-v9",
        },
        {
            id: "frontend",
            issuer: "freeCodeCamp",
            title: "Front End Development Libraries V8",
            date: "Dec 2025",
            source: "Self-paced",
            preview: frontendCert,
            link: "https://freecodecamp.org/certification/klntaglr/front-end-development-libraries",
        },
    ];

    const honoursData = [
        {
            id: "enov8tive-recognition",
            issuer: "Enov8tive",
            title: "Most Promising New Hire",
            date: "Sep 2026",
            source: "Taguig City",
            preview: enoCerti,
            link: null,
        }, {
            id: "bestdesign",
            issuer: "La Consolacion University",
            title: "Best in System Design",
            date: "May 2026",
            source: "Malolos, Bulacan",
            preview: bestDesignCert,
            link: "https://www.facebook.com/share/1BzPMK8U96/",
        },
        {
            id: "cite",
            issuer: "CITE Research Colloquium",
            title: "Certificate of Participation",
            date: "May 2026",
            source: "Malolos, Bulacan",
            preview: citeCert,
            link: null,
        },

    ];

    const totalCerts = experienceData.length + earnedData.length + honoursData.length;

    const handleCertHover = (item) => {
        setCertPreview({
            visible: true,
            x: 0,
            y: 0,
            img: item.preview,
            imageFit: item.previewFit || "cover",
            hasLink: !!item.link,
        });
    };

    const handleCertMove = (e) => {
        const rect = certsRef.current?.getBoundingClientRect();
        if (!rect) return;
        setCertPreview((p) => ({ ...p, x: e.clientX - rect.left, y: e.clientY - rect.top }));
    };

    const handleCertLeave = () => {
        setCertPreview((p) => ({ ...p, visible: false }));
    };

    const handleCertClick = (link) => {
        if (link) window.open(link, "_blank", "noopener,noreferrer");
    };

    const copyContact = async (value, label) => {
        try {
            await navigator.clipboard.writeText(value);
            setCopiedLabel(label);
            window.setTimeout(() => setCopiedLabel(""), 2200);
        } catch {
            setCopiedLabel("");
        }
    };
    const rollingItems = ["UI/UX designer.", "web designer.", "mobile designer."];

    useEffect(() => {
        const smoother = ScrollSmoother.get();
        const previousBodyOverflow = document.body.style.overflow;
        const previousHtmlOverflow = document.documentElement.style.overflow;
        const preventScroll = (event) => event.preventDefault();
        const preventKeyScroll = (event) => {
            if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) {
                event.preventDefault();
            }
        };

        if (isMenuOpen) {
            document.body.style.overflow = "hidden";
            document.documentElement.style.overflow = "hidden";
            smoother?.paused(true);
            window.addEventListener("wheel", preventScroll, { passive: false });
            window.addEventListener("touchmove", preventScroll, { passive: false });
            window.addEventListener("keydown", preventKeyScroll, { passive: false });
        }

        return () => {
            document.body.style.overflow = previousBodyOverflow;
            document.documentElement.style.overflow = previousHtmlOverflow;
            smoother?.paused(false);
            window.removeEventListener("wheel", preventScroll);
            window.removeEventListener("touchmove", preventScroll);
            window.removeEventListener("keydown", preventKeyScroll);
        };
    }, [isMenuOpen]);

    /* ── rolling text loop ── */
    useEffect(() => {
        const items = rollingRef.current?.querySelectorAll(".roll-item");
        if (!items || items.length === 0) return;

        // hide all except the first visible item (index 1, index 0 is ghost spacer)
        Array.from(items).forEach((el, i) => {
            el.style.transform = i === 1 ? "translateY(0%)" : "translateY(100%)";
            el.style.opacity = i === 1 ? "1" : "0";
            el.style.transition = "transform 0.65s cubic-bezier(0.76,0,0.24,1), opacity 0.65s cubic-bezier(0.76,0,0.24,1)";
        });

        let current = 1;
        const roll = () => {
            const next = current + 1 >= items.length ? 1 : current + 1;
            items[current].style.transform = "translateY(-100%)";
            items[current].style.opacity = "0";
            setTimeout(() => {
                items[next].style.transform = "translateY(0%)";
                items[next].style.opacity = "1";
            }, 50);
            current = next;
        };

        const timer = setTimeout(() => {
            const interval = setInterval(roll, 3000);
            rollingRef._interval = interval;
        }, 500);

        return () => {
            clearTimeout(timer);
            if (rollingRef._interval) clearInterval(rollingRef._interval);
        };
    }, []);





    /* smoother is created in the gsap effect below */

    /* ── about: text-fill + card bidirectional scroll ── */
    const aboutCardRef = useRef(null);
    const aboutBadgeRef = useRef(null);
    const [aboutBadgePos, setAboutBadgePos] = useState({ x: 0, y: 0 });
    const [aboutBadgeVisible, setAboutBadgeVisible] = useState(false);

    const handleAboutMouseMove = useCallback((e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setAboutBadgePos({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        });
    }, []);

    const handleAboutMouseEnter = useCallback(() => {
        setAboutBadgeVisible(true);
    }, []);

    const handleAboutMouseLeave = useCallback(() => {
        setAboutBadgeVisible(false);
    }, []);
    /* ── ScrollSmoother + every gsap scroll animation ── */
    useLayoutEffect(() => {
        ScrollSmoother.get()?.kill();

        /* touch: plain native scroll, no smoother, no scroll animations */
        if (window.matchMedia("(pointer: coarse), (max-width: 767px)").matches) {
            window.scrollTo(0, 0);

            /* about text fill: read-only listener, repaints only when a phrase changes */
            const headline = rootRef.current.querySelector(".about__headline");
            const words = Array.from(headline.querySelectorAll(".about__word"));
            const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            let frame = 0;
            let lit = -1;
            const fill = () => {
                frame = 0;
                const rect = headline.getBoundingClientRect();
                const vh = window.innerHeight;
                /* starts near the bottom of the screen, done around the middle */
                const progress = still ? 1 : gsap.utils.clamp(0, 1, (vh * 0.85 - rect.top) / (rect.height + vh * 0.15));
                const next = Math.round(progress * words.length);
                if (next === lit) return;
                lit = next;
                words.forEach((word, i) => {
                    word.style.color = i < lit ? "#ffffff" : "#2a2a2a";
                });
            };
            const onScroll = () => {
                if (!frame) frame = requestAnimationFrame(fill);
            };
            document.addEventListener("scroll", onScroll, { passive: true, capture: true });
            fill();

            return () => {
                cancelAnimationFrame(frame);
                document.removeEventListener("scroll", onScroll, { capture: true });
            };
        }

        const smoother = ScrollSmoother.create({
            wrapper: "#smooth-wrapper",
            content: "#smooth-content",
            ...SMOOTHER,
        });
        smoother.scrollTop(0);

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduceMotion) {
            document.querySelectorAll(".about__word").forEach((w) => (w.style.color = "#ffffff"));
            return () => smoother.kill();
        }

        const ctx = gsap.context(() => {
            const q = gsap.utils.selector(rootRef);

            /* 1. hero: copy fades out on scroll (bg stays still, cheaper) */
            gsap.to(q(".hero__content"), {
                y: -70,
                opacity: 0,
                ease: "none",
                scrollTrigger: { trigger: ".hero", start: "top top", end: "65% top", scrub: true },
            });
            gsap.to(q(".hero__scroll"), {
                opacity: 0,
                ease: "none",
                scrollTrigger: { trigger: ".hero", start: "top top", end: "25% top", scrub: true },
            });
            /* 1b/2. section titles */
            revealWords(q(".works__title .rs-mask__inner"), ".works__title");
            fadeUp(q(".works__badge"), ".works__title", { y: 20 });
            revealWords(q(".certs__title .rs-mask__inner"), ".certs__title");
            fadeUp(q(".certs__badge"), ".certs__title", { y: 20 });
             /* 5. cert groups */
            q(".certs__group").forEach((group) => fadeUp(group.children, group, { y: 36 }));

            /* 6. about card — bidirectional scrub */
            const card = aboutCardRef.current;
            if (card) {
                gsap.fromTo(
                    card,
                    { y: 90, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        ease: "none",
                        scrollTrigger: { trigger: card, start: "top 92%", end: "top 38%", scrub: 1.2 },
                    }
                );
            }

            /* 7. about: word-by-word colour fill */
            const words = q(".about__word");
            if (words.length && window.matchMedia("(pointer: coarse)").matches) {
                gsap.fromTo(words,
                    { color: "#2a2a2a" },
                    { color: "#ffffff", duration: 0.5, stagger: 0.08, scrollTrigger: { trigger: ".about__headline", start: "top 78%", once: true } });
            } else if (words.length) {
                const total = words.length;
                words.forEach((w) => gsap.set(w, { color: "#2a2a2a" }));

                ScrollTrigger.create({
                    trigger: ".about__headline",
                    start: "top 78%",
                    end: "bottom 55%",
                    scrub: 1.8,
                    onUpdate(self) {
                        const band = 1 / total;
                        words.forEach((w, i) => {
                            const wordProgress = Math.max(
                                0,
                                Math.min(1, (self.progress - (i / total) * 0.6) / (band * 2.2))
                            );
                            const v = Math.round(wordProgress * (255 - 42) + 42);
                            w.style.color = `rgb(${v}, ${v}, ${v})`;
                        });
                    },
                });
            }

            /* 8. footer */
            footerReveal(".footer");
        }, rootRef);

        return () => {
            ctx.revert();
            smoother.kill();
        };
    }, []);

    const showcaseAnimation = useGSAP(() => {
        const showcase = showcaseRef.current;
        if (!showcase) return undefined;

        /* phones + tablets: one transform per frame, nothing else */
        if (window.matchMedia("(pointer: coarse), (max-width: 767px)").matches) {
            const card = showcase.querySelector(".showcase__card");
            const layers = Array.from(showcase.querySelectorAll(".showcase__layer"));
            const runway = showcase.parentElement;
            const last = layers.length - 1;
            const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            const setFlip = gsap.quickSetter(card, "rotationX", "deg");
            const proxy = { t: 0 };
            let active = -1;

            gsap.set(card, { transformPerspective: 1000, force3D: true });

            const render = () => {
                const i = Math.min(last - 1, Math.floor(proxy.t));
                /* 20% rest on each side so every project can be read flat */
                const f = gsap.utils.clamp(0, 1, (proxy.t - i - 0.2) / 0.6);
                const next = f < 0.5 ? i : i + 1;
                if (!still) setFlip(f < 0.5 ? f * 180 : (f - 1) * 180);
                if (next === active) return;
                active = next;
                layers.forEach((layer, n) => {
                    const on = n === active;
                    gsap.set(layer, { autoAlpha: on ? 1 : 0 });
                    layer.style.pointerEvents = on ? "auto" : "none";
                    layer.setAttribute("aria-hidden", String(!on));
                    layer.tabIndex = on ? 0 : -1;
                });
            };
            render();

            /* read-only scroll listener: this code never moves the page */
            let frame = 0;
            const update = () => {
                frame = 0;
                const top = parseFloat(getComputedStyle(showcase).top) || 0;
                const distance = runway.offsetHeight - showcase.offsetHeight;
                if (distance <= 0) return;
                proxy.t = gsap.utils.clamp(0, 1, (top - runway.getBoundingClientRect().top) / distance) * last;
                render();
            };
            const onScroll = () => {
                if (!frame) frame = requestAnimationFrame(update);
            };
            document.addEventListener("scroll", onScroll, { passive: true, capture: true });
            update();

            return () => {
                cancelAnimationFrame(frame);
                document.removeEventListener("scroll", onScroll, { capture: true });
            };
        }

        gsap.ticker.lagSmoothing(500, 33);

        const PERSPECTIVE = 1300;
        const card = showcase.querySelector(".showcase__card");
        const marqueeWrap = showcase.querySelector(".showcase__marquee");
        const revealWrap = showcase.querySelector(".showcase__reveal");
        const flippers = [card];
        const layers = Array.from(showcase.querySelectorAll(".showcase__layer"));
        const images = Array.from(showcase.querySelectorAll(".showcase__media img"));
        const marqueeTracks = Array.from(showcase.querySelectorAll(".showcase__marquee-track"));
        const revealWords = Array.from(showcase.querySelectorAll(".showcase__reveal-word"));
        const splitRecords = revealWords.map((element) => ({
            project: element.dataset.projectWord,
            split: new GSAPSplitText(element, {
                type: "chars",
                mask: "chars",
                charsClass: "showcase__char",
                aria: "auto",
            }),
        }));
        const charsByIndex = splitRecords.map((record) => record.split.chars);
        const COUNT = layers.length;

        const marqueeUnits = marqueeTracks.map((track) => track.firstElementChild);
        const marqueeSizes = marqueeTracks.map(() => 0);
        const marqueeOffsets = marqueeTracks.map(() => 0);
        const marqueeClones = [];
        marqueeTracks.forEach((track, i) => {
            const unit = marqueeUnits[i];
            const w = unit.getBoundingClientRect().width;
            marqueeSizes[i] = w;
            if (!w) return;
            const copies = Math.ceil(Math.max(window.innerWidth, window.screen.width) / w) + 2;
            for (let c = 0; c < copies; c += 1) {
                const clone = unit.cloneNode(true);
                track.appendChild(clone);
                marqueeClones.push(clone);
            }
        });
        const unitObserver = typeof ResizeObserver === "undefined"
            ? null
            : new ResizeObserver((entries) => {
                entries.forEach((entry) => {
                    const i = marqueeUnits.indexOf(entry.target);
                    if (i > -1) marqueeSizes[i] = entry.target.getBoundingClientRect().width;
                });
            });
        marqueeUnits.forEach((unit) => unitObserver?.observe(unit));

        const MARQUEE_SPEED = 70; // px per second, taasan para bumilis
        const marqueeTick = (time, deltaTime) => {
            if (!motionAllowed || !inView || document.hidden) return;
            const i = activeIndex;
            const w = marqueeSizes[i];
            if (!w) return;
            const dir = i % 2 === 0 ? -1 : 1;
            marqueeOffsets[i] = (marqueeOffsets[i] + (dir * MARQUEE_SPEED * deltaTime) / 1000) % w;
            const x = marqueeOffsets[i] > 0 ? marqueeOffsets[i] - w : marqueeOffsets[i];
            marqueeTracks[i].style.transform = `translate3d(${x}px, -50%, 0)`;
        };
        gsap.ticker.add(marqueeTick);
        const marqueeKids = marqueeTracks.map((track) => Array.from(track.children));

        let disposed = false;
        let media;
        let resizeTimer;
        let imagesReady = false;
        let inView = true;
        let motionAllowed = true;
        let activeIndex = 0;

        const syncMarqueePlayback = () => {
            const pageVisible = !document.hidden;
            marqueeTracks.forEach((track, index) => {
                const active = activeIndex === index;
                const shouldRun = motionAllowed && inView && pageVisible && active;
                track.dataset.active = String(active);
                track.style.opacity = active ? "1" : "0";
                track.style.animationPlayState = shouldRun ? "running" : "paused";
                track.style.willChange = shouldRun ? "transform" : "auto";
            });
        };

        const applyActive = (idx, { fade = false, force = false } = {}) => {
            if (!force && idx === activeIndex) return;
            activeIndex = idx;
            layers.forEach((layer, i) => {
                const on = i === idx;
                if (!fade) gsap.set(layer, { autoAlpha: on ? 1 : 0 });
                layer.style.pointerEvents = on ? "auto" : "none";
                layer.setAttribute("aria-hidden", on ? "false" : "true");
                layer.tabIndex = on ? 0 : -1;
            });
            syncMarqueePlayback();
        };

        const observer = typeof IntersectionObserver === "undefined"
            ? null
            : new IntersectionObserver(([entry]) => {
                inView = entry.isIntersecting;
                syncMarqueePlayback();
            }, { threshold: 0.05 });
        if (observer) observer.observe(showcase);
        else inView = true;

        const handleVisibilityChange = () => syncMarqueePlayback();
        document.addEventListener("visibilitychange", handleVisibilityChange);
        let lastWidth = window.innerWidth;
        const handleResize = () => {
            /* address bar show/hide only changes height: don't refresh mid-swipe */
            if (window.innerWidth === lastWidth) return;
            lastWidth = window.innerWidth;
            window.clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(() => {
                if (imagesReady && !disposed) ScrollTrigger.refresh();
            }, 220);
        };
        window.addEventListener("resize", handleResize, { passive: true });

        const initializeTimelines = showcaseAnimation.contextSafe(() => {
            if (disposed) return;

            media = gsap.matchMedia();
            media.add({
                all: "(min-width: 1px)",
                reduce: "(prefers-reduced-motion: reduce)",
                touch: "(pointer: coarse), (max-width: 767px)",
            }, ({ conditions }) => {
                const { reduce, touch } = conditions;
                const runway = showcase.parentElement;

                const lowPower = typeof navigator !== "undefined" && (navigator.hardwareConcurrency || 8) <= 4;
                const revealStagger = touch || lowPower ? 0 : 0.012;
                motionAllowed = !reduce;
                syncMarqueePlayback();

                gsap.set(flippers, { rotateX: 0, willChange: "auto" });
                gsap.set([marqueeWrap, revealWrap], { transformPerspective: PERSPECTIVE });
                layers.forEach((layer, i) => {
                    if (i === 0) gsap.set(layer, { autoAlpha: 1, opacity: 1 });
                    else gsap.set(layer, reduce ? { autoAlpha: 1, opacity: 0 } : { autoAlpha: 0 });
                });
                gsap.set(revealWords, { opacity: reduce ? 0 : 1 });
                gsap.set(revealWords[0], { opacity: 1 });
                applyActive(0, { fade: reduce, force: true });
                marqueeKids.forEach((kids, i) => gsap.set(kids, { yPercent: i === 0 || reduce ? 0 : -100 }));
                charsByIndex.forEach((chars, i) => gsap.set(chars, { yPercent: i === 0 || reduce ? 0 : 100 }));

                const timeline = gsap.timeline({
                    defaults: { ease: "none" },
                    scrollTrigger: touch
                        ? {
                            /* touch: CSS sticky holds the stage, GSAP only scrubs */
                            trigger: runway,
                            start: "top top",
                            end: () => `+=${runway.offsetHeight - showcase.offsetHeight}`,
                            scrub: 0.25,
                            invalidateOnRefresh: true,
                            refreshPriority: 1,
                        }
                        : {
                            trigger: showcase,
                            start: "top top",
                            end: () => `+=${Math.round(window.innerHeight * 1.4 * (COUNT - 1))}`,
                            pin: true,
                            pinSpacing: true,
                            scrub: 0.5,
                            invalidateOnRefresh: true,
                            refreshPriority: 1,
                        },
                });
                timeline.addLabel("start", 0).addLabel("mid", 0.5).addLabel("end", 1);
                timeline.eventCallback("onUpdate", () =>
                    applyActive(
                        Math.min(COUNT - 1, Math.floor(timeline.progress() * (COUNT - 1) + 0.5)),
                        { fade: reduce }
                    )
                );

                if (reduce) {
                    for (let i = 0; i < COUNT - 1; i += 1) {
                        timeline
                            .to(layers[i], { opacity: 0, duration: 1 }, i)
                            .to(layers[i + 1], { opacity: 1, duration: 1 }, i)
                            .to(revealWords[i], { opacity: 0, duration: 1 }, i)
                            .to(revealWords[i + 1], { opacity: 1, duration: 1 }, i);
                    }
                } else {
                    const maxRotation = 90;
                    const revealDuration = 0.12;
                    for (let i = 0; i < COUNT - 1; i += 1) {
                        const outgoingStaggerSpan = revealStagger * Math.max(0, charsByIndex[i].length - 1);
                        const outgoingStart = i + 0.5 - revealDuration - outgoingStaggerSpan;
                        timeline
                            .fromTo(flippers,
                                { rotateX: 0 },
                                { rotateX: maxRotation, duration: 0.5, ease: "power1.in", immediateRender: false },
                                i)
                            .fromTo(marqueeKids[i],
                                { yPercent: 0 },
                                { yPercent: 100, duration: 0.5, ease: "power1.in", immediateRender: false },
                                i)
                            .fromTo(marqueeKids[i + 1],
                                { yPercent: -100 },
                                { yPercent: 0, duration: 0.5, ease: "power1.out", immediateRender: false },
                                i + 0.5)
                            .fromTo(charsByIndex[i],
                                { yPercent: 0 },
                                {
                                    yPercent: -100,
                                    duration: revealDuration,
                                    ease: "power2.in",
                                    stagger: revealStagger,
                                    immediateRender: false,
                                }, outgoingStart)
                            .fromTo(charsByIndex[i + 1],
                                { yPercent: 100 },
                                {
                                    yPercent: 0,
                                    duration: revealDuration,
                                    ease: "power2.out",
                                    stagger: revealStagger,
                                    immediateRender: false,
                                }, i + 0.475)
                            .fromTo(flippers,
                                { rotateX: -maxRotation },
                                { rotateX: 0, duration: 0.5, ease: "power1.out", immediateRender: false },
                                i + 0.5);
                    }
                }

                if (!reduce) {
                    const clearCardWillChange = () => gsap.set(flippers, { clearProps: "willChange" });
                    timeline.eventCallback("onStart", () => gsap.set(flippers, { willChange: "transform" }));
                    timeline.eventCallback("onComplete", clearCardWillChange);
                    timeline.eventCallback("onReverseComplete", clearCardWillChange);
                }

                return () => {
                    timeline.scrollTrigger?.kill();
                    timeline.kill();
                };
            });

            imagesReady = true;
            ScrollTrigger.refresh();
            syncMarqueePlayback();
        });

        Promise.all(images.map((image) => (
            typeof image.decode === "function"
                ? image.decode().catch(() => undefined)
                : Promise.resolve()
        ))).then(initializeTimelines);

        return () => {
            disposed = true;
            gsap.ticker.remove(marqueeTick);
            unitObserver?.disconnect();
            marqueeClones.forEach((node) => node.remove());
            marqueeTracks.forEach((track) => track.style.removeProperty("transform"));
            observer?.disconnect();
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            window.removeEventListener("resize", handleResize);
            window.clearTimeout(resizeTimer);
            media?.revert();
            splitRecords.forEach(({ split }) => split.revert());
            gsap.set(flippers, { clearProps: "willChange" });
            marqueeTracks.forEach((track, index) => {
                track.style.removeProperty("animation-play-state");
                track.style.removeProperty("will-change");
                track.style.removeProperty("opacity");
                track.dataset.active = String(index === 0);
            });
        };
    }, { scope: showcaseRef });

    return (
        <div id="smooth-wrapper">
            <div id="smooth-content">
                <main className="site-root" ref={rootRef}>
                    {/* circle cursor */}
                    {/* moved INSIDE the works section below — delete this */}
                    <section className="hero">
                        {/* bg gradient */}
                        <div
                            className="hero__bg"
                            style={{ backgroundImage: `url(${spiralBackground})` }}
                            aria-hidden="true"
                        />
                        {/* ambient glow */}
                        <div className="hero__glow" />
                        {/* vignette */}
                        <div className="hero__overlay" />

                        {/* ── NAV ── */}
                        <nav className="hero__nav">

                            <motion.button
                                type="button"
                                className="hero__menu"
                                aria-expanded={isMenuOpen}
                                aria-controls="site-navigation"
                                onClick={() => setIsMenuOpen((prev) => !prev)}
                                initial={{ opacity: 0, y: -18 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                            >
                                <span className="menu-icon">
                                    <span />
                                    <span />
                                </span>
                                <span className="menu-label">Menu</span>
                            </motion.button>
                            <motion.a
                                href="#"
                                className="hero__logo-wrap"
                                initial={{ opacity: 0, y: -18 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 1.2, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                            >
                                <img src={logoImage} alt="Russell Aguilar" className="hero__logo" />
                            </motion.a>
                        </nav>

                        {/* ── COPY ── */}
                        <div className="hero__content">
                            <h1 className="hero__headline">
                                <motion.span className="hero__line" {...heroIn(0.45)}>
                                    <span className="dim">Hi, I'm </span>
                                    <span className="bright">Russell Aguilar.</span>
                                </motion.span>
                                <motion.span className="hero__line" {...heroIn(0.57)}>
                                    <span className="dim">I'm a </span>
                                    <span className="bright roll-wrap" ref={rollingRef}>
                                        {/* ghost spacer so the line holds its width */}
                                        <span className="roll-item" aria-hidden="true">
                                            mobile designer.
                                        </span>
                                        {rollingItems.map((text) => (
                                            <span key={text} className="roll-item">
                                                {text}
                                            </span>
                                        ))}
                                    </span>
                                </motion.span>
                            </h1>

                            <motion.p className="hero__sub" {...heroIn(0.9, 24)}>
                                Passionately creating digital experiences that look good, feel right, and work for people.
                            </motion.p>
                        </div>

                        {/* ── SCROLL DOT ── */}
                        <motion.div
                            className="hero__scroll"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.8, delay: 1.1 }}
                        >
                            <div className="scroll-ring">
                                <motion.span
                                    className="scroll-dot"
                                    animate={{ y: [0, 16, 0] }}
                                    transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut", delay: 2.5 }}
                                />
                            </div>
                        </motion.div>
                    </section>

                    <section className="works" id="selected-works">
                        <div className="works__header">
                            <SplitText className="works__title">Selected works</SplitText>
                            <span className="works__badge">(4)</span>
                        </div>

                        <div className="showcase__runway">
                        <div className="works__showcase" ref={showcaseRef} role="region" aria-label="Featured project showcase">
                            <div className="showcase__marquee" aria-hidden="true">
                                <div className="showcase__marquee-track" data-project-word="ci" data-active="true">
                                    <span>ENOVATIVE WEBSITE</span>
                                </div>
                                <div className="showcase__marquee-track" data-project-word="cafe" data-active="false">
                                    <span>CAFE RESE</span>
                                </div>
                                <div className="showcase__marquee-track" data-project-word="kanriel" data-active="false">
                                    <span>KANRIEL</span>
                                </div>
                                <div className="showcase__marquee-track" data-project-word="bangkal" data-active="false">
                                    <span>BARANGAY BANGKAL</span>
                                </div>
                            </div>

                            <div className="showcase__reveal" aria-hidden="true">
                                <span className="showcase__reveal-mask">
                                    <span className="showcase__reveal-word" data-project-word="ci">ENOVATIVE</span>
                                </span>
                                <span className="showcase__reveal-mask">
                                    <span className="showcase__reveal-word" data-project-word="cafe">CAFE RESE</span>
                                </span>
                                <span className="showcase__reveal-mask">
                                    <span className="showcase__reveal-word" data-project-word="kanriel">KANRIEL</span>
                                </span>
                                <span className="showcase__reveal-mask">
                                    <span className="showcase__reveal-word" data-project-word="bangkal">BANGKAL</span>
                                </span>
                            </div>

                            <div className="showcase__stage">
                                <div className="showcase__card">
                                    <Link
                                        to="/works/enov8tive-corporate-website"
                                        className="showcase__layer showcase__layer--a"
                                        aria-label="View Enov8tive Corporate Website redesign concept"
                                        aria-hidden="false"
                                        tabIndex={0}
                                    >
                                        <div className="showcase__media">
                                            <div className="showcase__frame">
                                                <img
                                                    src={corpoImage}
                                                    alt="Enov8tive corporate website redesign concept"
                                                    decoding="async"
                                                    fetchPriority="high"
                                                />
                                            </div>
                                        </div>
                                        <span className="showcase__notch" aria-hidden="true">
                                            <HugeiconsIcon icon={Cursor02Icon} className="showcase__icon showcase__icon--idle" />
                                            <HugeiconsIcon icon={MousePointerClickIcon} className="showcase__icon showcase__icon--hover" />
                                        </span>
                                        <div className="showcase__footer">
                                            <h3>Enov8tive Corporate Website Redesign</h3>
                                            <div className="showcase__tags" aria-label="Project disciplines">
                                                <span>UX audit</span>
                                                <span>Web design</span>
                                                <span>Motion design</span>
                                            </div>
                                        </div>
                                    </Link>
                                    <Link
                                        to="/works/cafe-rese"
                                        className="showcase__layer showcase__layer--b"
                                        aria-label="View Cafe Rese landing page project"
                                        aria-hidden="true"
                                        tabIndex={-1}
                                    >
                                        <div className="showcase__media">
                                            <div className="showcase__frame">
                                                <img
                                                    src={reseImage}
                                                    alt="Cafe Rese landing page"
                                                    decoding="async"
                                                    loading="eager"
                                                    fetchPriority="low"
                                                />
                                            </div>
                                        </div>
                                        <span className="showcase__notch" aria-hidden="true">
                                            <HugeiconsIcon icon={Cursor02Icon} className="showcase__icon showcase__icon--idle" />
                                            <HugeiconsIcon icon={MousePointerClickIcon} className="showcase__icon showcase__icon--hover" />
                                        </span>
                                        <div className="showcase__footer">
                                            <h3>Cafe Rese Landing Page</h3>
                                            <div className="showcase__tags" aria-label="Project disciplines">
                                                <span>Landing page</span>
                                                <span>Web design</span>
                                                <span>Branding</span>
                                            </div>
                                        </div>
                                    </Link>

                                    <Link
                                        to="/works/kanriel"
                                        className="showcase__layer showcase__layer--c"
                                        aria-label="View Kanriel project"
                                        aria-hidden="true"
                                        tabIndex={-1}
                                    >
                                        <div className="showcase__media">
                                            <div className="showcase__frame">
                                                <img
                                                    src={kanrielImage}
                                                    alt="Kanriel Japanese reviewer app mockup"
                                                    decoding="async"
                                                    loading="eager"
                                                    fetchPriority="low"
                                                />
                                            </div>
                                        </div>
                                        <span className="showcase__notch" aria-hidden="true">
                                            <HugeiconsIcon icon={Cursor02Icon} className="showcase__icon showcase__icon--idle" />
                                            <HugeiconsIcon icon={MousePointerClickIcon} className="showcase__icon showcase__icon--hover" />
                                        </span>
                                        <div className="showcase__footer">
                                            <h3>Kanriel</h3>
                                            <div className="showcase__tags" aria-label="Project disciplines">
                                                <span>Mobile app</span>
                                                <span>Learning app</span>
                                                <span>UX design</span>
                                            </div>
                                        </div>
                                    </Link>

                                    <Link
                                        to="/works/bangkal-qrush"
                                        className="showcase__layer showcase__layer--d"
                                        aria-label="View QRUSH Barangay Bangkal project"
                                        aria-hidden="true"
                                        tabIndex={-1}
                                    >
                                        <div className="showcase__media">
                                            <div className="showcase__frame">
                                                <img
                                                    src={bangkalImage}
                                                    alt="QRUSH Barangay Bangkal document request system"
                                                    decoding="async"
                                                    loading="eager"
                                                    fetchPriority="low"
                                                />
                                            </div>
                                        </div>
                                        <span className="showcase__notch" aria-hidden="true">
                                            <HugeiconsIcon icon={Cursor02Icon} className="showcase__icon showcase__icon--idle" />
                                            <HugeiconsIcon icon={MousePointerClickIcon} className="showcase__icon showcase__icon--hover" />
                                        </span>
                                        <div className="showcase__footer">
                                            <h3>QRUSH: Barangay Bangkal</h3>
                                            <div className="showcase__tags" aria-label="Project disciplines">
                                                <span>Capstone</span>
                                                <span>Full-stack</span>
                                                <span>System design</span>
                                            </div>
                                        </div>
                                    </Link>
                                </div>
                            </div>
                        </div>

                        </div>

                        <div className="works__cta">
                            <MagneticButton href="/works">See All Works <sup className="magnetic-btn__sup">(7)</sup></MagneticButton>
                        </div>
                    </section>
                    <section className="certs" ref={certsRef}>
                        <CertPreview
                            pos={{ x: certPreview.x, y: certPreview.y }}
                            visible={certPreview.visible}
                            imgSrc={certPreview.img}
                            imageFit={certPreview.imageFit}
                            showButton={certPreview.hasLink}
                        />

                        <div className="certs__header">
                            <SplitText className="certs__title">Certifications & Experience</SplitText>
                            <span className="certs__badge">({totalCerts})</span>
                        </div>

                        <div className="certs__group">
                            <span className="certs__label">Where I've Been</span>
                            <table className="certs__table">
                                <tbody>
                                    {experienceData.map((item) => (
                                        <tr
                                            key={item.id}
                                            className={`certs__row${item.current ? " certs__row--current" : ""}`}
                                            onMouseEnter={() => handleCertHover(item)}
                                            onMouseMove={handleCertMove}
                                            onMouseLeave={handleCertLeave}
                                        >
                                            <td>
                                                <span className="certs__company">
                                                    {item.logo && (
                                                        <img src={item.logo} alt={item.company} className="certs__logo" />
                                                    )}
                                                    {item.company}
                                                </span>
                                            </td>
                                            <td>{item.role}</td>
                                            <td>{item.date}</td>
                                            <td>{item.location}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="certs__group">
                            <span className="certs__label">What I've Earned</span>
                            <table className="certs__table">
                                <tbody>
                                    {earnedData.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="certs__row"
                                            onMouseEnter={() => handleCertHover(item)}
                                            onMouseMove={handleCertMove}
                                            onMouseLeave={handleCertLeave}
                                            onClick={() => handleCertClick(item.link)}
                                            style={{ cursor: item.link ? "pointer" : "default" }}
                                        >
                                            <td>{item.issuer}</td>
                                            <td>{item.title}</td>
                                            <td>{item.date}</td>
                                            <td>{item.source}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="certs__group">
                            <span className="certs__label">Honours</span>
                            <table className="certs__table">
                                <tbody>
                                    {honoursData.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="certs__row"
                                            onMouseEnter={() => handleCertHover(item)}
                                            onMouseMove={handleCertMove}
                                            onMouseLeave={handleCertLeave}
                                            onClick={() => handleCertClick(item.link)}
                                            style={{ cursor: item.link ? "pointer" : "default" }}
                                        >
                                            <td>{item.issuer}</td>
                                            <td>{item.title}</td>
                                            <td>{item.date}</td>
                                            <td>{item.source}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* ══ ABOUT SECTION ══ */}
                    <section className="about">
                        <div className="about__copy">
                            <h2 className="about__headline">
                                {[
                                    "I make things ",
                                    "that make me feel. ",
                                    "Because once, ",
                                    "someone else's work ",
                                    "made me feel ",
                                    "the same. ",
                                    "Now I create ",
                                    "with the hope ",
                                    "of passing ",
                                    "that feeling on."


                                ].map((text, i) => (
                                    <span key={i} className="about__word">
                                        {text}
                                    </span>
                                ))}
                            </h2>
                        </div>

                        <div className="about__cta-mobile">
                            <MagneticButton href="/about-me" className="about__cta-btn">
                                About me
                            </MagneticButton>
                        </div>

                        <div className="about__card-wrap">
                            <Link to="/about-me" className="about__card-link" aria-label="Read more about Russell Aguilar">
                                <div
                                    className="about__card"
                                    ref={aboutCardRef}
                                    onMouseMove={handleAboutMouseMove}
                                    onMouseEnter={handleAboutMouseEnter}
                                    onMouseLeave={handleAboutMouseLeave}
                                >
                                    <div className="about__card-inner">
                                        <img
                                            src={portraitImage}
                                            alt="Russell Aguilar"
                                        />
                                    </div>
                                    <motion.div
                                        className="about__card-badge"
                                        animate={{
                                            x: aboutBadgePos.x,
                                            y: aboutBadgePos.y,
                                            opacity: aboutBadgeVisible ? 1 : 0,
                                            scale: aboutBadgeVisible ? 1 : 0.7,
                                        }}
                                        transition={{
                                            x: { duration: 0.08, ease: "linear" },
                                            y: { duration: 0.08, ease: "linear" },
                                            opacity: { duration: 0.25, ease: [0.16, 1, 0.3, 1] },
                                            scale: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
                                        }}
                                        ref={aboutBadgeRef}
                                    >
                                        <div className="about__card-badge-inner">
                                            <span>• About Me</span>
                                        </div>
                                    </motion.div>
                                </div>
                            </Link>
                        </div>
                    </section>

                    {/* ══ FOOTER ══ */}
                    <footer className="footer">
                        <div className="footer__top">
                            <div>
                                <div className="footer__heading-wrap">
                                    <div className="footer__avatar">
                                        <img src={portraitImage} alt="Russell Aguilar" />
                                    </div>
                                    <SplitText className="footer__title">Let's work</SplitText>
                                </div>
                                <SplitText className="footer__title">together</SplitText>
                            </div>
                        </div>

                        {/* divider with circle CTA sitting on the line */}
                        <div className="footer__divider-row">
                            <div className="footer__divider-line" />
                            <MagneticButton href="/contact-me" className="footer__cta">Get in Touch</MagneticButton>
                        </div>
                        <div className="footer__contacts">
                            <MagneticButton className={`footer__pill-btn${copiedLabel === "Email" ? " is-copied" : ""}`} onClick={() => copyContact("klentaguilar@gmail.com", "Email")}>
                                {copiedLabel === "Email" ? <><FiCheck aria-hidden="true" /> Email copied</> : "klentaguilar@gmail.com"}
                            </MagneticButton>
                            <MagneticButton className={`footer__pill-btn${copiedLabel === "Phone" ? " is-copied" : ""}`} onClick={() => copyContact("+63 967 217 9685", "Phone")}>
                                {copiedLabel === "Phone" ? <><FiCheck aria-hidden="true" /> Phone copied</> : "+63 967 217 9685"}
                            </MagneticButton>
                        </div>
                        <div className="footer__bar">
                            <div className="footer__bar-col">
                                <span className="footer__bar-label">Credits</span>
                                <div className="footer__bar-links">
                                    <span className="footer__bar-link">© Russell Aguilar – 2026</span>
                                </div>
                            </div>
                            <div className="footer__bar-col">
                                <span className="footer__bar-label">Contact</span>
                                <div className="footer__bar-links">
                                    <a href="https://www.linkedin.com/in/klent-russell-aguilar-b6929739b/" className="footer__bar-link">LinkedIn</a>
                                    <a href="https://www.behance.net/klentaguilar/projects" className="footer__bar-link">Behance</a>    <a href="https://www.instagram.com/klntaglr/" className="footer__bar-link">Instagram</a>
                                    <a href="https://www.tiktok.com/@klntaglr" className="footer__bar-link">TikTok</a>

                                    <a href="https://github.com/klntaglr" className="footer__bar-link">GitHub</a>
                                </div>
                            </div>
                            <div className="footer__bar-menu">
                                <span className="footer__bar-label">Menu</span>
                                <div className="footer__bar-links">
                                    <Link to="/" className="footer__bar-link">Home</Link>
                                    <Link to="/works" className="footer__bar-link">Work</Link>
                                    <Link to="/about-me" className="footer__bar-link">About</Link>
                                    <Link to="/contact-me" className="footer__bar-link">Contact</Link>
                                </div>
                            </div>
                        </div>
                    </footer>

                    <TiltMenu open={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
                </main>
            </div>
        </div>
    );
}