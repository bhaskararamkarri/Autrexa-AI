import { motion } from 'motion/react';
import { Instagram, Twitter, Linkedin, Github, ArrowUpRight, MessageSquare, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FADE_UP, TRANSITION_SMOOTH } from '../lib/animations';

export default function Footer() {
  return (
    <footer className="pt-32 pb-12 border-t border-black/5 dark:border-white/5 bg-background-app transition-colors">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div 
          {...FADE_UP}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-20"
        >
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-8">
              <span className="text-2xl font-semibold tracking-tight uppercase">AUTREXA <span className="text-indigo-400 font-bold">AI</span></span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-8 max-w-md">Let's build the future of your business.</h2>
            <div className="flex flex-wrap gap-4">
              <Link 
                to="/#pricing"
                onClick={(e) => {
                  if (window.location.pathname === '/') {
                    document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="px-8 py-4 bg-indigo-600 text-white rounded-xl font-bold hover:scale-105 transition-transform flex items-center gap-2 shadow-lg shadow-indigo-500/20"
                aria-label="Start Your Journey"
              >
                Start Your Journey <ArrowUpRight size={20} aria-hidden="true" />
              </Link>
              <Link 
                to="/#pricing"
                onClick={(e) => {
                  if (window.location.pathname === '/') {
                    document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="px-8 py-4 bg-white/5 border border-white/10 text-white rounded-xl font-bold hover:bg-white/10 transition-all flex items-center gap-2"
                aria-label="Book a Demo"
              >
                Book a Demo <ArrowRight size={20} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div>
            <h4 className="font-bold uppercase tracking-widest text-xs text-slate-500 mb-8" id="nav-heading">Navigation</h4>
            <ul className="space-y-4 font-medium text-slate-400" aria-labelledby="nav-heading">
              <li><Link to="/#services" onClick={() => { if(window.location.pathname === '/') document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' }) }} className="hover:text-white transition-colors" aria-label="Solutions">Solutions</Link></li>
              <li><Link to="/#work" onClick={() => { if(window.location.pathname === '/') document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' }) }} className="hover:text-white transition-colors" aria-label="Our Work">Our Work</Link></li>
              <li><Link to="/#process" onClick={() => { if(window.location.pathname === '/') document.getElementById('process')?.scrollIntoView({ behavior: 'smooth' }) }} className="hover:text-white transition-colors" aria-label="Process">Process</Link></li>
              <li><Link to="/#pricing" onClick={() => { if(window.location.pathname === '/') document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' }) }} className="hover:text-white transition-colors" aria-label="Pricing">Pricing</Link></li>
              <li><Link to="/agency" className="hover:text-white transition-colors" aria-label="Agency Portal">Agency Portal</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold uppercase tracking-widest text-xs text-slate-500 mb-8" id="connect-heading">Connect</h4>
            <ul className="space-y-4 font-medium text-slate-400" aria-labelledby="connect-heading">
              <li><a href="#" className="hover:text-white transition-colors flex items-center gap-2" aria-label="Instagram"><Instagram size={18} aria-hidden="true" /> Instagram</a></li>
              <li><a href="#" className="hover:text-white transition-colors flex items-center gap-2" aria-label="LinkedIn"><Linkedin size={18} aria-hidden="true" /> LinkedIn</a></li>
              <li><a href="#" className="hover:text-white transition-colors flex items-center gap-2" aria-label="Twitter"><Twitter size={18} aria-hidden="true" /> Twitter</a></li>
              <li><a href="#" className="hover:text-white transition-colors flex items-center gap-2" aria-label="WhatsApp"><MessageSquare size={18} aria-hidden="true" /> WhatsApp</a></li>
            </ul>
          </div>
        </motion.div>

        <div className="flex flex-col md:flex-row items-center justify-between pt-12 border-t border-white/5 gap-8">
          <div className="text-sm text-slate-500">
            © 2026 AUTREXA AI AUTOMATION AGENCY. ALL RIGHTS RESERVED.
          </div>
          <div className="flex gap-8 text-sm font-bold text-slate-500 uppercase tracking-widest">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
