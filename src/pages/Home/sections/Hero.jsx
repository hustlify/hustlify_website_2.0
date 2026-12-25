import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const VIDEO_URL = "https://www.youtube.com/embed/YqDEOWI7qZc?si=2SN33QeDQEgNMccD&autoplay=1";
const RING_DOTS = 96;

// Where the emblem sits inside the hero (container px). Must match the loader ring's CSS position below.
const MOBILE_FOCUS_Y = 150;
function getFocus(w, h) {
  if (w >= 1024) return { cx: w * 0.73, cy: h * 0.5, w: w * 0.5, h: h * 0.78 };
  return { cx: w / 2, cy: MOBILE_FOCUS_Y, w: w * 0.94, h: 260 };
}

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.7 0 0 0 -0.6'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const TILT_HINT = { ask: "Tap the emblem to tilt it", on: "Tilt your phone" };

const fadeUp = (delay) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] },
});

function LoaderRing({ progress, failed }) {
  const pct = Math.round(progress * 100);
  return (
    <div
      role="progressbar"
      aria-label="Loading the Hustlify emblem"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className="absolute left-1/2 top-[150px] lg:left-[73%] lg:top-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] h-[220px] grid place-items-center"
    >
      <svg viewBox="-110 -110 220 220" className="absolute inset-0 overflow-visible" aria-hidden="true">
        {Array.from({ length: RING_DOTS }, (_, i) => {
          const a = (i / RING_DOTS) * Math.PI * 2 - Math.PI / 2;
          const on = i / RING_DOTS < progress;
          return (
            <circle
              key={i}
              cx={(92 * Math.cos(a)).toFixed(2)}
              cy={(92 * Math.sin(a)).toFixed(2)}
              r={on ? 2.2 : 1.6}
              className="transition-all duration-300"
              fill={on ? "#f5d98a" : "rgba(245,217,138,0.18)"}
            />
          );
        })}
      </svg>
      <div className="text-center">
        <div className="text-3xl font-semibold tabular-nums text-yellow-100">
          {failed ? "—" : String(pct).padStart(3, "0")}
        </div>
        <div className="mt-1 text-[10px] uppercase tracking-[0.25em] text-yellow-100/50">
          {failed ? "Emblem unavailable" : "Assembling"}
        </div>
      </div>
    </div>
  );
}

function VideoModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Hustlify video"
    >
      <div className="relative w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="absolute -top-11 right-0 text-sm text-gray-300 hover:text-yellow-200 transition"
        >
          Close ✕
        </button>
        <div className="relative w-full pt-[56.25%] rounded-2xl overflow-hidden ring-1 ring-yellow-200/20 shadow-[0_30px_80px_-20px_rgba(232,184,74,0.35)]">
          <iframe
            className="absolute inset-0 w-full h-full"
            src={VIDEO_URL}
            title="Hustlify Video"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}

const Hero = () => {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tiltState, setTiltState] = useState(null);
  const [videoOpen, setVideoOpen] = useState(false);

  useEffect(() => {
    // three.js loads in its own chunk, so the headline paints before the 3D code arrives.
    let dispose = null, cancelled = false;
    // Start downloading the model now, in parallel with the three.js chunk, instead of after it.
    if (!document.querySelector('link[href="/models/emblem.glb"]')) {
      const link = Object.assign(document.createElement("link"), { rel: "preload", as: "fetch", href: "/models/emblem.glb", crossOrigin: "anonymous" });
      document.head.appendChild(link);
    }
    import("../../../components/emblem/emblemScene")
      .then(({ mountEmblem }) => {
        if (cancelled) return;
        dispose = mountEmblem({
          container: stageRef.current,
          eventTarget: sectionRef.current,
          url: "/models/emblem.glb",
          getFocus,
          onProgress: setProgress,
          onReady: () => setReady(true),
          onError: () => setFailed(true),
          onTiltState: setTiltState,
        });
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative isolate overflow-hidden bg-[#050505] text-white min-h-[calc(100svh-6rem)] lg:min-h-[max(640px,calc(100svh-6rem))]"
    >
      {/* 3D emblem */}
      <div ref={stageRef} className="absolute inset-0" aria-hidden="true" />

      {/* Warm halo behind the emblem, grain, and a fade into the next section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[150px] lg:left-[73%] lg:top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[420px] lg:w-[820px] lg:h-[620px] rounded-full bg-[radial-gradient(closest-side,rgba(232,184,74,0.10),transparent)] mix-blend-screen"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.05] invert" style={{ backgroundImage: GRAIN }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-black" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden lg:block w-[55%] bg-gradient-to-r from-[#050505]/80 to-transparent" />

      {/* Loader */}
      <div className={`pointer-events-none absolute inset-0 transition-opacity duration-500 delay-150 ${ready ? "opacity-0" : "opacity-100"}`}>
        <LoaderRing progress={progress} failed={failed} />
      </div>

      {/* Copy */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-6 md:px-17 px-custom pt-[296px] pb-16 lg:pt-0 lg:pb-0 lg:min-h-[inherit] flex items-end lg:items-center pointer-events-none">
        <div className="max-w-xl space-y-7 pointer-events-auto">
          <motion.p
            {...fadeUp(0.05)}
            className="inline-flex items-center gap-2.5 rounded-full border border-yellow-200/20 bg-yellow-200/[0.06] px-3.5 py-1.5 text-xs sm:text-sm text-yellow-100/90"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-yellow-300 opacity-60 animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-yellow-300" />
            </span>
            Welcome to Hustlify Sales School Pvt Ltd
          </motion.p>

          <motion.h1
            {...fadeUp(0.15)}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.06] tracking-tight"
          >
            Accelerate your career with{" "}
            <span className="text-yellow-200">
              India’s leading sales training
            </span>{" "}
            program.
          </motion.h1>

          <motion.p {...fadeUp(0.25)} className="text-gray-400 text-base sm:text-lg max-w-md leading-relaxed">
            Master elite sales and business growth skills in just 4 months with Hustlify’s intensive program.
          </motion.p>

          <motion.div {...fadeUp(0.35)} className="flex flex-wrap items-center gap-3 sm:gap-4">
            <a
              href="#contact"
              className="group flex items-center bg-white text-black pl-5 pr-1.5 py-1.5 rounded-full font-medium shadow-[0_10px_40px_-10px_rgba(253,224,71,0.45)] hover:scale-[1.03] transition"
            >
              <span className="mr-3">Book a Free Consultation</span>
              <span className="w-9 h-9 flex items-center justify-center rounded-full bg-black text-white transition group-hover:rotate-45">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 7L7 17M17 7H9M17 7V15" />
                </svg>
              </span>
            </a>
            <button
              type="button"
              onClick={() => setVideoOpen(true)}
              className="flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.03] pl-1.5 pr-5 py-1.5 text-gray-200 hover:border-yellow-200/50 hover:text-yellow-100 transition"
            >
              <span className="w-9 h-9 flex items-center justify-center rounded-full bg-yellow-200/10 text-yellow-200">
                <svg viewBox="0 0 24 24" className="w-4 h-4 translate-x-[1px]" fill="currentColor" aria-hidden="true">
                  <path d="M8 5.5v13l11-6.5z" />
                </svg>
              </span>
              Watch our story
            </button>
          </motion.div>

          <motion.ul {...fadeUp(0.45)} className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-sm text-gray-400">
            {["4-month program", "Live sales practice", "Placement support"].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-yellow-300/80" />
                {item}
              </li>
            ))}
          </motion.ul>
        </div>
      </div>

      {/* Interaction hint */}
      <p
        className={`pointer-events-none absolute z-10 left-1/2 lg:left-[73%] -translate-x-1/2 top-[272px] lg:top-auto lg:bottom-10 text-[10px] uppercase tracking-[0.3em] text-yellow-100/40 whitespace-nowrap transition-all duration-700 delay-500 ${
          ready ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
        }`}
      >
        <span className="hidden lg:inline">Move your cursor across the emblem</span>
        <span className="lg:hidden">{TILT_HINT[tiltState] ?? "Tap the emblem"}</span>
      </p>

      <VideoModal open={videoOpen} onClose={() => setVideoOpen(false)} />
    </section>
  );
};

export default Hero;
