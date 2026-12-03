import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import data from "../data/map.json";

type Pt = [number, number];
type Key = "ID" | "MY" | "HK" | "TW" | "KR" | "JP" | "SA" | "AE" | "GB" | "AU";
const { SG: _sg, ...cities } = data.cities as Record<Key | "SG", Pt>;
const C = cities as Record<Key, Pt>;
const LABELS: Record<Key, [string, number, number, "start" | "end"]> = {
  ID: ["Jakarta", 1.8, 2.6, "start"],
  MY: ["Kuala Lumpur", -1.6, -0.6, "end"],
  HK: ["Hong Kong", -1.6, -1.2, "end"],
  TW: ["Taipei", 1.6, 0.6, "start"],
  KR: ["Seoul", -1.6, -1, "end"],
  JP: ["Tokyo", 1.6, 0.6, "start"],
  SA: ["Riyadh", -1.6, 2.4, "end"],
  AE: ["Dubai", 1.6, -1, "start"],
  GB: ["London", 1.6, -1, "start"],
  AU: ["Sydney", -1.6, 2.4, "end"],
};

const CORRIDORS: { from: Key; to: Key; bend: number }[] = [
  { from: "GB", to: "ID", bend: 0.22 },
  { from: "SA", to: "ID", bend: 0.2 },
  { from: "AE", to: "ID", bend: -0.18 },
  { from: "HK", to: "ID", bend: 0.25 },
  { from: "TW", to: "ID", bend: -0.2 },
  { from: "KR", to: "ID", bend: 0.18 },
  { from: "JP", to: "ID", bend: -0.18 },
  { from: "AU", to: "ID", bend: 0.22 },
  { from: "ID", to: "MY", bend: 0.6 },
];
const DESTS: Key[] = ["ID", "MY"];

function arc(a: Pt, b: Pt, bend: number) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  return `M ${a[0]} ${a[1]} Q ${mx - dy * bend} ${my + dx * bend} ${b[0]} ${b[1]}`;
}

const thin = { fill: "none", stroke: "currentColor", vectorEffect: "non-scaling-stroke" as const };

function Map({ mode }: { mode: "bank" | "arus" }) {
  const bank = mode === "bank";
  return (
    <svg viewBox={`-3 -5 ${data.w + 6} ${data.h + 9}`} className={`h-auto w-full transition-colors duration-500 ${bank ? "text-[#93a4b3]" : "text-blue"}`} aria-hidden="true">
      {data.points.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={0.24} fill="currentColor" opacity={0.18} />
      ))}

      <motion.g animate={{ opacity: bank ? 1 : 0 }} transition={{ duration: 0.4 }}>
        {CORRIDORS.map(({ from, to }, i) => {
          const a = C[from], b = C[to];
          const d = `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`;
          return (
            <g key={`b${from}${to}`}>
              <path d={d} {...thin} strokeWidth={1} strokeOpacity={0.5} strokeDasharray="2 5" className="dash-slow" />
              <circle r={0.3} fill="currentColor">
                <animateMotion dur="7s" begin={`${i * 0.6}s`} repeatCount="indefinite" path={d} />
              </circle>
            </g>
          );
        })}
      </motion.g>

      {DESTS.map((k) => {
        const b = C[k];
        const big = k === "ID";
        const h = big ? 6.5 : 4.5, w = big ? 1 : 0.8, x = b[0] + (k === "MY" ? -2.2 : 1.8);
        return (
          <g key={`s${k}`}>
            <rect x={x} y={b[1] - h} width={w} height={h} rx={0.15} {...thin} strokeOpacity={0.3} />
            <motion.rect
              x={x}
              width={w}
              rx={0.15}
              fill="currentColor"
              fillOpacity={0.6}
              initial={false}
              animate={bank ? { y: b[1] - h + 0.3, height: h - 0.3 } : { y: b[1], height: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
            />
          </g>
        );
      })}

      <motion.g animate={{ opacity: bank ? 0 : 1 }} transition={{ duration: 0.4 }}>
        {CORRIDORS.map(({ from, to, bend }, i) => {
          const d = arc(C[from], C[to], bend);
          const dur = 1.2 + (i % 3) * 0.2;
          return (
            <g key={`a${from}${to}`}>
              <path d={d} {...thin} strokeWidth={1} strokeOpacity={0.45} />
              {[0, dur / 2].map((b) => {
                const begin = `${b + i * 0.11}s`;
                return (
                  <g key={b}>
                    <circle r={0.55} fill="#14b8a6">
                      <animateMotion dur={`${dur}s`} begin={begin} repeatCount="indefinite" path={d} calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines="0.5 0 0.3 1" />
                      <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.86;0.9;1" dur={`${dur}s`} begin={begin} repeatCount="indefinite" />
                    </circle>
                    <rect x={-0.5} y={-0.5} width={1} height={1} rx={0.12} fill="currentColor" opacity={0}>
                      <animateMotion dur={`${dur}s`} begin={begin} repeatCount="indefinite" path={d} calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines="0.5 0 0.3 1" />
                      <animate attributeName="opacity" values="0;0;1;0" keyTimes="0;0.86;0.9;1" dur={`${dur}s`} begin={begin} repeatCount="indefinite" />
                    </rect>
                  </g>
                );
              })}
            </g>
          );
        })}
      </motion.g>

      {(Object.keys(C) as Key[]).map((k) => {
        const [x, y] = C[k];
        const [name, dx, dy, anchor] = LABELS[k];
        const hub = k === "ID";
        return (
          <g key={k}>
            <circle cx={x} cy={y} r={2} fill="currentColor" opacity={0}>
              <animate attributeName="r" values={hub ? "0.8;2.8" : "0.4;1.6"} dur="1.4s" begin={`${(x % 7) * 0.2}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.35;0" dur="1.4s" begin={`${(x % 7) * 0.2}s`} repeatCount="indefinite" />
            </circle>
            <circle cx={x} cy={y} r={hub ? 0.75 : 0.42} fill={hub ? "currentColor" : "#fff"} stroke="currentColor" strokeWidth={0.22} />
            <text x={x + dx} y={y + dy} textAnchor={anchor} fontSize={hub ? 1.7 : 1.35} fontFamily="IBM Plex Mono" fill="#0a2540" fillOpacity={hub ? 1 : 0.7}>
              {name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const COPY = {
  bank: {
    label: "Bank rails today",
    title: "Capital waits in every country.",
    body: "Providers park money in each destination to pay out instantly, then settle what partners owe each other by bank wire, once or twice a week.",
    legend: [
      ["hub", "Jakarta, hub in this example"],
      ["city", "Partner country"],
      ["bar", "Local currency parked in advance to pay recipients"],
      ["dash", "Debt between partners, settled by weekly wire"],
    ],
  },
  arus: {
    label: "With ARUS",
    title: "Sold on arrival, paid out locally.",
    body: "Through licensed partners, USDT crosses the border in minutes, is sold on arrival and paid out in local currency. No capital parked abroad.",
    legend: [
      ["hub", "Jakarta, hub in this example"],
      ["city", "Partner country"],
      ["coin", "USDT in transit, minutes not days"],
      ["cash", "Sold at a licensed exchange, paid out in local currency"],
    ],
  },
} as const;

export function CorridorMap() {
  const ref = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"bank" | "arus">("bank");
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => setMode(p < 0.5 ? "bank" : "arus"));

  const go = (m: "bank" | "arus") => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + span * (m === "bank" ? 0.2 : 0.8), behavior: "smooth" });
  };

  const c = COPY[mode];
  return (
    <div ref={ref} className="relative h-[220vh]">
      <div className="sticky top-16 flex h-[calc(100svh-64px)] flex-col items-center justify-start gap-[13px] pt-[21px] pb-[13px] text-center md:gap-[21px] md:pt-[34px] lg:grid lg:grid-cols-[1fr_1.618fr] lg:content-center lg:items-center lg:gap-x-[55px] lg:gap-y-0 lg:py-[21px] lg:text-left">
        <div className="contents lg:flex lg:flex-col lg:items-start lg:gap-[21px]">
        <div className="relative inline-flex rounded-full border border-line bg-white p-1 text-sm">
          {(["bank", "arus"] as const).map((m) => (
            <button key={m} onClick={() => go(m)} className={`relative z-10 rounded-full px-[13px] py-[6px] transition-colors md:px-[21px] ${mode === m ? "text-white" : "text-mist hover:text-ink"}`}>
              {mode === m && <motion.span layoutId="map-pill" className={`absolute inset-0 -z-10 rounded-full transition-colors duration-500 ${m === "bank" ? "bg-[#93a4b3]" : "bg-blue"}`} transition={{ type: "spring", stiffness: 500, damping: 34 }} />}
              {COPY[m].label}
            </button>
          ))}
        </div>
        <motion.div key={mode} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="max-w-[618px]">
          <h3 className="font-display text-[24px] leading-[1.05] tracking-[-0.025em] md:text-[34px]">{c.title}</h3>
          <p className="mx-auto mt-[5px] max-w-[52ch] text-[13px] leading-[1.5] text-mist md:mt-[8px] md:text-[15px] lg:mx-0">{c.body}</p>
        </motion.div>
                <ul className="order-last grid grid-cols-2 gap-x-[21px] gap-y-[6px] text-left text-[11px] leading-tight text-mist md:flex md:flex-wrap md:justify-center md:gap-x-[34px] md:text-[13px] lg:order-none lg:grid lg:grid-cols-1 lg:gap-y-[10px]">
          {c.legend.map(([k, t]) => (
            <li key={t} className="flex items-center gap-[6px]">
              <svg viewBox="0 0 24 16" className={`h-3 w-[18px] shrink-0 md:h-4 md:w-6 ${mode === "bank" ? "text-[#93a4b3]" : "text-blue"}`} aria-hidden="true">
                {k === "hub" && <circle cx="12" cy="8" r="4" fill="currentColor" />}
                {k === "city" && <circle cx="12" cy="8" r="3.2" fill="#fff" stroke="currentColor" strokeWidth="1.5" />}
                {k === "bar" && <rect x="9" y="1" width="6" height="14" rx="1" fill="currentColor" fillOpacity="0.6" />}
                {k === "dash" && <><line x1="1" y1="8" x2="23" y2="8" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" strokeOpacity="0.6" /><circle cx="12" cy="8" r="1.6" fill="currentColor" /></>}
                {k === "coin" && <><path d="M1 13 Q 12 -1 23 13" fill="none" stroke="currentColor" strokeOpacity="0.45" /><circle cx="12" cy="6" r="3.5" fill="#14b8a6" /></>}
                {k === "cash" && <rect x="8.5" y="4.5" width="7" height="7" rx="1" fill="currentColor" />}
              </svg>
              {t}
            </li>
          ))}
        </ul>
        <p className="order-last font-mono text-[10px] tracking-[0.1em] text-mist/70 uppercase lg:order-none">Illustrative</p>
        </div>
        <div className="mx-auto w-full map-fit">
          <Map mode={mode} />
        </div>
      </div>
    </div>
  );
}
