import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";

const PHI = 1.618;

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 34, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-55px" }}
      transition={{ duration: 0.5, delay: delay * 0.6, ease: [0.2, 0.9, 0.3, 1.15] }}
    >
      {children}
    </motion.div>
  );
}

function Strand({ i, progress }: { i: number; progress: MotionValue<number> }) {
  const amp = 13 + (i % 5) * 8;
  const y = 34 + i * 13;
  const period = 233 + (i % 3) * 144;
  let d = `M -400 ${y} q ${period / 4} ${-amp} ${period / 2} 0`;
  for (let x = -400 + period / 2; x <= 2000; x += period / 2) d += ` t ${period / 2} 0`;
  const speed = (i % 2 ? 1 : -1) * (89 + i * 21);
  const x = useTransform(progress, [0, 1], [-speed, speed]);
  const opacity = 0.18 + ((i * 0.618) % 1) * 0.6;
  return (
    <motion.path style={{ x }} d={d} fill="none" stroke="var(--color-blue)" strokeOpacity={opacity} strokeWidth={i % 4 === 0 ? 1.5 : 1} vectorEffect="non-scaling-stroke" className={i % 3 === 0 ? "dash-flow" : undefined} />
  );
}

export function River({ count = 13 }: { count?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 80, damping: 20 });
  const still = useTransform(progress, () => 0.5);
  const h = 68 + count * 13;
  return (
    <div ref={ref} className="overflow-hidden border-b border-line [mask-image:linear-gradient(to_bottom,transparent,black_21%,black_79%,transparent)]" aria-hidden="true">
      <svg viewBox={`0 0 1600 ${h}`} preserveAspectRatio="xMidYMid slice" className="block h-[144px] w-full md:h-[233px]">
        {Array.from({ length: count }, (_, i) => <Strand key={i} i={i} progress={reduce ? still : progress} />)}
      </svg>
    </div>
  );
}

export function useParallax(range: number) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [range, -range]);
  return { ref, y };
}

export function ScrollDot({ vertical = false }: { vertical?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.4"] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 22 });
  const pos = useTransform(p, [0, 1], ["0%", "100%"]);
  const scale = useTransform(p, [0, 0.5, 1], [1, PHI, 1]);
  return (
    <div ref={ref} className="absolute inset-0">
      <motion.div
        style={vertical ? { top: pos, scale } : { left: pos, scale }}
        className={`absolute size-[13px] rounded-full bg-blue shadow-[0_0_0_8px_rgba(29,111,165,0.12)] ${vertical ? "left-1/2 -translate-x-1/2 -translate-y-1/2" : "top-1/2 -translate-x-1/2 -translate-y-1/2"}`}
      />
    </div>
  );
}
