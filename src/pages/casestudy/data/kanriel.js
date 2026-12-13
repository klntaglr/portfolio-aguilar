import kanrielImage from "../../../assets/Kanriel.svg";
import ladyClient from "../../../assets/ladyclient.jpg";
import kanji3Image from "../../../assets/Kanriel3.svg";
import kanji2Image from "../../../assets/Kanriel2.svg";
import kanji1Image from "../../../assets/Kanriel1.svg";
import kanji4Image from "../../../assets/Kanriel4.svg";

export const kanrielCase = {
    title: "Kanriel",
    client: "Lady Arielle",
    year: "2026", // [TODO: kumpirmahin]
    services: ["Product Design", "UX Design", "Full-Stack Development", "PWA"],
    cover: kanrielImage,

    background: {
        text: "Kanriel is a JLPT study app I designed and built for Lady Arielle, a Japanese-language student at PATS in Arayat, Pampanga. Her school provided a reviewer website that was often down and a mobile app that only worked on Android, while the actual reviewers were printed on paper. She uses iOS, so she asked me for something that works on her device. I shaped the product with her, then designed and built it end to end as an installable Progressive Web App, from interface to database and storage. Her classmates later adopted it because they study the same material.",
        link: { label: "View the app.", href: "https://kanriel.vercel.app/" },
    },
    challenge: [
        "The existing tools failed at the moment students needed them. The website was frequently down, the app excluded iOS users, and paper reviewers can be lost, damaged, and hard to carry. Reliability and access were the real problems, more than features.",
        "I worked from three questions: how can paper reviewers become digital without forcing students to retype everything, how can classmates studying the same material avoid rebuilding it one by one, and how can every study material (reviewers, videos, PDFs) live in a single place?",
    ],
    findings: [
        {
            label: "Make the core loop light",
            text: "Students create reviewers for kanji, vocabulary, and grammar and study them as flashcards or quizzes. The goal was a short path from opening the app to practicing, so that a few spare minutes are enough to review.",
        },
        {
            label: "Iterating on a real pain point: data entry",
            text: "After the first version, feedback was fast and specific: typing every question and answer by hand took too long. I redesigned the entry flow around import. The student photographs the paper reviewer, gives the photo and a CSV template to an AI assistant, and uploads the resulting table. The importer validates columns, catches duplicates, and handles up to 500 rows at a time. Adding a reviewer went from a long session to about one to two minutes. Trade-off: the flow depends on an external AI tool, so the importer's validation and duplicate checks carry the reliability.",
        },
        {
            label: "Sharing without sacrificing individual progress",
            text: "Classmates review the same material, so rebuilding it was wasted effort. Reviewers can be shared by link and added to a logged-in classmate's dashboard. Shared reviewers are view-only, and each student keeps their own progress, so one person's scores never affect another's.",
        },
        {
            label: "Consolidating scattered materials",
            text: "Teachers sent JLPT orientation videos and PDFs through chats and folders. The Study Library keeps PDFs, videos, and audio in folders, with favorites, saved playback position, and PDF highlights, so materials sit next to the reviewers instead of in another app.",
        },
        {
            label: "Designed for interrupted, imperfect sessions",
            text: "Study sessions get cut short, so unfinished quizzes save automatically and can be resumed. Answers support partial credit and show which parts matched, so a near miss still teaches something. Every attempt is logged, wrong answers collect in a mistake bank for retry, lessons can be merged into one reviewer for mixed practice, and a timed Kotoba Game offers a faster mode.",
        },
        {
            label: "A PWA to remove platform barriers",
            text: "The school's app excluded iOS, so I built Kanriel as a Progressive Web App. It can be added to the home screen on iPhone, iPad, or Android, opens in its own window, needs no app store, and updates reach everyone as soon as they're published. One codebase also made it realistic for a solo builder to maintain.",
        },
        {
            label: "Personal theme, neutral structure",
            text: "The pink theme was Lady Arielle's request, because she wanted an app she'd enjoy opening daily. The structure underneath stays simple, readable, and focused on the material, so classmates who don't share her taste can use it comfortably.",
        },
    ],
    results: [
        {
            label: "Learning outcome",
            paragraphs: [
                "Lady Arielle reports that her grades improved after she started using Kanriel, and she began passing her JLPT mock tests. Before the app, her materials were scattered and reviewing was inconsistent. With everything in one place, she studied more regularly through flashcards and quizzes and revisited weak topics.",
                "This is one learner's experience, not a controlled study, so I treat it as strong qualitative evidence and not as proof of effect.",
            ],
        },
        {
            label: "Adoption",
            paragraphs: [
                "Lady Arielle has used Kanriel for four months and created more than 50 reviewers. Her classmates tried it after she shared it and kept using it. The import flow, which came directly from user feedback, reduced the time to add a paper reviewer to about one to two minutes.",
            ],
        },
        {
            label: "What's next",
            paragraphs: [
                "A manual review flow for paragraph answers in the custom form builder, password reset, a settings page, and automated tests. I'd also run short sessions with classmates to see where the import flow still causes friction.",
            ],
        },
    ],
    feedback: [
        {
            quote: "Reviewing is easier now, and I'm finally seeing better results in school.",
            note: "I used to put off reviewing because organizing my notes took so much time. Now I just open the app and study whenever I have a few minutes, even when I'm outside. I don't have to worry about carrying all my papers around anymore. The CSV import is probably my favorite part because I can add a whole reviewer in about a minute instead of typing everything myself. I also love how I can practice reciting Kanji characters because it helps me remember them better. Since I started using Kanriel, my grades have improved, and I've been passing my JLPT mock tests too!",
            name: "Lady Arielle",
            role: "PATS student",
            image: ladyClient,
        },
        // Dagdag ka pa kung may ibang quote. Kapag walang image, mawawala ang photo at full width ang text:
        // { quote: "...", note: "...", name: "Classmate", role: "Student, PATS" },
    ],

    gallery: {
        small: [
            { src: kanji3Image},
            { src: kanji2Image },
            { src: kanji1Image},
                        { src: kanji4Image},
        ],
    },
    next: "cafe-rese",
};
