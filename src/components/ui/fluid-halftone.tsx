import { useEffect, useRef } from "react";
import { cn } from "../../lib/utils";

const PERM = new Uint8Array(512);
{
  const p = Array.from({ length: 256 }, (_, i) => i);
  let s = 7;
  for (let i = 255; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) PERM[i] = p[i & 255];
}

function noise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const X = xi & 255, Y = yi & 255;
  const a = PERM[PERM[X] + Y], b = PERM[PERM[X + 1] + Y];
  const c = PERM[PERM[X] + Y + 1], d = PERM[PERM[X + 1] + Y + 1];
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) / 255;
}

function fbm(x: number, y: number) {
  return 0.6 * noise(x, y) + 0.3 * noise(x * 2.03 + 3.1, y * 2.03 + 1.7) + 0.1 * noise(x * 4.1 + 7.7, y * 4.1 + 4.1);
}

function fluid(x: number, y: number, t: number) {
  const qx = fbm(x + t * 0.07, y - t * 0.02);
  const qy = fbm(x + 5.2 - t * 0.03, y + 1.3 + t * 0.05);
  return fbm(x + 1.7 * qx + t * 0.04, y + 1.7 * qy);
}

const SHADES = ["#16307a", "#1d3fa6", "#2a55d6", "#3d6bff", "#6a8fff", "#9cb8ff", "#cfdcff"];

export function FluidHalftone({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, cell = 9, cx0 = 0, cy0 = 0, rad = 1;
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const wide = w >= 900;
      cell = wide ? 10 : 7;
      cx0 = wide ? w * 0.76 : w * 0.5;
      cy0 = wide ? h * 0.56 : h * 0.97;
      rad = wide ? Math.min(w * 0.3, h * 0.5) : w * 0.8;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const paths = SHADES.map(() => new Path2D());
    const draw = (t: number) => {
      for (let s = 0; s < paths.length; s++) paths[s] = new Path2D();
      const scale = 2.2 / rad;
      const cols = Math.ceil(w / cell), rows = Math.ceil(h / cell);
      for (let j = 0; j < rows; j++) {
        const y = (j + 0.5) * cell;
        for (let i = 0; i < cols; i++) {
          const x = (i + 0.5) * cell;
          const dx = (x - cx0) / rad, dy = (y - cy0) / rad;
          const r2 = dx * dx + dy * dy;
          if (r2 >= 1) continue;
          const falloff = 1 - r2;
          const f = Math.min(1, Math.max(0, (fluid(x * scale, y * scale, t) - 0.28) / 0.42));
          const k = f * f * (3 - 2 * f) * falloff;
          if (k < 0.04) continue;
          const shade = Math.min(SHADES.length - 1, Math.floor(k * SHADES.length));
          const r = Math.sqrt(k) * cell * 0.5;
          paths[shade].moveTo(x + r, y);
          paths[shade].arc(x, y, r, 0, Math.PI * 2);
        }
      }
      ctx.clearRect(0, 0, w, h);
      for (let s = 0; s < paths.length; s++) {
        ctx.fillStyle = SHADES[s];
        ctx.fill(paths[s]);
      }
    };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    let raf = 0, last = -1e9;
    const start = performance.now();
    const frame = (now: number) => {
      if (visible && now - last > 40) {
        last = now;
        draw((now - start) / 1000 + 10);
      }
      raf = requestAnimationFrame(frame);
    };
    if (still) draw(10);
    else raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} className={cn("block", className)} aria-hidden="true" />;
}
