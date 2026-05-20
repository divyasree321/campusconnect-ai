import { motion, AnimatePresence } from 'motion/react';
import { Search, ShoppingBag, Tag, Plus, Heart, MapPin, X, Trash2, CheckCircle, Filter } from 'lucide-react';
import React, { useState } from 'react';
import { useStore, Product } from '../contexts/StoreContext';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';

export default function Marketplace() {
  const { products, addProduct, deleteProduct } = useStore();
  const { showToast } = useToast();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All Items');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // New Item State
  const [isPosting, setIsPosting] = useState(false);
  const [newItem, setNewItem] = useState<Partial<Product>>({
    category: 'Books',
    condition: 'Excellent',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === 'All Items' || product.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 1024 * 300) { // Keep under 300kb
        showToast('Image must be under 300KB for real-time sync.', 'error');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handlePostItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.title || !newItem.price || !selectedFile) return;

    setIsPosting(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Image = reader.result as string;
        
        await addProduct({
          title: newItem.title!,
          price: newItem.price!,
          category: newItem.category!,
          condition: newItem.condition!,
          image: base64Image,
          seller: user?.displayName || 'Campus User',
        });

        setIsModalOpen(false);
        setNewItem({ category: 'Books', condition: 'Excellent' });
        setSelectedFile(null);
        showToast('Item listed successfully!', 'success');
        setIsPosting(false);
      };
      reader.readAsDataURL(selectedFile);
    } catch {
      showToast('Failed to list item', 'error');
      setIsPosting(false);
    }
  };

  const handleMarkAsSold = async (id: string) => {
    if (confirm('Mark this item as sold? It will be removed from marketplace.')) {
      try {
        await deleteProduct(id);
        showToast('Item marked as sold!', 'success');
        setSelectedProduct(null);
      } catch {
        showToast('Failed to update status', 'error');
      }
    }
  };

  const toggleFavorite = (id: string) => {
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
    showToast(favorites.includes(id) ? 'Removed from favorites' : 'Added to favorites', 'info');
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
            <ShoppingBag className="text-brand-cyan" />
            Smart Marketplace
          </h1>
          <p className="text-slate-400 mt-1">Direct peer-to-peer student commerce network.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-3 rounded-xl bg-brand-cyan text-black font-bold shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:scale-105 transition-all flex items-center gap-2"
        >
          <Plus size={20} />
          Sell an Item
        </button>
      </header>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="w-full lg:w-64 space-y-8 shrink-0">
          <div className="glass-card p-6">
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
              <Filter size={16} /> Filter Results
            </h3>
            <div className="space-y-3 font-medium">
              {['All Items', 'Books', 'Electronics', 'Furniture', 'Apparel', 'Notes', 'Accessories'].map((cat) => (
                <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                  <input 
                    type="radio" 
                    name="category" 
                    checked={activeCategory === cat}
                    className="hidden"
                    onChange={() => setActiveCategory(cat)}
                  />
                  <div className={`w-4 h-4 rounded-sm border transition-colors ${activeCategory === cat ? 'bg-brand-cyan border-brand-cyan shadow-[0_0_8px_rgba(34,211,238,0.5)]' : 'border-white/20 group-hover:border-brand-cyan/50'}`}></div>
                  <span className={`text-sm ${activeCategory === cat ? 'text-white font-bold' : 'text-slate-400 group-hover:text-slate-200'}`}>{cat}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="glass-card p-6 bg-brand-cyan/5 border-brand-cyan/20">
            <h3 className="font-bold text-white mb-2 flex items-center gap-1">
              <MapPin size={16} className="text-brand-cyan" /> Safe Trade Zone
            </h3>
            <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
              Meet at the Library West Entrance for verified campus security coverage.
            </p>
          </div>
        </aside>

        <section className="flex-1 space-y-6">
          <div className="relative group flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5 group-focus-within:text-brand-cyan transition-colors" />
            <input 
              type="text" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Searching for textbook, gadgets or campus wear..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-brand-cyan/50 transition-all font-medium text-white"
            />
          </div>

          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 glass-card border-dashed">
              <ShoppingBag size={48} className="text-white/10 mb-4" />
              <p className="text-slate-500 font-mono text-sm">No inventory matches found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((product) => (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="glass-card p-0 overflow-hidden group hover:border-brand-cyan/30 transition-all"
                  >
                    <div className="h-48 relative overflow-hidden bg-slate-900">
                      <img 
                        src={product.image} 
                        alt={product.title} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute top-3 right-3 flex flex-col gap-2">
                        <button 
                          onClick={(e) => { e.stopPropagation(); toggleFavorite(product.id); }}
                          className={`p-2 glass rounded-full transition-colors ${favorites.includes(product.id) ? 'text-red-500 fill-red-500' : 'text-slate-400 hover:text-red-500'}`}
                        >
                          <Heart size={16} fill={favorites.includes(product.id) ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                      <div className="absolute bottom-3 left-3 px-3 py-1 rounded-lg glass text-white font-bold shadow-lg border border-white/10">
                        ${product.price}
                      </div>
                    </div>
                    <div className="p-5">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-white group-hover:text-brand-cyan transition-colors line-clamp-1">{product.title}</h3>
                      </div>
                      <div className="flex items-center gap-2 mb-4">
                        <Tag size={12} className="text-brand-cyan" />
                        <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">{product.category}</span>
                        <span className="text-slate-700 mx-1">•</span>
                        <span className="text-[10px] text-slate-500 italic">{product.condition}</span>
                      </div>

                      <div className="flex gap-2">
                        <button 
                          onClick={() => setSelectedProduct(product)}
                          className="flex-1 py-3 rounded-xl bg-brand-cyan/10 text-brand-cyan text-[10px] font-black uppercase tracking-widest hover:bg-brand-cyan hover:text-black transition-all border border-brand-cyan/20"
                        >
                          View Details
                        </button>
                        {product.authorId === user?.uid && (
                          <button 
                            onClick={() => handleMarkAsSold(product.id)}
                            className="p-3 rounded-xl glass text-green-500 hover:bg-green-500/10 transition-all"
                            title="Mark as Sold"
                          >
                            <CheckCircle size={18} />
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>
      </div>

      {/* Sell Item Modal */}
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
              
              <h2 className="text-2xl font-bold text-white mb-2">Inventory Sync</h2>
              <p className="text-xs text-slate-400 mb-6 font-mono uppercase tracking-widest">Post to campus marketplace</p>
              
              <form onSubmit={handlePostItem} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Item Description</label>
                  <input 
                    required
                    type="text" 
                    value={newItem.title || ''}
                    onChange={e => setNewItem(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g. Sony WH-1000XM4 Noise Cancelling"
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-cyan/50 outline-none text-white transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Price ($)</label>
                    <input 
                      required
                      type="number" 
                      value={newItem.price || ''}
                      onChange={e => setNewItem(prev => ({ ...prev, price: Number(e.target.value) }))}
                      placeholder="0.00"
                      className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-cyan/50 outline-none text-white text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Classification</label>
                    <select 
                      value={newItem.category}
                      onChange={e => setNewItem(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-cyan/50 outline-none text-white text-sm appearance-none"
                    >
                      <option>Books</option>
                      <option>Electronics</option>
                      <option>Furniture</option>
                      <option>Apparel</option>
                      <option>Notes</option>
                      <option>Accessories</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Condition Protocol</label>
                  <select 
                    value={newItem.condition}
                    onChange={e => setNewItem(prev => ({ ...prev, condition: e.target.value }))}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:border-brand-cyan/50 outline-none text-white text-sm appearance-none"
                  >
                    <option>New</option>
                    <option>Like New</option>
                    <option>Excellent</option>
                    <option>Good</option>
                    <option>Used</option>
                  </select>
                </div>

                <div className="relative">
                  <input 
                    type="file"
                    id="product-image"
                    className="hidden"
                    onChange={handleFileChange}
                    accept="image/*"
                  />
                  <label 
                    htmlFor="product-image"
                    className={`p-10 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-3 transition-all cursor-pointer ${
                      selectedFile ? 'border-brand-cyan bg-brand-cyan/5' : 'border-white/10 hover:border-brand-cyan/30 text-slate-500'
                    }`}
                  >
                    <ShoppingBag className={selectedFile ? 'text-brand-cyan' : 'text-slate-700'} size={32} />
                    <p className={`text-sm font-medium ${selectedFile ? 'text-white' : ''}`}>
                      {selectedFile ? selectedFile.name : 'Upload Product Frame'}
                    </p>
                    <p className="text-[10px] text-slate-600 font-mono">JPG, PNG (Max 300KB)</p>
                  </label>
                </div>

                <button 
                  type="submit"
                  disabled={!selectedFile || isPosting}
                  className="w-full py-4 rounded-xl bg-brand-cyan text-black font-black text-lg shadow-[0_0_30px_rgba(6,182,212,0.2)] hover:scale-[1.02] transition-all mt-4 disabled:opacity-50"
                >
                  {isPosting ? 'Processing Frame...' : 'List in Marketplace'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-xl"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-4xl glass-card p-0 overflow-hidden border-white/20 grid grid-cols-1 md:grid-cols-2"
            >
              <div className="bg-slate-900 relative">
                <img src={selectedProduct.image} alt={selectedProduct.title} className="w-full h-full object-cover" />
                <button 
                  onClick={() => setSelectedProduct(null)}
                  className="absolute top-4 left-4 p-2 glass rounded-full text-white"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="p-8 flex flex-col h-full bg-bg-deep/80 backdrop-blur-md">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-3xl font-bold text-white mb-2">{selectedProduct.title}</h2>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 rounded-full bg-brand-cyan/20 text-brand-cyan text-xs font-bold font-mono">
                        {selectedProduct.category}
                      </span>
                      <span className="text-slate-500 font-mono text-xs italic">{selectedProduct.condition}</span>
                    </div>
                  </div>
                  <div className="text-3xl font-black text-brand-cyan font-mono">${selectedProduct.price}</div>
                </div>

                <div className="flex-1 space-y-6">
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                    <p className="text-slate-400 text-sm leading-relaxed">
                      This item is listed by verified campus member <b>{selectedProduct.seller}</b>. 
                      Standard secure trade protocol is advised.
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-brand-cyan/5 border border-brand-cyan/10">
                    <div className="w-12 h-12 rounded-full bg-brand-cyan/20 flex items-center justify-center">
                      <MapPin className="text-brand-cyan" size={24} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white uppercase tracking-widest">Pickup Zone</h4>
                      <p className="text-xs text-slate-500">Student Union Hub (Verified Trade Spot)</p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex gap-4">
                  <button 
                    onClick={() => showToast('Opening encrypted chat with seller...', 'info')}
                    className="flex-1 py-4 rounded-xl bg-brand-cyan text-black font-black uppercase tracking-widest shadow-[0_0_20px_rgba(34,211,238,0.3)] hover:scale-[1.02] transition-all"
                  >
                    Contact Seller
                  </button>
                  {selectedProduct.authorId === user?.uid && (
                    <button 
                      onClick={() => handleMarkAsSold(selectedProduct.id)}
                      className="p-4 rounded-xl glass text-red-400 hover:text-red-500 hover:bg-red-500/10 transition-all"
                      title="Delete Listing"
                    >
                      <Trash2 size={24} />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
