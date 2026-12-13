import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { ACESFilmicToneMapping } from "three";
import Scene, { homeFor } from "./Scene";

export default function DeskCanvas({ mode, active, focus, exploded = false, glow = 0.85, inspect = false, onFocus, pointerRef, reduced, lowPower }) {
    const full = mode === "full";
    const [maxDpr, setMaxDpr] = useState(full ? (lowPower ? 1.25 : 1.5) : lowPower ? 1 : 1.25);
    const [settled, setSettled] = useState(false);

    useEffect(() => {
        if (full || !lowPower || !active) return undefined;
        const t = setTimeout(() => setSettled(true), 1800);
        return () => clearTimeout(t);
    }, [full, lowPower, active]);

    return (
        <Canvas
            className="dd-gl"
            frameloop={!active ? "never" : settled ? "demand" : "always"}
            dpr={[1, maxDpr]}
            camera={{ fov: 34, near: 0.03, far: 8, position: homeFor(full).pos }}
            gl={{ antialias: !(full && !lowPower), powerPreference: "high-performance", alpha: false, stencil: false }}
            resize={{ scroll: false, debounce: { scroll: 50, resize: 100 } }}
            onCreated={({ gl }) => {
                gl.toneMapping = ACESFilmicToneMapping;
                gl.toneMappingExposure = 0.85;
            }}
        >
            <PerformanceMonitor onDecline={() => setMaxDpr(1)} />
            <Scene
                mode={mode}
                focus={focus}
                exploded={exploded}
                glow={glow}
                inspect={inspect}
                onFocus={onFocus}
                pointerRef={pointerRef}
                reduced={reduced}
                lowPower={lowPower}
            />
        </Canvas>
    );
}