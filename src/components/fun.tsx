import { motion } from "motion/react";
import type { ReactNode } from "react";

export function Stamp({ ring, top, bottom, className = "" }: { ring: string; top: string; bottom: string; className?: string }) {
  return (
    <motion.div
      className={`pointer-events-none size-[110px] md:size-[144px] ${className}`}
      initial={{ scale: 2.4, rotate: -40, opacity: 0 }}
      whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
      viewport={{ once: true, margin: "-89px" }}
      transition={{ type: "spring", stiffness: 420, damping: 14, mass: 0.8 }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 144 144" className="h-full w-full text-blue">
        <defs>
          <path id="stamp-ring" d="M 72 72 m -52 0 a 52 52 0 1 1 104 0 a 52 52 0 1 1 -104 0" />
        </defs>
        <circle cx="72" cy="72" r="68" fill="#fff" stroke="currentColor" strokeWidth="2" />
        <circle cx="72" cy="72" r="38" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0 72 72" to="360 72 72" dur="13s" repeatCount="indefinite" />
          <text fontFamily="IBM Plex Mono" fontSize="11" letterSpacing="1.5" fill="currentColor">
            <textPath href="#stamp-ring" textLength="322" lengthAdjust="spacing">{ring}</textPath>
          </text>
        </g>
        <text x="72" y="70" textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono" fill="currentColor" letterSpacing="1">{top}</text><text x="72" y="82" textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono" fill="currentColor" letterSpacing="1">{bottom}</text>
      </svg>
    </motion.div>
  );
}

export function Sticker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`sticker inline-block rounded-full bg-blue px-[13px] py-[5px] font-mono text-[11px] tracking-[0.1em] text-white uppercase shadow-[0_8px_21px_-8px_rgba(29,111,165,0.6)] ${className}`}>
      {children}
    </span>
  );
}

export function CoinButton({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} className={`coin-btn group relative inline-flex items-center gap-2 rounded-md bg-blue px-[21px] py-[13px] text-white transition-[background-color,scale] duration-150 hover:bg-blue-hi active:scale-95 ${className}`}>
      <span className="coin" aria-hidden="true" />
      {children}
    </a>
  );
}
