import { Link } from 'react-router-dom';
import { Target, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function Pricing() {
  const plans = [
    {
      name: 'Free',
      price: '$0',
      description: 'Perfect for trying out Boostly.',
      features: [
        '5 AI content generations per month',
        'Basic marketing strategy',
        '1 social media platform',
        'Community support'
      ],
      cta: 'Start Free',
      popular: false
    },
    {
      name: 'Pro',
      price: '$9',
      period: '/month',
      description: 'Everything you need to grow.',
      features: [
        'Unlimited AI content generation',
        'Full 30-day marketing roadmap',
        'Interactive content calendar',
        'All social media platforms',
        'Email support'
      ],
      cta: 'Start Pro Trial',
      popular: true
    },
    {
      name: 'Business',
      price: '$29',
      period: '/month',
      description: 'Advanced tools for serious growth.',
      features: [
        'Everything in Pro',
        'Advanced analytics dashboard',
        'Competitor analysis tools',
        'Custom brand voice training',
        'Priority 24/7 support'
      ],
      cta: 'Get Business',
      popular: false
    }
  ];

  return (
    <div className="min-h-screen bg-[#050505]">
      <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto bg-[#050505]">
        <Link to="/" className="flex items-center gap-2 text-purple-500">
          <Target className="w-8 h-8" />
          <span className="text-2xl font-bold text-white">Boostly</span>
        </Link>
        <div className="hidden md:flex gap-8 text-gray-400 font-medium">
          <Link to="/features" className="hover:text-purple-400 transition-colors">Features</Link>
          <Link to="/pricing" className="text-purple-400 font-semibold">Pricing</Link>
        </div>
        <div className="flex gap-4">
          <Link to="/auth" className="text-gray-400 font-medium hover:text-purple-400 px-4 py-2 transition-colors">Login</Link>
          <Link to="/auth" className="bg-purple-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-purple-700 transition-colors shadow-sm">Start Free Trial</Link>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 pt-20 pb-32">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-6">
            Simple, transparent pricing
          </h1>
          <p className="text-xl text-gray-400">
            No hidden fees. No surprise charges. Choose the plan that best fits your business needs.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`relative p-8 rounded-3xl bg-[#0a0a0a] border ${plan.popular ? 'border-purple-500 shadow-2xl shadow-purple-900/20' : 'border-gray-800 shadow-sm'} flex flex-col hover:border-purple-500/50 transition-all group`}
            >
              {plan.popular && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <span className="bg-purple-600 text-white px-4 py-1 rounded-full text-sm font-black tracking-widest uppercase shadow-lg shadow-purple-900/50">
                    Most Popular
                  </span>
                </div>
              )}
              
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                <p className="text-gray-400">{plan.description}</p>
              </div>
              
              <div className="mb-8 flex items-baseline text-white">
                <span className="text-5xl font-extrabold tracking-tight">{plan.price}</span>
                {plan.period && <span className="text-xl text-gray-500 ml-1 font-medium">{plan.period}</span>}
              </div>
              
              <ul className="space-y-4 mb-8 flex-1">
                {plan.features.map((feature, j) => (
                  <li key={j} className="flex items-start gap-3 text-gray-300">
                    <CheckCircle2 className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Link 
                to="/auth" 
                className={`w-full py-4 rounded-xl font-black text-center transition-all ${
                  plan.popular 
                    ? 'bg-purple-600 text-white hover:bg-purple-700 shadow-lg shadow-purple-900/20' 
                    : 'bg-[#111] text-purple-400 border border-gray-800 hover:border-purple-500/50 hover:bg-purple-500/10'
                }`}
              >
                {plan.cta}
              </Link>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
