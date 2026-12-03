import { motion } from "motion/react";

const ln = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const draw = (delay = 0) => ({
  initial: { pathLength: 0 },
  whileInView: { pathLength: 1 },
  viewport: { once: true },
  transition: { duration: 0.45, delay, ease: [0.4, 0, 0.2, 1] as const },
});

export function NoPrefundIcon() {
  return (
    <svg viewBox="0 0 120 74" className="h-[74px] w-[120px] text-blue">
      <rect x="40" y="10" width="40" height="54" rx="3" {...ln} />
      <rect x="41.5" width="37" rx="2" fill="currentColor" fillOpacity="0.25">
        <animate attributeName="y" values="14;62;62;14" keyTimes="0;0.4;0.9;1" dur="2.2s" repeatCount="indefinite" calcMode="spline" keySplines="0.6 0 0.2 1;0 0 1 1;0.4 0 0.2 1" />
        <animate attributeName="height" values="48;0;0;48" keyTimes="0;0.4;0.9;1" dur="2.2s" repeatCount="indefinite" calcMode="spline" keySplines="0.6 0 0.2 1;0 0 1 1;0.4 0 0.2 1" />
      </rect>
      <path d="M 6 37 H 114" {...ln} strokeOpacity="0.3" strokeDasharray="2 4" />
      <circle r="4" cy="37" fill="currentColor">
        <animate attributeName="cx" values="6;6;114" keyTimes="0;0.45;0.8" dur="2.2s" repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;0.5 0 0.3 1" />
      </circle>
    </svg>
  );
}

export function AnyDayIcon() {
  const xs = [10, 26, 42, 58, 74, 94, 110];
  return (
    <svg viewBox="0 0 120 74" className="h-[74px] w-[120px] text-blue">
      <path d="M 10 37 H 110" {...ln} strokeOpacity="0.2" />
      {xs.map((x, i) => (
        <circle key={x} cx={x} cy="37" r={i > 4 ? 5 : 4} fill={i > 4 ? "currentColor" : "#fff"} fillOpacity={i > 4 ? 0.25 : 1} stroke="currentColor" strokeWidth="1.5">
          <animate attributeName="r" values={i > 4 ? "5;8;5;5" : "4;7;4;4"} keyTimes={`0;${(0.05 + i * 0.1).toFixed(2)};${(0.15 + i * 0.1).toFixed(2)};1`} dur="1.6s" repeatCount="indefinite" />
        </circle>
      ))}
      <circle r="2.5" cy="37" fill="currentColor">
        <animate attributeName="cx" values="10;110;110" keyTimes="0;0.75;1" dur="1.6s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
}

export function OneCostIcon() {
  const segs = [
    { w: 34, from: 4 },
    { w: 22, from: 46 },
    { w: 14, from: 76 },
  ];
  let acc = 25;
  return (
    <svg viewBox="0 0 120 74" className="h-[74px] w-[120px] text-blue">
      {segs.map((s, i) => {
        const to = acc;
        acc += s.w;
        return (
          <rect key={i} y="31" height="12" width={s.w} rx="2" fill="currentColor" fillOpacity={0.35 + i * 0.25}>
            <animate attributeName="x" values={`${s.from};${s.from};${to};${to};${s.from}`} keyTimes="0;0.15;0.45;0.85;1" dur="2.2s" repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;0.5 0 0.2 1.3;0 0 1 1;0.4 0 0.2 1" />
          </rect>
        );
      })}
      <path d="M 25 52 H 95" {...ln}>
        <animate attributeName="stroke-opacity" values="0;0;1;1;0" keyTimes="0;0.4;0.5;0.85;1" dur="2.2s" repeatCount="indefinite" />
      </path>
    </svg>
  );
}

export function LicenseIcon() {
  return (
    <svg viewBox="0 0 64 64" className="size-[55px] text-blue">
      <motion.path d="M 14 6 H 40 L 50 16 V 58 H 14 Z" {...ln} {...draw(0)} />
      <motion.path d="M 21 22 H 42 M 21 30 H 42 M 21 38 H 32" {...ln} strokeOpacity={0.5} {...draw(0.15)} />
      <motion.circle cx="40" cy="46" r="7" {...ln} {...draw(0.3)} />
    </svg>
  );
}

export function KycIcon() {
  return (
    <svg viewBox="0 0 64 64" className="size-[55px] text-blue">
      <motion.rect x="6" y="14" width="52" height="36" rx="4" {...ln} {...draw(0)} />
      <motion.circle cx="22" cy="29" r="6" {...ln} {...draw(0.15)} />
      <motion.path d="M 13 43 C 15 37, 29 37, 31 43" {...ln} {...draw(0.25)} />
      <motion.path d="M 38 31 L 43 36 L 52 25" {...ln} strokeWidth={2.2} {...draw(0.4)} />
    </svg>
  );
}

export function LocalCurrencyIcon() {
  return (
    <svg viewBox="0 0 64 64" className="size-[55px] text-blue">
      <motion.rect x="4" y="16" width="56" height="32" rx="3" {...ln} {...draw(0)} />
      <motion.circle cx="32" cy="32" r="8" {...ln} {...draw(0.15)} />
      <motion.path d="M 12 24 V 40 M 52 24 V 40" {...ln} strokeOpacity={0.5} {...draw(0.3)} />
    </svg>
  );
}

export function BetweenIcon() {
  return (
    <svg viewBox="0 0 64 64" className="size-[55px] text-blue">
      <motion.rect x="4" y="20" width="16" height="24" rx="2" {...ln} {...draw(0)} />
      <motion.rect x="44" y="20" width="16" height="24" rx="2" {...ln} {...draw(0.1)} />
      <motion.path d="M 20 32 H 44" {...ln} strokeOpacity={0.5} {...draw(0.2)} />
      <motion.rect x="28" y="28" width="8" height="8" rx="1" {...ln} {...draw(0.3)} />
    </svg>
  );
}
