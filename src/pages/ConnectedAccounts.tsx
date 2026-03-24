import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Instagram, 
  Youtube, 
  Linkedin, 
  Link as LinkIcon, 
  Unlink, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle,
  BarChart3,
  Users,
  Eye,
  FileText,
  Sparkles,
  Zap,
  ShieldCheck,
  ArrowRight,
  Plus
} from 'lucide-react';

interface Account {
  platform: string;
  profile_name: string;
  created_at: string;
}

interface Analytics {
  followers: number;
  views: number;
  posts: number;
  name: string;
  image: string;
}

export default function ConnectedAccounts() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [analytics, setAnalytics] = useState<Record<string, Analytics>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const res = await fetch('/api/connected-accounts');
      const data = await res.json();
      setAccounts(data.accounts || []);
      
      // Fetch analytics for each connected account
      data.accounts?.forEach((acc: Account) => {
        fetchAnalytics(acc.platform);
      });
    } catch (err) {
      console.error("Failed to fetch accounts", err);
    }
  };

  const fetchAnalytics = async (platform: string) => {
    setLoading(prev => ({ ...prev, [platform]: true }));
    try {
      const res = await fetch(`/api/social/analytics/${platform}`);
      if (res.ok) {
        const data = await res.json();
        setAnalytics(prev => ({ ...prev, [platform]: data }));
      }
    } catch (err) {
      console.error(`Failed to fetch ${platform} analytics`, err);
    } finally {
      setLoading(prev => ({ ...prev, [platform]: false }));
    }
  };

  const handleConnect = async (platform: string) => {
    try {
      const res = await fetch(`/api/auth/${platform}`);
      const { url } = await res.json();
      
      const width = 600;
      const height = 700;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;
      
      const popup = window.open(
        url,
        `connect_${platform}`,
        `width=${width},height=${height},left=${left},top=${top}`
      );

      if (!popup) {
        alert("Please allow popups to connect your account.");
        return;
      }

      const handleMessage = (event: MessageEvent) => {
        if (event.data?.type === 'OAUTH_SUCCESS' && event.data?.platform === platform) {
          fetchAccounts();
          window.removeEventListener('message', handleMessage);
        }
      };

      window.addEventListener('message', handleMessage);
    } catch (err) {
      console.error("Connection failed", err);
    }
  };

  const handleDisconnect = async (platform: string) => {
    if (!confirm(`Are you sure you want to disconnect ${platform}?`)) return;
    
    try {
      await fetch(`/api/connected-accounts/${platform}`, { method: 'DELETE' });
      setAccounts(prev => prev.filter(acc => acc.platform !== platform));
      setAnalytics(prev => {
        const next = { ...prev };
        delete next[platform];
        return next;
      });
    } catch (err) {
      console.error("Disconnect failed", err);
    }
  };

  const platforms = [
    { id: 'instagram', name: 'Instagram', icon: Instagram, color: 'text-pink-500', bg: 'bg-pink-500/10', border: 'border-pink-500/20' },
    { id: 'youtube', name: 'YouTube', icon: Youtube, color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20' },
    { id: 'linkedin', name: 'LinkedIn', icon: Linkedin, color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
  ];

  return (
    <div className="max-w-7xl mx-auto pb-20 font-sans">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight leading-none mb-3 flex items-center gap-3">
            <LinkIcon className="w-10 h-10 text-purple-600" /> Connected Channels
          </h1>
          <p className="text-gray-400 font-medium text-lg">
            Manage your social media ecosystem and monitor real-time performance.
          </p>
        </div>
        <button 
          onClick={() => {
            setRefreshing(true);
            fetchAccounts().finally(() => setRefreshing(false));
          }}
          disabled={refreshing}
          className="flex items-center gap-2 px-6 py-3.5 bg-[#111] border-2 border-white/10 rounded-2xl text-white font-black text-sm hover:border-purple-600 hover:bg-[#1a1a1a] transition-all shadow-sm disabled:opacity-70"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''} text-purple-500`} />
          Sync All Data
        </button>
      </div>

      {/* Platforms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {platforms.map((p) => {
          const account = accounts.find(acc => acc.platform === p.id);
          const stats = analytics[p.id];
          const isL = loading[p.id];

          return (
            <motion.div 
              key={p.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#0a0a0a] rounded-[2.5rem] shadow-sm border border-white/10 overflow-hidden flex flex-col group hover:shadow-xl hover:shadow-purple-900/10 transition-all duration-500"
            >
              <div className={`p-8 ${p.bg} border-b border-white/10 flex items-center justify-between relative overflow-hidden`}>
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                  <p.icon className="w-20 h-20" />
                </div>
                <div className="relative z-10 flex items-center gap-4">
                  <div className={`p-4 rounded-2xl bg-[#111] shadow-sm ${p.color} border border-white/5`}>
                    <p.icon className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white tracking-tight">{p.name}</h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      {account ? (
                        <div className="flex items-center gap-1 px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg text-[10px] font-black uppercase tracking-widest">
                          <CheckCircle2 className="w-3 h-3" /> Active
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 px-2 py-0.5 bg-white/5 text-gray-400 border border-white/10 rounded-lg text-[10px] font-black uppercase tracking-widest">
                          <AlertCircle className="w-3 h-3" /> Offline
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                {account && (
                  <button 
                    onClick={() => handleDisconnect(p.id)}
                    className="relative z-10 p-2.5 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                    title="Disconnect"
                  >
                    <Unlink className="w-5 h-5" />
                  </button>
                )}
              </div>

              <div className="p-8 flex-1 flex flex-col">
                <AnimatePresence mode="wait">
                  {account ? (
                    <motion.div 
                      key="connected"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-8 flex-1"
                    >
                      {isL ? (
                        <div className="flex flex-col items-center justify-center py-12 space-y-4">
                          <div className="relative">
                            <RefreshCw className="w-10 h-10 text-purple-500 animate-spin" />
                            <Zap className="w-4 h-4 text-purple-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                          </div>
                          <p className="text-xs font-black uppercase tracking-widest text-gray-500">Streaming live metrics...</p>
                        </div>
                      ) : stats ? (
                        <>
                          <div className="flex items-center gap-4 p-4 bg-[#111] rounded-2xl border border-white/10">
                            <img src={stats.image} alt={stats.name} className="w-12 h-12 rounded-xl object-cover shadow-sm" />
                            <div className="overflow-hidden">
                              <p className="text-sm font-black text-white truncate">{stats.name}</p>
                              <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 truncate">Since {new Date(account.created_at).toLocaleDateString()}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-purple-500/5 rounded-2xl border border-purple-500/20 group/stat">
                              <div className="flex items-center gap-1.5 text-purple-400 text-[9px] font-black uppercase tracking-[0.15em] mb-2">
                                <Users className="w-3 h-3" /> Audience
                              </div>
                              <div className="text-xl font-black text-white tracking-tight">{stats.followers.toLocaleString()}</div>
                            </div>
                            <div className="p-4 bg-blue-500/5 rounded-2xl border border-blue-500/20 group/stat">
                              <div className="flex items-center gap-1.5 text-blue-400 text-[9px] font-black uppercase tracking-[0.15em] mb-2">
                                <Eye className="w-3 h-3" /> Views
                              </div>
                              <div className="text-xl font-black text-white tracking-tight">{stats.views.toLocaleString()}</div>
                            </div>
                            <div className="p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/20 group/stat">
                              <div className="flex items-center gap-1.5 text-emerald-400 text-[9px] font-black uppercase tracking-[0.15em] mb-2">
                                <FileText className="w-3 h-3" /> Content
                              </div>
                              <div className="text-xl font-black text-white tracking-tight">{stats.posts.toLocaleString()}</div>
                            </div>
                            <div className="p-4 bg-pink-500/5 rounded-2xl border border-pink-500/20 group/stat">
                              <div className="flex items-center gap-1.5 text-pink-400 text-[9px] font-black uppercase tracking-[0.15em] mb-2">
                                <BarChart3 className="w-3 h-3" /> Engagement
                              </div>
                              <div className="text-xl font-black text-white tracking-tight">2.4%</div>
                            </div>
                          </div>
                          
                          <button 
                            onClick={() => fetchAnalytics(p.id)}
                            className="w-full py-3 text-xs font-black uppercase tracking-widest text-purple-400 hover:bg-purple-500/10 rounded-xl transition-all flex items-center justify-center gap-2"
                          >
                            <RefreshCw className="w-3 h-3" />
                            Refresh Stats
                          </button>
                        </>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                          <AlertCircle className="w-10 h-10 text-gray-600 mb-4" />
                          <p className="text-sm font-bold text-gray-500 mb-4">Metrics Sync Failed</p>
                          <button 
                            onClick={() => fetchAnalytics(p.id)} 
                            className="px-6 py-2 bg-white/10 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-white/20 transition-all"
                          >
                            Retry Sync
                          </button>
                        </div>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="disconnected"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex-1 flex flex-col items-center justify-center py-8 text-center"
                    >
                      <div className="w-20 h-20 bg-[#111] rounded-[2rem] flex items-center justify-center mb-6 border-2 border-dashed border-white/10">
                        <Plus className="w-8 h-8 text-gray-600" />
                      </div>
                      <h4 className="text-xl font-black text-white mb-2 tracking-tight">Not Connected</h4>
                      <p className="text-sm font-medium text-gray-400 mb-8 leading-relaxed">
                        Authorize Boostly to access your {p.name} data for real-time insights and automated scheduling.
                      </p>
                      <button 
                        onClick={() => handleConnect(p.id)}
                        className="w-full py-4 bg-purple-600 text-white font-black text-sm uppercase tracking-widest rounded-2xl hover:bg-purple-500 transition-all shadow-lg shadow-purple-900/20 flex items-center justify-center gap-2 group"
                      >
                        <LinkIcon className="w-4 h-4 group-hover:rotate-45 transition-transform" />
                        Connect {p.name}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Benefits Section */}
      <div className="mt-20 bg-[#111] rounded-[3rem] p-12 text-white relative overflow-hidden shadow-2xl border border-white/10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/20 blur-[120px] rounded-full -mr-48 -mt-48" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-12">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="w-5 h-5 text-purple-400" />
              <span className="text-xs font-black uppercase tracking-widest text-purple-400">Security & Integration</span>
            </div>
            <h2 className="text-3xl font-black tracking-tight mb-6">Why integrate your channels?</h2>
            <p className="text-purple-100/70 font-medium text-lg leading-relaxed">
              Boostly uses official OAuth protocols to securely connect to your accounts. We never see your passwords and only request the permissions needed to grow your brand.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 flex-1">
            <div className="bg-white/5 backdrop-blur-md border border-white/10 p-8 rounded-[2rem] hover:bg-white/10 transition-colors">
              <div className="w-12 h-12 bg-purple-500/20 rounded-2xl flex items-center justify-center mb-6">
                <BarChart3 className="w-6 h-6 text-purple-400" />
              </div>
              <h4 className="text-xl font-black mb-2 tracking-tight">Live Intelligence</h4>
              <p className="text-sm text-purple-100/60 font-medium leading-relaxed">Get accurate, real-time data directly from platform APIs for precise tracking.</p>
            </div>
            <div className="bg-white/5 backdrop-blur-md border border-white/10 p-8 rounded-[2rem] hover:bg-white/10 transition-colors">
              <div className="w-12 h-12 bg-pink-500/20 rounded-2xl flex items-center justify-center mb-6">
                <Sparkles className="w-6 h-6 text-pink-400" />
              </div>
              <h4 className="text-xl font-black mb-2 tracking-tight">AI Optimization</h4>
              <p className="text-sm text-purple-100/60 font-medium leading-relaxed">Our AI analyzes real performance to craft content that actually converts.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
