const PHI = (1 + Math.sqrt(5)) / 2;
const W = 1000 * PHI;
const H = 1000;

function construct() {
  let x = 0, y = 0, w = W, h = H;
  const squares: [number, number, number][] = [];
  let d = `M 0 ${H}`;
  for (let i = 0; i < 12; i++) {
    const dir = i % 4;
    if (dir === 0) { const s = h; squares.push([x, y, s]); d += ` A ${s} ${s} 0 0 1 ${x + s} ${y}`; x += s; w -= s; }
    if (dir === 1) { const s = w; squares.push([x, y, s]); d += ` A ${s} ${s} 0 0 1 ${x + s} ${y + s}`; y += s; h -= s; }
    if (dir === 2) { const s = h; squares.push([x + w - s, y, s]); d += ` A ${s} ${s} 0 0 1 ${x + w - s} ${y + s}`; w -= s; }
    if (dir === 3) { const s = w; squares.push([x, y + h - s, s]); d += ` A ${s} ${s} 0 0 1 ${x} ${y + h - s}`; h -= s; }
  }
  return { squares, d, eye: [x + w / 2, y + h / 2] as const };
}

const { squares, d, eye } = construct();
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const SEEDS = Array.from({ length: 144 }, (_, i) => {
  const r = 26 * Math.sqrt(i + 1);
  const a = i * GOLDEN_ANGLE;
  return { x: eye[0] + r * Math.cos(a), y: eye[1] + r * Math.sin(a), r: 2.2 + Math.sqrt(i) * 0.55, i };
});

export function GoldenArt({ portrait = false, className = "" }: { portrait?: boolean; className?: string }) {
  const vb = portrait ? `-2 -2 ${H + 4} ${W + 4}` : `-2 -2 ${W + 4} ${H + 4}`;
  return (
    <svg viewBox={vb} className={`h-auto w-full text-blue ${className}`} aria-hidden="true">
      <g transform={portrait ? `translate(${H} 0) rotate(90)` : undefined}>
      <defs>
        <clipPath id={portrait ? "frame-p" : "frame-l"}><rect x="0" y="0" width={W} height={H} /></clipPath>
      </defs>
      <g clipPath={`url(#${portrait ? "frame-p" : "frame-l"})`}>
        {squares.map(([x, y, s], i) => (
          <rect key={i} x={x} y={y} width={s} height={s} fill="none" stroke="currentColor" strokeOpacity={0.18} vectorEffect="non-scaling-stroke" className="sq" style={{ animationDelay: `${i * 0.12}s` }} />
        ))}
        <g className="phyllo">
          {SEEDS.map((s) => (
            <circle key={s.i} cx={s.x} cy={s.y} r={s.r} fill="currentColor" className="seed" style={{ animationDelay: `${-s.i * 0.045}s`, opacity: 0.25 + 0.6 * (1 - s.i / 144) }} />
          ))}
        </g>
        <path d={d} fill="none" stroke="currentColor" strokeWidth={1.5} vectorEffect="non-scaling-stroke" className="spiral" pathLength={1} />
      </g>
      <rect x="0" y="0" width={W} height={H} fill="none" stroke="currentColor" strokeOpacity={0.35} vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}
