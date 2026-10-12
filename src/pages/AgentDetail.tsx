import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence, useInView } from 'motion/react';
import { 
  ArrowLeft, Zap, Globe, Cpu, Clock, CheckCircle2, 
  BarChart3, Activity, Shield, Sparkles, Bot, Database, Search 
} from 'lucide-react';
import { AGENTS } from '../data/agents';
import { TRANSITION_SMOOTH, FADE_UP } from '../lib/animations';

export default function AgentDetail() {
  const { id } = useParams();
  const agent = AGENTS.find(a => a.id === id);
  const [liveData, setLiveData] = useState({ tasks: 0, rate: 0 });

  const liveMetricsRef = useRef<HTMLDivElement>(null);
  const liveMetricsInView = useInView(liveMetricsRef, { amount: 0.1 });

  const historyRef = useRef<HTMLDivElement>(null);
  const historyInView = useInView(historyRef, { amount: 0.1 });

  const ctaRef = useRef<HTMLDivElement>(null);
  const ctaInView = useInView(ctaRef, { amount: 0.1 });

  useEffect(() => {
    window.scrollTo(0, 0);
    if (agent) {
      setLiveData({
        tasks: agent.baseMetrics.totalTasks,
        rate: agent.baseMetrics.successRate
      });
      
      const interval = setInterval(() => {
        setLiveData(prev => ({
          tasks: prev.tasks + (Math.random() > 0.7 ? 1 : 0),
          rate: Math.min(100, Math.max(85, prev.rate + (Math.random() > 0.5 ? 0.1 : -0.1)))
        }));
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [agent]);

  if (!agent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050507]">
        <div className="text-center">
          <h2 className="text-4xl font-bold mb-4">Agent Not Found</h2>
          <Link to="/" className="text-indigo-400 hover:text-indigo-300 transition-colors flex items-center justify-center gap-2">
            <ArrowLeft size={20} /> Return to Fleet
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-app pt-32 pb-20 overflow-hidden relative transition-colors duration-300">
      {/* Background Ambience */}
      <div className={`absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-indigo-600/10 to-transparent pointer-events-none`} />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-12 group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> 
          <span>Back to Fleet</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Left Column: Visuals & Identity */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="relative"
            >
              <div className="w-24 h-24 rounded-[2rem] bg-white/5 flex items-center justify-center border border-white/10 shadow-2xl mb-8">
                {agent.icon}
              </div>
              <h1 className="text-6xl md:text-8xl font-bold tracking-tighter mb-4">
                {agent.name}
              </h1>
              <div className="text-xl font-bold text-indigo-400 uppercase tracking-[0.2em] mb-8">
                {agent.role}
              </div>
              <p className="text-slate-400 text-xl leading-relaxed mb-12 max-w-lg">
                {agent.longDescription}
              </p>

              {/* Key Features */}
              <div className="mb-12">
                <div className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-6">Key Capabilities</div>
                <div className="space-y-4">
                  {agent.features.map((feature, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + idx * 0.1 }}
                      className="flex items-start gap-4"
                    >
                      <div className="mt-1 flex-shrink-0 w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                        <CheckCircle2 size={12} />
                      </div>
                      <span className="text-slate-300 font-medium">{feature}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <div className="text-sm font-bold text-slate-500 uppercase tracking-widest">Neural Core Modules</div>
                <div className="flex flex-wrap gap-3">
                  {agent.techStack.map(tech => (
                    <span 
                      key={tech} 
                      className="px-4 py-2 bg-white/5 rounded-xl text-sm font-bold text-slate-300 border border-white/10 hover:border-indigo-500/30 transition-colors"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Performance & Deployment */}
          <div className="lg:col-span-7 space-y-12">
            {/* Live Metrics Card */}
            <div ref={liveMetricsRef} className="min-h-[250px]">
              <AnimatePresence>
                {liveMetricsInView && (
                  <motion.div
                    initial={{ opacity: 0, y: 40, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -40, scale: 0.95 }}
                    transition={TRANSITION_SMOOTH}
                    className="glass p-10 rounded-[3rem] border border-black/5 dark:border-white/10 relative overflow-hidden transition-colors"
                  >
                    <div className="flex items-center justify-between mb-12">
                      <h3 className="text-2xl font-bold">Real-time Performance</h3>
                      <div className="flex items-center gap-2">
                         <motion.div 
                          animate={{ opacity: [1, 0.4, 1] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                          className="w-2 h-2 rounded-full bg-emerald-500"
                        />
                        <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Active System</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div className="space-y-2">
                        <div className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                          <Activity size={14} className="text-blue-400" /> Latency
                        </div>
                        <div className="text-4xl font-bold font-mono">{agent.baseMetrics.responseTime}</div>
                        <div className="text-[10px] text-slate-500">Neural response benchmark</div>
                      </div>
                      <div className="space-y-2">
                        <div className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                          <CheckCircle2 size={14} className="text-emerald-400" /> Success
                        </div>
                        <div className="text-4xl font-bold font-mono text-emerald-400">{liveData.rate.toFixed(1)}%</div>
                        <div className="text-[10px] text-slate-500">Self-healing accuracy rate</div>
                      </div>
                      <div className="space-y-2">
                        <div className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                          <Cpu size={14} className="text-indigo-400" /> Operations
                        </div>
                        <div className="text-4xl font-bold font-mono">{liveData.tasks.toLocaleString()}</div>
                        <div className="text-[10px] text-slate-500">Autonomous tasks completed</div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Historical Analysis */}
            <div ref={historyRef} className="min-h-[350px]">
              <AnimatePresence>
                {historyInView && (
                  <motion.div
                    initial={{ opacity: 0, y: 40, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -40, scale: 0.95 }}
                    transition={TRANSITION_SMOOTH}
                    className="p-10 rounded-[3rem] border border-white/5 bg-white/[0.02]"
                  >
                    <div className="flex items-center justify-between mb-12">
                      <h3 className="text-2xl font-bold">Optimization History</h3>
                      <span className="text-xs font-bold text-slate-500">6 MONTH TRAJECTORY</span>
                    </div>

                    <div className="h-64 flex items-end justify-between gap-4">
                      {agent.historicalData.map((val, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-6 group">
                          <motion.div 
                            initial={{ height: 0 }}
                            animate={{ height: `${val}%` }}
                            className="w-full bg-indigo-500/20 group-hover:bg-indigo-500/40 rounded-t-2xl border-x border-t border-indigo-500/30 transition-colors relative"
                          >
                            <div className="absolute -top-10 left-1/2 -translate-x-1/2 text-sm font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                              {val}%
                            </div>
                          </motion.div>
                          <div className="text-xs font-bold text-slate-500 uppercase">
                            {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][i]}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* CTA / Deployment */}
            <div ref={ctaRef} className="min-h-[220px]">
              <AnimatePresence>
                {ctaInView && (
                  <motion.div
                    initial={{ opacity: 0, y: 40, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -40, scale: 0.95 }}
                    transition={TRANSITION_SMOOTH}
                    className="p-12 rounded-[3.5rem] bg-indigo-600 relative overflow-hidden shadow-2xl"
                  >
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2" />
                    <div className="relative z-10 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-8">
                      <div>
                        <h3 className="text-3xl font-bold mb-2">Ready to Deploy {agent.name}?</h3>
                        <p className="text-indigo-100/70">Integration takes less than 5 minutes with our Secure API Forge.</p>
                      </div>
                      <button className="px-10 py-5 bg-white text-black rounded-2xl font-bold hover:scale-105 transition-transform shadow-xl">
                        Start Integration
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
