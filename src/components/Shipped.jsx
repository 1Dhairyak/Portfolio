import { useRef, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useMotionValue, useSpring, useReducedMotion } from "framer-motion";

// Websites in production: client sites from GigaCore, then my own live web apps (desktop apps like
// Luna AI stay in Projects only). Each has a poster + ~5s muted clip in /public/sites/<slug>.
// `embed: false` = the site refuses iframes (X-Frame-Options); no `url` = taken offline.
// Those two show the clip in the popup instead of a live iframe.
const sites = [
  { slug: "verra", name: "Verra Global", url: "https://www.verrafze.com", role: "Built end to end", kind: "Website Design & Build", text: "Multi-page corporate site for an international trader in strategic materials, textiles and apparel: commodities catalogue, live market-price charts, contact flow." },
  { slug: "bene", name: "Bene LLC", url: "https://www.benellc.com", role: "Built end to end", kind: "Website Design & Build", text: "Combined group website for Bene LLC's divisions (critical minerals, energy and hydrogen, technology, construction and interiors) with per-division context pages." },
  { slug: "precisio", name: "Precisio Biotix", url: "https://www.precisiobiotix.com", role: "Built end to end", kind: "Website Design & Build", embed: false, text: "Corporate website for a biotech therapeutics company, designed, built and deployed on Vercel." },
  { slug: "lysigen", name: "Lysigen Biotix", role: "Built end to end", kind: "Website Design & Build", text: "Biotech company site, built and deployed on Vercel. Since taken offline, so there's no live link." },
  { slug: "gigacore", name: "GigaCore Energy", url: "https://www.gigacore.energy", role: "Contributed", kind: "New Pages · Performance · SEO", text: "Added new pages and sections to the hydrogen-platform site, plus performance and SEO work." },
  { slug: "jrs", name: "Just Rocket Science", url: "https://just-rocket-science.vercel.app", role: "Personal project", kind: "Full-Stack · 3D Web App", text: "Interactive 3D rocket explorer: browse orbital rockets by space agency, dig into technical specs, compare launch vehicles, and spin real 3D models. Spring Boot + PostgreSQL backend, React + Three.js front end." },
  { slug: "searchwars", name: "SearchWars", url: "https://search-wars.vercel.app", role: "Personal project", kind: "Web Game", embed: false, text: "Higher-or-lower game on real Wikipedia page views across 8 categories, with 1v1 duels and a global leaderboard." },
  { slug: "ballknowledge", name: "BallKnowledge", url: "https://ball-knowledge-sd9j.vercel.app", role: "Personal project", kind: "Football Analytics App", text: "Football analytics app: matches, standings, top scorers and a match predictor, with a clean real-time UI." },
];

// Editorial rhythm, 2 cards a row: big (3/5) + small (2/5), then small + big, repeating.
// Every card keeps a 3:2 frame, so the small one is shorter and both align to the top.
// An odd card out at the end goes full width.
const RHYTHM = ["md:col-span-3", "md:col-span-2", "md:col-span-2", "md:col-span-3"];
const isLoner = (i) => sites.length % 2 === 1 && i === sites.length - 1;
const span = (i) => (isLoner(i) ? "md:col-span-5" : RHYTHM[i % 4]);

function SiteCard({ s, layout, wide, onOpen, onHover }) {
  const video = useRef(null);
  const enter = (e) => {
    if (e.type === "mouseenter") onHover(s);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) video.current?.play().catch(() => {});
  };
  const leave = () => {
    onHover(null);
    const v = video.current;
    if (v) { v.pause(); if (v.readyState) v.currentTime = 0; }
  };
  return (
    <button
      onClick={() => { leave(); onOpen(s); }}
      onMouseEnter={enter}
      onMouseLeave={leave}
      onFocus={e => { if (e.currentTarget.matches(":focus-visible")) enter(e); }}
      onBlur={leave}
      aria-label={`${s.name}: ${s.role}, open preview`}
      className={`site-card group text-left ${layout}`}
    >
      <span className={`site-card-media relative block overflow-hidden rounded-2xl border border-white/10 ${wide ? "aspect-[3/2] md:aspect-[21/8]" : "aspect-[3/2]"}`}>
        <img src={`/sites/${s.slug}.jpg`} loading="lazy" decoding="async" alt=""
          className="absolute inset-0 w-full h-full object-cover object-top" />
        <video
          ref={video}
          src={`/sites/${s.slug}.mp4`}
          muted
          loop
          playsInline
          preload="none"
          className="absolute inset-0 w-full h-full object-cover object-top opacity-0 transition-opacity duration-150"
          onPlaying={e => e.currentTarget.classList.remove("opacity-0")}
          onPause={e => e.currentTarget.classList.add("opacity-0")}
        />
        <span aria-hidden="true" className="absolute top-4 right-4 w-16 h-16 rounded-full grid place-items-center bg-surface-1/90 text-white text-2xl shadow-lg opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-[opacity,transform] duration-300">↗</span>
      </span>
      <span className="flex flex-col xl:flex-row xl:items-baseline justify-between gap-1 xl:gap-3 mt-4 px-1">
        <span className="text-white font-semibold text-xl md:text-2xl font-sans tracking-tight group-hover:text-accent transition-colors duration-200">{s.name}</span>
        <span className="text-white/70 text-sm font-sans xl:text-right">{s.url ? s.kind : "Archived · Website Design & Build"} <span className="text-white/80 ml-3 whitespace-nowrap">© 26</span></span>
      </span>
    </button>
  );
}

function SiteCards() {
  const dialog = useRef(null);
  const [site, setSite] = useState(null);
  const [hover, setHover] = useState(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (site) dialog.current.showModal();
  }, [site]);
  const host = (u) => new URL(u).hostname.replace(/^www\./, "");

  // Floating label that trails the cursor over the cards (springs = smooth, no re-renders)
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 500, damping: 40 }), sy = useSpring(y, { stiffness: 500, damping: 40 });
  const move = (e) => {
    if (reduced) return;
    x.set(Math.max(8, Math.min(e.clientX + 18, innerWidth - 258)));
    y.set(Math.min(e.clientY + 14, innerHeight - 72));
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6 mb-10 md:mb-14">
        <h3 className="text-white font-bold font-sans tracking-tighter leading-[0.9] text-5xl md:text-7xl lg:text-8xl">
          Shipped<br />Websites
          <span className="inline-block align-middle ml-3 -translate-y-2 bg-accent-fill text-on-accent font-mono text-xs md:text-sm font-semibold tracking-normal px-2 py-1 rounded">2026</span>
        </h3>
        <p className="text-white/70 text-sm font-sans max-w-xs lg:text-right">
          Client work at GigaCore and my own web apps. Select a site to explore the build.
        </p>
      </div>
      <div className="grid md:grid-cols-5 items-start gap-x-6 gap-y-12 md:gap-y-16" onMouseMove={move}>
        {sites.map((s, i) => (
          <SiteCard key={s.slug} s={s} layout={span(i)} wide={isLoner(i)} onOpen={setSite} onHover={setHover} />
        ))}
      </div>

      {createPortal(<AnimatePresence>
        {hover && !reduced && (
          <motion.div
            aria-hidden="true"
            style={{ x: sx, y: sy }}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.15 }}
            className="cursor-pill fixed top-0 left-0 max-w-[250px] z-[80] pointer-events-none flex items-center gap-3 pl-3 pr-5 py-2 rounded-full"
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
        aria-labelledby="site-title"
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        onClose={() => setSite(null)}
        className="m-auto w-[min(960px,calc(100vw-32px))] max-h-[90vh] p-0 rounded-xl border border-white/10 bg-surface-1 text-white backdrop:bg-black/70"
      >
        {site && (
          <div className="p-5">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <h4 id="site-title" className="font-bold text-lg font-sans">{site.name}</h4>
                <p className="text-accent font-mono text-xs">{site.role}</p>
              </div>
              <button onClick={() => dialog.current.close()} aria-label="Close" className="text-white/60 hover:text-accent text-2xl leading-none cursor-pointer">×</button>
            </div>
            <p className="text-white/60 text-sm font-sans mb-4">{site.text}</p>
            {!site.url && <p className="text-white/40 font-mono text-xs mb-3">// captured from the original build, site is offline now</p>}
            {site.url && site.embed !== false ? (
              <iframe src={site.url} title={`${site.name} preview`} loading="lazy" className="w-full h-[55vh] rounded-lg border border-white/10 bg-white mb-4" />
            ) : (
              <video src={`/sites/${site.slug}.mp4`} poster={`/sites/${site.slug}.jpg`} autoPlay={!reduced} controls={reduced} muted loop playsInline className="w-full max-h-[51dvh] object-contain bg-neutral-950 rounded-lg border border-white/10 mb-4" />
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


// Own section (nav: "Shipped"), full-bleed so the showcase uses the whole viewport width.
export default function Shipped() {
  return (
    <section id="shipped" className="relative z-10 py-24 px-8">
      <SiteCards />
    </section>
  );
}
