import LogoMark from "./LogoMark";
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

  const lightGlow = useTransform(p, [0, 0.5], [1, 0.1]);
  const markOpacity = useTransform(p, [0.72, 0.91], [1, 0]);
  const roleOpacity = useTransform(p, [0, 0.19], [1, 0]);
  const orbitScale = useTransform(p, [0, 0.32], [1, 1.14]);
  const roleVisibility = useTransform(p, v => v >= 0.19 ? "hidden" : "visible");
  const accent = useTransform(p, [0.78, 0.94], [0, 1]); // the face takes on the hero D's color
  // the stage shrinks to a glow behind the profile picture and the start of the heading
  const mask = useTransform(p, (v) => {
    if (v <= 0) return "none";
    const r = 300 - 250 * ease(Math.min(1, v));
    const x = innerWidth < 768 ? 50 : 32; // the profile picture: centered on phones, left column on desktop
    return `radial-gradient(ellipse ${r}% ${r * 1.15}% at ${x}% 52%, #000 35%, transparent 75%)`;
  });

  // Per frame: move/scale the resting D onto the hero's D by t (0 = centered, 1 = on target).
  // All reads happen before any write, so the browser never has to re-run layout mid-frame.
  const handoff = useRef(null);
  const place = (v) => {
    const wrap = fly.current;
    const target = document.getElementById("hero-d");
    if (!wrap || !ghost.current || !target) return;
    const L = ghost.current.getBoundingClientRect();
    const T = target.getBoundingClientRect();
    const t = ease(clamp01(v));
    const s = 1 + (T.height / L.height - 1) * t;
    wrap.style.transform = `translate3d(${(T.left - L.left) * t}px, ${(T.top - L.top) * t}px, 0) scale(${s})`;
    const done = v >= 0.999;
    if (handoff.current !== done) { // only touch opacity when the hand-off actually flips
      handoff.current = done;
      target.style.opacity = done ? "1" : "0";
      wrap.style.opacity = done ? "0" : "";
    }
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
      handoff.current = null;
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
      <div aria-hidden="true" className="stage-start absolute top-0 h-[15vh] w-px" />
      {/* background: under the hero */}
      <div className="absolute inset-0">
        <motion.div className="flip-stage sticky top-0 h-screen" style={{ "--light-glow": lightGlow, maskImage: mask, WebkitMaskImage: mask }} />
      </div>

      {/* foreground: over the hero, never catches clicks */}
      <div className="absolute inset-0 z-30 pointer-events-none">
        <div className="flip-fg sticky top-0 h-screen overflow-hidden flex items-center justify-center select-none">
          <motion.div aria-hidden="true" className="mark-orbit" style={{ opacity: roleOpacity, scale: orbitScale }}>
            <div className="orbit-track"><i /><i /></div>
            <div className="orbit-ticks" />
          </motion.div>
          <div aria-hidden="true" className={`relative ${LOGO}`}>
            <span ref={ghost} className="invisible block">D</span>
            <div ref={fly} className="absolute inset-0 origin-top-left">
              <LogoMark className="opening-mark absolute inset-0 w-full h-full" style={{ opacity: markOpacity }} />
              <motion.span className="block text-accent" style={{ opacity: accent }}>D</motion.span>
            </div>
          </div>

          <motion.div style={{ opacity: roleOpacity, visibility: roleVisibility }} className="stage-caption">
            <span>Full-stack<br />Developer</span>
            <button type="button" className="stage-scroll"
              aria-label="Scroll to Dhairya’s profile"
              onClick={() => document.getElementById("profile")?.scrollIntoView()}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M10 2v15m-6-6 6 6 6-6" />
              </svg>
            </button>
            <span className="text-right">Backend<br />Engineer</span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
