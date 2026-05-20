import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, Github, Chrome, ArrowLeft, ShieldCheck } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

export default function Login() {
  const navigate = useNavigate();
  const { login, user } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      await login();
      showToast('Login successful!', 'success');
      // Navigation happens via useEffect on user state change
    } catch (error) {
      console.error("Login failed:", error);
      showToast('Login failed. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Real email login would be implemented here
    // For now, we'll just show a toast since only Google is configured
    setTimeout(() => {
      showToast('Email login is currently restricted to pilot users. Please use Google Login.', 'info');
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-[#020205] relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-cyan/10 rounded-full blur-[120px]"></div>
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-brand-purple/10 rounded-full blur-[100px]"></div>
      </div>

      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => navigate('/')}
        className="absolute top-8 left-8 flex items-center gap-2 text-slate-500 hover:text-white transition-colors group"
      >
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        <span className="font-bold text-sm uppercase tracking-widest">Back to Home</span>
      </motion.button>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md glass-card p-10 relative z-10"
      >
        <div className="flex flex-col items-center text-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-cyan to-brand-purple flex items-center justify-center text-white mb-6 shadow-[0_0_30px_rgba(0,242,255,0.3)]">
            <LogIn size={32} />
          </div>
          <h1 className="text-3xl font-black text-white mb-2">Welcome Back</h1>
          <p className="text-slate-400 font-light">Access the campus ecosystem</p>
        </div>

        <form onSubmit={handleEmailLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Email Address</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-brand-cyan transition-colors" size={20} />
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@campus.edu"
                className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-brand-cyan/50 transition-all text-white"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center ml-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Password</label>
              <a href="#" className="text-[10px] text-brand-cyan hover:underline uppercase font-bold tracking-widest">Forgot?</a>
            </div>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-brand-cyan transition-colors" size={20} />
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-brand-cyan/50 transition-all text-white"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full py-4 rounded-2xl bg-white text-black font-black text-lg hover:bg-brand-cyan transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-[0_0_20px_rgba(255,255,255,0.2)] disabled:opacity-50 disabled:scale-100"
          >
            {isLoading ? 'Processing...' : 'Sign In'}
          </button>
        </form>

        <div className="my-10 flex items-center gap-4">
          <div className="h-px flex-1 bg-white/5"></div>
          <span className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.3em]">Or continue with</span>
          <div className="h-px flex-1 bg-white/5"></div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={handleGoogleLogin}
            className="flex items-center justify-center gap-3 py-3 rounded-2xl border border-white/10 hover:bg-white/5 transition-all text-slate-300 font-bold text-sm"
          >
            <Chrome size={20} />
            Google
          </button>
          <button className="flex items-center justify-center gap-3 py-3 rounded-2xl border border-white/10 hover:bg-white/5 transition-all text-slate-300 font-bold text-sm">
            <Github size={20} />
            GitHub
          </button>
        </div>

        <p className="mt-10 text-center text-xs text-slate-500">
          Don't have an account? <span className="text-brand-cyan hover:underline cursor-pointer font-bold">Sign up now</span>
        </p>

        <div className="mt-12 flex items-center justify-center gap-2 text-[10px] text-slate-600 font-mono uppercase tracking-[0.2em]">
          <ShieldCheck size={14} />
          Verified Secure Authentication
        </div>
      </motion.div>
    </div>
  );
}
