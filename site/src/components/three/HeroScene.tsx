"use client";

import { ContactShadows, Environment, Float, Html, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { asset } from "@/lib";

import { markParts } from "./markGeometry";

export type ScrollRef = { current: number };

// ring = pharmacy green, blade = stamp red, X = turmeric (the "Counter" palette)
const PART_COLORS = ["#0e5a3a", "#e2402b", "#f1b21a", "#f1b21a"];

/**
 * Hero 3D: the Ordexa mark as a glossy desk toy standing on the paper, turning toward the pointer. WhatsApp orders
 * float around it as stickers; scrolling spins it once, pulls the orders into the O and an approved bill comes out.
 * Click the mark to spin it.
 */
export default function HeroScene({ scroll, active, lite, centered = false }: { scroll: ScrollRef; active: boolean; lite: boolean; centered?: boolean }) {
  const [dpr, setDpr] = useState(lite ? 1 : 1.7);
  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0.4, 7], fov: 34 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ touchAction: "pan-y" }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(lite ? 1 : 1.7)} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} />
      <Rig scroll={scroll} lite={lite} centered={centered} />
      <Environment resolution={64} frames={1}>
        <Lightformer intensity={2} position={[0, 5, 2]} scale={[10, 3, 1]} color="#ffffff" />
        <Lightformer intensity={1.2} position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} color="#fff3d6" />
        <Lightformer intensity={1} position={[5, 0, 1]} rotation-y={-Math.PI / 2} scale={[6, 2, 1]} color="#ffffff" />
      </Environment>
    </Canvas>
  );
}

function Rig({ scroll, lite, centered }: { scroll: ScrollRef; lite: boolean; centered: boolean }) {
  const group = useRef<THREE.Group>(null);
  const mark = useRef<THREE.Group>(null);
  const spin = useRef(0);
  const { viewport, pointer } = useThree();
  const parts = useMemo(() => markParts(0.42), []);
  const small = viewport.width < 5;
  const baseY = centered ? -0.25 : small ? -1.5 : -1.5;

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const s = scroll.current;
    const px = lite ? Math.sin(t * 0.4) * 0.35 : pointer.x;
    const py = lite ? Math.cos(t * 0.3) * 0.2 : pointer.y;
    const turn = THREE.MathUtils.smoothstep(s, 0.05, 0.5) * Math.PI * 2;
    if (group.current) {
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, px * 0.6 + turn, 4, dt);
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -py * 0.25, 4, dt);
      group.current.position.y = THREE.MathUtils.damp(group.current.position.y, baseY + s * (small ? 1.3 : 1.45), 4, dt);
    }
    if (mark.current) {
      spin.current = THREE.MathUtils.damp(spin.current, 0, 1.6, dt);
      mark.current.rotation.z += spin.current * dt;
      // a little hop when idle, like a toy on the counter
      mark.current.position.y = Math.abs(Math.sin(t * 1.6)) * 0.06;
      mark.current.scale.setScalar(centered ? 0.62 : small ? 0.38 : 0.55);
    }
  });

  return (
    <>
      <group ref={group}>
        <group
          ref={mark}
          onClick={() => (spin.current += 14)}
          onPointerOver={() => (document.body.dataset.cursor = "Spin me")}
          onPointerOut={() => delete document.body.dataset.cursor}
        >
          {parts.map((g, i) => (
            <mesh key={i} geometry={g}>
              <meshPhysicalMaterial color={PART_COLORS[i]} roughness={0.32} metalness={0} clearcoat={0.8} clearcoatRoughness={0.25} />
            </mesh>
          ))}
        </group>
        <Orbiters scroll={scroll} small={small} lite={lite} />
      </group>
      <BillOut scroll={scroll} small={small} />
      <ContactShadows position={[0, centered ? -1.45 : small ? -2.25 : -2.3, 0]} opacity={0.7} scale={9} blur={2.4} far={3} resolution={lite ? 256 : 512} color="#000000" />
    </>
  );
}

const ITEMS = [
  { kind: "text", angle: 0.3, r: 2.6, y: 0.9 },
  { kind: "voice", angle: 2.4, r: 2.8, y: -0.7 },
  { kind: "photo", angle: 4.3, r: 2.7, y: 0.2 },
  { kind: "urdu", angle: 5.4, r: 3.1, y: -1.2 },
] as const;

/** WhatsApp orders circling the mark as stickers; scroll draws them into the O. */
function Orbiters({ scroll, small, lite }: { scroll: ScrollRef; small: boolean; lite: boolean }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const items = lite ? ITEMS.slice(0, 3) : ITEMS;
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const pull = THREE.MathUtils.smoothstep(scroll.current, 0.05, 0.55);
    items.forEach((it, i) => {
      const g = refs.current[i];
      if (!g) return;
      const a = it.angle + t * 0.18;
      const r = it.r * (small ? 0.42 : 0.82) * (1 - pull);
      g.position.set(Math.cos(a) * r, (it.y * 0.25 - 0.05) * (1 - pull) + Math.sin(t * 0.8 + i) * 0.06, Math.sin(a) * r * 0.55 - 0.4);
      g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, Math.max(0.001, 1 - pull), 8, dt));
    });
  });
  return (
    <>
      {items.map((it, i) => (
        <group key={it.kind} ref={(el) => void (refs.current[i] = el)}>
          <Float speed={2} rotationIntensity={0.25} floatIntensity={0.3}>
            <Html center transform distanceFactor={small ? 2.3 : 3.6} zIndexRange={[4, 0]} style={{ pointerEvents: "none" }}>
              <Card kind={it.kind} />
            </Html>
          </Float>
        </group>
      ))}
    </>
  );
}

/** the approved bill that comes out of the O (outside the turning group, so it is never seen mirrored) */
function BillOut({ scroll, small }: { scroll: ScrollRef; small: boolean }) {
  const bill = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!bill.current) return;
    const out = THREE.MathUtils.smoothstep(scroll.current, 0.45, 0.8);
    bill.current.position.set((small ? 0.1 : 1.55) * out, (small ? -1.5 : -0.35) * out, 0.9 * out);
    bill.current.rotation.z = (1 - out) * 0.6 - 0.05;
    bill.current.scale.setScalar(Math.max(0.001, out));
  });
  return (
    <group ref={bill}>
      <Html center transform distanceFactor={small ? 2.6 : 3.8} zIndexRange={[4, 0]} style={{ pointerEvents: "none" }}>
        <div className="relative w-[230px] rounded-md border-2 border-ink bg-white p-3 font-mono text-[11px] text-ink shadow-[5px_5px_0_0_#161514]">
          <div className="flex justify-between font-sans text-[12px] font-bold">
            <span>Bill W-000001</span>
            <span>Shifa Pharmacy</span>
          </div>
          <div className="mt-2 space-y-0.5">
            <div className="flex justify-between"><span>Augmentin 625 ×10</span><span>7,800</span></div>
            <div className="flex justify-between"><span>Risek sachet ×5</span><span>1,500</span></div>
            <div className="flex justify-between"><span>Gaviscon ×3</span><span>600</span></div>
          </div>
          <div className="mt-1.5 flex justify-between border-t-2 border-dashed border-ink/40 pt-1 font-bold"><span>Total</span><span>Rs 9,900</span></div>
          <div className="absolute -right-3 -top-4 rotate-[-10deg] rounded border-[3px] border-rx bg-white/80 px-2 py-0.5 font-sans text-[11px] font-black uppercase tracking-wider text-rx">Approved</div>
        </div>
      </Html>
    </group>
  );
}

function Card({ kind }: { kind: string }) {
  const base = "rounded-2xl rounded-tl-sm border-2 border-ink bg-white px-3 py-2 text-[12px] text-ink shadow-[4px_4px_0_0_#161514]";
  if (kind === "text") return <div className={`${base} w-[210px] bg-wa-out`}>bhai 10 dabbe Augmentin 625 aur 5 patte Risek 20mg bhej do</div>;
  if (kind === "urdu") return <div className={`${base} urdu w-[200px] bg-wa-out text-right text-[13px]`}>دس ڈبے پیناڈول ایکسٹرا بھیج دیں</div>;
  if (kind === "voice")
    return (
      <div className={`${base} flex w-[190px] items-center gap-2 bg-wa-out`}>
        <span className="grid h-6 w-6 place-items-center rounded-full bg-wa-deep text-[10px] text-white">▶</span>
        <span className="flex h-5 flex-1 items-center gap-[2px]">
          {Array.from({ length: 18 }, (_, i) => (
            <span key={i} className="w-[2px] rounded bg-ink/60" style={{ height: `${25 + ((i * 37) % 70)}%` }} />
          ))}
        </span>
        <span className="font-mono text-[10px] text-ink/75">0:07</span>
      </div>
    );
  return (
    <div className={`${base} w-[120px] rotate-3 p-1.5`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("samples/photo-order-list.png")} alt="" className="h-16 w-full rounded-lg object-cover" />
    </div>
  );
}
