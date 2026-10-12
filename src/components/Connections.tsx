import { motion } from 'motion/react';
import { Bot, Users, ShieldCheck, Zap, Activity, Globe } from 'lucide-react';
import { useRef } from 'react';
import { TRANSITION_SMOOTH, FADE_UP } from '../lib/animations';

const NODES = [
  { id: 'agency', label: 'THE COMMAND CENTER', sub: 'Monitoring & ROI', icon: <ShieldCheck size={20} />, x: '50%', y: '50%', color: 'indigo' },
  { id: 'agent-1', label: 'LEAD AGENT', sub: 'Qualification Bot', icon: <Bot size={18} />, x: '15%', y: '30%', color: 'emerald' },
  { id: 'agent-2', label: 'SALES AGENT', sub: 'WhatsApp Closer', icon: <Bot size={18} />, x: '15%', y: '70%', color: 'emerald' },
  { id: 'client-1', label: 'SMB PORTAL', sub: 'Medical Group', icon: <Users size={18} />, x: '85%', y: '25%', color: 'purple' },
  { id: 'client-2', label: 'SALON DASH', sub: 'Luxe Beauty', icon: <Users size={18} />, x: '85%', y: '75%', color: 'purple' },
];

function ConnectionLine({ from, to, delay = 0, color = 'white' }: { from: typeof NODES[0], to: typeof NODES[0], delay?: number, color?: string }) {
  const gradientId = `grad-${from.id}-${to.id}`;
  
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
      <defs>
        <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1={from.x} y1={from.y} x2={to.x} y2={to.y}>
          <stop offset="0%" stopColor={color} stopOpacity="0" />
          <stop offset="50%" stopColor={color} stopOpacity="0.8" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Base static line (more visible per user request) */}
      <line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke="rgba(255,255,255,0.02)"
        strokeWidth="1"
      />
      
      {/* Rhythmic Breathing Line */}
      <motion.line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke={color}
        strokeWidth="1"
        animate={{ 
          opacity: [0.03, 0.15, 0.03],
          strokeWidth: [1, 1.3, 1]
        }}
        transition={{ 
          duration: 4 + Math.random() * 2, 
          repeat: Infinity, 
          ease: "easeInOut",
          delay: delay 
        }}
      />

      {/* Persistent Flowing Stream (Subtle) */}
      <motion.line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke={color}
        strokeWidth="0.5"
        strokeDasharray="2, 6"
        animate={{ strokeDashoffset: [0, -16] }}
        transition={{ 
          duration: 3, 
          repeat: Infinity, 
          ease: "linear"
        }}
        className="opacity-20"
      />

      {/* Floating Data Burst (The actual "Pulse") */}
      <motion.line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke={`url(#${gradientId})`}
        strokeWidth="3.5"
        filter="url(#glow)"
        strokeDasharray="80 160"
        animate={{ strokeDashoffset: [240, -240] }}
        transition={{ 
          duration: 3.5, 
          repeat: Infinity, 
          ease: "linear",
          delay: delay 
        }}
        className="opacity-60"
      />

      {/* Secondary Fast Stream (Data Packets) */}
      <motion.line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke={color}
        strokeWidth="1.5"
        strokeDasharray="4 24"
        animate={{ strokeDashoffset: [0, -120] }}
        transition={{ 
          duration: 2, 
          repeat: Infinity, 
          ease: "linear",
          delay: delay + 0.5
        }}
        className="opacity-40"
      />

      {/* Pulse Aura (Glow that expands as data passes) */}
      <motion.line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke={color}
        strokeWidth="4"
        filter="url(#glow)"
        animate={{ 
          opacity: [0, 0.1, 0],
          strokeWidth: [2, 6, 2]
        }}
        transition={{ 
          duration: 3.5, 
          repeat: Infinity, 
          ease: "easeInOut",
          delay: delay 
        }}
      />

      {/* Fast Data Particles */}
      {[0, 1].map((p) => (
        <motion.circle
          key={p}
          r="1.5"
          fill="white"
          filter="url(#glow)"
          initial={{ opacity: 0 }}
          animate={{ 
            cx: [from.x, to.x],
            cy: [from.y, to.y],
            opacity: [0, 1, 0],
            scale: [0.5, 1.2, 0.5]
          }}
          transition={{ 
            duration: 2, 
            repeat: Infinity, 
            delay: delay + (p * 1),
            ease: "easeOut" 
          }}
        />
      ))}
    </svg>
  );
}

export default function Connections() {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <section id="ecosystem" className="py-32 max-w-7xl mx-auto px-6 overflow-hidden">
      <div className="text-center mb-24">
        <motion.div
           {...FADE_UP}
           className="text-indigo-400 font-bold tracking-widest text-xs uppercase mb-4"
        >
          The Unified Nervous System
        </motion.div>
        <motion.h2 
          {...FADE_UP}
          transition={{ ...TRANSITION_SMOOTH, delay: 0.1 }}
          className="text-4xl md:text-7xl font-bold mb-6"
        >
          Connected <span className="text-slate-500 italic">Intelligence</span>
        </motion.h2>
        <motion.p 
          {...FADE_UP}
          transition={{ ...TRANSITION_SMOOTH, delay: 0.2 }}
          className="text-slate-400 max-w-xl mx-auto"
        >
          We bridge the gap between your business, your customers, and our autonomous AI fleet. 
          Everything connected. Everything optimized.
        </motion.p>
      </div>

      <div ref={containerRef} className="relative h-[600px] md:h-[800px] glass rounded-[3rem] p-8 overflow-hidden border-white/5">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-grid opacity-10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-600/5 rounded-full blur-[100px]" />

        {/* Dynamic Connection Lines */}
        <ConnectionLine from={NODES[0]} to={NODES[1]} delay={0} color="rgba(16, 185, 129, 0.2)" />
        <ConnectionLine from={NODES[0]} to={NODES[2]} delay={1.5} color="rgba(16, 185, 129, 0.2)" />
        <ConnectionLine from={NODES[1]} to={NODES[3]} delay={0.5} />
        <ConnectionLine from={NODES[2]} to={NODES[4]} delay={2} />
        <ConnectionLine from={NODES[3]} to={NODES[0]} delay={3} color="rgba(129, 140, 248, 0.2)" />
        <ConnectionLine from={NODES[4]} to={NODES[0]} delay={4.5} color="rgba(129, 140, 248, 0.2)" />

        {/* Nodes */}
        {NODES.map((node, i) => (
          <motion.div
            key={node.id}
            {...FADE_UP}
            transition={{ ...TRANSITION_SMOOTH, delay: i * 0.1 }}
            style={{ 
              left: node.x, 
              top: node.y,
              transform: 'translate(-50%, -50%)'
            }}
            className={`absolute z-10 flex flex-col items-center group`}
          >
            <motion.div 
              whileHover="hover"
              whileTap="tap"
              initial="initial"
              className="relative mb-4 group cursor-pointer"
            >
              {/* Animated Glow Halo */}
              <motion.div
                variants={{
                  initial: { opacity: 0, scale: 0.8, filter: 'blur(10px)' },
                  hover: { opacity: 0.6, scale: 1.3, filter: 'blur(20px)' },
                  tap: { opacity: 1, scale: 1.6, filter: 'blur(30px)' }
                }}
                className={`absolute inset-0 bg-${node.color}-500 rounded-2xl md:rounded-3xl -z-10`}
              />

              <motion.div 
                variants={{
                  initial: { scale: 1, filter: 'brightness(1)' },
                  hover: { scale: 1.1, filter: 'brightness(1.1)' },
                  tap: { scale: 1.2, filter: 'brightness(1.5)' }
                }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl md:rounded-3xl glass flex items-center justify-center relative border-${node.color}-500/20 group-hover:border-${node.color}-500/50 transition-colors shadow-2xl overflow-visible`}
              >
                <div className={`absolute inset-0 bg-${node.color}-500/5 rounded-inherit`} />
                <div className={`text-${node.color}-400 group-hover:text-${node.color}-300 transition-colors pointer-events-none`}>
                  {node.icon}
                </div>
                
                {/* Internal Bloom */}
                <motion.div 
                  variants={{
                    initial: { opacity: 0 },
                    hover: { opacity: 0.3 }
                  }}
                  className={`absolute inset-0 bg-${node.color}-400 blur-md rounded-inherit pointer-events-none`}
                />

                {/* Pulsing Ring */}
                <div className={`absolute inset-0 rounded-inherit border border-${node.color}-500/20 animate-ping opacity-20`} />
              </motion.div>
            </motion.div>
            
            <motion.div 
              variants={{
                initial: { opacity: 0.8 },
                hover: { opacity: 1, scale: 1.05 }
              }}
              className="text-center whitespace-nowrap"
            >
              <div className="relative inline-block">
                <motion.div 
                  className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-[#f8fafc] mb-1 relative z-10"
                  animate={{ 
                    textShadow: [
                      "0 0 0px rgba(255,255,255,0)",
                      "0 0 8px rgba(255,255,255,0.3)",
                      "0 0 0px rgba(255,255,255,0)"
                    ]
                  }}
                  transition={{ 
                    duration: 3, 
                    repeat: Infinity, 
                    ease: "easeInOut" 
                  }}
                >
                  {node.label}
                </motion.div>
                
                {/* Shimmer Overlay */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 z-20 pointer-events-none"
                  animate={{ 
                    left: ['-100%', '200%'] 
                  }}
                  transition={{ 
                    duration: 3, 
                    repeat: Infinity, 
                    ease: "easeInOut",
                    repeatDelay: 2
                  }}
                />
              </div>
              <div className="text-[8px] md:text-[10px] text-slate-500 font-medium uppercase tracking-tighter opacity-80">{node.sub}</div>
            </motion.div>
          </motion.div>
        ))}

        {/* Floating Metrics */}
        <motion.div 
          animate={{ x: [0, 20, 0], y: [0, -10, 0] }}
          transition={{ duration: 5, repeat: Infinity }}
          className="absolute top-10 right-10 glass p-4 rounded-xl border-white/5 flex items-center gap-3 backdrop-blur-md"
        >
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Activity size={16} />
          </div>
          <div>
            <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Network Health</div>
            <div className="text-xs font-bold">OPTIMAL (99.9%)</div>
          </div>
        </motion.div>

        <motion.div 
          animate={{ x: [0, -20, 0], y: [0, 10, 0] }}
          transition={{ duration: 7, repeat: Infinity }}
          className="absolute bottom-10 left-10 glass p-4 rounded-xl border-white/5 flex items-center gap-3 backdrop-blur-md"
        >
          <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Globe size={16} />
          </div>
          <div>
            <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Global Sync</div>
            <div className="text-xs font-bold">DEPLOYED ACROSS 12 NODES</div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
