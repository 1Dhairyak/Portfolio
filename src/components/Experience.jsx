import { motion } from "framer-motion";

const experience = [
  {
    role: "Full-Stack & Backend Developer",
    title: "AI Automation Engineer",
    company: "GigaCore Energy",
    location: "Remote",
    period: "July 2026 – Present",
    points: [
      ["Client websites", "Built Verra Global, Bene LLC, Precisio Biotix and Lysigen Biotix from scratch. I also added pages to GigaCore Energy, improved performance and SEO, and managed Vercel deployments and Cloudflare DNS."],
      ["Presentation automation", "Built a Python service that turns Google Sheets and Docs into presentations, publishes decks to Drive and logs each run. It checks slide content and layout, locks approved slides and rebuilds only what changed."],
      ["Data pipelines", "Connected Google Sheets, LinkedIn, Indeed and NotebookLM to automate outreach and hiring workflows. A dry run produces an HTML report for review."],
      ["Publishing tools", "Built a Python and Selenium service for publishing across Facebook, Instagram, LinkedIn and YouTube, with video generation through Gemini Veo."],
    ],
    tags: ["Python", "Web Development", "Google APIs", "Vercel", "Cloudflare", "Selenium", "Claude API", "Gemini"],
  },
];

export default function Experience() {
  return (
    <section id="experience" className="relative z-10 py-24 px-8">
      <div className="max-w-[90vw] mx-auto">
        <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center text-4xl font-bold text-white mb-4 font-sans tracking-wide">
          Experience<span className="text-accent">.</span>
        </motion.h2>
        {experience.map(e => (
          <motion.article key={e.company} initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="mt-12 grid lg:grid-cols-[1fr_2fr] rounded-3xl overflow-hidden border border-white/10 bg-surface-1">
            <div className="p-6 md:p-10 bg-accent-fill/5">
              <p className="flex items-center gap-2 font-mono text-xs text-accent">
                <span className="rounded-full bg-accent w-2 h-2" />{e.period}
              </p>
              <h3 className="font-bold tracking-tight text-3xl mt-6">{e.company}</h3>
              <p className="text-white/80 font-medium mt-3">{e.role}</p>
              <p className="text-white/65 text-sm mt-1">{e.title} · {e.location}</p>
              <a href="#shipped" className="arrow-btn inline-flex items-center gap-4 mt-7 text-sm font-semibold border border-accent/40 rounded-full text-accent px-5 py-3">
                See the websites <span aria-hidden="true">↘</span>
              </a>
            </div>
            <div className="p-6 md:p-10">
              <ul className="grid xl:grid-cols-2 gap-7">
                {e.points.map(([title, detail]) => (
                  <li key={title}>
                    <h4 className="text-white font-bold mb-2">{title}</h4>
                    <p className="text-white/70 text-sm leading-relaxed">{detail}</p>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2 mt-7 pt-6 border-t border-white/10">
                {e.tags.map(tag => (
                  <span key={tag} className="text-accent bg-accent/5 text-xs px-2.5 py-1 rounded font-mono">{tag}</span>
                ))}
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
