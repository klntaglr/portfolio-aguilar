import corpoCover from "../../../assets/corpo.svg";
import corpoOriginalVideo from "../../../assets/corpo1.mp4";
import corpoEnhancedVideo from "../../../assets/Corpo.mp4";
import corpo1 from "../../../assets/corpo1.svg";
import corpo2 from "../../../assets/corpo2.svg";
import corpo3 from "../../../assets/corpo3.svg";
import corpo4 from "../../../assets/corpo4.svg";
import corpo5 from "../../../assets/corpo5.svg";
import corpo6 from "../../../assets/corpo6.svg";
import corpo7 from "../../../assets/corpo7.svg";

export const corporateCase = {
    title: "Enov8tive Corporate Website",
    client: "Self-initiated (Enov8tive concept)",
    year: "2026",
    services: ["UX Audit", "Web Design", "UI Design", "Front-end Development", "Motion Design"],
    cover: corpoCover,
    coverCompare: {
        original: corpoOriginalVideo,
        enhanced: corpoEnhancedVideo,
    },
       background: {
        text: "A self-initiated redesign of Enov8tive's corporate landing page, the site that introduces their healthcare software to clinics, hospitals, and medical practitioners. It was not commissioned, and Enov8tive has not seen it. I treated it as a real engagement: I audited the live site, defined the problems, set design principles, and then designed and built the result myself. Because Enov8tive's name and logo can't be used, I created a placeholder brand, Vitalink, so the work stands on its own. My role was end-to-end: UX audit, information architecture, visual design, prototyping, and front-end development with GSAP.",
        links: [
            { label: "Visit the website.", href: "https://vitalink-rose.vercel.app/" },
            { label: "View the prototype.", href: "https://www.figma.com/proto/6SQPSy8GHbNR0q2e1sR5Mx/Corpo-Redesing?node-id=21-1140&t=ExMedrxxMF6fAlxq-0&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&hide-ui=1" },
        ],
    },
    challenge: [
        "The audience is a medical decision-maker: a clinic owner, administrator, or physician who evaluates software quickly and with skepticism. For that person, the site has to answer three questions fast: what is this, can I trust it, and what do I do next. The original had the right content but answered them weakly. Trust came almost entirely from stock photography, so it looked like generic healthcare rather than a credible software company. Hierarchy was flat, with long stacked sections and large empty gaps. The primary tabs were low in contrast and easy to miss, the call-to-action banner put teal text over a busy photo, the testimonial used a clip-art avatar, the footer logo area looked broken, and \"Inquire Now\" appeared in several different styles. The page had no motion or sense of polish, so it felt static.",
        "I framed the work around one goal, getting a qualified visitor to inquire, and three questions: how do we signal clinical credibility through the interface itself instead of through stock photos, how do we make the product, the PhilHealth integration, and the mobile app understandable in a single scroll, and how do we add motion that supports reading instead of competing with it?",
    ],
    findings: [
        {
            label: "Design principles",
            text: "Before designing, I set four principles to judge every decision against: clinical (calm, clean, uncluttered), credible (proof before claims), clear (one primary action per view), and quiet (motion that guides, never performs). When a layout idea failed one of these, it was cut.",
        },
        {
            label: "A placeholder brand with intent",
            text: "Vitalink keeps the DNA-helix motif so the identity still reads as healthcare and stays recognizable as a medical product, while the name, wordmark, and layout are original. It also kept the project ethically clean: the redesign demonstrates my process without borrowing someone else's brand.",
        },
        {
            label: "Visual system: white, light blue, one accent",
            text: "I limited the palette to white and light blue surfaces with a single teal accent reserved for actions, so color always means something. Rounded cards, generous spacing, and a consistent type scale give the page a calm, clinical rhythm. Trade-off: a restrained palette risks feeling cold, so I let photography and the app mockups carry the warmth.",
        },
        {
            label: "One call to action, one style",
            text: "The original used several styles of \"Inquire Now\". I reduced it to one primary teal pill with an arrow, repeated in the navigation, hero, banner, and FAQ, with a secondary ghost button for lower-priority actions such as About Us. Repetition gives the visitor a predictable path at every scroll depth, and a single visual treatment makes the main action unmistakable.",
        },
        {
            label: "Hero: message first, proof second",
            text: "The hero leads with a large headline and two actions, then a \"Trusted by 10k+ providers\" line with avatars and a star rating placed directly under it, so social proof arrives before the visitor scrolls. A soft teal overlay keeps the text readable over the photo. The proof numbers in this concept are placeholders and would be replaced with verified data in production.",
        },
        {
            label: "Information architecture for scanning",
            text: "I replaced long stacked sections with a sequence that matches how a buyer evaluates: a one-line value statement, three stat cards for credibility, then \"What We Do\" as a tabbed card carousel. Tabs became a clear pill switcher with a solid active state, fixing the original's low-contrast controls. Cards use a dark gradient under the photos so white text keeps its contrast. This limits the choices on screen at any moment and keeps the page shorter.",
        },
        {
            label: "Localized trust signals",
            text: "I adapted the concept to a Philippine market and gave the PhilHealth eClaims integration its own section: a green-tinted card with a verified badge and a moving row of partner logos. For providers in this market, a certified integration is a stronger trust signal than any marketing line, so it earns dedicated space and a distinct color that separates it from the product's teal.",
        },
        {
            label: "Removing friction near the decision point",
            text: "The banner uses a soft blue overlay so its headline and two buttons stay legible. Testimonials became a single large quote with simple carousel controls, and the FAQ moved to a two-column layout with an Inquire Now button beside it, so a visitor with a last-minute question can act without scrolling back up. Plus and minus toggles make each question's state obvious.",
        },
        {
            label: "Showing the product",
            text: "The page closes with the mobile app, Vitalink MD, using phone mockups, a one-line promise, and store badges. Showing real interface screens does more for credibility than a description, and it gives the page a visual ending that points to a next step.",
        },
        {
            label: "Motion with restraint",
            text: "I built the page with GSAP and ScrollSmoother: smooth scrolling and minimal fade-in triggers as sections enter. Motion is limited to opacity and short vertical shifts so it supports reading order without adding noise. Trade-off: smooth scrolling can feel unfamiliar to some users, so keeping the effect subtle was a deliberate choice, not a default.",
        },
    ],
    results: [
        {
            label: "What I delivered",
            paragraphs: [
                "A designed and fully built landing page: hero with social proof, value statement and stats, tabbed What We Do, PhilHealth integration, call-to-action banner, testimonials, FAQ, and a mobile app showcase, plus a Figma prototype and a live demo.",
                "This is a self-initiated concept that hasn't been launched or tested with real users, so I'm not claiming performance numbers. If it went into production, I would measure inquiry conversion on the primary call to action, scroll depth through the What We Do section, and FAQ engagement, and I would run a short usability test with clinic administrators to check whether the hierarchy and tabs behave as designed.",
            ],
        },
        {
            label: "What I'd do next",
            paragraphs: [
                "Replace placeholder statistics and testimonials with verified content, run an accessibility pass against WCAG AA for text over imagery and the overlay states, add a reduced-motion fallback for the scroll animation, and test the \"What We Do\" carousel with keyboard and touch users.",
            ],
        },
    ],
    gallery: { small: [] },
    galleryCompare: {
        // TODO: palitan ng actual BEFORE images ang original
        original: [
            { src: corpoCover }, { src: corpo1 }, { src: corpo2 }, { src: corpo3 },
            { src: corpo4 }, { src: corpo5 }, { src: corpo6 }, { src: corpo7 },
        ],
        enhanced: [
            { src: corpoCover }, { src: corpo1 }, { src: corpo2 }, { src: corpo3 },
            { src: corpo4 }, { src: corpo5 }, { src: corpo6 }, { src: corpo7 },
        ],
    },
    next: "kanriel",
};
