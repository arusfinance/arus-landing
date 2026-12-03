const line = { fill: "none", stroke: "currentColor", strokeWidth: 1, vectorEffect: "non-scaling-stroke" as const };

function Mover({ path, dur, begin = "0s", r = 3 }: { path: string; dur: string; begin?: string; r?: number }) {
  return (
    <circle r={r} fill="currentColor">
      <animateMotion dur={dur} begin={begin} repeatCount="indefinite" path={path} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.4 0 0.2 1" />
    </circle>
  );
}

export function RemitFlow() {
  const p = "M 40 92 C 70 20, 130 20, 160 92";
  return (
    <svg viewBox="0 0 200 124" className="h-full w-full">
      <path d={p} {...line} strokeOpacity={0.35} strokeDasharray="2 4" />
      <circle cx="40" cy="92" r="6" {...line} />
      <circle cx="160" cy="92" r="6" fill="currentColor" />
      <Mover path={p} dur="1.6s" />
    </svg>
  );
}

export function B2BFlow() {
  const a = "M 46 62 C 80 30, 120 30, 154 62";
  const b = "M 154 62 C 120 94, 80 94, 46 62";
  return (
    <svg viewBox="0 0 200 124" className="h-full w-full">
      <path d={a} {...line} strokeOpacity={0.35} />
      <path d={b} {...line} strokeOpacity={0.35} />
      <rect x="28" y="44" width="36" height="36" {...line} />
      <rect x="136" y="44" width="36" height="36" {...line} />
      <Mover path={a} dur="1.3s" />
      <Mover path={b} dur="1.3s" begin="0.65s" />
    </svg>
  );
}

export function BulkFlow() {
  const ys = [14, 27, 40, 54, 70, 84, 97, 110];
  return (
    <svg viewBox="0 0 200 124" className="h-full w-full">
      {ys.map((y, i) => {
        const p = `M 36 62 C 96 62, 100 ${y}, 170 ${y}`;
        return (
          <g key={y}>
            <path d={p} {...line} strokeOpacity={0.3} />
            <circle cx="170" cy={y} r="2.5" fill="currentColor" fillOpacity={0.6} />
            <Mover path={p} dur="1.2s" begin={`${i * 0.15}s`} r={2.2} />
          </g>
        );
      })}
      <circle cx="36" cy="62" r="7" fill="currentColor" />
    </svg>
  );
}

export function TreasuryFlow() {
  const p = "M 74 40 C 90 20, 110 20, 126 40";
  return (
    <svg viewBox="0 0 200 124" className="h-full w-full">
      <rect x="40" y="34" width="34" height="76" {...line} />
      <rect x="126" y="34" width="34" height="76" {...line} />
      <rect x="40" width="34" fill="currentColor" fillOpacity={0.5}>
        <animate attributeName="y" values="62;86;62" dur="2.6s" repeatCount="indefinite" />
        <animate attributeName="height" values="48;24;48" dur="2.6s" repeatCount="indefinite" />
      </rect>
      <rect x="126" width="34" fill="currentColor" fillOpacity={0.5}>
        <animate attributeName="y" values="86;62;86" dur="2.6s" repeatCount="indefinite" />
        <animate attributeName="height" values="24;48;24" dur="2.6s" repeatCount="indefinite" />
      </rect>
      <path d={p} {...line} strokeOpacity={0.35} strokeDasharray="2 4" />
      <Mover path={p} dur="0.65s" r={2.5} />
    </svg>
  );
}
