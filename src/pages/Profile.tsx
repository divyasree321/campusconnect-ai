import { motion, AnimatePresence } from 'motion/react';
import { Mail, Book, Award, Settings, Edit3, Calendar, CheckCircle, LogOut, X, Laptop, TrendingUp } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useStore, Skill } from '../contexts/StoreContext';
import React, { useState } from 'react';
import { useToast } from '../contexts/ToastContext';

export default function Profile() {
  const { user, logout, updateUser } = useAuth();
  const { userProfile, updateUserProfile } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [isEditingSkills, setIsEditingSkills] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [newSkill, setNewSkill] = useState<Skill>({ name: '', level: 'Intermediate' });

  // Form State
  const [editForm, setEditForm] = useState({
    name: user?.displayName || '',
    bio: userProfile?.bio || '',
    department: userProfile?.department || '',
    year: userProfile?.year || 'Sophomore',
    photoURL: user?.photoURL || '',
    interests: userProfile?.interests?.join(', ') || '',
    gpa: userProfile?.gpa || '',
    credits: userProfile?.credits || ''
  });

  // Sync form state when user changes
  React.useEffect(() => {
    if ((user || userProfile) && !isEditingProfile) {
      setEditForm({
        name: user?.displayName || '',
        bio: userProfile?.bio || '',
        department: userProfile?.department || '',
        year: userProfile?.year || 'Sophomore',
        photoURL: user?.photoURL || '',
        interests: userProfile?.interests?.join(', ') || '',
        gpa: userProfile?.gpa || '',
        credits: userProfile?.credits || ''
      });
    }
  }, [user, userProfile, isEditingProfile]);

  const profileData = {
    name: user?.displayName || 'Campus Explorer',
    role: userProfile?.department ? `${userProfile.year || 'Sophomore'} • ${userProfile.department}` : 'Student Profile',
    department: userProfile?.department || 'Add department',
    year: userProfile?.year || 'Sophomore',
    email: user?.email || 'No email provided',
    joined: 'Sept 2023',
    bio: userProfile?.bio || 'Add your bio to share more about yourself! 🚀',
    gpa: userProfile?.gpa || 'N/A',
    credits: userProfile?.credits || '0',
    skills: userProfile?.skills || [],
    interests: userProfile?.interests || [],
    badges: ['Early Adopter', 'Campus Contributor']
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Update Auth Profile
      await updateUser(editForm.name, editForm.photoURL);
      
      // Update Firestore Profile
      await updateUserProfile({
        bio: editForm.bio,
        department: editForm.department,
        year: editForm.year,
        gpa: editForm.gpa,
        credits: editForm.credits,
        interests: editForm.interests.split(',').map(i => i.trim()).filter(i => i !== '')
      });

      setIsEditingProfile(false);
      showToast('Profile updated successfully', 'success');
    } catch {
      showToast('Failed to update profile', 'error');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.name.trim()) return;
    
    const updatedSkills = [...profileData.skills, { ...newSkill, name: newSkill.name.trim() }];
    await updateUserProfile({ skills: updatedSkills });
    setNewSkill({ name: '', level: 'Intermediate' });
    showToast('Skill added!', 'success');
  };

  const handleRemoveSkill = async (index: number) => {
    const updatedSkills = profileData.skills.filter((_, i) => i !== index);
    await updateUserProfile({ skills: updatedSkills });
    showToast('Skill removed.', 'info');
  };

  const getProgressWidth = (level: string) => {
    switch (level) {
      case 'Beginner': return '33%';
      case 'Intermediate': return '66%';
      case 'Advanced': return '100%';
      default: return '0%';
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Beginner': return 'bg-blue-400';
      case 'Intermediate': return 'bg-brand-cyan';
      case 'Advanced': return 'bg-brand-purple';
      default: return 'bg-slate-500';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-5xl mx-auto space-y-8"
    >
      <section className="relative h-64 rounded-3xl overflow-hidden glass border-none">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-cyan/20 via-brand-purple/20 to-blue-500/20"></div>
        <div className="absolute inset-0 backdrop-blur-3xl"></div>
        <div className="absolute -bottom-16 left-12 flex items-end gap-6">
          <div className="w-40 h-40 rounded-3xl glass p-2 border-white/20">
            <div className="w-full h-full rounded-2xl bg-slate-800 overflow-hidden relative group">
              <img src={user?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.uid || 'Alex'}`} alt="avatar" className="w-full h-full object-cover" />
              <button className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                <Edit3 size={24} />
              </button>
            </div>
          </div>
          <div className="mb-20">
            <h1 className="text-4xl font-black text-white">{profileData.name}</h1>
            <p className="text-slate-400 font-medium">{profileData.role}</p>
          </div>
        </div>
        <div className="absolute top-6 right-6 flex gap-3">
          <button 
            onClick={handleLogout}
            className="px-6 py-3 rounded-xl bg-red-600/20 text-red-400 font-bold text-sm border border-red-500/30 hover:bg-red-600/30 transition-all flex items-center gap-2"
          >
            <LogOut size={18} />
            Logout
          </button>
          <button 
            onClick={() => setIsEditingProfile(true)}
            className="px-6 py-3 rounded-xl bg-white text-black font-bold text-sm shadow-xl hover:scale-105 transition-all flex items-center gap-2"
          >
            <Edit3 size={18} />
            Edit Profile
          </button>
        </div>
      </section>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {isEditingProfile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditingProfile(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-slate-900 border border-white/10 rounded-3xl p-8 overflow-y-auto max-h-[90vh]"
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-white">Edit Profile</h2>
                  <p className="text-slate-500 text-sm">Update your digital campus identity</p>
                </div>
                <button 
                  onClick={() => setIsEditingProfile(false)}
                  className="p-2 rounded-xl bg-white/5 text-slate-400 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Full Name</label>
                    <input 
                      type="text"
                      required
                      value={editForm.name}
                      onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-cyan/50 outline-none text-white text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Profile Picture URL</label>
                    <input 
                      type="url"
                      value={editForm.photoURL}
                      onChange={e => setEditForm({ ...editForm, photoURL: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-cyan/50 outline-none text-white text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Department</label>
                    <input 
                      type="text"
                      value={editForm.department}
                      onChange={e => setEditForm({ ...editForm, department: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-cyan/50 outline-none text-white text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Academic Year</label>
                    <select
                      value={editForm.year}
                      onChange={e => setEditForm({ ...editForm, year: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-cyan/50 outline-none text-white text-sm appearance-none"
                    >
                      <option value="Freshman">Freshman</option>
                      <option value="Sophomore">Sophomore</option>
                      <option value="Junior">Junior</option>
                      <option value="Senior">Senior</option>
                      <option value="Graduate">Graduate</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Current GPA</label>
                    <input 
                      type="text"
                      value={editForm.gpa}
                      onChange={e => setEditForm({ ...editForm, gpa: e.target.value })}
                      placeholder="e.g. 3.85"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-cyan/50 outline-none text-white text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Completed Credits</label>
                    <input 
                      type="number"
                      value={editForm.credits}
                      onChange={e => setEditForm({ ...editForm, credits: e.target.value })}
                      placeholder="e.g. 64"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-cyan/50 outline-none text-white text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Bio</label>
                  <textarea 
                    rows={4}
                    value={editForm.bio}
                    onChange={e => setEditForm({ ...editForm, bio: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-cyan/50 outline-none text-white text-sm resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Interests (comma separated)</label>
                  <input 
                    type="text"
                    value={editForm.interests}
                    onChange={e => setEditForm({ ...editForm, interests: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-cyan/50 outline-none text-white text-sm"
                    placeholder="E.g. AI, Music, Sports"
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="flex-1 py-4 rounded-2xl bg-white/5 text-white font-bold uppercase tracking-widest text-xs border border-white/10 hover:bg-white/10 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-4 rounded-2xl bg-brand-cyan text-black font-black uppercase tracking-widest text-xs shadow-lg shadow-brand-cyan/20 hover:scale-[1.02] transition-all"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="mt-20 grid grid-cols-1 lg:grid-cols-3 gap-8 pb-12">
        <div className="lg:col-span-1 space-y-6">
          <section className="glass-card">
            <h2 className="text-lg font-bold text-white mb-6 uppercase tracking-widest text-xs opacity-50">About Me</h2>
            <p className="text-sm text-slate-400 leading-relaxed mb-6">
              {profileData.bio}
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <Mail size={16} className="text-brand-cyan" />
                <span>{profileData.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <Book size={16} className="text-brand-purple" />
                <span>{profileData.department}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <Calendar size={16} className="text-blue-400" />
                <span>Joined {profileData.joined}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <Award size={16} className="text-brand-cyan" />
                <span>Year: {profileData.year}</span>
              </div>
            </div>
            
            {profileData.interests.length > 0 && (
              <div className="mt-8 pt-6 border-t border-white/5">
                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Interests</h3>
                <div className="flex flex-wrap gap-2">
                  {profileData.interests.map(interest => (
                    <span key={interest} className="px-3 py-1 rounded-full bg-white/5 text-[10px] text-slate-300 border border-white/10">
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="glass-card bg-brand-cyan/5 border-brand-cyan/20">
            <h2 className="text-lg font-bold text-white mb-6 uppercase tracking-widest text-xs opacity-50">Badges & Achievements</h2>
            <div className="flex flex-wrap gap-2">
              {profileData.badges.map(badge => (
                <div key={badge} className="px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 flex items-center gap-2 group cursor-help hover:border-brand-cyan/50 transition-colors">
                  <Award size={14} className="text-yellow-500" />
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter">{badge}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="lg:col-span-2 space-y-8">
          <div className="grid grid-cols-2 gap-6">
            <div className="glass-card flex flex-col items-center justify-center py-8 text-center bg-gradient-to-br from-white/5 to-transparent">
              <p className="text-4xl font-black text-white">{profileData.gpa}</p>
              <p className="text-xs uppercase tracking-widest font-bold text-brand-cyan mt-1">Current GPA</p>
              <p className="text-[10px] text-slate-500 mt-4 opacity-50">Rank: Verified Student</p>
            </div>
            <div className="glass-card flex flex-col items-center justify-center py-8 text-center bg-gradient-to-br from-white/5 to-transparent">
              <p className="text-4xl font-black text-white">{profileData.credits}/120</p>
              <p className="text-xs uppercase tracking-widest font-bold text-brand-purple mt-1">Completed Credits</p>
              <div className="w-32 h-1.5 bg-slate-800 rounded-full mt-4 overflow-hidden">
                <div 
                  className="h-full bg-brand-purple shadow-[0_0_10px_rgba(157,0,255,0.5)] transition-all duration-1000" 
                  style={{ width: `${(Math.min(parseInt(profileData.credits) || 0, 120) / 120) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          <section className="glass-card overflow-hidden">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-cyan/10 flex items-center justify-center text-brand-cyan">
                  <Laptop size={20} />
                </div>
                <h2 className="text-xl font-bold text-white">Technical Proficiency</h2>
              </div>
              <button 
                onClick={() => setIsEditingSkills(!isEditingSkills)}
                className={`px-4 py-2 rounded-xl font-bold text-xs transition-all uppercase tracking-widest flex items-center gap-2 ${
                  isEditingSkills 
                  ? 'bg-white text-black' 
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 border border-white/5'
                }`}
              >
                {isEditingSkills ? <CheckCircle size={14} /> : <Settings size={14} />}
                {isEditingSkills ? 'Done' : 'Edit Skills'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AnimatePresence mode="popLayout">
                {profileData.skills.length === 0 && !isEditingSkills && (
                  <div className="col-span-full py-12 text-center">
                    <p className="text-slate-500 italic text-sm">No skills added yet. Click 'Edit Skills' to get started.</p>
                  </div>
                )}
                
                {profileData.skills.map((skill, index) => (
                  <motion.div
                    key={skill.name + index}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-brand-cyan/30 transition-all group relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex flex-col">
                        <span className="text-lg font-bold text-white mb-1">{skill.name}</span>
                        <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${
                          skill.level === 'Advanced' ? 'text-brand-purple' : 
                          skill.level === 'Intermediate' ? 'text-brand-cyan' : 'text-blue-400'
                        }`}>
                          {skill.level}
                        </span>
                      </div>
                      {isEditingSkills ? (
                        <button 
                          onClick={() => handleRemoveSkill(index)}
                          className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all z-10"
                        >
                          <X size={14} />
                        </button>
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-600 group-hover:text-brand-cyan transition-colors">
                          <TrendingUp size={16} />
                        </div>
                      )}
                    </div>
                    
                    <div className="relative h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: getProgressWidth(skill.level) }}
                        transition={{ duration: 1, ease: 'easeOut', delay: index * 0.1 }}
                        className={`h-full ${getLevelColor(skill.level)} shadow-[0_0_10px_currentColor]`}
                      />
                    </div>
                  </motion.div>
                ))}

                {isEditingSkills && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="col-span-full mt-4 p-6 rounded-2xl bg-brand-cyan/5 border border-brand-cyan/10 border-dashed"
                  >
                    <form onSubmit={handleAddSkill} className="flex flex-col sm:flex-row gap-4">
                      <div className="flex-1">
                        <input 
                          type="text"
                          value={newSkill.name}
                          onChange={e => setNewSkill(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="New Skill (e.g. Python)"
                          className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-cyan/50 outline-none text-white text-sm"
                        />
                      </div>
                      <div className="w-full sm:w-48">
                        <select
                          value={newSkill.level}
                          onChange={e => setNewSkill(prev => ({ ...prev, level: e.target.value as 'Beginner' | 'Intermediate' | 'Advanced' }))}
                          className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-cyan/50 outline-none text-white text-sm appearance-none"
                        >
                          <option>Beginner</option>
                          <option>Intermediate</option>
                          <option>Advanced</option>
                        </select>
                      </div>
                      <button 
                        type="submit"
                        className="px-6 py-3 rounded-xl bg-brand-cyan text-black font-black uppercase tracking-widest text-xs shadow-lg shadow-brand-cyan/20 hover:scale-105 transition-all"
                      >
                        Add Skill
                      </button>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>

          <section className="glass-card">
            <h2 className="text-lg font-bold text-white mb-6">Recent Activity</h2>
            <div className="py-8 text-center bg-white/5 rounded-2xl border border-white/5 border-dashed">
              <p className="text-slate-500 italic text-sm">No recent activity detected.</p>
              <p className="text-[10px] text-slate-600 uppercase tracking-widest mt-2">Activity will appear here as you interact with the campus hub.</p>
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
}
