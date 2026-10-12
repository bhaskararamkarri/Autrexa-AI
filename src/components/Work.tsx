import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowUpRight, TrendingUp, Users, Clock, Target } from 'lucide-react';
import { useRef } from 'react';
import { TRANSITION_SMOOTH, FADE_LEFT } from '../lib/animations';

const PROJECTS = [
  {
    title: "EcoDental Clinic",
    category: "Medical & Health",
    results: [
      { label: "Bookings", value: "+140%", icon: <TrendingUp size={14} /> },
      { label: "New Leads", value: "850+", icon: <Users size={14} /> }
    ],
    description: "Implemented a full AI booking agent and a premium patient portal, reducing phone time by 70%.",
    image: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=800",
    color: "emerald",
    initialX: -50
  },
  {
    title: "Zenith Real Estate",
    category: "Property Group",
    results: [
      { label: "Matching", value: "92%", icon: <Target size={14} /> },
      { label: "Lead Quality", value: "+80%", icon: <TrendingUp size={14} /> }
    ],
    description: "Automated property matching and lead qualification using behavioral AI, doubling agent closing rates.",
    image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=800",
    color: "cyan",
    initialX: 0
  },
  {
    title: "Solaris Tech Hub",
    category: "SaaS Enterprise",
    results: [
      { label: "Onboarding", value: "2x Faster", icon: <Clock size={14} /> },
      { label: "Support Vol", value: "-45%", icon: <Users size={14} /> }
    ],
    description: "Multi-language customer onboarding automation and autonomous technical support for global users.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800",
    color: "blue",
    initialX: 50
  },
  {
    title: "Luxe Salon & Spa",
    category: "Beauty & Wellness",
    results: [
      { label: "Auto-Replies", value: "99%", icon: <Clock size={14} /> },
      { label: "Growth", value: "3.2x", icon: <TrendingUp size={14} /> }
    ],
    description: "24/7 WhatsApp automation for appointments and inventory updates directly integrated with CRM.",
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=800",
    color: "indigo",
    initialX: -50
  },
  {
    title: "Aura Luxury",
    category: "E-Commerce",
    results: [
      { label: "Conversion", value: "+28%", icon: <TrendingUp size={14} /> },
      { label: "Retention", value: "45%", icon: <Users size={14} /> }
    ],
    description: "AI-driven personalized styling recommendations and automated inventory forecasting systems.",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=800",
    color: "rose",
    initialX: 0
  },
  {
    title: "The Urban Grill",
    category: "Restaurant",
    results: [
      { label: "Reservations", value: "+210%", icon: <Users size={14} /> },
      { label: "Efficiency", value: "High", icon: <Clock size={14} /> }
    ],
    description: "Automated reservation system and digital menu with AI-driven upsell recommendations.",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=800",
    color: "purple",
    initialX: 50
  }
];

function ProjectCard({ project, index }: { project: typeof PROJECTS[0], index: number, key?: any }) {
  const cardRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"]
  });

  // Parallax effect for the image
  const imageY = useTransform(scrollYProgress, [0, 1], ["-15%", "15%"]);
  
  return (
    <motion.div
      ref={cardRef}
      initial={{ 
        opacity: 0, 
        y: 60, 
        x: project.initialX,
        scale: 0.95
      }}
      whileInView={{ 
        opacity: 1, 
        y: 0, 
        x: 0,
        scale: 1
      }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ 
        ...TRANSITION_SMOOTH, 
        delay: index * 0.1,
      }}
      className="group relative"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] glass border-white/10 mb-6">
        {/* Parallax Image */}
        <motion.img 
          style={{ y: imageY, scale: 1.2 }}
          src={project.image} 
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-125" 
          alt={project.title}
          referrerPolicy="no-referrer"
        />
        
        {/* Frosted Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#020203] via-transparent to-transparent opacity-80" />
        
        {/* Content Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-8">
          <div className="flex flex-wrap gap-3 mb-6">
            {project.results.map((result, j) => (
              <motion.div 
                key={j} 
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + (j * 0.1) }}
                className="glass px-3 py-1.5 rounded-full flex items-center gap-2 border-white/20"
              >
                <span className={`text-${project.color}-400`}>{result.icon}</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#f8fafc]">{result.label}: {result.value}</span>
              </motion.div>
            ))}
          </div>
          
          <div className="flex items-center justify-between transition-transform duration-500 group-hover:-translate-y-2">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 mb-1">{project.category}</div>
              <h3 className="text-2xl font-bold text-white">{project.title}</h3>
            </div>
            <motion.div 
              whileHover={{ rotate: 45 }}
              className="w-12 h-12 glass rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100"
            >
              <ArrowUpRight size={24} className="text-white" />
            </motion.div>
          </div>
        </div>
      </div>

      <motion.p 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="px-4 text-slate-400 text-sm leading-relaxed"
      >
        {project.description}
      </motion.p>
    </motion.div>
  );
}

export default function Work() {
  return (
    <section id="work" className="py-32 max-w-7xl mx-auto px-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
        <div className="max-w-2xl">
          <motion.div
            {...FADE_LEFT}
            className="flex items-center gap-2 text-indigo-400 font-bold tracking-widest text-xs uppercase mb-4"
          >
            <span className="w-8 h-[1px] bg-indigo-500" />
            Featured Transformations
          </motion.div>
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold">
            Real Impact. <br />
            <span className="text-slate-500">Measurable Growth.</span>
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
        {PROJECTS.map((project, i) => (
          <ProjectCard key={i} project={project} index={i} />
        ))}
      </div>
    </section>
  );
}

