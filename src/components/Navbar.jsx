import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ThemeToggle from "./ThemeToggle";

const links = ["Home", "About", "Experience", "Certificates", "Strengths", "Projects", "Contact"];
const OUT = [0.16, 1, 0.3, 1];
const IN = [0.7, 0, 0.84, 0];
// hamburger lines → X: top and bottom lines meet in the middle (5px gap + 2px line = 7px) and turn
const burger = [{ rotate: 45, y: 7 }, { opacity: 0, scaleX: 0 }, { rotate: -45, y: -7 }];

export default function Navbar() {
  const [active, setActive] = useState("Home");
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll spy: the section crossing the middle of the screen is the active link
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(links.find((l) => l.toLowerCase() === e.target.id))),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    links.forEach((l) => { const el = document.getElementById(l.toLowerCase()); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  // phone menu open: Escape closes it
  useEffect(() => {
    if (!menu) return;
    const onKey = (e) => e.key === "Escape" && setMenu(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [menu]);

  const scrollTo = (id) => {
    const el = document.getElementById(id.toLowerCase());
    if (el) el.scrollIntoView({ behavior: "smooth" });
    setActive(id);
    setMenu(false);
  };

  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: OUT }}
      className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-8 py-4 transition-all duration-300 ${
        scrolled || menu ? "bg-black/80 backdrop-blur-md border-b border-white/5" : "bg-transparent"
      }`}
    >
      <button
        className="font-mono text-accent text-xl font-bold tracking-wider cursor-pointer select-none"
        onClick={() => scrollTo("Home")}
      >
        DHAIRYA
      </button>

      <div className="flex items-center gap-3 md:gap-8">
      <ul className="hidden md:flex gap-8">
        {links.map((link) => (
          <li key={link}>
            <button
              onClick={() => scrollTo(link)}
              aria-current={active === link ? "true" : undefined}
              className={`font-sans text-sm tracking-wide transition-colors duration-150 relative group ${
                active === link ? "text-white" : "text-white/60 hover:text-white"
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
        ))}
      </ul>
      <ThemeToggle />
      {/* phones: 44px menu button, the lines morph into an X */}
      <button
        onClick={() => setMenu((m) => !m)}
        aria-label={menu ? "Close menu" : "Open menu"}
        aria-expanded={menu}
        aria-controls="mobile-menu"
        className="md:hidden -mr-2 w-11 h-11 flex flex-col items-center justify-center gap-[5px] text-white/80"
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

      <AnimatePresence>
        {menu && (
          <>
            {/* tap outside closes; light scrim so the page reads as "behind" the menu */}
            <motion.button
              key="scrim"
              aria-label="Close menu"
              tabIndex={-1}
              onClick={() => setMenu(false)}
              className="md:hidden absolute left-0 right-0 top-full h-screen bg-black/50 cursor-default"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.2 } }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
            />
            {/* grows from the button's corner (origin awareness), opens in 220ms, closes in 120ms */}
            <motion.ul
              key="menu"
              id="mobile-menu"
              className="md:hidden absolute right-4 left-4 top-full mt-2 p-2 rounded-2xl bg-surface-1 border border-white/10 shadow-2xl"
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
                    onClick={() => scrollTo(link)}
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
    </motion.nav>
  );
}
