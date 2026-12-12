import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "./Navbar";

// "Dhairya" said around the world, then it settles into the D. mark and the page shows through.
const NAMES = ["Dhairya", "धैर्य", "ダイリヤ", "தைரியா", "ধৈর্য", "Дхайрья", "다이리야", "Dhairya"];
const STEP = 280; // ms per name
const HOLD = 650; // ms the mark stays before the layer fades

// First visit only (a one-time moment can take its time, a repeat one shouldn't); never with reduced motion.
const firstVisit = () => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try { return !localStorage.getItem("intro-seen"); } catch { return false; }
};

export default function Intro() {
  const [open, setOpen] = useState(firstVisit);
  const [i, setI] = useState(0);
  const atMark = i >= NAMES.length;

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) return;
    document.documentElement.classList.add("intro-done"); // starts entrance-only effects (e.g. the name highlight)
    try { localStorage.setItem("intro-seen", "1"); } catch { /* storage blocked */ }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => (atMark ? setOpen(false) : setI(i + 1)), atMark ? HOLD : STEP);
    return () => clearTimeout(t);
  }, [open, i, atMark]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="intro"
          role="status"
          aria-label="Dhairya"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-surface select-none"
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
        >
          <AnimatePresence mode="wait">
            {atMark ? (
              <motion.div
                key="mark"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1, transition: { type: "spring", stiffness: 320, damping: 18 } }}
              >
                <Logo className="text-6xl md:text-7xl" />
              </motion.div>
            ) : (
              <motion.span
                key={i}
                aria-hidden="true"
                className="text-white font-sans font-medium text-xl md:text-2xl"
                initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.12 } }}
                exit={{ opacity: 0, y: -6, filter: "blur(4px)", transition: { duration: 0.1 } }}
              >
                {NAMES[i]}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
