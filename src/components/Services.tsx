import { motion } from 'motion/react';
import { Globe, MessageSquare, Bot, Target, Settings, Search, ArrowUpRight, PenTool, BarChart3, ShieldCheck } from 'lucide-react';
import { ReactNode } from 'react';
import { TRANSITION_SMOOTH, FADE_UP, FADE_LEFT } from '../lib/animations';

interface ServiceCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  index: number;
  key?: any;
}

function ServiceCard({ icon, title, description, index }: ServiceCardProps) {
  return (
    <motion.div
      {...FADE_UP}
      transition={{ ...TRANSITION_SMOOTH, delay: index * 0.1 }}
      whileHover={{ y: -10 }}
      className="group relative h-full flex flex-col p-8 glass rounded-[2rem] overflow-hidden hover:border-indigo-500/50 transition-colors"
    >
      <div className="absolute top-0 right-0 p-8 text-white/10 group-hover:text-indigo-500/40 transition-colors">
        <ArrowUpRight size={40} />
      </div>
      
      <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-8">
        {icon}
      </div>

      <h3 className="text-2xl font-bold mb-4">{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed flex-grow">
        {description}
      </p>

      <div className="mt-8 pt-6 border-t border-white/5 group-hover:border-indigo-500/20">
        <span className="text-xs font-bold uppercase tracking-widest text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">Learn More</span>
      </div>
    </motion.div>
  );
}

const SERVICES = [
  {
    icon: <Globe size={24} />,
    title: "Premium Web Dev",
    description: "High-end, performance-optimized websites built to convert visitors into loyal clients."
  },
  {
    icon: <Bot size={24} />,
    title: "AI Chatbots",
    description: "24/7 intelligent customer support that answers queries and books appointments automatically."
  },
  {
    icon: <MessageSquare size={24} />,
    title: "WhatsApp Automation",
    description: "Seamless business communication and marketing automation directly on WhatsApp."
  },
  {
    icon: <Target size={24} />,
    title: "Lead Generation",
    description: "Multi-channel lead capture systems coupled with automated follow-ups."
  },
  {
    icon: <Settings size={24} />,
    title: "CRM Automation",
    description: "End-to-end workflow automation that eliminates manual data entry and human error."
  },
  {
    icon: <Search size={24} />,
    title: "SEO Optimization",
    description: "Strategic search engine positioning to ensure your business dominates local search results."
  },
  {
    icon: <PenTool size={24} />,
    title: "Content Ecosystem",
    description: "AI-powered content creation and distribution strategies that build authority across all social channels."
  },
  {
    icon: <BarChart3 size={24} />,
    title: "Data Analytics",
    description: "Custom business intelligence dashboards that transform raw data into actionable growth insights."
  },
  {
    icon: <ShieldCheck size={24} />,
    title: "Security & Compliance",
    description: "Enterprise-grade protection systems ensuring your automated workflows remain secure and compliant."
  }
];

export default function Services() {
  return (
    <section id="services" className="py-32 max-w-7xl mx-auto px-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
        <div className="max-w-2xl">
          <motion.div
            {...FADE_LEFT}
            className="flex items-center gap-2 text-indigo-400 font-bold tracking-widest text-xs uppercase mb-4"
          >
            <span className="w-8 h-[1px] bg-indigo-500" />
            Core Solutions
          </motion.div>
          <motion.h2 
            {...FADE_UP}
            className="text-3xl md:text-5xl lg:text-6xl font-bold"
          >
            Automate Growth. <br />
            <span className="text-slate-500">Dominate Markets.</span>
          </motion.h2>
        </div>
        <motion.p 
          {...FADE_UP}
          transition={{ ...TRANSITION_SMOOTH, delay: 0.1 }}
          className="text-slate-400 max-w-sm"
        >
          We provide the tools and systems that allow you to focus on your business while we handle the digital heavy lifting.
        </motion.p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SERVICES.map((item, i) => (
          <ServiceCard 
            key={i} 
            icon={item.icon} 
            title={item.title} 
            description={item.description} 
            index={i} 
          />
        ))}
      </div>
    </section>
  );
}
