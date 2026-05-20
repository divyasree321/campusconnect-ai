/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { Search } from 'lucide-react';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AIAssistant from './pages/AIAssistant';
import NotesSharing from './pages/NotesSharing';
import TeamFinder from './pages/TeamFinder';
import Events from './pages/Events';
import Hackathons from './pages/Hackathons';
import LostAndFound from './pages/LostAndFound';
import Marketplace from './pages/Marketplace';
import ComplaintPortal from './pages/ComplaintPortal';
import Profile from './pages/Profile';
import Sidebar from './components/layout/Sidebar';
import NotificationCenter from './components/layout/NotificationCenter';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { useState } from 'react';
import { ToastProvider } from './contexts/ToastContext';
import { StoreProvider } from './contexts/StoreContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';

function AppContent() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-deep">
        <div className="w-12 h-12 border-4 border-brand-cyan/20 border-t-brand-cyan rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-bg-deep overflow-hidden relative">
      {/* Background Atmospheric Glows */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-blue/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-brand-purple/10 rounded-full blur-[120px] pointer-events-none" />

      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        
        <Route
          path="/*"
          element={
            <div className="flex w-full h-screen overflow-hidden">
              <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
              <div className={`flex-1 flex flex-col transition-all duration-300 ${
                isSidebarOpen ? 'ml-64' : 'ml-20'
              }`}>
                {/* Header Bar */}
                <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 bg-bg-deep/60 backdrop-blur-md z-20 shrink-0">
                  <div className="relative w-96 hidden md:block">
                    <span className="absolute inset-y-0 left-3 flex items-center text-slate-500">
                      <Search className="w-4 h-4" />
                    </span>
                    <input 
                      type="text" 
                      placeholder="Search campus resources..." 
                      className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-brand-cyan/50 transition-all shadow-inner text-slate-200"
                    />
                  </div>
                  <div className="flex items-center gap-4">
                    <NotificationCenter />
                    <div className="text-xs bg-brand-cyan/10 text-brand-cyan px-3 py-1 rounded-full border border-brand-cyan/20 font-mono tracking-wider italic">
                      SYSTEM ONLINE
                    </div>
                  </div>
                </header>

                {/* Main Content Scroll Area */}
                <main className="flex-1 overflow-y-auto p-8 relative z-10 custom-scrollbar">
                  <AnimatePresence mode="wait">
                    <Routes>
                      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                      <Route path="/ai-assistant" element={<ProtectedRoute><AIAssistant /></ProtectedRoute>} />
                      <Route path="/notes" element={<ProtectedRoute><NotesSharing /></ProtectedRoute>} />
                      <Route path="/team-finder" element={<ProtectedRoute><TeamFinder /></ProtectedRoute>} />
                      <Route path="/events" element={<ProtectedRoute><Events /></ProtectedRoute>} />
                      <Route path="/hackathons" element={<ProtectedRoute><Hackathons /></ProtectedRoute>} />
                      <Route path="/lost-found" element={<ProtectedRoute><LostAndFound /></ProtectedRoute>} />
                      <Route path="/marketplace" element={<ProtectedRoute><Marketplace /></ProtectedRoute>} />
                      <Route path="/complaints" element={<ProtectedRoute><ComplaintPortal /></ProtectedRoute>} />
                      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                      <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                  </AnimatePresence>
                </main>

                {/* Bottom Status Bar */}
                <footer className="h-10 bg-bg-sidebar/60 border-t border-white/5 flex items-center justify-between px-8 text-[10px] text-slate-500 font-mono z-20 shrink-0">
                  <div className="flex gap-6">
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_5px_rgba(34,197,94,0.5)]" /> 
                      CAMPUS CONNECT READY
                    </span>
                    <span>LATENCY: 12ms</span>
                  </div>
                  <div className="hidden sm:block">© 2026 CAMPUSCONNECT LABS</div>
                </footer>
              </div>
            </div>
          }
        />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <ToastProvider>
          <StoreProvider>
            <AppContent />
          </StoreProvider>
        </ToastProvider>
      </AuthProvider>
    </Router>
  );
}
