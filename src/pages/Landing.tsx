import { Link } from 'react-router-dom';
import { 
  Target, 
  Zap, 
  BarChart3, 
  Calendar, 
  ArrowRight, 
  Sparkles,
  Globe,
  ChevronRight,
  Activity,
  Award
} from 'lucide-react';
import { motion } from 'motion/react';

const NeuralNetwork = () => {
  return (
    <div className="relative w-64 h-64 mb-12 flex items-center justify-center">
      {/* Central Core */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.5, 0.8, 0.5],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute w-32 h-32 bg-purple-600 rounded-full blur-[40px]"
      />
      <div className="relative z-10 w-16 h-16 bg-[#0a0a0a] border border-purple-500/50 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(168,85,247,0.5)]">
        <Sparkles className="w-8 h-8 text-purple-400" />
      </div>

      {/* Orbiting Nodes */}
      {[...Array(6)].map((_, i) => {
        const angle = (i * Math.PI * 2) / 6;
        const radius = 45; // percentage
        const x = 50 + radius * Math.cos(angle);
        const y = 50 + radius * Math.sin(angle);
        
        return (
          <motion.div
            key={i}
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 20 + (i % 3) * 5,
              repeat: Infinity,
              ease: "linear",
              direction: i % 2 === 0 ? "normal" : "reverse"
            }}
            className="absolute inset-0 origin-center"
          >
            <div 
              className="absolute w-2.5 h-2.5 bg-purple-400 rounded-full shadow-[0_0_15px_rgba(168,85,247,0.8)]"
              style={{
                top: `calc(${y}% - 5px)`,
                left: `calc(${x}% - 5px)`,
              }}
            />
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              <line 
                x1="50%" 
                y1="50%" 
                x2={`${x}%`} 
                y2={`${y}%`} 
                stroke="rgba(168,85,247,0.3)" 
                strokeWidth="1.5" 
              />
            </svg>
          </motion.div>
        );
      })}
    </div>
  );
};

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-purple-500/30 selection:text-purple-200 overflow-hidden relative">
      
      {/* Premium Background - Dark Mode Glows */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/20 rounded-full blur-[120px] animate-pulse duration-10000"></div>
        <div className="absolute top-[20%] right-[-10%] w-[30%] h-[50%] bg-indigo-900/20 rounded-full blur-[150px]"></div>
        <div className="absolute bottom-[-20%] left-[20%] w-[50%] h-[50%] bg-fuchsia-900/10 rounded-full blur-[150px]"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.04] mix-blend-overlay"></div>
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Target className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-black tracking-tight text-white">Boostly</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-bold text-gray-400">
            <a href="#features" className="hover:text-purple-400 transition-colors">Features</a>
            <a href="#about" className="hover:text-purple-400 transition-colors">About</a>
            <Link to="/dashboard" className="hover:text-purple-400 transition-colors">Dashboard</Link>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/auth" className="hidden sm:block text-sm font-bold text-gray-400 hover:text-purple-400 transition-colors">Login</Link>
            <Link to="/auth" className="px-6 py-2.5 rounded-full bg-white text-black text-sm font-bold hover:bg-gray-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)]">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-32 z-10 flex flex-col items-center justify-center min-h-screen text-center px-6">
        
        {/* Abstract Animated Element (Neural Core) */}
        <NeuralNetwork />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-sm font-bold tracking-widest uppercase mb-8">
            <Award className="w-4 h-4" />
            <span>The New Standard in Social</span>
          </div>

          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-white mb-6 leading-none">
            Meet Boostly
          </h1>
          
          <p className="text-2xl md:text-3xl font-bold tracking-tight text-purple-400 mb-6">
            AI-powered marketing that grows your business effortlessly.
          </p>
          
          <p className="text-lg text-gray-400 font-medium max-w-2xl mx-auto mb-12 leading-relaxed">
            Automate your content, analyze your competitors, and scale your social presence with our intelligent marketing engine.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link to="/auth" className="group px-8 py-4 rounded-full bg-purple-600 hover:bg-purple-500 transition-all shadow-[0_0_30px_rgba(168,85,247,0.3)] flex items-center gap-3">
              <span className="text-base font-bold text-white tracking-wide">Start Growing Now</span>
              <ArrowRight className="w-5 h-5 text-white group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 relative z-10 bg-[#0a0a0a] border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-6">Intelligent Features</h2>
            <p className="text-xl text-gray-400 font-medium">Everything you need to dominate your market.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Zap, title: 'AI Post Generator', desc: 'Create high-converting content in seconds.', color: 'text-purple-400', bg: 'bg-purple-500/10' },
              { icon: BarChart3, title: 'Social Analytics', desc: 'Deep insights into your audience growth.', color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
              { icon: Globe, title: 'Competitor Analysis', desc: 'Spy on what works for your rivals.', color: 'text-fuchsia-400', bg: 'bg-fuchsia-500/10' },
              { icon: Calendar, title: 'Content Scheduler', desc: 'Plan and automate your entire month.', color: 'text-pink-400', bg: 'bg-pink-500/10' }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                whileHover={{ y: -5 }}
                className="group relative p-8 rounded-[2.5rem] bg-[#111] border border-white/5 hover:bg-[#151515] hover:border-purple-500/30 hover:shadow-[0_0_30px_rgba(168,85,247,0.1)] transition-all"
              >
                <div className="relative z-10">
                  <div className={`w-14 h-14 rounded-2xl ${feature.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-sm`}>
                    <feature.icon className={`w-7 h-7 ${feature.color}`} />
                  </div>
                  <h3 className="text-xl font-black text-white mb-3 tracking-tight">{feature.title}</h3>
                  <p className="text-gray-400 font-medium leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-[#050505] relative z-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-600 flex items-center justify-center shadow-sm">
              <Target className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-black tracking-tight text-white">Boostly</span>
          </div>
          <p className="text-gray-500 text-sm font-bold tracking-wide">© 2026 Boostly AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
