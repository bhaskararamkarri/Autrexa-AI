import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, ArrowRight, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TRANSITION_SMOOTH, FADE_UP } from '../lib/animations';

const PLANS = [
  {
    name: "Starter",
    price: "$1,999",
    desc: "For small businesses starting their digital journey.",
    features: [
      { name: "Premium One-Page Website", detail: "Custom designed, high-converting landing page optimized for fast loading and mobile responsiveness." },
      { name: "GMB Optimization", detail: "Comprehensive setup and SEO optimization of your Google My Business profile to attract high-intent local search traffic." },
      { name: "Social Media Setup", detail: "Creation and basic branding config for up to 3 social media profiles." },
      { name: "Lead Capture Form", detail: "Integration of a secure contact form that pipes leads directly to your inbox." },
      { name: "Standard Support", detail: "Business hours email support for standard inquiries and bug fixes for 1 month post-launch." }
    ],
    accent: false
  },
  {
    name: "Growth",
    price: "$4,999",
    desc: "Comprehensive growth engine for scaling SMBs.",
    features: [
      { name: "Multi-Page Premium Website", detail: "Full custom-designed website (up to 7 pages) with robust content architecture." },
      { name: "WhatsApp Automation Bot", detail: "Automated FAQ and customer greeting flows built directly into WhatsApp." },
      { name: "AI Appointment Booking", detail: "Smart scheduling assistant that syncs with your calendar and qualifies leads." },
      { name: "CRM Integration", detail: "Seamless piping of all pipeline data into your CRM of choice (HubSpot, Salesforce, etc)." },
      { name: "Priority Support", detail: "Expedited SLA with priority channel access via Slack or Discord." },
      { name: "Basic SEO Pack", detail: "On-page keyword optimization, meta tags configuration, and simple sitemap submission." }
    ],
    accent: true
  },
  {
    name: "Automation Pro",
    price: "$9,999",
    desc: "Full-scale enterprise-level digital transformation.",
    features: [
      { name: "Custom Web Application", detail: "Bespoke full-stack web application with custom user authentication and secure database." },
      { name: "Full AI Workflow Agents", detail: "Autonomous AI agents that execute specialized back-office roles and data processing." },
      { name: "Omnichannel Bot", detail: "Unified AI chatbot across WhatsApp, Instagram, Facebook Messenger, and Website." },
      { name: "Advanced SEO & SEM", detail: "Technical SEO overhaul, programmatic SEO strategies, and foundational ad account setup." },
      { name: "Dedicated Manager", detail: "A dedicated point of contact assigned to run bi-weekly strategy and progress calls." },
      { name: "Custom API Integrations", detail: "Deep integration with legacy internal tools, payment gateways, and third-party APIs." }
    ],
    accent: false
  }
];

interface FeatureAccordionProps {
  feature: { name: string; detail: string };
  accent: boolean;
}

const FeatureAccordion: React.FC<FeatureAccordionProps> = ({ feature, accent }) => {
  const [isOpen, setIsOpen] = useState(false);
  // generate a stable id based on the feature name (removing spaces)
  const contentId = `feature-content-${feature.name.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <div className={`flex flex-col gap-2 pb-3 border-b border-white/5 last:border-0 ${accent ? 'border-white/10' : 'border-black/5 dark:border-white/5'}`}>
      <button 
        id={`${contentId}-btn`}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-start justify-between text-sm text-left w-full gap-2 focus:outline-none group"
        aria-expanded={isOpen}
        aria-controls={contentId}
      >
        <div className="flex gap-3">
          <Check size={18} className={`shrink-0 mt-0.5 ${accent ? 'text-white' : 'text-indigo-400'}`} aria-hidden="true" />
          <span className={`font-medium transition-colors ${accent ? 'text-white/90 group-hover:text-white' : 'text-slate-700 dark:text-slate-300 group-hover:text-text-app'}`}>
            {feature.name}
          </span>
        </div>
        <ChevronDown size={16} className={`shrink-0 transition-transform mt-0.5 ${isOpen ? 'rotate-180' : ''} ${accent ? 'text-white/70 group-hover:text-white' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200'}`} aria-hidden="true" />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id={contentId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
            role="region"
            aria-labelledby={`${contentId}-btn`}
          >
            <div className={`text-[13px] pl-8 pr-4 leading-relaxed pb-1 ${accent ? 'text-white/80' : 'text-slate-600 dark:text-slate-400'}`}>
              {feature.detail}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Pricing() {
  return (
    <section id="pricing" className="py-32 max-w-7xl mx-auto px-6">
      <div className="text-center mb-20">
        <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold mb-6">Investment Packages</h2>
        <p className="text-slate-500 max-w-2xl mx-auto">Premium solutions for every stage of your business growth.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {PLANS.map((plan, i) => (
          <motion.div
            key={i}
            {...FADE_UP}
            transition={{ ...TRANSITION_SMOOTH, delay: i * 0.1 }}
            className={`relative flex flex-col p-8 rounded-[2.5rem] border ${plan.accent ? 'bg-indigo-600 border-indigo-500 shadow-2xl shadow-indigo-500/20' : 'glass border-white/10'}`}
          >
            {plan.accent && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-white text-indigo-600 text-xs font-bold rounded-full uppercase tracking-widest shadow-xl">
                Most Popular
              </div>
            )}
            
            <div className="mb-8">
              <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
              <p className={`text-sm ${plan.accent ? 'text-white/80' : 'text-slate-500'}`}>{plan.desc}</p>
            </div>

            <div className="flex items-baseline gap-2 mb-8">
              <span className="text-4xl font-bold">{plan.price}</span>
              <span className={`text-sm ${plan.accent ? 'text-white/60' : 'text-slate-500'}`}>/ project start</span>
            </div>

            <div className="space-y-4 mb-10 flex-grow">
              {plan.features.map((feature, j) => (
                <FeatureAccordion key={j} feature={feature} accent={plan.accent} />
              ))}
            </div>

            <Link 
              to="/onboarding"
              className={`w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${plan.accent ? 'bg-white text-indigo-600 hover:scale-[1.02]' : 'bg-background-app text-text-app border border-black/5 dark:border-white/5 hover:bg-slate-500/10'}`}
              aria-label={`Select ${plan.name} Plan`}
            >
              Select Plan <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
