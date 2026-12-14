import { useId } from "react";
import { motion } from "framer-motion";

export default function LogoMark({ className, style }) {
  const gradient = useId();
  return (
    <motion.svg aria-hidden="true" viewBox="0 0 400 400" className={className} style={style}>
      <defs>
        <linearGradient id={gradient} x2="0.8" y2="1">
          <stop stopColor="#efffff" />
          <stop offset=".42" stopColor="currentColor" />
          <stop offset="1" stopColor="var(--flip-side)" />
        </linearGradient>
      </defs>
      <g style={{ color: "var(--mark)" }}>
        <path fill={`url(#${gradient})`} d="M39 35H201a165 165 0 0 1 0 330H39l64-76h98a89 89 0 0 0 0-178h-98Z" />
        <path fill="currentColor" d="M39 60l76 90v99l-76 90Z" />
        <path fill={`url(#${gradient})`} d="M131 159l51 41-51 41 24-41Z" />
        <path fill="none" stroke="currentColor" strokeWidth="3" d="M135 127h66a73 73 0 0 1 0 146h-66" />
      </g>
    </motion.svg>
  );
}
