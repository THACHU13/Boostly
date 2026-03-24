import { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Filter, 
  MoreVertical,
  Instagram,
  Linkedin,
  Youtube,
  Clock,
  CheckCircle2,
  AlertCircle,
  LayoutGrid,
  List as ListIcon
} from 'lucide-react';
import { 
  format, 
  addDays, 
  startOfWeek, 
  addWeeks, 
  subWeeks, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay,
  addMonths,
  subMonths,
  startOfToday
} from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';

export default function ContentCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'month' | 'week'>('month');
  const [scheduledPosts, setScheduledPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const res = await fetch('/api/schedule');
        const data = await res.json();
        setScheduledPosts(data.posts || []);
      } catch (error) {
        console.error('Failed to fetch schedule', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSchedule();
  }, []);

  const nextPeriod = () => {
    if (view === 'month') setCurrentDate(addMonths(currentDate, 1));
    else setCurrentDate(addWeeks(currentDate, 1));
  };

  const prevPeriod = () => {
    if (view === 'month') setCurrentDate(subMonths(currentDate, 1));
    else setCurrentDate(subWeeks(currentDate, 1));
  };

  const today = startOfToday();
  
  // Month View Logic
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = addDays(calendarStart, 41); // 6 weeks
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  // Week View Logic
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));

  const filteredPosts = scheduledPosts.filter(post => {
    if (filter === 'all') return true;
    return post.platform === filter;
  });

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'instagram': return <Instagram className="w-3.5 h-3.5 text-pink-600" />;
      case 'linkedin': return <Linkedin className="w-3.5 h-3.5 text-blue-700" />;
      case 'youtube': return <Youtube className="w-3.5 h-3.5 text-red-600" />;
      default: return <CalendarIcon className="w-3.5 h-3.5 text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-500 font-bold animate-pulse uppercase tracking-widest text-xs">Loading Calendar...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto h-full flex flex-col space-y-8 font-sans pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight leading-none mb-3 flex items-center gap-3">
            <CalendarIcon className="w-10 h-10 text-purple-500" /> Content Calendar
          </h1>
          <p className="text-gray-400 font-medium text-lg">
            Plan, schedule, and visualize your social media strategy.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-[#0a0a0a] rounded-2xl border border-white/10 p-1 shadow-sm">
            <button 
              onClick={() => setView('month')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${view === 'month' ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/20' : 'text-gray-400 hover:bg-white/5'}`}
            >
              <LayoutGrid className="w-4 h-4" /> Month
            </button>
            <button 
              onClick={() => setView('week')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${view === 'week' ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/20' : 'text-gray-400 hover:bg-white/5'}`}
            >
              <ListIcon className="w-4 h-4" /> Week
            </button>
          </div>
          <Link to="/content-generator" className="bg-purple-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-purple-500 transition-all flex items-center gap-2 shadow-xl shadow-purple-900/20">
            <Plus className="w-5 h-5" /> Schedule Post
          </Link>
        </div>
      </div>

      {/* Controls & Filters */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-[#0a0a0a] p-4 rounded-[2rem] border border-white/10 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <button onClick={prevPeriod} className="p-2 hover:bg-white/5 rounded-xl text-gray-400 transition-colors border border-white/10">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-black text-white min-w-[180px] text-center">
              {format(currentDate, view === 'month' ? 'MMMM yyyy' : 'MMM d, yyyy')}
            </h2>
            <button onClick={nextPeriod} className="p-2 hover:bg-white/5 rounded-xl text-gray-400 transition-colors border border-white/10">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          <button 
            onClick={() => setCurrentDate(new Date())}
            className="px-4 py-2 text-sm font-bold text-purple-500 hover:bg-purple-500/10 rounded-xl transition-colors"
          >
            Today
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-[#111] rounded-xl border border-white/10">
            <Filter className="w-4 h-4 text-gray-500" />
            <select 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="bg-transparent text-sm font-bold text-gray-300 outline-none"
            >
              <option value="all" className="bg-[#111]">All Platforms</option>
              <option value="instagram" className="bg-[#111]">Instagram</option>
              <option value="linkedin" className="bg-[#111]">LinkedIn</option>
              <option value="youtube" className="bg-[#111]">YouTube</option>
            </select>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-[#0a0a0a] rounded-[2.5rem] shadow-xl border border-white/10 overflow-hidden">
        {/* Days Header */}
        <div className="grid grid-cols-7 border-b border-white/10 bg-white/5">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
            <div key={i} className="py-4 text-center">
              <span className="text-xs font-black uppercase tracking-widest text-gray-500">{day}</span>
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7">
          {(view === 'month' ? calendarDays : weekDays).map((day, i) => {
            const isToday = isSameDay(day, today);
            const isCurrentMonth = isSameMonth(day, monthStart);
            const dayPosts = filteredPosts.filter(post => isSameDay(new Date(post.scheduled_at), day));

            return (
              <div 
                key={i} 
                className={`min-h-[160px] p-3 border-r border-b border-white/5 last:border-r-0 transition-all relative group
                  ${!isCurrentMonth && view === 'month' ? 'bg-white/5' : 'bg-[#0a0a0a]'}
                  ${isToday ? 'bg-purple-500/10' : ''}
                `}
              >
                <div className="flex justify-between items-start mb-3">
                  <span className={`text-sm font-black w-8 h-8 flex items-center justify-center rounded-full transition-all
                    ${isToday ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/20' : 
                      isCurrentMonth ? 'text-white' : 'text-gray-600'}
                  `}>
                    {format(day, 'd')}
                  </span>
                  <button className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-white/10 rounded-lg text-gray-500 transition-all">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2 overflow-y-auto max-h-[100px] scrollbar-hide">
                  {dayPosts.map((post, j) => {
                    const content = JSON.parse(post.content);
                    return (
                      <motion.div 
                        key={j}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`p-2 rounded-xl border shadow-sm cursor-pointer hover:shadow-md transition-all
                          ${post.status === 'posted' ? 'bg-green-500/10 border-green-500/20' : 
                            post.status === 'failed' ? 'bg-red-500/10 border-red-500/20' : 
                            'bg-[#111] border-white/10'}
                        `}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-1">
                            {getPlatformIcon(post.platform)}
                            <span className="text-[9px] font-black uppercase tracking-widest text-gray-500">
                              {format(new Date(post.scheduled_at), 'HH:mm')}
                            </span>
                          </div>
                          {post.status === 'posted' && <CheckCircle2 className="w-3 h-3 text-green-500" />}
                          {post.status === 'failed' && <AlertCircle className="w-3 h-3 text-red-500" />}
                        </div>
                        <p className="text-[10px] font-bold text-gray-300 line-clamp-1">
                          {content.caption || 'No caption'}
                        </p>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-6 py-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-purple-600"></div>
          <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Scheduled</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Published</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Failed</span>
        </div>
      </div>
    </div>
  );
}
