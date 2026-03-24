import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  PenTool, 
  Calendar, 
  BarChart3, 
  Target, 
  Settings, 
  LogOut, 
  Lightbulb, 
  Link as LinkIcon, 
  Sparkles, 
  Share2,
  ChevronRight,
  Zap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { clsx } from 'clsx';
import { motion } from 'motion/react';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Marketing Plan', href: '/strategy', icon: Target },
  { name: 'AI Post Generator', href: '/post-generator', icon: Sparkles },
  { name: 'Connected Accounts', href: '/connected-accounts', icon: Share2 },
  { name: 'Content Generator', href: '/content-generator', icon: PenTool },
  { name: 'Content Calendar', href: '/calendar', icon: Calendar },
  { name: 'Competitor Analyzer', href: '/competitor', icon: Lightbulb },
  { name: 'Link Analyzer', href: '/link-analyzer', icon: LinkIcon },
  { name: 'Analytics', href: '/analytics', icon: BarChart3 },
];

export default function Sidebar() {
  const location = useLocation();
  const { logout, user } = useAuth();

  return (
    <div className="flex flex-col w-72 bg-[#0a0a0a] border-r border-white/5 shadow-[1px_0_0_0_rgba(0,0,0,0.5)] z-20">
      {/* Brand Logo */}
      <div className="flex items-center h-24 px-8">
        <Link to="/dashboard" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/20 group-hover:scale-110 transition-transform duration-300">
            <Target className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-black text-white tracking-tight">Boostly</span>
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-8">
        <div>
          <p className="px-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-4">Main Menu</p>
          <nav className="space-y-1">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={clsx(
                    'group relative flex items-center px-4 py-3.5 text-sm font-bold rounded-2xl transition-all duration-300',
                    isActive
                      ? 'bg-purple-500/10 text-purple-400'
                      : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  )}
                >
                  {isActive && (
                    <motion.div 
                      layoutId="sidebar-active"
                      className="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-full"
                    />
                  )}
                  <item.icon
                    className={clsx(
                      'flex-shrink-0 mr-3.5 h-5 w-5 transition-transform duration-300',
                      isActive ? 'text-purple-400 scale-110' : 'text-gray-500 group-hover:text-white group-hover:scale-110'
                    )}
                  />
                  <span className="flex-1 truncate">{item.name}</span>
                  {isActive && <ChevronRight className="w-4 h-4 text-purple-400" />}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Pro Upgrade Card */}
        <div className="px-4">
          <div className="bg-purple-900/40 border border-purple-500/20 rounded-3xl p-6 relative overflow-hidden group cursor-pointer">
            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:scale-125 transition-transform">
              <Zap className="w-12 h-12 text-purple-400" />
            </div>
            <div className="relative z-10">
              <p className="text-[10px] font-black uppercase tracking-widest text-purple-400 mb-2">Pro Plan</p>
              <h4 className="text-white font-black text-sm mb-4 leading-tight">Unlock AI Content Automation</h4>
              <button className="w-full py-2.5 bg-purple-500/20 text-purple-300 text-xs font-black uppercase tracking-widest rounded-xl hover:bg-purple-500/40 transition-colors border border-purple-500/30">
                Upgrade Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer / User Profile */}
      <div className="p-4 border-t border-white/5">
        <div className="flex items-center gap-3 px-4 py-4 mb-2">
          <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-purple-400 font-black">
            {user?.email?.[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-black text-white truncate">{user?.email?.split('@')[0]}</p>
            <p className="text-[10px] font-bold text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
        
        <Link
          to="/settings"
          className={clsx(
            'flex items-center px-4 py-3 text-sm font-bold rounded-2xl transition-all duration-300',
            location.pathname === '/settings' ? 'bg-purple-500/10 text-purple-400' : 'text-gray-400 hover:bg-white/5 hover:text-white'
          )}
        >
          <Settings className="w-5 h-5 mr-3.5" />
          Settings
        </Link>
        
        <button
          onClick={logout}
          className="flex items-center w-full px-4 py-3 text-sm font-bold text-gray-400 rounded-2xl hover:bg-red-500/10 hover:text-red-400 transition-all duration-300"
        >
          <LogOut className="flex-shrink-0 mr-3.5 h-5 w-5" />
          Logout
        </button>
      </div>
    </div>
  );
}
