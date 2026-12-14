import { useRef } from "react";
import { WordDrum } from "./TextFx";
import { motion, useAnimationFrame, useScroll, useInView, useReducedMotion } from "framer-motion";
import { skills } from "../data/skills";

// One card per skill category (shown twice to fill the ring): a label, one huge word, the first few tools.
const WORDS = { "Back-End": "Spring", "AI & Automation": "Agents", "Front-End": "React", Database: "Postgres", "Cloud / DevOps": "Docker", Testing: "Tests" };
const CARDS = [...Object.entries(skills), ...Object.entries(skills)];
const STEP = 360 / CARDS.length;
const P = 380; // perspective (px): the viewer stands at the ring's center...
const R = 507; // ...with the cards on a ring this far away, so the near-side cards loom large
const SHOW = 72; // cards further round than this are past the viewer's shoulder

const TURN = 330; // degrees the ring turns across the pinned stretch: almost one full lap
const EDGE = 10; // degrees over which a card fades in/out at the cutoff, instead of popping

// "The Skills Deck": cards on the inside of a ring around you. The section pins for 3.5 screens of
// scrolling while the scroll turns the ring, then lets the page move on to Experience.
export default function SkillsDeck() {
  const section = useRef(null);
  const cards = useRef([]);
  const turn = useRef(null); // eased ring angle; null = not placed yet
  const reduce = useReducedMotion();
  const inView = useInView(section, { margin: "200px" });
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });

  // per-frame transforms written straight to the cards (12 elements, no React re-render)
  useAnimationFrame((_, dt) => {
    if (!inView && turn.current !== null) return;
    const target = reduce ? 0 : scrollYProgress.get() * TURN;
    // ease toward the scroll's angle: wheel ticks jump, the ring glides
    const prev = turn.current;
    turn.current = prev === null ? target : prev + (target - prev) * (1 - Math.exp(-dt / 140));
    if (prev !== null && Math.abs(turn.current - prev) < 0.001) return; // settled: nothing to repaint
    cards.current.forEach((el, i) => {
      if (!el) return;
      const a = ((((i * STEP - turn.current) % 360) + 540) % 360) - 180; // angle from straight ahead, in [-180, 180)
      const o = Math.min(1, Math.max(0, (SHOW - Math.abs(a)) / EDGE));
      el.style.opacity = o;
      el.style.visibility = o > 0 ? "visible" : "hidden";
      if (o > 0) el.style.transform = `translateZ(${P}px) rotateY(${a}deg) translateZ(${-R}px)`;
    });
  });

  const toContact = (e) => {
    e.preventDefault();
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section ref={section} className={`relative z-10 ${reduce ? "" : "h-[450vh]"}`}>
      <div className={`${reduce ? "" : "sticky top-0 h-screen"} overflow-hidden flex flex-col pt-24`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="relative z-10 flex flex-col items-center text-center px-6"
      >
        <h2 className="font-sans font-extrabold tracking-tighter text-white text-5xl md:text-6xl">
          The Skills Deck<span className="text-accent">.</span>
        </h2>
        <p className="mt-4 text-white/50 font-sans text-sm md:text-base">Backend, AI, front-end, data, cloud and the testing that holds it together.</p>
        <p className="mt-9 mb-3 text-white font-sans font-bold text-xl md:text-2xl">
          I build <WordDrum words={["backends", "AI agents", "front-ends", "data pipelines", "cloud infra", "test suites"]} />
        </p>
        <a
          href="#contact"
          onClick={toContact}
          className="arrow-btn mt-6 inline-flex items-center gap-3 pl-1.5 pr-6 py-1.5 rounded-xl bg-[#26262b] text-[#ffffff] font-sans font-bold border-2 border-[#111111] shadow-lg"
        >
          <span className="w-10 h-10 rounded-lg bg-accent-fill grid place-items-center">
            <span className="arrow-ico block w-[26px] h-[14px] bg-on-accent" />
          </span>
          Work with me
        </a>
      </motion.div>

      <div className="relative flex-1 min-h-[420px] md:min-h-[460px] -mt-6 overflow-hidden" aria-label="Skill categories">
        <div className="absolute inset-0 origin-center scale-[0.6] sm:scale-[0.8] lg:scale-100" style={{ perspective: P }}>
          {CARDS.map(([label, items], i) => (
            <div
              key={i}
              ref={(el) => (cards.current[i] = el)}
              aria-hidden={i >= CARDS.length / 2 ? "true" : undefined}
              className="absolute left-1/2 top-1/2 -ml-[110px] -mt-[150px] w-[220px] h-[300px] rounded-2xl bg-[#1f1f1f] p-5 flex flex-col overflow-hidden shadow-2xl"
              style={{ visibility: "hidden", backfaceVisibility: "hidden" }}
            >
              <span className="text-[#ffffff] font-sans font-bold text-lg tracking-tight leading-none">{label}</span>
              <span className="mt-2 font-sans font-extrabold tracking-tighter leading-[0.82] text-[64px] break-all text-accent">{WORDS[label] ?? label}</span>
              <span className="mt-auto flex flex-wrap gap-1">
                {items.slice(0, 4).map((s) => (
                  <span key={s.name} className="text-[10px] font-mono text-[#ffffffaa] bg-[#ffffff12] rounded px-1.5 py-0.5">
                    {s.icon} {s.name}
                  </span>
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>
      </div>
    </section>
  );
}
