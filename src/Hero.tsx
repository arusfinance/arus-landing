import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { CurrentArt } from "./components/current";

export const CONTACT = "mailto:corporate@arus.finance";

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 13 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: [0.2, 0.7, 0.2, 1] as const },
});

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -89]);
  const wide = typeof window !== "undefined" && window.innerWidth >= 1024;
  const artY = useTransform(scrollYProgress, [0, 1], reduce || !wide ? [0, 0] : [0, 89]);
  const artRotate = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -3]);
  const gridY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, 55]);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 }), sy = useSpring(my, { stiffness: 60, damping: 18 });
  const tiltX = useTransform(sx, (v) => v * 21), tiltY = useTransform(sy, (v) => v * 21);

  return (
    <section
      ref={ref}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      className="relative overflow-hidden border-b border-line px-[13px] pt-16 md:px-[34px]"
    >
      <motion.div style={{ y: gridY }} className="grid-bg absolute -inset-x-0 -top-[55px] -bottom-[55px]" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-[1280px] items-center gap-[34px] border-x border-line bg-paper px-[21px] py-[55px] lg:grid-cols-[1fr_1.618fr] md:gap-[55px] md:px-[55px] md:py-[89px]">
        <motion.div style={{ y: textY }}>
          <motion.h1 {...rise(0)} className="font-display text-[42px] leading-[1] font-normal tracking-[-0.03em] lg:text-[55px]">
            Transact with crypto assets. Pay out in local currency.
          </motion.h1>
          <motion.p {...rise(0.1)} className="mt-[21px] max-w-[42ch] text-[17px] leading-[1.618] text-mist md:mt-[34px]">
            A licensed exchange sells your crypto. A licensed payment provider pays out rupiah. ARUS connects them and never holds funds.
          </motion.p>
          <motion.div {...rise(0.2)} className="mt-[34px]">
            <a href={CONTACT} className="inline-block rounded-md bg-ink px-[21px] py-[13px] text-white transition-colors hover:bg-black">
              Book a demo
            </a>
            <a href="/demo" className="ml-[21px] inline-block py-[13px] text-blue underline-offset-4 hover:underline">
              Coba demo
            </a>
          </motion.div>
        </motion.div>
        <motion.div style={{ y: artY, rotate: artRotate, x: tiltX, translateY: tiltY }}>
          <CurrentArt />
        </motion.div>
      </div>
    </section>
  );
}
