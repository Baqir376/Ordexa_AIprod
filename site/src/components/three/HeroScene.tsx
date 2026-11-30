"use client";

import { Environment, Float, Html, Lightformer, MeshTransmissionMaterial, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { asset } from "@/lib";

import { markGeometry } from "./markGeometry";

export type ScrollRef = { current: number };

/**
 * Hero 3D: the Ordexa mark in glass, turning toward the pointer, lit by a light that follows it. WhatsApp orders
 * (a text, a voice note, a photo) orbit the mark; scrolling pulls them into the O and a finished bill comes out.
 * Click the mark to spin it.
 */
export default function HeroScene({ scroll, active, lite }: { scroll: ScrollRef; active: boolean; lite: boolean }) {
  const [dpr, setDpr] = useState(lite ? 1 : 1.6);
  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 7], fov: 34 }}
      gl={{ antialias: !lite, alpha: true, powerPreference: "high-performance" }}
      style={{ touchAction: "pan-y" }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(lite ? 1 : 1.6)} />
      <ambientLight intensity={0.35} />
      <Rig scroll={scroll} lite={lite} />
      <Environment resolution={lite ? 64 : 256} frames={1}>
        <Lightformer intensity={2.2} position={[0, 4, -6]} scale={[12, 2, 1]} color="#f5f1e8" />
        <Lightformer intensity={3} position={[-5, 0, -2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} color="#25d366" />
        <Lightformer intensity={3} position={[5, -1, -2]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} color="#ffb800" />
        <Lightformer intensity={1.5} position={[0, -4, 2]} rotation-x={-Math.PI / 2} scale={[10, 10, 1]} color="#6c6cff" />
      </Environment>
    </Canvas>
  );
}

function Rig({ scroll, lite }: { scroll: ScrollRef; lite: boolean }) {
  const group = useRef<THREE.Group>(null);
  const mark = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.PointLight>(null);
  const spin = useRef(0);
  const { viewport, pointer } = useThree();
  const geometry = useMemo(() => markGeometry(), []);
  const small = viewport.width < 5;

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const s = scroll.current;
    const px = lite ? Math.sin(t * 0.4) * 0.35 : pointer.x;
    const py = lite ? Math.cos(t * 0.3) * 0.2 : pointer.y;
    if (group.current) {
      // turn toward the pointer, softly (critically damped feel)
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, px * 0.55 + THREE.MathUtils.smoothstep(s, 0.05, 0.5) * Math.PI * 2, 4, dt);
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -py * 0.35, 4, dt);
      group.current.position.y = THREE.MathUtils.damp(group.current.position.y, (small ? -1.55 : -1.55) + s * (small ? 1.4 : 1.55), 4, dt);
    }
    if (mark.current) {
      spin.current = THREE.MathUtils.damp(spin.current, 0, 1.6, dt);
      mark.current.rotation.z += spin.current * dt;
      const k = 1 + Math.sin(t * 1.3) * 0.012;
      mark.current.scale.setScalar(k * (small ? 0.36 : 0.62));
    }
    if (light.current) {
      light.current.position.set((pointer.x * viewport.width) / 2, (pointer.y * viewport.height) / 2, 2.5);
    }
  });

  return (
    <>
      <pointLight ref={light} intensity={18} distance={9} color="#ffb800" />
      <group ref={group}>
        <mesh
          ref={mark}
          geometry={geometry}
          onClick={() => (spin.current += 14)}
          onPointerOver={() => (document.body.dataset.cursor = "Spin me")}
          onPointerOut={() => delete document.body.dataset.cursor}
        >
          {lite ? (
            <meshPhysicalMaterial color="#f5f1e8" roughness={0.18} metalness={0.15} clearcoat={1} clearcoatRoughness={0.1} />
          ) : (
            <MeshTransmissionMaterial
              samples={6}
              resolution={512}
              thickness={0.35}
              roughness={0.06}
              chromaticAberration={0.35}
              anisotropicBlur={0.2}
              distortion={0.25}
              distortionScale={0.4}
              temporalDistortion={0.08}
              ior={1.4}
              color="#fffaf0"
              backside
              backsideThickness={0.2}
            />
          )}
        </mesh>
        <Glow />
        <Orbiters scroll={scroll} small={small} lite={lite} />
      </group>
      <BillOut scroll={scroll} small={small} />
    </>
  );
}

const ITEMS = [
  { kind: "text", angle: 0.3, r: 2.6, y: 0.9 },
  { kind: "voice", angle: 2.4, r: 2.8, y: -0.7 },
  { kind: "photo", angle: 4.3, r: 2.7, y: 0.2 },
  { kind: "urdu", angle: 5.4, r: 3.1, y: -1.2 },
] as const;

/** WhatsApp orders circling the mark; scroll draws them into the O and the bill comes out. */
function Orbiters({ scroll, small, lite }: { scroll: ScrollRef; small: boolean; lite: boolean }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const items = lite ? ITEMS.slice(0, 3) : ITEMS;
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const s = scroll.current;
    const pull = THREE.MathUtils.smoothstep(s, 0.05, 0.55); // 0 = orbiting, 1 = inside the O
    items.forEach((it, i) => {
      const g = refs.current[i];
      if (!g) return;
      const a = it.angle + t * 0.18;
      const r = it.r * (small ? 0.42 : 0.82) * (1 - pull);
      g.position.set(Math.cos(a) * r, it.y * 0.3 * (1 - pull) - 0.15 * (1 - pull) + Math.sin(t * 0.8 + i) * 0.06, Math.sin(a) * r * 0.55 - 0.6);
      const sc = Math.max(0.001, 1 - pull);
      g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, sc, 8, dt));
    });
  });
  return (
    <>
      {items.map((it, i) => (
        <group key={it.kind} ref={(el) => void (refs.current[i] = el)}>
          <Float speed={2} rotationIntensity={0.2} floatIntensity={0.3}>
            <Html center transform distanceFactor={small ? 2.3 : 3.6} zIndexRange={[4, 0]} style={{ pointerEvents: "none" }}>
              <Card kind={it.kind} />
            </Html>
          </Float>
        </group>
      ))}
    </>
  );
}

/** the approved bill that comes out of the O (kept out of the turning group so it is never seen mirrored) */
function BillOut({ scroll, small }: { scroll: ScrollRef; small: boolean }) {
  const bill = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!bill.current) return;
    const out = THREE.MathUtils.smoothstep(scroll.current, 0.45, 0.8);
    bill.current.position.set((small ? 0.1 : 1.55) * out, (small ? -1.5 : -0.35) * out, 0.9 * out);
    bill.current.scale.setScalar(Math.max(0.001, out));
  });
  return (
    <>
      <group ref={bill}>
        <Html center transform distanceFactor={small ? 2.6 : 3.8} zIndexRange={[4, 0]} style={{ pointerEvents: "none" }}>
          <div className="w-[230px] rounded-xl bg-paper p-3 font-mono text-[11px] text-ink shadow-2xl">
            <div className="flex justify-between font-sans text-[12px] font-semibold">
              <span>Bill W-000001</span>
              <span className="rounded bg-teal px-1.5 text-[10px] text-white">Approved</span>
            </div>
            <div className="mt-2 space-y-0.5">
              <div className="flex justify-between"><span>Augmentin 625 ×10</span><span>7,800</span></div>
              <div className="flex justify-between"><span>Risek sachet ×5</span><span>1,500</span></div>
              <div className="flex justify-between"><span>Gaviscon ×3</span><span>600</span></div>
            </div>
            <div className="mt-1.5 flex justify-between border-t border-dashed border-ink/30 pt-1 font-semibold"><span>Total</span><span>Rs 9,900</span></div>
          </div>
        </Html>
      </group>
    </>
  );
}

function Card({ kind }: { kind: string }) {
  const base = "rounded-2xl rounded-tl-sm border border-white/10 bg-[#1f2c33]/90 px-3 py-2 text-[12px] text-paper shadow-2xl backdrop-blur";
  if (kind === "text") return <div className={`${base} w-[210px]`}>bhai 10 dabbe Augmentin 625 aur 5 patte Risek 20mg bhej do</div>;
  if (kind === "urdu")
    return (
      <div className={`${base} urdu w-[200px] text-right text-[13px]`}>
        دس ڈبے پیناڈول ایکسٹرا بھیج دیں
      </div>
    );
  if (kind === "voice")
    return (
      <div className={`${base} flex w-[190px] items-center gap-2`}>
        <span className="grid h-6 w-6 place-items-center rounded-full bg-green text-[10px] text-ink">▶</span>
        <span className="flex h-5 flex-1 items-center gap-[2px]">
          {Array.from({ length: 18 }, (_, i) => (
            <span key={i} className="w-[2px] rounded bg-paper/60" style={{ height: `${25 + ((i * 37) % 70)}%` }} />
          ))}
        </span>
        <span className="font-mono text-[10px] text-paper/50">0:07</span>
      </div>
    );
  return (
    <div className={`${base} w-[120px] p-1.5`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("samples/photo-order-list.png")} alt="" className="h-16 w-full rounded-lg object-cover" />
    </div>
  );
}

/** soft coloured lights behind the glass: they glow through it and give the refraction something to bend */
function Glow() {
  const refs = useRef<(THREE.Sprite | null)[]>([]);
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.35, "rgba(255,255,255,.45)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  const spots = [
    { c: "#ffb800", p: [-0.9, 0.3, -1.8], s: 2.6 },
    { c: "#25d366", p: [0.9, -0.2, -2.0], s: 2.4 },
    { c: "#6c6cff", p: [0.0, 0.5, -2.6], s: 3.4 },
  ] as const;
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    refs.current.forEach((m, i) => {
      if (!m) return;
      m.position.x = spots[i].p[0] + Math.sin(t * 0.5 + i * 2) * 0.4;
      m.position.y = spots[i].p[1] + Math.cos(t * 0.4 + i) * 0.25;
    });
  });
  return (
    <>
      {spots.map((g, i) => (
        <sprite key={g.c} ref={(m) => void (refs.current[i] = m)} position={g.p as unknown as [number, number, number]} scale={[g.s, g.s, 1]}>
          <spriteMaterial map={tex} color={g.c} transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </sprite>
      ))}
    </>
  );
}
