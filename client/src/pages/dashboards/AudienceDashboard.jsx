import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Bell, Calendar, UtensilsCrossed, Trash2, Clock, MapPin } from 'lucide-react';
import { apiFetch } from '../../api';
import { useAuth } from '../../context/AuthContext';

export default function AudienceDashboard() {
  const { user, showToast } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [foodOrders, setFoodOrders] = useState([]);
  const [schedules, setSchedules] = useState([]);

  const loadData = () => {
    apiFetch('/api/audience/favorites').then((r) => setFavorites(r.favorites || [])).catch(() => {});
    apiFetch('/api/announcements').then((r) => setAnnouncements(r.announcements || [])).catch(() => {});
    apiFetch('/api/food/orders/my').then((r) => setFoodOrders(r.orders || [])).catch(() => {});
    apiFetch('/api/schedules').then((r) => setSchedules((r.schedules || []).slice(0, 8))).catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateReminder = async (eventId, minutes) => {
    try {
      await apiFetch('/api/audience/favorites', {
        method: 'POST',
        body: { event_id: eventId, reminder_enabled: 1, reminder_minutes: minutes },
      });
      showToast(`Reminder set for ${minutes} minutes before start!`);
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const removeFavorite = async (eventId) => {
    await apiFetch(`/api/audience/favorites/${eventId}`, { method: 'DELETE' });
    showToast('Removed from saved events.');
    loadData();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="glass-card rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-emerald-700/40 via-blue-700/40 to-purple-800/45 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 rounded-full bg-emerald-400 text-slate-950 text-xs font-black uppercase">
            Audience Member Portal
          </span>
          <h1 className="font-display font-black text-3xl text-white mt-2">
            Hello, {user?.full_name}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 mt-1">
            Track your favourite performances, event reminders, food court pre-orders, and live festival updates.
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/events" className="px-4 py-2.5 rounded-xl fest-btn-secondary text-xs font-extrabold">
            Explore Performances
          </Link>
          <Link to="/food-zone" className="px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-extrabold">
            Visit Food Court
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SAVED FAVOURITE EVENTS & REMINDERS */}
        <section className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-4">
          <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
            <Heart className="w-5 h-5 text-pink-400 fill-current" /> Saved Favourite Events &amp; Reminders ({favorites.length})
          </h2>

          {favorites.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-300 space-y-3">
              <p>You haven’t saved any favourite events yet.</p>
              <Link to="/events" className="inline-block px-4 py-2 rounded-xl fest-btn-primary text-xs font-bold">
                Browse Events &amp; Tap ♥
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {favorites.map((fav) => (
                <div
                  key={fav.id}
                  className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <img src={fav.image_url} alt={fav.title} className="w-16 h-16 rounded-xl object-cover" />
                    <div>
                      <div className="font-bold text-white text-sm">{fav.title}</div>
                      <div className="text-xs text-slate-300 flex items-center gap-2 mt-0.5">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3 text-yellow-300" /> {fav.event_date}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-pink-400" /> {fav.start_time}</span>
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-blue-400" /> {fav.venue}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={fav.reminder_minutes}
                      onChange={(e) => updateReminder(fav.event_id, Number(e.target.value))}
                      className="px-2.5 py-1.5 rounded-xl bg-[#160F30] border border-white/15 text-xs text-emerald-300 font-bold"
                    >
                      <option value={15}>Remind 15m before</option>
                      <option value={30}>Remind 30m before</option>
                      <option value={60}>Remind 1hr before</option>
                    </select>
                    <button
                      onClick={() => removeFavorite(fav.event_id)}
                      className="p-2 rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500/35"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ANNOUNCEMENTS */}
        <section className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-4">
          <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-yellow-300" /> Announcements &amp; Alerts
          </h2>
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {announcements.map((a) => (
              <div key={a.id} className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-300">{a.title}</span>
                  <span className="px-2 py-0.5 rounded bg-pink-600/30 text-[10px] font-bold">{a.category}</span>
                </div>
                <p className="text-slate-300">{a.message}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-xl text-white">Upcoming Festival Schedule</h2>
            <Link to="/schedule" className="text-xs font-bold text-pink-400 hover:underline">
              Full Timetable →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {schedules.map((s) => (
              <div key={s.id} className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs space-y-1">
                <div className="font-bold text-white">{s.title}</div>
                <div className="text-amber-300">{s.day_label} · {s.start_time} – {s.end_time}</div>
                <div className="text-slate-400">{s.venue}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-4">
          <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-orange-400" /> My Food Pre-Orders
          </h2>
          {foodOrders.length === 0 ? (
            <p className="text-xs text-slate-400">No food pre-orders yet. Order snacks and meals in Food Zone!</p>
          ) : (
            <div className="space-y-2.5">
              {foodOrders.map((fo) => (
                <div key={fo.id} className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs flex justify-between">
                  <div>
                    <div className="font-mono font-bold text-amber-300">{fo.order_code}</div>
                    <div className="text-slate-300">Pickup: {fo.pickup_time}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-white">₹{fo.total_amount}</div>
                    <div className={fo.payment_status === 'Paid' ? 'text-emerald-300' : 'text-amber-300'}>
                      {fo.payment_status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
