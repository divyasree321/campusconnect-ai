import { motion, AnimatePresence } from 'motion/react';
import { Calendar, MapPin, Clock, Ticket, Filter, Search, ChevronRight, Zap } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useStore } from '../contexts/StoreContext';
import { useToast } from '../contexts/ToastContext';

export default function Events() {
  const { events } = useStore();
  const { showToast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [bookedEvents, setBookedEvents] = useState<string[]>([]);
  
  // Countdown Timer State
  const [timeLeft, setTimeLeft] = useState({ days: 2, hours: 14, mins: 45, secs: 30 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.secs > 0) return { ...prev, secs: prev.secs - 1 };
        if (prev.mins > 0) return { ...prev, mins: prev.mins - 1, secs: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, mins: 59, secs: 59 };
        if (prev.days > 0) return { ...prev, days: prev.days - 1, hours: 23, mins: 59, secs: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = activeFilter === 'All' || event.category === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const handleBook = (eventId: string, title: string) => {
    if (bookedEvents.includes(eventId)) {
      showToast(`You are already registered for ${title}`, 'info');
      return;
    }
    setBookedEvents(prev => [...prev, eventId]);
    showToast(`Ticket confirmed for ${title}! Check 'My Tickets'.`, 'success');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto space-y-8"
    >
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Calendar className="text-blue-400" />
            Campus Events
          </h1>
          <p className="text-slate-400 mt-1">Discover workshops, festivals, and competitions across campus.</p>
        </div>
        <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10 shrink-0">
          <button className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeFilter === 'All' ? 'bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.5)]' : 'text-slate-400 hover:text-white'}`} onClick={() => setActiveFilter('All')}>
            Upcoming
          </button>
          <button className="px-6 py-2 rounded-xl text-slate-400 hover:text-white text-sm font-medium transition-all" onClick={() => showToast('My Tickets view coming soon!', 'info')}>
            My Tickets ({bookedEvents.length})
          </button>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 space-y-8">
          <section className="relative h-80 rounded-3xl overflow-hidden glass border-none group">
            <img 
              src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=1200" 
              alt="featured" 
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
            <div className="absolute bottom-0 left-0 p-10 w-full md:w-2/3">
              <div className="flex items-center gap-2 mb-4">
                <span className="px-3 py-1 rounded-full bg-blue-500 text-white text-[10px] font-bold uppercase tracking-widest">Featured</span>
                <span className="flex items-center gap-1 text-xs text-blue-200">
                  <Zap size={14} className="fill-current" />
                  Selling fast
                </span>
              </div>
              <h2 className="text-4xl font-black text-white mb-4">Summer Arts Festival 2024</h2>
              <div className="flex flex-wrap gap-6 text-slate-300 text-sm mb-6">
                <div className="flex items-center gap-2">
                  <Calendar size={16} /> <span>June 15 - 18</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={16} /> <span>Central Park Annex</span>
                </div>
              </div>
              <button 
                onClick={() => handleBook('featured-1', 'Summer Arts Festival')}
                className="px-8 py-3 rounded-xl bg-white text-black font-bold flex items-center gap-2 hover:bg-blue-400 hover:text-white transition-all transform hover:scale-105 active:scale-95"
              >
                {bookedEvents.includes('featured-1') ? 'Booked ✅' : 'Register Now'} <ChevronRight size={20} />
              </button>
            </div>
          </section>

          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search events by name, club or venue..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-blue-500/50 transition-all text-white"
              />
            </div>
            <button className="p-4 glass rounded-2xl text-slate-400 hover:text-white transition-all">
              <Filter size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <AnimatePresence mode="popLayout">
              {filteredEvents.map((event) => (
                <motion.div
                  key={event.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="glass-card p-0 overflow-hidden group hover:border-blue-500/30 transition-all"
                >
                  <div className="h-48 relative overflow-hidden">
                    <img 
                      src={event.image} 
                      alt={event.title} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-4 left-4 px-3 py-1 rounded-lg glass text-[10px] font-bold text-white uppercase tracking-widest">
                      {event.category}
                    </div>
                    <div className="absolute top-4 right-4 p-2 glass rounded-lg text-white">
                      <Ticket size={18} />
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-white mb-4 group-hover:text-blue-400 transition-colors line-clamp-1">{event.title}</h3>
                    <div className="space-y-3 text-sm text-slate-400 mb-6">
                      <div className="flex items-center gap-3">
                        <Clock size={16} className="text-blue-400" />
                        <span>{event.date} • {event.time}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <MapPin size={16} className="text-blue-400" />
                        <span>{event.location}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-6 border-t border-white/5">
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-2">
                          {[1, 2, 3].map(j => (
                            <div key={j} className="w-7 h-7 rounded-full bg-slate-700 border-2 border-[#151619] overflow-hidden">
                              <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${j * Number(event.id)}`} alt="user" />
                            </div>
                          ))}
                        </div>
                        <span className="text-[10px] text-slate-500 font-medium">+{event.attendees} interested</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{event.price}</span>
                        <button 
                          onClick={() => handleBook(event.id, event.title)}
                          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all border ${
                          bookedEvents.includes(event.id)
                            ? 'bg-green-500 text-black border-green-500'
                            : 'bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500 hover:text-white'
                        }`}>
                          {bookedEvents.includes(event.id) ? 'Booked' : 'Book Spot'}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <div className="w-full lg:w-80 space-y-8">
          <section className="glass-card">
            <h3 className="font-bold text-white mb-6">Quick Filters</h3>
            <div className="flex flex-wrap gap-2">
              {['Workshops', 'Music', 'Sports', 'Hackathons', 'Arts', 'Technology', 'Clubs'].map(filter => (
                <button 
                  key={filter} 
                  onClick={() => setActiveFilter(filter)}
                  className={`px-3 py-1.5 rounded-lg border text-[11px] transition-all bg-white/5 ${
                    activeFilter === filter ? 'border-blue-500 text-white bg-blue-500/10' : 'border-white/10 text-slate-400 hover:border-blue-500/50 hover:text-white'
                  }`}
                >
                  {filter}
                </button>
              ))}
              <button 
                onClick={() => setActiveFilter('All')}
                className="px-3 py-1.5 rounded-lg border border-white/10 text-[11px] text-slate-600 hover:text-white"
              >
                Clear
              </button>
            </div>
          </section>

          <section className="glass-card">
            <h3 className="font-bold text-white mb-6">Popular Venues</h3>
            <div className="space-y-4">
              {[
                { name: 'Student Union', count: 12 },
                { name: 'Main Auditorium', count: 8 },
                { name: 'Tech Hive', count: 5 },
                { name: 'Sports Complex', count: 15 },
              ].map((venue) => (
                <div key={venue.name} className="flex items-center justify-between group cursor-pointer p-2 rounded-lg hover:bg-white/5 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-all">
                      <MapPin size={16} />
                    </div>
                    <span className="text-sm text-slate-300 group-hover:text-white transition-colors">{venue.name}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-600 group-hover:text-blue-400">{venue.count}</span>
                </div>
              ))}
            </div>
          </section>

          <div className="p-6 rounded-3xl bg-blue-600 text-white relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl font-bold">Club Fair 2024</h3>
                <div className="px-2 py-0.5 rounded-full bg-blue-400/30 text-[10px] uppercase font-bold text-blue-100 backdrop-blur-md">Live Timer</div>
              </div>
              <p className="text-sm text-blue-100 mb-6 font-medium">Find your community and explore 100+ active student clubs.</p>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-2xl font-black">{timeLeft.days.toString().padStart(2, '0')}</p>
                  <p className="text-[10px] uppercase font-bold text-blue-200 tracking-tighter">Days</p>
                </div>
                <div className="text-2xl font-black">:</div>
                <div className="text-center">
                  <p className="text-2xl font-black">{timeLeft.hours.toString().padStart(2, '0')}</p>
                  <p className="text-[10px] uppercase font-bold text-blue-200 tracking-tighter">Hours</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-black">{timeLeft.mins.toString().padStart(2, '0')}</p>
                  <p className="text-[10px] uppercase font-bold text-blue-200 tracking-tighter">Mins</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-black text-blue-200/50">{timeLeft.secs.toString().padStart(2, '0')}</p>
                  <p className="text-[10px] uppercase font-bold text-blue-200 tracking-tighter">Secs</p>
                </div>
              </div>
            </div>
            <Calendar className="absolute -right-4 -bottom-4 w-32 h-32 text-white/10 rotate-12" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
