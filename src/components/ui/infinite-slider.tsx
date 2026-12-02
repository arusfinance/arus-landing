import { useEffect, useState, type ReactNode } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import useMeasure from "react-use-measure";
import { cn } from "../../lib/utils";

type InfiniteSliderProps = {
  children: ReactNode;
  gap?: number;
  speed?: number;
  speedOnHover?: number;
  reverse?: boolean;
  className?: string;
};

export function InfiniteSlider({ children, gap = 16, speed = 40, speedOnHover, reverse = false, className }: InfiniteSliderProps) {
  const [currentSpeed, setCurrentSpeed] = useState(speed);
  const [ref, { width }] = useMeasure();
  const x = useMotionValue(0);

  useEffect(() => {
    if (!width) return;
    const contentSize = width + gap;
    const from = reverse ? -contentSize / 2 : 0;
    const to = reverse ? 0 : -contentSize / 2;
    const distance = Math.abs(to - x.get());
    const duration = distance / currentSpeed;
    let controls = animate(x, [x.get(), to], {
      ease: "linear",
      duration,
      onComplete: () => {
        x.set(from);
        controls = animate(x, [from, to], {
          ease: "linear",
          duration: contentSize / 2 / currentSpeed,
          repeat: Infinity,
          repeatType: "loop",
          repeatDelay: 0,
        });
      },
    });
    return () => controls.stop();
  }, [width, gap, currentSpeed, reverse, x]);

  const hoverProps = speedOnHover
    ? { onHoverStart: () => setCurrentSpeed(speedOnHover), onHoverEnd: () => setCurrentSpeed(speed) }
    : {};

  return (
    <div className={cn("overflow-hidden", className)}>
      <motion.div className="flex w-max" style={{ x, gap: `${gap}px` }} ref={ref} {...hoverProps}>
        {children}
        {children}
      </motion.div>
    </div>
  );
}
