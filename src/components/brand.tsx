import type { ReactNode } from "react";
import { motion } from "motion/react";

export const CONTACT = "mailto:corporate@arus.finance";

export function Fade({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

export function ThroughLine({ className = "", delay = 0 }: { className?: string; delay?: number }) {
  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 h-[3px] origin-left bg-tosca ${className}`}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
    />
  );
}

export function Wordmark({ reversed = false, className = "" }: { reversed?: boolean; className?: string }) {
  return <img src={reversed ? "/brand/arus-wordmark-reversed.svg" : "/brand/arus-wordmark-colour.svg"} alt="ARUS" className={className} />;
}

export function Section({ id, className = "", children }: { id?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={`relative scroll-mt-16 px-4 md:px-8 ${className}`}>
      <div className="mx-auto max-w-[1200px] py-16 md:py-24">{children}</div>
    </section>
  );
}

export function Heading({ label, title, sub, light = false }: { label: string; title: string; sub?: string; light?: boolean }) {
  return (
    <div className="mb-10 grid gap-4 md:mb-14 md:grid-cols-12 md:items-end md:gap-8">
      <div className="md:col-span-7">
        <p className={`label ${light ? "text-tosca" : "text-tosca-deep"}`}>{label}</p>
        <h2 className="mt-3 text-[32px] leading-[1.1] font-semibold tracking-[-0.02em] md:text-[46px] md:leading-[50px]">{title}</h2>
      </div>
      {sub && <p className={`text-[17px] leading-[1.5] md:col-span-5 ${light ? "text-paper/80" : "text-slate"}`}>{sub}</p>}
    </div>
  );
}
