import { createRoot } from "react-dom/client";
import LogoMark from "./LogoMark";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ThemeToggle from "./ThemeToggle";

const links = ["Home", "About", "Experience", "Certificates", "Shipped", "Strengths", "Projects", "Contact"];
const OUT = [0.16, 1, 0.3, 1];
const IN = [0.7, 0, 0.84, 0];
// hamburger lines → X: top and bottom lines meet in the middle (5px gap + 2px line = 7px) and turn
const burger = [{ rotate: 45, y: 7 }, { opacity: 0, scaleX: 0 }, { rotate: -45, y: -7 }];

// The D mark (intro, nav cover); `full` spells the navbar wordmark "DHAIRYA."
export function Logo({ full = false, className = "" }) {
  return (
    <span className={`font-sans font-extrabold tracking-tighter text-white leading-none ${className}`}>
      {full ? <>DHAIRYA<span className="text-accent">.</span></> : <LogoMark className="flip-fg w-[1em] h-[1em]" />}
    </span>
  );
}

// Nav jump: an accent circle grows from the clicked link to cover the screen, the page jumps
// underneath, then the cover lifts away. Jumps directly with reduced motion.
let destination = null;
function circleTo(el, x, y) {
  if (destination) { destination = el; return; }
  if (!el.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.scrollIntoView({ behavior: "instant" });
    return;
  }
  destination = el;
  const cover = document.createElement("div");
  cover.className = "fixed inset-0 z-[90] flex items-center justify-center bg-accent-fill pointer-events-none";
  const root = createRoot(cover);
  root.render(<LogoMark className="flip-fg nav-mark w-[140px] h-[140px]" />);
  document.body.appendChild(cover);
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  cover
    .animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 340, easing: "cubic-bezier(0.76,0,0.24,1)", fill: "forwards" })
    .finished.then(() => {
      destination.scrollIntoView({ behavior: "instant" });
      destination = null;
      return cover.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-4%)" }], {
        duration: 300, delay: 55, easing: "cubic-bezier(0.22,1,0.36,1)", fill: "forwards",
      }).finished;
    })
    .finally(() => {
      root.unmount();
      cover.remove();
    });
}

export default function Navbar() {
  const [active, setActive] = useState("Home");
  const [menu, setMenu] = useState(false);

  // Scroll spy: the section crossing the middle of the screen is the active link
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id === "skills" ? "About" : links.find((l) => l.toLowerCase() === e.target.id))),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    [...links, "Skills"].forEach((l) => { const el = document.getElementById(l.toLowerCase()); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  // phone menu open: Escape closes it
  useEffect(() => {
    if (!menu) return;
    const desktop = matchMedia("(min-width: 900px)");
    const closeMenu = () => setMenu(false);
    const onKey = (e) => e.key === "Escape" && closeMenu();
    desktop.addEventListener("change", closeMenu);
    addEventListener("keydown", onKey);
    return () => {
      desktop.removeEventListener("change", closeMenu);
      removeEventListener("keydown", onKey);
    };
  }, [menu]);

  const scrollTo = (id, e) => {
    const el = document.getElementById(id.toLowerCase());
    if (el) {
      const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
      circleTo(el, left + width / 2, top + height / 2);
    }
    setActive(id);
    setMenu(false);
  };

  return (
    // positioning lives on this wrapper: the nav's own transform belongs to its entrance animation
    <div className="fixed top-4 inset-x-4 z-50 flex justify-center pointer-events-none">
      <motion.nav
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.35, ease: OUT }}
        className="pointer-events-auto w-full min-[900px]:w-auto flex items-center justify-between gap-4 lg:gap-6 pl-5 pr-2 py-1.5 rounded-full bg-surface-1/95 border border-white/10 shadow-lg"
      >
        <button aria-label="Dhairya, back to top" className="cursor-pointer select-none" onClick={(e) => scrollTo("Home", e)}>
          <Logo full className="text-xl" />
        </button>

        <div className="flex items-center gap-2 min-[900px]:gap-5">
          <ul className="hidden min-[900px]:flex items-center gap-3 lg:gap-5">
            {links.map((link) =>
              link === "Contact" ? (
                <li key={link}>
                  <button
                    onClick={(e) => scrollTo(link, e)}
                    aria-current={active === link ? "true" : undefined}
                    className="arrow-btn font-sans text-sm font-semibold px-4 py-2 rounded-full bg-accent-fill text-on-accent hover:brightness-110 transition-[filter] duration-150"
                  >
                    {link}
                  </button>
                </li>
              ) : (
                <li key={link}>
                  <button
                    onClick={(e) => scrollTo(link, e)}
                    aria-current={active === link ? "true" : undefined}
                    className={`font-sans text-sm tracking-wide transition-colors duration-150 relative group ${
                      active === link ? "text-accent" : "text-white/60 hover:text-white"
                    }`}
                  >
                    {link}
                    {active === link ? (
                      // one underline that slides from link to link (object constancy) instead of blinking between them
                      <motion.span layoutId="nav-underline" transition={{ type: "spring", stiffness: 500, damping: 40 }} className="absolute -bottom-1 left-0 right-0 h-0.5 bg-accent-fill" />
                    ) : (
                      <span className="absolute -bottom-1 left-0 h-0.5 w-0 bg-accent-fill/50 transition-[width] duration-200 ease-out group-hover:w-full" />
                    )}
                  </button>
                </li>
              )
            )}
          </ul>
          <ThemeToggle />
          {/* phones: 44px menu button, the lines morph into an X */}
          <button
            onClick={() => setMenu((m) => !m)}
            aria-label={menu ? "Close menu" : "Open menu"}
            aria-expanded={menu}
            aria-controls="mobile-menu"
            className="min-[900px]:hidden w-11 h-11 flex flex-col items-center justify-center gap-[5px] text-white/80"
          >
            {burger.map((open, i) => (
              <motion.span
                key={i}
                className="block w-5 h-0.5 rounded-full bg-current"
                initial={false}
                animate={menu ? open : { rotate: 0, y: 0, opacity: 1, scaleX: 1 }}
                transition={{ duration: 0.2, ease: [0.65, 0, 0.35, 1] }}
              />
            ))}
          </button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {menu && (
          <>
            {/* tap outside closes; light scrim so the page reads as "behind" the menu */}
            <motion.button
              key="scrim"
              aria-label="Close menu"
              tabIndex={-1}
              onClick={() => setMenu(false)}
              className="min-[900px]:hidden pointer-events-auto fixed inset-0 -z-10 bg-black/50 cursor-default"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.2 } }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
            />
            {/* grows from the button's corner (origin awareness), opens in 220ms, closes in 120ms */}
            <motion.ul
              key="menu"
              id="mobile-menu"
              className="min-[900px]:hidden pointer-events-auto absolute left-0 right-0 top-full mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto p-2 rounded-2xl bg-surface-1 border border-white/10 shadow-2xl"
              style={{ transformOrigin: "top right" }}
              initial="hidden"
              animate="shown"
              exit="gone"
              variants={{
                hidden: { opacity: 0, scale: 0.95, y: -8 },
                shown: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.22, ease: OUT, staggerChildren: 0.03 } },
                gone: { opacity: 0, scale: 0.97, y: -6, transition: { duration: 0.12, ease: IN } },
              }}
            >
              {links.map((link) => (
                <motion.li key={link} variants={{ hidden: { opacity: 0, y: -4 }, shown: { opacity: 1, y: 0, transition: { duration: 0.18, ease: OUT } } }}>
                  <button
                    onClick={(e) => scrollTo(link, e)}
                    aria-current={active === link ? "true" : undefined}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-sans text-base text-left transition-colors duration-150 ${
                      active === link ? "text-accent bg-accent-fill/10" : "text-white/70 active:bg-white/5"
                    }`}
                  >
                    {link}
                    {active === link && <span className="w-1.5 h-1.5 rounded-full bg-accent-fill" />}
                  </button>
                </motion.li>
              ))}
            </motion.ul>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
