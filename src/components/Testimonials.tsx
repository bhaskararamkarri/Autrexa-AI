import { motion } from 'motion/react';
import { Quote } from 'lucide-react';
import { FADE_UP, TRANSITION_SMOOTH } from '../lib/animations';

const TESTIMONIALS = [
  {
    name: "Sarah Chen",
    role: "COO at NexaLogistics",
    content: "Outcome Origin's AI agents have completely transformed our dispatch operations. We've seen a 40% reduction in lead times and our customers are happier than ever.",
    avatar: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?q=80&w=256&h=256&auto=format&fit=crop"
  },
  {
    name: "Marcus Thorne",
    role: "Founder of Vitalis Health",
    content: "The custom appointment agent we deployed has handled thousands of calls without a single error. It's like having a 24/7 staff that never sleeps.",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=256&h=256&auto=format&fit=crop"
  },
  {
    name: "Elena Rodriguez",
    role: "Marketing Director at Estetica",
    content: "The level of personalization the Outcome Origin agents provide is staggering. Our client retention rates jumped by 25% within the first two months.",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=256&h=256&auto=format&fit=crop"
  }
];

const BRANDS = [
  "NexaLogistics", "Vitalis Health", "Estetica", "Global Reach", "Symmetry Tech", "OmniCore"
];

export default function Testimonials() {
  return (
    <section className="py-32 bg-background-app relative overflow-hidden transition-colors">
      {/* Background decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-600/5 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center mb-24">
          <motion.div
            {...FADE_UP}
            className="flex items-center justify-center gap-2 text-indigo-400 font-bold tracking-widest uppercase text-sm mb-4"
          >
            <span className="w-8 h-[1px] bg-indigo-500" />
            Social Proof
            <span className="w-8 h-[1px] bg-indigo-500" />
          </motion.div>
          <motion.h2
            {...FADE_UP}
            transition={{ ...TRANSITION_SMOOTH, delay: 0.1 }}
            className="text-3xl md:text-5xl lg:text-7xl font-bold mb-6 tracking-tighter"
          >
            Trusted by Industry <span className="text-indigo-500">Leaders</span>
          </motion.h2>
          <motion.p
            {...FADE_UP}
            transition={{ ...TRANSITION_SMOOTH, delay: 0.2 }}
            className="text-white/50 max-w-2xl mx-auto text-lg"
          >
            Join the forward-thinking companies that are already scaling with Outcome Origin automation.
          </motion.p>
        </div>

        {/* Brands Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 mb-32 opacity-50 contrast-125 grayscale hover:grayscale-0 transition-all">
          {BRANDS.map((brand, i) => (
            <div key={i} className="flex items-center justify-center p-4 border border-white/5 rounded-2xl bg-white/5">
              <span className="text-xl font-bold tracking-tighter text-white/40">{brand}</span>
            </div>
          ))}
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="p-8 rounded-[2rem] bg-white/5 border border-white/10 relative group hover:bg-white/[0.08] transition-all"
            >
              <Quote className="text-indigo-500 mb-6 group-hover:scale-110 transition-transform" size={40} />
              <p className="text-lg text-white/80 mb-8 leading-relaxed italic">
                "{t.content}"
              </p>
              <div className="flex items-center gap-4 mt-auto">
                <img 
                  src={t.avatar} 
                  alt={t.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-indigo-500/20"
                />
                <div>
                  <h4 className="font-bold text-white">{t.name}</h4>
                  <p className="text-sm text-indigo-400">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
