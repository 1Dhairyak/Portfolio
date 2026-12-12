import { useEffect, useLayoutEffect, useRef } from "react";
import { motion, useScroll, useSpring, useTransform, useMotionValueEvent, useReducedMotion } from "framer-motion";

const SLICES = 16; // stacked copies of the mark, each a little deeper: the logo's thickness
const NAME_MAX = 0.35; // how strong the faint HAIRYA behind gets
const DETACH = [0.18, 0.45]; // the D leaves the name, spins and grows into the centered logo
const FLY = 0.64; // the hero rises over the stage and the D flies into it
const ease = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const LOGO = "font-sans font-extrabold leading-none tracking-tight text-[clamp(14rem,42vw,32rem)]";

// Opening stage, driven by scroll:
// 1. the 3D D sits exactly on the first letter of DHAIRYA; scrolling brings up the faint HAIRYA
// 2. HAIRYA fades away, then the D detaches: it spins and grows into the centered logo (never over text)
// 3. the hero scrolls up over the stage and the D flies into the "D" of "Dhairya" (#hero-d in Hero),
//    landing exactly on it (same font, size and color) before handing over.
// Two sticky layers share the section: the background (below the hero, which overlaps the last 100vh)
// and the foreground (above it, pointer-events off) so the D passes in front of the hero.
export default function LogoFlip() {
  const ref = useRef(null);
  const fly = useRef(null); // wrapper that carries the move/scale transform
  const ghost = useRef(null); // unrotated copy of the logo D: its resting rect, whatever the spin
  const nameD = useRef(null); // the (invisible) first letter of DHAIRYA: where the D starts
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // wheel ticks arrive as jumps; the spring turns them into a glide
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.0005 });

  const rotateY = useTransform(p, DETACH, [0, 360]); // one full turn while detaching: lands facing front
  const restOpacity = useTransform(p, [0, 0.08, 0.12, 0.2], [0.06, NAME_MAX, NAME_MAX, 0]);
  const roleOpacity = useTransform(p, [0.36, 0.46, FLY, FLY + 0.1], [0, 1, 1, 0]);
  const cueOpacity = useTransform(p, [0, 0.06], [1, 0]);
  const depth = useTransform(p, [DETACH[0], DETACH[0] + 0.08, FLY, FLY + 0.25], [0, 1, 1, 0]); // extrusion only while it's a 3D object
  const accent = useTransform(p, [FLY + 0.05, 0.95], [0, 1]); // the face takes on the hero D's color
  // the stage shrinks to a glow behind the profile picture and the start of the heading
  const mask = useTransform(p, (v) => {
    if (v < FLY) return "none";
    const r = 300 - 250 * ease(Math.min(1, (v - FLY) / (1 - FLY)));
    const x = innerWidth < 768 ? 50 : 32; // the profile picture: centered on phones, left column on desktop
    return `radial-gradient(ellipse ${r}% ${r * 1.15}% at ${x}% 52%, #000 35%, transparent 75%)`;
  });

  // Per frame: move/scale the resting D onto a target glyph by t (0 = at rest in the center, 1 = on target).
  const place = (v) => {
    const wrap = fly.current;
    const heroD = document.getElementById("hero-d");
    if (!wrap || !ghost.current || !nameD.current || !heroD) return;
    const done = v >= 0.999;
    heroD.style.opacity = done ? "1" : "0";
    wrap.style.opacity = done ? "0" : "";

    let target = null;
    let t = 0;
    if (v < DETACH[1]) {
      target = nameD.current;
      t = 1 - ease(clamp01((v - DETACH[0]) / (DETACH[1] - DETACH[0])));
    } else if (v >= FLY) {
      target = heroD;
      t = ease(clamp01((v - FLY) / (1 - FLY)));
    }
    if (!target) {
      wrap.style.transform = "";
      return;
    }
    wrap.style.transform = "none"; // measure at rest
    const W = wrap.getBoundingClientRect();
    const L = ghost.current.getBoundingClientRect();
    const T = target.getBoundingClientRect();
    const s = 1 + (T.height / L.height - 1) * t; // same font both ends: the height ratio is the size ratio
    wrap.style.transformOrigin = `${L.left - W.left}px ${L.top - W.top}px`;
    wrap.style.transform = `translate(${(T.left - L.left) * t}px, ${(T.top - L.top) * t}px) scale(${s})`;
  };
  useMotionValueEvent(p, "change", (v) => !reduce && place(v));

  // place before first paint (no flash of the big centered D), again once the font has loaded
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
    <section ref={ref} id="home" className="relative h-[380vh]">
      {/* background: under the hero */}
      <div className="absolute inset-0">
        <motion.div className="flip-stage sticky top-0 h-screen" style={{ maskImage: mask, WebkitMaskImage: mask }} />
      </div>

      {/* foreground: over the hero, never catches clicks */}
      <div className="absolute inset-0 z-30 pointer-events-none">
        <div className="flip-fg sticky top-0 h-screen overflow-hidden flex items-center justify-center select-none">
          <p aria-hidden="true" className="absolute font-sans font-extrabold tracking-normal leading-none text-[clamp(4rem,15vw,14rem)]">
            <span ref={nameD} className="opacity-0 mr-[0.06em]">D</span>
            <motion.span style={{ opacity: restOpacity }}>HAIRYA</motion.span>
          </p>

          <div ref={fly} className="relative" style={{ willChange: "transform" }}>
            <span ref={ghost} aria-hidden="true" className={`absolute left-0 top-0 invisible ${LOGO}`}>D</span>
            <div style={{ perspective: 1100 }}>
              <motion.div style={{ rotateY, transformStyle: "preserve-3d" }} className={`relative ${LOGO}`}>
                {Array.from({ length: SLICES }, (_, i) => (
                  <motion.span
                    key={i}
                    aria-hidden="true"
                    className="flip-slice absolute inset-0"
                    style={{ transform: `translateZ(${-(i + 1) * 4}px)`, opacity: depth }}
                  >
                    D
                  </motion.span>
                ))}
                <span className="flip-face relative block" role="img" aria-label="Dhairya logo">D</span>
                {/* same glyph in the hero D's color, faded in during the flight */}
                <motion.span aria-hidden="true" className="absolute inset-0 text-accent" style={{ opacity: accent }}>
                  D
                </motion.span>
              </motion.div>
            </div>
          </div>

          <motion.div
            style={{ opacity: roleOpacity }}
            className="absolute inset-x-6 bottom-[12%] flex justify-between font-sans text-xl md:text-4xl font-light tracking-wide leading-tight"
          >
            <span>FULL-STACK<br />DEVELOPER</span>
            <span className="text-right">BACKEND<br />ENGINEER</span>
          </motion.div>

          <motion.span style={{ opacity: cueOpacity }} className="absolute bottom-8 font-mono text-xs tracking-[0.3em]">
            SCROLL
          </motion.span>
        </div>
      </div>
    </section>
  );
}
