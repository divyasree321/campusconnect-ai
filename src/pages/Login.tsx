import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, Github, Chrome, ArrowLeft, ShieldCheck, User } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

export default function Login() {
  const navigate = useNavigate();
  const { login, loginWithEmail, signUpWithEmail, user } = useAuth();
  const { showToast } = useToast();
  const [isSignUp, setIsSignUp] = useState(false);
  const [displayName, setDisplayName] = useState('');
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
    } catch (err: unknown) {
      console.error("Google login failed:", err);
      const error = err as { code?: string; message?: string };
      
      let friendlyMessage = 'Google Sign-In failed. Please try again.';
      if (error?.code === 'auth/unauthorized-domain') {
        friendlyMessage = 'Domain unauthorized inside your Firebase settings. Please authorize ' + window.location.hostname + ' in Firebase Console.';
      } else if (error?.code === 'auth/popup-blocked') {
        friendlyMessage = 'The Google auth pop-up was blocked. Please enable popups for this site and try again.';
      } else if (error?.message) {
        friendlyMessage = error.message;
      }
      showToast(friendlyMessage, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (isSignUp) {
        if (!displayName.trim()) {
          showToast('Please enter your full name.', 'error');
          setIsLoading(false);
          return;
        }
        await signUpWithEmail(email, password, displayName);
        showToast('Registration successful! Welcome to Campus Connect!', 'success');
      } else {
        await loginWithEmail(email, password);
        showToast('Login successful!', 'success');
      }
    } catch (err: unknown) {
      console.error("Authentication error:", err);
      const error = err as { code?: string; message?: string };
      
      let friendlyMessage = 'Authentication failed. Please try again.';
      if (error?.code === 'auth/invalid-credential' || error?.code === 'auth/wrong-password' || error?.code === 'auth/user-not-found') {
        friendlyMessage = 'Invalid credentials. Please double check your email and password.';
      } else if (error?.code === 'auth/email-already-in-use') {
        friendlyMessage = 'This email is already in use. Please try logging in instead.';
      } else if (error?.code === 'auth/weak-password') {
        friendlyMessage = 'Password is too weak. It must be at least 6 characters.';
      } else if (error?.code === 'auth/invalid-email') {
        friendlyMessage = 'Please enter a valid email address.';
      } else if (error?.code === 'auth/unauthorized-domain') {
        friendlyMessage = 'Domain unauthorized inside Firebase settings. Please authorize ' + window.location.hostname + ' in Firebase Console.';
      } else if (error?.code === 'auth/popup-blocked') {
        friendlyMessage = 'Authentication pop-up was blocked. Please enable popups for this site.';
      } else if (error?.message) {
        friendlyMessage = error.message;
      }
      
      showToast(friendlyMessage, 'error');
    } finally {
      setIsLoading(false);
    }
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
          <h1 className="text-3xl font-black text-white mb-2">
            {isSignUp ? 'Create Account' : 'Welcome Back'}
          </h1>
          <p className="text-slate-400 font-light">
            {isSignUp ? 'Get started with the campus ecosystem' : 'Access the campus ecosystem'}
          </p>
        </div>

        <form onSubmit={handleEmailAuth} className="space-y-6">
          {isSignUp && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="space-y-2 overflow-hidden"
            >
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-brand-cyan transition-colors" size={20} />
                <input 
                  type="text" 
                  required={isSignUp}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-brand-cyan/50 transition-all text-white"
                />
              </div>
            </motion.div>
          )}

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
              {!isSignUp && (
                <a href="#" className="text-[10px] text-brand-cyan hover:underline uppercase font-bold tracking-widest">Forgot?</a>
              )}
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
            {isLoading ? 'Processing...' : (isSignUp ? 'Sign Up' : 'Sign In')}
          </button>
        </form>

        <div className="my-10 flex items-center gap-4">
          <div className="h-px flex-1 bg-white/5"></div>
          <span className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.3em]">Or continue with</span>
          <div className="h-px flex-1 bg-white/5"></div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button 
            type="button"
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="flex items-center justify-center gap-3 py-3 rounded-2xl border border-white/10 hover:bg-white/5 transition-all text-slate-300 font-bold text-sm disabled:opacity-50"
          >
            <Chrome size={20} />
            Google
          </button>
          <button 
            type="button"
            onClick={() => showToast('GitHub authorization is in pilot phase. Please use Google Login or Email instead.', 'info')}
            className="flex items-center justify-center gap-3 py-3 rounded-2xl border border-white/10 hover:bg-white/5 transition-all text-slate-300 font-bold text-sm"
          >
            <Github size={20} />
            GitHub
          </button>
        </div>

        <p className="mt-10 text-center text-xs text-slate-500">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <span 
            onClick={() => {
              setIsSignUp(!isSignUp);
              setDisplayName('');
            }}
            className="text-brand-cyan hover:underline cursor-pointer font-bold"
          >
            {isSignUp ? 'Sign in now' : 'Sign up now'}
          </span>
        </p>

        <div className="mt-12 flex items-center justify-center gap-2 text-[10px] text-slate-600 font-mono uppercase tracking-[0.2em]">
          <ShieldCheck size={14} />
          Verified Secure Authentication
        </div>
      </motion.div>
    </div>
  );
}
