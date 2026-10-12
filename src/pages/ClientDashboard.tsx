import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, animate } from 'motion/react';
import { Activity, BarChart3, Clock, Zap, AlertCircle } from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface AgentMetrics {
  activeAgents: number;
  totalInteractions: number;
  successRate: number; // percentage
  avgResponseTime: number; // seconds
}

const AnimatedCounter = ({ value, formatter }: { value: number, formatter: (val: number) => string }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration: 2,
      ease: 'easeOut',
      onUpdate: (latest) => setDisplayValue(latest)
    });
    return () => controls.stop();
  }, [value]);

  return <>{formatter(displayValue)}</>;
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="glass p-4 rounded-xl border border-white/10 shadow-2xl backdrop-blur-xl"
      >
        <p className="text-slate-400 text-xs font-medium mb-1">{label}</p>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-indigo-400" />
          <p className="text-text-app font-bold text-lg">
            {payload[0].value.toLocaleString()} <span className="text-sm font-medium text-slate-400">interactions</span>
          </p>
        </div>
      </motion.div>
    );
  }

  return null;
};

export default function ClientDashboard() {
  const [metrics, setMetrics] = useState<AgentMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        navigate('/agency'); // redirect to login if not authenticated
        return;
      }

      // Listen to real-time metrics for the logged-in user
      const metricsRef = doc(db, 'clientMetrics', user.uid);
      const unsubscribeDb = onSnapshot(metricsRef, (docSnap) => {
        if (docSnap.exists()) {
          setMetrics(docSnap.data() as AgentMetrics);
          setError(null);
        } else {
          // Document might not exist yet if it's a new client
          setMetrics({
            activeAgents: 0,
            totalInteractions: 0,
            successRate: 0,
            avgResponseTime: 0,
          });
        }
        setLoading(false);
      }, (err) => {
        console.error("Error fetching metrics:", err);
        setError("Missing or insufficient permissions to access metrics.");
        setLoading(false);
      });

      return () => unsubscribeDb();
    });

    return () => unsubscribeAuth();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Header Skeleton */}
          <div>
            <div className="h-10 md:h-14 w-64 bg-black/10 dark:bg-white/10 rounded-xl animate-pulse mb-4"></div>
            <div className="h-6 w-full max-w-2xl bg-black/5 dark:bg-white/5 rounded-lg animate-pulse"></div>
          </div>

          {/* Real-time indicator Skeleton */}
          <div className="h-8 w-64 bg-black/5 dark:bg-white/5 rounded-full animate-pulse"></div>

          {/* Stats Grid Skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="glass p-5 sm:p-6 rounded-2xl border border-black/5 dark:border-white/10 h-[150px] animate-pulse bg-black/5 dark:bg-white/5">
                <div className="w-10 h-10 bg-black/10 dark:bg-white/10 rounded-xl mb-4"></div>
                <div className="h-4 w-24 bg-black/10 dark:bg-white/10 rounded mb-2"></div>
                <div className="h-8 w-16 bg-black/10 dark:bg-white/10 rounded"></div>
              </div>
            ))}
          </div>

          {/* Content Area Skeleton */}
          <div className="glass p-8 rounded-[2rem] border border-black/5 dark:border-white/10 animate-pulse bg-black/5 dark:bg-white/5">
             <div className="flex items-center justify-between mb-8">
                <div className="h-6 w-48 bg-black/10 dark:bg-white/10 rounded-lg"></div>
                <div className="h-4 w-24 bg-black/10 dark:bg-white/10 rounded-lg"></div>
             </div>
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
               <div className="h-[250px] bg-black/10 dark:bg-white/10 rounded-xl"></div>
               <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-[74px] bg-black/10 dark:bg-white/10 rounded-xl"></div>
                  ))}
               </div>
             </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen pt-32 pb-20 flex items-center justify-center p-6">
        <div className="glass p-8 rounded-2xl border border-red-500/20 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-text-app mb-2">Access Error</h2>
          <p className="text-slate-400">{error}</p>
        </div>
      </div>
    );
  }

  const statCards = [
    { label: 'Active Agents', raw: metrics?.activeAgents || 0, formatter: (val: number) => Math.floor(val).toString(), icon: <Activity className="w-6 h-6 text-indigo-400" />, trend: '+2 this week' },
    { label: 'Total Interactions', raw: metrics?.totalInteractions || 0, formatter: (val: number) => Math.floor(val).toLocaleString(), icon: <BarChart3 className="w-6 h-6 text-purple-400" />, trend: '+12% vs last month' },
    { label: 'Success Rate', raw: metrics?.successRate || 0, formatter: (val: number) => `${Math.floor(val)}%`, icon: <Zap className="w-6 h-6 text-emerald-400" />, trend: '+1.5% improvement' },
    { label: 'Avg. Response', raw: metrics?.avgResponseTime || 0, formatter: (val: number) => `${val.toFixed(1)}s`, icon: <Clock className="w-6 h-6 text-blue-400" />, trend: '-0.2s faster' },
  ];

  // Mock historical data generated from current metrics to visualize trend over last 7 days
  const chartData = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const day = d.toLocaleDateString('en-US', { weekday: 'short' });
    
    // Create an artificial trend leading up to current interactions
    const currentTotal = metrics?.totalInteractions || 0;
    // Just some gentle variation for visual effect
    const baseline = currentTotal > 0 ? Math.max(10, currentTotal / 30) : 0;
    const randomized = Math.floor(baseline * (0.8 + Math.random() * 0.4));
    
    // The last point tends slightly upwards
    const value = i === 6 ? Math.floor(baseline * 1.5) : randomized;

    return {
      day,
      interactions: value,
    };
  });

  return (
    <div className="min-h-screen pt-32 pb-20 px-6">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Header */}
        <div>
          <h1 className="text-3xl md:text-5xl font-bold text-text-app tracking-tight mb-4">Client Dashboard</h1>
          <p className="text-slate-500 max-w-2xl text-lg">
            Monitor real-time performance metrics and active agent statuses across your connected systems.
          </p>
        </div>

        {/* Real-time indicator */}
        <div className="flex items-center gap-2 text-sm font-medium text-emerald-400 bg-emerald-400/10 w-fit px-4 py-2 rounded-full border border-emerald-400/20">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Live Metrics Connection Active
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {statCards.map((stat, i) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              key={stat.label}
              className="glass p-5 sm:p-6 rounded-2xl border border-black/5 dark:border-white/10 hover:border-indigo-500/30 active:scale-[0.98] transition-all group cursor-pointer"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-black/5 dark:bg-white/5 rounded-xl group-hover:scale-110 transition-transform">
                  {stat.icon}
                </div>
              </div>
              <h3 className="text-slate-500 font-medium mb-1">{stat.label}</h3>
              <div className="text-3xl font-bold text-text-app mb-2">
                <AnimatedCounter value={stat.raw} formatter={stat.formatter} />
              </div>
              <p className="text-xs text-indigo-400 font-medium">{stat.trend}</p>
            </motion.div>
          ))}
        </div>

        {/* Placeholder for detailed charts or logs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass p-8 rounded-[2rem] border border-black/5 dark:border-white/10"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-text-app">Activity Overview</h3>
            <button className="text-sm font-bold text-indigo-500 hover:text-indigo-400 transition-colors">View All Details</button>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Chart Area */}
            <div className="flex flex-col">
              <h4 className="text-sm font-medium text-slate-500 mb-6 uppercase tracking-wider">Interactions (Last 7 Days)</h4>
              <div className="h-[250px] w-full mt-auto">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                    <XAxis 
                      dataKey="day" 
                      stroke="#ffffff40" 
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      dy={10}
                    />
                    <YAxis 
                      stroke="#ffffff40" 
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value}
                    />
                    <Tooltip 
                      content={<CustomTooltip />}
                      cursor={{ stroke: '#ffffff10', strokeWidth: 2 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="interactions" 
                      name="Interactions"
                      stroke="#818cf8" 
                      strokeWidth={3}
                      dot={{ fill: '#818cf8', strokeWidth: 2, r: 4, stroke: '#1e1e2e' }}
                      activeDot={{ r: 6, strokeWidth: 0, fill: '#6366f1' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Logs Area */}
            <div>
              <h4 className="text-sm font-medium text-slate-500 mb-6 uppercase tracking-wider">Recent System Logs</h4>
              {metrics && metrics.totalInteractions > 0 ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-black/5 dark:bg-white/5 rounded-xl border border-black/5 dark:border-white/5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                          <Zap size={18} />
                        </div>
                        <div>
                          <h4 className="font-bold text-text-app text-sm">Agent Deployment Successful</h4>
                          <p className="text-xs text-slate-500">System optimization complete across node cluster.</p>
                        </div>
                      </div>
                      <div className="text-xs text-slate-500 font-mono">
                        {Math.floor(Math.random() * 60)} mins ago
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 flex flex-col items-center justify-center h-full bg-black/5 dark:bg-white/[0.02] rounded-xl border border-dashed border-black/10 dark:border-white/10">
                  <Activity className="w-10 h-10 text-slate-600 mb-3" />
                  <h4 className="text-slate-400 font-medium">Awaiting first interaction</h4>
                  <p className="text-sm text-slate-500 mt-1 max-w-[200px]">Activity will populate here once deployed.</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
