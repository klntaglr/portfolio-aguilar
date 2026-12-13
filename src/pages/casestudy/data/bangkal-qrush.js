import bangkalCover from "../../../assets/bangkalproject.png";
import bangkal1 from "../../../assets/bangkal1.png";
import bangkal2 from "../../../assets/bangkal2.png";
import bangkal3 from "../../../assets/bangkal3.png";
import bangkal4 from "../../../assets/bangkal4.png";
import bangkal7 from "../../../assets/bangkal7.png";
import bangkal8 from "../../../assets/bangkal8.png";
import bangkal9 from "../../../assets/bangkal9.png";
import bangkal10 from "../../../assets/bangkal10.png";

export const bangkalCase = {
    title: "QRUSH",
    client: "Barangay Bangkal",
    year: "2025",
    services: ["UI Design", "UX Design", "Full-Stack Development", "System Design"],
    cover: bangkalCover,
      background: {
        text: "QRUSH is a web-based document request system for Barangay Bangkal in Malolos, Bulacan, built as a four-person capstone project at La Consolacion University Philippines. Residents request barangay documents online and track them in real time, while staff verify, process, and complete each transaction from a role-based dashboard. I led the project and handled the design and development of the system, working with three teammates, and it is deployed as a live website.",
        link: { label: "Visit the live site.", href: "https://bangkalqrush.com" },
    },
    challenge: [
        "The barangay processed every document request in person. Based on interviews and observation with officials and residents, this meant congestion at the hall, no way for residents to check a request's status without returning, no formal check that a requester actually lives in the barangay, and no digital tool for staff to organize, track, or report on transactions. Residents who work office hours had no practical way to request a document at all.",
        "Moving online introduces its own risks. The audience ranges from working adults to elderly residents with low digital confidence, the data includes IDs and proof of residency, and not every resident has a working phone number on file. The design had to be secure enough for a government context and still usable by the people least comfortable with online forms.",
        "I worked from three questions: how do we verify residents without locking out those the records miss, how do we guide people through a request without errors, and how do we keep every request traceable from submission to claim?",
    ],
    findings: [
        {
            label: "Verification against the barangay's own masterlist",
            text: "Registration requires the resident's details to match the official masterlist exactly before an account is created. Partial matches show hints under the relevant field, but they only guide the user and never approve an account. This keeps access limited to registered residents without the barangay having to trust self-declared identity.",
        },
        {
            label: "Fallback paths so no resident is excluded",
            text: "A strict match would fail residents whose records are outdated, so I designed two fallbacks. Manual verification asks for a valid ID, a selfie holding the ID, and one proof of residency, with a written explanation if the proof isn't in the resident's name, and allows up to three attempts. A Tracker Reference ID lets residents check the review status without an account. Staff can also register residents in person. Security that locks out the people the service exists for would have defeated the purpose.",
        },
        {
            label: "A phone OTP gate before the first request",
            text: "After the first login, residents verify their number with a six-digit SMS code before they can submit any request. They can still browse the dashboard while they wait, so the gate blocks the action that matters without blocking the whole product. Resend is limited to three attempts with a sixty-second cooldown, and a lockout routes the resident to staff for a manual reset.",
        },
        {
            label: "Built for low digital literacy",
            text: "The interface follows WCAG AA for text size and contrast, uses plain Filipino and English, and each request is broken into short steps. First-time users get a skippable onboarding walkthrough and an optional tour with tooltips, a chatbot answers barangay questions in either language, and the PWA can be added to the home screen on Android and iOS. Residents without smartphones can ask for a printed QR ticket, so the physical process is never cut off.",
        },
        {
            label: "One shared reference through ticket, QR, and public tracker",
            text: "Approval generates a digital ticket with a QR code that staff scan to complete the transaction. A public tracker shows limited details without login, with the name partially masked, and sends the owner to log in for the full view. Ownership is validated so one resident can't see another's request. Completion then produces a separate Official Receipt, so the ticket works as the claim reference and the receipt as the permanent proof of payment.",
        },
        {
            label: "Designing for delays and disputes",
            text: "A follow-up button appears when processing runs past the configured time plus a buffer, with up to three attempts and a cooldown. Pickup has a claim window with reminders before expiry. If staff set the pickup time less than 24 hours before the window closed, the request is flagged as a disputed unclaimed document instead of penalizing the resident. Every action is recorded in a tamper-evident activity log, so disputes are settled with evidence instead of memory.",
        },
        {
            label: "A staff dashboard that matches real workflows",
            text: "Admin, Staff, and Kapitan accounts each get their own permissions. Staff review requests with mandatory reasons on rejection, mark pickups, complete transactions by QR, reference number, or manual entry, manage services, stock, and the calendar, and export reports. Staff-side logins are whitelisted and require a PIN after the password.",
        },
        {
            label: "Security chosen with the audience in mind",
            text: "I used Firebase App Check and compound-key API rate limiting instead of CAPTCHA, because CAPTCHA is a documented barrier for elderly and non-technical users, the group most at risk here. App Check blocks unauthorized clients at the infrastructure level with no extra steps for the user. Other controls include single active device sessions, device login alerts, session timeouts, and optional email two-factor authentication. Trade-off: this relies on Firebase and Supabase, which sped up delivery but ties the system to those platforms.",
        },
        {
            label: "Scoped AI, with its limits stated",
            text: "The chatbot uses the Gemini API and is restricted to barangay-related questions, with no personal resident data sent to it. The restriction is prompt-based, not a hard technical block, so it can't be guaranteed against every off-topic query. I documented that limit and kept the chatbot as an assistive layer, never a required step.",
        },
    ],
    results: [
        {
            label: "Evaluation",
            paragraphs: [
                "The system was evaluated against ISO/IEC 25010:2023 by 40 respondents: 30 verified residents, 5 barangay staff and clerks, and 5 IT professionals. It earned a grand mean of 4.47, interpreted as Very Good. Functional Suitability, Compatibility, Security, Maintainability, Interaction Capability, and Safety rated Excellent, and no characteristic scored below 4.40. The system also received the Best in System Design award for the capstone.",
                "The lowest-scoring area was Performance Efficiency (4.40), specifically capacity, because the system hasn't been stress-tested. The paper also notes the scores sit in a narrow range, the evaluation window was short, and no penetration test was done, so I treat the results as a solid acceptance signal, not proof of long-term performance.",
            ],
        },
        {
            label: "What I delivered",
            paragraphs: [
                "A full-stack production web app, live at bangkalqrush.com, covering masterlist verification with manual fallback, OTP-gated document requests, QR ticketing and public tracking, claim-window and dispute handling, official receipts, appointment booking with the Kapitan, announcements, and a role-based admin dashboard with reporting.",
            ],
        },
        {
            label: "What I'd do next",
            paragraphs: [
                "Run formal load testing with a tool like k6 or JMeter before any wider rollout, add AI-assisted pre-screening of uploaded requirements to cut staff review time, extend the PWA with background sync for patchy connectivity (the system needs a stable connection today), and add dedicated evaluation items for the OTP gate, follow-up feature, and chatbot, which were scored under existing items.",
            ],
        },
    ],
    gallery: {
        small: [
            { src: bangkal1 },
            { src: bangkal2 },
            { src: bangkal3 },
            { src: bangkal4 },

            { src: bangkal7 },
            { src: bangkal8 },
            { src: bangkal9 },
            { src: bangkal10 },
        ],
    },
    next: "playground",
};
