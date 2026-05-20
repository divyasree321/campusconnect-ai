import { motion, AnimatePresence } from 'motion/react';
import { Search, Plus, MapPin, Calendar, Filter, Camera, ShieldCheck, HelpCircle, X } from 'lucide-react';
import React, { useState } from 'react';
import { useStore, LostItem } from '../contexts/StoreContext';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';

export default function LostAndFound() {
  const { lostItems, addLostItem } = useStore();
  const { showToast } = useToast();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [newNotice, setNewNotice] = useState<Partial<LostItem>>({
    status: 'Lost',
    category: 'Electronics',
    verified: false,
    reward: '-'
  });

  const filteredItems = lostItems.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeTab === 'All') return matchesSearch;
    if (activeTab === 'Found Items') return item.status === 'Found' && matchesSearch;
    if (activeTab === 'Lost Items') return item.status === 'Lost' && matchesSearch;
    if (activeTab === 'My Posts') return (item.authorId === user?.uid) && matchesSearch;
    return matchesSearch;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNotice.title || !newNotice.location) return;

    addLostItem({
      ...newNotice as LostItem,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      image: newNotice.image || 'https://images.unsplash.com/photo-1584433144859-1fc3ab84a9ec?auto=format&fit=crop&q=80&w=400',
      postedBy: user?.displayName || 'Campus User',
      verified: Math.random() > 0.5
    });

    setIsModalOpen(false);
    setNewNotice({ status: 'Lost', category: 'Electronics', verified: false, reward: '-' });
    showToast(`Successfully posted ${newNotice.status} notice for ${newNotice.title}!`, 'success');
  };

  const handleClaim = (item: LostItem) => {
    showToast(`Claim request sent for ${item.title}. The poster has been notified.`, 'info');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto space-y-8"
    >
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <HelpCircle className="text-yellow-400" />
            Lost & Found
          </h1>
          <p className="text-slate-400 mt-1">Misplaced something? Check if someone found it or post a notice.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-3 rounded-xl bg-yellow-500 text-black font-bold shadow-[0_0_20px_rgba(234,179,8,0.3)] hover:scale-105 transition-all flex items-center gap-2"
          >
            <Plus size={20} />
            Post Notice
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-4">View Mode</h3>
            <div className="space-y-1">
              {['All', 'Found Items', 'Lost Items', 'My Posts'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                    activeTab === tab 
                      ? 'bg-yellow-500/20 text-yellow-500 font-medium border border-yellow-500/30' 
                      : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-card p-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-4">Report Something</h3>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              To keep our community safe, all high-value items must be turned in to Campus Security.
            </p>
            <button 
              onClick={() => showToast('Camera access activated. (Demo Version)', 'info')}
              className="w-full py-3 rounded-xl border border-dashed border-white/20 hover:border-yellow-500/50 hover:bg-white/5 transition-all text-xs text-slate-400 flex flex-col items-center gap-2"
            >
              <Camera size={24} />
              Quick Capture Notice
            </button>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-6">
          <div className="flex gap-4">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5 group-focus-within:text-yellow-400" />
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search items (e.g. 'bottle', 'keys', 'airpods')..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-yellow-400/50 transition-all font-medium text-white"
              />
            </div>
            <button className="px-5 rounded-2xl glass hover:bg-white/5 border border-white/10 text-slate-400">
              <Filter size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="glass-card p-0 overflow-hidden group hover:border-yellow-500/30 transition-all"
                >
                  <div className="h-40 relative">
                    <img src={item.image} alt={item.title} className="w-full h-full object-cover grayscale-[0.5] group-hover:grayscale-0 transition-all duration-500" />
                    <div className={`absolute top-3 left-3 px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-widest shadow-lg ${
                      item.status === 'Lost' ? 'bg-red-500 text-white' : 'bg-green-500 text-black'
                    }`}>
                      {item.status}
                    </div>
                    {item.verified && (
                      <div className="absolute top-3 right-3 p-1.5 bg-blue-500 rounded-full text-white shadow-lg" title="Verified Posting">
                        <ShieldCheck size={14} />
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-white text-lg line-clamp-1">{item.title}</h3>
                    <p className="text-yellow-500 text-[10px] uppercase font-bold tracking-widest mb-3">{item.category}</p>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <MapPin size={14} className="text-yellow-400" />
                        <span className="truncate">{item.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Calendar size={14} className="text-yellow-400" />
                        <span>{item.date}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-white/5">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-slate-500 uppercase">Reward</span>
                        <span className={`text-xs font-bold ${item.reward !== '-' ? 'text-green-400' : 'text-slate-600'}`}>{item.reward}</span>
                      </div>
                      <button 
                        onClick={() => handleClaim(item)}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                        item.status === 'Lost' 
                          ? 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500 hover:text-white' 
                          : 'bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500 hover:text-black'
                      }`}>
                        {item.status === 'Lost' ? 'I Found This' : 'This is Mine'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {filteredItems.length === 0 && (
              <div className="col-span-full py-20 text-center">
                <HelpCircle size={48} className="mx-auto text-slate-700 mb-4" />
                <p className="text-slate-500 italic">No items found matching your criteria.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Overlay */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg glass-card p-8 border-yellow-500/30"
            >
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-slate-500 hover:text-white"
              >
                <X size={20} />
              </button>
              
              <h2 className="text-2xl font-bold text-white mb-6">Post New Notice</h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setNewNotice(prev => ({ ...prev, status: 'Lost' }))}
                    className={`flex-1 py-3 rounded-xl font-bold transition-all ${newNotice.status === 'Lost' ? 'bg-red-500 text-white' : 'bg-white/5 text-slate-400'}`}
                  >
                    I Lost Something
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewNotice(prev => ({ ...prev, status: 'Found' }))}
                    className={`flex-1 py-3 rounded-xl font-bold transition-all ${newNotice.status === 'Found' ? 'bg-green-500 text-black' : 'bg-white/5 text-slate-400'}`}
                  >
                    I Found Something
                  </button>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Item Name</label>
                  <input 
                    required
                    type="text" 
                    value={newNotice.title || ''}
                    onChange={e => setNewNotice(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g. Blue Backpack, Keys with Yoda keychain"
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-yellow-500/50 outline-none text-white transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Category</label>
                    <select 
                      value={newNotice.category}
                      onChange={e => setNewNotice(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-yellow-500/50 outline-none text-white"
                    >
                      <option>Electronics</option>
                      <option>Daily Essentials</option>
                      <option>Stationery</option>
                      <option>Clothing</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Reward (Optional)</label>
                    <input 
                      type="text" 
                      value={newNotice.reward}
                      onChange={e => setNewNotice(prev => ({ ...prev, reward: e.target.value }))}
                      placeholder="e.g. $10, Chocolate"
                      className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-yellow-500/50 outline-none text-white"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Location</label>
                  <input 
                    required
                    type="text" 
                    value={newNotice.location || ''}
                    onChange={e => setNewNotice(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="Where did you lose/find it?"
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-yellow-500/50 outline-none text-white"
                  />
                </div>

                <div className="p-8 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-3 text-slate-500 hover:border-yellow-500/30 transition-all cursor-pointer">
                  <Plus className="text-slate-700" size={32} />
                  <p className="text-sm font-medium">Upload Image (Required for verification)</p>
                </div>

                <button 
                  type="submit"
                  className="w-full py-4 rounded-xl bg-yellow-500 text-black font-black text-lg shadow-[0_0_30px_rgba(234,179,8,0.2)] hover:scale-[1.02] transition-all mt-4"
                >
                  Publish Notice
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <section className="glass-card bg-gradient-to-r from-yellow-500/10 to-transparent border-yellow-500/20">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="w-16 h-16 rounded-2xl bg-yellow-500 flex items-center justify-center text-black shrink-0">
            <ShieldCheck size={32} />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h3 className="text-xl font-bold text-white mb-2">Safe Handover Policy</h3>
            <p className="text-sm text-slate-400 leading-relaxed max-w-2xl">
              We recommend meeting in public campus locations or near security booths for high-value items. 
              Report any suspicious behavior to campus authorities immediately.
            </p>
          </div>
          <button className="px-6 py-3 rounded-xl border border-white/10 text-sm font-medium hover:bg-white/5 whitespace-nowrap text-white">
            Read Security Guide
          </button>
        </div>
      </section>
    </motion.div>
  );
}
