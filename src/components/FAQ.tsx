import { motion } from 'motion/react';
import { Plus, Minus } from 'lucide-react';
import { useState } from 'react';
import { TRANSITION_SMOOTH, FADE_UP } from '../lib/animations';

const FAQS = [
  { q: "How long does it take to see results?", a: "Most businesses see an increase in lead response time immediately after launching our AI systems. Website traffic and SEO results typically take 2-3 months to ramp up fully." },
  { q: "Do I need technical skills to manage the systems?", a: "Not at all. We build everything to be fully automated and provide you with a simple dashboard. We also offer monthly maintenance and support." },
  { q: "Can the AI really understand my business?", a: "Yes. We train our custom AI models on your specific business data, services, and brand voice to ensure accurate and professional customer interactions." }
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-32 max-w-4xl mx-auto px-6">
      <div className="text-center mb-16">
        <motion.h2 
          {...FADE_UP}
          className="text-4xl md:text-5xl font-bold mb-4"
        >
          Frequently Asked Questions
        </motion.h2>
        <motion.p 
          {...FADE_UP}
          transition={{ ...TRANSITION_SMOOTH, delay: 0.1 }}
          className="text-slate-500"
        >
          Everything you need to know about our AI automation systems.
        </motion.p>
      </div>

      <div className="space-y-4">
        {FAQS.map((faq, i) => {
          const contentId = `faq-content-${i}`;
          return (
            <motion.div 
              key={i} 
              {...FADE_UP}
              transition={{ ...TRANSITION_SMOOTH, delay: i * 0.1 + 0.2 }}
              className="glass rounded-2xl overflow-hidden"
            >
              <button 
                id={`${contentId}-btn`}
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between p-6 text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                aria-expanded={openIndex === i}
                aria-controls={contentId}
              >
                <span className="text-lg font-bold">{faq.q}</span>
                {openIndex === i ? <Minus size={20} className="text-indigo-400" aria-hidden="true" /> : <Plus size={20} aria-hidden="true" />}
              </button>
              <motion.div
                id={contentId}
                initial={false}
                animate={{ height: openIndex === i ? "auto" : 0, opacity: openIndex === i ? 1 : 0 }}
                transition={TRANSITION_SMOOTH}
                className="overflow-hidden"
                role="region"
                aria-labelledby={`${contentId}-btn`}
              >
                <div className="p-6 pt-0 text-slate-400 leading-relaxed">
                  {faq.a}
                </div>
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
