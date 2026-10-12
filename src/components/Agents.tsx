import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { Bot, Zap, Shield, Sparkles, Database, ArrowRight, Search, Timer, CheckCircle2, Activity, X, Globe, Cpu, Clock, BarChart3 } from 'lucide-react';
import { TRANSITION_SMOOTH, FADE_UP } from '../lib/animations';
import { AGENTS } from '../data/agents';

function Sparkline({ data, color }: { data: number[], color: string }) {
  if (!data || data.length < 2) return null;
  
  const width = 45;
  const height = 12;
  const padding = 1;
  const adjHeight = height - (padding * 2);
  
  // Create a smooth curve using a simplified path
  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - padding - ((val - 85) / 15) * adjHeight;
    return { x, y };
  });

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const midX = (curr.x + next.x) / 2;
    d += ` Q ${curr.x} ${curr.y}, ${midX} ${(curr.y + next.y) / 2} T ${next.x} ${next.y}`;
  }

  const areaD = `${d} L ${width} ${height} L 0 ${height} Z`;

  return (
    <div className="relative group/sparkline">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
        <defs>
          <linearGradient id="sparkline-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        
        {/* Area Fill */}
        <motion.path
          d={areaD}
          fill="url(#sparkline-gradient)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
        />
        
        {/* Animated Line */}
        <motion.path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
        />
        
        {/* Pulsing endpoint */}
        <motion.circle
          cx={points[points.length - 1].x}
          cy={points[points.length - 1].y}
          r="1.5"
          fill={color}
          initial={{ scale: 0 }}
          animate={{ scale: [1, 2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </svg>
    </div>
  );
}

// Simulated API for live performance metrics
const fetchAgentMetrics = async (agentId: string) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200));
  
  const agent = AGENTS.find(a => a.id === agentId);
  const baseRate = agent?.baseMetrics.successRate || 90;
  
  const rand = Math.random();
  let status = 'Online';
  if (rand > 0.8) status = 'Busy';
  else if (rand > 0.6) status = 'Idle';

  return {
    rate: Math.min(100, Math.max(85, baseRate + (Math.random() * 4 - 2))),
    tasks: (agent?.baseMetrics.totalTasks || 1000) + Math.floor(Math.random() * 100),
    status,
    timestamp: new Date().toISOString()
  };
};

export default function Agents() {
  const [liveData, setLiveData] = useState<Record<string, { tasks: number, rate: number, rateHistory: number[], status: string }>>({});
  const [loadingAgents, setLoadingAgents] = useState<Record<string, boolean>>({});
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('All');
  
  // Deployment Simulation State
  const [deployingAgentId, setDeployingAgentId] = useState<string | null>(null);
  const [deploymentStep, setDeploymentStep] = useState(0);
  const [isDeployed, setIsDeployed] = useState(false);
  const agentsGridRef = useRef<HTMLDivElement>(null);

  // Smooth scroll into view when sorting or filtering
  useEffect(() => {
    // Only scroll if we actually have search terms or non default role, 
    // to avoid auto scrolling on first load.
    if ((searchTerm !== '' || selectedRole !== 'All') && agentsGridRef.current) {
      agentsGridRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [searchTerm, selectedRole]);

  const deploymentSteps = [
    "Initializing Neural Core",
    "Syncing Knowledge Base",
    "Establishing Ecosystem Link",
    "Finalizing Node Security",
    "Agent Online"
  ];

  const handleQuickDeploy = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setDeployingAgentId(id);
    setDeploymentStep(0);
    setIsDeployed(false);
  };

  const playSuccessSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'sine';
      // Low to high sweep for "success"
      oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
      oscillator.frequency.exponentialRampToValueAtTime(1046.50, audioCtx.currentTime + 0.1); // C6
      
      gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.5);
    } catch (e) {
      console.warn("AudioContext not supported or blocked", e);
    }
  };

  const startDeployment = () => {
    setDeploymentStep(1);
    const interval = setInterval(() => {
      setDeploymentStep(prev => {
        if (prev >= deploymentSteps.length - 1) {
          clearInterval(interval);
          setIsDeployed(true);
          playSuccessSound();
          return prev;
        }
        return prev + 1;
      });
    }, 1000); // slightly faster for better UX
  };

  const filteredAgents = AGENTS.filter(agent => {
    const matchesSearch = agent.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         agent.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         agent.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = selectedRole === 'All' || agent.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  const roles = ['All', ...Array.from(new Set(AGENTS.map(agent => agent.role)))];

  const selectedAgent = AGENTS.find(a => a.id === selectedAgentId);

  // Handle dynamic data fetching simulation
  useEffect(() => {
    const initAndFetch = async () => {
      // 1. Initial State Setup
      const initialData: Record<string, { tasks: number, rate: number, rateHistory: number[], status: string }> = {};
      AGENTS.forEach(agent => {
        initialData[agent.id] = { 
          tasks: agent.baseMetrics.totalTasks, 
          rate: agent.baseMetrics.successRate,
          rateHistory: Array(5).fill(agent.baseMetrics.successRate),
          status: 'Online'
        };
      });
      setLiveData(initialData);

      // 2. Initial Fetch with loading state
      AGENTS.forEach(async (agent) => {
        setLoadingAgents(prev => ({ ...prev, [agent.id]: true }));
        try {
          const result = await fetchAgentMetrics(agent.id);
          setLiveData(prev => {
            const current = prev[agent.id] || initialData[agent.id];
            return {
              ...prev,
              [agent.id]: {
                tasks: result.tasks,
                rate: result.rate,
                rateHistory: [...current.rateHistory.slice(1), result.rate],
                status: result.status
              }
            };
          });
        } finally {
          setLoadingAgents(prev => ({ ...prev, [agent.id]: false }));
        }
      });
    };

    initAndFetch();

    // 3. Periodic Updates (Simulating real-time traffic)
    const interval = setInterval(() => {
      const luckyAgent = AGENTS[Math.floor(Math.random() * AGENTS.length)];
      fetchAgentMetrics(luckyAgent.id).then(result => {
        setLiveData(prev => {
          if (!prev[luckyAgent.id]) return prev;
          const current = prev[luckyAgent.id];
          return {
            ...prev,
            [luckyAgent.id]: {
              tasks: result.tasks,
              rate: result.rate,
              rateHistory: [...current.rateHistory.slice(1), result.rate],
              status: result.status
            }
          };
        });
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section id="agents" className="py-32 bg-background-app border-y border-black/5 dark:border-white/5 relative overflow-hidden transition-colors duration-300">
      {/* Background Ambience */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-600/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/4" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-[100px] translate-y-1/4 -translate-x-1/4" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center mb-20">
          <motion.div
            {...FADE_UP}
            className="text-indigo-400 font-bold tracking-[0.2em] text-xs uppercase mb-4"
          >
            Digital Workforce
          </motion.div>
          <motion.h2
            {...FADE_UP}
            transition={{ ...TRANSITION_SMOOTH, delay: 0.1 }}
            className="text-3xl md:text-5xl lg:text-7xl font-bold mb-6 tracking-tighter"
          >
            Meet the <span className="text-indigo-500">Autonomous</span> Fleet
          </motion.h2>
          <motion.p
             {...FADE_UP}
             transition={{ ...TRANSITION_SMOOTH, delay: 0.2 }}
             className="text-slate-400 max-w-2xl mx-auto text-lg"
          >
            Our agents don't just "chat." They process data, make decisions, and execute actions to grow your bottom line. Click any agent to see deep metrics.
          </motion.p>
        </div>

        {/* Trusted By Section */}
        <div className="mb-20 text-center">
          <motion.p
            {...FADE_UP}
            transition={{ ...TRANSITION_SMOOTH, delay: 0.3 }}
            className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em] mb-8"
          >
            Trusted by industry leaders
          </motion.p>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all">
            {[
              { name: "Veracity", icon: <Shield size={20} /> },
              { name: "Equinox", icon: <Activity size={20} /> },
              { name: "Lumina", icon: <Sparkles size={20} /> },
              { name: "Prism", icon: <Zap size={20} /> },
              { name: "Nautilus", icon: <Database size={20} /> }
            ].map((partner, i) => (
              <motion.div
                key={partner.name}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                animate={{ 
                  y: [0, -2, 0],
                  scale: [1, 1.05, 1]
                }}
                transition={{ 
                  delay: i * 0.1,
                  repeat: Infinity,
                  duration: 4 + i,
                  ease: "easeInOut"
                }}
                className="flex items-center gap-2 cursor-default"
              >
                <div className="text-indigo-400">{partner.icon}</div>
                <span className="text-xl font-bold tracking-tighter text-slate-300">{partner.name}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-12 space-y-6 scroll-mt-24" ref={agentsGridRef}>
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
              <input 
                type="text" 
                placeholder="Search agents, roles, or capabilities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
              />
            </div>
            
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {roles.map((role) => (
                <button
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                    selectedRole === role 
                      ? "bg-indigo-600 text-white border-transparent shadow-lg shadow-indigo-500/20" 
                      : "bg-white/5 text-slate-400 border-white/5 hover:bg-white/10"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredAgents.length > 0 ? (
          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
            <AnimatePresence mode="popLayout">
              {filteredAgents.map((agent, i) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  key={agent.id}
                transition={{ ...TRANSITION_SMOOTH, delay: i * 0.05 }}
                whileHover={{ y: -5, scale: 1.02 }}
              onClick={() => setSelectedAgentId(agent.id)}
              className="group relative p-[1px] rounded-3xl bg-gradient-to-b from-white/10 to-transparent hover:from-indigo-500/30 transition-all cursor-pointer"
            >
              <div className="bg-background-app rounded-[1.4rem] p-5 h-full flex flex-col border border-black/5 dark:border-white/5 relative overflow-hidden group-hover:border-indigo-500/40 transition-colors shadow-sm">
                {/* Glow Effect */}
                <div className="absolute top-0 left-0 w-16 h-16 bg-indigo-500/5 blur-3xl -translate-x-1/2 -translate-y-1/2 group-hover:bg-indigo-500/10 transition-colors" />
                
                <div className={`w-12 h-12 rounded-xl bg-white/5 mb-6 flex items-center justify-center border border-white/10 group-hover:border-indigo-500/30 transition-all shadow-inner`}>
                  <motion.div
                    animate={{ 
                      y: [0, -3, 0],
                      rotate: [0, 5, 0, -5, 0]
                    }}
                    transition={{ 
                      duration: 6, 
                      repeat: Infinity, 
                      ease: "easeInOut" 
                    }}
                  >
                    {agent.icon}
                  </motion.div>
                </div>

                <div className="flex items-start justify-between mb-1">
                  <div>
                    <h3 className="text-xl font-bold">{agent.name}</h3>
                    <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">
                      {agent.role}
                    </div>
                  </div>
                  <span className="text-[8px] font-bold px-1.5 py-0.5 bg-indigo-500/10 rounded-full text-indigo-400 border border-indigo-500/20 uppercase tracking-widest leading-none shrink-0">
                    {agent.stats}
                  </span>
                </div>
                
                <div className="h-[1px] w-full bg-gradient-to-r from-white/10 to-transparent my-4" />

                <p className="text-slate-400 text-[13px] leading-relaxed mb-4 line-clamp-2">
                  {agent.description}
                </p>

                <Link
                  to={`/agent/${agent.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-2 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors mb-6 group/link"
                >
                  Learn More <ArrowRight size={12} className="group-hover/link:translate-x-1 transition-transform" />
                </Link>

                {/* Performance Metrics Section */}
                <div className="bg-white/5 rounded-xl p-3 mb-5 border border-white/5 group-hover:border-indigo-500/10 transition-colors relative overflow-hidden">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-[8px] font-bold text-indigo-400 uppercase tracking-[0.2em]">Live Stats</div>
                    <div className="flex items-center gap-1.5 relative">
                      {(() => {
                        const status = liveData[agent.id]?.status || 'Online';
                        const colorClass = status === 'Online' ? 'bg-emerald-500' : status === 'Busy' ? 'bg-amber-500' : 'bg-slate-400';
                        const blurColor = status === 'Online' ? 'bg-emerald-400' : status === 'Busy' ? 'bg-amber-400' : 'bg-slate-300';
                        const shadowClass = status === 'Online' ? 'shadow-[0_0_8px_rgba(16,185,129,0.6)]' : status === 'Busy' ? 'shadow-[0_0_8px_rgba(245,158,11,0.6)]' : 'shadow-[0_0_8px_rgba(148,163,184,0.6)]';
                        const textClass = status === 'Online' ? 'text-emerald-500' : status === 'Busy' ? 'text-amber-500' : 'text-slate-400';
                        
                        return (
                          <>
                            <motion.div 
                              animate={{ opacity: [1, 0.4, 1], scale: [1, 1.2, 1] }}
                              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                              className={`w-1.5 h-1.5 rounded-full ${colorClass} ${shadowClass} relative z-10`}
                            />
                            <motion.div 
                              animate={{ scale: [1, 2.5], opacity: [0.5, 0] }}
                              transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
                              className={`absolute left-0 w-1.5 h-1.5 rounded-full ${blurColor} blur-sm`}
                            />
                            <span className={`text-[8px] font-bold uppercase tracking-wider ${textClass}`}>
                              {status}
                            </span>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                  
                  {/* Subtle Scanline Animation */}
                  <motion.div 
                    animate={{ y: ["0%", "200%"] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-500/5 to-transparent h-1/2 pointer-events-none"
                  />

                  <div className="space-y-2 relative z-10">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Timer size={10} className="text-indigo-400" />
                        <span className="text-[9px] font-medium">Latency</span>
                      </div>
                      <span className="text-[10px] font-mono text-white">{agent.baseMetrics.responseTime}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <CheckCircle2 size={10} className="text-emerald-400" />
                        <span className="text-[9px] font-medium">Success</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {loadingAgents[agent.id] ? (
                          <div className="w-10 h-2 bg-white/5 animate-pulse rounded" />
                        ) : (
                          <>
                            {liveData[agent.id]?.rateHistory && (
                              <Sparkline data={liveData[agent.id].rateHistory} color="#10b981" />
                            )}
                            <AnimatePresence mode="wait">
                              <motion.span 
                                key={liveData[agent.id]?.rate.toFixed(1)}
                                initial={{ opacity: 0.5, scale: 1.1 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="text-[10px] font-mono text-white"
                              >
                                {liveData[agent.id]?.rate.toFixed(1)}%
                              </motion.span>
                            </AnimatePresence>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Activity size={10} className="text-cyan-400" />
                        <span className="text-[9px] font-medium">Ops</span>
                      </div>
                      {loadingAgents[agent.id] ? (
                        <div className="w-8 h-2 bg-white/5 animate-pulse rounded" />
                      ) : (
                        <AnimatePresence mode="wait">
                          <motion.span 
                            key={liveData[agent.id]?.tasks}
                            initial={{ opacity: 0.5, scale: 1.1, color: "#818cf8" }}
                            animate={{ opacity: 1, scale: 1, color: "#ffffff" }}
                            className="text-[10px] font-mono text-white"
                          >
                            {liveData[agent.id]?.tasks.toLocaleString()}
                          </motion.span>
                        </AnimatePresence>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div 
                    onClick={() => setSelectedAgentId(agent.id)}
                    className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[10px] font-bold border border-white/10 transition-all flex items-center justify-center gap-2"
                  >
                    View Briefing <BarChart3 size={12} />
                  </div>
                  <button 
                    onClick={(e) => handleQuickDeploy(e, agent.id)}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-bold border border-indigo-500/20 shadow-lg shadow-indigo-500/10 transition-all flex items-center justify-center gap-2"
                  >
                    Quick Deploy <Zap size={12} fill="currentColor" />
                  </button>
                </div>
              </div>
            </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-20 text-center"
          >
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-500 border border-white/10">
              <Search size={32} />
            </div>
            <h3 className="text-2xl font-bold mb-2">No agents found</h3>
            <p className="text-slate-400">Try adjusting your search terms or filters.</p>
            <button 
              onClick={() => { setSearchTerm(''); setSelectedRole('All'); }}
              className="mt-6 text-indigo-400 font-bold hover:text-indigo-300 transition-colors"
            >
              Clear all filters
            </button>
          </motion.div>
        )}

        {/* Sticky CTA Banner */}
        <AnimatePresence>
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, margin: "100px" }}
            transition={{ type: "spring", stiffness: 100, damping: 20, delay: 0.5 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[90] w-[95%] md:w-[90%] max-w-4xl"
          >
            <div className="glass-dark border border-white/10 rounded-[2rem] md:rounded-[2.5rem] p-4 md:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-2xl flex flex-col md:flex-row items-center justify-between gap-4 md:gap-6 overflow-hidden relative group">
              {/* Subtle background pulse */}
              <div className="absolute inset-0 bg-indigo-600/5 group-hover:bg-indigo-600/10 transition-colors pointer-events-none" />
              
              <div className="flex items-center gap-4 md:gap-6 relative z-10 w-full md:w-auto">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-indigo-500/10 flex items-center justify-center shrink-0 border border-indigo-500/20">
                  <Sparkles className="text-indigo-400" size={20} />
                </div>
                <div className="text-left">
                  <h4 className="text-base md:text-xl font-bold tracking-tight">Scale your operations with AI.</h4>
                  <p className="text-slate-400 text-xs md:text-sm hidden sm:block">Custom deployment strategy for your autonomous agents.</p>
                </div>
              </div>

              <div className="flex items-center gap-3 relative z-10 w-full md:w-auto">
                <Link 
                  to="/onboarding"
                  className="flex-1 md:flex-none px-5 md:px-6 py-2.5 md:py-3 bg-white text-black rounded-xl md:rounded-2xl font-bold hover:scale-105 transition-transform flex items-center justify-center gap-2 shadow-xl whitespace-nowrap text-sm"
                >
                  Book Strategy Call <ArrowRight size={18} />
                </Link>
              </div>

              {/* Decorative side element */}
              <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-indigo-500/10 to-transparent pointer-events-none hidden md:block" />
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Global Deployment Simulation Modal */}
        <AnimatePresence>
          {deployingAgentId && (
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => !deploymentStep && setDeployingAgentId(null)}
                className="absolute inset-0 bg-black/95 backdrop-blur-md"
              />
              
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="bg-background-app w-full max-w-md rounded-[2.5rem] border border-black/5 dark:border-white/10 relative overflow-hidden shadow-[0_0_50px_rgba(79,70,229,0.1)] dark:shadow-[0_0_50px_rgba(79,70,229,0.2)]"
              >
                {/* Modal Glow */}
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
                
                <div className="p-10 text-center">
                  <div className="w-20 h-20 rounded-3xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-8 relative">
                    <Zap size={32} className={`${deploymentStep > 0 ? "text-indigo-400 animate-pulse" : "text-slate-500"}`} />
                    {deploymentStep > 0 && !isDeployed && (
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                        className="absolute inset-0 rounded-3xl border-2 border-t-indigo-500 border-r-transparent border-b-transparent border-l-transparent"
                      />
                    )}
                    {isDeployed && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.5, type: "spring", bounce: 0.5 }}
                        className="absolute inset-0 flex items-center justify-center bg-emerald-500 rounded-3xl"
                      >
                       <CheckCircle2 size={32} className="text-white" />
                      </motion.div>
                    )}
                  </div>

                  <h3 className="text-3xl font-bold mb-4">
                    {isDeployed 
                      ? "Deployment Successful" 
                      : deploymentStep > 0 
                        ? `Deploying ${AGENTS.find(a => a.id === deployingAgentId)?.name}` 
                        : `Deploy ${AGENTS.find(a => a.id === deployingAgentId)?.name}?`
                    }
                  </h3>
                  
                  <p className="text-slate-400 mb-8 h-12">
                    {deploymentStep > 0 
                      ? `Establishing secure protocol: ${deploymentSteps[deploymentStep - 1]}`
                      : `You are about to launch ${AGENTS.find(a => a.id === deployingAgentId)?.name} into your active ecosystem.`
                    }
                  </p>

                  <div className="space-y-4">
                    {deploymentStep === 0 ? (
                      <>
                        <button 
                          onClick={startDeployment}
                          className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:scale-[1.02] transition-transform shadow-xl shadow-indigo-500/20"
                        >
                          Confirm & Deploy
                        </button>
                        <button 
                          onClick={() => setDeployingAgentId(null)}
                          className="w-full py-4 bg-white/5 text-slate-400 rounded-2xl font-bold hover:bg-white/10 transition-all"
                        >
                          Cancel
                        </button>
                      </>
                    ) : isDeployed ? (
                      <motion.button 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        onClick={() => setDeployingAgentId(null)}
                        className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:scale-[1.02] transition-transform shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2"
                      >
                        Access Ecosystem Hub <CheckCircle2 size={18} />
                      </motion.button>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-mono text-indigo-400 mb-1">
                          <span>{Math.round((deploymentStep / deploymentSteps.length) * 100)}%</span>
                          <span>{deploymentStep}/{deploymentSteps.length} Steps</span>
                        </div>
                        <div className="w-full h-3 bg-black/10 dark:bg-white/5 rounded-full overflow-hidden border border-black/5 dark:border-white/10 relative">
                          <motion.div 
                            initial={{ width: "0%" }}
                            animate={{ width: `${(deploymentStep / deploymentSteps.length) * 100}%` }}
                            className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-indigo-600 to-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.6)]"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Decor */}
                {deploymentStep > 0 && (
                  <div className="bg-white/[0.02] border-t border-white/5 py-3 px-6">
                    <div className="flex items-center justify-center gap-4">
                      {deploymentSteps.map((_, idx) => (
                        <div 
                          key={idx}
                          className={`w-1.5 h-1.5 rounded-full transition-colors duration-500 ${
                            idx < deploymentStep ? "bg-indigo-500" : "bg-white/10"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Agent Detail Modal */}
        <AnimatePresence>
          {selectedAgent && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 md:p-12">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedAgentId(null)}
                className="absolute inset-0 bg-black/90 backdrop-blur-sm"
              />
              <motion.div
                layoutId={`agent-card-${selectedAgent.id}`}
                className="bg-background-app w-full max-w-5xl max-h-[90vh] rounded-[3rem] border border-black/5 dark:border-white/10 relative overflow-hidden flex flex-col md:flex-row shadow-2xl"
              >
                <button 
                  onClick={() => setSelectedAgentId(null)}
                  className="absolute top-6 right-6 z-20 p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors text-slate-400 hover:text-white"
                >
                  <X size={24} />
                </button>

                {/* Left Side: Overview */}
                <div className="w-full md:w-1/3 p-8 md:p-12 border-b md:border-b-0 md:border-r border-white/5 bg-gradient-to-b from-indigo-500/5 to-transparent">
                  <div className={`w-20 h-20 rounded-3xl bg-white/5 mb-8 flex items-center justify-center border border-white/10 shadow-inner`}>
                    <motion.div
                      animate={{ 
                        y: [0, -5, 0],
                        rotate: [0, 8, 0, -8, 0]
                      }}
                      transition={{ 
                        duration: 8, 
                        repeat: Infinity, 
                        ease: "easeInOut" 
                      }}
                    >
                      {selectedAgent.icon}
                    </motion.div>
                  </div>
                  <h3 className="text-4xl font-bold mb-2">{selectedAgent.name}</h3>
                  <div className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-6">
                    {selectedAgent.role}
                  </div>
                  <p className="text-slate-400 leading-relaxed mb-8">
                    {selectedAgent.longDescription}
                  </p>
                  
                  <div className="space-y-4">
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Core Capabilities</div>
                    <div className="flex flex-wrap gap-2">
                      {selectedAgent.techStack.map(tech => (
                        <span key={tech} className="px-3 py-1.5 bg-white/5 rounded-lg text-[10px] font-bold text-slate-300 border border-white/10">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Side: Detailed Metrics */}
                <div className="flex-1 p-8 md:p-12 overflow-y-auto custom-scrollbar">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
                    <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
                      <div className="flex items-center gap-2 text-slate-400 mb-2">
                        <Globe size={14} className="text-blue-400" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Reach</span>
                      </div>
                      <div className="text-2xl font-bold font-mono">Global</div>
                      <div className="text-[10px] text-slate-500 mt-1">Multi-regional nodes</div>
                    </div>
                    <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
                      <div className="flex items-center gap-2 text-slate-400 mb-2">
                        <Cpu size={14} className="text-indigo-400" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Processing</span>
                      </div>
                      <div className="text-2xl font-bold font-mono">{liveData[selectedAgent.id]?.tasks.toLocaleString()}</div>
                      <div className="text-[10px] text-slate-500 mt-1">Total operations handled</div>
                    </div>
                    <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
                      <div className="flex items-center gap-2 text-slate-400 mb-2">
                        <Clock size={14} className="text-emerald-400" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Uptime</span>
                      </div>
                      <div className="text-2xl font-bold font-mono">99.9%</div>
                      <div className="text-[10px] text-slate-500 mt-1">SLA guaranteed</div>
                    </div>
                  </div>

                  <div className="mb-12">
                    <div className="flex items-center justify-between mb-8">
                      <h4 className="text-xl font-bold">Historical Performance</h4>
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Last 6 Months</div>
                    </div>
                    
                    <div className="h-48 flex items-end justify-between gap-2">
                      {selectedAgent.historicalData.map((val, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-4 group">
                          <motion.div 
                            initial={{ height: 0 }}
                            animate={{ height: `${val}%` }}
                            className="w-full bg-indigo-500/20 group-hover:bg-indigo-500/40 rounded-t-xl border-x border-t border-indigo-500/30 transition-colors relative"
                          >
                            <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                              {val}%
                            </div>
                          </motion.div>
                          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
                            {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'][i]}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <button 
                      onClick={() => window.location.hash = '#pricing'}
                      className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:scale-105 transition-transform flex items-center justify-center gap-2 shadow-xl shadow-indigo-500/30"
                    >
                      Deploy Agent to Ecosystem <Zap size={18} fill="currentColor" />
                    </button>
                    <button 
                      onClick={() => window.location.hash = '#process'}
                      className="w-full sm:w-auto px-8 py-4 bg-white/5 text-white rounded-2xl font-bold hover:bg-white/10 transition-all border border-white/10"
                    >
                      Security Spec
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* CTA Section */}
        <motion.div
          {...FADE_UP}
          className="mt-20 glass p-8 md:p-16 rounded-[3rem] border-indigo-500/20 text-center relative overflow-hidden shadow-2xl"
        >
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-tr from-indigo-600/5 to-transparent pointer-events-none" />
          <div className="relative z-10">
            <h3 className="text-3xl md:text-5xl font-bold mb-6 tracking-tighter">
              Need a <span className="text-indigo-400 italic font-medium">bespoke</span> agent?
            </h3>
            <p className="text-slate-400 max-w-xl mx-auto mb-10 text-lg">
              We build specialized AI systems tailored to your unique internal protocols and industry requirements.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link 
                to="/onboarding"
                className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:scale-105 transition-transform flex items-center justify-center gap-2 shadow-xl shadow-indigo-500/30"
              >
                Book Strategy Call <Zap size={18} fill="currentColor" />
              </Link>
              <button 
                onClick={() => window.location.hash = '#process'}
                className="w-full sm:w-auto px-8 py-4 glass text-white rounded-2xl font-bold hover:bg-white hover:text-black transition-all border-white/10"
              >
                See Deployment Process
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
