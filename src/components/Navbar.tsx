import { useAuth } from '../context/AuthContext';
import { Bell, Search, Zap, HelpCircle, User } from 'lucide-react';

export default function Navbar() {
  const { user } = useAuth();

  return (
    <header className="bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/5 h-20 flex items-center justify-between px-8 sticky top-0 z-10">
      <div className="flex-1 max-w-md">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-purple-500 transition-colors" />
          <input 
            type="text" 
            placeholder="Search analytics, posts, or strategies..." 
            className="w-full pl-11 pr-4 py-2.5 bg-white/5 border-2 border-transparent rounded-2xl text-sm font-medium text-white placeholder-gray-500 focus:bg-[#111] focus:border-purple-500 focus:ring-0 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-purple-500/10 text-purple-400 rounded-xl text-xs font-black uppercase tracking-widest border border-purple-500/20">
          <Zap className="w-3.5 h-3.5 fill-current" />
          Free Tier
        </div>

        <div className="flex items-center gap-3">
          <button className="p-2.5 text-gray-500 hover:text-white hover:bg-white/5 rounded-xl transition-all relative">
            <Bell className="h-5 w-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-[#0a0a0a]"></span>
          </button>
          <button className="p-2.5 text-gray-500 hover:text-white hover:bg-white/5 rounded-xl transition-all">
            <HelpCircle className="h-5 w-5" />
          </button>
        </div>

        <div className="h-8 w-px bg-white/10 mx-2"></div>

        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end hidden sm:flex">
            <span className="text-sm font-black text-white tracking-tight">{user?.email?.split('@')[0]}</span>
            <span className="text-[10px] font-black text-purple-500 uppercase tracking-widest">Personal Account</span>
          </div>
          <div className="h-10 w-10 rounded-xl bg-purple-600 flex items-center justify-center text-white shadow-lg shadow-purple-500/20 group cursor-pointer overflow-hidden">
            <User className="h-5 w-5 group-hover:scale-110 transition-transform" />
          </div>
        </div>
      </div>
    </header>
  );
}
