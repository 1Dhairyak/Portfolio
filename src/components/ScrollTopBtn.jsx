import { useState, useEffect } from "react";
import { motion, AnimatePresence, useScroll } from "framer-motion";

export default function ScrollTopBtn() {
  const { scrollYProgress } = useScroll();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
    <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 h-0.5 z-50 bg-accent-fill origin-left pointer-events-none" style={{ scaleX: scrollYProgress }} />
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.1 } }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "auto" })}
          className="fixed bottom-4 right-4 md:bottom-8 md:right-8 z-50 w-11 h-11 rounded-full bg-white text-black flex items-center justify-center shadow-lg hover:bg-accent-fill hover:text-on-accent transition-colors duration-300"
        >
          ↑
        </motion.button>
      )}
    </AnimatePresence>
    </>
  );
}
