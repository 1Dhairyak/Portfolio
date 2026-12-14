import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";

// Client websites shipped at GigaCore. Each has a poster + ~5s muted clip in /public/sites/<slug>.
// `embed: false` = the site refuses iframes (X-Frame-Options); no `url` = taken offline.
// Those two show the clip in the popup instead of a live iframe.
const sites = [
  { slug: "verra", name: "Verra Global", url: "https://www.verrafze.com", role: "Built end to end", kind: "Website Design & Build", text: "Multi-page corporate site for an international trader in strategic materials, textiles and apparel: commodities catalogue, live market-price charts, contact flow." },
  { slug: "bene", name: "Bene LLC", url: "https://www.benellc.com", role: "Built end to end", kind: "Website Design & Build", text: "Combined group website for Bene LLC's divisions (critical minerals, energy and hydrogen, technology, construction and interiors) with per-division context pages." },
  { slug: "precisio", name: "Precisio Biotix", url: "https://www.precisiobiotix.com", role: "Built end to end", kind: "Website Design & Build", embed: false, text: "Corporate website for a biotech therapeutics company, designed, built and deployed on Vercel." },
  { slug: "lysigen", name: "Lysigen Biotix", role: "Built end to end", kind: "Website Design & Build", text: "Biotech company site, built and deployed on Vercel. Since taken offline, so there's no live link." },
  { slug: "gigacore", name: "GigaCore Energy", url: "https://www.gigacore.energy", role: "Contributed", kind: "New Pages · Performance · SEO", text: "Added new pages and sections to the hydrogen-platform site, plus performance and SEO work." },
];

// Editorial rhythm: big (3/5) + small (2/5), then small + big, last one full width.
// Every card keeps a 3:2 frame, so the small one is shorter and both align to the top.
const span = ["md:col-span-3", "md:col-span-2", "md:col-span-2", "md:col-span-3", "md:col-span-5"];

function SiteCard({ s, layout, wide, onOpen, onHover }) {
  const video = useRef(null);
  const enter = () => {
    onHover(s);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) video.current?.play().catch(() => {});
  };
  const leave = () => {
    onHover(null);
    const v = video.current;
    if (v) { v.pause(); v.currentTime = 0; }
  };
  return (
    <button
      onClick={() => onOpen(s)}
      onMouseEnter={enter}
      onMouseLeave={leave}
      onFocus={enter}
      onBlur={leave}
      aria-label={`${s.name}: ${s.role}, open preview`}
      className={`site-card group text-left ${layout}`}
    >
      <span className={`site-card-media relative block overflow-hidden rounded-2xl border border-white/10 ${wide ? "aspect-[3/2] md:aspect-[21/8]" : "aspect-[3/2]"}`}>
        <video
          ref={video}
          src={`/sites/${s.slug}.mp4`}
          poster={`/sites/${s.slug}.jpg`}
          muted
          loop
          playsInline
          preload="none"
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
        <span aria-hidden="true" className="absolute top-4 right-4 w-16 h-16 rounded-full grid place-items-center bg-surface-1/90 text-white text-2xl shadow-lg opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-[opacity,transform] duration-300">↗</span>
      </span>
      <span className="flex items-baseline justify-between gap-4 mt-4 px-1">
        <span className="text-white font-semibold text-xl md:text-2xl font-sans tracking-tight whitespace-nowrap group-hover:text-accent transition-colors duration-200">{s.name}</span>
        <span className="text-white/50 text-sm font-sans text-right">{s.kind} <span className="text-white/80 ml-3 whitespace-nowrap">© 26</span></span>
      </span>
    </button>
  );
}

function SiteCards() {
  const dialog = useRef(null);
  const [site, setSite] = useState(null);
  const [hover, setHover] = useState(null);
  const open = (s) => { setSite(s); dialog.current.showModal(); };
  const host = (u) => new URL(u).hostname.replace(/^www\./, "");

  // Floating label that trails the cursor over the cards (springs = smooth, no re-renders)
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 500, damping: 40 }), sy = useSpring(y, { stiffness: 500, damping: 40 });
  const move = (e) => { x.set(e.clientX + 18); y.set(e.clientY + 14); };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6 mb-10 md:mb-14">
        <h3 className="text-white font-bold font-sans tracking-tighter leading-[0.9] text-5xl md:text-7xl lg:text-8xl">
          Shipped<br />Websites
          <span className="inline-block align-middle ml-3 -translate-y-2 bg-accent-fill text-on-accent font-mono text-xs md:text-sm font-semibold tracking-normal px-2 py-1 rounded">@ GigaCore 2026</span>
        </h3>
        <p className="text-white/50 text-sm font-sans max-w-xs md:text-right">
          Client sites I designed, built and deployed, live in production. Hover to play, click to preview.
        </p>
      </div>
      <div className="grid md:grid-cols-5 items-start gap-x-6 gap-y-12 md:gap-y-16" onMouseMove={move}>
        {sites.map((s, i) => (
          <SiteCard key={s.slug} s={s} layout={span[i % span.length]} wide={i === 4} onOpen={open} onHover={setHover} />
        ))}
      </div>

      {createPortal(<AnimatePresence>
        {hover && (
          <motion.div
            aria-hidden="true"
            style={{ left: sx, top: sy }}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.15 }}
            className="cursor-pill fixed z-[80] pointer-events-none flex items-center gap-3 pl-3 pr-5 py-2 rounded-full"
          >
            <span className="text-lg leading-none">↗</span>
            <span className="leading-tight">
              <span className="block font-semibold text-sm font-sans">{hover.name}</span>
              <span className="block text-xs opacity-70 font-sans">{hover.kind}</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>, document.body)}

      {/* native <dialog>: Esc, focus trap and backdrop for free; clicking the backdrop closes it */}
      <dialog
        ref={dialog}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        onClose={() => setSite(null)}
        className="m-auto w-[min(960px,calc(100vw-32px))] max-h-[90vh] p-0 rounded-xl border border-white/10 bg-surface-1 text-white backdrop:bg-black/70"
      >
        {site && (
          <div className="p-5">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <h4 className="font-bold text-lg font-sans">{site.name}</h4>
                <p className="text-accent font-mono text-xs">{site.role}</p>
              </div>
              <button onClick={() => dialog.current.close()} aria-label="Close" className="text-white/60 hover:text-accent text-2xl leading-none cursor-pointer">×</button>
            </div>
            <p className="text-white/60 text-sm font-sans mb-4">{site.text}</p>
            {!site.url && <p className="text-white/40 font-mono text-xs mb-3">// captured from the original build, site is offline now</p>}
            {site.url && site.embed !== false ? (
              <iframe src={site.url} title={`${site.name} preview`} loading="lazy" className="w-full h-[55vh] rounded-lg border border-white/10 bg-white mb-4" />
            ) : (
              <video src={`/sites/${site.slug}.mp4`} poster={`/sites/${site.slug}.jpg`} autoPlay muted loop playsInline className="w-full rounded-lg border border-white/10 mb-4" />
            )}
            {site.url ? (
              <a href={site.url} target="_blank" rel="noopener noreferrer" className="arrow-btn inline-flex items-center gap-2 bg-accent-fill text-on-accent font-bold px-6 py-2.5 rounded-full font-mono text-sm">
                Open {host(site.url)} ↗
              </a>
            ) : (
              <p className="text-white/40 font-mono text-xs">Not live anymore.</p>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}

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

      {/* Full-bleed showcase: breaks out of the 4xl column to use the whole viewport width */}
      <div className="mt-28">
        <SiteCards />
      </div>
    </section>
  );
}
