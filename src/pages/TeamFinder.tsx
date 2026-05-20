import { motion, AnimatePresence } from 'motion/react';
import { Users, Search, UserPlus, Star, Clock, Zap, MessageSquare, Filter, X } from 'lucide-react';
import React, { useState } from 'react';
import { useStore, Team } from '../contexts/StoreContext';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';

export default function TeamFinder() {
  const { teams, addTeam } = useStore();
  const { showToast } = useToast();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [appliedTeams, setAppliedTeams] = useState<string[]>([]);
  
  // New Team State
  const [newTeam, setNewTeam] = useState<Partial<Team>>({
    type: 'Hackathon',
    compatibility: 100,
    skills: []
  });

  const filteredTeams = teams.filter(team => {
    const matchesSearch = team.project.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          team.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          team.skills.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesTab = activeTab === 'All' || team.type === activeTab;
    return matchesSearch && matchesTab;
  });

  const handleJoin = (teamId: string, projectName: string) => {
    if (appliedTeams.includes(teamId)) {
      showToast(`Already applied to ${projectName}`, 'info');
      return;
    }
    setAppliedTeams(prev => [...prev, teamId]);
    showToast(`Application sent for ${projectName}. Portfolio linked successfully!`, 'success');
  };

  const handlePostTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeam.project || !newTeam.role) return;

    addTeam({
      ...newTeam as Team,
      postedBy: user?.displayName || 'Campus User',
      deadline: 'Just posted',
    });

    setIsModalOpen(false);
    showToast('Team opening posted successfully!', 'success');
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-7xl mx-auto space-y-8"
    >
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Users className="text-brand-purple" />
            Team Finder
          </h1>
          <p className="text-slate-400 mt-1">Connect with students who match your skills and passion.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => showToast(`You have ${appliedTeams.length} pending applications`, 'info')}
            className="px-6 py-3 rounded-xl glass hover:bg-white/5 transition-all text-sm font-bold border-white/20 text-white"
          >
            My Applications ({appliedTeams.length})
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-3 rounded-xl bg-brand-purple text-white font-bold shadow-[0_0_20px_rgba(157,0,255,0.3)] hover:scale-105 transition-all text-sm"
          >
            Post an Opening
          </button>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-6">
          <div className="flex gap-4">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5 group-focus-within:text-brand-purple transition-colors" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by project name, role or skill..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-brand-purple/50 transition-all font-medium text-white"
              />
            </div>
            <button className="px-5 rounded-2xl glass hover:bg-white/5 border border-white/10 text-slate-400">
              <Filter size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredTeams.map((team) => (
                <motion.div
                  key={team.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="glass-card flex flex-col group relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-1 h-full bg-brand-purple opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-brand-purple mb-1 block">{team.type}</span>
                      <h3 className="text-xl font-bold text-white group-hover:text-brand-purple transition-colors">{team.project}</h3>
                    </div>
                    <div className="text-right text-white">
                      <div className="flex items-center gap-1 text-yellow-500 font-bold mb-1">
                        <Zap size={14} fill="currentColor" />
                        <span className="text-sm">{team.compatibility}% Match</span>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-slate-500">
                        <Clock size={12} />
                        <span>{team.deadline}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 mb-6">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 rounded-full bg-brand-purple/20 flex items-center justify-center text-brand-purple">
                        <Star size={16} />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 uppercase tracking-tighter">Looking for</p>
                        <p className="text-sm font-bold text-slate-200">{team.role}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {team.skills.map(skill => (
                        <span key={skill} className="text-[10px] px-2 py-1 rounded-lg bg-black/40 text-slate-300 border border-white/5">{skill}</span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-slate-700 overflow-hidden border border-white/10">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${team.postedBy}`} alt="user" />
                      </div>
                      <span className="text-xs text-slate-400 font-medium">{team.postedBy}</span>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => showToast(`Opening chat with ${team.postedBy}...`, 'info')}
                        className="p-2 glass rounded-lg text-slate-400 hover:text-white transition-colors"
                      >
                        <MessageSquare size={18} />
                      </button>
                      <button 
                        onClick={() => handleJoin(team.id, team.project)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                          appliedTeams.includes(team.id)
                          ? 'bg-green-500 text-black shadow-[0_0_15px_rgba(34,197,94,0.4)]'
                          : 'bg-brand-purple text-white hover:shadow-[0_0_15px_rgba(157,0,255,0.4)]'
                        }`}
                      >
                        <UserPlus size={16} />
                        {appliedTeams.includes(team.id) ? 'Applied' : 'Join'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <div className="w-full lg:w-80 space-y-6">
          <section className="glass-card">
            <h3 className="font-bold text-white mb-6">Matching Students</h3>
            <div className="space-y-4">
              {[
                { name: 'Alex Rivers', skills: 'React • UI/UX • Figma' },
                { name: 'John Wick', skills: 'Python • PyTorch • C++' },
                { name: 'Sarah Connor', skills: 'Three.js • WebGL • JS' },
              ].map((student, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group">
                  <div className="w-12 h-12 rounded-xl bg-slate-800 border border-white/10 overflow-hidden relative">
                    <img src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${student.name}`} alt="avatar" />
                    <div className="absolute inset-0 bg-brand-purple/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-200">{student.name}</h4>
                    <p className="text-[10px] text-slate-500 font-mono">{student.skills}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                      <span className="text-[10px] text-green-400">Available</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-6 py-2 rounded-lg border border-white/10 text-xs text-slate-400 hover:text-white transition-colors">
              Find more teammates
            </button>
          </section>

          <div className="glass-card bg-gradient-to-br from-brand-purple/20 to-brand-blue/20 border-brand-purple/30">
            <div className="w-12 h-12 rounded-2xl bg-brand-purple flex items-center justify-center text-white mb-4 shadow-[0_0_20px_rgba(157,0,255,0.4)]">
              <Zap size={24} />
            </div>
            <h3 className="font-bold text-lg text-white">Smart Match</h3>
            <p className="text-sm text-slate-300 mt-2 mb-6">
              Let our AI analyze your skills and find the perfect project for your next portfolio piece.
            </p>
            <button 
              onClick={() => showToast('AI analysis complete! Top matches highlighted.', 'success')}
              className="w-full py-2.5 rounded-xl bg-white text-black font-bold text-sm hover:scale-[1.02] transition-all"
            >
              Analyze my Skills
            </button>
          </div>
        </div>
      </div>

      {/* Post Opening Modal */}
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
              className="relative w-full max-w-lg glass-card p-8 border-brand-purple/30"
            >
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-slate-500 hover:text-white"
              >
                <X size={20} />
              </button>
              
              <h2 className="text-2xl font-bold text-white mb-6">Post Team Opening</h2>
              
              <form onSubmit={handlePostTeam} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Project Name</label>
                  <input 
                    required
                    type="text" 
                    value={newTeam.project || ''}
                    onChange={e => setNewTeam(prev => ({ ...prev, project: e.target.value }))}
                    placeholder="e.g. Smart Campus Map AR"
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-purple/50 outline-none text-white transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Looking for Role</label>
                    <input 
                      required
                      type="text" 
                      value={newTeam.role || ''}
                      onChange={e => setNewTeam(prev => ({ ...prev, role: e.target.value }))}
                      placeholder="e.g. Backend Dev"
                      className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-purple/50 outline-none text-white transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Project Type</label>
                    <select 
                      value={newTeam.type}
                      onChange={e => setNewTeam(prev => ({ ...prev, type: e.target.value }))}
                      className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-purple/50 outline-none text-white"
                    >
                      <option>Hackathon</option>
                      <option>Side Project</option>
                      <option>Academic</option>
                      <option>Startup</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Required Skills (Comma separated)</label>
                  <input 
                    type="text" 
                    onChange={e => setNewTeam(prev => ({ ...prev, skills: e.target.value.split(',').map(s => s.trim()) }))}
                    placeholder="e.g. React, Node.js, AWS"
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-purple/50 outline-none text-white"
                  />
                </div>

                <div className="p-6 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-2 text-slate-500 hover:border-brand-purple/30 transition-all">
                  <p className="text-sm font-medium">Add Project Thumbnail</p>
                  <p className="text-[10px] text-slate-600 italic">Optional but recommended</p>
                </div>

                <button 
                  type="submit"
                  className="w-full py-4 rounded-xl bg-brand-purple text-white font-black text-lg shadow-[0_0_30px_rgba(157,0,255,0.2)] hover:scale-[1.02] transition-all mt-4"
                >
                  Publish Opening
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
