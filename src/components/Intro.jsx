import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const NAMES = ["Dhairya", "धैर्य", "ダイリヤ", "தைரியா", "ধৈর্য", "Дхайрья", "다이리야", "Dhairya"];
const STEP = 245;
const HOLD = 370;
const SEEN_KEY = "intro-seen-v2";

// First visit only (a one-time moment can take its time, a repeat one shouldn't); never with reduced motion.
const firstVisit = () => {
  if (location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try { return !localStorage.getItem(SEEN_KEY); } catch { return false; }
};

export default function Intro() {
  const [open, setOpen] = useState(firstVisit);
  const [i, setI] = useState(0);
  const last = i >= NAMES.length - 1;

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) {
      const skip = (e) => {
        if (e.key === "Tab") e.preventDefault();
        if (e.key === "Escape") setOpen(false);
      };
      window.addEventListener("keydown", skip);
      return () => {
        window.removeEventListener("keydown", skip);
        document.documentElement.style.overflow = "";
      };
    }
    document.documentElement.classList.add("intro-done"); // starts entrance-only effects (e.g. the name highlight)
    try { localStorage.setItem(SEEN_KEY, "1"); } catch { /* storage blocked */ }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => (last ? setOpen(false) : setI(i + 1)), last ? HOLD : STEP);
    return () => clearTimeout(t);
  }, [open, i, last]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="intro"
          role="dialog" aria-modal="true"
          aria-label="Dhairya"
          className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-surface select-none"
          exit={{ y: "-100%", transition: { duration: 0.46, ease: [0.76, 0, 0.24, 1] } }}
        >
          <button type="button" autoFocus onClick={() => setOpen(false)}
            className="absolute z-10 bottom-7 right-7 rounded-full border border-white/25 bg-surface-1 text-white text-sm px-5 py-2.5 hover:text-accent">
            Skip intro →
          </button>
          <motion.span
            key={i}
            aria-hidden="true"
            className="whitespace-nowrap font-sans font-bold text-white text-[clamp(2rem,10vw,6rem)] leading-snug"
            initial={i === 0 ? false : { y: 7, opacity: 0.55 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.12, ease: "easeOut" }}
          >
            {NAMES[i]}
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
