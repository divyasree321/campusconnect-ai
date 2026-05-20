import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  MessageSquare, 
  FileText, 
  Users, 
  Calendar, 
  Trophy,
  Search, 
  ShoppingBag, 
  AlertCircle, 
  User,
  ChevronLeft,
  ChevronRight,
  LogOut
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: MessageSquare, label: 'AI Assistant', path: '/ai-assistant' },
  { icon: FileText, label: 'Notes sharing', path: '/notes' },
  { icon: Users, label: 'Team finder', path: '/team-finder' },
  { icon: Calendar, label: 'Events', path: '/events' },
  { icon: Trophy, label: 'Hackathons', path: '/hackathons' },
  { icon: Search, label: 'Lost & Found', path: '/lost-found' },
  { icon: ShoppingBag, label: 'Marketplace', path: '/marketplace' },
  { icon: AlertCircle, label: 'Complaints', path: '/complaints' },
  { icon: User, label: 'Profile', path: '/profile' },
];

export default function Sidebar({ isOpen, setIsOpen }: SidebarProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: isOpen ? 256 : 80 }}
      className="fixed left-0 top-0 h-screen bg-bg-sidebar/80 backdrop-blur-xl border-r border-white/5 z-50 flex flex-col"
    >
      <div className="p-8 mb-4 overflow-hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-brand-cyan to-brand-blue rounded-xl flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(34,211,238,0.4)]">
            <LayoutDashboard className="w-6 h-6 text-white" />
          </div>
          {isOpen && (
            <motion.h1 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight whitespace-nowrap"
            >
              CampusConnect
            </motion.h1>
          )}
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `
              flex items-center p-3 transition-all duration-200 group relative
              ${isActive 
                ? 'bg-brand-blue/10 border-l-2 border-brand-cyan text-brand-cyan' 
                : 'text-slate-200 opacity-70 hover:opacity-100 hover:bg-white/5'}
            `}
          >
            <item.icon className={`w-5 h-5 shrink-0 ${isOpen ? 'mr-3' : 'mx-auto'}`} />
            {isOpen && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="whitespace-nowrap font-medium"
              >
                {item.label}
              </motion.span>
            )}
            {!isOpen && (
              <div className="absolute left-20 bg-bg-sidebar border border-white/10 px-2 py-1 rounded text-xs text-white font-medium opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                {item.label}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-6 mt-auto border-t border-white/5">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-full bg-slate-800 border border-white/10 shrink-0 overflow-hidden">
            <img 
              src={user?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.uid || 'Campus'}`} 
              alt="Avatar" 
              className="w-full h-full object-cover"
            />
          </div>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="overflow-hidden"
            >
              <p className="text-sm font-semibold text-slate-200 truncate">{user?.displayName || 'Campus User'}</p>
              <p className="text-[10px] text-slate-500 italic truncate">{user?.email}</p>
            </motion.div>
          )}
        </div>
        <button
          onClick={handleLogout}
          className="mt-4 w-full flex items-center gap-3 p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-400/5 transition-all duration-200 text-sm"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {isOpen && <span>Sign Out</span>}
        </button>
      </div>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full glass border border-white/20 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
      >
        {isOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
      </button>
    </motion.aside>
  );
}
