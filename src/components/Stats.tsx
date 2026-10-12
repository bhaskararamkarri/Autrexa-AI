import { motion, useInView, animate } from 'motion/react';
import { useRef, useState, useEffect } from 'react';
import { TRANSITION_SMOOTH } from '../lib/animations';

function Counter({ value, suffix = "", duration = 2 }: { value: number, suffix?: string, duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (isInView) {
      const controls = animate(0, value, {
        duration,
        onUpdate: (latest) => {
          setCount(Math.round(latest));
        },
        ease: "easeOut"
      });

      return controls.stop;
    }
  }, [isInView, value, duration]);

  return <span ref={ref}>{count}{suffix}</span>;
}

export default function Stats() {
  return (
    <section className="py-32 max-w-7xl mx-auto px-6 border-y border-white/5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 text-center">
        {[
          { value: 98, suffix: "%", label: "Client Satisfaction" },
          { value: 250, suffix: "+", label: "Automations Deployed" },
          { value: 40, suffix: "%", label: "Avg. ROI Increase" },
          { value: 12, suffix: "k", label: "Hours Saved / Year" }
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ ...TRANSITION_SMOOTH, delay: i * 0.1 }}
          >
            <div className="text-4xl md:text-6xl font-bold font-display mb-2 bg-clip-text text-transparent bg-gradient-to-tr from-indigo-400 to-emerald-400">
              <Counter value={stat.value} suffix={stat.suffix} />
            </div>
            <div className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-slate-500">{stat.label}</div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
