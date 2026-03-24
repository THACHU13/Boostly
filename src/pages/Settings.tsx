import { useState, useEffect, FormEvent } from 'react';
import { Target, Save, Loader2 } from 'lucide-react';

export default function Settings() {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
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

  useEffect(() => {
    fetch('/api/business')
      .then(res => res.json())
      .then(data => {
        if (data.business) {
          setFormData({
            name: data.business.name || '',
            industry: data.business.industry || '',
            location: data.business.location || '',
            targetAudience: data.business.target_audience || '',
            goals: data.business.goals || '',
            brandTone: data.business.brand_tone || 'Professional',
            socialLinks: data.business.social_links ? JSON.parse(data.business.social_links) : {
              instagram: '',
              facebook: '',
              linkedin: '',
              twitter: ''
            }
          });
        }
        setFetching(false);
      })
      .catch(err => {
        console.error(err);
        setFetching(false);
      });
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg('');
    
    try {
      const res = await fetch('/api/business', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      
      if (res.ok) {
        setSuccessMsg('Profile updated successfully!');
        setTimeout(() => setSuccessMsg(''), 3000);
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to save business profile');
      }
    } catch (error) {
      console.error('Failed to save business profile', error);
      alert('An error occurred while saving.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="flex items-center justify-center h-full"><Loader2 className="w-8 h-8 animate-spin text-purple-500" /></div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 font-sans">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Target className="w-6 h-6 text-purple-500" /> Business Profile Settings
        </h1>
        <p className="text-gray-400 mt-1">Update your business details and connect your social media profiles.</p>
      </div>

      <div className="bg-[#0a0a0a] rounded-2xl shadow-sm border border-white/10 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Business Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full px-4 py-2 bg-[#111] border border-white/10 rounded-lg focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-600"
                placeholder="e.g. Boostly Digital"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Industry</label>
              <input
                type="text"
                required
                value={formData.industry}
                onChange={(e) => setFormData({...formData, industry: e.target.value})}
                className="w-full px-4 py-2 bg-[#111] border border-white/10 rounded-lg focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-600"
                placeholder="e.g. SaaS, Retail, Consulting"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Target Audience</label>
            <textarea
              required
              rows={3}
              value={formData.targetAudience}
              onChange={(e) => setFormData({...formData, targetAudience: e.target.value})}
              className="w-full px-4 py-2 bg-[#111] border border-white/10 rounded-lg focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-600"
              placeholder="Describe your ideal customers..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Marketing Goals</label>
              <input
                type="text"
                required
                value={formData.goals}
                onChange={(e) => setFormData({...formData, goals: e.target.value})}
                className="w-full px-4 py-2 bg-[#111] border border-white/10 rounded-lg focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-600"
                placeholder="e.g. Increase brand awareness, Get more leads"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Brand Tone</label>
              <select
                value={formData.brandTone}
                onChange={(e) => setFormData({...formData, brandTone: e.target.value})}
                className="w-full px-4 py-2 bg-[#111] border border-white/10 rounded-lg focus:ring-purple-500 focus:border-purple-500 text-white"
              >
                <option>Professional</option>
                <option>Friendly & Casual</option>
                <option>Humorous</option>
                <option>Inspirational</option>
                <option>Educational</option>
              </select>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10">
            <h3 className="text-lg font-medium text-white mb-4">Social Media Links</h3>
            <p className="text-sm text-gray-400 mb-4">Provide the full URLs to your social media profiles. These will be used for Live Social Media Audits.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.keys(formData.socialLinks).map((platform) => (
                <div key={platform}>
                  <label className="block text-sm font-medium text-gray-400 mb-1 capitalize">{platform}</label>
                  <input
                    type="url"
                    value={formData.socialLinks[platform as keyof typeof formData.socialLinks]}
                    onChange={(e) => setFormData({
                      ...formData,
                      socialLinks: { ...formData.socialLinks, [platform]: e.target.value }
                    })}
                    className="w-full px-4 py-2 bg-[#111] border border-white/10 rounded-lg focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-600"
                    placeholder={`https://${platform}.com/...`}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 flex items-center justify-end gap-4">
            {successMsg && <span className="text-green-400 font-medium">{successMsg}</span>}
            <button
              type="submit"
              disabled={loading}
              className="bg-purple-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-purple-500 transition-colors flex items-center gap-2 disabled:opacity-70 shadow-lg shadow-purple-900/20"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
