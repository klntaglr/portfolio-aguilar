import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { ACESFilmicToneMapping } from "three";
import Scene, { homeFor } from "./Scene";

export default function DeskCanvas({ mode, active, focus, onFocus, pointerRef, reduced, lowPower }) {
    const full = mode === "full";
    const [maxDpr, setMaxDpr] = useState(full ? (lowPower ? 1.5 : 2) : 1.5);

    return (
        <Canvas
            className="dd-gl"
            frameloop={active ? "always" : "never"}
            dpr={[1, maxDpr]}
            camera={{ fov: 34, near: 0.03, far: 8, position: homeFor(full).pos }}
            gl={{ antialias: !(full && !lowPower), powerPreference: "high-performance", alpha: false, stencil: false }}
            resize={{ scroll: false, debounce: { scroll: 50, resize: 100 } }}
            onCreated={({ gl }) => {
                gl.toneMapping = ACESFilmicToneMapping;
                gl.toneMappingExposure = 1.05;
            }}
        >
            <PerformanceMonitor onDecline={() => setMaxDpr(1)} />
            <Scene
                mode={mode}
                focus={focus}
                onFocus={onFocus}
                pointerRef={pointerRef}
                reduced={reduced}
                lowPower={lowPower}
            />
        </Canvas>
    );
}