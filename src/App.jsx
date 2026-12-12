import FloatingBg from "./components/FloatingBg";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import AboutMe from "./components/AboutMe";
import Experience from "./components/Experience";
import Certificates from "./components/Certificates";
import Strengths from "./components/Strengths";
import Projects from "./components/Projects";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import ScrollTopBtn from "./components/ScrollTopBtn";
import Divider from "./components/Divider";
import Intro from "./components/Intro";
import LogoFlip from "./components/LogoFlip";
import SkillsDeck from "./components/SkillsDeck";
import { MotionConfig } from "framer-motion";
import { GooDefs } from "./components/TextFx";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
    <div className="bg-surface min-h-screen text-white overflow-x-clip">
      <GooDefs />
      <Intro />
      <FloatingBg />
      <Navbar />
      <LogoFlip />
      <Hero />
      <Divider />
      <AboutMe />
      <SkillsDeck />
      <Divider />
      <Experience />
      <Divider />
      <Certificates />
      <Divider />
      <Strengths />
      <Divider />
      <Projects />
      <Divider />
      <Contact />
      <Footer />
      <ScrollTopBtn />
    </div>
    </MotionConfig>
  );
}
