import { motion } from 'motion/react';
import { MessageSquare, Users, Calendar, CheckCircle2, ChevronRight, Settings } from 'lucide-react';
import { TRANSITION_SMOOTH, FADE_UP, FADE_LEFT } from '../lib/animations';

export default function Workflow() {
  return (
    <section className="py-32 bg-white/5 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
        <div>
          <motion.div
            {...FADE_LEFT}
            className="flex items-center gap-2 text-indigo-400 font-bold tracking-widest text-xs uppercase mb-4"
          >
            <span className="w-8 h-[1px] bg-indigo-500" />
            Automation Showcase
          </motion.div>
          <h2 className="text-4xl md:text-6xl font-bold mb-8">
            How we automate <br />
            your success
          </h2>
          <div className="space-y-8">
            {[
              { 
                icon: <MessageSquare />, 
                title: "Instant Engagement", 
                desc: "WhatsApp bot greets every lead instantly, 24/7." 
              },
              { 
                icon: <Users />, 
                title: "Smart Qualification", 
                desc: "AI asks the right questions to qualify leads immediately." 
              },
              { 
                icon: <Calendar />, 
                title: "Auto-Booking", 
                desc: "Qualified leads book straight into your calendar." 
              }
            ].map((step, i) => (
              <motion.div 
                key={i}
                {...FADE_LEFT}
                transition={{ ...TRANSITION_SMOOTH, delay: i * 0.2 }}
                className="flex gap-4"
              >
                <div className="mt-1 text-indigo-400">{step.icon}</div>
                <div>
                  <h4 className="font-bold text-xl mb-1">{step.title}</h4>
                  <p className="text-slate-500 text-sm">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="glass rounded-[3rem] p-8 md:p-12 aspect-square flex flex-col justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-grid mask-radial-faded opacity-20" />
            
            <div className="space-y-6 relative z-10">
              <motion.div 
                animate={{ x: [0, 10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl border border-white/10 self-start max-w-xs"
              >
                <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center">
                  <MessageSquare size={20} />
                </div>
                <div>
                  <div className="text-xs text-white/40 uppercase font-bold tracking-tighter">New Message</div>
                  <div className="text-sm font-medium">Hello, I'm interested in booking a session.</div>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
                className="flex items-center gap-4 bg-indigo-600 p-4 rounded-2xl self-end max-w-xs shadow-lg shadow-indigo-500/20"
              >
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 4, repeat: Infinity, ease: "linear" }}>
                    <Settings size={20} />
                  </motion.div>
                </div>
                <div>
                  <div className="text-xs text-white/60 uppercase font-bold tracking-tighter">AI AGENT</div>
                  <div className="text-sm font-medium">Sure! Which day works best for you?</div>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 }}
                className="bg-white text-black p-6 rounded-2xl border border-white/10 relative overflow-hidden group shadow-xl shadow-indigo-500/10"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">Appointment Match</span>
                  <CheckCircle2 size={16} className="text-emerald-500" />
                </div>
                <div className="text-lg font-bold">Session Confirmed</div>
                <div className="text-xs opacity-60">Tomorrow at 10:00 AM</div>
                
                <div className="absolute top-0 right-0 h-full w-2 bg-emerald-500" />
              </motion.div>
            </div>

            {/* Connecting lines - visual only */}
            <div className="absolute top-1/2 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent rotate-45" />
            <div className="absolute top-1/2 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent -rotate-45" />
          </div>

          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute -bottom-6 -right-6 glass p-4 rounded-2xl flex items-center gap-3"
          >
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500">
              <Calendar size={16} />
            </div>
            <span className="text-xs font-bold font-mono">CALENDAR UPDATED</span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
