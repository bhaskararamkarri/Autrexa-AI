import { motion } from 'motion/react';
import { TRANSITION_SMOOTH, FADE_UP } from '../lib/animations';

const STEPS = [
  { number: "01", title: "Strategy", desc: "We analyze your current business and define a custom growth roadmap." },
  { number: "02", title: "Design", desc: "Our award-winning designers create a premium visual identity for your brand." },
  { number: "03", title: "Develop", desc: "We build your high-performance website and integration layers." },
  { number: "04", title: "Automate", desc: "We deploy AI agents and CRM workflows tailored to your business." },
  { number: "05", title: "Launch", desc: "Everything goes live with full testing and performance monitoring." },
  { number: "06", title: "Scale", desc: "We continuously optimize systems to drive more revenue and growth." }
];

export default function Process() {
  return (
    <section id="process" className="py-32 max-w-7xl mx-auto px-6">
      <div className="text-center mb-20">
        <motion.div
           {...FADE_UP}
           initial={{ opacity: 0, scale: 0.8 }}
           whileInView={{ opacity: 1, scale: 1 }}
           className="text-indigo-400 font-bold tracking-widest text-xs uppercase mb-4"
        >
          Our Methodology
        </motion.div>
        <h2 className="text-4xl md:text-6xl font-bold">Six steps to <span className="text-slate-500">supremacy</span></h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-16 gap-x-8">
        {STEPS.map((step, i) => (
          <motion.div
            key={i}
            {...FADE_UP}
            transition={{ ...TRANSITION_SMOOTH, delay: i * 0.1 }}
            className="group"
          >
            <div className="flex items-end gap-4 mb-6">
              <span className="text-6xl md:text-8xl font-bold font-display text-white/5 group-hover:text-indigo-400/20 transition-colors leading-[0.8] tracking-tighter">
                {step.number}
              </span>
              <h3 className="text-2xl font-bold pb-1">{step.title}</h3>
            </div>
            <p className="text-slate-500 text-sm leading-relaxed max-w-xs">
              {step.desc}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
