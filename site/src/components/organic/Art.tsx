/*
 * The hand-made illustration kit for the Ordexa home page: papier-collé shapes, leaves, starbursts, dotted curves and
 * three scenes of people at work (a chemist sending a voice note, order-desk staff at the board, the distributor's
 * team approving bills). Everything is plain SVG, so it stays crisp and light.
 *
 * Palette (Ordexa's emerald and brass, warmed with terracotta, sage and mustard; charcoal, never black):
 */
export const C = {
  cream: "#f3eadb",
  paper: "#fbf6ec",
  concrete: "#e6ddcf",
  charcoal: "#2b2a27",
  emerald: "#0e5a3a",
  emeraldSoft: "#3f7d5c",
  sage: "#8fa98a",
  sageDeep: "#5e7d5a",
  terracotta: "#c4623a",
  mustard: "#d9a23b",
  burnt: "#d97a3a",
  brass: "#b08d57",
  blush: "#ecc6a6",
} as const;

const SKIN = ["#c68b59", "#8d5a3b", "#e0ac80", "#6b4226"];

/** shared SVG filters: torn/cut paper edges and a soft paper shadow. Render once per page. */
export function ArtDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <defs>
        <filter id="torn" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="paperShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feDropShadow in="d" dx="3" dy="5" stdDeviation="3" floodColor="#2b2a27" floodOpacity="0.22" />
        </filter>
        <filter id="pencil">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="2" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" />
        </filter>
      </defs>
    </svg>
  );
}

/* ------------------------------------------------------------------ cut-paper shapes */

const BLOBS = [
  "M62 8C108 -6 170 18 186 66C202 114 168 172 112 184C56 196 6 160 2 106C-2 52 16 22 62 8Z",
  "M40 20C92 -8 168 6 190 58C212 110 176 150 128 176C80 202 22 186 8 134C-6 82 -12 48 40 20Z",
  "M96 4C148 4 196 40 190 98C184 156 140 194 84 190C28 186 -4 140 6 88C16 36 44 4 96 4Z",
];

export function Blob({ v = 0, color, className, style }: { v?: number; color: string; className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="-6 -6 210 210" className={className} style={style} aria-hidden>
      <path d={BLOBS[v % BLOBS.length]} fill={color} filter="url(#paperShadow)" />
    </svg>
  );
}

export function Leaf({ color = C.sage, vein = C.sageDeep, className, style }: { color?: string; vein?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 120 60" className={className} style={style} aria-hidden>
      <path d="M4 30C24 4 76 -2 116 30C76 62 24 56 4 30Z" fill={color} filter="url(#paperShadow)" />
      <path d="M8 30C40 28 80 28 112 30" stroke={vein} strokeWidth="2" fill="none" strokeLinecap="round" />
      {[26, 46, 66, 86].map((x) => (
        <g key={x}>
          <path d={`M${x} 30L${x + 14} 18`} stroke={vein} strokeWidth="1.4" strokeLinecap="round" />
          <path d={`M${x} 30L${x + 14} 42`} stroke={vein} strokeWidth="1.4" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

/** a sprig: a curved stem with leaves, like a cutting laid on the page */
export function Sprig({ color = C.sage, vein = C.sageDeep, className, style }: { color?: string; vein?: string; className?: string; style?: React.CSSProperties }) {
  const leaves = [
    [70, 40, -35], [96, 74, 30], [60, 108, -40], [92, 140, 25], [54, 176, -30], [86, 206, 20],
  ];
  return (
    <svg viewBox="0 0 170 260" className={className} style={style} aria-hidden>
      <path d="M80 250C70 200 90 150 76 100C66 64 78 30 86 8" stroke={vein} strokeWidth="4" fill="none" strokeLinecap="round" filter="url(#torn)" />
      {leaves.map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${i % 2 ? -0.62 : 0.62} 0.62)`}>
          <path d="M0 0C20 -26 66 -30 100 0C66 30 20 26 0 0Z" fill={color} filter="url(#paperShadow)" />
          <path d="M4 0C36 -2 70 -2 96 0" stroke={vein} strokeWidth="2.4" fill="none" />
        </g>
      ))}
    </svg>
  );
}

export function Starburst({ color = C.mustard, className, style, points = 12 }: { color?: string; className?: string; style?: React.CSSProperties; points?: number }) {
  const pts = Array.from({ length: points * 2 }, (_, i) => {
    const a = (i / (points * 2)) * Math.PI * 2;
    const r = i % 2 ? 22 : 48;
    return `${50 + Math.cos(a) * r},${50 + Math.sin(a) * r}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden>
      <polygon points={pts} fill={color} stroke={C.charcoal} strokeWidth="2" strokeLinejoin="round" filter="url(#torn)" />
    </svg>
  );
}

/** a hand-drawn spark (asterisk) for annotations */
export function Spark({ className, color = C.charcoal }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      {[0, 45, 90, 135].map((r) => (
        <path key={r} d="M20 4V36" stroke={color} strokeWidth="2.6" strokeLinecap="round" transform={`rotate(${r} 20 20)`} filter="url(#pencil)" />
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ people */

/** a chemist behind the counter, holding up the phone to record a voice note */
export function Chemist({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 300" className={className} role="img" aria-label="A chemist at the counter recording a WhatsApp voice note">
      {/* shelf behind */}
      <rect x="22" y="28" width="236" height="10" rx="3" fill={C.brass} filter="url(#torn)" />
      {[[34, C.terracotta], [62, C.cream], [88, C.mustard], [182, C.sage], [210, C.cream], [236, C.terracotta]].map(([x, c], i) => (
        <rect key={i} x={x as number} y={i % 2 ? 2 : 8} width="22" height={i % 2 ? 26 : 20} rx="3" fill={c as string} stroke={C.charcoal} strokeWidth="1.6" />
      ))}
      {/* person */}
      <path d="M86 230C84 168 104 140 140 140C176 140 196 168 194 230Z" fill={C.terracotta} filter="url(#paperShadow)" />
      <path d="M140 142V190" stroke={C.charcoal} strokeWidth="2" opacity=".35" />
      <rect x="130" y="118" width="20" height="26" rx="8" fill={SKIN[0]} />
      <circle cx="140" cy="100" r="30" fill={SKIN[0]} />
      {/* topi and beard */}
      <path d="M110 92C112 68 168 68 170 92C160 86 120 86 110 92Z" fill={C.paper} stroke={C.charcoal} strokeWidth="1.6" />
      <path d="M114 104C116 132 164 132 166 104C158 120 122 120 114 104Z" fill={C.charcoal} />
      <circle cx="129" cy="99" r="2.6" fill={C.charcoal} />
      <circle cx="151" cy="99" r="2.6" fill={C.charcoal} />
      {/* arm up with the phone */}
      <path d="M182 160C196 142 196 116 180 100" stroke={C.terracotta} strokeWidth="20" fill="none" strokeLinecap="round" />
      <circle cx="178" cy="96" r="10" fill={SKIN[0]} />
      <rect x="166" y="66" width="22" height="38" rx="5" fill={C.charcoal} transform="rotate(14 177 85)" />
      <rect x="170" y="71" width="14" height="24" rx="2" fill={C.emeraldSoft} transform="rotate(14 177 85)" />
      {/* sound */}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${200 + i * 12} ${72 - i * 4}C${210 + i * 14} ${84} ${210 + i * 14} ${100} ${200 + i * 12} ${112 + i * 4}`} stroke={C.mustard} strokeWidth="4" fill="none" strokeLinecap="round" filter="url(#pencil)" />
      ))}
      {/* counter */}
      <rect x="10" y="214" width="260" height="82" rx="10" fill={C.sage} filter="url(#paperShadow)" />
      <rect x="10" y="210" width="260" height="12" rx="5" fill={C.sageDeep} />
      <rect x="34" y="188" width="34" height="26" rx="4" fill={C.paper} stroke={C.charcoal} strokeWidth="1.6" />
      <path d="M51 194V208M44 201H58" stroke={C.terracotta} strokeWidth="3" strokeLinecap="round" />
      <rect x="216" y="182" width="30" height="32" rx="4" fill={C.mustard} stroke={C.charcoal} strokeWidth="1.6" />
    </svg>
  );
}

/** order-desk staff pointing at the board where the draft bill is pinned */
export function DeskStaff({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 300" className={className} role="img" aria-label="Order-desk staff pointing at a draft bill on the board">
      {/* board on an easel */}
      <path d="M150 130L132 292M236 130L254 292M193 130V292" stroke={C.brass} strokeWidth="6" strokeLinecap="round" />
      <rect x="122" y="22" width="144" height="116" rx="8" fill={C.paper} stroke={C.charcoal} strokeWidth="2.4" filter="url(#paperShadow)" />
      <text x="138" y="48" fontFamily="var(--font-caveat)" fontSize="18" fill={C.charcoal}>Bill W-000001</text>
      {[64, 82, 100].map((y, i) => (
        <g key={y}>
          <path d={`M138 ${y}H${208 - i * 12}`} stroke={C.charcoal} strokeWidth="2.4" strokeLinecap="round" opacity=".55" />
          <circle cx="246" cy={y} r="6" fill={i === 1 ? C.mustard : C.emeraldSoft} />
        </g>
      ))}
      <path d="M138 120H250" stroke={C.terracotta} strokeWidth="3" strokeLinecap="round" />
      {/* person */}
      <path d="M30 296L54 168C58 148 74 138 92 138C110 138 126 148 130 168L150 296Z" fill={C.sageDeep} filter="url(#paperShadow)" />
      <rect x="82" y="116" width="20" height="26" rx="8" fill={SKIN[1]} />
      <circle cx="92" cy="98" r="27" fill={SKIN[1]} />
      {/* dupatta over the head and across the shoulder */}
      <path d="M62 102C58 64 126 60 122 102C118 86 66 86 62 102Z" fill={C.mustard} />
      <path d="M62 100C56 130 60 150 76 168L124 230L130 206L90 150C80 134 78 118 82 104Z" fill={C.mustard} filter="url(#paperShadow)" />
      <circle cx="84" cy="100" r="2.4" fill={C.charcoal} />
      <circle cx="102" cy="100" r="2.4" fill={C.charcoal} />
      <path d="M86 112C90 116 96 116 100 112" stroke={C.charcoal} strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* arm pointing at the board */}
      <path d="M118 160C136 146 150 126 160 106" stroke={SKIN[1]} strokeWidth="13" fill="none" strokeLinecap="round" />
      <circle cx="162" cy="102" r="7.5" fill={SKIN[1]} />
    </svg>
  );
}

/** the distributor's team around the table, approving bills on the laptop */
export function TeamTable({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 440 280" className={className} role="img" aria-label="The distributor's team around a table approving bills on a laptop">
      {/* people */}
      {[
        { x: 96, body: C.terracotta, skin: SKIN[2], hair: "bun" },
        { x: 220, body: C.emeraldSoft, skin: SKIN[3], hair: "short" },
        { x: 344, body: C.mustard, skin: SKIN[0], hair: "cap" },
      ].map((p, i) => (
        <g key={i}>
          <path d={`M${p.x - 52} 214C${p.x - 52} 156 ${p.x - 30} 132 ${p.x} 132C${p.x + 30} 132 ${p.x + 52} 156 ${p.x + 52} 214Z`} fill={p.body} filter="url(#paperShadow)" />
          <rect x={p.x - 9} y="110" width="18" height="24" rx="7" fill={p.skin} />
          <circle cx={p.x} cy="92" r="25" fill={p.skin} />
          {p.hair === "bun" && (
            <>
              <path d={`M${p.x - 26} 90C${p.x - 26} 60 ${p.x + 26} 60 ${p.x + 26} 90C${p.x + 16} 76 ${p.x - 16} 76 ${p.x - 26} 90Z`} fill={C.charcoal} />
              <circle cx={p.x + 18} cy="70" r="10" fill={C.charcoal} />
            </>
          )}
          {p.hair === "short" && <path d={`M${p.x - 25} 86C${p.x - 22} 62 ${p.x + 22} 62 ${p.x + 25} 86C${p.x + 10} 76 ${p.x - 10} 76 ${p.x - 25} 86Z`} fill={C.charcoal} />}
          {p.hair === "cap" && <path d={`M${p.x - 24} 82C${p.x - 20} 62 ${p.x + 20} 62 ${p.x + 24} 82Z`} fill={C.paper} stroke={C.charcoal} strokeWidth="1.6" />}
          <circle cx={p.x - 8} cy="92" r="2.3" fill={C.charcoal} />
          <circle cx={p.x + 8} cy="92" r="2.3" fill={C.charcoal} />
          <path d={`M${p.x - 6} 103C${p.x - 2} 107 ${p.x + 2} 107 ${p.x + 6} 103`} stroke={C.charcoal} strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      ))}
      {/* a raised hand: "approve!" */}
      <path d="M384 176C398 150 402 120 396 96" stroke={C.mustard} strokeWidth="16" fill="none" strokeLinecap="round" />
      <circle cx="395" cy="90" r="9" fill={SKIN[0]} />
      {/* table */}
      <ellipse cx="220" cy="214" rx="206" ry="30" fill={C.brass} filter="url(#paperShadow)" />
      <path d="M14 214V250C14 262 426 262 426 250V214" fill="#9c7b48" />
      {/* laptop with the bill */}
      <path d="M170 210L182 168H262L272 210Z" fill={C.charcoal} />
      <rect x="186" y="172" width="72" height="34" rx="3" fill={C.paper} />
      <path d="M194 182H236M194 191H228M194 199H246" stroke={C.charcoal} strokeWidth="2" strokeLinecap="round" opacity=".5" />
      <circle cx="248" cy="182" r="5" fill={C.emeraldSoft} />
      {/* papers and a cup */}
      <rect x="70" y="196" width="46" height="30" rx="3" fill={C.paper} stroke={C.charcoal} strokeWidth="1.4" transform="rotate(-8 93 211)" />
      <rect x="316" y="194" width="40" height="28" rx="3" fill={C.cream} stroke={C.charcoal} strokeWidth="1.4" transform="rotate(10 336 208)" />
      <path d="M128 192H146V210C146 216 128 216 128 210Z" fill={C.terracotta} stroke={C.charcoal} strokeWidth="1.4" />
    </svg>
  );
}

/** a phone turning WhatsApp messages into a paper bill (step 2) */
export function PhoneToBill({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 300" className={className} role="img" aria-label="WhatsApp messages on a phone becoming a draft bill">
      <rect x="30" y="26" width="120" height="236" rx="18" fill={C.charcoal} filter="url(#paperShadow)" />
      <rect x="40" y="44" width="100" height="200" rx="8" fill="#efeae2" />
      <rect x="56" y="58" width="76" height="30" rx="8" fill="#d9fdd3" stroke={C.charcoal} strokeWidth="1.2" />
      <path d="M64 69H120M64 78H104" stroke={C.charcoal} strokeWidth="2" strokeLinecap="round" opacity=".55" />
      <rect x="56" y="98" width="76" height="24" rx="8" fill="#d9fdd3" stroke={C.charcoal} strokeWidth="1.2" />
      <circle cx="68" cy="110" r="6" fill={C.emerald} />
      {[78, 84, 90, 96, 102, 108, 114, 120].map((x, i) => (
        <path key={x} d={`M${x} ${110 - (i % 3) * 3 - 2}V${110 + (i % 3) * 3 + 2}`} stroke={C.charcoal} strokeWidth="2" strokeLinecap="round" />
      ))}
      <rect x="48" y="132" width="64" height="44" rx="8" fill="#ffffff" stroke={C.charcoal} strokeWidth="1.2" />
      <rect x="54" y="138" width="52" height="32" rx="3" fill={C.blush} />
      {/* the dotted path from phone to bill */}
      <path d="M142 150C176 150 176 112 206 104" stroke={C.charcoal} strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round" fill="none" />
      <rect x="164" y="68" width="104" height="150" rx="6" fill={C.paper} stroke={C.charcoal} strokeWidth="2" filter="url(#paperShadow)" transform="rotate(6 216 143)" />
      <g transform="rotate(6 216 143)">
        <text x="176" y="92" fontFamily="var(--font-caveat)" fontSize="17" fill={C.charcoal}>Draft bill</text>
        {[110, 128, 146].map((y, i) => (
          <g key={y}>
            <path d={`M176 ${y}H${226 - i * 8}`} stroke={C.charcoal} strokeWidth="2.4" strokeLinecap="round" opacity=".5" />
            <circle cx="252" cy={y} r="5" fill={i === 1 ? C.mustard : C.emeraldSoft} />
          </g>
        ))}
        <text x="176" y="176" fontFamily="var(--font-caveat)" fontSize="15" fill={C.terracotta}>which Risek? 1 or 2</text>
        <path d="M176 196H256" stroke={C.charcoal} strokeWidth="2" strokeDasharray="4 4" />
      </g>
    </svg>
  );
}
