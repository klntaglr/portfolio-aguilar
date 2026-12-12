import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Html, Lightformer, OrbitControls, RoundedBox, useCursor } from "@react-three/drei";
import { Bloom, DepthOfField, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import gsap from "gsap";
import { createDeck, createFigma, createIDE, createPhone, createSoftDot, createWood } from "./textures";
import { HOTSPOTS } from "./hotspots";

/* ─────────────────────────────────────────────
   World layout (1 unit = 1 metre, desk top at y = 0)
───────────────────────────────────────────── */
const LID_ANGLE = THREE.MathUtils.degToRad(104);
const LAP = { x: -0.12, z: -0.07, lift: 0.055, w: 0.312, d: 0.221, h: 0.0155 };
const SCREEN = { w: 0.3, h: 0.195, bottom: 0.013 };
const HINGE = new THREE.Vector3(LAP.x, LAP.lift + LAP.h, LAP.z - LAP.d / 2);
const SCREEN_NORMAL = new THREE.Vector3(0, -Math.cos(LID_ANGLE), Math.sin(LID_ANGLE));
const MON = { pos: new THREE.Vector3(0.5, 0.34, -0.27), ry: -0.42, w: 0.62, h: 0.37 };
const MON_NORMAL = new THREE.Vector3(Math.sin(MON.ry), 0, Math.cos(MON.ry));

/** u: -0.5..0.5 across the laptop screen, v: 0 (bottom)..1 (top) -> world position */
function screenPoint(u, v, lift = 0.004) {
    const zl = SCREEN.bottom + v * SCREEN.h;
    return new THREE.Vector3(
        HINGE.x + u * SCREEN.w,
        HINGE.y + zl * Math.sin(LID_ANGLE),
        HINGE.z + zl * Math.cos(LID_ANGLE)
    ).addScaledVector(SCREEN_NORMAL, lift);
}

const lookAtScreen = (u, v, dist) => {
    const t = screenPoint(u, v, 0);
    return { pos: t.clone().addScaledVector(SCREEN_NORMAL, dist).toArray(), target: t.toArray() };
};

const POSES = {
    macbook: { pos: [-0.5, 0.3, 0.62], target: [-0.12, 0.09, -0.02] },
    vscode: lookAtScreen(-0.08, 0.61, 0.3),
    terminal: lookAtScreen(-0.08, 0.18, 0.27),
    claude: lookAtScreen(0.33, 0.55, 0.3),
    figma: { pos: MON.pos.clone().addScaledVector(MON_NORMAL, 0.8).toArray(), target: MON.pos.toArray() },
};

const HS_POS = {
    macbook: [LAP.x, 0.095, LAP.z + 0.065],
    vscode: screenPoint(-0.08, 0.61, 0.014).toArray(),
    terminal: screenPoint(-0.08, 0.18, 0.014).toArray(),
    claude: screenPoint(0.33, 0.55, 0.014).toArray(),
    figma: MON.pos.clone().addScaledVector(MON_NORMAL, 0.02).add(new THREE.Vector3(0, 0.02, 0)).toArray(),
};

export const homeFor = (full, compact = false) => {
    const base = full
        ? { pos: [0.62, 0.5, 1.32], target: [0.1, 0.16, -0.04] }
        : { pos: [0.34, 0.46, 1.38], target: [0.1, 0.17, -0.06] };
    if (!compact) return base;
    const k = 1.75; /* pull back on portrait screens */
    return { target: base.target, pos: base.pos.map((p, i) => base.target[i] + (p - base.target[i]) * k) };
};

/* ─────────────────────────────────────────────
   Lights + studio environment (no network HDR)
───────────────────────────────────────────── */
function Lights({ lowRes }) {
    return (
        <>
            <ambientLight intensity={0.1} />
            <spotLight position={[-0.9, 1.1, 0.9]} angle={0.55} penumbra={1} intensity={5} color="#ffd7ae" decay={2} />
            <pointLight position={[0.2, 0.16, -0.42]} intensity={1.4} color="#8b5cf6" distance={1.8} decay={2} />
            <pointLight position={screenPoint(0, 0.5, 0.12).toArray()} intensity={0.35} color="#c4b5fd" distance={0.7} decay={2} />
            <pointLight position={[-0.12, 0.05, 0.3]} intensity={0.35} color="#8b5cf6" distance={0.6} decay={2} />
            <Environment resolution={lowRes ? 128 : 256} frames={1}>
                <Lightformer form="rect" intensity={3} position={[0, 4, 2]} scale={[8, 4, 1]} />
                <Lightformer form="rect" intensity={1.2} color="#ffd9b0" position={[-5, 1.5, 2]} scale={[2, 3, 1]} />
                <Lightformer form="rect" intensity={1.8} color="#8b5cf6" position={[5, 1, -1]} scale={[1.5, 4, 1]} />
                <Lightformer form="ring" intensity={1} color="#ffffff" position={[0, 2, -4]} scale={3} />
            </Environment>
        </>
    );
}

/* ─────────────────────────────────────────────
   Models
───────────────────────────────────────────── */
function Desk({ wood }) {
    return (
        <group>
            <RoundedBox args={[1.8, 0.035, 0.8]} radius={0.004} smoothness={3} position={[0, -0.0175, 0]}>
                <meshStandardMaterial map={wood} color="#d8cfc6" roughness={0.55} metalness={0.05} />
            </RoundedBox>
            <mesh position={[0, 0.7, -0.5]}>
                <planeGeometry args={[5, 2.6]} />
                <meshStandardMaterial color="#0f0e14" roughness={0.95} />
            </mesh>
            <mesh position={[0.15, 0.12, -0.49]}>
                <boxGeometry args={[1.5, 0.007, 0.007]} />
                <meshStandardMaterial color="#000000" emissive="#8b5cf6" emissiveIntensity={4} toneMapped={false} />
            </mesh>
            {/* desk mat */}
            <RoundedBox args={[0.78, 0.003, 0.34]} radius={0.0012} smoothness={3} position={[-0.1, 0.0015, 0.17]}>
                <meshStandardMaterial color="#15141b" roughness={0.95} />
            </RoundedBox>
        </group>
    );
}

const alu = { color: "#2a2a2f", metalness: 1, roughness: 0.38, clearcoat: 0.15, clearcoatRoughness: 0.4 };

function MacBook({ ide, deck, interactive, onPick }) {
    const [hover, setHover] = useState(false);
    useCursor(hover && interactive);
    const pickScreen = (e) => {
        if (!interactive) return;
        e.stopPropagation();
        const { x: u, y: v } = e.uv;
        onPick(u > 0.66 ? "claude" : v < 0.34 ? "terminal" : "vscode");
    };
    return (
        <group position={[LAP.x, LAP.lift, LAP.z]}>
            {/* riser */}
            {[-1, 1].map((s) => (
                <RoundedBox key={s} args={[0.02, LAP.lift, 0.19]} radius={0.004} smoothness={3} position={[s * 0.1, -LAP.lift / 2, 0]}>
                    <meshStandardMaterial color="#b9b9c2" metalness={1} roughness={0.3} />
                </RoundedBox>
            ))}
            <RoundedBox args={[0.22, 0.008, 0.012]} radius={0.003} position={[0, -0.02, -0.085]}>
                <meshStandardMaterial color="#b9b9c2" metalness={1} roughness={0.3} />
            </RoundedBox>

            {/* base */}
            <RoundedBox
                args={[LAP.w, LAP.h, LAP.d]}
                radius={0.005}
                smoothness={4}
                position={[0, LAP.h / 2, 0]}
                onClick={(e) => { if (interactive) { e.stopPropagation(); onPick("macbook"); } }}
            >
                <meshPhysicalMaterial {...alu} />
            </RoundedBox>
            <mesh position={[0, LAP.h + 0.0002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.3, 0.2095]} />
                <meshStandardMaterial map={deck} metalness={0.55} roughness={0.5} polygonOffset polygonOffsetFactor={-1} />
            </mesh>

            {/* lid, hinged at the back edge */}
            <group position={[0, LAP.h, -LAP.d / 2]} rotation={[-LID_ANGLE, 0, 0]}>
                <RoundedBox args={[LAP.w, 0.0065, LAP.d]} radius={0.003} smoothness={4} position={[0, 0.00325, LAP.d / 2]}>
                    <meshPhysicalMaterial {...alu} />
                </RoundedBox>
                <mesh position={[0, -0.0002, LAP.d / 2]} rotation={[Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[0.3085, 0.2145]} />
                    <meshStandardMaterial color="#030304" roughness={0.3} polygonOffset polygonOffsetFactor={-1} />
                </mesh>
                <mesh
                    position={[0, -0.0004, LAP.d / 2]}
                    rotation={[Math.PI / 2, 0, 0]}
                    onClick={pickScreen}
                    onPointerOver={(e) => { e.stopPropagation(); setHover(true); }}
                    onPointerOut={() => setHover(false)}
                >
                    <planeGeometry args={[SCREEN.w, SCREEN.h]} />
                    <meshBasicMaterial map={ide} color={hover && interactive ? "#ffffff" : "#e2e0ea"} toneMapped={false} polygonOffset polygonOffsetFactor={-2} />
                </mesh>
                <mesh position={[0, -0.0006, LAP.d / 2]} rotation={[Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[SCREEN.w, SCREEN.h]} />
                    <meshPhysicalMaterial transparent opacity={0.07} roughness={0} metalness={0} depthWrite={false} polygonOffset polygonOffsetFactor={-3} />
                </mesh>
            </group>
        </group>
    );
}

const KEY_PITCH = 0.019;
const KEY_ROWS = [
    Array(15).fill(1),
    [...Array(13).fill(1), 2],
    [1.5, ...Array(12).fill(1), 1.5],
    [1.75, ...Array(11).fill(1), 2.25],
    [2.25, ...Array(10).fill(1), 1.75, 1],
    [1.25, 1.25, 1.25, 6.25, 1, 1, 1, 1, 1],
];

function MechKeyboard({ position }) {
    const mesh = useRef(null);
    const keys = useMemo(() => {
        const out = [];
        KEY_ROWS.forEach((row, r) => {
            let cursor = -7.5;
            row.forEach((w, i) => {
                const accent = (r === 0 && i === 0) || (r === 3 && i === row.length - 1);
                out.push({
                    x: (cursor + w / 2) * KEY_PITCH,
                    z: (r - 2.5) * KEY_PITCH,
                    w: w * KEY_PITCH - 0.0018,
                    color: accent ? "#7c5cdb" : w !== 1 ? "#262431" : "#1a1922",
                });
                cursor += w;
            });
        });
        return out;
    }, []);
    const geo = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 2, 0.18), []);
    useEffect(() => () => geo.dispose(), [geo]);

    useLayoutEffect(() => {
        const m = mesh.current;
        if (!m) return;
        const d = new THREE.Object3D();
        const c = new THREE.Color();
        keys.forEach((k, i) => {
            d.position.set(k.x, 0.018 + 0.0043, k.z);
            d.scale.set(k.w, 0.0085, KEY_PITCH - 0.0018);
            d.updateMatrix();
            m.setMatrixAt(i, d.matrix);
            m.setColorAt(i, c.set(k.color));
        });
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }, [keys]);

    return (
        <group position={position} rotation={[0.1, 0, 0]}>
            <RoundedBox args={[0.305, 0.018, 0.134]} radius={0.005} smoothness={3} position={[0, 0.009, 0]}>
                <meshStandardMaterial color="#202026" metalness={0.9} roughness={0.4} />
            </RoundedBox>
            <instancedMesh ref={mesh} args={[geo, undefined, keys.length]}>
                <meshStandardMaterial roughness={0.55} metalness={0} />
            </instancedMesh>
        </group>
    );
}

function Mouse({ position }) {
    return (
        <group position={position} rotation={[0, -0.18, 0]}>
            <mesh scale={[0.029, 0.021, 0.058]}>
                <sphereGeometry args={[1, 48, 32]} />
                <meshPhysicalMaterial color="#26252c" metalness={0.5} roughness={0.35} clearcoat={0.4} />
            </mesh>
        </group>
    );
}

function Monitor({ screenTex, interactive, onPick }) {
    const [hover, setHover] = useState(false);
    useCursor(hover && interactive);
    const body = <meshPhysicalMaterial color="#1b1b1f" metalness={1} roughness={0.35} />;
    return (
        <group position={MON.pos.toArray()} rotation={[0, MON.ry, 0]}>
            <RoundedBox args={[MON.w, MON.h, 0.012]} radius={0.005} smoothness={4}>{body}</RoundedBox>
            <mesh position={[0, 0, 0.0062]}>
                <planeGeometry args={[0.612, 0.362]} />
                <meshStandardMaterial color="#020203" roughness={0.3} polygonOffset polygonOffsetFactor={-1} />
            </mesh>
            <mesh
                position={[0, 0, 0.0065]}
                onClick={(e) => { if (interactive) { e.stopPropagation(); onPick("figma"); } }}
                onPointerOver={(e) => { e.stopPropagation(); setHover(true); }}
                onPointerOut={() => setHover(false)}
            >
                <planeGeometry args={[0.6, 0.3375]} />
                <meshBasicMaterial map={screenTex} color={hover && interactive ? "#ffffff" : "#e2e0ea"} toneMapped={false} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
            <mesh position={[0, 0, 0.0068]}>
                <planeGeometry args={[0.6, 0.3375]} />
                <meshPhysicalMaterial transparent opacity={0.06} roughness={0} depthWrite={false} polygonOffset polygonOffsetFactor={-3} />
            </mesh>
            {/* monitor arm: clamp, pole, elbow */}
            <mesh position={[0, -0.335, -0.1]}>
                <cylinderGeometry args={[0.03, 0.03, 0.01, 32]} />
                {body}
            </mesh>
            <mesh position={[0, -0.17, -0.1]}>
                <cylinderGeometry args={[0.011, 0.011, 0.33, 24]} />
                {body}
            </mesh>
            <RoundedBox args={[0.03, 0.03, 0.1]} radius={0.008} position={[0, -0.02, -0.055]}>{body}</RoundedBox>
        </group>
    );
}

function Headphones({ position }) {
    const shell = <meshStandardMaterial color="#9d9aa8" metalness={1} roughness={0.3} />;
    const pad = <meshStandardMaterial color="#17161b" roughness={0.75} />;
    return (
        <group position={position}>
            <mesh position={[0, 0.005, 0]}>
                <cylinderGeometry args={[0.055, 0.058, 0.01, 40]} />
                <meshStandardMaterial color="#1c1b22" metalness={0.8} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.13, 0]}>
                <cylinderGeometry args={[0.008, 0.008, 0.24, 20]} />
                <meshStandardMaterial color="#1c1b22" metalness={0.8} roughness={0.35} />
            </mesh>
            <RoundedBox args={[0.034, 0.008, 0.026]} radius={0.003} position={[0, 0.254, 0]}>
                <meshStandardMaterial color="#1c1b22" metalness={0.8} roughness={0.35} />
            </RoundedBox>
            <group position={[0, 0.2, 0]} rotation={[0, 0.9, 0]}>
                <mesh>
                    <torusGeometry args={[0.085, 0.006, 12, 56, Math.PI]} />
                    {pad}
                </mesh>
                {[-1, 1].map((s) => (
                    <group key={s} position={[s * 0.088, 0, 0]} rotation={[0, 0, s * 0.06]}>
                        <mesh rotation={[0, 0, Math.PI / 2]}>
                            <cylinderGeometry args={[0.048, 0.048, 0.03, 40]} />
                            {shell}
                        </mesh>
                        <mesh position={[-s * 0.016, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                            <torusGeometry args={[0.036, 0.013, 16, 40]} />
                            {pad}
                        </mesh>
                    </group>
                ))}
            </group>
        </group>
    );
}

function Mug({ position, dot, animate }) {
    const profile = useMemo(
        () => [[0, 0], [0.033, 0], [0.0385, 0.003], [0.0405, 0.012], [0.041, 0.08], [0.0415, 0.085], [0.0385, 0.0855], [0.0375, 0.08], [0.037, 0.012], [0, 0.0105]].map(([x, y]) => new THREE.Vector2(x, y)),
        []
    );
    const steam = useRef([]);
    useFrame(({ clock }) => {
        if (!animate) return;
        steam.current.forEach((s, i) => {
            if (!s) return;
            const t = (clock.elapsedTime * 0.22 + i / 5) % 1;
            s.position.set(Math.sin(t * 6 + i * 1.7) * 0.007, 0.09 + t * 0.15, Math.cos(t * 5 + i) * 0.005);
            const sc = 0.02 + t * 0.055;
            s.scale.set(sc, sc, sc);
            s.material.opacity = 0.2 * Math.sin(Math.PI * t);
        });
    });
    return (
        <group position={position}>
            <mesh position={[0, 0.002, 0]}>
                <cylinderGeometry args={[0.052, 0.052, 0.004, 40]} />
                <meshStandardMaterial color="#1c1b22" roughness={0.8} />
            </mesh>
            <group position={[0, 0.004, 0]}>
                <mesh>
                    <latheGeometry args={[profile, 48]} />
                    <meshPhysicalMaterial color="#e8e4dc" roughness={0.35} clearcoat={1} clearcoatRoughness={0.1} side={THREE.DoubleSide} />
                </mesh>
                <mesh position={[0, 0.072, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[0.0372, 40]} />
                    <meshPhysicalMaterial color="#24120a" roughness={0.15} clearcoat={1} />
                </mesh>
                <mesh position={[0.0405, 0.045, 0]} rotation={[0, 0, -Math.PI / 2]}>
                    <torusGeometry args={[0.02, 0.0045, 12, 24, Math.PI]} />
                    <meshPhysicalMaterial color="#e8e4dc" roughness={0.35} clearcoat={1} clearcoatRoughness={0.1} />
                </mesh>
                {animate && [0, 1, 2, 3, 4].map((i) => (
                    <sprite key={i} ref={(el) => { steam.current[i] = el; }}>
                        <spriteMaterial map={dot} transparent opacity={0} depthWrite={false} color="#ffffff" />
                    </sprite>
                ))}
            </group>
        </group>
    );
}

function Phone({ position, tex }) {
    return (
        <group position={position} rotation={[0, 0.4, 0]}>
            <RoundedBox args={[0.0715, 0.0078, 0.147]} radius={0.009} smoothness={6} position={[0, 0.0039, 0]}>
                <meshPhysicalMaterial color="#3a3a40" metalness={1} roughness={0.32} />
            </RoundedBox>
            <mesh position={[0, 0.00782, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.0695, 0.145]} />
                <meshBasicMaterial color="#000000" polygonOffset polygonOffsetFactor={-1} />
            </mesh>
            <mesh position={[0, 0.00786, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.0675, 0.1425]} />
                <meshBasicMaterial map={tex} toneMapped={false} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
        </group>
    );
}

/* ─────────────────────────────────────────────
   Hotspots
───────────────────────────────────────────── */
function Hotspots({ focus, onFocus }) {
    return HOTSPOTS.map((h) => (
        <Html key={h.id} position={HS_POS[h.id]} center zIndexRange={[30, 0]}>
            <button
                type="button"
                className={`dd-dot${focus === h.id ? " is-active" : ""}`}
                aria-label={`Look at the ${h.label}`}
                onClick={(e) => { e.stopPropagation(); onFocus(h.id); }}
            >
                <span className="dd-dot__core" />
                <span className="dd-dot__label">{h.label}</span>
            </button>
        </Html>
    ));
}

/* ─────────────────────────────────────────────
   Camera rig: intro dolly, focus tweens, orbit limits
───────────────────────────────────────────── */
function Rig({ full, focus, home, reduced, draggingRef }) {
    const camera = useThree((s) => s.camera);
    const controls = useRef(null);
    const tl = useRef(null);
    const first = useRef(true);

    useLayoutEffect(() => {
        if (!full) {
            camera.position.set(...home.pos);
            camera.lookAt(...home.target);
            return undefined;
        }
        const c = controls.current;
        if (!c) return undefined;
        const goal = focus ? POSES[focus] : home;
        let dur = reduced ? 0 : 1.5;
        let ease = "expo.inOut";
        if (first.current) {
            first.current = false;
            if (!reduced) {
                camera.position.set(home.pos[0] + 0.5, home.pos[1] + 0.35, home.pos[2] + 0.6);
                dur = 2.4;
                ease = "power3.inOut";
            }
        }
        tl.current?.kill();
        const t = gsap.timeline({ defaults: { duration: dur, ease } });
        t.to(camera.position, { x: goal.pos[0], y: goal.pos[1], z: goal.pos[2] }, 0);
        t.to(c.target, { x: goal.target[0], y: goal.target[1], z: goal.target[2], onUpdate: () => c.update() }, 0);
        tl.current = t;
        return () => t.kill();
    }, [full, focus, home, reduced, camera]);

    if (!full) return null;
    return (
        <OrbitControls
            ref={controls}
            makeDefault
            target={home.target}
            enableDamping
            dampingFactor={0.07}
            enablePan={false}
            minDistance={0.22}
            maxDistance={2.3}
            minPolarAngle={0.35}
            maxPolarAngle={1.5}
            minAzimuthAngle={-1.25}
            maxAzimuthAngle={1.25}
            rotateSpeed={0.55}
            zoomSpeed={0.7}
            onStart={() => { tl.current?.kill(); draggingRef.current = true; }}
            onEnd={() => { draggingRef.current = false; }}
        />
    );
}

/* ─────────────────────────────────────────────
   Post-processing (desktop, full mode only)
───────────────────────────────────────────── */
function Effects({ home }) {
    const camera = useThree((s) => s.camera);
    const controls = useThree((s) => s.controls);
    const dof = useRef(null);
    useFrame(() => {
        const m = dof.current?.circleOfConfusionMaterial;
        if (!m) return;
        const t = controls?.target;
        const d = t ? camera.position.distanceTo(t) : 1.3;
        m.worldFocusDistance = d;
        m.worldFocusRange = Math.max(0.3, d * 0.6);
    });
    return (
        <EffectComposer multisampling={0} enableNormalPass={false}>
            <N8AO aoRadius={0.06} distanceFalloff={0.6} intensity={2.2} quality="medium" halfRes />
            <DepthOfField ref={dof} bokehScale={2.4} />
            <Bloom mipmapBlur intensity={0.55} luminanceThreshold={0.85} luminanceSmoothing={0.2} />
            <Vignette offset={0.25} darkness={0.7} />
            <ToneMapping />
            <SMAA />
        </EffectComposer>
    );
}

/* ─────────────────────────────────────────────
   Scene
───────────────────────────────────────────── */
export default function Scene({ mode, focus, onFocus, pointerRef, reduced, lowPower }) {
    const full = mode === "full";
    const size = useThree((s) => s.size);
    const compact = size.width / size.height < 0.85;
    const home = useMemo(() => homeFor(full, compact), [full, compact]);
    const root = useRef(null);
    const dragging = useRef(false);

    const ide = useMemo(() => createIDE(), []);
    const figma = useMemo(() => createFigma(), []);
    const deck = useMemo(() => createDeck(), []);
    const phone = useMemo(() => createPhone(), []);
    const wood = useMemo(() => createWood(), []);
    const dot = useMemo(() => createSoftDot(), []);

    useEffect(() => () => {
        [ide.texture, figma, deck, phone, wood, dot].forEach((t) => t.dispose());
    }, [ide, figma, deck, phone, wood, dot]);

    /* blinking carets, redrawn at 2 fps */
    useEffect(() => {
        if (reduced) return undefined;
        let on = true;
        const id = window.setInterval(() => {
            if (document.hidden) return;
            on = !on;
            ide.render(on);
        }, 530);
        return () => window.clearInterval(id);
    }, [ide, reduced]);

    /* pointer parallax + idle drift */
    useFrame((state, dt) => {
        const g = root.current;
        if (!g || reduced) return;
        const p = pointerRef?.current || { x: 0, y: 0 };
        const k = full ? (dragging.current ? 0 : 0.016) : 0.07;
        const drift = full ? 0 : Math.sin(state.clock.elapsedTime * 0.35) * 0.04;
        g.rotation.y = THREE.MathUtils.damp(g.rotation.y, p.x * k + drift, 3, dt);
        g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -p.y * k * 0.35, 3, dt);
    });

    return (
        <>
            <color attach="background" args={["#08070b"]} />
            <fog attach="fog" args={["#08070b", 2.4, 5.5]} />
            <Lights lowRes={!full || lowPower} />

            <group ref={root}>
                <Desk wood={wood} />
                <MacBook ide={ide.texture} deck={deck} interactive={full} onPick={onFocus} />
                <MechKeyboard position={[LAP.x, 0.011, 0.17]} />
                <Mouse position={[0.17, 0, 0.2]} />
                <Monitor screenTex={figma} interactive={full} onPick={onFocus} />
                <Headphones position={[-0.6, 0, -0.2]} />
                <Mug position={[0.64, 0, 0.1]} dot={dot} animate={!reduced} />
                <Phone position={[0.42, 0, 0.17]} tex={phone} />
                <ContactShadows position={[0, 0.0006, 0]} scale={2.4} far={0.6} blur={2.2} opacity={0.8} resolution={1024} frames={1} color="#000000" />
                {full && <Hotspots focus={focus} onFocus={onFocus} />}
            </group>

            <Rig full={full} focus={focus} home={home} reduced={reduced} draggingRef={dragging} />
            {full && !lowPower && !compact && <Effects home={home} />}
        </>
    );
}