import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ThroughLine } from "./brand";

const STEPS = ["Context", "Consent", "Status", "Record"];
const TICK = 650;
const LAST = 11;

function useTicker() {
  const reduce = useReducedMotion();
  const [t, setT] = useState(reduce ? LAST : 0);
  const [n, setN] = useState(204815);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => {
      setT((v) => {
        if (v >= LAST) {
          setN((x) => x + 1);
          return 0;
        }
        return v + 1;
      });
    }, TICK);
    return () => clearInterval(id);
  }, [reduce]);
  return { t, ref: `HX-${n}` };
}

function word(side: "a" | "b", i: number, t: number) {
  const at = side === "a" ? 1 + i * 2 : 2 + i * 2;
  if (t < at) return { done: false, text: "Waiting", tone: "text-paper/40" };
  if (side === "b" && i === 2) {
    return t < at + 2 ? { done: true, text: "Pending", tone: "text-amber" } : { done: true, text: "Completed", tone: "text-tosca-light" };
  }
  return { done: true, text: side === "a" ? "Handed over" : "Received", tone: "text-paper" };
}

function Row({ label, w }: { label: string; w: ReturnType<typeof word> }) {
  return (
    <div className="flex items-center gap-2 border-t border-paper/10 py-2 font-mono text-[11px] md:gap-3 md:text-[13px]">
      <span className={`size-2 shrink-0 transition-colors duration-300 md:size-2.5 ${w.done ? "bg-sky" : "border border-paper/30"}`} />
      <span className="text-paper/70">{label}</span>
      <span className={`ml-auto hidden transition-colors duration-300 sm:inline ${w.tone}`}>{w.text}</span>
    </div>
  );
}

function Field({ side, name, t, refId }: { side: "a" | "b"; name: string; t: number; refId: string }) {
  const shown = side === "a" ? t >= 0 : t >= 2;
  return (
    <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: side === "a" ? 0 : 0.15 }} className="relative h-full bg-ink px-3 md:px-6">
      <div className="flex h-[60%] flex-col justify-end pb-4 md:pb-5">
        <p className="label text-[10px] text-sky md:text-[12px]">{name}</p>
        <p className={`mt-2 font-mono text-[13px] text-paper transition-opacity duration-300 md:text-[17px] ${shown ? "opacity-100" : "opacity-0"}`}>{refId}</p>
        <div className="mt-2 md:mt-3">
          {STEPS.slice(0, 2).map((s, i) => <Row key={s} label={s} w={word(side, i, t)} />)}
        </div>
      </div>
      <div className="pt-4 md:pt-5">
        {STEPS.slice(2).map((s, i) => <Row key={s} label={s} w={word(side, i + 2, t)} />)}
      </div>
    </motion.div>
  );
}

export function HandoverConsole({ left, right }: { left: string; right: string }) {
  const { t, ref } = useTicker();
  const recorded = t >= 9;
  return (
    <div>
      <div className="relative h-[300px] md:h-[380px]">
        <div className="h-full px-4 md:px-8">
          <div className="mx-auto grid h-full max-w-[1200px] grid-cols-[1fr_24px_1fr] md:grid-cols-[1fr_72px_1fr]">
            <Field side="a" name={left} t={t} refId={ref} />
            <div />
            <Field side="b" name={right} t={t} refId={ref} />
          </div>
        </div>
        <ThroughLine className="top-[60%]" delay={0.3} />
      </div>
      <div className="px-4 md:px-8">
        <div className="mx-auto mt-4 grid max-w-[1200px] gap-2 text-[13px] text-slate md:grid-cols-3 md:items-center">
          <span className="hidden md:block">Work starts here</span>
          <span className={`font-mono text-[12px] tracking-[0.06em] text-ink transition-opacity duration-500 md:text-center ${recorded ? "opacity-100" : "opacity-0"}`}>
            RECORD {ref} · BOTH SIDES
          </span>
          <span className="hidden md:block md:text-right">and continues here</span>
        </div>
        <p className="mx-auto mt-2 max-w-[1200px] font-mono text-[11px] text-slate/80">Illustrative data.</p>
      </div>
    </div>
  );
}
