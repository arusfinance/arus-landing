import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

type Row = { ref: string; from: string; to: string; status: string; time: string };

const PARTNERS = ["Partner A", "Partner B", "Partner C", "Partner D"];
const STATUSES = ["Completed", "In progress", "Completed", "Needs attention", "Completed", "In progress", "Failed"];
const DOT: Record<string, string> = {
  Completed: "bg-moss",
  "In progress": "bg-sky",
  "Needs attention": "bg-amber",
  Failed: "bg-brick",
};

function make(i: number): Row {
  const s = 14 * 3600 + 2 * 60 + 7 + i * 13;
  const hh = String(Math.floor(s / 3600)).padStart(2, "0");
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  const m = (x: number) => ((x % 4) + 4) % 4;
  const from = PARTNERS[m(i * 3)];
  const to = PARTNERS[m(i * 3 + 1 + (((i % 2) + 2) % 2))];
  return { ref: `HX-${204815 + i}`, from, to, status: STATUSES[((i % 7) + 7) % 7], time: `${hh}:${mm}:${ss}` };
}

export function StatusBoard() {
  const reduce = useReducedMotion();
  const [head, setHead] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setHead((h) => h + 1), 2500);
    return () => clearInterval(id);
  }, [reduce]);
  const rows = Array.from({ length: 7 }, (_, k) => make(head - k));
  return (
    <table className="w-full text-left font-mono text-[12px] tabular md:text-[13px]">
      <thead>
        <tr className="label border-b border-paper/20 text-[10px] text-sky md:text-[11px]">
          <th className="py-2 font-normal">Reference</th>
          <th className="hidden py-2 font-normal sm:table-cell">From</th>
          <th className="hidden py-2 font-normal sm:table-cell">To</th>
          <th className="py-2 font-normal">Status</th>
          <th className="py-2 text-right font-normal">Updated</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, k) => (
          <motion.tr
            key={r.ref}
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: k === 6 ? 0.4 : 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="border-b border-paper/10"
          >
            <td className="py-3">{r.ref}</td>
            <td className="hidden py-3 text-paper/70 sm:table-cell">{r.from}</td>
            <td className="hidden py-3 text-paper/70 sm:table-cell">{r.to}</td>
            <td className="py-3"><span className={`mr-2 inline-block size-1.5 align-middle ${DOT[r.status]}`} />{r.status}</td>
            <td className="py-3 text-right text-paper/70">{r.time}</td>
          </motion.tr>
        ))}
      </tbody>
    </table>
  );
}
