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
    <section className="grid-bg border-b border-line px-4 pt-20 md:px-10">
      <div className="mx-auto grid max-w-[1280px] items-center gap-6 border-x border-line bg-paper px-6 py-14 md:grid-cols-[1fr_1fr] md:px-12 md:py-20">
        <div>
          <motion.h1 {...rise(0)} className="font-display text-[42px] leading-[1.02] font-normal tracking-[-0.06em] md:text-[62px]">
            Transact with crypto assets. Settle in local currency.
          </motion.h1>
          <motion.p {...rise(0.1)} className="mt-6 max-w-[48ch] text-lg text-mist">
            Arus converts crypto assets at licensed exchanges and delivers rupiah or local currency to any bank account or e-wallet.
          </motion.p>
          <motion.div {...rise(0.2)} className="mt-8">
            <a href={CONTACT} className="inline-block rounded-md bg-ink px-4 py-3 text-white transition-colors hover:bg-black">
              Book a demo
            </a>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: 0.2 }}>
          <FluidHalftone className="aspect-square w-full md:aspect-[1/0.9]" />
        </motion.div>
      </div>
    </section>
  );
}
