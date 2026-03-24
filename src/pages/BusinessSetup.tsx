import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Target, 
  ArrowRight, 
  Building2, 
  Users, 
  Trophy, 
  MessageSquare, 
  Globe, 
  Instagram, 
  Facebook, 
  Linkedin, 
  Twitter,
  Sparkles,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { motion } from 'motion/react';

export default function BusinessSetup() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    industry: '',
    location: '',
    targetAudience: '',
    goals: '',
    brandTone: 'Professional',
    socialLinks: {
      instagram: '',
      facebook: '',
      linkedin: '',
      twitter: ''
    }
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await fetch('/api/business', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      
      if (res.ok) {
        navigate('/dashboard');
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to save business profile');
      }
    } catch (error) {
      console.error('Failed to save business profile', error);
    } finally {
      setLoading(false);
    }
  };

  const socialIcons = {
    instagram: <Instagram className="w-5 h-5" />,
    facebook: <Facebook className="w-5 h-5" />,
    linkedin: <Linkedin className="w-5 h-5" />,
    twitter: <Twitter className="w-5 h-5" />
  };

  return (
    <div className="min-h-screen bg-[#050505] py-16 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-16">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-20 h-20 bg-purple-600 text-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-purple-900/20"
          >
            <Target className="w-10 h-10" />
          </motion.div>
          <motion.h2 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-4xl font-black text-white tracking-tight mb-4"
          >
            Configure Your Business DNA
          </motion.h2>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-gray-400 font-medium max-w-2xl mx-auto"
          >
            Our AI uses this information to architect a marketing strategy that resonates with your audience and hits your goals.
          </motion.p>
        </div>

        <motion.div 
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-[#0a0a0a] rounded-[2.5rem] shadow-2xl shadow-purple-900/10 border border-white/10 overflow-hidden"
        >
          <form onSubmit={handleSubmit} className="p-10 md:p-16 space-y-12">
            {/* Core Info Section */}
            <div className="space-y-8">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                  <Building2 className="w-4 h-4 text-purple-500" />
                </div>
                <h3 className="text-lg font-black text-white uppercase tracking-widest">Core Information</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-500 uppercase tracking-widest ml-1">Business Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-6 py-4 bg-[#111] border-2 border-transparent rounded-2xl focus:bg-[#1a1a1a] focus:border-purple-500 focus:ring-0 transition-all font-medium text-white"
                    placeholder="e.g. Boostly Digital"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-500 uppercase tracking-widest ml-1">Industry</label>
                  <input
                    type="text"
                    required
                    value={formData.industry}
                    onChange={(e) => setFormData({...formData, industry: e.target.value})}
                    className="w-full px-6 py-4 bg-[#111] border-2 border-transparent rounded-2xl focus:bg-[#1a1a1a] focus:border-purple-500 focus:ring-0 transition-all font-medium text-white"
                    placeholder="e.g. SaaS, Retail, Consulting"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-gray-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Users className="w-3 h-3" /> Target Audience
                </label>
                <textarea
                  required
                  rows={3}
                  value={formData.targetAudience}
                  onChange={(e) => setFormData({...formData, targetAudience: e.target.value})}
                  className="w-full px-6 py-4 bg-[#111] border-2 border-transparent rounded-2xl focus:bg-[#1a1a1a] focus:border-purple-500 focus:ring-0 transition-all font-medium text-white resize-none"
                  placeholder="Describe your ideal customers, their pain points, and what they value..."
                />
              </div>
            </div>

            {/* Strategy Section */}
            <div className="space-y-8 pt-8 border-t border-white/10">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                  <Trophy className="w-4 h-4 text-purple-500" />
                </div>
                <h3 className="text-lg font-black text-white uppercase tracking-widest">Marketing Strategy</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-500 uppercase tracking-widest ml-1">Primary Goals</label>
                  <input
                    type="text"
                    required
                    value={formData.goals}
                    onChange={(e) => setFormData({...formData, goals: e.target.value})}
                    className="w-full px-6 py-4 bg-[#111] border-2 border-transparent rounded-2xl focus:bg-[#1a1a1a] focus:border-purple-500 focus:ring-0 transition-all font-medium text-white"
                    placeholder="e.g. Increase brand awareness, Get more leads"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-gray-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <MessageSquare className="w-3 h-3" /> Brand Tone
                  </label>
                  <select
                    value={formData.brandTone}
                    onChange={(e) => setFormData({...formData, brandTone: e.target.value})}
                    className="w-full px-6 py-4 bg-[#111] border-2 border-transparent rounded-2xl focus:bg-[#1a1a1a] focus:border-purple-500 focus:ring-0 transition-all font-black text-white appearance-none cursor-pointer"
                  >
                    <option>Professional</option>
                    <option>Friendly & Casual</option>
                    <option>Humorous</option>
                    <option>Inspirational</option>
                    <option>Educational</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Social Links Section */}
            <div className="space-y-8 pt-8 border-t border-white/10">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                  <Globe className="w-4 h-4 text-purple-500" />
                </div>
                <h3 className="text-lg font-black text-white uppercase tracking-widest">Social Presence (Optional)</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Object.keys(formData.socialLinks).map((platform) => (
                  <div key={platform} className="relative group">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-purple-500 transition-colors">
                      {socialIcons[platform as keyof typeof socialIcons]}
                    </div>
                    <input
                      type="url"
                      value={formData.socialLinks[platform as keyof typeof formData.socialLinks]}
                      onChange={(e) => setFormData({
                        ...formData,
                        socialLinks: { ...formData.socialLinks, [platform]: e.target.value }
                      })}
                      className="w-full pl-14 pr-6 py-4 bg-[#111] border-2 border-transparent rounded-2xl focus:bg-[#1a1a1a] focus:border-purple-500 focus:ring-0 transition-all font-medium text-white"
                      placeholder={`${platform.charAt(0).toUpperCase() + platform.slice(1)} URL`}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Submit Section */}
            <div className="pt-12 flex flex-col md:flex-row items-center justify-between gap-8 border-t border-white/10">
              <div className="flex items-center gap-3 text-gray-400 font-medium">
                <CheckCircle2 className="w-5 h-5 text-purple-500" />
                <span>Your data is encrypted and secure.</span>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full md:w-auto bg-purple-600 text-white px-12 py-5 rounded-2xl font-black text-xl hover:bg-purple-500 transition-all shadow-xl shadow-purple-900/20 flex items-center justify-center gap-3 disabled:opacity-70 group"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    Architecting Profile...
                  </>
                ) : (
                  <>
                    Complete Setup
                    <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
        
        {/* Footer Note */}
        <div className="mt-12 text-center">
          <p className="text-gray-500 font-medium flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4" />
            Powered by Boostly AI Engine v2.0
          </p>
        </div>
      </div>
    </div>
  );
}
