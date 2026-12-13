import { useLayoutEffect, useEffect, useRef, useState, useCallback } from "react";
import { motion, useMotionValue } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { createPortal } from "react-dom";
import { Link, useParams, Navigate } from "react-router-dom";
gsap.registerPlugin(ScrollTrigger, ScrollSmoother);
import "../Russell.css"; /* shared: smooth wrapper, hero nav/bg, magnetic btn, footer */
import "./CaseStudy.css";
import { CASE_STUDIES } from "./data";
import TiltMenu from "../../components/TiltMenu";
import { WORKS } from "../Worksv2";
import { revealWords, fadeUp, fadeUpEach, SMOOTHER } from "../../lib/motion";
import logoImage from "../../assets/logo.png";
import spiralBackground from "../../assets/spiralbg.webp";
import quoteIcon from "../../assets/quotesvg.svg";

/* TODO: palitan ng actual screenshots */

/* ════════════════════════════════════════════════
CONTENT — Community Intelligence
(mga may [TODO] ay kailangan mong punan ng totoong data mo)
════════════════════════════════════════════════ */
/* const ciCase = {
    title: "Community Intelligence",
    client: "Enov8tive",
    year: "2026",
    services: ["Mobile App Design", "UX Design", "Product Design"],
    cover: coverImage,
      background: {
        text: "Community Intelligence is Enov8tive's mobile platform for Local Government Units (LGUs) in the Philippines. Registered patients are grouped into households, and each household profile holds its address, members, and living conditions. Field personnel and household representatives answer Pulso ng Masa surveys about each household's needs, from disaster readiness to social assistance, and the responses attach to the household record so LGUs can plan from real data. I designed the mobile flows for household management and the survey experience.",
        link: { label: "Visit client website.", href: "#" },
    },
    challenge: [
        "The primary user is a field worker holding a phone, standing in front of a family, often interrupted. The data is hierarchical (a household contains many members), the surveys are long, and the records change over time. Any design that treats this like a desktop form would be slow, error-prone, and awkward to use in someone's home.",
        "I framed the work around three questions: how do we separate household-level and member-level data so the user always knows who they are answering for, how do we make long surveys feel short and recoverable, and how do we keep records and statistics accurate when families change?",
    ],
    findings: [
        {
            label: "Model the data the way people think about it",
            text: "Some questions belong to the household and others to one person. Instead of one flat list, the flow opens with \"Who's Answering the Form?\" and branches into two lists: eight household surveys (such as Community Needs, Disaster Readiness, and Social Assistance) and one socioeconomic survey per member. Each list shows a summary and a progress count, so context is never ambiguous.",
        },
        {
            label: "Reduce typing, chunk the effort",
            text: "Field input on a small screen is expensive, so I replaced free text with checkbox tiles, searchable chips, number steppers, and star ratings. Typing is reserved for \"Others\". Long surveys are split into short screens (the Environmental Assessment runs across three, and Disaster Readiness adds Next and Previous), which keeps each step light and shows progress.",
        },
        {
            label: "Protect the data at irreversible moments",
            text: "Losing a half-finished survey, or submitting one by mistake, are the two costliest errors in this context. I added \"Complete Form?\" and \"Abort Form?\" confirmations, and household edits stay unsaved until the user confirms \"Save Household Changes?\". Each dialog states exactly what will be saved or lost, so users don't have to guess.",
        },
        {
            label: "Design for change, not just creation",
            text: "Families move, heads change, and the statistics must follow. Members can be transferred through a guided four-step flow or deactivated with a reason and date. If a head is deactivated, a new head must be chosen first and the other members' relationship tags reset to \"Others\", which prevents orphaned households. Deactivated members drop out of statistics but remain visible under Inactive and Transferred tabs, so history is preserved without polluting the numbers.",
        },
        {
            label: "Findability at scale",
            text: "With hundreds of households, search is the main entry point. The list shows the total count, highlights matching letters, and reports how many results were found. A filter narrows from region down to street, and an Active and Deactivated toggle separates current records from old ones. When nothing matches, the empty state offers to create that household, so a dead end becomes the next step.",
        },
    ],
    results: [
        {
            label: "What I delivered",
            paragraphs: [
                "A complete mobile experience for the household lifecycle (create, edit, list, deactivate, add members, transfer, and deactivate members) plus the Pulso ng Masa survey flows, with eight household surveys and one member survey linked to the household profile.",
                "Every feature was handed off to the development team with a workflow, acceptance criteria, annotated screens, and a Figma prototype.",
            ],
        },
    ],
    gallery: {
    
        small: [
            { src: galleryOne,  },
            { src: galleryTwo,  },
            { src: galleryThree, caption: "" },
            { src: galleryFour, caption: "" },
        ],
    },
    next: "enov8tive-login-revamp",
}; */

/* const loginCase = {
    title: "Enov8tive Login Revamp",
    client: "Enov8tive",
    year: "2026",
    services: ["UI Design", "UX Design", "Design Handoff"],
    cover: revampImage,
    background: {
        text: "The login page is the first screen every Enov8tive subscriber sees. Accounts exist only for people who bought or subscribed to the apps, so there is no public sign-up. I redesigned the login, the forgot-password flow, and the security states added after QA feedback, then handed screens, states, and specs to engineering.",
        link: { label: "Visit prototype.", href: "#" },
    },
    challenge: [
        "The original page undermined trust at the first touchpoint of a healthcare product. A faded stock photo of a laptop and smartwatch said nothing about healthcare and competed with the form. The card packed the logo, social sign-in, form, legal text, app store badges, and social links into one small box, so the primary action was hard to find, and nothing told users whether the app was working, waiting, or had failed.",
        "QA surfaced two functional problems: no rate limiting, so a bot could attempt passwords indefinitely, and a broken forgot-password flow, where opening the emailed magic link dropped users back on the login page. The work had to fix hierarchy and trust, add security users can understand, and close the reset dead end.",
    ],
    comparison: {
        before: { src: loginBefore, label: "Original login page" },
        after: { src: loginAfter, label: "Redesigned login page" },
        points: [
            { label: "Background", text: "Before: a faded stock photo of a laptop and smartwatch that felt like a generic tech product. After: a calm white and light-blue brand panel that matches the logo and keeps attention on the form." },
            { label: "Hierarchy", text: "Before: every element had the same weight and no heading. After: a clear \"Welcome Back!\" heading, with one solid Sign in button as the main action." },
            { label: "Card content", text: "Before: store badges, social links, and legal text were all inside the card. After: the card only holds the sign-in task, and branding and links moved to the side panel." },
            { label: "Form", text: "Before: tiny text and placeholders used as labels. After: visible labels above larger fields, a show-password icon, and a simple Password or Code switch." },
            { label: "Feedback", text: "Before: no loading, error, or lockout states. After: designed states for loading, errors, lockout, and the reCAPTCHA check." },
            { label: "Password reset", text: "Before: the magic link led back to the login page. After: the link opens a secure page to set a new password." },
        ],
    },
    findings: [
        {
            label: "Calm, on-brand visual direction",
            text: "I replaced the stock photo with a quiet white and blue treatment taken from the logo, so the page supports the form. White and blue are common in healthcare and often associated with cleanliness, trust, and calm, and reusing brand colors makes the page familiar to returning users. The button uses a deeper blue so white text stays readable.",
        },
        {
            label: "One task per card, clear hierarchy",
            text: "The card now holds only what's needed to sign in. Logo, tagline, social links, and store badges moved to a brand panel beside it. Labels sit above larger fields, and Sign in is the strongest element on the page. Google and Apple sign-in show a \"Last used\" badge to help returning users pick the right method quickly.",
        },
        {
            label: "System status at every step",
            text: "The original gave no sign that anything was happening. I designed loading states for the button and form and clear messages for errors and blocked attempts, so users can tell whether the page is working, waiting, or has rejected them.",
        },
        {
            label: "Security the user can understand",
            text: "In response to QA's brute-force finding, I designed three layers: rate limiting, a reCAPTCHA check, and account lockout. Each has its own message, so a locked-out user understands what happened and doesn't assume the page is broken. Security that confuses legitimate users creates support load, so the copy matters as much as the control.",
        },
        {
            label: "Copy and structure for registered users only",
            text: "Because accounts come from a purchase or subscription, there is no sign-up button. The copy reads \"Sign in to your enov8tive account\", and a support link helps people who can't get in.",
        },
        {
            label: "Finding and fixing the dead-end reset",
            text: "I noticed the magic link led nowhere, proposed a fix on my own initiative, and presented the screens to the CEO and my director. After opening the link, users land on a secure page to create and confirm a new password, followed by a reCAPTCHA check.",
        },
    ],
    results: [
        {
            label: "Approval and handoff",
            paragraphs: [
                "The CEO reviewed and approved the redesign, and my director backed the forgot-password flow I proposed. I handed engineering the final screens, states, and specs for the login, the three security layers, and the password reset.",
                "The redesign is in development and not yet deployed, so I'm not reporting performance numbers. The screens shown are the approved design, not a live page. Once live, I'd track login success rate, lockout-related support requests, and password-reset completion.",
            ],
        },
    ],
    gallery: {
    
        small: [
            { src: revampImage },
            { src: revampImage, },
            { src: revampImage,  },
            { src: revampImage, },
        ],
    },
    next: "kanriel",
}; */

/* ════════════════════════════════════════════════
REUSABLE: MagneticButton
════════════════════════════════════════════════ */
function MagneticButton({ children, href, ...props }) {
    const btnRef = useRef(null);
    const fillRef = useRef(null);

    const handleMouseMove = useCallback((e) => {
        const btn = btnRef.current;
        if (!btn) return;
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        gsap.to(btn, { x: x * 0.35, y: y * 0.35, duration: 0.4, ease: "power2.out" });
    }, []);

    const handleMouseEnter = useCallback((e) => {
        const btn = btnRef.current;
        const fill = fillRef.current;
        if (!btn || !fill) return;
        const rect = btn.getBoundingClientRect();
        gsap.killTweensOf(fill);
        gsap.set(fill, {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            xPercent: -50,
            yPercent: -50,
            scale: 0,
            left: 0,
            top: 0,
        });
        gsap.to(fill, { scale: 120, duration: 4.5, ease: "expo.out" });
    }, []);

    const handleMouseLeave = useCallback((e) => {
        const btn = btnRef.current;
        const fill = fillRef.current;
        if (!btn || !fill) return;
        const rect = btn.getBoundingClientRect();
        gsap.killTweensOf(fill);
        gsap.set(fill, {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            xPercent: -50,
            yPercent: -50,
            left: 0,
            top: 0,
        });
        gsap.to(fill, { scale: 0, duration: 0.7, ease: "power2.inOut" });
        gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.35)" });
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

/* ════════════════════════════════════════════════
REUSABLE: SplitText — masked word-by-word reveal
════════════════════════════════════════════════ */
function SplitText({ as: Tag = "h2", className = "", children, ...rest }) {
    const words = String(children).split(" ");
    return (
        <Tag className={className} {...rest}>
            {words.map((w, i) => (
                <span key={i}>
                    <span className="cs__mask">
                        <span className="cs__mask-inner">{w}</span>
                    </span>
                    {i < words.length - 1 ? " " : ""}
                </span>
            ))}
        </Tag>
    );
}

/* ════════════════════════════════════════════════
REUSABLE: InfoRow
════════════════════════════════════════════════ */
function InfoRow({ label, children }) {
    return (
        <div className="cs__row">
            <span className="cs__row-label">{label}</span>
            <div className="cs__row-body">{children}</div>
        </div>
    );
}

/* ════════════════════════════════════════════════
REUSABLE: Footer (bar only)
════════════════════════════════════════════════ */
/* ════════════════════════════════════════════════
   REUSABLE: BeforeAfter — draggable comparison
════════════════════════════════════════════════ */
function BeforeAfter({ before, after }) {
    const [pos, setPos] = useState(50);
    return (
        <div className="cs__compare">
            <div className="cs__compare-stage" style={{ "--pos": `${pos}%` }}>
                <img className="cs__compare-img" src={after.src} alt={after.label} />
                <img className="cs__compare-img cs__compare-img--before" src={before.src} alt={before.label} />
                <span className="cs__compare-tag cs__compare-tag--before">Before</span>
                <span className="cs__compare-tag cs__compare-tag--after">After</span>
                <div className="cs__compare-handle" aria-hidden="true"><span /></div>
                <input
                    className="cs__compare-range"
                    type="range"
                    min="0"
                    max="100"
                    value={pos}
                    onChange={(e) => setPos(Number(e.target.value))}
                    aria-label="Slide to compare before and after"
                />
            </div>
        </div>
    );
}

function VersionTabs({ value, onChange }) {
    const tabs = [
        { id: "original", label: "Original" },
        { id: "enhanced", label: "Enhanced version" },
    ];
    const idx = Math.max(0, tabs.findIndex((t) => t.id === value));
    return (
        <div className="cs__tabs" role="tablist" style={{ "--i": idx }}>
            <span className="cs__tab-pill" aria-hidden="true" />
            {tabs.map((t) => (
                <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={value === t.id}
                    className={`cs__tab${value === t.id ? " is-active" : ""}`}
                    onClick={() => onChange(t.id)}
                >
                    {t.label}
                </button>
            ))}
        </div>
    );
}

function GalleryShot({ className, onOpen, children }) {
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const [hover, setHover] = useState(false);
    const move = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
    };
    return (
        <figure
            className={className}
            onClick={onOpen}
            onMouseMove={move}
            onMouseEnter={(e) => { move(e); setHover(true); }}
            onMouseLeave={() => setHover(false)}
        >
            <motion.div
                className="works__circle-cursor"
                style={{ x, y }}
                initial={false}
                animate={{ opacity: hover ? 1 : 0, scale: hover ? 1 : 0.5 }}
                transition={{
                    opacity: { duration: 0.2 },
                    scale: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
                }}
            >
                <span>View</span>
            </motion.div>
            {children}
        </figure>
    );
}

function Footer() {
    return (
        <footer className="footer cs__footer">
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
                        <a href="https://www.instagram.com/klntaglr/" className="footer__bar-link">Instagram</a>
                        <a href="https://github.com/klntaglr" className="footer__bar-link">Github</a>
                        <a href="mailto:klentaguilar@gmail.com" className="footer__bar-link">Email</a>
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
    );
}

/* ════════════════════════════════════════════════
PAGE
════════════════════════════════════════════════ */
function CaseStudyPage({ caseStudy }) {
    const rootRef = useRef(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const [nextHovered, setNextHovered] = useState(false);
    const [fbIndex, setFbIndex] = useState(0);
    const fbList = caseStudy.feedback || [];
    const fb = fbList[fbIndex];
    const fbStep = (d) => setFbIndex((i) => (i + d + fbList.length) % fbList.length);
    const [preview, setPreview] = useState(null);
    const [coverTab, setCoverTab] = useState("enhanced");
    const [galleryTab, setGalleryTab] = useState("enhanced");
    const smallShots = caseStudy.galleryCompare
        ? caseStudy.galleryCompare[galleryTab]
        : caseStudy.gallery.small;
    const mainOffset = caseStudy.gallery.main ? 1 : 0;
    const galleryList = [
        ...(caseStudy.gallery.main ? [caseStudy.gallery.main] : []),
        ...smallShots,
    ];
    const lbStep = useCallback(
        (d) => setPreview((i) => (i === null ? i : (i + d + galleryList.length) % galleryList.length)),
        [galleryList.length]
    );

    const cursorX = useMotionValue(0);
    const cursorY = useMotionValue(0);

    const handleNextMove = useCallback((e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        e.currentTarget.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`;
        cursorX.set(e.clientX - rect.left);
        cursorY.set(e.clientY - rect.top);
    }, [cursorX, cursorY]);

    const handleNextLeave = useCallback((e) => {
        setNextHovered(false);
        e.currentTarget.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg)";
    }, []);

    useLayoutEffect(() => {
        ScrollSmoother.get()?.kill();
        const smoother = ScrollSmoother.create({
            wrapper: "#smooth-wrapper",
            content: "#smooth-content",
...SMOOTHER,
        });
        smoother.scrollTop(0);

        const ctx = gsap.context(() => {
            const q = gsap.utils.selector(rootRef);

            const tl = gsap.timeline({ delay: 0.25, defaults: { ease: "expo.out" } });
            tl.fromTo(
                q(".cs__hero .cs__mask-inner"),
                { yPercent: 60, opacity: 0, filter: "blur(8px)" },
                { yPercent: 0, opacity: 1, filter: "blur(0px)", clearProps: "filter", duration: 1.3, stagger: 0.08 }
            )
                .fromTo(
                    q(".cs__meta-col"),
                    { y: 32, opacity: 0, filter: "blur(6px)" },
                    { y: 0, opacity: 1, filter: "blur(0px)", clearProps: "filter", duration: 1.3, stagger: 0.1 },
                    "-=0.8"
                )
                .fromTo(q(".hero__scroll"), { opacity: 0 }, { opacity: 1, duration: 0.8 }, "-=0.6");

            gsap.to(q(".cs__hero-content"), {
                y: -70,
                opacity: 0,
                ease: "none",
                scrollTrigger: { trigger: ".cs__hero", start: "top top", end: "65% top", scrub: true },
            });
            gsap.to(q(".cs__hero .hero__scroll"), {
                opacity: 0,
                ease: "none",
                scrollTrigger: { trigger: ".cs__hero", start: "top top", end: "25% top", scrub: true },
            });

            gsap.fromTo(
                q(".cs__body"),
                { y: 70 },
                {
                    y: 0,
                    ease: "none",
                    scrollTrigger: { trigger: ".cs__body", start: "top 98%", end: "top 60%", scrub: 1.2 },
                }
            );

            gsap.fromTo(
                q(".cs__cover"),
                { clipPath: "inset(10% 8% round 28px)" },
                {
                    clipPath: "inset(0% 0% round 12px)",
                    ease: "none",
                    scrollTrigger: { trigger: ".cs__cover", start: "top 90%", end: "top 25%", scrub: 1.2 },
                }
            );

            q(".cs__row").forEach((row) => fadeUp(row.children, row, { y: 36 }));

            q(".cs__heading, .cs__next-title").forEach((h) =>
                revealWords(h.querySelectorAll(".cs__mask-inner"), h)
            );

            fadeUpEach(q(".cs__compare, .cs__reference .cs__shot"), { y: 64, blur: false });

            fadeUp(q(".cs__next-label"), ".cs__next", { start: "top 75%" });
            fadeUp(q(".cs__next-card, .cs__next .works__cta"), ".cs__next", { start: "top 75%", blur: false, stagger: 0.12 });
        }, rootRef);

        const refresh = () => ScrollTrigger.refresh();
        window.addEventListener("load", refresh);
        const t = setTimeout(refresh, 400);

        return () => {
            clearTimeout(t);
            window.removeEventListener("load", refresh);
            ctx.revert();
            smoother.kill();
        };
    }, []);

    useEffect(() => {
        if (preview === null) return;
        const smoother = ScrollSmoother.get();
        smoother?.paused(true);
        const onKey = (e) => {
            if (e.key === "Escape") setPreview(null);
            if (e.key === "ArrowRight") lbStep(1);
            if (e.key === "ArrowLeft") lbStep(-1);
        };
        window.addEventListener("keydown", onKey);
        return () => {
            smoother?.paused(false);
            window.removeEventListener("keydown", onKey);
        };
    }, [preview]);

    useEffect(() => {
        const smoother = ScrollSmoother.get();
        const prevBody = document.body.style.overflow;
        const prevHtml = document.documentElement.style.overflow;
        const preventScroll = (e) => e.preventDefault();
        const preventKeyScroll = (e) => {
            if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)) e.preventDefault();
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
            document.body.style.overflow = prevBody;
            document.documentElement.style.overflow = prevHtml;
            smoother?.paused(false);
            window.removeEventListener("wheel", preventScroll);
            window.removeEventListener("touchmove", preventScroll);
            window.removeEventListener("keydown", preventKeyScroll);
        };
    }, [isMenuOpen]);

    return (
        <div id="smooth-wrapper">
            <div id="smooth-content">
                <main className="site-root cs" ref={rootRef}>
                    {/* HERO */}
                    <section className="hero cs__hero">
                        <div
                            className="hero__bg"
                            style={{ backgroundImage: `url(${spiralBackground})` }}
                            aria-hidden="true"
                        />
                        <div className="hero__glow" />
                        <div className="hero__overlay" />

                        <nav className="hero__nav">
                            <motion.button
                                type="button"
                                className="hero__menu"
                                aria-expanded={isMenuOpen}
                                aria-controls="site-navigation"
                                onClick={() => setIsMenuOpen((p) => !p)}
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
                                href="/"
                                className="hero__logo-wrap"
                                initial={{ opacity: 0, y: -18 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 1.2, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                            >
                                <img src={logoImage} alt="Russell Aguilar" className="hero__logo" />
                            </motion.a>
                        </nav>

                        <div className="cs__hero-content">
                            <SplitText as="h1" className="cs__title">{caseStudy.title}</SplitText>

                            <div className="cs__meta">
                                <div className="cs__meta-col">
                                    <span className="cs__meta-label">Client</span>
                                    <span className="cs__meta-value">{caseStudy.client}</span>
                                </div>
                                <div className="cs__meta-col">
                                    <span className="cs__meta-label">Year</span>
                                    <span className="cs__meta-value">{caseStudy.year}</span>
                                </div>
                                <div className="cs__meta-col cs__meta-col--services">
                                    <span className="cs__meta-label">Services</span>
                                    {caseStudy.services.map((s) => (
                                        <span key={s} className="cs__meta-value">{s}</span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="hero__scroll">
                            <div className="scroll-ring">
                                <motion.span
                                    className="scroll-dot"
                                    animate={{ y: [0, 16, 0] }}
                                    transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut", delay: 2.5 }}
                                />
                            </div>
                        </div>
                    </section>

                    {/* BODY CARD */}
                    <section className="cs__body">
                        {caseStudy.coverCompare && <VersionTabs value={coverTab} onChange={setCoverTab} />}
                        <div className="cs__cover">
                            {caseStudy.coverCompare ? (
                                <video
                                    key={coverTab}
                                    src={caseStudy.coverCompare[coverTab]}
                                    poster={caseStudy.cover}
                                    autoPlay
                                    muted
                                    loop
                                    playsInline
                                    preload="metadata"
                                />
                            ) : caseStudy.coverVideo ? (
                                <video
                                    src={caseStudy.coverVideo}
                                    poster={caseStudy.cover}
                                    autoPlay
                                    muted
                                    loop
                                    playsInline
                                    preload="metadata"
                                />
                            ) : (
                                <img src={caseStudy.cover} alt={`${caseStudy.client} project overview`} />
                            )}
                        </div>

                        <div className="cs__block cs__block--loose">
                            <InfoRow label="Background">
                                <p>{caseStudy.background.text}</p>
                                {(caseStudy.background.links || (caseStudy.background.link ? [caseStudy.background.link] : [])).map((l) => (
                                    <a
                                        key={l.label}
                                        className="cs__link"
                                        href={l.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <span className="cs__link-dot" />
                                        {l.label}
                                    </a>
                                ))}
                            </InfoRow>

                            <InfoRow label="Challenge">
                                {caseStudy.challenge.map((p, i) => (
                                    <p key={i}>{p}</p>
                                ))}
                            </InfoRow>
                        </div>

                        {caseStudy.comparison && (
                            <>
                                <SplitText className="cs__heading">Before and after</SplitText>
                                <BeforeAfter before={caseStudy.comparison.before} after={caseStudy.comparison.after} />
                                <div className="cs__block">
                                    {caseStudy.comparison.points.map((p) => (
                                        <InfoRow key={p.label} label={p.label}>
                                            <p>{p.text}</p>
                                        </InfoRow>
                                    ))}
                                </div>
                            </>
                        )}

                        {caseStudy.reference && (
                            <>
                                <SplitText className="cs__heading">Reference</SplitText>
                                <div className="cs__gallery cs__reference">
                                    {caseStudy.reference.map((r, i) => (
                                        <figure key={i} className="cs__shot cs__shot--main">
                                            <img src={r.src} alt={r.caption || "Reference"} />
                                            {r.caption && <figcaption>{r.caption}</figcaption>}
                                        </figure>
                                    ))}
                                </div>
                            </>
                        )}

                        <SplitText className="cs__heading">Key design decisions</SplitText>
                        <div className="cs__block">
                            {caseStudy.findings.map((f) => (
                                <InfoRow key={f.label} label={f.label}>
                                    <p>{f.text}</p>
                                </InfoRow>
                            ))}
                        </div>

                        <SplitText className="cs__heading">Key results</SplitText>
                        <div className="cs__block">
                            {caseStudy.results.map((r) => (
                                <InfoRow key={r.label} label={r.label}>
                                    {r.paragraphs.map((p, i) => (
                                        <p key={i}>{p}</p>
                                    ))}
                                </InfoRow>
                            ))}
                        </div>

                        {fb && (
                            <>
                                <SplitText className="cs__heading">What client said</SplitText>
                                <div className="cs__feedback">
                                    <article className={`cs__fb${fb.image ? "" : " cs__fb--nophoto"}`} key={fbIndex}>
                                        {fb.image && (
                                            <div className="cs__fb-photo">
                                                <img src={fb.image} alt={fb.name} />
                                            </div>
                                        )}
                                        <span className="cs__fb-badge" aria-hidden="true">
                                            <img src={quoteIcon} alt="" />
                                        </span>
                                        <div className="cs__fb-content">
                                            <h3 className="cs__fb-quote">{fb.quote}</h3>
                                            {fb.note && <span className="cs__fb-note">{fb.note}</span>}
                                            <div className="cs__fb-foot">
                                                <div className="cs__fb-person">
                                                    <span className="cs__fb-name">{fb.name}</span>
                                                    {fb.role && <span className="cs__fb-role">{fb.role}</span>}
                                                </div>
                                                {fbList.length > 1 && (
                                                    <div className="cs__fb-pager">
                                                        <button type="button" onClick={() => fbStep(-1)} aria-label="Previous feedback">‹</button>
                                                        <span>{String(fbIndex + 1).padStart(2, "0")}</span>
                                                        <span className="cs__fb-track">
                                                            <span style={{ width: `${((fbIndex + 1) / fbList.length) * 100}%` }} />
                                                        </span>
                                                        <span>{String(fbList.length).padStart(2, "0")}</span>
                                                        <button type="button" onClick={() => fbStep(1)} aria-label="Next feedback">›</button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </article>
                                </div>
                            </>
                        )}

                        {caseStudy.galleryCompare && <VersionTabs value={galleryTab} onChange={setGalleryTab} />}
                        <div className="cs__gallery">
                            {caseStudy.gallery.main && (
                                <GalleryShot
                                    className="cs__shot cs__shot--main cs__shot--click"
                                    onOpen={() => setPreview(0)}
                                >
                                    <img src={caseStudy.gallery.main.src} alt={caseStudy.gallery.main.caption || `${caseStudy.title} screen`} />
                                    {caseStudy.gallery.main.caption && <figcaption>{caseStudy.gallery.main.caption}</figcaption>}
                                </GalleryShot>
                            )}
                            <div key={galleryTab} className={`cs__shots-grid${smallShots.length === 3 ? " cs__shots-grid--three" : ""}`}>
                                {smallShots.map((s, i) => (
                                    <GalleryShot
                                        key={i}
                                        className="cs__shot cs__shot--click"
                                        onOpen={() => setPreview(mainOffset + i)}
                                    >
                                        <img src={s.src} alt={s.caption || `Screen ${i + 1}`} />
                                        {s.caption && <figcaption>{s.caption}</figcaption>}
                                    </GalleryShot>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* NEXT CASE */}
                    <section className={`cs__next${nextHovered ? " is-hovered" : ""}`}>
                        <span className="cs__next-label">Next Case</span>
                        <SplitText className="cs__next-title">{caseStudy.next.name}</SplitText>

                        <Link
                            to={caseStudy.next.href}
                            className="cs__next-card"
                            onMouseEnter={() => setNextHovered(true)}
                            onMouseMove={handleNextMove}
                            onMouseLeave={handleNextLeave}
                        >
                            <motion.div
                                className="works__circle-cursor"
                                style={{ x: cursorX, y: cursorY }}
                                animate={{ opacity: nextHovered ? 1 : 0, scale: nextHovered ? 1 : 0.5 }}
                                transition={{
                                    x: { duration: 0.08, ease: "linear" },
                                    y: { duration: 0.08, ease: "linear" },
                                    opacity: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
                                    scale: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
                                }}
                            >
                                <span>Next</span>
                            </motion.div>
                            <img src={caseStudy.next.image} alt={`${caseStudy.next.name} preview`} />
                        </Link>

                        <div className="cs__next-line" />

                        <div className="works__cta">
                            <MagneticButton href="/works" className="cs__outline-btn">
                                See All Works <sup className="magnetic-btn__sup">({WORKS.length})</sup>
                            </MagneticButton>
                        </div>
                    </section>

                    <Footer />

                    <TiltMenu open={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
                </main>
                                       {preview !== null && galleryList[preview] &&
                    createPortal(
                        <div
                            className="cs__lightbox"
                            role="dialog"
                            aria-modal="true"
                            onClick={() => setPreview(null)}
                        >
                            <img
                                key={preview}
                                src={galleryList[preview].src}
                                alt={galleryList[preview].caption || "Preview"}
                                onClick={(e) => e.stopPropagation()}
                            />

                            <button
                                type="button"
                                className="cs__lb-nav cs__lb-nav--prev"
                                aria-label="Previous image"
                                onClick={(e) => { e.stopPropagation(); lbStep(-1); }}
                            >
                                ‹
                            </button>
                            <button
                                type="button"
                                className="cs__lb-nav cs__lb-nav--next"
                                aria-label="Next image"
                                onClick={(e) => { e.stopPropagation(); lbStep(1); }}
                            >
                                ›
                            </button>

                            <span className="cs__lightbox-count">
                                {String(preview + 1).padStart(2, "0")} / {String(galleryList.length).padStart(2, "0")}
                            </span>

                            <button
                                type="button"
                                className="cs__lightbox-close"
                                aria-label="Close preview"
                                onClick={(e) => { e.stopPropagation(); setPreview(null); }}
                            >
                                ×
                            </button>
                        </div>,
                        document.body
                    )}
            </div>
        </div>
    );
}

/* ── kinukuha ang tamang case study base sa URL (/works/:slug) ── */
export default function CaseStudy() {
    const { slug } = useParams();
    const data = CASE_STUDIES[slug];
    if (!data) return <Navigate to="/works" replace />;

    const nextEntry = CASE_STUDIES[data.next];
    const caseStudy = {
        ...data,
        next: {
            name: nextEntry.title,
            href: `/works/${data.next}`,
            image: nextEntry.cover,
        },
    };

    return <CaseStudyPage key={slug} caseStudy={caseStudy} />;
}