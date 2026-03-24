import { useState, useEffect } from 'react';
import { 
  Target, 
  Loader2, 
  Calendar, 
  CheckCircle2, 
  Sparkles, 
  Zap, 
  TrendingUp, 
  ArrowRight,
  Shield,
  Flag,
  Trophy,
  Rocket
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateStrategy as generateStrategyAI } from '../services/geminiService';

export default function StrategyGenerator() {
  const [loading, setLoading] = useState(false);
  const [strategy, setStrategy] = useState<any>(null);
  const [business, setBusiness] = useState<any>(null);

  useEffect(() => {
    fetch('/api/business')
      .then(res => res.json())
      .then(data => setBusiness(data.business))
      .catch(console.error);
  }, []);

  const generateStrategy = async () => {
    if (!business) {
      alert("Please complete business setup first");
      return;
    }
    setLoading(true);
    try {
      const data = await generateStrategyAI(business);
      setStrategy(data);
      
      // Save history
      await fetch('/api/content/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'strategy', content: data }),
      });
    } catch (error: any) {
      console.error(error);
      alert(error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-20 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight leading-none mb-3 flex items-center gap-3">
            <Rocket className="w-10 h-10 text-purple-500" /> Growth Strategy
          </h1>
          <p className="text-gray-400 font-medium text-lg">
            Your personalized 30-day AI-powered marketing roadmap for maximum impact.
          </p>
        </div>
        {strategy && (
          <button
            onClick={generateStrategy}
            disabled={loading}
            className="bg-[#111] text-white px-6 py-3.5 rounded-2xl font-black text-sm border-2 border-white/10 hover:border-purple-500 transition-all disabled:opacity-70 flex items-center gap-2 shadow-sm"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5 text-purple-500" />}
            Regenerate Strategy
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!strategy && !loading && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#0a0a0a] rounded-[3rem] shadow-xl border border-white/10 p-16 text-center max-w-3xl mx-auto mt-12 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 blur-[100px] rounded-full -mr-32 -mt-32" />
            <div className="relative z-10">
              <div className="w-24 h-24 bg-purple-600 text-white rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-purple-900/40">
                <Target className="w-12 h-12" />
              </div>
              <h2 className="text-3xl font-black text-white mb-4 tracking-tight">Ready for your roadmap?</h2>
              <p className="text-gray-400 mb-10 text-xl font-medium leading-relaxed">
                Our AI will analyze your business profile, target audience, and goals to create a comprehensive 30-day marketing roadmap tailored for your success.
              </p>
              <button
                onClick={generateStrategy}
                className="bg-purple-600 text-white px-10 py-5 rounded-2xl font-black text-xl hover:bg-purple-500 transition-all shadow-xl shadow-purple-900/20 flex items-center gap-3 mx-auto"
              >
                <Sparkles className="w-6 h-6" />
                Generate My Strategy
              </button>
            </div>
          </motion.div>
        )}

        {loading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-32 text-center"
          >
            <div className="relative mb-8">
              <div className="w-24 h-24 border-4 border-purple-500/20 rounded-full" />
              <div className="w-24 h-24 border-4 border-purple-500 rounded-full border-t-transparent animate-spin absolute top-0" />
              <Target className="w-10 h-10 text-purple-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
            <h3 className="text-2xl font-black text-white mb-2 tracking-tight">Architecting Your Growth...</h3>
            <p className="text-lg font-medium text-gray-400 max-w-sm">
              Analyzing market trends, competitor gaps, and your unique business profile to build the perfect roadmap.
            </p>
          </motion.div>
        )}

        {strategy && !loading && (
          <div className="space-y-12">
            {/* Strategy Overview Card */}
            <div className="bg-[#111] border border-white/10 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/20 blur-[120px] rounded-full -mr-48 -mt-48" />
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div className="max-w-xl">
                  <div className="flex items-center gap-2 mb-4">
                    <Shield className="w-5 h-5 text-purple-400" />
                    <span className="text-xs font-black uppercase tracking-widest text-purple-400">30-Day Master Plan</span>
                  </div>
                  <h2 className="text-3xl font-black tracking-tight mb-4">Strategic Growth Roadmap</h2>
                  <p className="text-purple-100/80 font-medium text-lg leading-relaxed">
                    This strategy is optimized for your business goals. Follow the weekly themes and action items to see consistent growth in engagement and brand authority.
                  </p>
                </div>
                <div className="flex gap-4">
                  <div className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-3xl text-center min-w-[140px]">
                    <div className="text-3xl font-black mb-1">4</div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-purple-300">Weeks</div>
                  </div>
                  <div className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-3xl text-center min-w-[140px]">
                    <div className="text-3xl font-black mb-1">12+</div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-purple-300">Action Items</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Weekly Breakdown */}
            <div className="grid grid-cols-1 gap-10">
              {strategy.weeks?.map((week: any, i: number) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-[#0a0a0a] rounded-[2.5rem] shadow-sm border border-white/10 overflow-hidden group hover:shadow-xl hover:shadow-purple-900/10 transition-all duration-500"
                >
                  <div className="bg-white/5 px-8 py-6 border-b border-white/10 flex flex-col md:flex-row md:items-center gap-6">
                    <div className="bg-purple-600 text-white w-14 h-14 rounded-2xl flex items-center justify-center font-black text-2xl shadow-lg shadow-purple-900/20 group-hover:scale-110 transition-transform">
                      {week.weekNumber}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Flag className="w-4 h-4 text-purple-500" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-purple-500">Week {week.weekNumber} Focus</span>
                      </div>
                      <h3 className="text-2xl font-black text-white tracking-tight">{week.theme}</h3>
                    </div>
                  </div>
                  
                  <div className="p-8 grid lg:grid-cols-12 gap-10">
                    <div className="lg:col-span-8">
                      <h4 className="text-xs font-black uppercase tracking-[0.2em] text-gray-500 mb-6 flex items-center gap-2">
                        <Zap className="w-4 h-4 text-purple-500" /> Action Items
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {week.tasks?.map((task: string, j: number) => (
                          <div key={j} className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-transparent hover:border-purple-500/30 hover:bg-white/10 transition-all group/item">
                            <div className="w-6 h-6 rounded-lg bg-[#111] border border-white/10 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover/item:bg-purple-600 group-hover/item:border-purple-600 transition-all">
                              <CheckCircle2 className="w-4 h-4 text-gray-600 group-hover/item:text-white transition-all" />
                            </div>
                            <span className="text-gray-300 font-medium leading-relaxed">{task}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="lg:col-span-4">
                      <div className="bg-purple-500/5 rounded-[2rem] p-8 border border-purple-500/20 h-full flex flex-col justify-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                          <Trophy className="w-20 h-20 text-purple-500" />
                        </div>
                        <div className="relative z-10">
                          <h4 className="text-xs font-black uppercase tracking-[0.2em] text-purple-500 mb-4 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4" /> Expected Outcome
                          </h4>
                          <p className="text-purple-100 font-black text-xl leading-tight">{week.expectedOutcome}</p>
                          <div className="mt-6 flex items-center gap-2 text-purple-400 font-bold text-sm">
                            <span>View details</span>
                            <ArrowRight className="w-4 h-4" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
