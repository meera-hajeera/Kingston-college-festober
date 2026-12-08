import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  UtensilsCrossed,
  Trophy,
  Images,
  PhoneCall,
  Sparkles,
  LogOut,
  LayoutDashboard,
  Menu,
  X,
  UserCheck,
} from 'lucide-react';
import FestoberLogo from './FestoberLogo';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const navLinks = [
    { to: '/', label: 'Home', icon: Sparkles },
    { to: '/events', label: 'Events', icon: Trophy },
    { to: '/schedule', label: 'Schedule', icon: CalendarDays },
    { to: '/food-zone', label: 'Food Zone', icon: UtensilsCrossed },
    { to: '/results', label: 'Results', icon: UserCheck },
    { to: '/gallery', label: 'Gallery & Sponsors', icon: Images },
    { to: '/contact', label: 'Contact', icon: PhoneCall },
  ];

  const getDashboardPath = (role) => {
    if (role === 'admin') return '/dashboard/admin';
    if (role === 'coordinator') return '/dashboard/coordinator';
    if (role === 'audience') return '/dashboard/audience';
    return '/dashboard/participant';
  };

  const roleBadgeColor = {
    admin: 'from-amber-400 to-orange-500 text-slate-950',
    coordinator: 'from-blue-400 to-indigo-500 text-white',
    participant: 'from-pink-500 to-purple-600 text-white',
    audience: 'from-emerald-400 to-teal-500 text-slate-950',
  };

  return (
    <header className="sticky top-0 z-40 glass-nav no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0">
          <FestoberLogo size="md" />
        </Link>

        <nav className="hidden xl:flex items-center gap-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-600/80 to-pink-600/80 text-white shadow-md shadow-pink-500/20 border border-white/20'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`
                }
              >
                <Icon className="w-4 h-4 text-amber-300" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          {user ? (
            <>
              <Link
                to={getDashboardPath(user.role_name)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-sm font-bold flex items-center gap-2 transition"
              >
                <LayoutDashboard className="w-4 h-4 text-yellow-300" />
                <span>Dashboard</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-gradient-to-r ${
                    roleBadgeColor[user.role_name] || roleBadgeColor.participant
                  }`}
                >
                  {user.role_name}
                </span>
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                title="Log out"
                className="p-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/30 text-rose-200 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/auth"
                className="px-4 py-2 rounded-xl text-sm font-bold text-white/90 hover:text-white hover:bg-white/10 border border-white/15 transition"
              >
                Login
              </Link>
              <Link
                to="/auth?mode=register"
                className="px-4 py-2.5 rounded-xl text-sm font-extrabold text-white fest-btn-primary shadow-lg"
              >
                Register Now
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="xl:hidden p-2.5 rounded-xl bg-white/10 border border-white/15 text-white"
          aria-label="Toggle Menu"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="xl:hidden border-t border-white/10 bg-[#0F0A24]/95 backdrop-blur-xl px-4 py-4 space-y-2">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                      : 'text-slate-200 hover:bg-white/10'
                  }`
                }
              >
                <Icon className="w-4 h-4 text-yellow-300" />
                {item.label}
              </NavLink>
            );
          })}
          <div className="pt-2 border-t border-white/10 flex flex-wrap gap-2">
            {user ? (
              <>
                <Link
                  to={getDashboardPath(user.role_name)}
                  onClick={() => setOpen(false)}
                  className="flex-1 text-center px-4 py-3 rounded-xl fest-btn-secondary font-bold text-sm"
                >
                  Open {user.role_name.toUpperCase()} Dashboard
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setOpen(false);
                    navigate('/');
                  }}
                  className="px-4 py-3 rounded-xl bg-rose-600/30 border border-rose-400/40 text-rose-100 font-bold text-sm"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/auth"
                  onClick={() => setOpen(false)}
                  className="flex-1 text-center px-4 py-3 rounded-xl bg-white/10 font-bold text-sm"
                >
                  Login
                </Link>
                <Link
                  to="/auth?mode=register"
                  onClick={() => setOpen(false)}
                  className="flex-1 text-center px-4 py-3 rounded-xl fest-btn-primary font-bold text-sm"
                >
                  Register Now
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
