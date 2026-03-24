import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Target, 
  Zap, 
  TrendingUp, 
  ArrowRight, 
  PenTool, 
  Calendar, 
  Users, 
  Eye, 
  MessageSquare,
  Plus,
  MoreVertical,
  CheckCircle2,
  Clock,
  AlertCircle,
  Sparkles,
  ArrowUpRight,
  ChevronRight,
  Activity,
  Award,
  Lightbulb
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

export default function Dashboard() {
  const { user } = useAuth();
  const [business, setBusiness] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [scheduledPosts, setScheduledPosts] = useState<any[]>([]);
  const [socialSummary, setSocialSummary] = useState<any>(null);
  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bizRes, histRes, socialRes, scheduleRes, suggestionsRes] = await Promise.all([
          fetch('/api/business'),
          fetch('/api/content/history'),
          fetch('/api/social/summary'),
          fetch('/api/schedule'),
          fetch('/api/ai/dashboard-suggestions')
        ]);
        
        const bizData = await bizRes.json();
        const histData = await histRes.json();
        const socialData = await socialRes.json();
        const scheduleData = await scheduleRes.json();
        const suggestionsData = await suggestionsRes.json();
        
        setBusiness(bizData.business);
        setHistory(histData.history || []);
        setSocialSummary(socialData);
        setScheduledPosts(scheduleData.posts || []);
        setAiSuggestions(suggestionsData.suggestions || []);
      } catch (error) {
        console.error('Failed to fetch dashboard data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-500 font-bold animate-pulse uppercase tracking-widest text-xs">Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-20 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight leading-none mb-2">
            Welcome back, {user?.name.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-400 font-medium text-lg">
            Here's what's happening with <span className="text-purple-500 font-bold">{business?.name || 'your business'}</span> today.
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/calendar" className="bg-[#0a0a0a] text-gray-300 border border-white/10 px-6 py-3.5 rounded-2xl font-bold hover:bg-white/5 transition-all flex items-center gap-2 shadow-sm">
            <Calendar className="w-5 h-5" /> Calendar
          </Link>
          <Link to="/post-generator" className="bg-purple-600 text-white px-6 py-3.5 rounded-2xl font-bold hover:bg-purple-700 transition-all flex items-center gap-2 shadow-xl shadow-purple-500/20">
            <Plus className="w-5 h-5" /> Create Post
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { 
            label: 'Total Audience', 
            value: socialSummary?.totalFollowers?.toLocaleString() || '0', 
            icon: Users, 
            color: 'text-blue-400', 
            bg: 'bg-blue-500/20',
          },
          { 
            label: 'Total Reach', 
            value: socialSummary?.totalViews?.toLocaleString() || '0', 
            icon: Eye, 
            color: 'text-purple-400', 
            bg: 'bg-purple-500/20',
          },
          { 
            label: 'Total Posts', 
            value: socialSummary?.totalPosts?.toLocaleString() || '0', 
            icon: MessageSquare, 
            color: 'text-emerald-400', 
            bg: 'bg-emerald-500/20',
          },
          { 
            label: 'AI Credits', 
            value: 'Unlimited', 
            icon: Zap, 
            color: 'text-orange-400', 
            bg: 'bg-orange-500/20',
          },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-[#0a0a0a] p-6 rounded-[2.5rem] shadow-sm border border-white/5 hover:shadow-md transition-all group"
          >
            <div className="flex justify-between items-start mb-6">
              <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
            <p className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] mb-1">{stat.label}</p>
            <p className="text-3xl font-black text-white tracking-tight">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* AI Suggestions Engine */}
          <div className="bg-[#111] rounded-[3rem] shadow-xl shadow-purple-500/10 p-10 flex flex-col relative overflow-hidden border border-white/5">
            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            
            <div className="flex items-center gap-3 mb-8 relative z-10">
              <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                <Lightbulb className="w-6 h-6 text-yellow-400" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-white tracking-tight">AI Suggestions</h2>
                <p className="text-gray-400 font-medium text-sm">Personalized insights based on your connected accounts</p>
              </div>
            </div>

            <div className="space-y-4 relative z-10 flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {socialSummary?.count === 0 ? (
                <div className="text-center py-10">
                  <AlertCircle className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-white mb-2">Connect Your Accounts</h3>
                  <p className="text-gray-400 text-sm mb-6">We need to analyze your real social media data to provide accurate AI suggestions.</p>
                  <Link to="/connected-accounts" className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-bold transition-colors">
                    <Plus className="w-4 h-4" />
                    Connect Now
                  </Link>
                </div>
              ) : aiSuggestions.length === 0 ? (
                <div className="text-center py-10">
                  <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-400 text-sm">Generating personalized suggestions...</p>
                </div>
              ) : (
                aiSuggestions.map((suggestion, i) => {
                  const getSuggestionStyle = (type: string) => {
                    switch (type) {
                      case 'timing': return { icon: Clock, color: 'text-blue-400', bg: 'bg-blue-500/20' };
                      case 'content': return { icon: Zap, color: 'text-purple-400', bg: 'bg-purple-500/20' };
                      case 'hashtags': return { icon: Target, color: 'text-pink-400', bg: 'bg-pink-500/20' };
                      case 'competitor': return { icon: Eye, color: 'text-orange-400', bg: 'bg-orange-500/20' };
                      default: return { icon: Lightbulb, color: 'text-yellow-400', bg: 'bg-yellow-500/20' };
                    }
                  };
                  const style = getSuggestionStyle(suggestion.type);
                  const Icon = style.icon;

                  return (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/10 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${style.bg}`}>
                            <Icon className={`w-4 h-4 ${style.color}`} />
                          </div>
                          <h4 className="text-white font-bold">{suggestion.title}</h4>
                        </div>
                        <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${
                          suggestion.priority === 'High' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'
                        }`}>
                          {suggestion.priority}
                        </span>
                      </div>
                      <p className="text-gray-400 text-sm leading-relaxed">
                        {suggestion.description}
                      </p>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>

          {/* Upcoming Posts */}
          <div className="bg-[#0a0a0a] rounded-[3rem] shadow-sm border border-white/5 p-10">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-2xl font-black text-white tracking-tight">Queue</h2>
              <Link to="/calendar" className="text-xs font-black text-purple-500 hover:text-purple-400 flex items-center gap-1 uppercase tracking-widest">
                Full Calendar <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            
            {scheduledPosts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {scheduledPosts.slice(0, 4).map((post, i) => {
                  const content = JSON.parse(post.content);
                  return (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className="p-6 rounded-[2rem] border border-white/5 hover:border-purple-500/30 transition-all group bg-white/5 flex flex-col"
                    >
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#111] rounded-xl flex items-center justify-center shadow-sm border border-white/5">
                            {post.platform === 'instagram' && <TrendingUp className="w-5 h-5 text-pink-600" />}
                            {post.platform === 'linkedin' && <TrendingUp className="w-5 h-5 text-blue-700" />}
                            {post.platform === 'youtube' && <TrendingUp className="w-5 h-5 text-red-600" />}
                          </div>
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">{post.platform}</span>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          post.status === 'posted' ? 'bg-green-500/20 text-green-400' : 
                          post.status === 'failed' ? 'bg-red-500/20 text-red-400' : 
                          'bg-purple-500/20 text-purple-400'
                        }`}>
                          {post.status}
                        </div>
                      </div>
                      <p className="text-gray-200 font-bold text-sm line-clamp-2 mb-6 flex-1 leading-relaxed">
                        {content.caption || 'No caption'}
                      </p>
                      <div className="flex items-center justify-between pt-4 border-t border-white/5">
                        <div className="flex items-center gap-2 text-gray-500 text-[10px] font-black uppercase tracking-widest">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(post.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest">
                          {new Date(post.scheduled_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-20 bg-white/5 rounded-[2.5rem] border-2 border-dashed border-white/10">
                <div className="w-16 h-16 bg-[#111] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                  <Calendar className="w-8 h-8 text-gray-600" />
                </div>
                <p className="text-gray-500 font-black uppercase tracking-widest text-xs mb-4">Your queue is empty</p>
                <Link to="/post-generator" className="bg-purple-600 text-white px-6 py-3 rounded-xl font-black text-sm hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/20">
                  Create First Post
                </Link>
              </div>
            )}
          </div>

        </div>

        {/* Sidebar Area */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Quick Actions */}
          <div className="bg-[#0a0a0a] rounded-[3rem] shadow-sm border border-white/5 p-10">
            <h3 className="text-xl font-black text-white mb-8 tracking-tight">Quick Actions</h3>
            <div className="space-y-4">
              {[
                { name: 'Generate AI Post', path: '/post-generator', icon: PenTool, color: 'text-purple-500', bg: 'bg-purple-500/10' },
                { name: 'Analyze Competitor', path: '/competitor', icon: Target, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
                { name: 'Performance Audit', path: '/analytics', icon: Activity, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                { name: 'Account Settings', path: '/settings', icon: Plus, color: 'text-gray-400', bg: 'bg-white/5' },
              ].map((action, i) => (
                <Link 
                  key={i} 
                  to={action.path}
                  className="flex items-center justify-between p-5 rounded-[1.5rem] hover:bg-white/5 transition-all group border border-transparent hover:border-white/10"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 ${action.bg} ${action.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm`}>
                      <action.icon className="w-6 h-6" />
                    </div>
                    <span className="text-sm font-black text-gray-300">{action.name}</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-purple-500 group-hover:translate-x-1 transition-all" />
                </Link>
              ))}
            </div>
          </div>

          {/* AI Strategy Card */}
          <div className="bg-purple-600 rounded-[3rem] shadow-2xl shadow-purple-500/20 p-10 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                <Sparkles className="w-7 h-7" />
              </div>
              <h3 className="text-3xl font-black mb-4 tracking-tight leading-none">AI Marketing Strategy</h3>
              <p className="text-purple-100 mb-10 font-medium text-lg leading-relaxed">Our AI has analyzed your performance and found 3 new growth opportunities.</p>
              <Link to="/strategy" className="block w-full text-center bg-white text-purple-600 py-5 rounded-2xl font-black text-lg hover:bg-purple-50 transition-all shadow-xl">
                View Strategy
              </Link>
            </div>
            <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>
          </div>

          {/* Pro Tip Card */}
          <div className="bg-[#111] border border-white/5 rounded-[3rem] p-10 text-white relative overflow-hidden group">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <AlertCircle className="w-4 h-4 text-purple-400" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-purple-400">Marketing Insight</span>
            </div>
            <p className="text-2xl font-black mb-6 tracking-tight leading-tight">"Post consistently at 10 AM on Tuesdays for 20% more reach."</p>
            <p className="text-gray-400 text-sm font-medium leading-relaxed">Based on your audience activity data from last week.</p>
            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-purple-600/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-1000"></div>
          </div>

        </div>
      </div>
    </div>
  );
}
