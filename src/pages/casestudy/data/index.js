import { kanrielCase } from "./kanriel";
import { reseCase } from "./cafe-rese";
import { bangkalCase } from "./bangkal-qrush";
import { playgroundCase } from "./pats-winter-playground";
import { corporateCase } from "./enov8tive-corporate-website";

/* ── LAHAT NG CASE STUDIES. Ang key = URL:  /works/<key> ──
    Para magdagdag ng bago: gumawa ng object tulad ng ciCase,
    tapos ilagay dito. `next` = key ng susunod na case study. */
export const CASE_STUDIES = {
    // "community-intelligence": ciCase,
    kanriel: kanrielCase,
    // "enov8tive-login-revamp": loginCase,
    "cafe-rese": reseCase,
    "bangkal-qrush": bangkalCase,
    playground: playgroundCase,
    "enov8tive-corporate-website": corporateCase,
};
