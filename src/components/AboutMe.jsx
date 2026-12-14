import { motion } from "framer-motion";
import { skills } from "../data/skills";

export default function AboutMe() {
  return (
    <section id="about" className="cv-auto relative z-10 py-24 px-8">
      <div className="max-w-[90vw] mx-auto">
        <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center text-4xl font-bold text-white mb-16 font-sans tracking-wide">
          About <span className="text-accent">Me</span>
        </motion.h2>
        <div className="grid md:grid-cols-2 gap-16 items-start">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <p className="text-accent font-mono text-sm mb-2">Hey There!</p>
            <h3 className="text-white font-bold text-2xl mb-5 font-sans leading-snug">I am Dhairya, a Full-Stack & Backend Developer who builds things that actually run in production.</h3>
            <p className="text-white/60 leading-relaxed mb-4 font-sans">
              I graduated with a B.Tech in Computer Science Engineering from <span className="text-accent font-semibold">Lovely Professional University</span> (2022–2026), and I'm originally from <span className="text-accent font-semibold">Patna, Bihar</span>. Today I work as a <span className="text-accent font-semibold">Full-Stack &amp; Backend Developer at GigaCore Energy</span> (AI Automation Engineer), shipping production client websites and Python backends: a presentation-generation service on the Google Sheets, Docs and Drive APIs, data pipelines for outreach and hiring, and a multi-platform publishing service.
            </p>
            <p className="text-white/60 leading-relaxed mb-4 font-sans">
              On the backend I build Java Spring Boot services: microservices behind an API gateway, JWT auth with Spring Security, Redis caching, PostgreSQL, and Testcontainers integration tests with 85%+ coverage. On the AI side I build tool-calling agents that switch between local Ollama models and the Claude API, text-to-SQL agents with validated output, and real-time voice pipelines with Whisper and streaming TTS.
            </p>
            <p className="text-white/60 leading-relaxed font-sans">
              I have shipped 10+ projects to Vercel, Render and Railway, including Windows and Android releases. I care about clean code, correct architecture, and not shipping bugs to production.
            </p>
            <div className="grid grid-cols-2 gap-3 mt-8">
              {[
                ["🎓", "Education", "B.Tech CSE, LPU · 2026"],
                ["💼", "Currently", "Full-Stack & Backend Dev @ GigaCore"],
                ["📍", "Based in", "India · open to relocation"],
                ["🚀", "Shipped", "10+ projects in production"],
              ].map(([icon, label, value]) => (
                <div key={label} className="p-4 rounded-xl border border-white/5 bg-card">
                  <p className="text-accent font-mono text-xs mb-1">{icon} {label}</p>
                  <p className="text-white/80 text-sm font-sans">{value}</p>
                </div>
              ))}
            </div>
            <a href="#contact" onClick={(e) => { e.preventDefault(); document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" }); }} className="arrow-btn inline-flex items-center gap-2 mt-8 border border-accent text-accent px-6 py-2.5 rounded-full font-mono text-sm hover:bg-accent-fill hover:text-on-accent transition-colors duration-200">
              Read More →
            </a>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <p className="text-accent font-mono font-semibold mb-5">Skills</p>
            {Object.entries(skills).map(([category, items]) => (
              <div key={category} className="mb-6">
                <h4 className="text-white font-bold text-lg mb-3 font-sans">
                  {category}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {items.map((skill) => (
                    <motion.span key={skill.name} whileHover={{ scale: 1.12 }} transition={{ type: "spring", stiffness: 500, damping: 30 }} style={{ willChange: "transform" }} className="flex items-center gap-1.5 bg-white/5 border border-white/10 text-white/70 text-xs px-3 py-1.5 rounded-full font-mono hover:border-accent hover:text-accent hover:bg-accent-fill/10 hover:shadow-[0_0_14px_rgba(0,255,157,0.35)] transition-colors duration-150 cursor-default origin-center">
                      <span>{skill.icon}</span>{skill.name}
                    </motion.span>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}