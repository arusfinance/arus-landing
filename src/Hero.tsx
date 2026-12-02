import { motion } from "motion/react";
import { FluidHalftone } from "./components/ui/fluid-halftone";

export const CONTACT = "mailto:corporate@arus.finance";

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.2, 0.7, 0.2, 1] as const },
});

export function Hero() {
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden md:min-h-[88vh]">
      <FluidHalftone className="absolute inset-0 h-full w-full" />
      <div className="relative mx-auto w-full max-w-6xl px-4 pt-28 pb-[38svh] md:pt-24 md:pb-24">
        <motion.p {...rise(0)} className="font-mono text-xs tracking-[0.14em] text-sky uppercase">
          Piloting with partners
        </motion.p>
        <motion.h1 {...rise(0.1)} className="mt-6 max-w-[14ch] text-[44px] leading-[1.02] font-semibold tracking-[-0.035em] text-paper md:text-[76px]">
          Transact with crypto assets. Settle in local currency.
        </motion.h1>
        <motion.p {...rise(0.2)} className="mt-6 max-w-[46ch] text-lg text-mist">
          Arus converts crypto assets at licensed exchanges and delivers rupiah or local currency to any bank account or e-wallet.
        </motion.p>
        <motion.div {...rise(0.3)} className="mt-10 flex flex-wrap items-center gap-6">
          <a href={CONTACT} className="rounded-md bg-blue px-5 py-3 font-medium text-white transition-colors hover:bg-blue-hi">
            Book a demo
          </a>
          <a href="#how" className="text-mist underline decoration-line underline-offset-4 hover:text-paper">
            How it works
          </a>
        </motion.div>
      </div>
    </section>
  );
}
