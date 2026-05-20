import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, Clock, CheckCircle2, MoreVertical, Plus, MessageSquare, ShieldAlert, X } from 'lucide-react';
import React, { useState } from 'react';
import { useStore, Complaint } from '../contexts/StoreContext';
import { useToast } from '../contexts/ToastContext';

export default function ComplaintPortal() {
  const { complaints, addComplaint } = useStore();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // New Complaint State
  const [newComplaint, setNewComplaint] = useState<Partial<Complaint>>({
    category: 'Facility',
    priority: 'Medium',
    status: 'Pending'
  });

  const filteredComplaints = complaints.filter(complaint => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Open') return ['Pending', 'Under Review'].includes(complaint.status);
    return complaint.status === activeTab;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComplaint.subject) return;

    addComplaint({
      subject: newComplaint.subject || 'Untitled Complaint',
      category: newComplaint.category || 'Service',
      priority: (newComplaint.priority as Complaint['priority']) || 'Medium',
      description: newComplaint.description || '',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    });

    setIsModalOpen(false);
    showToast(`Complaint registered successfully.`, 'success');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto space-y-8"
    >
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <AlertCircle className="text-red-500" />
            Complaint & Feedback Portal
          </h1>
          <p className="text-slate-400 mt-1">Found a problem? Report it here and track status in real-time.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-3 rounded-xl bg-red-600 text-white font-bold shadow-[0_0_20px_rgba(220,38,38,0.3)] hover:scale-105 transition-all flex items-center gap-2"
        >
          <Plus size={20} />
          New Complaint
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white/5 p-1 rounded-2xl border border-white/10">
        {['All', 'Open', 'In Progress', 'Resolved'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === tab 
                ? 'bg-white/10 text-white shadow-lg' 
                : 'text-slate-500 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredComplaints.map((complaint) => (
              <motion.div
                key={complaint.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-card flex items-center gap-6 group hover:translate-x-2 transition-transform"
              >
                <div className={`w-2 h-16 rounded-full shrink-0 ${
                  complaint.priority === 'Urgent' ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' :
                  complaint.priority === 'High' ? 'bg-orange-500' :
                  complaint.priority === 'Medium' ? 'bg-yellow-500' : 'bg-blue-500'
                }`}></div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono text-slate-500 font-bold">{complaint.ref}</span>
                    <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">{complaint.category}</span>
                  </div>
                  <h3 className="text-lg font-bold text-white group-hover:text-red-400 transition-colors truncate">{complaint.subject}</h3>
                  <div className="flex items-center gap-4 mt-3">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Clock size={14} />
                      <span>{complaint.date}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <MessageSquare size={14} />
                      <span>{complaint.updates} updates</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${
                      complaint.status === 'Resolved' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                      complaint.status === 'In Progress' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                      'bg-slate-500/10 text-slate-400 border-slate-500/20'
                    }`}>
                      {complaint.status === 'Resolved' ? <CheckCircle2 size={12} /> : 
                       complaint.status === 'In Progress' ? <Clock size={12} className="animate-spin" style={{ animationDuration: '3s' }} /> : 
                       <AlertCircle size={12} />}
                      {complaint.status}
                    </div>
                  </div>
                  <button className="p-2 text-slate-600 hover:text-white transition-colors">
                    <MoreVertical size={20} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          <button 
            onClick={() => showToast('Archived complaints are only accessible to administrators.', 'info')}
            className="w-full py-4 rounded-2xl glass border-dashed border-white/20 text-slate-500 hover:text-white hover:border-white/40 transition-all font-medium"
          >
            View Archived Complaints
          </button>
        </div>

        <div className="space-y-6">
          <section className="glass-card">
            <h3 className="font-bold text-white mb-6 flex items-center gap-2">
              <ShieldAlert className="text-red-500" size={20} />
              Priority Legend
            </h3>
            <div className="space-y-4">
              {[
                { label: 'Urgent', desc: 'Resolved within 4 hours', color: 'bg-red-500' },
                { label: 'High', desc: 'Resolved within 24 hours', color: 'bg-orange-500' },
                { label: 'Medium', desc: 'Resolved within 3 days', color: 'bg-yellow-500' },
                { label: 'Low', desc: 'Resolved within 7 days', color: 'bg-blue-500' },
              ].map(p => (
                <div key={p.label} className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${p.color}`}></div>
                  <div>
                    <p className="text-xs font-bold text-slate-200 uppercase tracking-widest">{p.label}</p>
                    <p className="text-[10px] text-slate-500">{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="glass-card bg-red-600/5 border-red-500/20">
            <h3 className="font-bold text-white mb-4">Support Stats</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-center">
                <p className="text-3xl font-black text-white">92%</p>
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-tighter">Resolution Rate</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-center">
                <p className="text-3xl font-black text-white">18h</p>
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-tighter">Avg Response</p>
              </div>
            </div>
          </section>

          <div className="p-6 rounded-3xl glass border-white/10 relative overflow-hidden group">
            <div className="relative z-10">
              <h3 className="text-lg font-bold text-white mb-2">Anonymous Tip</h3>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                Want to report something sensitive without your name attached? Use our end-to-end encrypted tip line.
              </p>
              <button 
                onClick={() => showToast('Anonymous tip submitted securely.', 'success')}
                className="w-full py-2.5 rounded-xl bg-slate-800 text-white font-bold text-xs hover:bg-slate-700 transition-colors uppercase tracking-widest"
              >
                Submit Tip
              </button>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl group-hover:bg-red-500/20 transition-all"></div>
          </div>
        </div>
      </div>

      {/* New Complaint Modal */}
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
              className="relative w-full max-w-lg glass-card p-8 border-red-500/30"
            >
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-slate-500 hover:text-white"
              >
                <X size={20} />
              </button>
              
              <h2 className="text-2xl font-bold text-white mb-6">Lodge Complaint</h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Subject</label>
                  <input 
                    required
                    type="text" 
                    value={newComplaint.subject || ''}
                    onChange={e => setNewComplaint(prev => ({ ...prev, subject: e.target.value }))}
                    placeholder="e.g. Broken elevator in Block B"
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-red-500/50 outline-none text-white transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
                  <textarea 
                    required
                    value={newComplaint.description || ''}
                    onChange={e => setNewComplaint(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Tell us more about the issue..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-red-500/50 outline-none text-white h-24 resize-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Category</label>
                    <select 
                      value={newComplaint.category}
                      onChange={e => setNewComplaint(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-red-500/50 outline-none text-white"
                    >
                      <option>Facility</option>
                      <option>IT Support</option>
                      <option>Security</option>
                      <option>Service</option>
                      <option>Academics</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Priority</label>
                    <select 
                      value={newComplaint.priority}
                      onChange={e => setNewComplaint(prev => ({ ...prev, priority: e.target.value as Complaint['priority'] }))}
                      className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-red-500/50 outline-none text-white"
                    >
                      <option>Urgent</option>
                      <option>High</option>
                      <option>Medium</option>
                      <option>Low</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
                  <textarea 
                    rows={4}
                    placeholder="Provide details about the issue..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-red-500/50 outline-none text-white resize-none"
                  ></textarea>
                </div>

                <button 
                  type="submit"
                  className="w-full py-4 rounded-xl bg-red-600 text-white font-black text-lg shadow-[0_0_30px_rgba(220,38,38,0.2)] hover:scale-[1.02] transition-all mt-4"
                >
                  Submit Report
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
