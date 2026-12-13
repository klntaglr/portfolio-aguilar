import reseImage from "../../../assets/rese.svg";
import rese4Image from "../../../assets/Rese4.svg";
import rese2Image from "../../../assets/Rese2.svg";
import rese3Image from "../../../assets/Rese3.svg";

export const reseCase = {
    title: "Cafe RESÉ",
    client: "Cafe RESÉ",
    year: "2026",
    services: ["UI Design", "UX Design"],
    cover: reseImage,
    background: {
        text: "Cafe RESÉ is a busy cafe in Malolos, Bulacan with a steady flow of customers, but its only online presence is a Facebook page and an Instagram account. Nobody asked me to design anything. I chose it as a self-initiated project to practice defining a problem and a solution without a brief. The result is a UI and UX template showing how the cafe could present its story, menu, and services online. It has not been developed, deployed, or shown to the cafe.",
        link: {
            label: "View the prototype.",
            href: "https://www.figma.com/proto/vcYZJzNfJjc4Miy8LpwP9T/UI-UX-Portfolio?node-id=247-2969&t=En7mVMQtOhTKvMHK-0&scaling=scale-down-width&content-scaling=fixed&page-id=38%3A1422&starting-point-node-id=247%3A2969&hide-ui=1",
        },
    },
    challenge: [
        "Social feeds are good for updates and poor for orientation. A first-time visitor has to scroll through old posts to find the menu, learn the story, or work out how to get there. Information that should take seconds takes minutes.",
        "With no client brief, I defined my own success criteria: what must a first-time visitor see immediately, how can the menu and the cafe's story get room without crowding the home page, and how can contact and feedback be easy to find?",
    ],
    findings: [
        {
            label: "One place for what newcomers look for",
            text: "The main goal was a single destination that gathers the story, menu, services, and contact details. It's designed as a template, so the cafe can fill in its own content later.",
        },
        {
            label: "A home page that scrolls like a pitch",
            text: "The home page follows a deliberate order: a hero that says who the cafe is, an About section, Services, then customer Feedbacks. A visitor can understand the cafe in one scroll without opening another page.",
        },
        {
            label: "Give the highest-intent content its own page",
            text: "The menu is what most visitors want first, so it has a dedicated page rather than a squeezed section. This gives items space and makes the list easier to scan.",
        },
        {
            label: "Brand personality through story",
            text: "A busy cafe usually has a story worth telling. The Our Story page gives it room so the brand feels personal and less like a generic template.",
        },
        {
            label: "Reduce the effort to reach the cafe",
            text: "A dedicated Contact page keeps the essentials in one place, so visitors don't dig through social posts. Feedbacks on the home page add social proof from other customers.",
        },
    ],
    results: [
        {
            label: "What I delivered",
            paragraphs: [
                "A UI and UX design for the Cafe RESÉ website: a home page with Hero, About, Services, and Feedbacks sections, plus separate Menu, Our Story, and Contact pages, with an interactive Figma prototype.",
                "Because this is self-initiated and hasn't been shown to the cafe or tested with visitors, I'm not claiming outcomes. The next step would be to share it with the owner, learn which content they'd actually maintain, and test whether first-time visitors find the menu and location quickly.",
            ],
        },
    ],
    gallery: {

        small: [
            { src: reseImage, caption: "" },
            { src: rese4Image, caption: "" },
            { src: rese2Image, caption: "" },
            { src: rese3Image, caption: "" },
        ],
    },
    next: "bangkal-qrush",
};
