import { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  CheckCircle2, 
  Loader2, 
  BarChart3, 
  TrendingUp, 
  Eye, 
  Activity, 
  Calendar,
  Zap,
  ArrowUpRight,
  Sparkles,
  ShieldCheck,
  Target,
  ChevronRight,
  ArrowRight,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeSocials } from '../services/geminiService';

export default function Analytics() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [auditLoading, setAuditLoading] = useState(false);

  useEffect(() => {
    fetch('/api/analytics')
      .then(res => res.json())
      .then(data => {
        setData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const runAudit = async () => {
    setAuditLoading(true);
    try {
      const res = await fetch('/api/business');
      const businessData = await res.json();
      if (!businessData.business) {
        alert("Please complete business setup first");
        return;
      }
      
      const newData = await analyzeSocials(businessData.business);
      
      // Save analytics back to server
      await fetch('/api/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newData),
      });
      
      window.location.reload();
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'An error occurred');
    } finally {
      setAuditLoading(false);
    }
  };

  const calculateTotalFollowers = () => {
    if (!data?.hasData || !data.auditData?.platforms) return '0';
    let total = 0;
    let hasValidNumber = false;
    
    data.auditData.platforms.forEach((p: any) => {
      if (typeof p.followers === 'number') {
        total += p.followers;
        hasValidNumber = true;
      }
    });
    
    return hasValidNumber ? total.toLocaleString() : '0';
  };

  const calculatePlatforms = () => {
    if (!data?.hasData || !data.auditData?.platforms) return '0';
    return data.auditData.platforms.length.toString();
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[60vh]">
      <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-gray-500 font-black uppercase tracking-[0.2em] text-[10px]">Initializing Analytics Engine...</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto pb-20 font-sans">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight leading-none mb-2 flex items-center gap-3">
            Performance Hub
          </h1>
          <p className="text-gray-400 font-medium text-lg">
            Real-time insights and AI-driven social media performance auditing.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-[#0a0a0a] border border-gray-800 p-1 rounded-2xl flex shadow-sm">
            <button className="px-5 py-2.5 text-[10px] font-black uppercase tracking-widest bg-[#111] text-white rounded-xl shadow-lg border border-gray-700">Live</button>
            <button className="px-5 py-2.5 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-gray-300 transition-colors">History</button>
          </div>
          <button
            onClick={runAudit}
            disabled={auditLoading}
            className="bg-purple-600 text-white px-8 py-4 rounded-2xl font-black text-sm hover:bg-purple-700 transition-all shadow-xl shadow-purple-900/20 flex items-center gap-3 disabled:opacity-70 group"
          >
            {auditLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />}
            Run AI Audit
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {[
          { 
            label: 'Total Audience', 
            value: calculateTotalFollowers(), 
            icon: Users, 
            color: 'text-purple-400', 
            bg: 'bg-purple-500/10',
          },
          { 
            label: 'Active Channels', 
            value: calculatePlatforms(), 
            icon: Target, 
            color: 'text-blue-400', 
            bg: 'bg-blue-500/10',
          }
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-[#0a0a0a] p-10 rounded-[3rem] shadow-sm border border-gray-800 relative overflow-hidden group hover:border-gray-700 transition-all"
          >
            <div className="relative z-10">
              <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-[1.5rem] flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-sm border border-white/5`}>
                <stat.icon className="w-7 h-7" />
              </div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-gray-500 text-[10px] font-black uppercase tracking-[0.2em]">{stat.label}</h3>
              </div>
              <p className="text-5xl font-black text-white tracking-tight">{stat.value}</p>
            </div>
            <div className="absolute -bottom-10 -right-10 opacity-5 group-hover:scale-150 transition-transform duration-1000">
              <stat.icon className={`w-48 h-48 ${stat.color}`} />
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {!data?.hasData ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#0a0a0a] rounded-[4rem] shadow-xl border border-gray-800 p-20 text-center max-w-4xl mx-auto relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 blur-[120px] rounded-full -mr-48 -mt-48" />
            <div className="relative z-10">
              <div className="w-28 h-28 bg-[#111] border border-gray-800 text-purple-400 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 shadow-2xl">
                <Activity className="w-14 h-14" />
              </div>
              <h2 className="text-4xl font-black text-white mb-6 tracking-tight">No Analytics Data Yet</h2>
              <p className="text-gray-400 mb-12 text-xl font-medium leading-relaxed max-w-2xl mx-auto">
                Run a Live Social Media Audit to fetch your real follower counts, views, and engagement metrics directly from your social media profiles.
              </p>
              <button
                onClick={runAudit}
                disabled={auditLoading}
                className="bg-purple-600 text-white px-12 py-6 rounded-3xl font-black text-xl hover:bg-purple-700 transition-all shadow-2xl shadow-purple-900/20 flex items-center gap-4 mx-auto group"
              >
                {auditLoading ? <Loader2 className="w-8 h-8 animate-spin" /> : <Sparkles className="w-8 h-8 group-hover:rotate-12 transition-transform" />}
                Run First Audit
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-12">
            {/* Audit Results Section */}
            <div className="bg-[#0a0a0a] rounded-[4rem] shadow-sm border border-gray-800 overflow-hidden">
              <div className="bg-[#111] px-12 py-16 text-white relative overflow-hidden border-b border-gray-800">
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-purple-600/10 blur-[150px] rounded-full -mr-64 -mt-64" />
                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-12">
                  <div className="max-w-3xl">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-purple-500/20 border border-purple-500/30 rounded-xl flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5 text-purple-400" />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-[0.3em] text-purple-400">AI Social Audit v2.0</span>
                    </div>
                    <h2 className="text-5xl font-black tracking-tight mb-6 leading-none text-white">Live Performance Analysis</h2>
                    <p className="text-gray-400 font-medium text-xl leading-relaxed">
                      Our AI has analyzed your connected channels. Below is a breakdown of your current standing and actionable steps to accelerate your growth.
                    </p>
                  </div>
                  <div className="bg-[#0a0a0a] border border-gray-800 p-8 rounded-[2.5rem] flex items-center gap-6">
                    <div className="w-16 h-16 bg-[#111] border border-gray-800 rounded-2xl flex items-center justify-center">
                      <Calendar className="w-8 h-8 text-purple-400" />
                    </div>
                    <div>
                      <div className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 mb-2">Last Audit</div>
                      <div className="text-2xl font-black text-white">Today, {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-12 space-y-12">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                  {data.auditData.platforms?.map((platform: any, i: number) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="bg-[#111] rounded-[3rem] p-10 border border-gray-800 group hover:border-gray-700 transition-all duration-700 hover:bg-[#151515]"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-8 mb-10">
                        <div className="flex items-center gap-5">
                          <div className="w-16 h-16 bg-[#0a0a0a] rounded-2xl flex items-center justify-center shadow-sm border border-gray-800 group-hover:scale-110 transition-transform">
                            <Target className="w-8 h-8 text-purple-500" />
                          </div>
                          <div>
                            <h3 className="text-3xl font-black text-white tracking-tight">{platform.name || platform.platform}</h3>
                            <div className="flex items-center gap-2 mt-1">
                              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                              <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Active Channel</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-3">
                          <div className="bg-[#0a0a0a] px-5 py-3 rounded-2xl border border-gray-800 shadow-sm flex flex-col">
                            <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">Followers</span>
                            <span className="text-lg font-black text-white">{platform.followers?.toLocaleString() || '0'}</span>
                          </div>
                          <div className="bg-[#0a0a0a] px-5 py-3 rounded-2xl border border-gray-800 shadow-sm flex flex-col">
                            <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">Engagement</span>
                            <span className="text-lg font-black text-white">{platform.engagement || 'N/A'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-10">
                        <div>
                          <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 mb-6 flex items-center gap-3">
                            <div className="w-6 h-6 bg-purple-500/10 rounded-lg flex items-center justify-center">
                              <Activity className="w-3 h-3 text-purple-400" />
                            </div>
                            Channel Analysis
                          </h4>
                          <div className="bg-[#0a0a0a] p-8 rounded-[2rem] border border-gray-800 shadow-sm relative overflow-hidden">
                            <p className="text-gray-400 font-medium text-lg leading-relaxed italic relative z-10">
                              "{platform.analysis}"
                            </p>
                            <div className="absolute top-0 right-0 p-4 opacity-5">
                              <Info className="w-12 h-12 text-purple-500" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Overall Strategy Card */}
                <div className="bg-purple-600/10 border border-purple-500/20 rounded-[4rem] p-12 text-white relative overflow-hidden shadow-2xl group">
                  <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:scale-150 transition-transform duration-1000">
                    <Sparkles className="w-64 h-64 text-purple-400" />
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="w-14 h-14 bg-purple-500/20 border border-purple-500/30 rounded-2xl flex items-center justify-center shadow-lg">
                        <Zap className="w-8 h-8 text-purple-400" />
                      </div>
                      <h3 className="text-3xl font-black tracking-tight text-white">Master Strategy Advice</h3>
                    </div>
                    <p className="text-gray-300 font-medium text-2xl leading-relaxed max-w-5xl mb-12">
                      {data.auditData.overview}
                    </p>

                    <div>
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500 mb-6 flex items-center gap-3">
                        <div className="w-6 h-6 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                          <TrendingUp className="w-3 h-3 text-emerald-400" />
                        </div>
                        Growth Roadmap
                      </h4>
                      <div className="grid grid-cols-1 gap-4">
                        {data.auditData.recommendations?.map((way: string, j: number) => (
                          <div key={j} className="flex items-start gap-5 p-6 rounded-2xl bg-[#0a0a0a] border border-gray-800 hover:border-emerald-500/30 hover:bg-emerald-500/5 transition-all group/item">
                            <div className="w-8 h-8 rounded-xl bg-[#111] border border-gray-800 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover/item:bg-emerald-500/20 group-hover/item:border-emerald-500/30 transition-all shadow-sm">
                              <CheckCircle2 className="w-5 h-5 text-gray-600 group-hover/item:text-emerald-400 transition-all" />
                            </div>
                            <span className="text-gray-300 font-bold leading-relaxed text-base">{way}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
