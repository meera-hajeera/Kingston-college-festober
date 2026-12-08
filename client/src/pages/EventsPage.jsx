import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Trophy,
  Calendar,
  Clock,
  MapPin,
  Users,
  Heart,
  UserCheck,
  X,
  Phone,
  Mail,
} from 'lucide-react';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import RegistrationModal from '../components/RegistrationModal';

const CATEGORIES = ['All', 'Technical', 'Cultural', 'Non-Technical', 'Gaming'];

export default function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, showToast } = useAuth();

  const [events, setEvents] = useState([]);
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [detailEvent, setDetailEvent] = useState(null);
  const [detailPerformers, setDetailPerformers] = useState([]);
  const [regModalEvent, setRegModalEvent] = useState(null);
  const [showRegModal, setShowRegModal] = useState(false);

  const loadEvents = () => {
    setLoading(true);
    apiFetch('/api/events')
      .then((res) => setEvents(res.events || []))
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && CATEGORIES.includes(paramCat)) {
      setCategory(paramCat);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!user) {
      setFavoriteIds(new Set());
      return;
    }
    apiFetch('/api/audience/favorites')
      .then((res) => setFavoriteIds(new Set((res.favorites || []).map((f) => f.event_id))))
      .catch(() => {});
  }, [user]);

  const toggleFavorite = async (eventId) => {
    if (!user) {
      showToast('Please log in to save favourite events and reminders.', 'info');
      return;
    }
    try {
      if (favoriteIds.has(eventId)) {
        await apiFetch(`/api/audience/favorites/${eventId}`, { method: 'DELETE' });
        const next = new Set(favoriteIds);
        next.delete(eventId);
        setFavoriteIds(next);
        showToast('Removed from your saved favourites.');
      } else {
        await apiFetch('/api/audience/favorites', {
          method: 'POST',
          body: { event_id: eventId, reminder_enabled: 1, reminder_minutes: 30 },
        });
        const next = new Set(favoriteIds);
        next.add(eventId);
        setFavoriteIds(next);
        showToast('Saved to Favourites with 30-min reminder!');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const openDetails = async (ev) => {
    setDetailEvent(ev);
    try {
      const res = await apiFetch(`/api/events/${ev.id}`);
      setDetailPerformers(res.performers || []);
    } catch {
      setDetailPerformers([]);
    }
  };

  const filtered = events.filter((ev) => {
    if (category !== 'All' && ev.category !== category) return false;
    if (statusFilter !== 'All' && ev.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const catBadge = {
    Technical: 'from-blue-600 to-indigo-600',
    Cultural: 'from-pink-600 to-orange-500',
    'Non-Technical': 'from-amber-500 to-rose-500',
    Gaming: 'from-purple-600 to-fuchsia-600',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="glass-card rounded-3xl p-7 sm:p-9 bg-gradient-to-r from-purple-800/45 via-pink-700/35 to-blue-800/45">
        <div className="max-w-3xl space-y-3">
          <span className="text-xs font-extrabold uppercase tracking-widest text-yellow-300">
            24 Competitions Across 4 Tracks
          </span>
          <h1 className="font-display font-black text-3xl sm:text-5xl text-white">
            Explore FESTOBER Events
          </h1>
          <p className="text-sm sm:text-base text-slate-200">
            Browse rules, prize pools, event venues, coordinator contacts, and live registration slots across
            Technical, Cultural, Non-Technical, and Gaming arenas.
          </p>
        </div>

        <div className="mt-6 flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setCategory(c);
                  setSearchParams(c === 'All' ? {} : { category: c });
                }}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                  category === c
                    ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-slate-950 shadow-lg'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search event, venue..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/35 border border-white/15 text-sm text-white placeholder:text-slate-400"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-[#160F30] border border-white/15 text-sm text-white font-semibold"
            >
              <option value="All">All Statuses</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Ongoing">Ongoing</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-96 rounded-3xl glass-card animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center space-y-3">
          <p className="text-lg font-bold text-white">No matching events found.</p>
          <button
            onClick={() => {
              setCategory('All');
              setStatusFilter('All');
              setSearch('');
            }}
            className="px-4 py-2 rounded-xl fest-btn-primary text-sm font-bold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((ev) => {
            const isFav = favoriteIds.has(ev.id);
            return (
              <div
                key={ev.id}
                className="glass-card rounded-3xl overflow-hidden flex flex-col border border-white/15 hover:border-pink-400/50 transition group"
              >
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={ev.image_url}
                    alt={ev.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B071A] via-black/20 to-transparent" />
                  <span
                    className={`absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-extrabold bg-gradient-to-r ${
                      catBadge[ev.category] || 'from-purple-600 to-pink-600'
                    }`}
                  >
                    {ev.category}
                  </span>
                  <button
                    onClick={() => toggleFavorite(ev.id)}
                    title="Save Favourite Event"
                    className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md border transition ${
                      isFav
                        ? 'bg-pink-600 border-pink-300 text-white'
                        : 'bg-black/50 border-white/20 text-white/80 hover:text-pink-400'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-lg bg-black/65 text-xs font-extrabold text-yellow-300">
                      Fee: ₹{ev.registration_fee}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${
                        ev.status === 'Ongoing'
                          ? 'bg-emerald-500 text-slate-950'
                          : ev.status === 'Completed'
                          ? 'bg-slate-600 text-white'
                          : 'bg-blue-600 text-white'
                      }`}
                    >
                      {ev.status}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-display font-bold text-xl text-white">{ev.title}</h3>
                    <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{ev.description}</p>
                  </div>

                  <div className="space-y-2 text-xs text-slate-300 bg-white/5 p-3.5 rounded-2xl border border-white/10">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-pink-400" />
                        {ev.participation_type} (Max {ev.max_team_members})
                      </span>
                      <span className="font-bold text-emerald-300">{ev.available_slots} slots open</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-yellow-300" />
                      <span>
                        {ev.event_date} · {ev.start_time} – {ev.end_time}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-blue-400" />
                      <span className="truncate">{ev.venue}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-amber-300 font-semibold">
                      <Trophy className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">1st Prize: {ev.prize_first}</span>
                    </div>
                  </div>

                  <div className="flex gap-2.5">
                    <button
                      onClick={() => openDetails(ev)}
                      className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white border border-white/15 transition"
                    >
                      Rules &amp; Details
                    </button>
                    <button
                      disabled={ev.available_slots <= 0 || ev.status === 'Completed'}
                      onClick={() => {
                        setRegModalEvent(ev);
                        setShowRegModal(true);
                      }}
                      className="flex-1 py-2.5 rounded-xl fest-btn-primary text-xs font-extrabold text-white disabled:opacity-45"
                    >
                      {ev.status === 'Completed' ? 'Completed' : 'Register Now'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* EVENT DETAILS MODAL */}
      {detailEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-2xl rounded-3xl glass-card border border-white/20 overflow-hidden my-8">
            <div className="relative h-56">
              <img src={detailEvent.image_url} alt={detailEvent.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B071A] via-black/40 to-transparent" />
              <button
                onClick={() => setDetailEvent(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/60 text-white hover:bg-black/80"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-4 left-6 right-6">
                <span className="px-3 py-1 rounded-full bg-pink-600 text-xs font-extrabold">
                  {detailEvent.category}
                </span>
                <h2 className="font-display font-black text-2xl sm:text-3xl text-white mt-2">
                  {detailEvent.title}
                </h2>
              </div>
            </div>

            <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto">
              <p className="text-sm text-slate-200 leading-relaxed">{detailEvent.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-400/30">
                  <div className="text-amber-300 font-bold">🥇 First Prize</div>
                  <div className="font-extrabold text-white mt-1">{detailEvent.prize_first}</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-400/15 border border-slate-400/30">
                  <div className="text-slate-300 font-bold">🥈 Second Prize</div>
                  <div className="font-extrabold text-white mt-1">{detailEvent.prize_second}</div>
                </div>
                <div className="p-3 rounded-2xl bg-orange-500/15 border border-orange-400/30">
                  <div className="text-orange-300 font-bold">🥉 Third Prize</div>
                  <div className="font-extrabold text-white mt-1">{detailEvent.prize_third}</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <h4 className="font-display font-bold text-sm text-yellow-300">Rules &amp; Regulations</h4>
                <pre className="text-xs text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
                  {detailEvent.rules}
                </pre>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                  <div className="font-bold text-pink-300">Schedule &amp; Slots</div>
                  <div className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {detailEvent.event_date}</div>
                  <div className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {detailEvent.start_time} – {detailEvent.end_time}</div>
                  <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {detailEvent.venue}</div>
                  <div className="font-bold text-emerald-300 pt-1">
                    {detailEvent.available_slots} of {detailEvent.total_slots} slots available · Fee ₹{detailEvent.registration_fee}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                  <div className="font-bold text-blue-300">Assigned Event Coordinator</div>
                  <div className="font-bold text-white text-sm flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-yellow-300" />
                    {detailEvent.coordinator_name || 'Festival Committee'}
                  </div>
                  <div className="text-slate-300">{detailEvent.coordinator_designation || 'Lead Coordinator'}</div>
                  {detailEvent.coordinator_phone && (
                    <div className="flex items-center gap-1.5 text-slate-300">
                      <Phone className="w-3.5 h-3.5" /> {detailEvent.coordinator_phone}
                    </div>
                  )}
                  {detailEvent.coordinator_email && (
                    <div className="flex items-center gap-1.5 text-slate-300">
                      <Mail className="w-3.5 h-3.5" /> {detailEvent.coordinator_email}
                    </div>
                  )}
                </div>
              </div>

              {detailPerformers.length > 0 && (
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                  <div className="text-xs font-bold text-amber-300 mb-2">
                    Confirmed Performers &amp; Teams ({detailPerformers.length})
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {detailPerformers.map((p) => (
                      <span
                        key={p.id}
                        className="px-2.5 py-1 rounded-full bg-purple-600/30 border border-purple-400/30 text-[11px] font-semibold"
                      >
                        {p.team_name || p.full_name} · {p.college_name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <button
                disabled={detailEvent.available_slots <= 0 || detailEvent.status === 'Completed'}
                onClick={() => {
                  const target = detailEvent;
                  setDetailEvent(null);
                  setRegModalEvent(target);
                  setShowRegModal(true);
                }}
                className="w-full py-3.5 rounded-xl font-extrabold text-sm text-white fest-btn-primary disabled:opacity-45"
              >
                {detailEvent.status === 'Completed'
                  ? 'Event Completed'
                  : `Register for ${detailEvent.title} (₹${detailEvent.registration_fee})`}
              </button>
            </div>
          </div>
        </div>
      )}

      <RegistrationModal
        isOpen={showRegModal}
        onClose={() => setShowRegModal(false)}
        initialEvent={regModalEvent}
        allEvents={events}
        onRegistered={loadEvents}
      />
    </div>
  );
}
