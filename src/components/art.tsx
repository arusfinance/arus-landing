const S = { fill: "none", stroke: "currentColor", strokeWidth: 1, vectorEffect: "non-scaling-stroke" as const };

export function ConvertArt() {
  return (
    <svg viewBox="0 0 200 140" className="h-full w-full text-blue">
      {Array.from({ length: 13 }, (_, i) => {
        const y = 20 + i * 8;
        return <path key={i} {...S} d={`M10 ${y} C 70 ${y}, 80 70, 100 70 S 130 ${140 - y}, 190 ${140 - y}`} opacity={0.35 + (i % 3) * 0.2} className={i % 4 === 0 ? "dash-flow" : undefined} />;
      })}
      <circle cx="100" cy="70" r="5" fill="currentColor" />
    </svg>
  );
}

export function PayoutArt() {
  return (
    <svg viewBox="0 0 200 140" className="h-full w-full text-blue">
      {Array.from({ length: 9 }, (_, i) => {
        const y = 14 + i * 14;
        return <g key={i}><path {...S} d={`M30 70 C 90 70, 110 ${y}, 170 ${y}`} opacity={0.6} className={i % 2 ? "dash-flow" : undefined} /><circle cx="170" cy={y} r="2.5" fill="currentColor" /></g>;
      })}
      <circle cx="30" cy="70" r="5" fill="currentColor" />
    </svg>
  );
}

export function RouteArt() {
  const nodes = [[30, 70], [80, 30], [80, 110], [125, 55], [125, 95], [170, 70]];
  const edges = [[0, 1], [0, 2], [1, 3], [2, 4], [1, 4], [2, 3], [3, 5], [4, 5]];
  return (
    <svg viewBox="0 0 200 140" className="h-full w-full text-blue">
      {edges.map(([a, b], i) => (
        <line key={i} {...S} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} className={i === 0 || i === 2 || i === 6 ? "dash-flow" : undefined} opacity={i === 0 || i === 2 || i === 6 ? 1 : 0.5} />
      ))}
      {nodes.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" fill={i === 0 || i === 5 ? "currentColor" : "#f3f8fa"} stroke="currentColor" />)}
    </svg>
  );
}
