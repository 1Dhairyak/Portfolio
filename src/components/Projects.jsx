import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { projects } from "../data/projects";
import { FaGithub, FaExternalLinkAlt, FaYoutube } from "react-icons/fa";

const SLIDE_INTERVAL = 4000;
const arrowCls = "w-11 h-11 rounded-full border border-white/20 text-white/60 hover:border-accent hover:text-accent flex items-center justify-center transition-colors duration-200";

export default function Projects() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const [hovered, setHovered] = useState(false);

  const next = useCallback(() => {
    setDirection(1);
    setCurrent((c) => (c === projects.length - 1 ? 0 : c + 1));
  }, []);

  const prev = useCallback(() => {
    setDirection(-1);
    setCurrent((c) => (c === 0 ? projects.length - 1 : c - 1));
  }, []);

  // Restarts on every change, so a manual click/swipe gets a full 4s before auto-advance moves on.
  useEffect(() => {
    if (hovered) return; // pause auto-slide while user hovers the main card
    const timer = setTimeout(next, SLIDE_INTERVAL);
    return () => clearTimeout(timer);
  }, [next, hovered, current]);

  const getIndex = (offset) => (current + offset + projects.length) % projects.length;

  const variants = {
    enter: (dir) => ({ x: dir > 0 ? 80 : -80, opacity: 0, scale: 0.96 }),
    // enter eases out over 300ms, exit eases in at half that: closing gets out of the way faster
    center: { x: 0, opacity: 1, scale: 1, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } },
    exit: (dir) => ({ x: dir > 0 ? -80 : 80, opacity: 0, scale: 0.96, transition: { duration: 0.15, ease: [0.7, 0, 0.84, 0] } }),
  };

  return (
    <section id="projects" className="cv-auto relative z-10 py-24 px-8">
      <div className="max-w-6xl mx-auto">
        <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center text-4xl font-bold text-white mb-4 font-sans tracking-wide">
          Projects
        </motion.h2>
        <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="text-center text-white/40 font-mono text-sm mb-16">
          // shipped, deployed, and actually working
        </motion.p>
        <div className="relative flex items-center justify-center gap-6 min-h-[420px]">
          <div className="hidden lg:block w-64 flex-shrink-0 cursor-pointer opacity-40 scale-90 transition-opacity duration-300 hover:opacity-60" onClick={prev}>
            <motion.div key={getIndex(-1)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <ProjectCard project={projects[getIndex(-1)]} mini />
            </motion.div>
          </div>
          <div className="relative w-full max-w-md flex-shrink-0 overflow-hidden" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
            <AnimatePresence mode="popLayout" initial={false} custom={direction}>
              <motion.div
                key={current} custom={direction} variants={variants} initial="enter" animate="center" exit="exit"
                style={{ willChange: "transform, opacity", touchAction: "pan-y" }}
                // swipe left/right to change project (phones); vertical scrolling stays native
                drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.25}
                onDragEnd={(_, { offset, velocity }) => {
                  if (offset.x < -60 || velocity.x < -500) next();
                  else if (offset.x > 60 || velocity.x > 500) prev();
                }}
              >
                <ProjectCard project={projects[current]} main playing={hovered} />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="hidden lg:block w-64 flex-shrink-0 cursor-pointer opacity-40 scale-90 transition-opacity duration-300 hover:opacity-60" onClick={next}>
            <motion.div key={getIndex(1)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
              <ProjectCard project={projects[getIndex(1)]} mini />
            </motion.div>
          </div>
        </div>
        {/* below lg the side cards are hidden, so the arrows sit beside the dots instead of over the card */}
        <div className="flex items-center justify-center gap-4 mt-10">
          <button onClick={prev} aria-label="Previous project" className={`${arrowCls} lg:hidden`}>←</button>
          <div className="flex">
            {/* the dot is 8px, the button around it is padded to a real hit area */}
            {projects.map((_, i) => (
              <button key={i} aria-label={`Show project ${i + 1}`} aria-current={i === current ? "true" : undefined} onClick={() => { setDirection(i > current ? 1 : -1); setCurrent(i); }} className="group px-1.5 py-4">
                <span className={`block h-2 rounded-full transition-all duration-300 ${i === current ? "bg-accent-fill w-6" : "bg-white/25 w-2 group-hover:bg-white/50"}`} />
              </button>
            ))}
          </div>
          <button onClick={next} aria-label="Next project" className={`${arrowCls} lg:hidden`}>→</button>
        </div>
      </div>
    </section>
  );
}

function ProjectCard({ project, main, playing }) {
  const videoId = project.video && new URL(project.video).searchParams.get("v");
  const images = project.images ?? (project.image ? [project.image] : []);
  const [shot, setShot] = useState(0);

  useEffect(() => {
    if (playing || images.length < 2) return;
    const t = setInterval(() => setShot((s) => (s + 1) % images.length), 1500);
    return () => clearInterval(t);
  }, [playing, images.length]);

  return (
    <div className={`rounded-2xl border overflow-hidden ${main ? "border-accent/30 bg-card-strong shadow-xl shadow-accent/5" : "border-white/10 bg-card"}`}>
      {main && playing && videoId ? (
        <div className="w-full overflow-hidden bg-black" style={{ height: "200px" }}>
          <iframe
            className="w-full h-full pointer-events-none"
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${videoId}&modestbranding=1&rel=0`}
            title={`${project.title} demo video`}
            allow="autoplay; encrypted-media; picture-in-picture"
          />
        </div>
      ) : images.length ? (
        <div className="relative w-full overflow-hidden" style={{ height: main ? "200px" : "130px" }}>
          {images.map((src, i) => (
            <img key={src} src={src} alt={project.title} className={`absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-700 ${i === shot ? "opacity-100" : "opacity-0"}`} loading="lazy" decoding="async" />
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-center font-mono text-5xl" style={{ background: project.color, height: main ? "200px" : "130px" }}>
          {project.icon}
        </div>
      )}
      <div className={main ? "p-6" : "p-4"}>
        <h3 className={`text-white font-bold font-sans ${main ? "text-2xl mb-2" : "text-base mb-1"}`}>{project.title}</h3>
        {main && <p className="text-white/50 text-sm mb-4 leading-relaxed font-sans">{project.description}</p>}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {project.tags.map((tag) => (
            <span key={tag} className="text-xs font-mono text-accent/70 border border-accent/20 px-2 py-0.5 rounded">{tag}</span>
          ))}
        </div>
        {main && (
          <div className="flex flex-wrap gap-3">
            {project.repo && (
              <a href={project.repo} target="_blank" rel="noopener noreferrer" className="arrow-btn flex items-center gap-2 border border-white/30 text-white px-4 py-2 rounded-full text-sm font-mono hover:border-accent hover:text-accent transition-colors duration-200">
                <FaGithub size={14} />Repository
              </a>
            )}
            {project.demo && (
              <a href={project.demo} target="_blank" rel="noopener noreferrer" className="arrow-btn flex items-center gap-2 bg-accent-fill text-on-accent px-4 py-2 rounded-full text-sm font-mono font-bold hover:bg-accent-fill/80 transition-colors duration-200">
                <FaExternalLinkAlt size={12} />Live Demo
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