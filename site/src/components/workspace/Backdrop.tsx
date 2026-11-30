"use client";

/**
 * The workspace's room: a still colour mesh in the brand colours (nothing drifts, nothing to make you dizzy) under
 * the frosted glass, and a fine 8-pt grid that gives the bento layout its rhythm.
 */
export function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#f6f2ea]">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(55% 45% at 0% 0%, rgba(205,230,211,.95), transparent 70%), radial-gradient(50% 45% at 100% 10%, rgba(169,203,234,.85), transparent 70%), radial-gradient(45% 40% at 70% 100%, rgba(241,178,26,.28), transparent 70%), radial-gradient(35% 35% at 10% 95%, rgba(226,64,43,.10), transparent 70%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: "linear-gradient(rgba(22,21,20,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(22,21,20,.07) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          maskImage: "linear-gradient(180deg, #000 30%, transparent 95%)",
        }}
      />
    </div>
  );
}
