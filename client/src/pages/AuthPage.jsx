import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Sparkles, ShieldCheck, UserCheck, Users, Eye } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';

  const { user, login, register, showToast } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    mobile: '',
    college_name: 'Kingston College',
    department: 'Computer Science',
    year_of_study: '2nd Year',
    role_name: 'participant',
  });
  const [submitting, setSubmitting] = useState(false);

  const redirectByRole = (role) => {
    if (role === 'admin') navigate('/dashboard/admin');
    else if (role === 'coordinator') navigate('/dashboard/coordinator');
    else if (role === 'audience') navigate('/dashboard/audience');
    else navigate('/dashboard/participant');
  };

  useEffect(() => {
    if (user) redirectByRole(user.role_name);
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const loggedUser = await login(form.email, form.password);
        redirectByRole(loggedUser.role_name);
      } else {
        const regUser = await register(form);
        redirectByRole(regUser.role_name);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const quickLogin = async (email, password) => {
    setSubmitting(true);
    try {
      const loggedUser = await login(email, password);
      redirectByRole(loggedUser.role_name);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-8 border border-white/20">
        <div className="flex items-center gap-2 mb-6 bg-black/30 p-1.5 rounded-2xl border border-white/10">
          <button
            onClick={() => setMode('login')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-extrabold transition ${
              mode === 'login' ? 'fest-btn-primary text-white' : 'text-slate-300'
            }`}
          >
            Login to Account
          </button>
          <button
            onClick={() => setMode('register')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-extrabold transition ${
              mode === 'register' ? 'fest-btn-primary text-white' : 'text-slate-300'
            }`}
          >
            Create New Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Account Type</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, role_name: 'participant' })}
                    className={`p-3 rounded-2xl border text-left transition ${
                      form.role_name === 'participant'
                        ? 'bg-pink-600/30 border-pink-400 text-white'
                        : 'bg-white/5 border-white/10 text-slate-300'
                    }`}
                  >
                    <div className="font-bold text-sm flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-yellow-300" /> Participant
                    </div>
                    <div className="text-[11px] text-slate-300 mt-0.5">
                      Register for events, pay fees &amp; get certificates
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, role_name: 'audience' })}
                    className={`p-3 rounded-2xl border text-left transition ${
                      form.role_name === 'audience'
                        ? 'bg-emerald-600/30 border-emerald-400 text-white'
                        : 'bg-white/5 border-white/10 text-slate-300'
                    }`}
                  >
                    <div className="font-bold text-sm flex items-center gap-1.5">
                      <Eye className="w-4 h-4 text-emerald-300" /> Audience
                    </div>
                    <div className="text-[11px] text-slate-300 mt-0.5">
                      Save favourites, reminders &amp; order food
                    </div>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Full Name *"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
                />
                <input
                  required
                  placeholder="Mobile Number *"
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
                />
                <input
                  required
                  placeholder="College Name"
                  value={form.college_name}
                  onChange={(e) => setForm({ ...form, college_name: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
                />
                <input
                  placeholder="Department"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Email Address</label>
            <input
              required
              type="email"
              placeholder="you@kingston.edu"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Password</label>
            <input
              required
              type="password"
              placeholder="Min 6 characters"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl fest-btn-primary text-sm font-extrabold text-white"
          >
            {submitting
              ? 'Authenticating...'
              : mode === 'login'
              ? 'Sign In to FESTOBER'
              : 'Create Account & Continue'}
          </button>
        </form>
      </div>

      {/* DEMO ROLE PORTAL ACCESS */}
      <div className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-4 border border-amber-400/30 bg-gradient-to-br from-purple-950/60 to-blue-950/50">
        <div className="flex items-center gap-2 text-amber-300 text-xs font-extrabold uppercase tracking-wider">
          <Sparkles className="w-4 h-4" /> Quick Demo Role Access
        </div>
        <h3 className="font-display font-bold text-xl text-white">Explore All 4 Festival Dashboards</h3>
        <p className="text-xs text-slate-300">
          Use these pre-seeded Kingston College role accounts to test Participant, Audience,
          Event Coordinator, and Administrator workflows:
        </p>

        <div className="space-y-2.5">
          <button
            onClick={() => quickLogin('aarav@student.kingston.edu', 'Pass@123')}
            className="w-full p-3.5 rounded-2xl bg-pink-600/20 hover:bg-pink-600/35 border border-pink-400/35 text-left flex items-center justify-between transition"
          >
            <div>
              <div className="font-bold text-sm text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-pink-300" /> Participant · Aarav Sharma
              </div>
              <div className="text-[11px] text-slate-300">aarav@student.kingston.edu</div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-pink-500 text-white text-[11px] font-extrabold">
              Sign In
            </span>
          </button>

          <button
            onClick={() => quickLogin('meera@guest.kingston.edu', 'Pass@123')}
            className="w-full p-3.5 rounded-2xl bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-400/35 text-left flex items-center justify-between transition"
          >
            <div>
              <div className="font-bold text-sm text-white flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-emerald-300" /> Audience · Meera Nair
              </div>
              <div className="text-[11px] text-slate-300">meera@guest.kingston.edu</div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 text-[11px] font-extrabold">
              Sign In
            </span>
          </button>

          <button
            onClick={() => quickLogin('priya.coord@kingston.edu', 'Coord@123')}
            className="w-full p-3.5 rounded-2xl bg-blue-600/20 hover:bg-blue-600/35 border border-blue-400/35 text-left flex items-center justify-between transition"
          >
            <div>
              <div className="font-bold text-sm text-white flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-blue-300" /> Coordinator · Priya Nair (Tech)
              </div>
              <div className="text-[11px] text-slate-300">priya.coord@kingston.edu</div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-blue-500 text-white text-[11px] font-extrabold">
              Sign In
            </span>
          </button>

          <button
            onClick={() => quickLogin('admin@kingston.edu', 'Admin@123')}
            className="w-full p-3.5 rounded-2xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-left flex items-center justify-between transition"
          >
            <div>
              <div className="font-bold text-sm text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-300" /> Admin · Dr. Kavitha Raman
              </div>
              <div className="text-[11px] text-slate-300">admin@kingston.edu</div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-extrabold">
              Sign In
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
