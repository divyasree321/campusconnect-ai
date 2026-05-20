import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, Zap, Users, Shield, Rocket, Globe, MessageSquare, Twitter } from 'lucide-react';

const features = [
  { icon: MessageSquare, title: 'AI Assistant', desc: 'Your personal 24/7 tutor and campus guide powered by Gemini.' },
  { icon: Users, title: 'Smart Networking', desc: 'Find perfect teammates for projects and hackathons instantly.' },
  { icon: Zap, title: 'Instant Updates', desc: 'Real-time notifications for events, lost items, and portal updates.' },
  { icon: Shield, title: 'Secure & Verified', desc: 'A safe ecosystem built exclusively for verified students.' },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="w-full flex flex-col overflow-hidden bg-bg-deep selection:bg-brand-cyan/30 text-slate-200">
      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center p-6 text-center overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-brand-blue/10 rounded-full blur-[120px] animate-pulse pointer-events-none" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-brand-purple/10 rounded-full blur-[120px] animate-pulse [animation-delay:2s] pointer-events-none" />
        
        <nav className="absolute top-0 w-full p-8 flex justify-between items-center max-w-7xl z-50">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-cyan to-brand-blue flex items-center justify-center text-white font-bold text-xl shadow-[0_0_15px_rgba(34,211,238,0.4)] group-hover:scale-110 transition-transform">C</div>
            <span className="text-xl font-bold tracking-tight text-white">CampusConnect AI</span>
          </div>
          <div className="hidden md:flex gap-10 text-xs font-bold uppercase tracking-widest text-slate-500">
            <a href="#features" className="hover:text-brand-cyan transition-colors">Capabilities</a>
            <a href="#" className="hover:text-brand-cyan transition-colors">Ecosystem</a>
            <a href="#" className="hover:text-brand-cyan transition-colors">Terminal</a>
          </div>
          <button 
            onClick={() => navigate('/login')}
            className="px-6 py-2 rounded-xl border border-white/10 text-sm font-bold text-white hover:bg-white/5 hover:border-white/20 transition-all backdrop-blur-md"
          >
            Sign In
          </button>
        </nav>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 max-w-5xl"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-md">
            <Sparkles className="text-brand-cyan" size={14} />
            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-brand-cyan/80">Intelligent Campus Ecosystem</span>
          </div>
          <h1 className="text-7xl md:text-9xl font-black text-white mb-8 tracking-tighter leading-[0.85]">
            Sync. <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-cyan via-white to-brand-blue">Evolve.</span> <br /> 
            Excel.
          </h1>
          <p className="text-lg md:text-xl text-slate-400 mb-12 max-w-3xl mx-auto leading-relaxed font-light italic font-serif">
            A high-performance AI integration for the modern student. Accelerate your academic journey with integrated intelligence and seamless collaboration.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <button 
              onClick={() => navigate('/login')}
              className="px-12 py-5 rounded-2xl bg-white text-black font-black text-lg shadow-[0_20px_40px_rgba(255,255,255,0.2)] hover:scale-105 hover:shadow-[0_25px_50px_rgba(255,255,255,0.3)] active:scale-95 transition-all flex items-center justify-center gap-3 group"
            >
              Initialize Access <ArrowRight size={24} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="px-12 py-5 rounded-2xl border border-white/10 text-white font-bold text-lg hover:bg-white/5 hover:border-white/20 transition-all backdrop-blur-md">
              View Specs
            </button>
          </div>
        </motion.div>

        {/* Floating UI elements for decoration */}
        <motion.div 
          animate={{ y: [0, -20, 0], rotate: [6, 8, 6] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute right-10 top-1/3 hidden lg:block glass-card p-4 border-brand-cyan/20 w-56 rotate-6 z-0"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-brand-cyan/20 flex items-center justify-center text-brand-cyan font-bold text-xs">AI</div>
            <div className="h-2 w-24 bg-white/20 rounded-full"></div>
          </div>
          <div className="h-1.5 w-full bg-white/5 rounded-full mb-1.5"></div>
          <div className="h-1.5 w-3/4 bg-white/5 rounded-full"></div>
        </motion.div>

        <motion.div 
          animate={{ y: [0, 20, 0], rotate: [-6, -4, -6] }}
          transition={{ duration: 7, repeat: Infinity, delay: 1, ease: "easeInOut" }}
          className="absolute left-10 bottom-1/4 hidden lg:block glass-card p-5 border-brand-purple/20 w-56 -rotate-6 z-0"
        >
          <div className="flex gap-1.5 mb-3">
            <div className="w-2.5 h-2.5 rounded-full bg-brand-purple"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-brand-purple/30"></div>
          </div>
          <div className="h-2 w-full bg-white/5 rounded-full mb-3"></div>
          <div className="p-2.5 bg-brand-purple/10 rounded-xl border border-brand-purple/20">
            <div className="h-2 w-12 bg-brand-purple/50 rounded-full"></div>
          </div>
        </motion.div>
      </section>

      {/* Capabilities Section */}
      <section id="features" className="py-32 px-6 max-w-7xl mx-auto w-full relative">
        <div className="text-center mb-24">
          <h2 className="text-xs font-bold uppercase tracking-[0.4em] text-brand-cyan mb-4">Core Modules</h2>
          <h3 className="text-5xl font-bold text-white mb-6 tracking-tight">Integrated Intelligence</h3>
          <p className="text-slate-500 max-w-xl mx-auto italic font-serif text-lg">Every utility you need to optimize your campus operations.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="bg-white/[0.03] border border-white/5 rounded-3xl p-8 flex flex-col items-center text-center group hover:bg-white/[0.05] hover:border-brand-cyan/30 transition-all duration-500"
            >
              <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center text-brand-cyan mb-8 group-hover:bg-brand-cyan group-hover:text-black shadow-[0_0_30px_rgba(34,211,238,0.1)] group-hover:shadow-[0_0_40px_rgba(34,211,238,0.3)] transition-all duration-500">
                <feature.icon size={40} />
              </div>
              <h3 className="text-xl font-bold text-white mb-4 tracking-tight">{feature.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed font-light">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 border-y border-white/5 bg-gradient-to-r from-bg-deep via-white/[0.02] to-bg-deep">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-12">
          {[
            { label: 'Active Personnel', value: '12K+' },
            { label: 'Modules Deployed', value: '450+' },
            { label: 'Study Nodes', value: '800+' },
            { label: 'Data Shared', value: '50K+' },
          ].map((stat) => (
            <div key={stat.label} className="text-center group">
              <p className="text-5xl font-black text-white mb-2 tracking-tighter group-hover:text-brand-cyan transition-colors">{stat.value}</p>
              <p className="text-[10px] uppercase tracking-[0.4em] font-bold text-slate-600">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-24 px-6 max-w-7xl mx-auto w-full mt-24">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-24">
          <div className="col-span-2">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-cyan to-brand-blue flex items-center justify-center text-white font-bold text-xl">C</div>
              <span className="text-2xl font-bold tracking-tight text-white">CampusConnect AI</span>
            </div>
            <p className="text-slate-500 max-w-md leading-relaxed font-serif italic text-lg opacity-80">
              Advanced intelligence for the next generation of academic pioneers. Designed for excellence, built for speed.
            </p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-8 uppercase tracking-widest text-xs">Framework</h4>
            <div className="flex flex-col gap-4 text-sm text-slate-500 font-medium">
              <a href="#" className="hover:text-brand-cyan transition-colors">Core Features</a>
              <a href="#" className="hover:text-brand-cyan transition-colors">API Console</a>
              <a href="#" className="hover:text-brand-cyan transition-colors">Documentation</a>
              <a href="#" className="hover:text-brand-cyan transition-colors">System Status</a>
            </div>
          </div>
          <div>
            <h4 className="text-white font-bold mb-8 uppercase tracking-widest text-xs">Connect</h4>
            <div className="flex flex-col gap-4 text-sm text-slate-500 font-medium">
              <a href="#" className="hover:text-brand-cyan transition-colors">Research Lab</a>
              <a href="#" className="hover:text-brand-cyan transition-colors">Protocols</a>
              <a href="#" className="hover:text-brand-cyan transition-colors">Legal Terms</a>
              <a href="#" className="hover:text-brand-cyan transition-colors">Encryption</a>
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row justify-between items-center gap-6 pt-12 border-t border-white/5 text-[10px] text-slate-600 font-mono uppercase tracking-[0.3em]">
          <span>EST. 2026 // CAMPUSCONNECT AI INTERFACE V1.0</span>
          <div className="flex gap-8">
            <Twitter size={16} className="cursor-pointer hover:text-white transition-colors" />
            <Globe size={16} className="cursor-pointer hover:text-white transition-colors" />
            <Rocket size={16} className="cursor-pointer hover:text-white transition-colors" />
          </div>
        </div>
      </footer>
    </div>
  );
}
