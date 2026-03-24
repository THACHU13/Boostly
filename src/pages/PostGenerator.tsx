import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Image as ImageIcon, 
  Send, 
  Copy, 
  Download, 
  Calendar, 
  Loader2, 
  CheckCircle2, 
  Instagram, 
  Linkedin, 
  Facebook, 
  Twitter,
  Palette,
  Type,
  Target,
  MessageSquare,
  Briefcase,
  Tag,
  Zap,
  ArrowRight,
  Clock,
  X
} from 'lucide-react';
import { generateFullPost } from '../services/geminiService';
import { useNavigate } from 'react-router-dom';

export default function PostGenerator() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('12:00');
  const [scheduling, setScheduling] = useState(false);
  
  const [formData, setFormData] = useState({
    businessName: '',
    industry: '',
    product: '',
    audience: '',
    platform: 'Instagram',
    postType: 'Promotion',
    tone: 'Professional',
    message: '',
    offer: '',
    colors: ''
  });

  const [business, setBusiness] = useState<any>(null);

  useEffect(() => {
    fetch('/api/business')
      .then(res => res.json())
      .then(data => {
        if (data.business) {
          setBusiness(data.business);
          setFormData(prev => ({
            ...prev,
            businessName: data.business.name || '',
            industry: data.business.industry || '',
            audience: data.business.target_audience || '',
            tone: data.business.brand_tone || 'Professional'
          }));
        }
      });
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    try {
      const data = await generateFullPost(formData);
      setResult(data);
      setSuccess(true);
    } catch (error) {
      console.error(error);
      alert('Failed to generate post. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSchedule = async () => {
    if (!scheduleDate || !scheduleTime) {
      alert('Please select date and time');
      return;
    }

    setScheduling(true);
    try {
      const scheduledAt = new Date(`${scheduleDate}T${scheduleTime}`).toISOString();
      const res = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: formData.platform.toLowerCase(),
          content: JSON.stringify({
            caption: result.caption,
            hashtags: result.hashtags,
            cta: result.call_to_action,
            image_url: result.image_url
          }),
          scheduled_at: scheduledAt
        })
      });

      if (res.ok) {
        setShowScheduleModal(false);
        navigate('/calendar');
      } else {
        throw new Error('Failed to schedule');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to schedule post');
    } finally {
      setScheduling(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // In a real app, use a toast
  };

  const downloadImage = () => {
    if (!result?.image_url) return;
    const link = document.createElement('a');
    link.href = result.image_url;
    link.download = `boostly-post-${Date.now()}.png`;
    link.click();
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'Instagram': return <Instagram className="w-5 h-5" />;
      case 'LinkedIn': return <Linkedin className="w-5 h-5" />;
      case 'Facebook': return <Facebook className="w-5 h-5" />;
      case 'Twitter': return <Twitter className="w-5 h-5" />;
      default: return <Send className="w-5 h-5" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto pb-20 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight leading-none mb-3 flex items-center gap-3">
            <Sparkles className="w-10 h-10 text-purple-500" /> AI Content Studio
          </h1>
          <p className="text-gray-400 font-medium text-lg">
            Generate high-converting social media posts with professional AI.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Input Panel */}
        <div className="lg:col-span-5 space-y-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-[#0a0a0a] rounded-[2.5rem] shadow-sm border border-white/10 p-8"
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center text-purple-500">
                <Zap className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-black text-white tracking-tight">Post Configuration</h2>
            </div>
            
            <form onSubmit={handleGenerate} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Business</label>
                  <div className="relative">
                    <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      required
                      className="w-full pl-11 pr-4 py-3.5 bg-[#111] border-2 border-transparent rounded-2xl focus:bg-[#1a1a1a] focus:border-purple-500 focus:ring-0 transition-all font-medium text-white text-sm placeholder-gray-600"
                      value={formData.businessName}
                      onChange={e => setFormData({ ...formData, businessName: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Industry</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-3.5 bg-[#111] border-2 border-transparent rounded-2xl focus:bg-[#1a1a1a] focus:border-purple-500 focus:ring-0 transition-all font-medium text-white text-sm placeholder-gray-600"
                    value={formData.industry}
                    onChange={e => setFormData({ ...formData, industry: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Product / Service</label>
                <input
                  type="text"
                  required
                  placeholder="What are you promoting?"
                  className="w-full px-4 py-3.5 bg-[#111] border-2 border-transparent rounded-2xl focus:bg-[#1a1a1a] focus:border-purple-500 focus:ring-0 transition-all font-medium text-white text-sm placeholder-gray-600"
                  value={formData.product}
                  onChange={e => setFormData({ ...formData, product: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Target Audience</label>
                <div className="relative">
                  <Target className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    required
                    className="w-full pl-11 pr-4 py-3.5 bg-[#111] border-2 border-transparent rounded-2xl focus:bg-[#1a1a1a] focus:border-purple-500 focus:ring-0 transition-all font-medium text-white text-sm placeholder-gray-600"
                    value={formData.audience}
                    onChange={e => setFormData({ ...formData, audience: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Platform</label>
                  <select
                    className="w-full px-4 py-3.5 bg-[#111] border-2 border-transparent rounded-2xl focus:bg-[#1a1a1a] focus:border-purple-500 focus:ring-0 transition-all font-medium text-white text-sm appearance-none"
                    value={formData.platform}
                    onChange={e => setFormData({ ...formData, platform: e.target.value })}
                  >
                    <option>Instagram</option>
                    <option>LinkedIn</option>
                    <option>Facebook</option>
                    <option>Twitter</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Post Type</label>
                  <select
                    className="w-full px-4 py-3.5 bg-[#111] border-2 border-transparent rounded-2xl focus:bg-[#1a1a1a] focus:border-purple-500 focus:ring-0 transition-all font-medium text-white text-sm appearance-none"
                    value={formData.postType}
                    onChange={e => setFormData({ ...formData, postType: e.target.value })}
                  >
                    <option>Promotion</option>
                    <option>Announcement</option>
                    <option>Educational</option>
                    <option>Offer</option>
                    <option>Event</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Tone</label>
                  <select
                    className="w-full px-4 py-3.5 bg-[#111] border-2 border-transparent rounded-2xl focus:bg-[#1a1a1a] focus:border-purple-500 focus:ring-0 transition-all font-medium text-white text-sm appearance-none"
                    value={formData.tone}
                    onChange={e => setFormData({ ...formData, tone: e.target.value })}
                  >
                    <option>Professional</option>
                    <option>Friendly</option>
                    <option>Luxury</option>
                    <option>Fun</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Brand Colors</label>
                  <div className="relative">
                    <Palette className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      placeholder="e.g. Blue & White"
                      className="w-full pl-11 pr-4 py-3.5 bg-[#111] border-2 border-transparent rounded-2xl focus:bg-[#1a1a1a] focus:border-purple-500 focus:ring-0 transition-all font-medium text-white text-sm placeholder-gray-600"
                      value={formData.colors}
                      onChange={e => setFormData({ ...formData, colors: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Key Message</label>
                <textarea
                  required
                  rows={3}
                  placeholder="What do you want to express in this post?"
                  className="w-full px-4 py-3.5 bg-[#111] border-2 border-transparent rounded-2xl focus:bg-[#1a1a1a] focus:border-purple-500 focus:ring-0 transition-all font-medium text-white text-sm resize-none placeholder-gray-600"
                  value={formData.message}
                  onChange={e => setFormData({ ...formData, message: e.target.value })}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-500 text-white font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-purple-900/20 uppercase tracking-widest text-xs"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Crafting Post...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Generate Masterpiece
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>

        {/* Preview Panel */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className="bg-[#0a0a0a] rounded-[2.5rem] shadow-sm border border-white/10 overflow-hidden">
                  <div className="p-6 border-b border-white/10 bg-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-purple-500/10 shadow-sm text-purple-500 rounded-xl">
                        {getPlatformIcon(formData.platform)}
                      </div>
                      <span className="font-black text-white tracking-tight">{formData.platform} Preview</span>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={downloadImage}
                        className="p-3 text-gray-400 hover:text-purple-400 hover:bg-white/5 hover:shadow-sm rounded-xl transition-all"
                        title="Download Image"
                      >
                        <Download className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => copyToClipboard(result.caption + '\n\n' + result.hashtags.join(' '))}
                        className="p-3 text-gray-400 hover:text-purple-400 hover:bg-white/5 hover:shadow-sm rounded-xl transition-all"
                        title="Copy Content"
                      >
                        <Copy className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      {/* Image Preview */}
                      <div className="space-y-6">
                        <div className="aspect-square rounded-3xl bg-[#111] border-2 border-dashed border-white/10 overflow-hidden relative group shadow-inner">
                          {result.image_url ? (
                            <img 
                              src={result.image_url} 
                              alt="Generated Post" 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-gray-600 gap-3">
                              <ImageIcon className="w-12 h-12" />
                              <p className="text-xs font-black uppercase tracking-widest">No Visual Generated</p>
                            </div>
                          )}
                        </div>
                        <button 
                          onClick={handleGenerate}
                          className="w-full py-3 px-4 bg-[#111] hover:bg-[#1a1a1a] text-white rounded-2xl border-2 border-transparent hover:border-white/10 text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                        >
                          <RefreshCw className="w-4 h-4" />
                          Regenerate Visual
                        </button>
                      </div>

                      {/* Text Preview */}
                      <div className="space-y-8">
                        <div>
                          <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                            <Type className="w-3.5 h-3.5" />
                            Copywriting
                          </h3>
                          <div className="bg-purple-500/5 rounded-2xl p-6 border border-purple-500/20 text-gray-300 whitespace-pre-wrap text-sm leading-relaxed font-medium">
                            {result.caption}
                          </div>
                        </div>

                        <div>
                          <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                            <Tag className="w-3.5 h-3.5" />
                            Keywords
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {result.hashtags.map((tag: string, i: number) => (
                              <span key={i} className="px-3 py-1.5 bg-[#111] border border-white/10 text-purple-400 rounded-xl text-[10px] font-black uppercase tracking-wider shadow-sm">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Action Trigger
                          </h3>
                          <div className="text-purple-400 font-black text-lg tracking-tight">
                            {result.call_to_action}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row gap-4">
                      <button 
                        onClick={() => setShowScheduleModal(true)}
                        className="flex-1 bg-[#111] hover:bg-[#1a1a1a] text-white font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-xs border border-white/10"
                      >
                        <Calendar className="w-5 h-5" />
                        Schedule for Later
                      </button>
                      <button className="flex-1 bg-purple-600 hover:bg-purple-500 text-white font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-xs shadow-lg shadow-purple-900/20">
                        <Send className="w-5 h-5" />
                        Publish Now
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full min-h-[600px] bg-[#0a0a0a] rounded-[3rem] shadow-sm border-2 border-dashed border-white/10 flex flex-col items-center justify-center p-12 text-center"
              >
                <div className="w-24 h-24 bg-purple-500/10 text-purple-500 rounded-[2rem] flex items-center justify-center mb-8 shadow-inner">
                  <Sparkles className="w-12 h-12" />
                </div>
                <h3 className="text-2xl font-black text-white mb-3 tracking-tight">Ready to create?</h3>
                <p className="text-gray-400 max-w-sm font-medium leading-relaxed">
                  Configure your post details on the left and let Boostly's AI engine craft a high-converting social media masterpiece for you.
                </p>
                <div className="mt-12 flex items-center gap-8 text-gray-600">
                  <Instagram className="w-8 h-8" />
                  <Linkedin className="w-8 h-8" />
                  <Facebook className="w-8 h-8" />
                  <Twitter className="w-8 h-8" />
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
              className="relative bg-[#0a0a0a] rounded-[2.5rem] shadow-2xl shadow-purple-900/20 w-full max-w-md p-8 overflow-hidden border border-white/10"
            >
              <div className="absolute top-0 right-0 p-6">
                <button 
                  onClick={() => setShowScheduleModal(false)}
                  className="p-2 text-gray-500 hover:text-white hover:bg-white/5 rounded-xl transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 bg-purple-500/10 rounded-2xl flex items-center justify-center text-purple-500">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white tracking-tight">Schedule Post</h3>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{formData.platform}</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Select Date</label>
                  <input 
                    type="date" 
                    className="w-full px-6 py-4 bg-[#111] border-2 border-transparent rounded-2xl focus:bg-[#1a1a1a] focus:border-purple-500 focus:ring-0 transition-all font-black text-white"
                    value={scheduleDate}
                    onChange={e => setScheduleDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">Select Time</label>
                  <input 
                    type="time" 
                    className="w-full px-6 py-4 bg-[#111] border-2 border-transparent rounded-2xl focus:bg-[#1a1a1a] focus:border-purple-500 focus:ring-0 transition-all font-black text-white"
                    value={scheduleTime}
                    onChange={e => setScheduleTime(e.target.value)}
                  />
                </div>

                <div className="pt-4">
                  <button 
                    onClick={handleSchedule}
                    disabled={scheduling}
                    className="w-full py-4 bg-purple-600 text-white font-black rounded-2xl hover:bg-purple-500 transition-all shadow-lg shadow-purple-900/20 uppercase tracking-widest text-xs flex items-center justify-center gap-2"
                  >
                    {scheduling ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Scheduling...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Confirm Schedule
                      </>
                    )}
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

function RefreshCw(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M3 21v-5h5" />
    </svg>
  )
}
