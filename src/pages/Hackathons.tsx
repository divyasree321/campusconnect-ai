import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Search, ExternalLink, Bookmark, Clock, Users, Zap, TrendingUp, Cpu, Globe, Shield } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { useToast } from '../contexts/ToastContext';

const filterCategories = ['All', 'AI', 'Web Dev', 'Healthcare', 'Cybersecurity', 'Blockchain'];

export default function Hackathons() {
  const { hackathons } = useStore();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [bookmarks, setBookmarks] = useState<string[]>([]);

  const filteredHackathons = useMemo(() => {
    return hackathons.filter(hack => {
      const matchesSearch = hack.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           hack.organization.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || hack.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [hackathons, searchQuery, selectedCategory]);

  const trendingHackathons = useMemo(() => hackathons.filter(h => h.isTrending), [hackathons]);

  const toggleBookmark = (id: string) => {
    setBookmarks(prev => 
      prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id]
    );
    const isBookmarked = !bookmarks.includes(id);
    showToast(isBookmarked ? 'Hackathon bookmarked!' : 'Bookmark removed', 'info');
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'AI': return <Cpu size={14} />;
      case 'Web Dev': return <Globe size={14} />;
      case 'Cybersecurity': return <Shield size={14} />;
      default: return <Trophy size={14} />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto space-y-10"
    >
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-cyan/20 flex items-center justify-center text-brand-cyan shadow-[0_0_15px_rgba(34,211,238,0.2)]">
              <Trophy size={24} />
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">CampusWise Hackathons</h1>
          </div>
          <p className="text-slate-400 font-mono text-sm uppercase tracking-widest">Global Opportunities • Unstop Integrated</p>
        </div>

        <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
          {filterCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                selectedCategory === cat 
                  ? 'bg-brand-cyan text-black shadow-lg' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      {trendingHackathons.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-brand-cyan mb-2">
            <TrendingUp size={18} />
            <h2 className="text-sm font-black uppercase tracking-tighter">Trending Now</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trendingHackathons.map(hack => (
              <motion.div
                key={hack.id}
                whileHover={{ scale: 1.02 }}
                className="glass-card relative overflow-hidden group border-brand-cyan/30"
              >
                <div className="absolute top-0 right-0 p-3 z-10">
                  <button 
                    onClick={() => toggleBookmark(hack.id)}
                    className={`p-2 rounded-lg backdrop-blur-md transition-all ${
                      bookmarks.includes(hack.id) ? 'bg-brand-cyan text-black' : 'bg-black/40 text-white hover:bg-brand-cyan/20'
                    }`}
                  >
                    <Bookmark size={16} fill={bookmarks.includes(hack.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <div className="h-40 overflow-hidden relative">
                  <img src={hack.image} alt={hack.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-bg-deep to-transparent" />
                  <div className="absolute bottom-3 left-4">
                    <span className="px-2 py-1 rounded bg-brand-cyan/20 text-brand-cyan text-[10px] font-black border border-brand-cyan/30 backdrop-blur-sm">
                      {hack.category}
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-bold text-white mb-1 group-hover:text-brand-cyan transition-colors line-clamp-1">{hack.title}</h3>
                  <p className="text-xs text-slate-400 mb-4 font-medium">{hack.organization}</p>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="flex items-center gap-2 text-[10px] text-slate-500">
                      <Clock size={14} className="text-brand-cyan" />
                      <span>Ends: {hack.deadline}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500">
                      <Users size={14} className="text-brand-cyan" />
                      <span>Teams Allowed</span>
                    </div>
                  </div>

                  <a 
                    href={hack.registrationUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-brand-cyan/10 border border-brand-cyan/20 text-brand-cyan font-bold text-xs hover:bg-brand-cyan hover:text-black transition-all group/btn"
                  >
                    Register Now
                    <ExternalLink size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-6">
        <div className="relative group max-w-2xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5 group-focus-within:text-brand-cyan transition-colors" />
          <input
            type="text"
            placeholder="Search listings from Unstop, Devpost, Hallos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-brand-cyan/50 focus:bg-white/[0.08] transition-all text-white"
          />
        </div>

        {filteredHackathons.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10 text-slate-500">
            <Zap size={48} className="opacity-20 mb-4" />
            <p className="font-mono text-sm uppercase tracking-widest">No active scans matching criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredHackathons.map((hack) => (
                <motion.div
                  key={hack.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="glass-card flex flex-col p-6 hover:border-brand-cyan/50 transition-colors"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[10px] text-slate-300 font-bold">
                      {getCategoryIcon(hack.category)}
                      {hack.category}
                    </div>
                    <button 
                      onClick={() => toggleBookmark(hack.id)}
                      className={`p-1.5 rounded-lg transition-colors ${bookmarks.includes(hack.id) ? 'text-brand-cyan' : 'text-slate-600 hover:text-white'}`}
                    >
                      <Bookmark size={18} fill={bookmarks.includes(hack.id) ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <h3 className="font-bold text-white mb-1 line-clamp-2 min-h-[3rem]">{hack.title}</h3>
                  <p className="text-xs text-slate-500 mb-6">{hack.organization}</p>

                  <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between">
                    <div className="text-[10px] font-mono">
                      <span className="text-slate-600">DEADLINE:</span>
                      <span className="text-brand-cyan ml-2">{hack.deadline}</span>
                    </div>
                    <a 
                      href={hack.registrationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 glass rounded-lg text-slate-400 hover:text-brand-cyan transition-colors"
                    >
                      <ExternalLink size={18} />
                    </a>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>

      <section className="glass-card flex flex-col md:flex-row items-center justify-between gap-8 p-10 bg-gradient-to-r from-brand-cyan/10 to-brand-purple/10 border-brand-cyan/20">
        <div className="space-y-4 text-center md:text-left">
          <h2 className="text-2xl font-black text-white">Want to list your own hackathon?</h2>
          <p className="text-slate-400 max-w-md">Connect with top-tier talent from around the campus. Start your innovation journey today.</p>
        </div>
        <button className="px-8 py-4 rounded-xl bg-brand-cyan text-black font-black uppercase tracking-tighter hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(34,211,238,0.3)]">
          List Opportunity
        </button>
      </section>
    </motion.div>
  );
}
