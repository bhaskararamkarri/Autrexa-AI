import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, ArrowRight, Building2, User, Mail,
  MessageSquare, Rocket, ShieldCheck, Sparkles,
  CheckCircle2, Copy, Check
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { saveBrief, type OnboardingBrief } from '../lib/localStore';

export default function ClientOnboarding() {
  const [step, setStep] = useState(1);
  const [submittedBrief, setSubmittedBrief] = useState<OnboardingBrief | null>(null);
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    companyName: '',
    industry: '',
    contactName: '',
    email: '',
    phone: '',
    projectScope: 'Automation',
    challenges: '',
    budget: 'Growth'
  });
  const [errors, setErrors] = useState({
    companyName: false,
    contactName: false,
    email: false,
  });

  const totalSteps = 3;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name in errors) {
      setErrors(prev => ({ ...prev, [name]: false }));
    }
  };

  const nextStep = () => {
    if (step === 1) {
      const emailValid = formData.email.trim() !== '' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
      const newErrors = {
        companyName: !formData.companyName.trim(),
        contactName: !formData.contactName.trim(),
        email: !emailValid
      };
      setErrors(newErrors);
      if (Object.values(newErrors).some(Boolean)) {
        return;
      }
    }
    if (step === totalSteps) {
      const saved = saveBrief({
        companyName: formData.companyName.trim(),
        contactName: formData.contactName.trim(),
        email: formData.email.trim(),
        projectScope: formData.projectScope,
        challenges: formData.challenges.trim(),
        budget: formData.budget,
      });
      setSubmittedBrief(saved);
    }
    setStep(s => Math.min(s + 1, totalSteps + 1));
  };
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const handleCopySummary = async () => {
    if (!submittedBrief) return;
    const text = [
      `Outcome Origin Brief (${submittedBrief.id})`,
      `Company: ${submittedBrief.companyName}`,
      `Contact: ${submittedBrief.contactName} (${submittedBrief.email})`,
      `Scope: ${submittedBrief.projectScope}`,
      `Investment Plan: ${submittedBrief.budget}`,
      `Challenges: ${submittedBrief.challenges || 'Not specified'}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleReset = () => {
    setFormData({
      companyName: '',
      industry: '',
      contactName: '',
      email: '',
      phone: '',
      projectScope: 'Automation',
      challenges: '',
      budget: 'Growth'
    });
    setSubmittedBrief(null);
    setStep(1);
  };

  return (
    <div className="min-h-screen bg-background-app pt-32 pb-20 overflow-hidden relative transition-colors duration-300">
      <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-indigo-600/5 to-transparent pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-12 group"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-bold uppercase tracking-widest">Back to Home</span>
        </Link>

        <div className="max-w-3xl mx-auto">
          {step <= totalSteps ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass p-12 rounded-[3.5rem] border border-black/5 dark:border-white/10 relative overflow-hidden transition-colors"
            >
              {/* Progress Bar */}
              <div className="absolute top-0 left-0 w-full h-1 bg-white/5">
                <motion.div 
                  className="h-full bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]"
                  initial={{ width: "0%" }}
                  animate={{ width: `${(step / totalSteps) * 100}%` }}
                />
              </div>

              <div className="flex items-center justify-between mb-12">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em]">Step {step} of {totalSteps}</div>
                {step === 1 && <Sparkles className="text-indigo-400" size={20} />}
                {step === 2 && <ShieldCheck className="text-indigo-400" size={20} />}
                {step === 3 && <Rocket className="text-indigo-400" size={20} />}
              </div>

              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-8"
                  >
                    <div>
                      <h2 className="text-4xl font-bold mb-4 tracking-tight text-text-app">Let's start with the basics.</h2>
                      <p className="text-slate-400">Tell us about your organization and how we can reach you.</p>
                    </div>
                    
                    <div className="space-y-6">
                      <div className="group">
                        <label className={`block text-xs font-bold uppercase tracking-widest mb-3 ml-1 transition-colors ${errors.companyName ? 'text-red-400' : 'text-slate-500 group-focus-within:text-indigo-400'}`}>
                          Company Name {errors.companyName && <span className="text-red-400 normal-case tracking-normal ml-2">*Required</span>}
                        </label>
                        <div className="relative">
                          <Building2 className={`absolute left-6 top-1/2 -translate-y-1/2 ${errors.companyName ? 'text-red-400' : 'text-slate-500'}`} size={18} />
                          <input 
                            name="companyName"
                            value={formData.companyName}
                            onChange={handleInputChange}
                            placeholder="Enter company name"
                            className={`w-full bg-white/[0.03] border rounded-2xl py-5 pl-16 pr-6 text-white placeholder:text-slate-600 focus:outline-none transition-all ${
                              errors.companyName 
                              ? 'border-red-500 focus:border-red-400' 
                              : 'border-white/10 focus:border-indigo-500/50 focus:bg-white/[0.05]'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="group">
                          <label className={`block text-xs font-bold uppercase tracking-widest mb-3 ml-1 transition-colors ${errors.contactName ? 'text-red-400' : 'text-slate-500 group-focus-within:text-indigo-400'}`}>
                            Your Name {errors.contactName && <span className="text-red-400 normal-case tracking-normal ml-2">*Required</span>}
                          </label>
                          <div className="relative">
                            <User className={`absolute left-6 top-1/2 -translate-y-1/2 ${errors.contactName ? 'text-red-400' : 'text-slate-500'}`} size={18} />
                            <input 
                              name="contactName"
                              value={formData.contactName}
                              onChange={handleInputChange}
                              placeholder="Full name"
                              className={`w-full bg-white/[0.03] border rounded-2xl py-5 pl-16 pr-6 text-white placeholder:text-slate-600 focus:outline-none transition-all ${
                                errors.contactName 
                                ? 'border-red-500 focus:border-red-400' 
                                : 'border-white/10 focus:border-indigo-500/50 focus:bg-white/[0.05]'
                              }`}
                            />
                          </div>
                        </div>
                        <div className="group">
                          <label className={`block text-xs font-bold uppercase tracking-widest mb-3 ml-1 transition-colors ${errors.email ? 'text-red-400' : 'text-slate-500 group-focus-within:text-indigo-400'}`}>
                            Email Address {errors.email && <span className="text-red-400 normal-case tracking-normal ml-2">{formData.email.trim() ? "*Invalid email format" : "*Required"}</span>}
                          </label>
                          <div className="relative">
                            <Mail className={`absolute left-6 top-1/2 -translate-y-1/2 ${errors.email ? 'text-red-400' : 'text-slate-500'}`} size={18} />
                            <input 
                              name="email"
                              type="email"
                              value={formData.email}
                              onChange={handleInputChange}
                              placeholder="you@company.com"
                              className={`w-full bg-white/[0.03] border rounded-2xl py-5 pl-16 pr-6 text-white placeholder:text-slate-600 focus:outline-none transition-all ${
                                errors.email 
                                ? 'border-red-500 focus:border-red-400' 
                                : 'border-white/10 focus:border-indigo-500/50 focus:bg-white/[0.05]'
                              }`}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-8"
                  >
                    <div>
                      <h2 className="text-4xl font-bold mb-4 tracking-tight text-text-app">Project Scope.</h2>
                      <p className="text-slate-400">Help us understand the challenges you're looking to solve with AI.</p>
                    </div>

                    <div className="space-y-6">
                      <div className="group">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 ml-1">Primary Objective</label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {['Automation', 'Lead Gen', 'Support', 'Analysis'].map((type) => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, projectScope: type }))}
                              className={`py-4 rounded-xl text-sm font-bold border transition-all ${
                                formData.projectScope === type 
                                ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/20" 
                                : "bg-white/5 border-white/10 text-slate-400 hover:border-white/20"
                              }`}
                            >
                              {type}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="group">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 ml-1 group-focus-within:text-indigo-400 transition-colors">Core Challenges</label>
                        <div className="relative">
                          <MessageSquare className="absolute left-6 top-6 text-slate-500" size={18} />
                          <textarea 
                            name="challenges"
                            value={formData.challenges}
                            onChange={handleInputChange}
                            placeholder="What processes need improvement?"
                            rows={4}
                            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-5 pl-16 pr-6 text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 focus:bg-white/[0.05] transition-all resize-none"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-8"
                  >
                    <div>
                      <h2 className="text-4xl font-bold mb-4 tracking-tight text-text-app">Final Details.</h2>
                      <p className="text-slate-400">Select your preferred engagement level and budget range.</p>
                    </div>

                    <div className="space-y-8">
                       <div className="group">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 ml-1">Investment Range</label>
                        <div className="space-y-3">
                          {[
                            { id: 'Discovery', price: '$2k - $5k', desc: 'Single workflow automation' },
                            { id: 'Growth', price: '$5k - $15k', desc: 'Full department ecosystem' },
                            { id: 'Enterprise', price: '$15k+', desc: 'Custom core AI integration' }
                          ].map((tier) => (
                            <button
                              key={tier.id}
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, budget: tier.id }))}
                              className={`w-full p-6 rounded-2xl border text-left transition-all flex items-center justify-between group/row ${
                                formData.budget === tier.id 
                                ? "bg-indigo-600 border-indigo-500 ring-2 ring-indigo-500/50 shadow-xl" 
                                : "bg-white/5 border-white/10 hover:border-white/20"
                              }`}
                            >
                              <div>
                                <div className={`font-bold transition-colors ${formData.budget === tier.id ? "text-white" : "text-slate-300"}`}>{tier.id} Plan</div>
                                <div className={`text-sm opacity-60`}>{tier.desc}</div>
                              </div>
                              <div className={`font-mono font-bold ${formData.budget === tier.id ? "text-indigo-200" : "text-indigo-400"}`}>{tier.price}</div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex flex-col gap-4 mt-12 pt-12 border-t border-white/5">
                <AnimatePresence>
                  {step === 1 && Object.values(errors).some(Boolean) && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="text-red-400 text-sm font-bold flex items-center justify-center gap-2"
                    >
                      Please fix the errors above before continuing.
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="flex items-center gap-4 w-full">
                  {step > 1 && (
                    <button 
                      type="button"
                      onClick={prevStep}
                      className="flex-1 py-4 bg-white/5 text-slate-400 rounded-xl font-bold hover:bg-white/10 transition-all border border-white/10"
                    >
                      Previous
                    </button>
                  )}
                  <button 
                    type="button"
                    onClick={nextStep}
                    className="flex-[2] py-4 bg-indigo-600 text-white rounded-xl font-bold hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2"
                  >
                    {step === totalSteps ? "Submit Brief" : "Continue"} <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-20"
            >
              <div className="w-24 h-24 bg-emerald-500/10 border border-emerald-500/20 rounded-[2rem] flex items-center justify-center mx-auto mb-10">
                <CheckCircle2 className="text-emerald-400" size={48} />
              </div>
              <h2 className="text-5xl md:text-6xl font-bold mb-4 tracking-tighter">Brief Saved.</h2>
              <p className="text-slate-400 text-lg max-w-md mx-auto mb-8">
                Your project brief is saved in this browser and ready to review in the Agency Portal.
              </p>

              {submittedBrief && (
                <div className="text-left max-w-lg mx-auto mb-10 p-6 rounded-3xl bg-white/[0.04] border border-white/10 space-y-3">
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Reference ID</span>
                    <span className="font-mono text-sm font-bold text-indigo-400">{submittedBrief.id}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-xs text-slate-500 block">Company</span>
                      <span className="font-semibold text-white">{submittedBrief.companyName}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">Contact</span>
                      <span className="font-semibold text-white">{submittedBrief.contactName}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">Objective</span>
                      <span className="font-semibold text-indigo-300">{submittedBrief.projectScope}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">Plan</span>
                      <span className="font-semibold text-emerald-400">{submittedBrief.budget}</span>
                    </div>
                  </div>
                  {submittedBrief.challenges && (
                    <div className="pt-2 border-t border-white/5">
                      <span className="text-xs text-slate-500 block mb-1">Challenges</span>
                      <p className="text-sm text-slate-300">{submittedBrief.challenges}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-2 px-6 py-4 bg-white/5 border border-white/10 text-white rounded-xl font-bold hover:bg-white/10 transition-all"
                >
                  {copied ? <Check size={18} className="text-emerald-400" /> : <Copy size={18} />}
                  {copied ? 'Copied Summary' : 'Copy Summary'}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 px-6 py-4 bg-white/5 border border-white/10 text-white rounded-xl font-bold hover:bg-white/10 transition-all"
                >
                  Submit Another
                </button>
                <Link 
                  to="/" 
                  className="inline-flex items-center gap-2 px-8 py-4 bg-white text-black rounded-xl font-bold hover:scale-105 transition-all shadow-2xl"
                >
                  Back to Home
                </Link>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
