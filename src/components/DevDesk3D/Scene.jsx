import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Html, Lightformer, OrbitControls, RoundedBox, useCursor } from "@react-three/drei";
import { Bloom, EffectComposer, SMAA, ToneMapping, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import MechKeyboard, { KB_ORIGIN } from "./MechKeyboard";
import gsap from "gsap";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { createBraid, createFigma, createIDE, createLCD, createMousepad, createPCB, createPhone, createSoftDot } from "./textures";
import { HOTSPOTS } from "./hotspots";

/* desk top at y = 0, 1 unit = 1 metre. u: -0.5..0.5 across, v: 0 (bottom)..1 (top) */
const CEN = { pos: new THREE.Vector3(0.08, 0.33, -0.27), ry: 0, w: 0.6, h: 0.39 };
const FIG = { pos: new THREE.Vector3(-0.56, 0.293, -0.22), ry: 0.32, w: 0.56, h: 0.315 };
const TOWER = { pos: new THREE.Vector3(0.68, 0.243, -0.2), ry: -0.2, w: 0.48, h: 0.46, d: 0.33 };
const nrm = (m) => new THREE.Vector3(Math.sin(m.ry), 0, Math.cos(m.ry));
const rgt = (m) => new THREE.Vector3(Math.cos(m.ry), 0, -Math.sin(m.ry));
function pointOn(m, u, v, lift = 0.014) {
    return m.pos.clone()
        .addScaledVector(rgt(m), u * m.w)
        .add(new THREE.Vector3(0, (v - 0.5) * m.h, 0))
        .addScaledVector(nrm(m), lift);
}
const lookAt = (m, u, v, dist) => {
    const t = pointOn(m, u, v, 0);
    return { pos: t.clone().addScaledVector(nrm(m), dist).toArray(), target: t.toArray() };
};

const POSES = {
    pc: lookAt(TOWER, -0.1, 0.5, 0.85),
    vscode: lookAt(CEN, -0.1, 0.62, 0.4),
    terminal: lookAt(CEN, -0.1, 0.2, 0.35),
    claude: lookAt(CEN, 0.33, 0.55, 0.38),
    figma: lookAt(FIG, 0, 0.5, 0.55),
    keyboard: {
        target: [KB_ORIGIN.x, KB_ORIGIN.y + 0.022, KB_ORIGIN.z],
        pos: [KB_ORIGIN.x + 0.02, KB_ORIGIN.y + 0.25, KB_ORIGIN.z + 0.34],
    },
    gpu: lookAt(TOWER, 0, 0.27, 0.5),
    aio: lookAt(TOWER, 0, 0.62, 0.5),
    exploded: (() => {
        const t = pointOn(TOWER, 0, 0.5, 0);
        return {
            target: t.toArray(),
            pos: t.clone().addScaledVector(nrm(TOWER), 0.95).addScaledVector(rgt(TOWER), -0.38).add(new THREE.Vector3(0, 0.12, 0)).toArray(),
        };
    })(),
};

const HS_POS = {
    pc: TOWER.pos.clone().addScaledVector(nrm(TOWER), 0.2).toArray(),
    vscode: pointOn(CEN, -0.08, 0.61, 0.02).toArray(),
    terminal: pointOn(CEN, -0.08, 0.18, 0.02).toArray(),
    claude: pointOn(CEN, 0.33, 0.55, 0.02).toArray(),
    figma: pointOn(FIG, 0, 0.5, 0.02).toArray(),
    keyboard: [KB_ORIGIN.x, KB_ORIGIN.y + 0.05, KB_ORIGIN.z - 0.01],
    gpu: pointOn(TOWER, 0, 0.27, 0.19).toArray(),
    aio: pointOn(TOWER, 0, 0.66, 0.19).toArray(),
};

const pickCenter = (uv) => (uv.x > 0.66 ? "claude" : uv.y < 0.34 ? "terminal" : "vscode");

export const homeFor = (full, compact = false) => {
    const base = full
        ? { pos: [0.18, 0.5, 1.45], target: [0.08, 0.24, -0.12] }
        : { pos: [0.12, 0.44, 1.55], target: [0.08, 0.24, -0.12] };
    if (!compact) return base;
    const k = 1.75;
    return { target: base.target, pos: base.pos.map((p, i) => base.target[i] + (p - base.target[i]) * k) };
};

/* ─────────────────────────────────────────────
   Lights + studio environment (no network HDR)
───────────────────────────────────────────── */
function Lights({ lowRes, fewLights }) {
    return (
        <>
            <hemisphereLight args={["#3d4fb0", "#07070c", 0.34]} />
            <directionalLight position={[-1, 1.6, 1.2]} intensity={0.38} color="#c4ceff" />
            <pointLight position={[0.62, 0.3, 0.3]} intensity={0.5} color="#ffffff" distance={1.4} decay={2} />
            {!fewLights && <pointLight position={[-0.5, 0.3, 0.2]} intensity={0.35} color="#dfe6ff" distance={1.2} decay={2} />}
            {!fewLights && <pointLight position={[0.08, 0.55, 0.15]} intensity={0.45} color="#fff1dc" distance={1.2} decay={2} />}
            <Environment resolution={lowRes ? 32 : 128} frames={1}>
                <Lightformer form="rect" intensity={1.2} position={[0, 4, 2]} scale={[8, 4, 1]} />
                <Lightformer form="rect" intensity={0.7} color="#b9c4ff" position={[-5, 1.5, 2]} scale={[2, 3, 1]} />
                <Lightformer form="rect" intensity={0.7} color="#ffb98a" position={[5, 1, -1]} scale={[1.5, 4, 1]} />
            </Environment>
        </>
    );
}
/* ─────────────────────────────────────────────
   Models
───────────────────────────────────────────── */
function Desk({ pad }) {
    const top = useMemo(() => {
        const s = new THREE.Shape();
        s.moveTo(-1, 0.4); s.lineTo(1, 0.4); s.lineTo(1, -0.4); s.lineTo(0.62, -0.4);
        s.bezierCurveTo(0.4, -0.4, 0.34, -0.36, 0.1, -0.36);
        s.lineTo(-0.1, -0.36);
        s.bezierCurveTo(-0.34, -0.36, -0.4, -0.4, -0.62, -0.4);
        s.lineTo(-1, -0.4); s.closePath();
        return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.004, bevelSegments: 2, curveSegments: 24 });
    }, []);
    useEffect(() => () => top.dispose(), [top]);
    const black = <meshStandardMaterial color="#0e0e11" roughness={0.6} metalness={0.1} />;
    return (
        <group>
            <mesh geometry={top} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.033, 0]}>{black}</mesh>
            {[-0.8, 0.8].map((x) => (
                <group key={x}>
                    <mesh position={[x, -0.39, -0.05]}><cylinderGeometry args={[0.022, 0.022, 0.7, 16]} />{black}</mesh>
                    <mesh position={[x, -0.745, -0.05]}><boxGeometry args={[0.07, 0.02, 0.6]} />{black}</mesh>
                </group>
            ))}
            <mesh position={[0, 0.7, -0.5]}>
                <planeGeometry args={[5, 2.6]} />
                <meshStandardMaterial color="#232638" roughness={0.95} />
            </mesh>
            <RoundedBox args={[1.0, 0.003, 0.4]} radius={0.0012} smoothness={3} position={[0, 0.0015, 0.15]}>
                <meshStandardMaterial color="#14151b" roughness={0.95} />
            </RoundedBox>
            <mesh position={[0, 0.0033, 0.15]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.996, 0.396]} />
                <meshStandardMaterial map={pad} roughness={0.9} />
            </mesh>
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


function Mouse({ position }) {
    const geo = useMemo(() => {
        const curve = new THREE.CatmullRomCurve3([
            [-0.022, 0.058], [0.026, 0.058], [0.034, 0.03], [0.037, -0.005], [0.034, -0.04], [0.02, -0.06],
            [0, -0.064], [-0.02, -0.06], [-0.029, -0.03], [-0.027, 0], [-0.028, 0.03],
        ].map(([x, y]) => new THREE.Vector3(x, y, 0)), true, "catmullrom", 0.5);
        const shape = new THREE.Shape(curve.getPoints(90).map((p) => new THREE.Vector2(p.x, p.y)));
        const g = new THREE.ExtrudeGeometry(shape, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.009, bevelOffset: -0.009, bevelSegments: 10, steps: 1 });
        const pos = g.attributes.position;
        for (let i = 0; i < pos.count; i += 1) {
            if (pos.getZ(i) > 0.012) {
                const k = Math.max(0, 1 - ((pos.getX(i) / 0.04) ** 2 + (pos.getY(i) / 0.07) ** 2));
                pos.setZ(i, pos.getZ(i) + 0.008 * k);
            }
        }
        g.computeVertexNormals();
        return g;
    }, []);
    const cable = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.02, -0.06), new THREE.Vector3(0, 0.007, -0.1), new THREE.Vector3(0.03, 0.003, -0.16), new THREE.Vector3(0.02, 0.003, -0.26),
    ]), 40, 0.0017, 6), []);
    useEffect(() => () => { geo.dispose(); cable.dispose(); }, [geo, cable]);
    const white = new THREE.Color(2.6, 2.6, 2.6);
    return (
        <group position={position} rotation={[0, -0.15, 0]}>
            <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
                <meshStandardMaterial color="#ededf0" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.0462, -0.04]}><boxGeometry args={[0.0007, 0.0012, 0.04]} /><meshBasicMaterial color="#8a8a94" /></mesh>
            <mesh position={[0, 0.0475, -0.03]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.0055, 0.0055, 0.006, 20]} />
                <meshBasicMaterial color={white} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.0476, 0.025]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.0045, 0.0065, 32]} />
                <meshBasicMaterial color={white} toneMapped={false} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
            {[0.012, 0.036].map((z) => (
                <mesh key={z} position={[-0.0295, 0.032, -z + 0.014]}><boxGeometry args={[0.004, 0.008, 0.02]} /><meshStandardMaterial color="#f4f4f6" roughness={0.4} /></mesh>
            ))}
            <mesh geometry={cable}><meshStandardMaterial color="#f4f4f6" roughness={0.6} /></mesh>
        </group>
    );
}
function Display({ spec, tex, interactive, onPick, pick }) {
    const [hover, setHover] = useState(false);
    useCursor(hover && interactive);
    const body = <meshStandardMaterial color="#23242e" metalness={0.9} roughness={0.4} />;
    const { w, h, pos } = spec;
    return (
        <group position={pos.toArray()} rotation={[0, spec.ry, 0]}>
            <RoundedBox args={[w + 0.012, h + 0.012, 0.014]} radius={0.004} smoothness={3}>{body}</RoundedBox>
            <mesh
                position={[0, 0, 0.0075]}
                onClick={(e) => { if (interactive) { e.stopPropagation(); onPick(pick(e.uv)); } }}
                onPointerOver={(e) => { e.stopPropagation(); setHover(true); }}
                onPointerOut={() => setHover(false)}
            >
                <planeGeometry args={[w, h]} />
                <meshBasicMaterial map={tex} color={hover && interactive ? "#ffffff" : "#dcdaea"} toneMapped={false} />
            </mesh>
            {/* arm */}
            <mesh position={[0, -pos.y + 0.005, -0.1]}>
                <cylinderGeometry args={[0.03, 0.03, 0.01, 24]} />
                {body}
            </mesh>
            <mesh position={[0, -(pos.y + 0.02) / 2, -0.1]}>
                <cylinderGeometry args={[0.011, 0.011, pos.y - 0.02, 16]} />
                {body}
            </mesh>
            <RoundedBox args={[0.03, 0.03, 0.1]} radius={0.008} position={[0, -0.02, -0.055]}>{body}</RoundedBox>
        </group>
    );
}
const glow = (r, g, b) => <meshBasicMaterial color={new THREE.Color(r, g, b)} toneMapped={false} />;
let bladeGeo = null;
const getBlades = () => {
    if (bladeGeo) return bladeGeo;
    const sh = new THREE.Shape();
    sh.moveTo(0.008, -0.006);
    sh.bezierCurveTo(0.02, -0.02, 0.04, -0.02, 0.051, -0.008);
    sh.lineTo(0.052, 0.008);
    sh.bezierCurveTo(0.036, 0.016, 0.02, 0.016, 0.008, 0.006);
    sh.closePath();
    const one = new THREE.ShapeGeometry(sh, 6);
    bladeGeo = mergeGeometries(Array.from({ length: 9 }, (_, i) => { const g = one.clone(); g.rotateX(0.38); g.rotateZ((i / 9) * Math.PI * 2); return g; }));
    return bladeGeo;
};

/* ─────────────────────────────────────────────
   Black panoramic tower
   local space: x ±0.24, y ±0.23, z ±0.17. Glass on the front (+z) and on the SIDE wall.
───────────────────────────────────────────── */
const SIDE = -1; /* -1 = glass wall on the left (the side the default camera sees). 1 mirrors the case. */
const IY = 0.025;
const IHT = 0.37;
const OFFSETS = {
    lid: [0, 0.2, 0],
    cooling: [0, 0.1, 0.06],
    side: [SIDE * 0.14, 0, 0],
    gpu: [0, 0, 0.12],
    board: [0, 0, -0.08],
    back: [0, 0, -0.17],
    glassF: [0, 0, 0.3],
    glassS: [SIDE * 0.3, 0, 0],
};
const SCREWS = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
const SLOTS = Array.from({ length: 14 }, (_, i) => -0.2 + i * 0.0105);

function BladeFan({ m, position, rotation, scale = 1, speed = 9, animate, frame = true }) {
    const spin = useRef(null);
    const w = useRef(0);
    useFrame((_, dt) => {
        const d = Math.min(dt, 0.05);
        w.current = THREE.MathUtils.damp(w.current, animate ? speed : 0, 1.3, d); /* spin-up / spin-down */
        if (spin.current) spin.current.rotation.z -= w.current * d;
    });
    return (
        <group position={position} rotation={rotation} scale={scale}>
            {frame && (
                <>
                    <mesh material={m.shell}><boxGeometry args={[0.12, 0.12, 0.01]} /></mesh>
                    {SCREWS.map(([a, b]) => (
                        <mesh key={`${a}${b}`} position={[a * 0.0525, b * 0.0525, 0.0055]} rotation={[Math.PI / 2, 0, 0]} geometry={m.screwGeo} material={m.metal} />
                    ))}
                </>
            )}
            <mesh position={[0, 0, 0.0052]} material={m.void}><circleGeometry args={[0.055, 32]} /></mesh>
            <mesh position={[0, 0, 0.006]} material={m.ring}><torusGeometry args={[0.0545, 0.0028, 8, 48]} /></mesh>
            <group ref={spin} position={[0, 0, 0.008]}>
                <mesh geometry={getBlades()} material={m.blade} />
                <mesh position={[0, 0, 0.002]} rotation={[Math.PI / 2, 0, 0]} material={m.hub}><cylinderGeometry args={[0.013, 0.013, 0.004, 24]} /></mesh>
                <mesh position={[0, 0, 0.0045]} material={m.ring}><torusGeometry args={[0.007, 0.0008, 6, 24]} /></mesh>
            </group>
        </group>
    );
}

function Tower({ interactive, onPick, animate, exploded = false }) {
    const [hover, setHover] = useState(false);
    useCursor(hover && interactive);
    const { h } = TOWER;
    const parts = useRef({});
    const capsRef = useRef(null);
    const reg = (k) => (el) => { parts.current[k] = el; };
    const pick = (id) => (e) => { if (!interactive) return; e.stopPropagation(); onPick(id); };

    const m = useMemo(() => {
        const pcb = createPCB();
        const lcd = createLCD();
        const braid = createBraid();
        return {
            shell: new THREE.MeshStandardMaterial({ color: "#121317", roughness: 0.4, metalness: 0.9 }),
            matte: new THREE.MeshStandardMaterial({ color: "#09090b", roughness: 0.82, metalness: 0.15 }),
            metal: new THREE.MeshStandardMaterial({ color: "#1d1e24", roughness: 0.3, metalness: 1 }),
            blade: new THREE.MeshStandardMaterial({ color: "#15161a", roughness: 0.32, metalness: 0.7, side: THREE.DoubleSide }),
            hub: new THREE.MeshStandardMaterial({ color: "#0c0c0f", roughness: 0.3, metalness: 0.8 }),
            void: new THREE.MeshStandardMaterial({ color: "#030304", roughness: 0.9 }),
            glass: new THREE.MeshStandardMaterial({ color: "#050608", transparent: true, opacity: 0.32, roughness: 0.04, metalness: 0.3, depthWrite: false }),
            ring: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.35, 1.55), toneMapped: false }),
            pump: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.55, 1.8), toneMapped: false }),
            pcbMat: new THREE.MeshStandardMaterial({ map: pcb, roughness: 0.6, metalness: 0.3 }),
            braidMat: new THREE.MeshStandardMaterial({ map: braid, roughness: 0.9 }),
            lcd: new THREE.MeshBasicMaterial({ map: lcd, toneMapped: false }),
            screwGeo: new THREE.CylinderGeometry(0.003, 0.003, 0.002, 8),
            capGeo: new THREE.CylinderGeometry(0.0045, 0.0045, 0.011, 12),
            tex: [pcb, lcd, braid],
        };
    }, []);

    const geo = useMemo(() => {
        const tube = (pts, r, seg = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, 10);
        return {
            tubeA: tube([[-0.012, 0.1, -0.11], [0.03, 0.145, -0.08], [0.14, 0.16, -0.035], [0.2, 0.185, 0.015]], 0.0065, 48),
            tubeB: tube([[0.012, 0.1, -0.11], [0.07, 0.135, -0.07], [0.15, 0.15, -0.018], [0.2, 0.185, 0.05]], 0.0065, 48),
            atx: tube([[0.175, -0.155, 0.02], [0.172, -0.08, 0.014], [0.17, 0.05, 0.012], [0.16, 0.14, 0.014], [0.125, 0.19, 0.01]], 0.0085),
            pcie: tube([[0.15, 0.05, -0.005], [0.19, 0.045, -0.03], [0.205, 0, -0.07], [0.195, -0.055, -0.12]], 0.006),
        };
    }, []);

    useEffect(() => () => {
        Object.values(m).forEach((x) => (Array.isArray(x) ? x.forEach((t) => t.dispose()) : x.dispose()));
        Object.values(geo).forEach((x) => x.dispose());
    }, [m, geo]);

    useLayoutEffect(() => {
        const im = capsRef.current;
        if (!im) return;
        const d = new THREE.Object3D();
        for (let i = 0; i < 14; i += 1) {
            d.position.set(0.143, -0.05 + i * 0.0158, 0.0085);
            d.rotation.set(Math.PI / 2, 0, 0);
            d.updateMatrix();
            im.setMatrixAt(i, d.matrix);
        }
        im.instanceMatrix.needsUpdate = true;
    }, []);

    /* exploded view */
    useEffect(() => {
        const targets = [];
        Object.entries(OFFSETS).forEach(([k, o]) => {
            const grp = parts.current[k];
            if (!grp) return;
            const to = exploded ? o : [0, 0, 0];
            targets.push(grp.position);
            gsap.to(grp.position, { x: to[0], y: to[1], z: to[2], duration: animate ? 1.1 : 0, ease: "expo.inOut", overwrite: true });
        });
        return () => targets.forEach((t) => gsap.killTweensOf(t));
    }, [exploded, animate]);

    /* pump ring breathes */
    useFrame(({ clock }) => {
        if (!animate) return;
        const k = 1.25 + 0.4 * Math.sin(clock.elapsedTime * 1.4);
        m.pump.color.setRGB(k, k * 1.03, k * 1.2);
    });

    return (
        <group
            position={TOWER.pos.toArray()}
            rotation={[0, TOWER.ry, 0]}
            onClick={pick("pc")}
            onPointerOver={(e) => { e.stopPropagation(); setHover(true); }}
            onPointerOut={() => setHover(false)}
        >
            <pointLight position={[0, 0.03, 0.09]} intensity={0.45} distance={0.7} decay={2} color="#dfe6ff" />

            {/* feet */}
            <mesh position={[0, -h / 2 - 0.0065, -0.1]} material={m.matte}><boxGeometry args={[0.42, 0.013, 0.03]} /></mesh>
            <mesh position={[0, -h / 2 - 0.0065, 0.1]} material={m.matte}><boxGeometry args={[0.3, 0.013, 0.03]} /></mesh>

            {/* basement: PSU, vents, front I/O */}
            <mesh position={[0, -0.195, 0]} material={m.shell}><boxGeometry args={[0.48, 0.07, 0.34]} /></mesh>
            <mesh position={[0, -0.1595, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.matte}><planeGeometry args={[0.46, 0.32]} /></mesh>
            {SLOTS.map((x) => (
                <mesh key={x} position={[x, -0.195, 0.1705]} material={m.void}><boxGeometry args={[0.005, 0.03, 0.002]} /></mesh>
            ))}
            <group position={[0.13, -0.195, 0.1705]}>
                <mesh material={m.metal}><boxGeometry args={[0.1, 0.03, 0.003]} /></mesh>
                {[-0.03, -0.012].map((x) => (
                    <mesh key={x} position={[x, 0, 0.002]} material={m.void}><boxGeometry args={[0.012, 0.005, 0.002]} /></mesh>
                ))}
                <mesh position={[0.01, 0, 0.002]} material={m.void}><boxGeometry args={[0.008, 0.003, 0.002]} /></mesh>
                <mesh position={[0.035, 0, 0.002]} material={m.ring}><torusGeometry args={[0.006, 0.0012, 8, 20]} /></mesh>
            </group>

            {/* frame posts + solid side wall */}
            <mesh position={[-SIDE * 0.234, IY, 0.17]} material={m.shell}><boxGeometry args={[0.012, IHT, 0.012]} /></mesh>
            <mesh position={[-SIDE * 0.235, IY, 0.004]} material={m.shell}><boxGeometry args={[0.01, IHT, 0.336]} /></mesh>
            <mesh position={[SIDE * 0.236, IY, 0.168]} material={m.ring}><boxGeometry args={[0.003, IHT - 0.02, 0.003]} /></mesh>

            {/* lid */}
            <group ref={reg("lid")}>
                <mesh position={[0, 0.22, 0]} material={m.shell}><boxGeometry args={[0.48, 0.02, 0.34]} /></mesh>
                <mesh position={[0, 0.2075, 0.164]} material={m.ring}><boxGeometry args={[0.46, 0.003, 0.003]} /></mesh>
            </group>

            {/* back panel */}
            <group ref={reg("back")}>
                <mesh position={[0, IY, -0.165]} material={m.matte}><boxGeometry args={[0.48, IHT, 0.01]} /></mesh>
            </group>

            {/* motherboard + RAM + LCD + ATX cable */}
            <group ref={reg("board")}>
                <group position={[0, 0, -0.152]}>
                    <mesh position={[0.02, 0.03, 0]} material={m.matte}><boxGeometry args={[0.28, 0.31, 0.006]} /></mesh>
                    <mesh position={[0.02, 0.03, 0.0032]} material={m.pcbMat}><planeGeometry args={[0.28, 0.31]} /></mesh>
                    <mesh position={[0, 0.075, 0.007]} material={m.metal}><boxGeometry args={[0.07, 0.07, 0.006]} /></mesh>
                    <mesh position={[-0.01, 0.162, 0.013]} material={m.shell}><boxGeometry args={[0.2, 0.034, 0.02]} /></mesh>
                    <mesh position={[-0.1, 0.03, 0.013]} material={m.shell}><boxGeometry args={[0.04, 0.25, 0.02]} /></mesh>
                    <mesh position={[0.06, -0.06, 0.01]} material={m.metal}><boxGeometry args={[0.09, 0.07, 0.014]} /></mesh>
                    {[0, 1, 2, 3].map((i) => (
                        <group key={i} position={[0.07 + i * 0.0125, 0.08, 0.011]}>
                            <mesh material={m.matte}><boxGeometry args={[0.008, 0.13, 0.012]} /></mesh>
                            <mesh position={[0, 0, 0.0065]} material={m.ring}><boxGeometry args={[0.0035, 0.11, 0.001]} /></mesh>
                        </group>
                    ))}
                    <instancedMesh ref={capsRef} args={[m.capGeo, m.metal, 14]} frustumCulled={false} />
                    {[[0.13, 0.17], [0.13, -0.1], [-0.1, -0.1]].map(([x, y]) => (
                        <mesh key={`${x}${y}`} position={[x, y, 0.005]} material={m.void}><boxGeometry args={[0.012, 0.006, 0.004]} /></mesh>
                    ))}
                    <group position={[-0.16, 0.06, 0.06]}>
                        <mesh material={m.shell}><boxGeometry args={[0.058, 0.098, 0.004]} /></mesh>
                        <mesh position={[0, 0, 0.0022]} material={m.lcd}><planeGeometry args={[0.052, 0.092]} /></mesh>
                    </group>
                    <mesh position={[-0.16, 0.06, 0.0235]} material={m.metal}><boxGeometry args={[0.004, 0.004, 0.074]} /></mesh>
                    <mesh geometry={geo.atx} material={m.braidMat} scale={[1, 1, 0.5]} />
                </group>
            </group>

            {/* cooling: top radiator, fans, pump, braided lines (click → aio) */}
            <group ref={reg("cooling")}>
                <group onClick={pick("aio")}>
                    <mesh position={[0, 0.185, 0.06]} material={m.shell}><boxGeometry args={[0.38, 0.027, 0.125]} /></mesh>
                    {[-1, 1].map((s) => (
                        <mesh key={s} position={[s * 0.19, 0.185, 0.06]} material={m.metal}><boxGeometry args={[0.012, 0.03, 0.125]} /></mesh>
                    ))}
                    {[-0.125, 0, 0.125].map((x) => (
                        <BladeFan key={x} m={m} position={[x, 0.1665, 0.06]} rotation={[Math.PI / 2, 0, 0]} animate={animate} />
                    ))}
                    {[0.015, 0.05].map((z) => (
                        <mesh key={z} position={[0.2, 0.185, z]} rotation={[0, 0, Math.PI / 2]} material={m.metal}><cylinderGeometry args={[0.0085, 0.0085, 0.012, 14]} /></mesh>
                    ))}
                    <mesh geometry={geo.tubeA} material={m.braidMat} />
                    <mesh geometry={geo.tubeB} material={m.braidMat} />
                    <group position={[0, 0.075, -0.118]}>
                        <mesh rotation={[Math.PI / 2, 0, 0]} material={m.shell}><cylinderGeometry args={[0.03, 0.03, 0.034, 40]} /></mesh>
                        <mesh position={[0, 0, 0.0172]} material={m.void}><circleGeometry args={[0.024, 40]} /></mesh>
                        <mesh position={[0, 0, 0.0178]} material={m.pump}><torusGeometry args={[0.021, 0.0018, 8, 48]} /></mesh>
                        {[-0.012, 0.012].map((x) => (
                            <mesh key={x} position={[x, 0.032, 0]} material={m.metal}><cylinderGeometry args={[0.007, 0.007, 0.012, 12]} /></mesh>
                        ))}
                    </group>
                </group>
            </group>

            {/* side fan wall (behind the side glass) */}
            <group ref={reg("side")}>
                <mesh position={[SIDE * 0.19, IY, 0.04]} material={m.matte}><boxGeometry args={[0.006, IHT, 0.13]} /></mesh>
                {[0.15, 0.025, -0.1].map((y, i) => (
                    <BladeFan key={y} m={m} position={[SIDE * 0.2, y, 0.04]} rotation={[0, SIDE * Math.PI / 2, 0]} speed={8 + i} animate={animate} />
                ))}
            </group>

            {/* GPU (click → gpu) */}
            <group ref={reg("gpu")}>
                <group position={[0, -0.105, 0.07]} onClick={pick("gpu")}>
                    <mesh material={m.shell}><boxGeometry args={[0.3, 0.1, 0.046]} /></mesh>
                    <mesh position={[0, 0, -0.025]} material={m.matte}><boxGeometry args={[0.3, 0.1, 0.004]} /></mesh>
                    <mesh position={[0, 0.0505, 0.004]} material={m.ring}><boxGeometry args={[0.26, 0.0016, 0.03]} /></mesh>
                    {[-0.095, 0, 0.095].map((x) => (
                        <BladeFan key={x} m={m} frame={false} scale={0.8} speed={11} position={[x, 0, 0.024]} animate={animate} />
                    ))}
                    <mesh position={[0.15, 0.052, -0.005]} material={m.void}><boxGeometry args={[0.02, 0.008, 0.016]} /></mesh>
                    <mesh geometry={geo.pcie} material={m.braidMat} />
                </group>
            </group>

            {/* glass */}
            <group ref={reg("glassF")}>
                <mesh position={[-0.003, IY, 0.17]} material={m.glass} renderOrder={2}><boxGeometry args={[0.474, IHT, 0.004]} /></mesh>
            </group>
            <group ref={reg("glassS")}>
                <mesh position={[SIDE * 0.238, IY, 0.004]} material={m.glass} renderOrder={2}><boxGeometry args={[0.004, IHT, 0.336]} /></mesh>
            </group>
        </group>
    );
}
const HEX_ROWS = [
    { y: 0.9, xs: [-0.3, -0.18, -0.06, 0.06, 0.18, 0.3] },
    { y: 0.795, xs: [-0.24, -0.12, 0, 0.12, 0.24] },
];
const HEX_COL = [[1.5, 1.5, 1.5], [1.2, 1.2, 1.2], [1.5, 1.5, 1.5], [0.8, 0.8, 0.8], [1.4, 1.4, 1.4], [0.35, 0.35, 0.35]];
function HexLights() {
    const geo = useMemo(() => new THREE.CylinderGeometry(0.067, 0.067, 0.008, 6), []);
    useEffect(() => () => geo.dispose(), [geo]);
    let k = 0;
    return (
        <>
            {HEX_ROWS.flatMap((row) => row.xs.map((x) => {
                const c = HEX_COL[k % HEX_COL.length];
                k += 1;
                return (
                    <mesh key={k} geometry={geo} position={[x + CEN.pos.x, row.y, -0.484]} rotation={[Math.PI / 2, 0, 0]}>
                        {glow(...c)}
                    </mesh>
                );
            }))}
        </>
    );
}

function LightBar() {
    return (
        <group position={[CEN.pos.x, 0.565, -0.27]}>
            <mesh>
                <boxGeometry args={[0.46, 0.012, 0.02]} />
                <meshStandardMaterial color="#1b1c22" metalness={0.8} roughness={0.4} />
            </mesh>
            <mesh position={[0, -0.0065, 0.002]}>
                <boxGeometry args={[0.44, 0.002, 0.014]} />
                {glow(1.4, 1.4, 1.4)}
            </mesh>
        </group>
    );
}

/* even halo behind each monitor, replaces the broken LED strip */
function BiasLight({ dot }) {
    return [CEN, FIG].map((m, i) => (
        <mesh key={i} position={[m.pos.x, m.pos.y, -0.493]}>
            <planeGeometry args={[m.w * 1.7, m.h * 2]} />
            <meshBasicMaterial map={dot} color="#cfd6ff" transparent opacity={0.14} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
    ));
}
/* fake light pool on the desk: replaces expensive extra lights */
function DeskGlow({ dot }) {
    return (
        <mesh position={[0, 0.0045, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.3, 0.7]} />
            <meshBasicMaterial map={dot} color="#cfd6ff" transparent opacity={0.18} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
    );
}
function Headphones({ position, pointerRef, reduced }) {
       const swing = useRef(null);

    const black = <meshStandardMaterial color="#17171b" metalness={0.5} roughness={0.38} />;
    const fabric = <meshStandardMaterial color="#111114" roughness={0.95} />;
    return (
        <group position={position}>
            {/* stand */}
            <mesh position={[0, 0.004, 0]}>
                <cylinderGeometry args={[0.055, 0.058, 0.008, 40]} />
                <meshStandardMaterial color="#16161a" metalness={0.8} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.006, 0.006, 0.3, 16]} />
                <meshStandardMaterial color="#16161a" metalness={0.8} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.3, 0]} scale={[1.5, 0.6, 1]}>
                <sphereGeometry args={[0.012, 20, 14]} />
                <meshStandardMaterial color="#16161a" metalness={0.8} roughness={0.35} />
            </mesh>

            {/* headphones hang from the stand head */}
            <group ref={swing} position={[0, 0.3, 0]}>
                <group position={[0, -0.093, 0]} rotation={[0, 0.9, 0]}>
                    <mesh>
                        <torusGeometry args={[0.085, 0.004, 10, 56, Math.PI]} />
                        <meshStandardMaterial color="#26262b" metalness={0.9} roughness={0.35} />
                    </mesh>
                    <mesh scale={[1, 1, 3.4]}>
                        <torusGeometry args={[0.088, 0.008, 10, 56, Math.PI]} />
                        {fabric}
                    </mesh>
                    {[-1, 1].map((s) => (
                        <group key={s}>
                            <mesh position={[s * 0.085, -0.024, 0]}>
                                <cylinderGeometry args={[0.0035, 0.0035, 0.048, 10]} />
                                <meshStandardMaterial color="#26262b" metalness={0.9} roughness={0.35} />
                            </mesh>
                            <group position={[s * 0.088, -0.07, 0]} rotation={[0, 0, s * 0.05]}>
                                <mesh scale={[0.42, 1, 0.82]}>
                                    <sphereGeometry args={[0.05, 40, 28]} />
                                    {black}
                                </mesh>
                                <group position={[-s * 0.016, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                                    <mesh scale={[0.82, 1.12, 1]}>
                                        <torusGeometry args={[0.036, 0.013, 16, 40]} />
                                        {fabric}
                                    </mesh>
                                </group>
                                {s === 1 && (
                                    <mesh position={[0.024, 0.03, -0.026]} rotation={[0, 0, Math.PI / 2]}>
                                        <cylinderGeometry args={[0.005, 0.005, 0.008, 16]} />
                                        <meshStandardMaterial color="#2a2a30" metalness={0.9} roughness={0.3} />
                                    </mesh>
                                )}
                            </group>
                        </group>
                    ))}
                </group>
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
function Rig({ full, focus, exploded, home, reduced, draggingRef }) {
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
        const goal = focus ? POSES[focus] : exploded ? POSES.exploded : home;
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
    }, [full, focus, exploded, home, reduced, camera]);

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
function Effects() {
    return (
        <EffectComposer multisampling={0} enableNormalPass={false}>
            <Bloom mipmapBlur intensity={0.35} luminanceThreshold={1} luminanceSmoothing={0.1} />
            <Vignette offset={0.3} darkness={0.55} />
            <ToneMapping />
            <SMAA />
        </EffectComposer>
    );
}

/* ─────────────────────────────────────────────
   Scene
───────────────────────────────────────────── */

export default function Scene({ mode, focus, exploded = false, glow = 0.85, inspect = false, onFocus, pointerRef, reduced, lowPower }) {
    const full = mode === "full";
    const size = useThree((s) => s.size);
    const compact = size.width / size.height < 0.85;
    const home = useMemo(() => homeFor(full, compact), [full, compact]);
    const root = useRef(null);
    const dragging = useRef(false);

    const ide = useMemo(() => createIDE(), []);
    const figma = useMemo(() => createFigma(), []);
        const phone = useMemo(() => createPhone(), []);
    const pad = useMemo(() => createMousepad(), []);
    const dot = useMemo(() => createSoftDot(), []);

    useEffect(() => () => {
        [ide.texture, figma, phone, pad, dot].forEach((t) => t.dispose());
    }, [ide, figma, phone, pad, dot]);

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
            <color attach="background" args={["#080912"]} />
            <fog attach="fog" args={["#080912", 2.6, 6]} />
            <Lights lowRes={!full || lowPower} fewLights={lowPower} />

            <group ref={root}>
                <Desk pad={pad} />
                <BiasLight dot={dot} />
                <HexLights />
                <LightBar />
                <Display spec={CEN} tex={ide.texture} interactive={full} onPick={onFocus} pick={pickCenter} />
                <Display spec={FIG} tex={figma} interactive={full} onPick={onFocus} pick={() => "figma"} />
                <Tower interactive={full} onPick={onFocus} animate={!reduced} exploded={exploded} />
                <MechKeyboard interactive={full} reduced={reduced} lowPower={lowPower} brightness={glow} inspect={inspect} dot={dot} />
                <Mouse position={[0.2, 0, 0.19]} />
                <Headphones position={[-0.92, 0, 0.08]} pointerRef={pointerRef} reduced={reduced} />
                <Mug position={[0.52, 0, 0.24]} dot={dot} animate={!reduced} />
                <Phone position={[-0.72, 0, 0.2]} tex={phone} />
                <DeskGlow dot={dot} />
                <ContactShadows position={[0, 0.0006, 0]} scale={2.4} far={0.6} blur={2.4} opacity={0.8} resolution={512} frames={1} color="#000000" />
                {full && <Hotspots focus={focus} onFocus={onFocus} />}
            </group>

            <Rig full={full} focus={focus} exploded={exploded} home={home} reduced={reduced} draggingRef={dragging} />
            {full && !lowPower && !compact && <Effects />}
        </>
    );
}