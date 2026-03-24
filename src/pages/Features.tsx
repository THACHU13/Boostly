import { Link } from 'react-router-dom';
import { Target, Zap, BarChart3, Calendar, Users, Megaphone, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export default function Features() {
  const features = [
    {
      icon: Zap,
      title: 'AI Content Generation',
      description: 'Generate engaging social media posts, captions, and hashtags in seconds. Our AI understands your brand voice and target audience.'
    },
    {
      icon: Target,
      title: 'Marketing Strategy',
      description: 'Get a customized 30-day marketing roadmap tailored to your business goals. Know exactly what to post and when.'
    },
    {
      icon: Calendar,
      title: 'Content Calendar',
      description: 'Visualize your entire month of content. Easily drag and drop posts, regenerate ideas, and keep your marketing on track.'
    },
    {
      icon: BarChart3,
      title: 'Analytics Dashboard',
      description: 'Track your growth with beautiful, easy-to-understand charts. See what is working and optimize your strategy.'
    },
    {
      icon: Users,
      title: 'Competitor Analysis',
      description: 'Analyze competitors and find gaps in their marketing strategy instantly. Stay one step ahead of the competition.'
    },
    {
      icon: Megaphone,
      title: 'Campaign Management',
      description: 'Plan and execute multi-channel promotional campaigns with AI-generated assets and timelines.'
    }
  ];

  return (
    <div className="min-h-screen bg-[#050505]">
      <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <Link to="/" className="flex items-center gap-2 text-purple-500">
          <Target className="w-8 h-8" />
          <span className="text-2xl font-bold text-white">Boostly</span>
        </Link>
        <div className="hidden md:flex gap-8 text-gray-400 font-medium">
          <Link to="/features" className="text-purple-400 font-semibold">Features</Link>
          <Link to="/pricing" className="hover:text-purple-400 transition-colors">Pricing</Link>
        </div>
        <div className="flex gap-4">
          <Link to="/auth" className="text-gray-400 font-medium hover:text-purple-400 px-4 py-2 transition-colors">Login</Link>
          <Link to="/auth" className="bg-purple-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-purple-700 transition-colors shadow-sm">Start Free Trial</Link>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 pt-20 pb-32">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-6">
            Everything you need to grow your business
          </h1>
          <p className="text-xl text-gray-400">
            Boostly combines the power of AI with proven marketing frameworks to deliver an all-in-one growth platform for small businesses.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-8 rounded-2xl bg-[#0a0a0a] border border-gray-800 shadow-sm hover:border-purple-500/50 transition-all group"
            >
              <div className="w-12 h-12 bg-purple-500/10 text-purple-400 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
              <p className="text-gray-400 leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-32 bg-purple-600/10 border border-purple-500/20 rounded-[3rem] p-12 text-center text-white relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:scale-150 transition-transform duration-1000">
            <Zap className="w-64 h-64 text-purple-400" />
          </div>
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-black mb-6 tracking-tight">Ready to supercharge your marketing?</h2>
            <p className="text-purple-200 text-lg mb-8 max-w-2xl mx-auto font-medium">
              Join thousands of small businesses that are growing faster with Boostly's AI marketing tools.
            </p>
            <Link to="/auth" className="inline-flex items-center gap-2 bg-purple-600 text-white px-8 py-4 rounded-xl font-black text-lg hover:bg-purple-700 transition-colors shadow-2xl shadow-purple-900/20">
              Get Started for Free <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
