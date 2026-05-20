import { motion, AnimatePresence } from 'motion/react';
import { Search, Upload, FileText, Download, Star, Share2, BookOpen, X, Eye, FileDown } from 'lucide-react';
import React, { useState } from 'react';
import { useStore, Note } from '../contexts/StoreContext';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';

const categories = ['All', 'Computer Science', 'Mathematics', 'Physics', 'Humanities', 'Business', 'Arts'];

export default function NotesSharing() {
  const { notes, addNote, deleteNote, incrementNoteDownloads, rateNote } = useStore();
  const { showToast } = useToast();
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewNote, setPreviewNote] = useState<Note | null>(null);
  
  // Upload State
  const [isUploading, setIsUploading] = useState(false);
  const [newNote, setNewNote] = useState<Partial<Note>>({
    category: 'Computer Science',
  });

  const filteredNotes = notes.filter(note => 
    (selectedCategory === 'All' || note.category === selectedCategory) &&
    (note.title.toLowerCase().includes(searchQuery.toLowerCase()) || note.course.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 1024 * 500) { // Limit to 500kb for Firestore base64
        showToast('File size must be under 500KB for real-time preview sync.', 'error');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.title || !newNote.course || !selectedFile) return;

    setIsUploading(true);
    try {
      // Reader to convert to Base64
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Content = reader.result as string;
        
        await addNote({
          title: newNote.title!,
          course: newNote.course!,
          category: newNote.category || 'Computer Science',
          author: user?.displayName || 'Campus User',
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          downloads: 0,
          rating: 5.0,
          fileName: selectedFile.name,
          fileUrl: base64Content // Storing base64 for real preview
        });

        setIsModalOpen(false);
        setNewNote({ category: 'Computer Science' });
        setSelectedFile(null);
        showToast(`Successfully uploaded ${newNote.title}!`, 'success');
        setIsUploading(false);
      };
      reader.readAsDataURL(selectedFile);
    } catch {
      showToast('Failed to upload note', 'error');
      setIsUploading(false);
    }
  };

  const handleDownload = async (note: Note) => {
    await incrementNoteDownloads(note.id);
    showToast(`Downloading: ${note.fileName}`, 'info');
    
    const link = document.createElement('a');
    link.href = note.fileUrl;
    link.download = note.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePreview = (note: Note) => {
    setPreviewNote(note);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="max-w-7xl mx-auto space-y-8"
    >
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <BookOpen className="text-brand-cyan" />
            Notes & Study Materials
          </h1>
          <p className="text-slate-400 mt-1">Foundational knowledge shared by the campus ecosystem.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-cyan text-black font-bold shadow-[0_0_20px_rgba(34,211,238,0.2)] hover:scale-105 transition-all"
        >
          <Upload size={20} />
          Upload Notes
        </button>
      </header>

      <div className="flex flex-col lg:flex-row gap-6">
        <aside className="w-full lg:w-64 space-y-6 shrink-0">
          <div className="glass-card p-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-4">Academic Streams</h3>
            <div className="space-y-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                    selectedCategory === cat 
                      ? 'bg-brand-cyan/20 text-brand-cyan font-medium border border-brand-cyan/30' 
                      : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <main className="flex-1 space-y-6">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5 group-focus-within:text-brand-cyan transition-colors" />
            <input
              type="text"
              placeholder="Search by course code, title or lecturer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-brand-cyan/50 focus:bg-white/[0.08] transition-all text-white"
            />
          </div>

          {filteredNotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-500 space-y-4 glass-card border-dashed">
              <BookOpen size={48} className="opacity-20" />
              <p>No notes found for your current selection.</p>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="text-brand-cyan hover:underline font-bold uppercase tracking-widest text-xs"
              >
                Upload your findings
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {filteredNotes.map((note) => (
                  <motion.div
                    key={note.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="glass-card group hover:translate-y-[-4px]"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="px-3 py-1.5 rounded-lg bg-brand-cyan/10 text-brand-cyan text-[10px] font-bold border border-brand-cyan/20 flex items-center gap-2">
                        <FileText size={14} />
                        {note.fileName.split('.').pop()?.toUpperCase() || 'DOCUMENT'}
                      </div>
                      {note.authorId === user?.uid && (
                        <button 
                          onClick={() => {
                            if(confirm('Are you sure you want to delete this note?')) {
                              deleteNote(note.id);
                              showToast('Note deleted', 'success');
                            }
                          }}
                          className="p-1 hover:bg-red-500/10 text-slate-500 hover:text-red-400 rounded-full transition-colors"
                        >
                          <X size={18} />
                        </button>
                      )}
                    </div>
                    <h3 className="font-bold text-white group-hover:text-brand-cyan transition-colors line-clamp-1">{note.title}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-brand-cyan text-xs font-mono font-bold">{note.course}</p>
                      <span className="text-slate-600">•</span>
                      <p className="text-slate-500 text-[10px] italic">by {note.author}</p>
                    </div>
                    
                    <div className="mt-4 flex items-center justify-between text-xs text-slate-500 py-4 border-y border-white/5">
                      <div className="flex items-center gap-1">
                        <Download size={14} />
                        <span>{note.downloads}</span>
                      </div>
                      <button 
                        onClick={() => rateNote(note.id, note.rating)}
                        className="flex items-center gap-1 text-yellow-500 hover:scale-110 transition-transform"
                      >
                        <Star size={14} fill="currentColor" />
                        <span className="font-bold">{note.rating}</span>
                      </button>
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 uppercase tracking-tighter">{note.category}</span>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex gap-2">
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(window.location.href);
                            showToast('Share link copied!', 'success');
                          }}
                          className="p-2 glass rounded-lg text-slate-400 hover:text-white transition-colors"
                          title="Share"
                        >
                          <Share2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDownload(note)}
                          className="p-2 glass rounded-lg text-slate-400 hover:text-white transition-colors"
                          title="Download"
                        >
                          <FileDown size={16} />
                        </button>
                      </div>
                      <button 
                        onClick={() => handlePreview(note)}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-brand-cyan hover:text-black transition-all text-xs font-bold text-white uppercase tracking-wider"
                      >
                        <Eye size={14} />
                        Preview
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </main>
      </div>

      {/* Upload Modal */}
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
              className="relative w-full max-w-lg glass-card p-8 border-brand-cyan/30"
            >
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-slate-500 hover:text-white"
              >
                <X size={20} />
              </button>
              
              <h2 className="text-2xl font-bold text-white mb-2">Publish Material</h2>
              <p className="text-slate-400 text-sm mb-6 font-mono">Sync your knowledge base with the campus cloud.</p>
              
              <form onSubmit={handleUpload} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Document Title</label>
                  <input 
                    required
                    type="text" 
                    value={newNote.title || ''}
                    onChange={e => setNewNote(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g. Operating Systems Week 4 Lab"
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-cyan/50 outline-none text-white transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Course Code</label>
                    <input 
                      required
                      type="text" 
                      value={newNote.course || ''}
                      onChange={e => setNewNote(prev => ({ ...prev, course: e.target.value }))}
                      placeholder="e.g. CS402"
                      className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-cyan/50 outline-none text-white transition-all font-mono"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Stream</label>
                    <select 
                      value={newNote.category}
                      onChange={e => setNewNote(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-cyan/50 outline-none text-white appearance-none"
                    >
                      {categories.filter(c => c !== 'All').map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="relative">
                  <input 
                    type="file"
                    id="note-file"
                    className="hidden"
                    onChange={handleFileChange}
                    accept=".pdf,.doc,.docx"
                  />
                  <label 
                    htmlFor="note-file"
                    className={`p-8 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-3 transition-all cursor-pointer ${
                      selectedFile ? 'border-brand-cyan bg-brand-cyan/5' : 'border-white/10 hover:border-brand-cyan/30 text-slate-500'
                    }`}
                  >
                    <Upload className={selectedFile ? 'text-brand-cyan' : 'text-slate-700'} size={32} />
                    <p className={`text-sm font-medium ${selectedFile ? 'text-white' : ''}`}>
                      {selectedFile ? selectedFile.name : 'Click to select material'}
                    </p>
                    <p className="text-[10px] text-slate-600">PDF, DOC (Max 500KB for real-time limit)</p>
                  </label>
                </div>

                <button 
                  type="submit"
                  disabled={!selectedFile || isUploading}
                  className="w-full py-4 rounded-xl bg-brand-cyan text-black font-black text-lg shadow-[0_0_30px_rgba(34,211,238,0.2)] hover:scale-[1.02] transition-all mt-4 disabled:opacity-50 disabled:hover:scale-100"
                >
                  {isUploading ? 'Encrypting & Syncing...' : 'Upload to CampusConnect'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Preview Modal */}
      <AnimatePresence>
        {previewNote && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 md:p-10">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPreviewNote(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-xl"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full h-full max-w-5xl glass-card p-0 overflow-hidden border-white/20 flex flex-col"
            >
              <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/40">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-brand-cyan/10 flex items-center justify-center text-brand-cyan">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white line-clamp-1">{previewNote.title}</h2>
                    <p className="text-xs text-slate-500 font-mono">{previewNote.course} • {previewNote.author}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => handleDownload(previewNote)}
                    className="p-2 glass rounded-lg text-brand-cyan hover:bg-brand-cyan/20 transition-colors"
                    title="Download"
                  >
                    <Download size={20} />
                  </button>
                  <button 
                    onClick={() => setPreviewNote(null)}
                    className="p-2 glass rounded-lg text-white hover:bg-white/10 transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
              
              <div className="flex-1 bg-slate-900 overflow-hidden flex items-center justify-center">
                {previewNote.fileUrl.startsWith('data:application/pdf') || previewNote.fileName.toLowerCase().endsWith('.pdf') ? (
                  <iframe 
                    src={previewNote.fileUrl} 
                    className="w-full h-full border-none"
                    title="PDF Preview"
                  />
                ) : (
                  <div className="text-center p-10">
                    <FileText size={80} className="text-white/10 mx-auto mb-6" />
                    <h3 className="text-xl font-bold text-white mb-2">Non-PDF Document</h3>
                    <p className="text-slate-400 mb-6">Real-time preview is prioritized for PDF documents. Please download the file to view its full content.</p>
                    <button 
                      onClick={() => handleDownload(previewNote)}
                      className="px-6 py-3 rounded-xl bg-brand-cyan text-black font-bold"
                    >
                      Download {previewNote.fileName}
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
