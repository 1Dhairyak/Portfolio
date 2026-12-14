import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { FaServer, FaMicrochip, FaCode, FaDatabase, FaCloud, FaVial } from "react-icons/fa";
import { skills } from "../data/skills";

const categories = Object.entries(skills);
const icons = [FaServer, FaMicrochip, FaCode, FaDatabase, FaCloud, FaVial];
const words = ["Spring", "Agents", "React", "Postgres", "Docker", "Testing"];

function SkillCard({ category: [label, tools], index, position, reduced }) {
  const Icon = icons[index];
  // A single continuous position drives the fan. Each category crosses the center once.
  const offset = useTransform(position, value => index - value);
  const x = useTransform(offset, d => `${d * 104}%`);
  const y = useTransform(offset, d => 20 * Math.min(3, Math.abs(d)) ** 1.45);
  const rotate = useTransform(offset, d => d * 5);
  const scale = useTransform(offset, [-2, 0, 2], [0.77, 1, 0.77]);
  const opacity = useTransform(offset, [-2.5, -1, 0, 1, 2.5], [0, 0.68, 1, 0.68, 0]);
  return (
    <motion.li className="skill-sheet" style={reduced ? undefined : { x, y, rotate, scale, opacity }}>
      <div className="flex items-center justify-between">
        <Icon className="text-accent text-2xl" aria-hidden="true" />
        <span className="font-mono text-xs text-white/60">0{index + 1} / 0{categories.length}</span>
      </div>
      <h3 className="mt-7 font-mono text-xs text-white/75">{label}</h3>
      <p className="font-extrabold tracking-tighter text-accent text-[2.7rem] leading-tight">{words[index]}</p>
      <div className="flex flex-wrap gap-1.5 mt-auto pt-4">
        {tools.slice(0, 4).map(tool => (
          <span key={tool.name} className="font-mono text-[11px] bg-white/5 text-white/80 px-2 py-1 rounded">{tool.name}</span>
        ))}
      </div>
    </motion.li>
  );
}

export default function SkillsDeck() {
  const section = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  // Keep a whole card centered when the visitor stops between two categories.
  const target = useTransform(scrollYProgress, progress => Math.round(progress * (categories.length - 1)));
  const position = useSpring(target, { stiffness: 235, damping: 30, restDelta: 0.001 });
  return (
    <section id="skills" ref={section} aria-labelledby="skills-title" className={`skill-deck relative z-10 ${reduced ? "is-static" : ""}`}>
      <div className="deck-inner text-center">
        <h2 id="skills-title" className="font-extrabold tracking-tighter text-4xl sm:text-6xl">
          The Skills Deck<span className="text-accent">.</span>
        </h2>
        <ul className="deck-cards">
          {categories.map((category, index) => (
            <SkillCard key={category[0]} {...{ category, index, position, reduced }} />
          ))}
        </ul>
        <a className="arrow-btn inline-flex items-center gap-4 bg-accent-fill text-on-accent px-6 py-3 rounded-full font-mono text-sm font-bold" href="#contact">
          Work with me <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
