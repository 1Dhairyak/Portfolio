import { useState, useEffect, useCallback, useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { projects } from "../data/projects";
import { FaGithub, FaExternalLinkAlt, FaYoutube } from "react-icons/fa";

const SLIDE_INTERVAL = 6500;
const arrowCls = "w-11 h-11 rounded-full border border-white/20 text-white/60 hover:border-accent hover:text-accent flex items-center justify-center transition-colors duration-200";

export default function Projects() {
  const [current, setCurrent] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [paused, setPaused] = useState(false);
  const viewport = useRef(null);
  const inView = useInView(viewport);
  const reduced = useReducedMotion();
  const playing = inView && !paused && !hovered && !reduced;

  const next = useCallback(() => {
    setCurrent((c) => (c === projects.length - 1 ? 0 : c + 1));
  }, []);

  const prev = useCallback(() => {
    setCurrent((c) => (c === 0 ? projects.length - 1 : c - 1));
  }, []);

  // Only advance when the visitor can see the carousel and has not interacted.
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(next, SLIDE_INTERVAL);
    return () => clearTimeout(timer);
  }, [next, playing, current]);

  const getIndex = (offset) => (current + offset + projects.length) % projects.length;

  return (
    <section id="projects" ref={viewport} aria-label="Projects" aria-roledescription="carousel"
      onFocusCapture={e => { if (e.target.matches(":focus-visible")) setPaused(true); }}
      onPointerDownCapture={e => { if (!e.target.closest("[data-autoplay]")) setPaused(true); }} className="relative z-10 py-24 px-8">
      <div className="max-w-6xl mx-auto">
        <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center text-4xl font-bold text-white mb-4 font-sans tracking-wide">
          Projects
        </motion.h2>
        <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="text-center text-white/40 font-mono text-sm mb-16">
          Web apps, games and desktop tools
        </motion.p>
        <div className="relative flex items-center justify-center gap-6 min-h-[420px]">
          <div className="hidden xl:block w-64 flex-shrink-0 cursor-pointer opacity-40 scale-90 transition-opacity duration-300 hover:opacity-60" onClick={prev}>
            <motion.div key={getIndex(-1)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <ProjectCard project={projects[getIndex(-1)]} mini />
            </motion.div>
          </div>
          {/* Overlapping grid cells reserve the tallest slide without loading inactive media. */}
          <div className="grid w-full max-w-md flex-shrink-0 overflow-hidden"
            onPointerEnter={e => { if (e.pointerType === "mouse") setHovered(true); }}
            onPointerLeave={() => setHovered(false)}>
            {projects.map((project, index) => {
              const active = index === current;
              return (
                <motion.div key={project.id} inert={!active} aria-hidden={!active}
                  className="col-start-1 row-start-1 min-w-0" style={{ touchAction: "pan-y" }}
                  initial={false}
                  animate={active ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0, x: index > current ? 50 : -50, scale: 0.98 }}
                  transition={active ? { duration: .32, ease: [.16, 1, .3, 1] } : { duration: .12 }}
                  drag={active ? "x" : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.25}
                  onDragEnd={(_, { offset, velocity }) => {
                    if (offset.x < -60 || velocity.x < -500) next();
                    else if (offset.x > 60 || velocity.x > 500) prev();
                  }}>
                  <ProjectCard project={project} main active={active}
                    playing={active && hovered && inView && !reduced} cycling={active && playing} />
                </motion.div>
              );
            })}
          </div>
          <div className="hidden xl:block w-64 flex-shrink-0 cursor-pointer opacity-40 scale-90 transition-opacity duration-300 hover:opacity-60" onClick={next}>
            <motion.div key={getIndex(1)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <ProjectCard project={projects[getIndex(1)]} mini />
            </motion.div>
          </div>
        </div>
        <p className="sr-only" aria-live={paused ? "polite" : "off"}>{projects[current].title}</p>
        <div className="flex items-center justify-center gap-1 sm:gap-4 mt-8">
          <button onClick={prev} aria-label="Previous project" className={arrowCls}>←</button>
          <div className="flex">
            {/* the dot is 8px, the button around it is padded to a real hit area */}
            {projects.map((_, i) => (
              <button key={i} aria-label={`Show project ${i + 1}`} aria-current={i === current ? "true" : undefined} onClick={() => setCurrent(i)} className="group px-1 sm:px-1.5 py-4">
                <span className={`block h-2 rounded-full transition-all duration-300 ${i === current ? "bg-accent-fill w-6" : "bg-white/25 w-2 group-hover:bg-white/50"}`} />
              </button>
            ))}
          </div>
          <button onClick={next} aria-label="Next project" className={arrowCls}>→</button>
          {!reduced && (
            <button type="button" data-autoplay className={arrowCls}
              aria-label={paused ? "Resume slideshow" : "Pause slideshow"}
              onClick={() => setPaused(!paused)}>
              <span aria-hidden="true" className="text-xs">{paused ? "▶" : "❚❚"}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function ProjectCard({ project, main, active, playing, cycling }) {
  const preview = { 1: "jrs", 4: "searchwars", 5: "ballknowledge" }[project.id];
  const images = project.images ?? (project.image ? [project.image] : []);
  const [shot, setShot] = useState(0);

  useEffect(() => {
    if (!cycling || images.length < 2) return;
    const t = setInterval(() => setShot((s) => (s + 1) % images.length), 1500);
    return () => clearInterval(t);
  }, [cycling, images.length]);

  return (
    <div className={`rounded-2xl border overflow-hidden ${main ? "h-full flex flex-col border-accent/30 bg-surface-2 shadow-xl shadow-accent/5" : "border-white/10 bg-card"}`}>
      {main && !active ? <div className="h-[200px]" /> : playing && preview ? (
        <video src={`/sites/${preview}.mp4`} poster={`/sites/${preview}.jpg`}
          muted playsInline autoPlay loop className="w-full h-[200px] object-cover object-top" />
      ) : images.length ? (
        <div className="relative w-full overflow-hidden" style={{ height: main ? "200px" : "130px" }}>
          {(main ? images : images.slice(0, 1)).map((src, i) => (
            <img key={src} src={src} alt={project.title} className={`absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-700 ${i === shot ? "opacity-100" : "opacity-0"}`} loading="lazy" decoding="async" />
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-center font-mono text-5xl" style={{ background: project.color, height: main ? "200px" : "130px" }}>
          {project.icon}
        </div>
      )}
      <div className={main ? "flex flex-1 flex-col p-6" : "p-4"}>
        <h3 className={`text-white font-bold font-sans ${main ? "text-2xl mb-2" : "text-base mb-1"}`}>{project.title}</h3>
        {main && <p className="text-white/50 text-sm mb-4 leading-relaxed font-sans">{project.description}</p>}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {project.tags.map((tag) => (
            <span key={tag} className="text-xs font-mono text-accent/70 border border-accent/20 px-2 py-0.5 rounded">{tag}</span>
          ))}
        </div>
        {main && (
          <div className="mt-auto flex flex-wrap gap-3">
            {project.repo && (
              <a href={project.repo} target="_blank" rel="noopener noreferrer" className="arrow-btn flex items-center gap-2 border border-white/30 text-white px-4 py-2 rounded-full text-sm font-mono hover:border-accent hover:text-accent transition-colors duration-200">
                <FaGithub size={14} />Repository
              </a>
            )}
            {project.demo && (
              <a href={project.demo} target="_blank" rel="noopener noreferrer" className="arrow-btn flex items-center gap-2 bg-accent-fill text-on-accent px-4 py-2 rounded-full text-sm font-mono font-bold hover:bg-accent-fill/80 transition-colors duration-200">
                <FaExternalLinkAlt size={12} />{project.demo.includes("releases") ? "Download" : "Live Demo"}
              </a>
            )}
            {project.video && (
              <a href={project.video} target="_blank" rel="noopener noreferrer" className="arrow-btn flex items-center gap-2 border border-red-500/60 text-white px-4 py-2 rounded-full text-sm font-mono hover:border-red-500 hover:text-red-400 transition-colors duration-200">
                <FaYoutube size={14} />Demo Video
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}