import { motion, useScroll, useTransform, AnimatePresence } from 'motion/react';
import { ArrowRight, Bot, Zap, Globe, MessageSquare, Sparkles, Play, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { TRANSITION_SMOOTH } from '../lib/animations';

export default function Hero() {
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);

  return (
    <section ref={containerRef} id="hero" className="relative min-h-screen flex flex-col items-center justify-start pt-32 md:pt-48 pb-20 overflow-hidden bg-grid">
      {/* Ambient Mesh Background */}
      <div className="absolute top-[-10%] left-[-5%] w-[400px] h-[400px] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[150px] animate-pulse delay-700"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] bg-purple-600/5 rounded-full blur-[100px] rotate-12"></div>

      <motion.div 
        style={{ y, opacity, scale }}
        className="max-w-7xl mx-auto px-6 relative z-10 text-center"
      >
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...TRANSITION_SMOOTH, delay: 0.2 }}
          className="text-4xl md:text-6xl lg:text-8xl font-bold leading-[1] tracking-tight mb-8"
        >
          GROW YOUR BUSINESS <br />
          <span className="text-gradient">WITH AI AUTOMATION</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...TRANSITION_SMOOTH, delay: 0.4 }}
          className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-12 font-medium"
        >
          We build premium digital infrastructure for clinics, salons, and local services. 
          High-converting websites paired with intelligent WhatsApp chatbots.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...TRANSITION_SMOOTH, delay: 0.6 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button 
            onClick={() => {
              const el = document.getElementById('pricing');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="w-full sm:w-auto px-8 py-4 bg-white text-indigo-600 rounded-xl text-lg font-bold hover:scale-105 transition-transform flex items-center justify-center gap-2 shadow-2xl"
            aria-label="Book a Demo"
          >
            Book a Demo <Sparkles size={20} className="fill-indigo-600" aria-hidden="true" />
          </button>
          <Link 
            to="/onboarding"
            className="w-full sm:w-auto px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:scale-105 transition-transform flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
            aria-label="Start Your AI Brief"
          >
            Start Your AI Brief <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <button 
            onClick={() => setIsVideoOpen(true)}
            className="w-full sm:w-auto px-6 py-3 glass text-white rounded-xl font-bold hover:bg-white/10 transition-all flex items-center justify-center gap-2"
            aria-label="Watch Demo"
          >
            <Play size={18} aria-hidden="true" fill="currentColor" /> Watch Demo
          </button>
        </motion.div>
      </motion.div>

      {/* Visual Component (Premium Automation Engine) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ ...TRANSITION_SMOOTH, delay: 0.8 }}
        className="w-full max-w-6xl mx-auto mt-24 relative px-6 group"
      >
        <div className="relative aspect-[21/9] md:aspect-[24/10] bg-background-app rounded-[3rem] border border-black/5 dark:border-white/5 shadow-2xl shadow-indigo-500/5 dark:shadow-indigo-500/10 overflow-hidden flex items-center justify-center transition-colors">
          {/* Background Grid Accent */}
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#1e1e2e_1px,transparent_1px)] [background-size:20px_20px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>
          
          {/* Central Automation Core */}
          <div className="relative flex items-center justify-center w-full h-full">
            {/* Pulsing Core Rings */}
            {[1, 2, 3].map((i) => (
              <motion.div
                key={i}
                animate={{
                  scale: [1, 1.1 + (i * 0.1), 1],
                  opacity: [0.1, 0.3, 0.1],
                }}
                transition={{
                  duration: 4 + i,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute border border-indigo-500/30 rounded-full"
                style={{
                  width: `${200 + i * 150}px`,
                  height: `${200 + i * 150}px`,
                }}
              />
            ))}

            <div className="relative z-20 flex items-center justify-center">
              {/* The "Brain" Core */}
              <motion.div
                animate={{
                  rotate: 360,
                  boxShadow: [
                    "0 0 20px rgba(99, 102, 241, 0.2)",
                    "0 0 40px rgba(99, 102, 241, 0.4)",
                    "0 0 20px rgba(99, 102, 241, 0.2)",
                  ],
                }}
                transition={{
                  rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                  boxShadow: { duration: 3, repeat: Infinity, ease: "easeInOut" },
                }}
                className="w-32 h-32 md:w-48 md:h-48 rounded-[2.5rem] bg-gradient-to-br from-indigo-600 to-indigo-900 flex items-center justify-center border border-white/20 relative"
              >
                <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.1)_50%,transparent_75%)] [background-size:200%_200%] animate-shimmer"></div>
                <Bot size={60} className="text-white drop-shadow-2xl" />
              </motion.div>

              {/* Data Ingest Nodes */}
              <div className="absolute inset-0 z-10">
                {[0, 90, 180, 270].map((angle, i) => (
                  <motion.div
                    key={angle}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 + i * 0.2 }}
                    className="absolute"
                    style={{
                      transform: `rotate(${angle}deg) translateY(-200px)`,
                    }}
                  >
                    <motion.div
                      animate={{
                        y: [-10, 10, -10],
                        scale: [1, 1.1, 1],
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        delay: i * 0.5,
                      }}
                      className="bg-black/80 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex items-center gap-3 shadow-xl"
                      style={{ transform: `rotate(-${angle}deg)` }}
                    >
                      <div className={`p-2 rounded-lg ${
                        i === 0 ? "bg-emerald-500/20 text-emerald-400" :
                        i === 1 ? "bg-blue-500/20 text-blue-400" :
                        i === 2 ? "bg-purple-500/20 text-purple-400" :
                        "bg-orange-500/20 text-orange-400"
                      }`}>
                        {i === 0 ? <MessageSquare size={18} /> : 
                         i === 1 ? <Globe size={18} /> :
                         i === 2 ? <Zap size={18} /> :
                         <Bot size={18} />}
                      </div>
                      <div className="text-left">
                        <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                          {i === 0 ? "LEAD INGEST" : 
                           i === 1 ? "GLOBAL SYNC" :
                           i === 2 ? "LOGIC ENGINE" :
                           "OUTPUT CORE"}
                        </div>
                        <div className="text-xs font-bold text-white">
                          {i === 0 ? "Active Stream" : 
                           i === 1 ? "99.9% Uptime" :
                           i === 2 ? "0.4ms Latency" :
                           "Optimized"}
                        </div>
                      </div>
                    </motion.div>

                    {/* Connecting Line with Flow Animation */}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 w-px h-[100px] bg-gradient-to-b from-indigo-500/50 to-transparent overflow-hidden">
                      <motion.div
                        animate={{ y: ["-100%", "200%"] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                        className="w-full h-1/2 bg-gradient-to-b from-transparent via-white to-transparent"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Foreground Status Indicators */}
          <div className="absolute bottom-8 right-8 flex flex-col items-end gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Autonomous Sync: Active</span>
            </div>
          </div>

          {/* Floating Revenue Badge (Absolute Positioned relative to Engine) */}
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, x: -20 }}
            animate={{ scale: 1, opacity: 1, x: 0 }}
            transition={{ delay: 1.2, duration: 0.6 }}
            className="absolute bottom-8 left-8 bg-[#00c67e] text-black px-10 py-6 rounded-[2rem] shadow-[0_20px_50px_rgba(0,198,126,0.3)] flex items-center gap-6 z-30"
          >
            <span className="text-5xl font-black tracking-tighter">4.2x</span>
            <div className="text-[10px] font-black leading-tight uppercase tracking-[0.2em] border-l border-black/20 pl-6">
              AVERAGE<br />REVENUE<br />GROWTH
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Video Demo Modal */}
      <AnimatePresence>
        {isVideoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="video-modal-title"
          >
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setIsVideoOpen(false); setIsPlaying(false); }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
              aria-label="Close Modal"
            />
            
            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-5xl bg-slate-900 rounded-2xl md:rounded-[2rem] border border-white/10 shadow-2xl overflow-hidden aspect-video flex flex-col"
            >
              {/* Header */}
              <div className="absolute top-0 left-0 w-full p-4 md:p-6 flex justify-between items-start z-20 bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
                <div className="pointer-events-auto">
                  <h3 id="video-modal-title" className="text-white font-bold text-lg md:text-xl shrink-0 drop-shadow-md">AI Automation Platform Demo</h3>
                  <p className="text-white/80 text-sm hidden md:block drop-shadow-md">Discover how our intelligent agents scale your operations seamlessly.</p>
                </div>
                <button
                  onClick={() => { setIsVideoOpen(false); setIsPlaying(false); }}
                  className="p-2 rounded-full bg-black/50 hover:bg-white/20 text-white transition-colors backdrop-blur-md pointer-events-auto border border-white/10"
                  aria-label="Close video demo"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Video Player */}
              <div className="w-full h-full bg-black relative flex items-center justify-center overflow-hidden">
                {!isPlaying ? (
                  <div 
                    className="absolute inset-0 z-10 flex flex-col items-center justify-center cursor-pointer group" 
                    onClick={() => setIsPlaying(true)}
                  >
                    <img 
                      src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop" 
                      alt="AI Automation Demo Thumbnail" 
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                    />
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors duration-500"></div>
                    <div className="w-20 h-20 md:w-24 md:h-24 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center mx-auto shadow-[0_0_50px_rgba(79,70,229,0.5)] border border-white/20 transition-all transform group-hover:scale-110 z-20">
                      <Play size={40} className="text-white ml-2 drop-shadow-lg" fill="currentColor" />
                    </div>
                  </div>
                ) : (
                  <video 
                    className="w-full h-full object-cover"
                    autoPlay 
                    controls 
                    playsInline
                    src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4"
                  >
                    <track kind="captions" />
                    Your browser does not support the video tag.
                  </video>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
