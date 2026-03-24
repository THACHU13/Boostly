import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Loader2, Instagram, Youtube, Linkedin, TrendingUp, AlertCircle, CheckCircle2, Target, Lightbulb } from 'lucide-react';
import { analyzeLink } from '../services/geminiService';

interface AnalysisResult {
  platform: string;
  profile_name: string;
  followers: number;
  posts: number;
  engagement_estimate: string;
  ai_analysis: {
    strengths: string;
    weaknesses: string;
    growth_opportunities: string;
    marketing_recommendations: string[];
  };
}

export default function LinkAnalyzer() {
  const [link, setLink] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!link) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      let platform = "unknown";
      if (link.includes("instagram.com")) platform = "instagram";
      else if (link.includes("youtube.com") || link.includes("youtu.be")) platform = "youtube";
      else if (link.includes("linkedin.com")) platform = "linkedin";
      
      if (platform === "unknown") {
        throw new Error("Unsupported platform. Please provide an Instagram, YouTube, or LinkedIn link.");
      }

      const data = await analyzeLink(link, platform);
      setResult(data as any);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'instagram': return <Instagram className="w-8 h-8 text-pink-600" />;
      case 'youtube': return <Youtube className="w-8 h-8 text-red-600" />;
      case 'linkedin': return <Linkedin className="w-8 h-8 text-blue-600" />;
      default: return <Search className="w-8 h-8 text-gray-600" />;
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white tracking-tight">Social Link Analyzer</h1>
        <p className="mt-2 text-gray-400 font-medium">Paste an Instagram, YouTube, or LinkedIn link to get instant AI marketing insights.</p>
      </div>

      <div className="bg-[#0a0a0a] rounded-[2.5rem] shadow-sm border border-gray-800 p-8 mb-8">
        <form onSubmit={handleAnalyze} className="flex gap-4">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-500" />
            </div>
            <input
              type="url"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://instagram.com/brandname"
              className="block w-full pl-12 pr-4 py-4 border border-gray-800 rounded-2xl leading-5 bg-[#111] text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-bold transition-colors"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading || !link}
            className="inline-flex items-center px-8 py-4 border border-transparent text-base font-black rounded-2xl shadow-xl shadow-purple-900/20 text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#050505] focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              'Analyze Link'
            )}
          </button>
        </form>
        {error && (
          <div className="mt-6 p-4 bg-red-500/10 text-red-400 border border-red-500/20 rounded-2xl flex items-start font-medium">
            <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}
      </div>

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Overview Card */}
          <div className="bg-[#0a0a0a] rounded-[2.5rem] shadow-sm border border-gray-800 p-8">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-4 bg-[#111] rounded-2xl border border-gray-800">
                {getPlatformIcon(result.platform)}
              </div>
              <div>
                <h2 className="text-2xl font-black text-white capitalize tracking-tight">{result.platform} Analysis</h2>
                <p className="text-gray-400 font-medium">@{result.profile_name}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-purple-500/10 rounded-2xl p-6 border border-purple-500/20">
                <div className="text-purple-400 text-xs font-black uppercase tracking-widest mb-2">Followers/Subscribers</div>
                <div className="text-4xl font-black text-white tracking-tight">{formatNumber(result.followers)}</div>
              </div>
              <div className="bg-blue-500/10 rounded-2xl p-6 border border-blue-500/20">
                <div className="text-blue-400 text-xs font-black uppercase tracking-widest mb-2">Total Posts/Videos</div>
                <div className="text-4xl font-black text-white tracking-tight">{formatNumber(result.posts)}</div>
              </div>
              <div className="bg-emerald-500/10 rounded-2xl p-6 border border-emerald-500/20">
                <div className="text-emerald-400 text-xs font-black uppercase tracking-widest mb-2">Engagement Estimate</div>
                <div className="text-4xl font-black text-white capitalize tracking-tight">{result.engagement_estimate}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Strengths & Weaknesses */}
            <div className="bg-[#0a0a0a] rounded-[2.5rem] shadow-sm border border-gray-800 p-8">
              <h3 className="text-xl font-black text-white mb-8 flex items-center tracking-tight">
                <Target className="w-6 h-6 mr-3 text-purple-500" />
                Profile Evaluation
              </h3>
              
              <div className="space-y-8">
                <div>
                  <h4 className="text-xs font-black text-emerald-400 uppercase tracking-widest mb-3 flex items-center">
                    <CheckCircle2 className="w-4 h-4 mr-2" /> Strengths
                  </h4>
                  <p className="text-gray-300 leading-relaxed font-medium">{result.ai_analysis?.strengths || 'Analysis pending...'}</p>
                </div>
                
                <div className="pt-6 border-t border-gray-800">
                  <h4 className="text-xs font-black text-red-400 uppercase tracking-widest mb-3 flex items-center">
                    <AlertCircle className="w-4 h-4 mr-2" /> Areas for Improvement
                  </h4>
                  <p className="text-gray-300 leading-relaxed font-medium">{result.ai_analysis?.weaknesses || 'Analysis pending...'}</p>
                </div>
              </div>
            </div>

            {/* Growth & Recommendations */}
            <div className="bg-[#0a0a0a] rounded-[2.5rem] shadow-sm border border-gray-800 p-8">
              <h3 className="text-xl font-black text-white mb-8 flex items-center tracking-tight">
                <TrendingUp className="w-6 h-6 mr-3 text-purple-500" />
                Growth Strategy
              </h3>
              
              <div className="space-y-8">
                <div>
                  <h4 className="text-xs font-black text-blue-400 uppercase tracking-widest mb-3 flex items-center">
                    <Lightbulb className="w-4 h-4 mr-2" /> Opportunities
                  </h4>
                  <p className="text-gray-300 leading-relaxed font-medium">{result.ai_analysis.growth_opportunities}</p>
                </div>
                
                <div className="pt-6 border-t border-gray-800">
                  <h4 className="text-xs font-black text-purple-400 uppercase tracking-widest mb-4">
                    Actionable Recommendations
                  </h4>
                  <ul className="space-y-4">
                    {result.ai_analysis.marketing_recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start">
                        <span className="flex-shrink-0 w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/30 text-purple-400 flex items-center justify-center text-sm font-black mr-4">
                          {index + 1}
                        </span>
                        <span className="text-gray-300 font-medium leading-relaxed pt-1">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
