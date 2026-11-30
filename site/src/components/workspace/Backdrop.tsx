"use client";

/**
 * The workspace's room: a still colour mesh in the brand colours (nothing drifts, nothing to make you dizzy) under
 * the frosted glass, and a fine 8-pt grid that gives the bento layout its rhythm.
 */
export function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-bone">
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(60% 45% at 50% 0%, rgba(14,90,58,.07), transparent 70%), radial-gradient(40% 40% at 100% 100%, rgba(176,141,87,.10), transparent 70%)",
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
