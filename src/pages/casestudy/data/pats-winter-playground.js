import patsPoster from "../../../assets/PATSSHOOL.svg";
import patsVideo from "../../../assets/PATS.mp4";
import patsReference from "../../../assets/PATSSHOOL.svg";

export const playgroundCase = {
    title: "PATS Winter Playground",
    client: "Personal project",
    year: "2026",
    services: ["Motion Design", "GSAP Animation", "Frontend Development"],
    cover: patsPoster,
    coverVideo: patsVideo,
      background: {
        text: "This is a personal motion study, not a client project, though it ended up being shared with the schoofl it depicts. I modeled an animated school scene after the Philippines Arayat Training School (PATS) building, with mountains behind it, and built it in React with GSAP. With the year-end approaching, I turned it into a winter scene with falling snow, snowy trees, and a snowy roof. It's a space to practice frontend motion design and to explore how far one illustrated scene can go with code alone.",
        link: { label: "View the playground.", href: "https://klyk-inky.vercel.app/" },
    },
    challenge: [
        "Motion is easy to overdo and hard to make meaningful. I set myself three questions: how do I make a still illustration feel alive, how do I show time of day changing without swapping images, and how do I make people want to explore instead of just look?",
        "The scene also had to feel like PATS, so I used the real building as reference and kept its brick walls, white columns, and triangular entrance.",
    ],
    reference: [
        { src: patsReference, },
    ],
    findings: [
        {
            label: "State change through time of day",
            text: "The scene moves through morning, noon, evening, and night. The sun travels, sky color shifts, and the mood of the whole school changes with it, so the page looks different on each visit. Driving this from code instead of swapped images keeps the file light and the transitions continuous.",
        },
        {
            label: "A seasonal layer with purpose",
            text: "Because the year is ending, I added falling snow, snow on the roof and trees, and a cold blue sky, so the school feels ready for the holidays. Seasonal detail gives the scene a reason to be revisited.",
        },
        {
            label: "Life through uneven rhythm",
            text: "Students walk across the front of the school, and a sensei is part of the scene. Each character moves at its own pace, so the motion doesn't read as one repeating loop.",
        },
        {
            label: "Interaction that rewards curiosity",
            text: "Characters and objects react to click and hover, which turns the picture into something to explore.",
        },
        {
            label: "Anchoring it in a real event",
            text: "PATS has a photo booth at its year-end event, so I added one beside the Student Council booth. A tooltip invites visitors to view photos, and a speech bubble in English and Japanese invites them to try it. Tying the scene to something real gives it a story, not just effects.",
        },
        {
            label: "A cartoon style people see themselves in",
            text: "I kept the school and its students in a friendly cartoon style instead of a realistic one. It makes the scene approachable, forgives small inaccuracies in the building, and lets students recognize themselves and their school at a glance. That recognition is what the PATS admin and students responded to.",
        },
    ],
    results: [
        {
            label: "What I built",
            paragraphs: [
                "An interactive winter scene of PATS built with React and GSAP, with a day-and-night cycle, moving students and a sensei, and a photo booth tied to the year-end event.",
                "It started as a practice project, but the people it was made for responded to it. The PATS admin liked it and found it cute, and students reacted the same way, especially to the cartoon version of their school and of themselves. That kind of reaction matters to me more than any metric here, because it shows the scene felt recognizable and warm to the community it depicts. There's no formal usage data, so I treat this as informal qualitative feedback.",
                "If I continued, I'd add a reduced-motion mode and test performance on low-end phones, since continuous animation is where this kind of piece usually struggles.",
            ],
        },
    ],
    gallery: {
        small: [], // [TODO: optional, ilagay ang screenshots ng morning/night, halimbawa { src: patsNight, caption: "Night" }]
    },
    next: "enov8tive-corporate-website",
};
