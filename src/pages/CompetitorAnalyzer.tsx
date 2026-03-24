import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  TrendingUp, 
  Users, 
  BarChart3, 
  Target, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight,
  Instagram,
  Youtube,
  Linkedin,
  History,
  Sparkles,
  Zap,
  Shield,
  Lightbulb,
  ArrowUpRight,
  Loader2,
  ChevronRight,
  Info,
  Globe,
  Activity
} from 'lucide-react';

interface CompetitorResult {
  platform: string;
  profile_name: string;
  followers: number;
  posts: number;
  engagement_rate: string;
  posting_frequency: string;
  top_post: {
    likes: number;
    comments: number;
  };
  ai_insights: {
    strengths: string;
    weaknesses: string;
    content_strategy: string;
    growth_opportunities: string;
  };
  recommendations: string[];
}

export default function CompetitorAnalyzer() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CompetitorResult | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/competitor/history');
      const data = await res.json();
      setHistory(data.history || []);
    } catch (err) {
      console.error('Failed to fetch history', err);
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/ai/analyze-competitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ competitorUrl: url }),
      });

      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data);
        fetchHistory();
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'instagram': return <Instagram className="w-6 h-6 text-pink-600" />;
      case 'youtube': return <Youtube className="w-6 h-6 text-red-600" />;
      case 'linkedin': return <Linkedin className="w-6 h-6 text-blue-600" />;
      default: return <Target className="w-6 h-6 text-indigo-600" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto pb-20 font-sans">
      {/* Header */}
      <div className="mb-12">
        <h1 className="text-4xl font-black text-white tracking-tight leading-none mb-2">
          Competitor Intelligence
        </h1>
        <p className="text-gray-400 font-medium text-lg">
          Extract deep marketing insights and strategic advantages from any social media profile.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Input Section */}
        <div className="lg:col-span-8 space-y-10">
          <div className="bg-[#0a0a0a] rounded-[3rem] shadow-sm border border-gray-800 p-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-[#111] rounded-xl flex items-center justify-center border border-gray-800">
                <Search className="w-5 h-5 text-purple-500" />
              </div>
              <h2 className="text-2xl font-black text-white tracking-tight">Analysis Target</h2>
            </div>
            
            <form onSubmit={handleAnalyze} className="space-y-8">
              <div className="space-y-3">
                <label className="block text-xs font-black text-gray-500 uppercase tracking-[0.2em]">
                  Competitor Profile URL
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                    <Globe className="h-5 w-5 text-gray-500 group-focus-within:text-purple-500 transition-colors" />
                  </div>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://instagram.com/competitor_name"
                    className="block w-full pl-14 pr-6 py-5 bg-[#111] border border-gray-800 rounded-2xl text-white focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition-all font-bold text-lg placeholder:text-gray-600"
                    required
                  />
                </div>
                <p className="text-xs font-medium text-gray-500">Supported platforms: Instagram, YouTube, LinkedIn</p>
              </div>
              
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-600 text-white py-5 rounded-2xl font-black text-xl hover:bg-purple-700 transition-all disabled:opacity-50 flex items-center justify-center gap-3 shadow-2xl shadow-purple-900/20 group"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-7 h-7 animate-spin" />
                    Deep Scanning Profile...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-7 h-7 group-hover:rotate-12 transition-transform" />
                    Analyze Competitor
                  </>
                )}
              </button>
            </form>

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 p-6 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-4 text-red-400"
              >
                <AlertCircle className="w-6 h-6 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-black text-sm uppercase tracking-widest mb-1">Analysis Failed</h4>
                  <p className="text-sm font-bold opacity-80">{error}</p>
                </div>
              </motion.div>
            )}
          </div>

          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-12"
              >
                {/* Profile Overview Card */}
                <div className="bg-[#0a0a0a] rounded-[3rem] shadow-sm border border-gray-800 overflow-hidden">
                  <div className="bg-[#111] p-10 text-white relative overflow-hidden border-b border-gray-800">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 blur-[120px] rounded-full -mr-48 -mt-48" />
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                      <div className="flex items-center gap-6">
                        <div className="w-20 h-20 bg-[#0a0a0a] rounded-[2rem] flex items-center justify-center shadow-2xl border border-gray-800">
                          {getPlatformIcon(result.platform)}
                        </div>
                        <div>
                          <h2 className="text-3xl font-black tracking-tight mb-2">{result.profile_name}</h2>
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-purple-400 uppercase tracking-[0.3em]">{result.platform}</span>
                            <div className="w-1.5 h-1.5 bg-purple-400 rounded-full" />
                            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.3em]">Verified Analysis</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 px-6 py-3 rounded-2xl text-emerald-400 text-xs font-black uppercase tracking-widest">
                        <CheckCircle2 className="w-4 h-4" />
                        Scan Complete
                      </div>
                    </div>
                  </div>

                  <div className="p-10 grid grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                      { label: 'Followers', value: result.followers.toLocaleString(), icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                      { label: 'Engagement', value: result.engagement_rate, icon: TrendingUp, color: 'text-purple-400', bg: 'bg-purple-500/10' },
                      { label: 'Frequency', value: result.posting_frequency, icon: BarChart3, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                      { label: 'Total Posts', value: result.posts.toLocaleString(), icon: Target, color: 'text-orange-400', bg: 'bg-orange-500/10' },
                    ].map((stat, i) => (
                      <div key={i} className="p-6 bg-[#111] rounded-3xl border border-gray-800 group hover:bg-[#1a1a1a] hover:border-gray-700 transition-all duration-500">
                        <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                          <stat.icon className="w-5 h-5" />
                        </div>
                        <div className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-1">{stat.label}</div>
                        <div className="text-2xl font-black text-white tracking-tight">{stat.value}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI Insights Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {[
                    { title: 'Core Strengths', content: result.ai_insights.strengths, icon: Shield, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                    { title: 'Vulnerabilities', content: result.ai_insights.weaknesses, icon: AlertCircle, color: 'text-orange-400', bg: 'bg-orange-500/10' },
                    { title: 'Content Strategy', content: result.ai_insights.content_strategy, icon: Zap, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                    { title: 'Growth Gaps', content: result.ai_insights.growth_opportunities, icon: Lightbulb, color: 'text-purple-400', bg: 'bg-purple-500/10' },
                  ].map((insight, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="bg-[#0a0a0a] rounded-[3rem] shadow-sm border border-gray-800 p-10 group hover:border-gray-700 transition-all duration-500"
                    >
                      <div className={`w-14 h-14 ${insight.bg} ${insight.color} rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform border border-white/5`}>
                        <insight.icon className="w-7 h-7" />
                      </div>
                      <h3 className="text-2xl font-black text-white mb-4 tracking-tight">{insight.title}</h3>
                      <p className="text-gray-400 font-medium leading-relaxed text-lg">{insight.content}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Strategic Recommendations */}
                <div className="bg-purple-600/10 border border-purple-500/20 rounded-[4rem] shadow-2xl p-12 text-white relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:scale-150 transition-transform duration-1000">
                    <Sparkles className="w-64 h-64 text-purple-400" />
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-12">
                      <div className="w-16 h-16 bg-purple-500/20 border border-purple-500/30 rounded-2xl flex items-center justify-center shadow-xl">
                        <Sparkles className="w-8 h-8 text-purple-400" />
                      </div>
                      <h3 className="text-4xl font-black tracking-tight text-white">Strategic Roadmap</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {result.recommendations.map((rec, i) => (
                        <motion.div 
                          key={i} 
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          className="flex items-start gap-6 bg-[#0a0a0a] p-8 rounded-[2.5rem] border border-gray-800 hover:border-purple-500/50 transition-all group/item"
                        >
                          <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center flex-shrink-0 text-lg font-black text-purple-400 shadow-lg group-hover/item:scale-110 transition-transform">
                            {i + 1}
                          </div>
                          <p className="text-gray-300 font-bold text-lg leading-relaxed">{rec}</p>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full min-h-[600px] bg-[#0a0a0a] rounded-[4rem] border-4 border-dashed border-gray-800 flex flex-col items-center justify-center text-center p-20"
              >
                <div className="w-28 h-28 bg-[#111] border border-gray-800 rounded-[2.5rem] shadow-xl flex items-center justify-center mb-10 text-gray-600 group hover:scale-110 transition-transform duration-500">
                  <Target className="w-14 h-14" />
                </div>
                <h3 className="text-4xl font-black text-white mb-6 tracking-tight">Ready to analyze?</h3>
                <p className="text-gray-500 max-w-lg font-medium text-xl leading-relaxed">
                  Enter a competitor's social media URL above to unlock deep strategic insights, content gaps, and growth opportunities.
                </p>
                <div className="mt-12 flex items-center gap-8 opacity-20 text-gray-400">
                  <Instagram className="w-8 h-8" />
                  <Youtube className="w-8 h-8" />
                  <Linkedin className="w-8 h-8" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* History Sidebar */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-[#0a0a0a] rounded-[3rem] shadow-sm border border-gray-800 p-10">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-3">
                <History className="w-6 h-6 text-gray-500" /> Recent Scans
              </h3>
              <div className="w-8 h-8 bg-[#111] border border-gray-800 rounded-lg flex items-center justify-center text-xs font-black text-gray-400">
                {history.length}
              </div>
            </div>
            
            {history.length > 0 ? (
              <div className="space-y-4">
                {history.map((item, i) => {
                  const data = JSON.parse(item.analysis_result);
                  return (
                    <button
                      key={i}
                      onClick={() => setResult(data)}
                      className="w-full text-left p-6 rounded-[2rem] border border-gray-800 hover:border-purple-500/50 hover:bg-purple-500/5 transition-all group relative overflow-hidden"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-[#111] rounded-lg flex items-center justify-center shadow-sm border border-gray-800">
                            {getPlatformIcon(item.platform)}
                          </div>
                          <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">{item.platform}</span>
                        </div>
                        <span className="text-[10px] font-bold text-gray-500">
                          {new Date(item.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      <p className="text-lg font-black text-white truncate group-hover:text-purple-400 transition-colors mb-4">
                        {data.profile_name}
                      </p>
                      <div className="flex items-center gap-6">
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-0.5">Followers</span>
                          <span className="text-sm font-black text-gray-300">{item.followers?.toLocaleString()}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-0.5">Engagement</span>
                          <span className="text-sm font-black text-purple-400">{item.engagement_rate}</span>
                        </div>
                      </div>
                      <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ArrowUpRight className="w-5 h-5 text-purple-400" />
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-20 bg-[#111] rounded-[2rem] border-2 border-dashed border-gray-800">
                <p className="text-sm font-black text-gray-500 uppercase tracking-widest">No history yet</p>
              </div>
            )}
          </div>

          <div className="bg-[#111] border border-gray-800 rounded-[3rem] shadow-xl p-10 text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-48 h-48 bg-purple-600/10 blur-3xl rounded-full -mr-24 -mt-24 group-hover:scale-150 transition-all duration-1000" />
            <div className="relative z-10">
              <div className="w-12 h-12 bg-purple-500/20 border border-purple-500/30 rounded-2xl flex items-center justify-center mb-8">
                <Lightbulb className="w-6 h-6 text-purple-400" />
              </div>
              <h3 className="text-2xl font-black mb-4 tracking-tight text-white">Pro Strategy</h3>
              <p className="text-gray-400 text-lg font-medium leading-relaxed">
                Analyze at least 3 direct competitors to identify consistent content gaps in your industry.
              </p>
              <div className="mt-8 flex items-center gap-2 text-purple-400 font-black text-sm uppercase tracking-widest">
                Learn More <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
