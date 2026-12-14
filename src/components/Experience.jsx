import { motion } from "framer-motion";

const experience = [
  {
    role: "Full-Stack & Backend Developer",
    title: "AI Automation Engineer",
    company: "GigaCore Energy",
    location: "Remote",
    period: "Sep 2026 – Present",
    points: [
      "Designed, built and shipped production client websites end to end (Verra Global, Bene LLC, Precisio Biotix, Lysigen Biotix) and extended gigacore.energy, on Vercel with a branch → review → deploy workflow, plus Cloudflare DNS, email routing and SPF.",
      "Built a Python presentation-generation backend: reads configuration from Google Sheets and content from Google Docs, renders each slide against a design template, and publishes finished decks to Google Drive with a run log written back to the sheet.",
      "Engineered its validation layer: automated checks for exact content match, visual coverage, overflow/clipping and 1920×1080 output, a two-model quality gate (80/100 minimum), locking of approved slides and change-only rebuilds so only edited slides regenerate.",
      "Built Python data pipelines for outreach and hiring: the DealOS mineral-outreach pipeline (Google Sheets config, safe dry-run mode with an HTML report), plus LinkedIn, Indeed and NotebookLM integrations.",
      "Developed a Python + Selenium publishing service for Facebook, Instagram, LinkedIn and YouTube, with Gemini (Veo) video generation, a two-account quota fallback and block-message detection.",
    ],
    tags: ["Python", "Web Development", "Google APIs", "Vercel", "Cloudflare", "Selenium", "Claude API", "Gemini"],
  },
];

export default function Experience() {
  return (
    <section id="experience" className="cv-auto relative z-10 py-24 px-8">
      <div className="max-w-[90vw] mx-auto">
        <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center text-4xl font-bold text-white mb-4 font-sans tracking-wide">
          <span className="text-accent">Experience</span>
        </motion.h2>
        <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="text-center text-white/40 font-mono text-sm mb-16">
          // where I ship for real users
        </motion.p>

        <div className="relative border-l border-white/10 ml-2 space-y-10">
          {experience.map((e, i) => (
            <motion.div
              key={e.company + e.role}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="relative pl-8"
            >
              <span className="absolute -left-[7px] top-2 w-3.5 h-3.5 rounded-full bg-accent-fill shadow-[0_0_12px_rgba(0,255,157,0.6)]" />
              <div className="p-7 rounded-xl border border-white/5 bg-card hover:border-accent/30 hover:bg-card-strong transition-all duration-300">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <h3 className="text-white font-bold text-xl font-sans">{e.role}</h3>
                  <span className="text-accent font-mono text-xs">{e.period}</span>
                </div>
                <p className="text-white/50 font-mono text-sm mb-5">
                  {e.title && <>{e.title} </>}@ {e.company} · {e.location}
                </p>
                <ul className="space-y-2.5 mb-6">
                  {e.points.map((p) => (
                    <li key={p} className="flex gap-3 text-white/60 text-sm leading-relaxed font-sans">
                      <span className="text-accent font-mono">▹</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2">
                  {e.tags.map((t) => (
                    <span key={t} className="text-accent/80 border border-accent/20 text-xs px-2.5 py-1 rounded font-mono">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

    </section>
  );
}
