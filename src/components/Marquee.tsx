import { motion } from 'motion/react';

const LOGOS = [
  "CLINIC FLOW", "SALON PRO", "REAL ESTATE AI", "GYM SYNC", "RETAIL BOOST", 
  "CLINIC FLOW", "SALON PRO", "REAL ESTATE AI", "GYM SYNC", "RETAIL BOOST"
];

export default function Marquee() {
  return (
    <div className="py-20 border-y border-white/5 overflow-hidden bg-black flex items-center">
      <motion.div
        animate={{ x: [0, -1000] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="flex whitespace-nowrap gap-20 px-10"
      >
        {LOGOS.map((logo, i) => (
          <span key={i} className="text-4xl md:text-5xl font-bold text-white/20 tracking-tighter hover:text-white/40 transition-colors uppercase italic font-display">
            {logo}
          </span>
        ))}
      </motion.div>
    </div>
  );
}
