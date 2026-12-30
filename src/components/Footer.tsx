import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Instagram, Twitter, Linkedin, ArrowUpRight, MessageSquare, ArrowRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FADE_UP } from '../lib/animations';

type LegalDoc = 'privacy' | 'terms' | null;

const LEGAL_COPY: Record<Exclude<LegalDoc, null>, { title: string; updated: string; body: string[] }> = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'Last updated: December 2026',
    body: [
      'Outcome Origin collects only the contact and project details you intentionally submit through our onboarding or authentication flows.',
      'Project briefs saved in the Start Project wizard stay locally in your browser unless you export or share them directly with our team.',
      'Authenticated portal sessions use secure industry-standard sign-in and are restricted to authorized accounts. You can clear saved local records at any time from your browser settings.',
    ],
  },
  terms: {
    title: 'Terms of Service',
    updated: 'Last updated: December 2026',
    body: [
      'By accessing the Outcome Origin website and portals, you agree to use the automation previews, documentation, and onboarding tools solely for lawful business evaluation.',
      'Service scopes, delivery timelines, and pricing tiers shown on this site are estimates and become binding only under a mutually signed statement of work.',
      'Outcome Origin reserves the right to update features, agent configurations, and portal workflows as the platform evolves.',
    ],
  },
};

export default function Footer() {
  const [legalDoc, setLegalDoc] = useState<LegalDoc>(null);

  return (
    <>
      <footer className="pt-32 pb-12 border-t border-white/5 bg-background-app transition-colors">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            {...FADE_UP}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-20"
          >
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2 mb-8">
                <span className="text-2xl font-semibold tracking-tight uppercase">OUTCOME <span className="text-indigo-400 font-bold">ORIGIN</span></span>
              </div>
              <h2 className="text-3xl md:text-5xl font-bold mb-8 max-w-md">Let's build the future of your business.</h2>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/onboarding"
                  className="px-8 py-4 bg-indigo-600 text-white rounded-xl font-bold hover:scale-105 transition-transform flex items-center gap-2 shadow-lg shadow-indigo-500/20"
                  aria-label="Start Your Journey"
                >
                  Start Your Journey <ArrowUpRight size={20} aria-hidden="true" />
                </Link>
                <Link
                  to="/#pricing"
                  onClick={() => {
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
                <li><a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors flex items-center gap-2" aria-label="Instagram"><Instagram size={18} aria-hidden="true" /> Instagram</a></li>
                <li><a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors flex items-center gap-2" aria-label="LinkedIn"><Linkedin size={18} aria-hidden="true" /> LinkedIn</a></li>
                <li><a href="https://x.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors flex items-center gap-2" aria-label="Twitter"><Twitter size={18} aria-hidden="true" /> Twitter</a></li>
                <li><Link to="/onboarding" className="hover:text-white transition-colors flex items-center gap-2" aria-label="Start Project"><MessageSquare size={18} aria-hidden="true" /> Start a Brief</Link></li>
              </ul>
            </div>
          </motion.div>

          <div className="flex flex-col md:flex-row items-center justify-between pt-12 border-t border-white/5 gap-8">
            <div className="text-sm text-slate-500">
              © 2026 OUTCOME ORIGIN. ALL RIGHTS RESERVED.
            </div>
            <div className="flex gap-8 text-sm font-bold text-slate-500 uppercase tracking-widest">
              <button type="button" onClick={() => setLegalDoc('privacy')} className="hover:text-white transition-colors uppercase tracking-widest">Privacy Policy</button>
              <button type="button" onClick={() => setLegalDoc('terms')} className="hover:text-white transition-colors uppercase tracking-widest">Terms of Service</button>
            </div>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {legalDoc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLegalDoc(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg glass bg-[#09090f] p-8 rounded-[2rem] border border-white/15 space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-bold text-white">{LEGAL_COPY[legalDoc].title}</h3>
                  <p className="text-xs text-slate-500 mt-1">{LEGAL_COPY[legalDoc].updated}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setLegalDoc(null)}
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                  aria-label="Close legal dialog"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="space-y-3 text-sm leading-relaxed text-slate-300">
                {LEGAL_COPY[legalDoc].body.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setLegalDoc(null)}
                className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 transition-colors"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
