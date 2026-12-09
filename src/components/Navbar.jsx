import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import ThemeToggle from "./ThemeToggle";

const links = ["Home", "About", "Experience", "Certificates", "Strengths", "Projects", "Contact"];

export default function Navbar() {
  const [active, setActive] = useState("Home");
  const [scrolled, setScrolled] = useState(false);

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

  const scrollTo = (id) => {
    const el = document.getElementById(id.toLowerCase());
    if (el) el.scrollIntoView({ behavior: "smooth" });
    setActive(id);
  };

  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4 transition-all duration-300 ${
        scrolled ? "bg-black/80 backdrop-blur-md border-b border-white/5" : "bg-transparent"
      }`}
    >
      <button
        className="font-mono text-accent text-xl font-bold tracking-wider cursor-pointer select-none"
        onClick={() => scrollTo("home")}
      >
        DHAIRYA
      </button>

      <div className="flex items-center gap-8">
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
      </div>
    </motion.nav>
  );
}
