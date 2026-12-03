const W = 1000, H = 618;
const NX = 618, NY = 309;
const P = 2.4;

const IN = Array.from({ length: 21 }, (_, i) => {
  const y = 21 + i * ((H - 42) / 20);
  const c1 = 180 + ((i * 0.618) % 1) * 160;
  return { d: `M -10 ${y} C ${c1} ${y}, ${NX - 220} ${NY + (y - NY) * 0.18}, ${NX} ${NY}`, begin: ((i * 0.618) % 1) * P, i };
});

const OUT = Array.from({ length: 13 }, (_, j) => {
  const y = 34 + j * ((H - 68) / 12);
  return { d: `M ${NX} ${NY} C ${NX + 120} ${NY}, ${W - 230} ${y}, ${W - 34} ${y}`, y, begin: ((j * 0.382) % 1) * P, j };
});

const flight = 1.05;

export function CurrentArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`h-auto w-full text-blue ${className}`} aria-hidden="true">
      {IN.map((p) => (
        <path key={`i${p.i}`} d={p.d} fill="none" stroke="currentColor" strokeOpacity={0.14 + (p.i % 3) * 0.08} vectorEffect="non-scaling-stroke" />
      ))}
      {OUT.map((p) => (
        <path key={`o${p.j}`} d={p.d} fill="none" stroke="currentColor" strokeOpacity={0.22} vectorEffect="non-scaling-stroke" />
      ))}

      {IN.map((p) => (
        <circle key={`ci${p.i}`} r={4.5} fill="#fff" stroke="currentColor" strokeWidth={1.5} opacity={0}>
          <animateMotion dur={`${P}s`} begin={`${p.begin}s`} repeatCount="indefinite" path={p.d} keyPoints="0;1;1" keyTimes={`0;${(flight / P).toFixed(3)};1`} calcMode="spline" keySplines="0.55 0 0.9 0.4;0 0 1 1" />
          <animate attributeName="opacity" dur={`${P}s`} begin={`${p.begin}s`} repeatCount="indefinite" values="1;1;0;0" keyTimes={`0;${((flight - 0.02) / P).toFixed(3)};${(flight / P).toFixed(3)};1`} />
        </circle>
      ))}

      {OUT.map((p) => {
        const start = (p.begin + flight) % P;
        const land = ((start + flight) % P) / P;
        const l0 = Math.max(0, land - 0.001), l1 = Math.min(1, land + 0.12);
        return (
          <g key={`ro${p.j}`}>
            <rect x={W - 34 - 7} y={p.y - 7} width={14} height={14} rx={3} fill="none" stroke="currentColor" strokeOpacity={0.5} />
            <rect x={W - 34 - 7} y={p.y - 7} width={14} height={14} rx={3} fill="currentColor" opacity={0}>
              <animate attributeName="opacity" dur={`${P}s`} begin="0s" repeatCount="indefinite" values={land < 0.88 ? "0;0;1;0;0" : "0;1;0"} keyTimes={land < 0.88 ? `0;${l0.toFixed(3)};${land.toFixed(3)};${l1.toFixed(3)};1` : `0;${land.toFixed(3)};1`} />
            </rect>
            <rect width={9} height={9} x={-4.5} y={-4.5} rx={2} fill="currentColor" opacity={0}>
              <animateMotion dur={`${P}s`} begin={`${start}s`} repeatCount="indefinite" path={p.d} keyPoints="0;1;1" keyTimes={`0;${(flight / P).toFixed(3)};1`} calcMode="spline" keySplines="0.1 0.6 0.45 1;0 0 1 1" />
              <animate attributeName="opacity" dur={`${P}s`} begin={`${start}s`} repeatCount="indefinite" values="1;1;0;0" keyTimes={`0;${((flight - 0.02) / P).toFixed(3)};${(flight / P).toFixed(3)};1`} />
            </rect>
          </g>
        );
      })}

      <g transform={`translate(${NX} ${NY})`}>
        <circle r={34} fill="none" stroke="currentColor" strokeOpacity={0.5}>
          <animate attributeName="r" values="21;68" dur="0.6s" repeatCount="indefinite" />
          <animate attributeName="stroke-opacity" values="0.5;0" dur="0.6s" repeatCount="indefinite" />
        </circle>
        <circle r={34} fill="none" stroke="currentColor" strokeDasharray="4 6">
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="6s" repeatCount="indefinite" />
        </circle>
        <circle r={47} fill="none" stroke="currentColor" strokeOpacity={0.4} strokeDasharray="1 8">
          <animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="9s" repeatCount="indefinite" />
        </circle>
        <circle r={21} fill="currentColor">
          <animate attributeName="r" values="21;24;21" dur="0.6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.3;1" keySplines="0.2 0 0.2 1;0.4 0 0.2 1" />
        </circle>
      </g>
    </svg>
  );
}

const LANES = 5;
const LP = 2.6;

export function PipelineArt({ className = "" }: { className?: string }) {
  const w = 1000, h = 382, cx = 500;
  const lanes = Array.from({ length: LANES }, (_, i) => {
    const y = 76 + i * 58;
    return { y, d: `M 120 ${y} C 300 ${y}, 380 191, ${cx} 191 S 700 ${y}, 880 ${y}`, begin: (i / LANES) * LP, i };
  });
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={`h-auto w-full text-blue ${className}`} aria-hidden="true">
      {lanes.map((l) => (
        <path key={l.i} d={l.d} fill="none" stroke="currentColor" strokeOpacity={0.2} vectorEffect="non-scaling-stroke" />
      ))}
      {lanes.map((l) => (
        <g key={`c${l.i}`}>
          <circle cx={120} cy={l.y} r={13} fill="#fff" stroke="currentColor" strokeWidth={1.5} />
          <text x={120} y={l.y + 4} textAnchor="middle" fontSize="11" fill="currentColor" fontFamily="IBM Plex Mono">₮</text>
          <rect x={867} y={l.y - 13} width={26} height={26} rx={4} fill="none" stroke="currentColor" strokeWidth={1.5} />
          <rect x={867} y={l.y - 13} width={26} height={26} rx={4} fill="currentColor" opacity={0}>
            <animate attributeName="opacity" dur={`${LP}s`} begin={`${l.begin}s`} repeatCount="indefinite" values="0;0;1;0.15" keyTimes="0;0.84;0.86;1" />
          </rect>
          <rect x={-8} y={-8} width={16} height={16} fill="#fff" stroke="currentColor" strokeWidth={1.5}>
            <animateMotion dur={`${LP}s`} begin={`${l.begin}s`} repeatCount="indefinite" path={l.d} keyPoints="0;0.5;0.5;1;1" keyTimes="0;0.38;0.48;0.85;1" calcMode="spline" keySplines="0.5 0 0.5 1;0 0 1 1;0.5 0 0.5 1;0 0 1 1" />
            <animate attributeName="rx" dur={`${LP}s`} begin={`${l.begin}s`} repeatCount="indefinite" values="8;8;2;2" keyTimes="0;0.4;0.46;1" />
            <animate attributeName="fill" dur={`${LP}s`} begin={`${l.begin}s`} repeatCount="indefinite" values="#ffffff;#ffffff;#14b8a6;#14b8a6" keyTimes="0;0.42;0.46;1" />
            <animate attributeName="opacity" dur={`${LP}s`} begin={`${l.begin}s`} repeatCount="indefinite" values="1;1;0;0" keyTimes="0;0.84;0.86;1" />
          </rect>
        </g>
      ))}
      <g transform={`translate(${cx} 191)`}>
        <circle r={55} fill="none" stroke="currentColor" strokeOpacity={0.5}>
          <animate attributeName="r" values="34;89" dur={`${LP / LANES}s`} repeatCount="indefinite" />
          <animate attributeName="stroke-opacity" values="0.5;0" dur={`${LP / LANES}s`} repeatCount="indefinite" />
        </circle>
        <circle r={44} fill="#fff" stroke="currentColor" strokeWidth={1.5} strokeDasharray="6 5">
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="5s" repeatCount="indefinite" />
        </circle>
        <circle r={30} fill="currentColor" />
        <path d="M -10 -5 h 20 l -5 -5 M 10 5 h -20 l 5 5" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
