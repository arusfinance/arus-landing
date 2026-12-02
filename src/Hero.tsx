import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import { motion } from "motion/react";
import { ArrowRight, Zap } from "lucide-react";
import { InfiniteSlider } from "./components/ui/infinite-slider";

const HLS_SRC = "https://customer-cbeadsgr09pnsezs.cloudflarestream.com/697945ca6b876878dba3b23fbd2f1561/manifest/video.m3u8";
const MP4_FALLBACK = "/_videos/v1/f0c78f536d5f21a047fb7792723a36f9d647daa1";

export const CONTACT = "mailto:corporate@arus.finance";

const RAILS = ["USDT", "USDC", "IDR", "MYR", "HKD", "Bank accounts", "E-wallets", "Bulk payouts"];

function useHlsVideo(ref: React.RefObject<HTMLVideoElement | null>, onFail: () => void) {
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const fallback = () => {
      video.addEventListener("error", onFail, { once: true });
      video.src = MP4_FALLBACK;
      video.play().catch(() => {});
    };
    if (Hls.isSupported()) {
      const hls = new Hls({ capLevelToPlayerSize: true });
      hls.loadSource(HLS_SRC);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => video.play().catch(() => {}));
      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (data.fatal) {
          hls.destroy();
          fallback();
        }
      });
      return () => hls.destroy();
    }
    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = HLS_SRC;
      video.addEventListener("error", fallback, { once: true });
      video.play().catch(() => {});
      return;
    }
    fallback();
  }, [ref, onFail]);
}

function Aurora() {
  return (
    <div className="relative h-[420px] w-full overflow-hidden md:h-[600px]" aria-hidden="true">
      <motion.div
        className="absolute top-[45%] left-1/2 h-[900px] w-[1400px] -translate-x-1/2 rounded-[50%] border-t border-[#FA93FA]/60 bg-[radial-gradient(ellipse_at_top,rgba(201,103,232,0.45),rgba(152,58,214,0.15)_35%,transparent_60%)] shadow-[0_-30px_120px_rgba(201,103,232,0.45)]"
        initial={{ opacity: 0, y: 80 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.6, delay: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
      />
      <motion.div
        className="absolute top-[30%] left-[30%] size-[380px] rounded-full bg-[#983AD6]/40 blur-[110px]"
        animate={{ x: [0, 120, 0], y: [0, -30, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-[25%] right-[25%] size-[320px] rounded-full bg-[#FA93FA]/30 blur-[110px]"
        animate={{ x: [0, -140, 0], y: [0, 40, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24, filter: "blur(8px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.8, delay, ease: [0.2, 0.7, 0.2, 1] as const },
});

export function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const onFail = useRef(() => setFailed(true)).current;
  useHlsVideo(videoRef, onFail);

  return (
    <section className="relative overflow-hidden">
      <div className="relative z-20 mx-auto flex max-w-6xl flex-col items-center px-4 pt-36 text-center md:pt-44">
        <motion.a
          href="#products"
          {...rise(0)}
          className="mb-8 inline-flex items-center gap-3 rounded-full border border-white/10 bg-[rgba(28,27,36,0.15)] py-1.5 pr-4 pl-1.5 backdrop-blur-md"
        >
          <span className="relative flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-[#FA93FA] via-[#C967E8] to-[#983AD6] shadow-[0_0_16px_rgba(201,103,232,0.7)]">
            <Zap className="size-3.5 fill-white text-white" />
          </span>
          <span className="text-sm text-white/70">Now piloting with partners</span>
        </motion.a>

        <motion.h1
          {...rise(0.15)}
          className="bg-gradient-to-br from-white via-white to-[#C967E8] bg-clip-text pb-2 text-5xl leading-[1.05] font-semibold tracking-tight text-transparent md:text-7xl lg:text-[80px]"
        >
          Transact with crypto assets,
          <br />
          settled in local currency.
        </motion.h1>

        <motion.p {...rise(0.3)} className="mt-6 max-w-2xl text-base text-white/80 md:text-lg">
          Arus is the transaction layer that converts crypto assets at licensed exchanges and delivers rupiah or local currency to any bank account or e-wallet.
        </motion.p>

        <motion.div {...rise(0.45)} className="mt-10 rounded-full border border-white/10 bg-white/5 p-1.5 backdrop-blur-md">
          <a
            href={CONTACT}
            className="group inline-flex items-center gap-3 rounded-full bg-white py-2 pr-2 pl-6 font-medium text-black transition-transform hover:scale-[1.02]"
          >
            Book a demo
            <span className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-[#FA93FA] via-[#C967E8] to-[#983AD6]">
              <ArrowRight className="size-4 text-white transition-transform group-hover:translate-x-0.5" />
            </span>
          </a>
        </motion.div>
      </div>

      <div className="relative z-10 -mt-[150px] w-full">
        {failed ? <Aurora /> : <video ref={videoRef} className="block h-auto w-full mix-blend-screen" autoPlay muted loop playsInline />}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#010101] via-transparent to-[#010101]" />
      </div>

      <div className="relative z-20 border-t border-white/5 bg-black/20 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-8 md:flex-row md:gap-10">
          <p className="shrink-0 text-sm text-white/60 md:border-r md:border-white/10 md:pr-10">Moves value across</p>
          <InfiniteSlider gap={56} speed={40} speedOnHover={15} className="w-full [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
            {RAILS.map((r) => (
              <span key={r} className="text-lg font-medium whitespace-nowrap text-white/80">
                {r}
              </span>
            ))}
          </InfiniteSlider>
        </div>
      </div>
    </section>
  );
}
