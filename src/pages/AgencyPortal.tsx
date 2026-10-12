import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { Lock, ArrowRight, Activity, Users, ShieldAlert, LogOut, CheckCircle2, TrendingUp, AlertTriangle, DollarSign, BarChart3, PlusCircle, Settings, Briefcase, UserPlus } from 'lucide-react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../lib/firebase';

const ALLOWED_ADMIN_EMAILS = [
  'karribhaskararam@gmail.com',
  'kavuripavansai94@gmail.com'
];

export default function AgencyPortal() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        if (user.email && ALLOWED_ADMIN_EMAILS.includes(user.email)) {
          setIsAuthenticated(true);
        } else {
          // Unauthorized email
          await signOut(auth);
          setError("Unauthorized access. Admin privileges required.");
          setIsAuthenticated(false);
        }
      } else {
        setIsAuthenticated(false);
      }
      setIsInitializing(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    
    try {
      let userCredential;
      if (isLoginMode) {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
      } else {
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
      }

      if (userCredential.user.email && !ALLOWED_ADMIN_EMAILS.includes(userCredential.user.email)) {
        await signOut(auth);
        setError("Unauthorized access. Admin privileges required.");
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      
      if (userCredential.user.email && !ALLOWED_ADMIN_EMAILS.includes(userCredential.user.email)) {
        await signOut(auth);
        setError("Unauthorized access. Admin privileges required.");
      }
    } catch (err: any) {
      setError(err.message || 'Google authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background-app flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-background-app pt-32 pb-20 overflow-hidden relative transition-colors duration-300">
      <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-indigo-600/5 to-transparent pointer-events-none" />

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        {!isAuthenticated ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md mx-auto mt-20 p-8 glass rounded-[2rem] border border-black/5 dark:border-white/10 relative overflow-hidden"
          >
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-indigo-500/20">
                <Lock className="text-indigo-500" size={24} />
              </div>
              <h2 className="text-2xl font-bold tracking-tight mb-2 text-text-app">Agency Access</h2>
              <p className="text-sm text-slate-500">Enter secure portal pin to proceed.</p>
            </div>

            <form onSubmit={handleAuth} className="space-y-6">
              <div className="space-y-4">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(null);
                  }}
                  placeholder="Email address"
                  disabled={isLoading}
                  required
                  className={`w-full bg-black/5 dark:bg-white/[0.03] border rounded-xl py-4 px-6 text-text-app placeholder:text-slate-500 text-lg focus:outline-none transition-all ${
                    error ? 'border-red-500 focus:border-red-400' : 'border-black/10 dark:border-white/10 focus:border-indigo-500/50'
                  }`}
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  placeholder="Password"
                  disabled={isLoading}
                  required
                  className={`w-full bg-black/5 dark:bg-white/[0.03] border rounded-xl py-4 px-6 text-text-app placeholder:text-slate-500 text-lg focus:outline-none transition-all ${
                    error ? 'border-red-500 focus:border-red-400' : 'border-black/10 dark:border-white/10 focus:border-indigo-500/50'
                  }`}
                />
                {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    {isLoginMode ? 'Sign In' : 'Create Account'} <ArrowRight size={18} />
                  </>
                )}
              </button>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-black/10 dark:border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-background-app text-slate-500">Or continue with</span>
                </div>
              </div>

              <button
                type="button"
                disabled={isLoading}
                onClick={handleGoogleLogin}
                className="w-full py-4 bg-white dark:bg-black/20 text-text-app border border-black/10 dark:border-white/10 rounded-xl font-bold hover:bg-black/5 dark:hover:bg-white/5 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Google
              </button>

              <button
                type="button"
                onClick={() => setIsLoginMode(!isLoginMode)}
                className="w-full text-slate-500 hover:text-text-app text-sm transition-colors text-center"
              >
                {isLoginMode ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-2 text-text-app">Agency Portal</h1>
                <p className="text-slate-500">Manage clients, monitor agents, and system health.</p>
              </div>
              <div className="flex items-center gap-3">
                <Link to="/onboarding" className="px-5 py-3 bg-white/5 border border-white/10 text-text-app rounded-xl font-bold hover:bg-white/10 transition-all flex items-center gap-2 text-sm">
                  <UserPlus size={16} /> New Client
                </Link>
                <button className="px-5 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center gap-2 text-sm shadow-lg shadow-indigo-500/20">
                  <PlusCircle size={16} /> Deploy Agent
                </button>
                <button 
                  onClick={handleLogout}
                  className="px-5 py-3 bg-red-500/10 text-red-500 rounded-xl font-bold hover:bg-red-500/20 transition-all flex items-center gap-2 text-sm border border-red-500/10"
                >
                  <LogOut size={16} /> Logout
                </button>
              </div>
            </div>

            {/* Quick Actions / Navigation */}
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
              {[
                { name: 'Dashboard', icon: <BarChart3 size={16} />, active: true },
                { name: 'Clients', icon: <Briefcase size={16} />, active: false },
                { name: 'Agents', icon: <Activity size={16} />, active: false },
                { name: 'Billing', icon: <DollarSign size={16} />, active: false },
                { name: 'Settings', icon: <Settings size={16} />, active: false },
              ].map((tab, i) => (
                <button key={i} className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${tab.active ? 'bg-black text-white dark:bg-white dark:text-black' : 'bg-black/5 dark:bg-white/5 text-slate-500 hover:text-text-app hover:bg-black/10 dark:hover:bg-white/10'}`}>
                  {tab.icon} {tab.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { title: 'Active Agents', value: '42', icon: <Activity className="text-emerald-500" size={24} />, trend: '+3 this week' },
                { title: 'Managed Clients', value: '18', icon: <Users className="text-indigo-500" size={24} />, trend: '+1 this week' },
                { title: 'Est. Revenue ROI', value: '$2.4M', icon: <TrendingUp className="text-blue-500" size={24} />, trend: '+12% vs last month' },
                { title: 'System Alerts', value: '1', icon: <ShieldAlert className="text-amber-500" size={24} />, trend: 'Needs attention' }
              ].map((stat, i) => (
                <div key={i} className="glass p-6 rounded-2xl border border-black/5 dark:border-white/10 flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 rounded-xl bg-black/5 dark:bg-white/5 flex items-center justify-center border border-black/10 dark:border-white/10">
                      {stat.icon}
                    </div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-text-app leading-none mb-1">{stat.value}</div>
                    <div className="text-sm font-medium text-slate-500 mb-2">{stat.title}</div>
                    <div className={`text-xs ${stat.title === 'System Alerts' ? 'text-amber-500' : 'text-emerald-500'}`}>{stat.trend}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Agent Health Monitor */}
              <div className="lg:col-span-2 glass p-8 rounded-[2rem] border border-black/5 dark:border-white/10 relative overflow-hidden">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold text-text-app">Agent Health Monitor</h3>
                  <button className="text-sm font-bold text-indigo-500 hover:text-indigo-400">View All</button>
                </div>
                
                <div className="space-y-4">
                  {[
                    { id: 'ASTRA-992', client: 'GlobalTech Industries', status: 'Optimal', uptime: '99.9%', latency: '24ms' },
                    { id: 'NEXUS-404', client: 'Quantum Financial', status: 'Warning', uptime: '98.2%', latency: '150ms' },
                    { id: 'HELIX-771', client: 'Synergy Health', status: 'Optimal', uptime: '100%', latency: '18ms' },
                    { id: 'CORTEX-101', client: 'Alpha Logistics', status: 'Optimal', uptime: '99.9%', latency: '12ms' },
                  ].map((agent, idx) => (
                    <div key={idx} className="p-4 rounded-xl border border-black/5 dark:border-white/5 bg-black/5 dark:bg-white/5 flex flex-col md:flex-row items-center justify-between gap-4 transition-colors hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer group">
                      <div className="flex items-center gap-4 w-full md:w-auto">
                        <div className={`w-2 h-2 rounded-full ${agent.status === 'Optimal' ? 'bg-emerald-500' : 'bg-amber-500'} shadow-[0_0_8px_currentColor]`} />
                        <div>
                          <div className="font-bold text-text-app font-mono group-hover:text-indigo-500 transition-colors">{agent.id}</div>
                          <div className="text-xs text-slate-500">{agent.client}</div>
                        </div>
                      </div>
                      <div className="flex gap-6 w-full md:w-auto justify-between md:justify-end">
                        <div className="text-left md:text-right">
                          <div className="text-xs text-slate-500">Uptime</div>
                          <div className="font-bold text-text-app">{agent.uptime}</div>
                        </div>
                        <div className="text-left md:text-right">
                          <div className="text-xs text-slate-500">Latency</div>
                          <div className="font-bold text-text-app">{agent.latency}</div>
                        </div>
                        <button className="p-2 bg-white/10 rounded-lg group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                          <ArrowRight size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                {/* ROI Tracker */}
                <div className="glass p-8 rounded-[2rem] border border-black/5 dark:border-white/10 pb-0 overflow-hidden relative">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="text-xl font-bold text-text-app">Client Value ROI</h3>
                      <p className="text-xs text-slate-500">Total value generated by agents</p>
                    </div>
                    <div className="px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full text-xs font-bold">+14.2%</div>
                  </div>
                  
                  <div className="h-40 flex items-end justify-between gap-2 mt-auto">
                    {[30, 45, 35, 60, 50, 75, 90].map((val, i) => (
                      <div key={i} className="w-full bg-gradient-to-t from-indigo-500/50 to-indigo-400/20 rounded-t-md relative group" style={{ height: `${val}%` }}>
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black dark:bg-white text-white dark:text-black text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                          ${(val * 1200).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Alerts */}
                <div className="glass p-8 rounded-[2rem] border border-black/5 dark:border-white/10">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-text-app">System Log</h3>
                    <button className="text-xs text-slate-500 hover:text-text-app transition-colors">Clear</button>
                  </div>
                  <div className="space-y-6">
                    {[
                      { type: 'Alert', msg: 'API Rate limit approaching for NEXUS-404', time: '10 mins ago', icon: <AlertTriangle className="text-amber-500" size={16} /> },
                      { type: 'Update', msg: 'Core system updated to v2.4.1', time: '1 hour ago', icon: <Activity className="text-blue-500" size={16} /> },
                      { type: 'Success', msg: 'New agent deployed for GlobalTech', time: '3 hours ago', icon: <CheckCircle2 className="text-emerald-500" size={16} /> },
                    ].map((alert, idx) => (
                      <div key={idx} className="flex items-start gap-4">
                        <div className="mt-1 flex-shrink-0 p-2 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10">
                          {alert.icon}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-text-app">{alert.msg}</div>
                          <div className="text-xs text-slate-500">{alert.time}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Client Overview Table */}
            <div className="glass p-8 rounded-[2rem] border border-black/5 dark:border-white/10 overflow-hidden">
               <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-text-app">Top Clients</h3>
                  <Link to="/onboarding" className="text-sm font-bold text-indigo-500 hover:text-indigo-400">Onboard New Client</Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-black/5 dark:border-white/5">
                        <th className="pb-4 text-xs font-medium text-slate-500 uppercase tracking-wider">Client Name</th>
                        <th className="pb-4 text-xs font-medium text-slate-500 uppercase tracking-wider">Active Agents</th>
                        <th className="pb-4 text-xs font-medium text-slate-500 uppercase tracking-wider">Tasks/Mo</th>
                        <th className="pb-4 text-xs font-medium text-slate-500 uppercase tracking-wider">Plan</th>
                        <th className="pb-4 text-xs font-medium text-slate-500 uppercase tracking-wider text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm">
                      {[
                        { name: 'GlobalTech Industries', agents: 12, tasks: '145k', plan: 'Enterprise', status: 'Healthy' },
                        { name: 'Quantum Financial', agents: 8, tasks: '82k', plan: 'Enterprise', status: 'Warning' },
                        { name: 'Synergy Health', agents: 5, tasks: '41k', plan: 'Pro', status: 'Healthy' },
                        { name: 'Alpha Logistics', agents: 3, tasks: '28k', plan: 'Pro', status: 'Healthy' },
                        { name: 'Nexus Innovations', agents: 1, tasks: '5k', plan: 'Starter', status: 'Healthy' },
                      ].map((client, i) => (
                        <tr key={i} className="border-b border-black/5 dark:border-white/5 last:border-0 hover:bg-black/5 dark:hover:bg-white/5 transition-colors group">
                          <td className="py-4 font-medium text-text-app flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold text-xs">{client.name.charAt(0)}</div>
                            {client.name}
                          </td>
                          <td className="py-4 text-text-app">{client.agents} Agents</td>
                          <td className="py-4 font-mono text-slate-500">{client.tasks}</td>
                          <td className="py-4 text-slate-500">
                             <span className="px-2 py-1 bg-black/5 dark:bg-white/5 rounded-md text-xs">{client.plan}</span>
                          </td>
                          <td className="py-4 text-right">
                             <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${client.status === 'Healthy' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                               <div className={`w-1.5 h-1.5 rounded-full ${client.status === 'Healthy' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                               {client.status}
                             </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
            </div>

          </motion.div>
        )}
      </div>
    </div>
  );
}
