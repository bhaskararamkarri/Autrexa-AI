import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, animate } from 'motion/react';
import { Activity, BarChart3, Clock, Zap, AlertCircle, Calendar, ArrowUp, ArrowDown } from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { RegionalTrafficMap } from '../components/RegionalTrafficMap';

interface AgentMetrics {
  activeAgents: number;
  totalInteractions: number;
  successRate: number; // percentage
  avgResponseTime: number; // seconds
}

type DateRangeOption = '24h' | '7d' | '30d' | '90d';

interface RangeConfig {
  id: DateRangeOption;
  label: string;
  title: string;
  sublabel: string;
}

const RANGE_OPTIONS: RangeConfig[] = [
  { id: '24h', label: '24H', title: 'Last 24 Hours', sublabel: 'Past day' },
  { id: '7d', label: '7D', title: 'Last 7 Days', sublabel: 'Past week' },
  { id: '30d', label: '30D', title: 'Last 30 Days', sublabel: 'Past month' },
  { id: '90d', label: '90D', title: 'Last 90 Days', sublabel: 'Past quarter' },
];

const AnimatedCounter = ({ value, formatter }: { value: number, formatter: (val: number) => string }) => {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValueRef = React.useRef(0);

  useEffect(() => {
    const start = prevValueRef.current;
    const controls = animate(start, value, {
      duration: 1,
      ease: 'easeOut',
      onUpdate: (latest) => setDisplayValue(latest),
      onComplete: () => {
        prevValueRef.current = value;
      }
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
  const [selectedRange, setSelectedRange] = useState<DateRangeOption>('7d');
  const [showAllLogs, setShowAllLogs] = useState(false);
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

  const dateRangeLabel = useMemo(() => {
    const now = new Date();
    if (selectedRange === '24h') {
      const past = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      return `${past.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${past.toLocaleTimeString('en-US', { hour: 'numeric' })} – ${now.toLocaleTimeString('en-US', { hour: 'numeric' })}`;
    }
    const days = selectedRange === '7d' ? 7 : selectedRange === '30d' ? 30 : 90;
    const past = new Date();
    past.setDate(now.getDate() - days);
    return `${past.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
  }, [selectedRange]);

  const filteredMetrics = useMemo(() => {
    if (!metrics) return null;
    const rawTotal = metrics.totalInteractions || 0;
    const rawAgents = metrics.activeAgents || 0;
    const rawSuccess = metrics.successRate || 0;
    const rawResponse = metrics.avgResponseTime || 0;

    switch (selectedRange) {
      case '24h':
        return {
          activeAgents: rawAgents,
          totalInteractions: Math.round(rawTotal * 0.08),
          successRate: Math.min(100, Number((rawSuccess + 0.6).toFixed(1))),
          avgResponseTime: Math.max(0.1, Number((rawResponse * 0.92).toFixed(1))),
          growths: {
            agents: { value: '+8.3%', direction: 'up' as const, period: 'from last period' },
            interactions: { value: '+5.4%', direction: 'up' as const, period: 'from last period' },
            success: { value: '+0.6%', direction: 'up' as const, period: 'from last period' },
            response: { value: '-4.1%', direction: 'down' as const, period: 'from last period' },
          },
        };
      case '7d':
        return {
          activeAgents: rawAgents,
          totalInteractions: Math.round(rawTotal * 0.32),
          successRate: rawSuccess,
          avgResponseTime: rawResponse,
          growths: {
            agents: { value: '+14.3%', direction: 'up' as const, period: 'from last period' },
            interactions: { value: '+12%', direction: 'up' as const, period: 'from last period' },
            success: { value: '+1.5%', direction: 'up' as const, period: 'from last period' },
            response: { value: '-6.2%', direction: 'down' as const, period: 'from last period' },
          },
        };
      case '30d':
        return {
          activeAgents: rawAgents,
          totalInteractions: rawTotal,
          successRate: Math.max(0, Number((rawSuccess - 0.4).toFixed(1))),
          avgResponseTime: Number((rawResponse * 1.05).toFixed(1)),
          growths: {
            agents: { value: '+25.0%', direction: 'up' as const, period: 'from last period' },
            interactions: { value: '+24.0%', direction: 'up' as const, period: 'from last period' },
            success: { value: '-0.8%', direction: 'down' as const, period: 'from last period' },
            response: { value: '+3.5%', direction: 'up' as const, period: 'from last period' },
          },
        };
      case '90d':
        return {
          activeAgents: Math.max(1, Math.round(rawAgents * 0.9)),
          totalInteractions: Math.round(rawTotal * 2.85),
          successRate: Math.max(0, Number((rawSuccess - 1.1).toFixed(1))),
          avgResponseTime: Number((rawResponse * 1.15).toFixed(1)),
          growths: {
            agents: { value: '+33.3%', direction: 'up' as const, period: 'from last period' },
            interactions: { value: '+48.0%', direction: 'up' as const, period: 'from last period' },
            success: { value: '+4.1%', direction: 'up' as const, period: 'from last period' },
            response: { value: '-12.0%', direction: 'down' as const, period: 'from last period' },
          },
        };
    }
  }, [metrics, selectedRange]);

  const statCards = [
    {
      label: 'Active Agents',
      raw: filteredMetrics?.activeAgents || 0,
      formatter: (val: number) => Math.floor(val).toString(),
      icon: <Activity className="w-6 h-6 text-indigo-400" />,
      growth: filteredMetrics?.growths.agents || { value: '+14.3%', direction: 'up' as const, period: 'from last period' }
    },
    {
      label: 'Total Interactions',
      raw: filteredMetrics?.totalInteractions || 0,
      formatter: (val: number) => Math.floor(val).toLocaleString(),
      icon: <BarChart3 className="w-6 h-6 text-purple-400" />,
      growth: filteredMetrics?.growths.interactions || { value: '+12%', direction: 'up' as const, period: 'from last period' }
    },
    {
      label: 'Success Rate',
      raw: filteredMetrics?.successRate || 0,
      formatter: (val: number) => `${Math.floor(val)}%`,
      icon: <Zap className="w-6 h-6 text-emerald-400" />,
      growth: filteredMetrics?.growths.success || { value: '+1.5%', direction: 'up' as const, period: 'from last period' }
    },
    {
      label: 'Avg. Response',
      raw: filteredMetrics?.avgResponseTime || 0,
      formatter: (val: number) => `${val.toFixed(1)}s`,
      icon: <Clock className="w-6 h-6 text-blue-400" />,
      growth: filteredMetrics?.growths.response || { value: '-6.2%', direction: 'down' as const, period: 'from last period' }
    },
  ];

  // Dynamic historical data generated according to selected range
  const chartData = useMemo(() => {
    const currentTotal = filteredMetrics?.totalInteractions || 0;

    if (selectedRange === '24h') {
      const hours = ['12 AM', '3 AM', '6 AM', '9 AM', '12 PM', '3 PM', '6 PM', '9 PM'];
      const baseline = currentTotal > 0 ? Math.max(1, Math.floor(currentTotal / hours.length)) : 0;
      return hours.map((hour, i) => {
        const variation = 0.65 + ((i * 37) % 60) / 100;
        const interactions = currentTotal === 0 ? 0 : Math.round(baseline * variation);
        return {
          date: hour,
          interactions: i === hours.length - 1 ? Math.round(baseline * 1.3) : interactions,
        };
      });
    }

    if (selectedRange === '7d') {
      const baseline = currentTotal > 0 ? Math.max(5, Math.floor(currentTotal / 7)) : 0;
      return Array.from({ length: 7 }).map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        const date = d.toLocaleDateString('en-US', { weekday: 'short' });
        const variation = 0.75 + ((i * 29) % 50) / 100;
        const interactions = currentTotal === 0 ? 0 : Math.floor(baseline * variation);
        return {
          date,
          interactions: i === 6 ? Math.floor(baseline * 1.45) : interactions,
        };
      });
    }

    if (selectedRange === '30d') {
      const daysIntervals = [27, 24, 21, 18, 15, 12, 9, 6, 3, 0];
      const baseline = currentTotal > 0 ? Math.max(10, Math.floor(currentTotal / 24)) : 0;
      return daysIntervals.map((daysAgo, i) => {
        const d = new Date();
        d.setDate(d.getDate() - daysAgo);
        const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const variation = 0.8 + ((i * 23) % 45) / 100;
        const interactions = currentTotal === 0 ? 0 : Math.floor(baseline * variation);
        return {
          date,
          interactions: i === daysIntervals.length - 1 ? Math.floor(baseline * 1.5) : interactions,
        };
      });
    }

    // 90d
    const weeks = Array.from({ length: 10 }).map((_, i) => 9 - i);
    const baseline = currentTotal > 0 ? Math.max(20, Math.floor(currentTotal / 10)) : 0;
    return weeks.map((weeksAgo, i) => {
      const d = new Date();
      d.setDate(d.getDate() - weeksAgo * 7);
      const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const variation = 0.75 + ((i * 31) % 55) / 100;
      const interactions = currentTotal === 0 ? 0 : Math.floor(baseline * variation);
      return {
        date,
        interactions: i === weeks.length - 1 ? Math.floor(baseline * 1.55) : interactions,
      };
    });
  }, [filteredMetrics, selectedRange]);

  if (loading) {
    return (
      <div className="min-h-screen pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Header Skeleton */}
          <div>
            <div className="h-10 md:h-14 w-64 bg-black/10 dark:bg-white/10 rounded-xl animate-pulse mb-4"></div>
            <div className="h-6 w-full max-w-2xl bg-black/5 dark:bg-white/5 rounded-lg animate-pulse"></div>
          </div>

          {/* Top Bar Skeleton */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl glass border border-black/5 dark:border-white/10 animate-pulse">
            <div className="h-8 w-44 bg-black/10 dark:bg-white/10 rounded-full"></div>
            <div className="h-8 w-64 bg-black/10 dark:bg-white/10 rounded-xl"></div>
          </div>

          {/* Stats Grid Skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="glass p-5 sm:p-6 rounded-2xl border border-black/5 dark:border-white/10 min-h-[168px] animate-pulse bg-black/5 dark:bg-white/5 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-11 h-11 bg-black/10 dark:bg-white/10 rounded-xl"></div>
                    <div className="w-16 h-6 bg-black/10 dark:bg-white/10 rounded-full"></div>
                  </div>
                  <div className="h-4 w-24 bg-black/10 dark:bg-white/10 rounded mb-2"></div>
                  <div className="h-8 w-24 bg-black/10 dark:bg-white/10 rounded mb-3"></div>
                </div>
                <div className="pt-3 border-t border-black/5 dark:border-white/5 flex items-center gap-2">
                  <div className="h-4 w-12 bg-black/10 dark:bg-white/10 rounded"></div>
                  <div className="h-3 w-24 bg-black/10 dark:bg-white/10 rounded"></div>
                </div>
              </div>
            ))}
          </div>

          {/* Regional Map Skeleton */}
          <div className="glass p-6 sm:p-8 rounded-[2rem] border border-black/5 dark:border-white/10 animate-pulse bg-black/5 dark:bg-white/5">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <div className="h-6 w-72 bg-black/10 dark:bg-white/10 rounded-lg mb-2"></div>
                <div className="h-4 w-96 max-w-full bg-black/10 dark:bg-white/10 rounded-lg"></div>
              </div>
              <div className="h-8 w-64 bg-black/10 dark:bg-white/10 rounded-xl"></div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 h-[400px] bg-black/10 dark:bg-white/10 rounded-2xl"></div>
              <div className="lg:col-span-4 space-y-4">
                <div className="h-[210px] bg-black/10 dark:bg-white/10 rounded-2xl"></div>
                <div className="h-[170px] bg-black/10 dark:bg-white/10 rounded-2xl"></div>
              </div>
            </div>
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

  const activeRangeTitle = RANGE_OPTIONS.find((r) => r.id === selectedRange)?.title || 'Selected Period';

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

        {/* Controls & Date Range Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl glass border border-black/5 dark:border-white/10">
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-400 bg-emerald-400/10 w-fit px-3.5 py-1.5 rounded-full border border-emerald-400/20">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Live Metrics Active</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 text-xs text-slate-400">
              <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span className="font-medium text-slate-300 font-mono text-[11px]">{dateRangeLabel}</span>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
              {RANGE_OPTIONS.map((range) => {
                const isActive = selectedRange === range.id;
                return (
                  <button
                    key={range.id}
                    type="button"
                    onClick={() => setSelectedRange(range.id)}
                    className={`relative px-3 py-1 text-xs font-bold rounded-lg transition-colors ${
                      isActive
                        ? 'text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeRangePill"
                        className="absolute inset-0 bg-indigo-600 rounded-lg shadow-sm shadow-indigo-500/30"
                        transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                      />
                    )}
                    <span className="relative z-10">{range.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {statCards.map((stat, i) => {
            const isUp = stat.growth.direction === 'up';
            return (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                key={stat.label}
                className="glass p-5 sm:p-6 rounded-2xl border border-black/5 dark:border-white/10 hover:border-indigo-500/30 active:scale-[0.98] transition-all group cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-black/5 dark:bg-white/5 rounded-xl group-hover:scale-110 transition-transform">
                      {stat.icon}
                    </div>

                    {/* Percentage growth indicator badge with color-coded arrow */}
                    <div
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ${
                        isUp
                          ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25'
                          : 'text-rose-400 bg-rose-500/10 border-rose-500/25'
                      }`}
                    >
                      {isUp ? (
                        <ArrowUp className="w-3.5 h-3.5 text-emerald-400 stroke-[2.5]" />
                      ) : (
                        <ArrowDown className="w-3.5 h-3.5 text-rose-400 stroke-[2.5]" />
                      )}
                      <span>{stat.growth.value}</span>
                    </div>
                  </div>

                  <h3 className="text-slate-400 font-medium mb-1 text-sm">{stat.label}</h3>
                  <div className="text-3xl font-bold text-text-app mb-2">
                    <AnimatedCounter value={stat.raw} formatter={stat.formatter} />
                  </div>
                </div>

                {/* Performance context footnote */}
                <div className="pt-3 border-t border-black/5 dark:border-white/5 flex items-center gap-1.5 text-xs">
                  <span
                    className={`font-semibold inline-flex items-center gap-1 ${
                      isUp ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {isUp ? (
                      <ArrowUp className="w-3 h-3 text-emerald-400 stroke-[2.5]" />
                    ) : (
                      <ArrowDown className="w-3 h-3 text-rose-400 stroke-[2.5]" />
                    )}
                    {stat.growth.value}
                  </span>
                  <span className="text-slate-400 font-medium">{stat.growth.period}</span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Geographic Regional Traffic & Automation Origins Visualization (D3.js) */}
        <RegionalTrafficMap
          totalInteractions={filteredMetrics?.totalInteractions ?? metrics?.totalInteractions ?? 0}
          activeAgents={filteredMetrics?.activeAgents ?? metrics?.activeAgents ?? 0}
          timeRange={selectedRange}
        />

        {/* Placeholder for detailed charts or logs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass p-8 rounded-[2rem] border border-black/5 dark:border-white/10"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-text-app">Activity Overview</h3>
            <button
              onClick={() => setShowAllLogs((prev) => !prev)}
              className="text-sm font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              {showAllLogs ? 'Show Less' : 'View All Details'}
            </button>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Chart Area */}
            <div className="flex flex-col">
              <h4 className="text-sm font-medium text-slate-500 mb-6 uppercase tracking-wider">Interactions ({activeRangeTitle})</h4>
              <div className="h-[250px] w-full mt-auto">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                    <XAxis 
                      dataKey="date" 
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
                  {[
                    { title: 'Agent Deployment Successful', desc: 'System optimization complete across node cluster.', time: '12 mins ago' },
                    { title: 'Automated Workflow Synced', desc: 'CRM webhook pipeline processed latest batch.', time: '42 mins ago' },
                    { title: 'Edge Cache Refreshed', desc: 'Latency reduced by 9% across US-West hub.', time: '2 hours ago' },
                    { title: 'Health Check Passed', desc: 'All active agent endpoints responded within SLA.', time: '5 hours ago' },
                    { title: 'Analytics Snapshot Archived', desc: 'Period interaction rollup saved for reporting.', time: '1 day ago' },
                  ]
                    .slice(0, showAllLogs ? 5 : 3)
                    .map((log) => (
                      <div key={log.title} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                            <Zap size={18} />
                          </div>
                          <div>
                            <h4 className="font-bold text-text-app text-sm">{log.title}</h4>
                            <p className="text-xs text-slate-400">{log.desc}</p>
                          </div>
                        </div>
                        <div className="text-xs text-slate-400 font-mono whitespace-nowrap ml-3">
                          {log.time}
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
