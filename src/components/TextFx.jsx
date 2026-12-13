import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useInView, useReducedMotion } from "framer-motion";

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

export function WordSwap({ words, index, every = 2400, className = "" }) {
  const tick = useTick(every, index === undefined);
  const reduce = useReducedMotion();
  const word = words[(index ?? tick) % words.length];
  return (
    <span className={`inline-grid whitespace-nowrap ${className}`}>
      {words.map((label) => (
        <span key={label} aria-hidden="true" className="invisible col-start-1 row-start-1">{label}</span>
      ))}
      <motion.span key={word} className="col-start-1 row-start-1"
        initial={reduce ? false : { opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: "easeOut" }}>
        {word}
      </motion.span>
    </span>
  );
}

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
