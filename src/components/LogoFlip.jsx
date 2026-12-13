import { useEffect, useLayoutEffect, useRef } from "react";
import { motion, useScroll, useSpring, useTransform, useMotionValueEvent, useReducedMotion } from "framer-motion";

const ease = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const LOGO = "font-sans font-extrabold leading-none tracking-tight text-[length:min(75vw,75vh)]"; // as big as the screen allows: height-bound on desktop, width-bound on phones

// Opening stage: the page loads on the centered 3D D with the two role labels. Scrolling raises the hero
// over the stage and the D flies into the "D" of "Dhairya" (#hero-d in Hero), landing exactly on it
// (same font, size and color) before handing over.
// Two sticky layers share the section: the background (below the hero, which overlaps the last 100vh)
// and the foreground (above it, pointer-events off) so the D passes in front of the hero.
export default function LogoFlip() {
  const ref = useRef(null);
  const fly = useRef(null); // wrapper that carries the move/scale transform
  const ghost = useRef(null); // flat copy of the logo D: its resting rect
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // wheel ticks arrive as jumps; the spring turns them into a glide
  const p = useSpring(scrollYProgress, { stiffness: 320, damping: 36, restDelta: 0.0005 });

  const markOpacity = useTransform(p, [0.24, 0.78], [1, 0]);
  const roleOpacity = useTransform(p, [0, 0.12], [1, 0]);
  const accent = useTransform(p, [0.24, 0.78], [0, 1]); // the face takes on the hero D's color
  // the stage shrinks to a glow behind the profile picture and the start of the heading
  const mask = useTransform(p, (v) => {
    if (v <= 0) return "none";
    const r = 300 - 250 * ease(Math.min(1, v));
    const x = innerWidth < 768 ? 50 : 32; // the profile picture: centered on phones, left column on desktop
    return `radial-gradient(ellipse ${r}% ${r * 1.15}% at ${x}% 52%, #000 35%, transparent 75%)`;
  });

  // Per frame: move/scale the resting D onto the hero's D by t (0 = centered, 1 = on target).
  const place = (v) => {
    const wrap = fly.current;
    const target = document.getElementById("hero-d");
    if (!wrap || !ghost.current || !target) return;
    const done = v >= 0.999;
    target.style.opacity = done ? "1" : "0";
    wrap.style.opacity = done ? "0" : "";
    const t = ease(clamp01(v));
    const L = ghost.current.getBoundingClientRect();
    const T = target.getBoundingClientRect();
    const s = 1 + (T.height / L.height - 1) * t;
    wrap.style.transform = `translate(${(T.left - L.left) * t}px, ${(T.top - L.top) * t}px) scale(${s})`;
  };
  useMotionValueEvent(p, "change", (v) => !reduce && place(v));

  // place before first paint, again once the font has loaded
  useLayoutEffect(() => {
    if (!reduce) place(p.get());
  });
  useEffect(() => {
    if (reduce) return;
    const again = () => place(p.get());
    document.fonts?.ready.then(again);
    addEventListener("resize", again);
    return () => {
      removeEventListener("resize", again);
      const heroD = document.getElementById("hero-d");
      if (heroD) heroD.style.opacity = "";
    };
  }, [reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  // Reduced motion: no pin, no flight; just the end state (the glow behind the hero).
  if (reduce) {
    return (
      <section id="home" className="relative h-screen">
        <div className="flip-stage absolute inset-0" style={{ maskImage: "radial-gradient(ellipse 50% 57% at 32% 52%, #000 35%, transparent 75%)" }} />
      </section>
    );
  }

  return (
    <section ref={ref} id="home" className="relative h-[200vh]">
      {/* background: under the hero */}
      <div className="absolute inset-0">
        <motion.div className="flip-stage sticky top-0 h-screen" style={{ maskImage: mask, WebkitMaskImage: mask }} />
      </div>

      {/* foreground: over the hero, never catches clicks */}
      <div className="absolute inset-0 z-30 pointer-events-none">
        <div className="flip-fg sticky top-0 h-screen overflow-hidden flex items-center justify-center select-none">
          <div aria-hidden="true" className={`relative ${LOGO}`}>
            <span ref={ghost} className="invisible block">D</span>
            <div ref={fly} className="absolute inset-0 origin-top-left">
              <motion.svg viewBox="0 0 400 400" className="absolute inset-0 w-full h-full"
                style={{ opacity: markOpacity }}>
                <defs>
                  <linearGradient id="ribbon" x2="0.8" y2="1">
                    <stop stopColor="#efffff" />
                    <stop offset=".42" stopColor="currentColor" />
                    <stop offset="1" stopColor="var(--flip-side)" />
                  </linearGradient>
                </defs>
                <g style={{ color: "var(--mark)" }}>
                  <path fill="url(#ribbon)" d="M39 35H201a165 165 0 0 1 0 330H39l64-76h98a89 89 0 0 0 0-178h-98Z" />
                  <path fill="currentColor" d="M39 60l76 90v99l-76 90Z" />
                  <path fill="url(#ribbon)" d="M131 159l51 41-51 41 24-41Z" />
                  <path fill="none" stroke="currentColor" strokeWidth="3" d="M135 127h66a73 73 0 0 1 0 146h-66" />
                </g>
              </motion.svg>
              <motion.span className="block text-accent" style={{ opacity: accent }}>D</motion.span>
            </div>
          </div>

          <motion.div
            style={{ opacity: roleOpacity }}
            className="absolute inset-x-6 bottom-[12%] flex justify-between font-sans text-xl md:text-4xl font-light tracking-wide leading-tight"
          >
            <span>FULL-STACK<br />DEVELOPER</span>
            <span className="text-right">BACKEND<br />ENGINEER</span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
