import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useInView, useReducedMotion } from "framer-motion";

// Text effects: honey drip, gooey stretch, word drum, rotating badge, gooey ball / slime swap, text on a path.
// The goo ones share one SVG filter (mounted once by <GooDefs/>): it blurs shapes together and sharpens the
// alpha back, so touching shapes melt into one blob; the crisp glyphs are drawn back over it.
export function GooDefs() {
  // three strengths: light for headings (letter holes stay open), medium for the ball/slime, strong for huge text
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
      {[["goo", 1.6], ["goo-md", 2.6], ["goo-lg", 4.5]].map(([id, blur]) => (
        <filter key={id} id={id} x="-20%" y="-30%" width="140%" height="260%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="blur" />
          <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" result="goo" />
          <feComposite in="SourceGraphic" in2="goo" operator="over" />
        </filter>
      ))}
    </svg>
  );
}

// letters of `text`; those at `drips` get a honey strand + falling drop, `ids` puts an id on a letter
function letters(text, drips = [], ids = {}) {
  return [...text].map((ch, i) =>
    drips.includes(i) && ch.trim() ? (
      <span key={i} id={ids[i]} className="drip-l">
        {ch}
        <span className="drip" style={{ animationDelay: `-${(i * 1.3) % 3.6}s` }} />
      </span>
    ) : (
      <span key={i} id={ids[i]}>{ch}</span>
    ),
  );
}

// Honey drip: strands grow from a few letters, drops break off and fall. Color = the text's color.
export function Honey({ text, drips = [1, 3, 5], ids, className = "" }) {
  return (
    <span className={`honey ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{letters(text, drips, ids)}</span>
    </span>
  );
}

// Gooey stretch: the word pulls apart in the middle on a sticky strand, snaps to a dot, then closes again.
export function Stretch({ text, drips = [], className = "" }) {
  const reduce = useReducedMotion();
  const k = Math.ceil(text.length / 2);
  const t = { duration: 2.6, times: [0, 0.35, 0.5, 0.62, 1], repeat: Infinity, ease: "easeInOut" };
  const go = (sign) => (reduce ? {} : { x: [0, 0.55, 0.75, 0.75, 0].map((v) => `${sign * v}em`) });
  return (
    <span className={`honey honey-lg relative inline-flex items-center ${className}`}>
      <span className="sr-only">{text}</span>
      <motion.span aria-hidden="true" className="relative" animate={go(-1)} transition={t}>
        {letters(text.slice(0, k), drips.filter((i) => i < k))}
      </motion.span>
      {!reduce && (
        <motion.span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current"
          animate={{ width: ["0em", "1.7em", "0.28em", "0.28em", "0em"], height: ["0em", "0.16em", "0.28em", "0.28em", "0em"] }}
          transition={t}
        />
      )}
      <motion.span aria-hidden="true" className="relative" animate={go(1)} transition={t}>
        {letters(text.slice(k), drips.filter((i) => i >= k).map((i) => i - k))}
      </motion.span>
    </span>
  );
}

// a counter that ticks every `every` ms (stopped under reduced motion)
function useTick(every, enabled = true) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduce || !enabled) return;
    const id = setInterval(() => setN((v) => v + 1), every);
    return () => clearInterval(id);
  }, [every, reduce, enabled]);
  return n;
}

// Word drum: the words roll past like a drum; the current one sits in a soft highlight, its neighbours faint.
export function WordDrum({ words, every = 1800, className = "" }) {
  const n = useTick(every);
  const at = (i) => words[((i % words.length) + words.length) % words.length];
  return (
    <span className={`relative inline-grid align-bottom ${className}`} style={{ perspective: 500 }}>
      <span className="sr-only">{words.join(", ")}</span>
      {words.map((w) => (
        <span key={w} aria-hidden="true" className="invisible col-start-1 row-start-1 px-2">{w}</span>
      ))}
      <span aria-hidden="true" className="col-start-1 row-start-1 rounded-md bg-accent-fill/15" />
      <AnimatePresence initial={false}>
        {[n - 1, n, n + 1].map((i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            className="col-start-1 row-start-1 px-2 text-accent whitespace-nowrap"
            initial={{ y: "200%", opacity: 0, rotateX: -60 }}
            animate={{ y: `${(i - n) * 100}%`, opacity: i === n ? 1 : 0.25, scale: i === n ? 1 : 0.8, rotateX: (n - i) * 40 }}
            exit={{ y: "-200%", opacity: 0, rotateX: 60 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
          >
            {at(i)}
          </motion.span>
        ))}
      </AnimatePresence>
    </span>
  );
}

// Rotating badge: text runs round a circle that keeps turning, an arrow in the middle.
export function RotatingBadge({ text = "SCROLL DOWN • SCROLL DOWN • ", className = "", ...rest }) {
  return (
    <a className={`rotating-badge relative grid place-items-center rounded-full ${className}`} aria-label="Scroll down" {...rest}>
      <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 w-full h-full badge-spin">
        <path id="badge-ring" d="M50 50 m-37 0 a37 37 0 1 1 74 0 a37 37 0 1 1 -74 0" fill="none" />
        <text fontSize="10" fontWeight="700" fill="currentColor" letterSpacing="1">
          <textPath href="#badge-ring" textLength={2 * Math.PI * 37 - 2} lengthAdjust="spacing">{text}</textPath>
        </text>
      </svg>
      <span aria-hidden="true" className="text-accent text-2xl leading-none">↓</span>
    </a>
  );
}

// Gooey swap: words change with a ball shot into the word ("ball") or a slime blob wiping across ("slime").
// Runs on its own timer, or follows `index` when it's given (e.g. a click-to-cycle control).
export function GooSwap({ words, index, mode = "ball", every = 2400, className = "" }) {
  const n = useTick(every, index === undefined);
  const i = index ?? n;
  const word = words[i % words.length];
  const [start] = useState(i);
  const moved = i !== start; // no ball/blob on first show, only on a change
  return (
    <span className={`honey honey-md relative inline-grid place-items-center ${className}`}>
      <span className="sr-only">{word}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={i}
          aria-hidden="true"
          className="col-start-1 row-start-1 whitespace-nowrap"
          initial={mode === "ball" ? { opacity: 0, scale: 0.4 } : { opacity: 0 }}
          animate={{ opacity: 1, scale: 1, transition: { duration: 0.35, delay: mode === "ball" ? 0 : 0.2 } }}
          exit={mode === "ball" ? { opacity: 0, scale: 1.25, transition: { duration: 0.2 } } : { opacity: 0, transition: { duration: 0.15 } }}
        >
          {word}
        </motion.span>
      </AnimatePresence>
      {moved && mode === "ball" && (
        // the ball arrives from the left as the word changes and melts into it
        <motion.span
          key={`b${i}`}
          aria-hidden="true"
          className="absolute top-1/2 w-[0.6em] h-[0.6em] -mt-[0.3em] rounded-full bg-current"
          initial={{ left: "-60%", scale: 1, opacity: 1 }}
          animate={{ left: ["-60%", "45%", "45%"], scale: [0.8, 1.3, 0] }}
          transition={{ duration: 0.55, times: [0, 0.55, 1], ease: "easeIn" }}
        />
      )}
      {moved && mode === "slime" && (
        // a blob sweeps across, covering the old word and wiping off to reveal the new one
        <motion.span
          key={`s${i}`}
          aria-hidden="true"
          className="absolute top-1/2 h-[1.15em] -mt-[0.575em] rounded-full bg-current"
          initial={{ left: "-5%", width: "0%" }}
          animate={{ left: ["-5%", "-5%", "105%"], width: ["0%", "110%", "0%"] }}
          transition={{ duration: 0.7, times: [0, 0.4, 1], ease: "easeInOut" }}
        />
      )}
    </span>
  );
}

// Text on a path: a swoosh line draws itself, the text rides in along it.
export function Swoosh({ text, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const reduce = useReducedMotion();
  const show = inView || reduce;
  return (
    <svg ref={ref} viewBox="0 0 600 150" role="img" aria-label={text} className={className}>
      <motion.path
        id="swoosh-path"
        d="M10 125 C140 30 250 150 370 80 S540 10 590 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        className="text-accent"
        initial={{ pathLength: 0, opacity: 0.7 }}
        animate={show ? { pathLength: 1, opacity: 0.7 } : {}}
        transition={{ duration: 1.4, ease: "easeInOut" }}
      />
      <text dy="-10" fontSize="38" fontWeight="800" fill="currentColor" className="font-sans">
        <motion.textPath
          href="#swoosh-path"
          initial={{ startOffset: "100%" }}
          animate={show ? { startOffset: "22%" } : {}}
          transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        >
          {text}
        </motion.textPath>
      </text>
    </svg>
  );
}
