import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import {
  Lock, ArrowRight, Activity, Users, ShieldAlert, LogOut, CheckCircle2,
  TrendingUp, AlertTriangle, DollarSign, BarChart3, PlusCircle, Settings,
  Briefcase, UserPlus, X, Trash2, Pause, Play, Search, Save
} from 'lucide-react';
import {
  signInWithEmailAndPassword, createUserWithEmailAndPassword,
  onAuthStateChanged, signOut, GoogleAuthProvider, signInWithPopup
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import {
  loadBriefs, updateBriefStatus, deleteBrief,
  loadPortalAgents, savePortalAgents,
  loadPortalLogs, savePortalLogs,
  loadPortalSettings, savePortalSettings,
  type OnboardingBrief, type PortalAgent, type PortalLog, type PortalSettings
} from '../lib/localStore';

const ALLOWED_ADMIN_EMAILS = [
  'karribhaskararam@gmail.com',
  'kavuripavansai94@gmail.com'
];

type PortalTab = 'Dashboard' | 'Clients' | 'Agents' | 'Billing' | 'Settings';

const MANAGED_CLIENTS = [
  { name: 'GlobalTech Industries', agents: 12, tasks: '145k', plan: 'Enterprise', mrr: '$8,500', status: 'Healthy' },
  { name: 'Quantum Financial', agents: 8, tasks: '82k', plan: 'Enterprise', mrr: '$7,200', status: 'Warning' },
  { name: 'Synergy Health', agents: 5, tasks: '41k', plan: 'Pro', mrr: '$3,900', status: 'Healthy' },
  { name: 'Alpha Logistics', agents: 3, tasks: '28k', plan: 'Pro', mrr: '$3,200', status: 'Healthy' },
  { name: 'Meridian Labs', agents: 1, tasks: '5k', plan: 'Starter', mrr: '$1,500', status: 'Healthy' },
];

export default function AgencyPortal() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Interactive Portal State
  const [activeTab, setActiveTab] = useState<PortalTab>('Dashboard');
  const [briefs, setBriefs] = useState<OnboardingBrief[]>([]);
  const [agents, setAgents] = useState<PortalAgent[]>([]);
  const [logs, setLogs] = useState<PortalLog[]>([]);
  const [settings, setSettings] = useState<PortalSettings>(() => loadPortalSettings());
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Agents Filter
  const [agentQuery, setAgentQuery] = useState('');
  const [agentStatusFilter, setAgentStatusFilter] = useState<'All' | PortalAgent['status']>('All');

  // Deploy Agent Modal
  const [isDeployOpen, setIsDeployOpen] = useState(false);
  const [deployForm, setDeployForm] = useState({
    id: '',
    client: '',
    workflow: 'Lead Qualification',
    region: 'US-West',
  });
  const [deployError, setDeployError] = useState('');

  // Load persisted local data
  useEffect(() => {
    setBriefs(loadBriefs());
    setAgents(loadPortalAgents());
    setLogs(loadPortalLogs());
    setSettings(loadPortalSettings());
  }, [isAuthenticated]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        if (user.email && ALLOWED_ADMIN_EMAILS.includes(user.email)) {
          setIsAuthenticated(true);
        } else {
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
      const userCredential = isLoginMode
        ? await signInWithEmailAndPassword(auth, email, password)
        : await createUserWithEmailAndPassword(auth, email, password);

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

  const appendLog = (type: PortalLog['type'], msg: string) => {
    const nextLogs: PortalLog[] = [
      { id: `log-${Date.now()}`, type, msg, time: 'Just now' },
      ...logs,
    ].slice(0, 20);
    setLogs(nextLogs);
    savePortalLogs(nextLogs);
  };

  const handleDeployAgent = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedClient = deployForm.client.trim();
    const rawCode = deployForm.id.trim().toUpperCase().replace(/\s+/g, '-');
    if (!trimmedClient) {
      setDeployError('Please enter a client name.');
      return;
    }
    const agentId = rawCode || `AGENT-${Math.floor(100 + Math.random() * 900)}`;
    const newAgent: PortalAgent = {
      id: agentId,
      client: trimmedClient,
      workflow: deployForm.workflow,
      region: deployForm.region,
      status: 'Optimal',
      uptime: '100%',
      latency: '21ms',
      tasksMo: '0k',
    };
    const nextAgents = [newAgent, ...agents];
    setAgents(nextAgents);
    savePortalAgents(nextAgents);
    appendLog('Success', `Deployed ${agentId} (${deployForm.workflow}) for ${trimmedClient}`);
    setDeployForm({ id: '', client: '', workflow: 'Lead Qualification', region: settings.defaultRegion });
    setDeployError('');
    setIsDeployOpen(false);
    setActiveTab('Agents');
  };

  const handleToggleAgentStatus = (agentId: string) => {
    const nextAgents = agents.map((a) => {
      if (a.id !== agentId) return a;
      const nextStatus: PortalAgent['status'] = a.status === 'Paused' ? 'Optimal' : 'Paused';
      return { ...a, status: nextStatus };
    });
    setAgents(nextAgents);
    savePortalAgents(nextAgents);
    const target = nextAgents.find((a) => a.id === agentId);
    if (target) {
      appendLog('Update', `${target.id} set to ${target.status}`);
    }
  };

  const handleRemoveAgent = (agentId: string) => {
    const nextAgents = agents.filter((a) => a.id !== agentId);
    setAgents(nextAgents);
    savePortalAgents(nextAgents);
    appendLog('Alert', `Removed agent ${agentId}`);
  };

  const handleClearLogs = () => {
    setLogs([]);
    savePortalLogs([]);
  };

  const handleBriefStatusChange = (id: string, status: OnboardingBrief['status']) => {
    setBriefs(updateBriefStatus(id, status));
    appendLog('Update', `Brief ${id} marked as ${status}`);
  };

  const handleDeleteBrief = (id: string) => {
    setBriefs(deleteBrief(id));
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    savePortalSettings(settings);
    setSettingsSaved(true);
    appendLog('Update', 'Portal settings updated');
    setTimeout(() => setSettingsSaved(false), 2000);
  };

  const filteredAgents = useMemo(() => {
    return agents.filter((agent) => {
      const matchesStatus = agentStatusFilter === 'All' || agent.status === agentStatusFilter;
      const q = agentQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        agent.id.toLowerCase().includes(q) ||
        agent.client.toLowerCase().includes(q) ||
        agent.workflow.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [agents, agentQuery, agentStatusFilter]);

  const warningCount = agents.filter((a) => a.status === 'Warning').length;
  const activeAgentCount = agents.filter((a) => a.status !== 'Paused').length;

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
            className="max-w-md mx-auto mt-20 p-8 glass rounded-[2rem] border border-white/10 relative overflow-hidden"
          >
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-indigo-500/20">
                <Lock className="text-indigo-500" size={24} />
              </div>
              <h2 className="text-2xl font-bold tracking-tight mb-2 text-text-app">Agency Access</h2>
              <p className="text-sm text-slate-400">Sign in with an authorized admin account.</p>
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
                  className={`w-full bg-white/[0.03] border rounded-xl py-4 px-6 text-text-app placeholder:text-slate-500 text-lg focus:outline-none transition-all ${
                    error ? 'border-red-500 focus:border-red-400' : 'border-white/10 focus:border-indigo-500/50'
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
                  className={`w-full bg-white/[0.03] border rounded-xl py-4 px-6 text-text-app placeholder:text-slate-500 text-lg focus:outline-none transition-all ${
                    error ? 'border-red-500 focus:border-red-400' : 'border-white/10 focus:border-indigo-500/50'
                  }`}
                />
                {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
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
                  <div className="w-full border-t border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-background-app text-slate-500">Or continue with</span>
                </div>
              </div>

              <button
                type="button"
                disabled={isLoading}
                onClick={handleGoogleLogin}
                className="w-full py-4 bg-white/5 text-text-app border border-white/10 rounded-xl font-bold hover:bg-white/10 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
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
                className="w-full text-slate-400 hover:text-text-app text-sm transition-colors text-center"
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
            {/* Header */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-2 text-text-app">Agency Portal</h1>
                <p className="text-slate-400">Manage clients, monitor agents, and review incoming briefs for {settings.agencyName}.</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link to="/onboarding" className="px-5 py-3 bg-white/5 border border-white/10 text-text-app rounded-xl font-bold hover:bg-white/10 transition-all flex items-center gap-2 text-sm">
                  <UserPlus size={16} /> New Client
                </Link>
                <button
                  onClick={() => {
                    setDeployForm((prev) => ({ ...prev, region: settings.defaultRegion }));
                    setDeployError('');
                    setIsDeployOpen(true);
                  }}
                  className="px-5 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 transition-all flex items-center gap-2 text-sm shadow-lg shadow-indigo-500/20"
                >
                  <PlusCircle size={16} /> Deploy Agent
                </button>
                <button
                  onClick={handleLogout}
                  className="px-5 py-3 bg-red-500/10 text-red-400 rounded-xl font-bold hover:bg-red-500/20 transition-all flex items-center gap-2 text-sm border border-red-500/20"
                >
                  <LogOut size={16} /> Logout
                </button>
              </div>
            </div>

            {/* Interactive Tabs */}
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
              {(
                [
                  { name: 'Dashboard', icon: <BarChart3 size={16} /> },
                  { name: 'Clients', icon: <Briefcase size={16} />, badge: briefs.length > 0 ? briefs.length : undefined },
                  { name: 'Agents', icon: <Activity size={16} />, badge: agents.length },
                  { name: 'Billing', icon: <DollarSign size={16} /> },
                  { name: 'Settings', icon: <Settings size={16} /> },
                ] as { name: PortalTab; icon: React.ReactNode; badge?: number }[]
              ).map((tab) => {
                const isActive = activeTab === tab.name;
                return (
                  <button
                    key={tab.name}
                    onClick={() => setActiveTab(tab.name)}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-white text-black shadow-lg'
                        : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {tab.icon} {tab.name}
                    {tab.badge !== undefined && (
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          isActive ? 'bg-black/10 text-black' : 'bg-indigo-500/20 text-indigo-300'
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              {activeTab === 'Dashboard' && (
                <motion.div
                  key="tab-dashboard"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="space-y-8"
                >
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {[
                      { title: 'Active Agents', value: String(activeAgentCount), icon: <Activity className="text-emerald-400" size={24} />, trend: `${agents.length} total deployed` },
                      { title: 'Clients & Briefs', value: String(MANAGED_CLIENTS.length + briefs.length), icon: <Users className="text-indigo-400" size={24} />, trend: `${briefs.length} saved brief${briefs.length === 1 ? '' : 's'}` },
                      { title: 'Est. Revenue ROI', value: '$2.4M', icon: <TrendingUp className="text-blue-400" size={24} />, trend: '+12% vs last month' },
                      { title: 'System Alerts', value: String(warningCount), icon: <ShieldAlert className="text-amber-400" size={24} />, trend: warningCount > 0 ? 'Needs attention' : 'All systems optimal' }
                    ].map((stat, i) => (
                      <div key={i} className="glass p-6 rounded-2xl border border-white/10 flex flex-col justify-between">
                        <div className="flex justify-between items-start mb-4">
                          <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                            {stat.icon}
                          </div>
                        </div>
                        <div>
                          <div className="text-3xl font-bold text-text-app leading-none mb-1">{stat.value}</div>
                          <div className="text-sm font-medium text-slate-400 mb-2">{stat.title}</div>
                          <div className={`text-xs ${stat.title === 'System Alerts' && warningCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>{stat.trend}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Agent Health Monitor */}
                    <div className="lg:col-span-2 glass p-8 rounded-[2rem] border border-white/10 relative overflow-hidden">
                      <div className="flex items-center justify-between mb-8">
                        <h3 className="text-xl font-bold text-text-app">Agent Health Monitor</h3>
                        <button
                          onClick={() => setActiveTab('Agents')}
                          className="text-sm font-bold text-indigo-400 hover:text-indigo-300"
                        >
                          View All
                        </button>
                      </div>

                      <div className="space-y-4">
                        {agents.slice(0, 4).map((agent) => (
                          <div
                            key={agent.id}
                            onClick={() => setActiveTab('Agents')}
                            className="p-4 rounded-xl border border-white/5 bg-white/5 flex flex-col md:flex-row items-center justify-between gap-4 transition-colors hover:bg-white/10 cursor-pointer group"
                          >
                            <div className="flex items-center gap-4 w-full md:w-auto">
                              <div className={`w-2 h-2 rounded-full ${
                                agent.status === 'Optimal'
                                  ? 'bg-emerald-500'
                                  : agent.status === 'Warning'
                                  ? 'bg-amber-500'
                                  : 'bg-slate-500'
                              } shadow-[0_0_8px_currentColor]`} />
                              <div>
                                <div className="font-bold text-text-app font-mono group-hover:text-indigo-400 transition-colors">{agent.id}</div>
                                <div className="text-xs text-slate-400">{agent.client} · {agent.workflow}</div>
                              </div>
                            </div>
                            <div className="flex gap-6 w-full md:w-auto justify-between md:justify-end items-center">
                              <div className="text-left md:text-right">
                                <div className="text-xs text-slate-500">Uptime</div>
                                <div className="font-bold text-text-app">{agent.uptime}</div>
                              </div>
                              <div className="text-left md:text-right">
                                <div className="text-xs text-slate-500">Latency</div>
                                <div className="font-bold text-text-app">{agent.latency}</div>
                              </div>
                              <div className="p-2 bg-white/10 rounded-lg group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                                <ArrowRight size={16} />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-6">
                      {/* ROI Tracker */}
                      <div className="glass p-8 rounded-[2rem] border border-white/10 pb-0 overflow-hidden relative">
                        <div className="flex justify-between items-start mb-6">
                          <div>
                            <h3 className="text-xl font-bold text-text-app">Client Value ROI</h3>
                            <p className="text-xs text-slate-400">Total value generated by agents</p>
                          </div>
                          <div className="px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-bold">+14.2%</div>
                        </div>

                        <div className="h-40 flex items-end justify-between gap-2 mt-auto">
                          {[30, 45, 35, 60, 50, 75, 90].map((val, i) => (
                            <div key={i} className="w-full bg-gradient-to-t from-indigo-500/50 to-indigo-400/20 rounded-t-md relative group" style={{ height: `${val}%` }}>
                              <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-black text-[10px] font-bold py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                ${(val * 1200).toLocaleString()}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* System Log */}
                      <div className="glass p-8 rounded-[2rem] border border-white/10">
                        <div className="flex items-center justify-between mb-6">
                          <h3 className="text-xl font-bold text-text-app">System Log</h3>
                          {logs.length > 0 && (
                            <button
                              onClick={handleClearLogs}
                              className="text-xs text-slate-400 hover:text-white transition-colors"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        {logs.length === 0 ? (
                          <p className="text-sm text-slate-500 text-center py-6">No recent system events.</p>
                        ) : (
                          <div className="space-y-5">
                            {logs.slice(0, 4).map((alert) => (
                              <div key={alert.id} className="flex items-start gap-4">
                                <div className="mt-1 flex-shrink-0 p-2 rounded-full bg-white/5 border border-white/10">
                                  {alert.type === 'Alert' ? (
                                    <AlertTriangle className="text-amber-400" size={16} />
                                  ) : alert.type === 'Update' ? (
                                    <Activity className="text-blue-400" size={16} />
                                  ) : (
                                    <CheckCircle2 className="text-emerald-400" size={16} />
                                  )}
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-text-app">{alert.msg}</div>
                                  <div className="text-xs text-slate-500">{alert.time}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'Clients' && (
                <motion.div
                  key="tab-clients"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="space-y-6"
                >
                  {/* Submitted Onboarding Briefs */}
                  <div className="glass p-8 rounded-[2rem] border border-white/10">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-xl font-bold text-text-app">Saved Onboarding Briefs</h3>
                        <p className="text-xs text-slate-400">Submissions saved locally from the Start Project form.</p>
                      </div>
                      <Link to="/onboarding" className="text-sm font-bold text-indigo-400 hover:text-indigo-300">
                        + New Brief
                      </Link>
                    </div>

                    {briefs.length === 0 ? (
                      <div className="text-center py-10 border border-dashed border-white/10 rounded-2xl">
                        <Briefcase className="mx-auto text-slate-500 mb-3" size={28} />
                        <p className="text-slate-400 text-sm">No briefs saved in this browser yet.</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {briefs.map((brief) => (
                          <div key={brief.id} className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono text-xs text-indigo-400 font-bold">{brief.id}</span>
                                <span className="font-bold text-white">{brief.companyName}</span>
                                <span className="px-2 py-0.5 rounded-full text-[11px] bg-white/10 text-slate-300">{brief.projectScope}</span>
                                <span className="px-2 py-0.5 rounded-full text-[11px] bg-emerald-500/10 text-emerald-400">{brief.budget}</span>
                              </div>
                              <div className="text-xs text-slate-400">
                                {brief.contactName} · {brief.email} · {new Date(brief.submittedAt).toLocaleDateString()}
                              </div>
                              {brief.challenges && (
                                <p className="text-sm text-slate-300 pt-1">{brief.challenges}</p>
                              )}
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <select
                                value={brief.status}
                                onChange={(e) => handleBriefStatusChange(brief.id, e.target.value as OnboardingBrief['status'])}
                                className="bg-black/40 border border-white/15 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                              >
                                <option value="New">New</option>
                                <option value="Reviewed">Reviewed</option>
                                <option value="Scheduled">Scheduled</option>
                              </select>
                              <button
                                onClick={() => handleDeleteBrief(brief.id)}
                                title="Delete brief"
                                className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Managed Clients Table */}
                  <div className="glass p-8 rounded-[2rem] border border-white/10 overflow-hidden">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-xl font-bold text-text-app">Managed Clients</h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-white/10">
                            <th className="pb-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Client Name</th>
                            <th className="pb-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Active Agents</th>
                            <th className="pb-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Tasks/Mo</th>
                            <th className="pb-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Plan</th>
                            <th className="pb-4 text-xs font-medium text-slate-400 uppercase tracking-wider text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="text-sm">
                          {MANAGED_CLIENTS.map((client, i) => (
                            <tr key={i} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                              <td className="py-4 font-medium text-text-app flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-indigo-500/15 text-indigo-400 flex items-center justify-center font-bold text-xs">{client.name.charAt(0)}</div>
                                {client.name}
                              </td>
                              <td className="py-4 text-text-app">{client.agents} Agents</td>
                              <td className="py-4 font-mono text-slate-400">{client.tasks}</td>
                              <td className="py-4 text-slate-400">
                                <span className="px-2 py-1 bg-white/5 rounded-md text-xs">{client.plan}</span>
                              </td>
                              <td className="py-4 text-right">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${client.status === 'Healthy' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${client.status === 'Healthy' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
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

              {activeTab === 'Agents' && (
                <motion.div
                  key="tab-agents"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="glass p-8 rounded-[2rem] border border-white/10 space-y-6"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-text-app">Deployed Agents</h3>
                      <p className="text-xs text-slate-400">Monitor, pause, resume, or remove active automation agents.</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
                        <input
                          type="text"
                          value={agentQuery}
                          onChange={(e) => setAgentQuery(e.target.value)}
                          placeholder="Search agents..."
                          className="bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <select
                        value={agentStatusFilter}
                        onChange={(e) => setAgentStatusFilter(e.target.value as 'All' | PortalAgent['status'])}
                        className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                      >
                        <option value="All">All Statuses</option>
                        <option value="Optimal">Optimal</option>
                        <option value="Warning">Warning</option>
                        <option value="Paused">Paused</option>
                      </select>
                    </div>
                  </div>

                  {filteredAgents.length === 0 ? (
                    <div className="text-center py-12 border border-dashed border-white/10 rounded-2xl text-slate-400 text-sm">
                      No agents match your current filter.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredAgents.map((agent) => (
                        <div key={agent.id} className="p-4 rounded-xl border border-white/10 bg-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex items-center gap-4">
                            <div className={`w-2.5 h-2.5 rounded-full ${
                              agent.status === 'Optimal'
                                ? 'bg-emerald-500'
                                : agent.status === 'Warning'
                                ? 'bg-amber-500'
                                : 'bg-slate-500'
                            }`} />
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-white">{agent.id}</span>
                                <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300">{agent.region}</span>
                              </div>
                              <div className="text-xs text-slate-400">{agent.client} · {agent.workflow}</div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-5">
                            <div className="text-xs">
                              <span className="text-slate-500 block">Tasks/Mo</span>
                              <span className="font-mono font-bold text-white">{agent.tasksMo}</span>
                            </div>
                            <div className="text-xs">
                              <span className="text-slate-500 block">Latency</span>
                              <span className="font-mono font-bold text-white">{agent.latency}</span>
                            </div>
                            <div className="text-xs">
                              <span className="text-slate-500 block">Status</span>
                              <span className={`font-bold ${
                                agent.status === 'Optimal'
                                  ? 'text-emerald-400'
                                  : agent.status === 'Warning'
                                  ? 'text-amber-400'
                                  : 'text-slate-400'
                              }`}>{agent.status}</span>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleToggleAgentStatus(agent.id)}
                                title={agent.status === 'Paused' ? 'Resume agent' : 'Pause agent'}
                                className="p-2 rounded-lg bg-white/10 text-white hover:bg-indigo-600 transition-colors"
                              >
                                {agent.status === 'Paused' ? <Play size={14} /> : <Pause size={14} />}
                              </button>
                              <button
                                onClick={() => handleRemoveAgent(agent.id)}
                                title="Remove agent"
                                className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'Billing' && (
                <motion.div
                  key="tab-billing"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="glass p-6 rounded-2xl border border-white/10">
                      <div className="text-xs uppercase tracking-wider text-slate-400 mb-2">Monthly Recurring Revenue</div>
                      <div className="text-3xl font-bold text-white">$24,300</div>
                      <div className="text-xs text-emerald-400 mt-2">+14.2% vs prior month</div>
                    </div>
                    <div className="glass p-6 rounded-2xl border border-white/10">
                      <div className="text-xs uppercase tracking-wider text-slate-400 mb-2">Active Subscriptions</div>
                      <div className="text-3xl font-bold text-white">{MANAGED_CLIENTS.length}</div>
                      <div className="text-xs text-slate-400 mt-2">2 Enterprise · 2 Pro · 1 Starter</div>
                    </div>
                    <div className="glass p-6 rounded-2xl border border-white/10">
                      <div className="text-xs uppercase tracking-wider text-slate-400 mb-2">Pending Invoices</div>
                      <div className="text-3xl font-bold text-amber-400">$3,900</div>
                      <div className="text-xs text-slate-400 mt-2">1 due in 7 days</div>
                    </div>
                  </div>

                  <div className="glass p-8 rounded-[2rem] border border-white/10 overflow-x-auto">
                    <h3 className="text-xl font-bold text-text-app mb-6">Client Retainers & Billing</h3>
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/10">
                          <th className="pb-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Account</th>
                          <th className="pb-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Tier</th>
                          <th className="pb-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Monthly</th>
                          <th className="pb-4 text-xs font-medium text-slate-400 uppercase tracking-wider text-right">Invoice</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm">
                        {MANAGED_CLIENTS.map((c, idx) => (
                          <tr key={c.name} className="border-b border-white/5 last:border-0">
                            <td className="py-4 font-medium text-white">{c.name}</td>
                            <td className="py-4 text-slate-400">{c.plan}</td>
                            <td className="py-4 font-mono text-white">{c.mrr}</td>
                            <td className="py-4 text-right">
                              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${idx === 2 ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                                {idx === 2 ? 'Pending' : 'Paid'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {activeTab === 'Settings' && (
                <motion.form
                  key="tab-settings"
                  onSubmit={handleSaveSettings}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="glass p-8 rounded-[2rem] border border-white/10 space-y-6 max-w-2xl"
                >
                  <div>
                    <h3 className="text-xl font-bold text-text-app">Portal Settings</h3>
                    <p className="text-xs text-slate-400">Saved locally in this browser for your workspace session.</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Brand Name</label>
                      <input
                        type="text"
                        value={settings.agencyName}
                        onChange={(e) => setSettings({ ...settings, agencyName: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Default Region</label>
                        <select
                          value={settings.defaultRegion}
                          onChange={(e) => setSettings({ ...settings, defaultRegion: e.target.value })}
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500"
                        >
                          <option value="US-West">US-West</option>
                          <option value="US-East">US-East</option>
                          <option value="EU-West">EU-West</option>
                          <option value="EU-Central">EU-Central</option>
                          <option value="AP-East">AP-East</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Latency Alert Threshold (ms)</label>
                        <input
                          type="number"
                          min={20}
                          max={1000}
                          value={settings.alertThresholdMs}
                          onChange={(e) => setSettings({ ...settings, alertThresholdMs: Number(e.target.value) })}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <label className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 cursor-pointer">
                        <div>
                          <div className="text-sm font-semibold text-white">Auto-scaling workers</div>
                          <div className="text-xs text-slate-400">Automatically spin up backup nodes on spikes.</div>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.autoScaling}
                          onChange={(e) => setSettings({ ...settings, autoScaling: e.target.checked })}
                          className="w-5 h-5 accent-indigo-600"
                        />
                      </label>

                      <label className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 cursor-pointer">
                        <div>
                          <div className="text-sm font-semibold text-white">Email alert summaries</div>
                          <div className="text-xs text-slate-400">Send daily digests when latency crosses threshold.</div>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.emailNotifications}
                          onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })}
                          className="w-5 h-5 accent-indigo-600"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 pt-2">
                    <button
                      type="submit"
                      className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 transition-colors flex items-center gap-2"
                    >
                      <Save size={16} /> Save Settings
                    </button>
                    {settingsSaved && (
                      <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 size={14} /> Saved
                      </span>
                    )}
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Deploy Agent Modal */}
      <AnimatePresence>
        {isDeployOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={() => setIsDeployOpen(false)}
          >
            <motion.form
              onSubmit={handleDeployAgent}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="w-full max-w-md glass p-8 rounded-[2rem] border border-white/15 bg-[#09090f] space-y-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-white">Deploy New Agent</h3>
                <button
                  type="button"
                  onClick={() => setIsDeployOpen(false)}
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Agent Code (optional)</label>
                  <input
                    type="text"
                    value={deployForm.id}
                    onChange={(e) => setDeployForm({ ...deployForm, id: e.target.value })}
                    placeholder="e.g. PULSE-205"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Client Name *</label>
                  <input
                    type="text"
                    value={deployForm.client}
                    onChange={(e) => {
                      setDeployForm({ ...deployForm, client: e.target.value });
                      setDeployError('');
                    }}
                    placeholder="e.g. Northstar Retail"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500"
                  />
                  {deployError && <p className="text-xs text-red-400 mt-1">{deployError}</p>}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Workflow</label>
                    <select
                      value={deployForm.workflow}
                      onChange={(e) => setDeployForm({ ...deployForm, workflow: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Lead Qualification">Lead Qualification</option>
                      <option value="Support Triage">Support Triage</option>
                      <option value="Appointment Sync">Appointment Sync</option>
                      <option value="Dispatch Routing">Dispatch Routing</option>
                      <option value="Analytics Pipeline">Analytics Pipeline</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Region</label>
                    <select
                      value={deployForm.region}
                      onChange={(e) => setDeployForm({ ...deployForm, region: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="US-West">US-West</option>
                      <option value="US-East">US-East</option>
                      <option value="EU-West">EU-West</option>
                      <option value="EU-Central">EU-Central</option>
                      <option value="AP-East">AP-East</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsDeployOpen(false)}
                  className="flex-1 py-3 bg-white/5 border border-white/10 text-slate-300 rounded-xl font-bold hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/25"
                >
                  Deploy Agent
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
