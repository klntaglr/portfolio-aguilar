import { useEffect, useState } from "react";
import cover from "../assets/the-dress.webp";
import "./OnRepeat.css";

const TRACK = {
    title: "The Dress",
    artist: "Dijon",
    length: 184, // 3:04
    link: "https://music.apple.com/ph/album/the-dress/1591107486?i=1591107492",
};

const time = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function OnRepeat({ className = "" }) {
    const [now, setNow] = useState(0);

    // visual only: the clock runs and loops, no audio plays
    useEffect(() => {
        const id = setInterval(() => setNow((s) => (s + 1) % (TRACK.length + 1)), 1000);
        return () => clearInterval(id);
    }, []);

    return (
        <a className={`onrepeat ${className}`} href={TRACK.link} target="_blank" rel="noreferrer" aria-label={`On repeat: ${TRACK.title} by ${TRACK.artist}, open in Apple Music`}>
            <div className="onrepeat__head">
                <span>On repeat</span>
                <span className="onrepeat__eq" aria-hidden="true"><i /><i /><i /></span>
            </div>
            <div className="onrepeat__stage" aria-hidden="true">
                <div className="onrepeat__album">
                    <div className="onrepeat__record">
                        <div className="onrepeat__label">
                            <span>{TRACK.title}</span>
                            <span>{TRACK.artist}</span>
                        </div>
                    </div>
                    <img className="onrepeat__sleeve" src={cover} alt="" />
                </div>
            </div>
            <strong className="onrepeat__title">{TRACK.title}</strong>
            <span className="onrepeat__artist">{TRACK.artist}</span>
            <div className="onrepeat__bar"><i style={{ transform: `scaleX(${now / TRACK.length})` }} /></div>
            <div className="onrepeat__time"><span>{time(now)}</span><span>{time(TRACK.length)}</span></div>
        </a>
    );
}