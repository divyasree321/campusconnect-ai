import { motion } from 'motion/react';
import { 
  TrendingUp, 
  Users, 
  ArrowRight,
  MessageSquare
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { userProfile, products, notes, hackathons } = useStore();

  const firstName = user?.displayName?.split(' ')[0] || 'Explorer';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-7xl mx-auto space-y-6"
    >
      {/* Dashboard Grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* AI Quick Chat Hero */}
        <section 
          onClick={() => navigate('/ai-assistant')}
          className="col-span-12 lg:col-span-8 bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-3xl p-8 relative overflow-hidden group shadow-2xl min-h-[320px] flex flex-col justify-between cursor-pointer"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-cyan/10 rounded-full blur-[80px] group-hover:bg-brand-cyan/20 transition-all duration-700" />
          
          <div className="relative z-10">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-4xl font-bold text-white tracking-tight">Hello, {firstName}</h2>
                <p className="text-slate-400 mt-2 text-lg italic font-serif">
                  {userProfile?.bio ? `"${userProfile.bio}"` : 'Welcome back to your campus hub.'}
                </p>
              </div>
              <div className="bg-white/10 px-6 py-3 rounded-2xl border border-white/5 backdrop-blur-md text-center">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-1">Current GPA</p>
                <p className="text-2xl font-mono font-bold text-brand-cyan leading-none">{userProfile?.gpa || 'N/A'}</p>
              </div>
            </div>
          </div>

          <div className="relative z-10 bg-black/40 border border-white/5 rounded-2xl p-5 mt-8 flex items-center gap-4 group/input hover:border-brand-cyan/30 transition-colors">
            <div className="w-10 h-10 bg-brand-cyan rounded-xl flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(34,211,238,0.4)]">
              <MessageSquare className="w-5 h-5 text-black" />
            </div>
            <div className="flex-1">
              <p className="text-slate-200 font-medium font-serif italic text-sm">"Ask your AI assistant anything about your courses or campus life..."</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] text-brand-cyan/60 tracking-widest uppercase font-bold text-[8px]">Open AI Terminal</span>
                <span className="w-1 h-1 bg-brand-cyan rounded-full animate-pulse" />
              </div>
            </div>
          </div>
        </section>

        {/* Side Stats / Quick Actions */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
          <section className="bg-bg-sidebar/80 border border-brand-blue/20 rounded-3xl p-6 flex-1 relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-20 h-20 bg-brand-blue/10 rounded-full border border-brand-blue/10" />
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-6">Academic Pulse</h3>
            <div className="space-y-6">
              {userProfile?.credits ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="opacity-80 italic">Degree Progress</span>
                      <span className="font-mono text-brand-cyan">{Math.round((parseInt(userProfile.credits) / 120) * 100)}%</span>
                    </div>
                    <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(parseInt(userProfile.credits) / 120) * 100}%` }}
                        className="bg-brand-cyan h-full rounded-full shadow-[0_0_8px_rgba(34,211,238,0.8)]" 
                      />
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center gap-3 text-brand-purple mb-2">
                      <TrendingUp size={16} />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Performance</span>
                    </div>
                    <p className="text-xl font-bold text-white">{userProfile.gpa || 'N/A'}</p>
                    <p className="text-[10px] text-slate-500 mt-1">Weighted Academic Average</p>
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center">
                  <p className="text-xs text-slate-500 italic">No academic data available.</p>
                  <button 
                    onClick={() => navigate('/profile')}
                    className="mt-4 text-[10px] text-brand-cyan font-bold uppercase tracking-widest hover:underline"
                  >
                    Set up your profile
                  </button>
                </div>
              )}
            </div>
          </section>

          <div className="flex flex-col gap-4">
            <section 
              onClick={() => navigate('/marketplace')}
              className="bg-gradient-to-br from-brand-cyan to-brand-blue rounded-3xl p-6 flex items-center justify-between group cursor-pointer shadow-lg hover:shadow-brand-cyan/20 transition-all duration-300"
            >
              <div>
                <h4 className="font-bold text-xl text-white">Marketplace</h4>
                <p className="text-xs text-white/70 mt-1">{products.length} active listings</p>
              </div>
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md group-hover:bg-white/30 transition-colors">
                <ArrowRight className="w-6 h-6 text-white group-hover:translate-x-1 transition-transform" />
              </div>
            </section>

            <section 
              onClick={() => navigate('/hackathons')}
              className="bg-white/5 border border-white/10 rounded-3xl p-6 flex items-center justify-between group cursor-pointer hover:bg-white/[0.08] transition-all duration-300"
            >
              <div>
                <h4 className="font-bold text-lg text-white">Hackathons</h4>
                <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest">{hackathons.length} active opportunities</p>
              </div>
              <div className="w-10 h-10 bg-brand-cyan/10 rounded-xl flex items-center justify-center group-hover:bg-brand-cyan/20 transition-colors">
                <ArrowRight className="w-5 h-5 text-brand-cyan" />
              </div>
            </section>
          </div>
        </div>

        {/* Notes & Team Finder Row */}
        <section className="col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-4 ml-2">Team Finder</h3>
            <div className="bg-white/5 border border-white/10 border-dashed rounded-3xl p-12 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-slate-500 mb-4">
                <Users size={32} />
              </div>
              <p className="text-slate-400 font-medium">No team matches yet</p>
              <p className="text-[10px] text-slate-600 uppercase tracking-widest mt-2">Join a project or hackathon to see matches</p>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-6">Recent Notes</h3>
            <div className="space-y-5">
              {notes.slice(0, 3).map((note) => (
                <div 
                  key={note.id} 
                  onClick={() => navigate('/notes')}
                  className="flex items-center gap-4 group cursor-pointer hover:translate-x-1 transition-transform"
                >
                  <div className="w-9 h-9 rounded bg-brand-cyan/10 flex items-center justify-center text-[10px] font-bold font-mono text-brand-cyan">
                    PDF
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-medium text-slate-200 truncate group-hover:text-brand-cyan transition-colors">{note.title}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{note.category}</p>
                  </div>
                </div>
              ))}
              {notes.length === 0 && (
                <p className="text-xs text-slate-500 italic text-center py-4">No notes shared yet.</p>
              )}
              <button 
                onClick={() => navigate('/notes')}
                className="w-full mt-4 py-2.5 border border-white/10 rounded-xl text-xs font-bold hover:bg-white/5 transition-all uppercase tracking-widest text-slate-300"
              >
                Explore Notes
              </button>
            </div>
          </div>
        </section>
      </div>
    </motion.div>
  );
}
