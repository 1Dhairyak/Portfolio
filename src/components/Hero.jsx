import { useEffect, useRef } from "react";
import { motion, animate, useInView, useMotionValue, useTransform, useReducedMotion } from "framer-motion";
import { FaLinkedin, FaGithub, FaInstagram, FaDownload } from "react-icons/fa";
import profileImg from "../assets/profile.jpg";
import { RotatingBadge } from "./TextFx";

const stats = [
  { value: "10+", label: "Projects Shipped" },
  { value: "4+", label: "Years Coding" },
  { value: "22+", label: "Certificates" },
  { value: "2", label: "Cloud Platforms" },
];

const socials = [
  { icon: <FaLinkedin size={20} />, href: "https://www.linkedin.com/in/dhairya153/", label: "LinkedIn" },
  { icon: <FaGithub size={20} />, href: "https://github.com/1Dhairyak", label: "GitHub" },
  { icon: <FaInstagram size={20} />, href: "https://www.instagram.com/dhairya_68/", label: "Instagram" },
];

const OUT = [0.16, 1, 0.3, 1];

// "22+" counts up from 0 the first time it's on screen and the intro is gone. Reserved width + tabular
// digits so nothing shifts while it counts.
function CountUp({ value }) {
  const [, num, suffix] = value.match(/(\d+)(.*)/);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => Math.round(v) + suffix);

  useEffect(() => {
    if (!inView) return;
    const root = document.documentElement;
    let ctl;
    const go = () => (reduce ? mv.set(+num) : (ctl = animate(mv, +num, { duration: 1.1, ease: OUT })));
    if (root.classList.contains("intro-done")) go();
    const mo = new MutationObserver(() => root.classList.contains("intro-done") && (mo.disconnect(), go()));
    if (!root.classList.contains("intro-done")) mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => { mo.disconnect(); ctl?.stop(); };
  }, [inView, reduce, num, mv]);

  return <motion.span ref={ref} className="inline-block tabular-nums" style={{ minWidth: `${value.length}ch` }}>{text}</motion.span>;
}

export default function Hero() {
  return (
    <section id="profile" className="profile-hero relative -mt-[100vh] min-h-screen flex items-center justify-center z-20 px-6 sm:px-8 pt-28 pb-24 md:py-24">
      <div className="max-w-5xl w-full mx-auto flex flex-col md:flex-row items-center justify-center gap-9 lg:gap-20">
        <motion.div initial={{ x: -60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.5, delay: 0.1, ease: OUT }} className="flex-shrink-0">
          <div className="bg-surface-5 rounded-xl overflow-hidden border border-white/10 shadow-2xl w-[min(18rem,85vw)] lg:w-80">
            <div className="flex items-center gap-2 px-4 py-2.5 bg-surface-6 border-b border-white/5">
              <span className="w-3 h-3 rounded-full bg-red-500" />
              <span className="w-3 h-3 rounded-full bg-yellow-400" />
              <span className="w-3 h-3 rounded-full bg-green-400" />
              <span className="ml-2 text-xs text-white/65 font-mono">Profile.jpg — Dhairya</span>
            </div>
            <img src={profileImg} alt="Dhairya" className="w-full aspect-square object-cover" style={{ maxHeight: "320px" }} loading="eager" decoding="sync" />
            <div className="px-4 py-3 font-mono text-sm text-accent">
              <span className="text-white/65">$ </span>./Profile.jpg Loaded Successfully<span className="animate-pulse">|</span>
            </div>
          </div>
        </motion.div>
        <motion.div initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.5, delay: 0.2, ease: OUT }} className="text-center md:text-left min-w-0">
          <p className="font-mono text-accent text-sm mb-3 tracking-widest uppercase">Console.Log("Hello World")</p>
          <h1 className="font-sans font-extrabold text-[clamp(2.15rem,10vw,3.5rem)] md:text-[clamp(2.7rem,5.6vw,5rem)] text-white mb-3 leading-tight">I’m <span className="text-accent hl-name"><span id="hero-d" className="inline-block leading-none">D</span>hairya</span></h1>
          <p className="text-white/60 text-lg font-sans mb-8">Full-Stack &amp; Backend Developer</p>
          <div className="flex gap-4 justify-center md:justify-start mb-8">
            {socials.map(({ icon, href, label }) => (
              <div key={label} className="relative group">
                <a href={href} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full border-2 border-accent text-accent flex items-center justify-center hover:bg-accent-fill hover:text-on-accent transition-[color,background-color,box-shadow,transform] duration-150 hover:scale-110 active:scale-95 hover:shadow-[0_0_20px_rgba(0,255,157,0.5)]">
                  {icon}
                </a>
                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] font-mono text-accent/80 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200">{label}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-4 flex-wrap justify-center md:justify-start mb-10">
            <a href="#projects" onClick={(e) => { e.preventDefault(); document.getElementById("projects")?.scrollIntoView({ behavior: "auto" }); }} className="arrow-btn inline-flex items-center gap-2 bg-accent-fill text-on-accent font-bold px-7 py-3 rounded-full hover:bg-accent-fill/80 transition-[background-color,transform] duration-150 active:scale-[0.97] font-mono text-sm">View Projects →</a>
            <a href="/Dhairya_Kumar_CV.pdf" download className="arrow-btn inline-flex items-center gap-2 border-2 border-accent text-accent font-bold px-7 py-3 rounded-full hover:bg-accent-fill hover:text-on-accent transition-[color,background-color,transform] duration-150 active:scale-[0.97] font-mono text-sm"><FaDownload size={14} />Download CV</a>
          </div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.35, ease: OUT }} className="grid grid-cols-2 sm:grid-cols-4 gap-4 border border-white/10 rounded-xl p-4 bg-card">
            {stats.map(({ value, label }) => (
              <div key={label} className="text-center">
                <p className="text-accent font-bold text-2xl font-mono"><CountUp value={value} /></p>
                <p className="text-white/70 text-xs font-sans mt-0.5 leading-tight">{label}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
      <RotatingBadge
        href="#about"
        onClick={(e) => { e.preventDefault(); document.getElementById("about")?.scrollIntoView({ behavior: "auto" }); }}
        className="hidden xl:grid absolute bottom-6 right-8 w-24 h-24 bg-surface-1 text-white border border-white/10 shadow-lg"
      />
    </section>
  );
}