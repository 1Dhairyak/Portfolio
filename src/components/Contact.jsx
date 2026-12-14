import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FaEnvelope, FaPhoneAlt, FaLinkedin, FaGithub, FaInstagram, FaRegCopy, FaPlusCircle, FaBolt } from "react-icons/fa";
import profileImg from "../assets/profile.jpg";

const EMAIL = "dhairyakumar490@gmail.com";
const PHONE = "+91 7061915688";

const socials = [
  { icon: <FaLinkedin />, label: "LinkedIn", href: "https://www.linkedin.com/in/dhairya153/" },
  { icon: <FaGithub />, label: "GitHub", href: "https://github.com/1Dhairyak" },
  { icon: <FaInstagram />, label: "Instagram", href: "https://www.instagram.com/dhairya_68/" },
  { icon: <FaEnvelope />, label: "Email", href: `mailto:${EMAIL}` },
];

// Live clock in India time for the profile card
function useIndiaTime() {
  const fmt = () => new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" });
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 30000);
    return () => clearInterval(id);
  }, []);
  return t;
}

const label = "block text-[11px] font-bold tracking-[0.14em] uppercase mb-2 opacity-90";
const field = "contact-field w-full rounded-lg px-4 py-3 text-sm font-sans outline-none transition-shadow";

export default function Contact() {
  const time = useIndiaTime();
  const [copied, setCopied] = useState(false);

  const [showEmail, setShowEmail] = useState(false);
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(EMAIL); } catch { setShowEmail(true); return; }
    setShowEmail(false);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  // No backend: the form opens the visitor's own mail app with everything filled in.
  const send = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = `${f.get("message")}\n\n— ${f.get("name")} (${f.get("email")})`;
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(f.get("subject") || "Hello from your portfolio")}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section id="contact" className="contact-page relative z-10 min-h-screen px-6 md:px-8 pt-28 pb-20">
      <div className="max-w-6xl mx-auto">
        {/* Headline + profile card */}
        <div className="grid lg:grid-cols-[1.3fr_1fr] gap-12 items-start">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <p className="text-xs font-bold tracking-[0.18em] uppercase mb-6">Contact</p>
            <h2 className="font-sans font-extrabold tracking-tighter leading-[0.92] text-6xl md:text-8xl">
              let&apos;s work<br />together<span className="contact-dot">.</span>
            </h2>
            <p className="mt-8 max-w-md text-base md:text-lg leading-relaxed opacity-90">
              I&apos;m open to Full-Stack, Backend and AI-automation roles. If your team is hiring, tell me about the role and I&apos;ll get back to you soon.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:justify-self-end w-full max-w-sm lg:mt-14"
          >
            <div className="rounded-2xl bg-[#14111f] text-white p-5 shadow-2xl relative z-10">
              <div className="flex justify-between text-xs text-white/60">
                <span>Full-Stack &amp; Backend Developer</span>
                <span>{time} IST</span>
              </div>
              <div className="flex items-center gap-3 mt-4">
                <img src={profileImg} alt="" className="w-12 h-12 rounded-full object-cover" />
                <div>
                  <p className="font-semibold text-lg leading-tight">Dhairya Kumar</p>
                  <p className="text-xs text-white/60 flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-green-400" />Open to roles</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-5">
                <a href={`mailto:${EMAIL}?subject=${encodeURIComponent("Role opportunity")}`} className="flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 py-2.5 text-sm font-semibold transition-colors">
                  <FaPlusCircle size={12} /> Hire Me
                </a>
                <button aria-live="polite" onClick={copyEmail} className="flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 py-2.5 text-sm font-semibold transition-colors cursor-pointer">
                  <FaRegCopy size={12} /> {copied ? "Copied!" : "Copy Email"}
                </button>
              </div>
              {showEmail && <p role="status" className="mt-3 text-sm break-all select-all">{EMAIL}</p>}
            </div>
            <div className="contact-tab -mt-3 pt-5 pb-2.5 rounded-b-2xl text-center text-xs flex items-center justify-center gap-1.5">
              <FaBolt size={10} /> Currently shipping client sites @ GigaCore
            </div>
          </motion.div>
        </div>

        <hr className="contact-rule my-16 md:my-20" />

        {/* Form + details */}
        <div className="grid lg:grid-cols-[1.3fr_1fr] gap-14">
          <form onSubmit={send} className="grid sm:grid-cols-2 gap-x-6 gap-y-7">
            <label>
              <span className={label}>Your name</span>
              <input name="name" required autoComplete="name" placeholder="John Doe" className={field} />
            </label>
            <label>
              <span className={label}>Your email</span>
              <input name="email" type="email" required autoComplete="email" placeholder="hello@example.com" className={field} />
            </label>
            <label className="sm:col-span-2">
              <span className={label}>Subject</span>
              <input name="subject" placeholder="Backend role, freelance site, just saying hi..." className={field} />
            </label>
            <label className="sm:col-span-2">
              <span className={label}>Message</span>
              <textarea name="message" required rows={5} placeholder="Tell me about the role, the team and what you are building..." className={`${field} resize-y`} />
            </label>
            <div className="sm:col-span-2">
              <button type="submit" className="contact-send inline-flex items-center gap-2 rounded-lg px-8 py-3.5 text-sm font-semibold cursor-pointer transition-colors">
                Open email draft <span aria-hidden="true">→</span>
              </button>
            </div>
          </form>

          <div className="lg:pl-10 space-y-9">
            <div>
              <p className={label}>Get in touch</p>
              <a href={`mailto:${EMAIL}`} className="hover:underline underline-offset-4">{EMAIL}</a>
              <a href={`tel:${PHONE.replace(/\s/g, "")}`} className="flex items-center gap-2 mt-2 hover:underline underline-offset-4"><FaPhoneAlt size={12} />{PHONE}</a>
            </div>
            <div>
              <p className={label}>Based in</p>
              <p>Patna, India · Remote</p>
            </div>
            <div>
              <p className={label}>Socials</p>
              <ul>
                {socials.map((s) => (
                  <li key={s.label} className="contact-rule-b">
                    <a href={s.href} target={s.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="flex items-center gap-3 py-3 hover:translate-x-1 transition-transform">
                      <span className="opacity-80">{s.icon}</span>{s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <p className="contact-pill inline-flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium">
              <span className="w-2 h-2 rounded-full bg-green-400" /> Open to full-stack, backend &amp; AI roles
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
