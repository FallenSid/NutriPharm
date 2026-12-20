/** Decorative botanical illustration: a leafy sprig with a capsule. Pure SVG, no assets. */
export function BotanicalIllustration({ className = "" }: { className?: string }) {
  const leaves: { x: number; y: number; r: number; s: number; tone: "a" | "b" | "c" }[] = [
    { x: 150, y: 372, r: -20, s: 1.15, tone: "a" },
    { x: 168, y: 330, r: 150, s: 1.05, tone: "b" },
    { x: 196, y: 286, r: -30, s: 1.0, tone: "c" },
    { x: 214, y: 244, r: 160, s: 0.95, tone: "a" },
    { x: 246, y: 204, r: -40, s: 0.9, tone: "b" },
    { x: 266, y: 166, r: 170, s: 0.8, tone: "c" },
    { x: 300, y: 134, r: -55, s: 0.75, tone: "a" },
    { x: 322, y: 104, r: -85, s: 0.6, tone: "b" },
  ];
  const fills = { a: "#8FAF98", b: "#C6D8C1", c: "#234B3A" } as const;

  return (
    <svg viewBox="0 0 480 480" className={className} role="img" aria-label="Illustration of a leafy sprig with a medicine capsule">
      <defs>
        <path id="np-leaf" d="M0 0 C 26 -34 78 -34 108 0 C 78 34 26 34 0 0 Z" />
      </defs>

      <circle cx="250" cy="250" r="214" fill="#C6D8C1" opacity="0.35" />
      <circle cx="250" cy="250" r="160" fill="none" stroke="#8FAF98" strokeWidth="1" strokeDasharray="2 7" opacity="0.8" />

      {/* stem */}
      <path d="M140 420 C 170 320, 230 260, 250 200 S 310 120, 330 92" fill="none" stroke="#234B3A" strokeWidth="3" strokeLinecap="round" />

      {leaves.map((l, i) => (
        <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.r}) scale(${l.s})`}>
          <use href="#np-leaf" fill={fills[l.tone]} opacity={l.tone === "c" ? 0.92 : 1} />
          <path d="M6 0 L100 0" stroke="#F7F8F4" strokeWidth="1.5" opacity="0.55" strokeLinecap="round" />
        </g>
      ))}

      {/* capsule */}
      <g transform="translate(318 330) rotate(-35)">
        <rect x="-62" y="-24" width="124" height="48" rx="24" fill="#FFFFFF" stroke="#234B3A" strokeWidth="2" />
        <path d="M0 -24 H38 A24 24 0 0 1 38 24 H0 Z" transform="translate(24 0)" fill="#234B3A" />
        <rect x="-62" y="-24" width="124" height="48" rx="24" fill="none" stroke="#234B3A" strokeWidth="2" />
        <path d="M-44 -10 H-20" stroke="#8FAF98" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* small seeds */}
      <circle cx="96" cy="166" r="5" fill="#8FAF98" />
      <circle cx="82" cy="204" r="3" fill="#C6D8C1" />
      <circle cx="404" cy="236" r="4" fill="#8FAF98" />
      <circle cx="420" cy="276" r="2.500" fill="#234B3A" opacity="0.6" />
    </svg>
  );
}
