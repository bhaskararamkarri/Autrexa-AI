import { motion } from 'motion/react';
import { Figma, Framer, Github, Gitlab, Slack, Trello } from 'lucide-react';

const COMPANIES = [
  { name: 'Acme Corp', icon: <Figma size={32} /> },
  { name: 'GlobalX', icon: <Github size={32} /> },
  { name: 'Quantum', icon: <Gitlab size={32} /> },
  { name: 'Nexus', icon: <Framer size={32} /> },
  { name: 'Synergy', icon: <Slack size={32} /> },
  { name: 'OmniTech', icon: <Trello size={32} /> },
];

export default function CompanyLogos() {
  return (
    <section className="py-20 border-t border-black/5 dark:border-white/5 bg-black/5 dark:bg-white/5 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-10">
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">
            Trusted by innovative companies worldwide
          </p>
        </div>
        
        <div className="flex flex-wrap justify-center items-center gap-12 md:gap-20 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
          {COMPANIES.map((company, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              viewport={{ once: true }}
              className="flex items-center gap-3 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              {company.icon}
              <span className="text-xl font-bold tracking-tight">{company.name}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
