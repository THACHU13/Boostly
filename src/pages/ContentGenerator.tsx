import { useState, FormEvent, useEffect } from 'react';
import { 
  PenTool, 
  Copy, 
  CheckCircle2, 
  Loader2, 
  Sparkles, 
  Share2, 
  Calendar, 
  Clock,
  ArrowRight,
  Target,
  Zap,
  MessageSquare,
  Instagram,
  Linkedin,
  Youtube,
  Twitter,
  Facebook
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateContent } from '../services/geminiService';
import { useNavigate } from 'react-router-dom';

export default function ContentGenerator() {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [isScheduling, setIsScheduling] = useState(false);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('10:00');
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  
  const [formData, setFormData] = useState({
    platform: 'Instagram',
    goal: 'Engagement & Community Building',
    tone: 'Professional & Authoritative',
    audience: ''
  });

  const [business, setBusiness] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/business')
      .then(res => res.json())
      .then(data => setBusiness(data.business))
      .catch(console.error);
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!business) {
      alert("Please complete business setup first");
      return;
    }
    setLoading(true);
    setResult(null);
    setCopied(false);

    try {
      const data = await generateContent(formData, business);
      setResult(data);
      
      // Save history
      await fetch('/api/content/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'post', platform: formData.platform, content: data }),
      });
    } catch (error: any) {
      console.error(error);
      alert(error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleSchedule = async () => {
    if (!result || !scheduledDate || !scheduledTime) return;
    
    setIsScheduling(true);
    const scheduledAt = new Date(`${scheduledDate}T${scheduledTime}:00`).toISOString();
    
    try {
      const res = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: formData.platform.toLowerCase(),
          content: JSON.stringify(result),
          scheduledAt,
          status: 'scheduled'
        }),
      });

      if (res.ok) {
        setShowScheduleModal(false);
        navigate('/calendar');
      } else {
        throw new Error('Failed to schedule post');
      }
    } catch (error) {
      console.error(error);
      alert('Failed to schedule post');
    } finally {
      setIsScheduling(false);
    }
  };

  const copyToClipboard = () => {
    if (!result) return;
    const text = `${result.caption}\n\n${result.hashtags?.join(' ')}\n\nCall to Action: ${result.callToAction}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'instagram': return <Instagram className="w-5 h-5" />;
      case 'linkedin': return <Linkedin className="w-5 h-5" />;
      case 'youtube': return <Youtube className="w-5 h-5" />;
      case 'twitter': return <Twitter className="w-5 h-5" />;
      case 'facebook': return <Facebook className="w-5 h-5" />;
      default: return <Share2 className="w-5 h-5" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-20 font-sans">
      {/* Header */}
      <div className="mb-12">
        <h1 className="text-4xl font-black text-white tracking-tight leading-none mb-3 flex items-center gap-3">
          <Sparkles className="w-10 h-10 text-purple-500" /> AI Post Generator
        </h1>
        <p className="text-gray-400 font-medium text-lg">
          Create high-converting social media posts tailored to your business in seconds.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Form Section */}
        <div className="lg:col-span-5">
          <div className="bg-[#0a0a0a] p-8 rounded-[2.5rem] shadow-sm border border-gray-800 sticky top-8">
            <h2 className="text-xl font-black text-white mb-6 tracking-tight flex items-center gap-2">
              <Zap className="w-5 h-5 text-purple-500" /> Configuration
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">Target Platform</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Instagram', 'LinkedIn', 'Facebook', 'Twitter', 'YouTube'].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setFormData({...formData, platform: p})}
                      className={`px-3 py-3 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center gap-2 ${
                        formData.platform === p 
                          ? 'bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-900/20' 
                          : 'bg-[#111] border-gray-800 text-gray-400 hover:border-purple-500/50 hover:text-purple-400'
                      }`}
                    >
                      {getPlatformIcon(p)}
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">Marketing Goal</label>
                <select
                  value={formData.goal}
                  onChange={(e) => setFormData({...formData, goal: e.target.value})}
                  className="w-full px-4 py-3.5 bg-[#111] border border-gray-800 rounded-2xl text-white focus:ring-2 focus:ring-purple-500 outline-none transition-all font-bold text-sm"
                >
                  <option>Engagement & Community Building</option>
                  <option>Brand Awareness</option>
                  <option>Lead Generation</option>
                  <option>Sales & Promotion</option>
                  <option>Educational / Value</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">Tone of Voice</label>
                <select
                  value={formData.tone}
                  onChange={(e) => setFormData({...formData, tone: e.target.value})}
                  className="w-full px-4 py-3.5 bg-[#111] border border-gray-800 rounded-2xl text-white focus:ring-2 focus:ring-purple-500 outline-none transition-all font-bold text-sm"
                >
                  <option>Professional & Authoritative</option>
                  <option>Friendly & Conversational</option>
                  <option>Humorous & Witty</option>
                  <option>Inspirational & Motivating</option>
                  <option>Urgent & Persuasive</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">Target Audience (Optional)</label>
                <input
                  type="text"
                  value={formData.audience}
                  onChange={(e) => setFormData({...formData, audience: e.target.value})}
                  placeholder="e.g. Local coffee lovers, B2B founders"
                  className="w-full px-4 py-3.5 bg-[#111] border border-gray-800 rounded-2xl text-white focus:ring-2 focus:ring-purple-500 outline-none transition-all font-bold text-sm placeholder-gray-600"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-purple-700 transition-all disabled:opacity-70 flex items-center justify-center gap-2 shadow-xl shadow-purple-900/20"
              >
                {loading ? (
                  <><Loader2 className="w-6 h-6 animate-spin" /> Generating...</>
                ) : (
                  <><Sparkles className="w-6 h-6" /> Generate Magic</>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Result Section */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div 
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-[#0a0a0a] rounded-[2.5rem] shadow-xl border border-gray-800 overflow-hidden flex flex-col h-full"
              >
                <div className="bg-[#111] px-8 py-6 border-b border-gray-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-600/20 text-purple-400 rounded-xl flex items-center justify-center border border-purple-500/20">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <h3 className="font-black text-white tracking-tight">Generated Content</h3>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={copyToClipboard}
                      className="px-4 py-2.5 bg-[#111] border border-gray-800 rounded-xl text-sm font-bold text-gray-300 hover:bg-gray-800 transition-all flex items-center gap-2"
                    >
                      {copied ? <><CheckCircle2 className="w-4 h-4 text-green-500" /> Copied</> : <><Copy className="w-4 h-4" /> Copy</>}
                    </button>
                    <button 
                      onClick={() => setShowScheduleModal(true)}
                      className="px-4 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-bold hover:bg-purple-700 transition-all flex items-center gap-2 shadow-lg shadow-purple-900/20"
                    >
                      <Calendar className="w-4 h-4" /> Schedule
                    </button>
                  </div>
                </div>
                
                <div className="p-8 flex-1 space-y-8">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-purple-400 mb-3 block">Caption</span>
                    <p className="text-gray-300 whitespace-pre-wrap leading-relaxed text-xl font-medium">{result.caption}</p>
                  </div>
                  
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-purple-400 mb-3 block">Hashtags</span>
                    <div className="flex flex-wrap gap-2">
                      {result.hashtags?.map((tag: string, i: number) => (
                        <span key={i} className="text-purple-300 bg-purple-500/10 px-3 py-1.5 rounded-xl text-sm font-bold border border-purple-500/20">
                          {tag.startsWith('#') ? tag : `#${tag}`}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8 border-t border-gray-800">
                    <div className="bg-orange-500/10 p-6 rounded-3xl border border-orange-500/20">
                      <div className="flex items-center gap-2 mb-3">
                        <Target className="w-4 h-4 text-orange-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-orange-400">Visual Strategy</span>
                      </div>
                      <p className="text-sm text-orange-200 font-medium leading-relaxed">{result.contentIdea}</p>
                    </div>
                    <div className="bg-blue-500/10 p-6 rounded-3xl border border-blue-500/20">
                      <div className="flex items-center gap-2 mb-3">
                        <Zap className="w-4 h-4 text-blue-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">Call to Action</span>
                      </div>
                      <p className="text-sm text-blue-200 font-black leading-relaxed">{result.callToAction}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full min-h-[500px] bg-[#0a0a0a] rounded-[2.5rem] border-2 border-dashed border-gray-800 flex flex-col items-center justify-center text-center p-12"
              >
                <div className="w-20 h-20 bg-[#111] rounded-3xl border border-gray-800 flex items-center justify-center mb-6 text-gray-500">
                  <PenTool className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-black text-white mb-3 tracking-tight">Ready to create?</h3>
                <p className="text-gray-400 max-w-sm font-medium text-lg leading-relaxed">
                  Configure your post on the left and let Boostly's AI generate high-performing content for your business.
                </p>
                <div className="mt-8 flex items-center gap-2 text-purple-400 font-bold">
                  <Sparkles className="w-5 h-5" />
                  <span>AI is ready to help</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Schedule Modal */}
      <AnimatePresence>
        {showScheduleModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowScheduleModal(false)}
              className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-[#0a0a0a] border border-gray-800 rounded-[2.5rem] shadow-2xl w-full max-w-md p-8 overflow-hidden"
            >
              <div className="mb-8">
                <h3 className="text-2xl font-black text-white tracking-tight mb-2">Schedule Post</h3>
                <p className="text-gray-400 font-medium">Choose when you want this post to go live.</p>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-300 mb-2">Select Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full pl-12 pr-4 py-3.5 bg-[#111] border border-gray-800 rounded-2xl font-bold text-white focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-300 mb-2">Select Time</label>
                  <div className="relative">
                    <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                      type="time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      className="w-full pl-12 pr-4 py-3.5 bg-[#111] border border-gray-800 rounded-2xl font-bold text-white focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    onClick={() => setShowScheduleModal(false)}
                    className="flex-1 py-4 rounded-2xl font-black text-gray-400 hover:bg-gray-800 transition-all border border-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSchedule}
                    disabled={isScheduling || !scheduledDate || !scheduledTime}
                    className="flex-1 bg-purple-600 text-white py-4 rounded-2xl font-black hover:bg-purple-700 transition-all shadow-lg shadow-purple-900/20 disabled:opacity-50"
                  >
                    {isScheduling ? 'Scheduling...' : 'Confirm'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
