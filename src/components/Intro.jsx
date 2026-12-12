import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Stretch } from "./TextFx";

// Two windows side by side (stacked on phones): the left says "Dhairya" around the world, the right
// stretches DHAIRYA apart with honey dripping off it. Then they slide apart like doors onto the page.
const NAMES = ["Dhairya", "धैर्य", "ダイリヤ", "தைரியா", "ধৈর্য", "Дхайрья", "다이리야", "Dhairya"];
const STEP = 280; // ms per name
const HOLD = 700; // ms both windows rest on the last name before the doors open
const DOORS = 0.7; // s

// First visit only (a one-time moment can take its time, a repeat one shouldn't); never with reduced motion.
const firstVisit = () => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try { return !localStorage.getItem("intro-seen"); } catch { return false; }
};

function Window({ title, children }) {
  return (
    <div className="h-full flex flex-col rounded-2xl overflow-hidden border border-white/10 bg-surface-1 shadow-2xl">
      <div className="flex items-center gap-2 px-4 py-2.5 bg-surface-4 border-b border-white/5">
        <span className="w-3 h-3 rounded-full bg-red-500" />
        <span className="w-3 h-3 rounded-full bg-yellow-400" />
        <span className="w-3 h-3 rounded-full bg-green-400" />
        <span className="ml-2 text-xs text-white/40 font-mono">{title}</span>
      </div>
      <div className="flex-1 grid place-items-center overflow-hidden">{children}</div>
    </div>
  );
}

export default function Intro() {
  const [open, setOpen] = useState(firstVisit);
  const [i, setI] = useState(0);
  const [wide] = useState(() => matchMedia("(min-width: 768px)").matches); // side by side vs stacked
  const last = i >= NAMES.length - 1;

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) return;
    document.documentElement.classList.add("intro-done"); // starts entrance-only effects (e.g. the name highlight)
    try { localStorage.setItem("intro-seen", "1"); } catch { /* storage blocked */ }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => (last ? setOpen(false) : setI(i + 1)), last ? HOLD : STEP);
    return () => clearTimeout(t);
  }, [open, i, last]);

  // each half slides off its own side: left/right on desktop, up/down on phones
  const door = (sign) => ({
    exit: { [wide ? "x" : "y"]: `${sign * 105}%`, transition: { duration: DOORS, ease: [0.76, 0, 0.24, 1] } },
  });

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="intro"
          role="status"
          aria-label="Dhairya"
          className="fixed inset-0 z-[100] flex flex-col md:flex-row select-none"
          exit={{ opacity: 1, transition: { duration: DOORS } }}
        >
          <motion.div variants={door(-1)} exit="exit" className="flex-1 bg-surface p-3 md:p-5 md:pr-2.5">
            <Window title="hello.lang">
              <AnimatePresence mode="wait">
                <motion.span
                  key={i}
                  aria-hidden="true"
                  className="text-white font-sans font-bold text-4xl md:text-6xl"
                  initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.12 } }}
                  exit={{ opacity: 0, y: -10, filter: "blur(6px)", transition: { duration: 0.1 } }}
                >
                  {NAMES[i]}
                </motion.span>
              </AnimatePresence>
            </Window>
          </motion.div>
          <motion.div variants={door(1)} exit="exit" className="flex-1 bg-surface p-3 md:p-5 md:pl-2.5">
            <Window title="dhairya.honey">
              <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 18 }}>
                <Stretch text="DHAIRYA" drips={[1, 4, 6]} className="text-accent font-sans font-extrabold tracking-tight text-[2.6rem] md:text-8xl" />
              </motion.div>
            </Window>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
