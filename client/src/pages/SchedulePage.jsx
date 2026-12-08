import { useEffect, useState } from 'react';
import { Calendar, Clock, MapPin, User, Sparkles, Radio } from 'lucide-react';
import { apiFetch } from '../api';

export default function SchedulePage() {
  const [schedules, setSchedules] = useState([]);
  const [dayFilter, setDayFilter] = useState('All');
  const [sessionFilter, setSessionFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch('/api/schedules')
      .then((res) => setSchedules(res.schedules || []))
      .finally(() => setLoading(false));
  }, []);

  const days = [
    { key: 'All', label: 'All 3 Days' },
    { key: 'Day 1', label: 'Day 1 · Dec 18' },
    { key: 'Day 2', label: 'Day 2 · Dec 19' },
    { key: 'Day 3', label: 'Day 3 · Dec 20' },
  ];

  const sessions = ['All', 'Morning', 'Afternoon', 'Evening'];

  const filtered = schedules.filter((s) => {
    if (dayFilter !== 'All' && s.day_label !== dayFilter) return false;
    if (sessionFilter !== 'All' && s.session_slot !== sessionFilter) return false;
    return true;
  });

  const liveNow = schedules.filter((s) => s.effective_status === 'Ongoing');

  const typeBadge = {
    Ceremony: 'bg-amber-400 text-slate-950',
    'Special Performance': 'bg-gradient-to-r from-pink-500 to-orange-500 text-white',
    Competition: 'bg-blue-600 text-white',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="glass-card rounded-3xl p-7 sm:p-9 bg-gradient-to-r from-blue-800/45 via-purple-800/45 to-pink-700/40">
        <span className="text-xs font-extrabold uppercase tracking-widest text-yellow-300">
          3-Day Master Timetable
        </span>
        <h1 className="font-display font-black text-3xl sm:text-5xl text-white mt-1">
          Festival Schedule &amp; Stage Timings
        </h1>
        <p className="text-sm sm:text-base text-slate-200 mt-2 max-w-3xl">
          Track Morning, Afternoon, and Evening sessions including Inauguration Ceremony, Guest Appearances,
          Competitions, Special Performances, Prize Distribution, and Closing Ceremony.
        </p>

        <div className="mt-6 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {days.map((d) => (
              <button
                key={d.key}
                onClick={() => setDayFilter(d.key)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                  dayFilter === d.key
                    ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-slate-950 shadow-lg'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {sessions.map((slot) => (
              <button
                key={slot}
                onClick={() => setSessionFilter(slot)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                  sessionFilter === slot
                    ? 'bg-pink-600 border-pink-400 text-white'
                    : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/15'
                }`}
              >
                {slot === 'All' ? 'All Sessions' : `${slot} Session`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {liveNow.length > 0 && (
        <div className="glass-card rounded-3xl p-5 border border-emerald-400/40 bg-emerald-950/30">
          <div className="flex items-center gap-2 text-emerald-300 font-extrabold text-xs uppercase tracking-widest mb-3">
            <Radio className="w-4 h-4 animate-pulse" /> Currently Running / Live Now
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {liveNow.map((item) => (
              <div key={item.id} className="p-4 rounded-2xl bg-black/30 border border-emerald-400/25 flex items-center justify-between gap-4">
                <div>
                  <div className="font-display font-bold text-white">{item.title}</div>
                  <div className="text-xs text-slate-300 mt-1">
                    {item.venue} · {item.start_time} – {item.end_time}
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-400 text-slate-950 text-xs font-black shrink-0">
                  ONGOING
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-2xl glass-card animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="relative pl-4 sm:pl-8 border-l-2 border-purple-500/40 space-y-5">
          {filtered.map((item) => (
            <div key={item.id} className="relative">
              <div className="w-4 h-4 rounded-full bg-gradient-to-r from-yellow-400 to-pink-500 border-2 border-[#0B071A] absolute -left-[25px] sm:-left-[41px] top-6 shadow-lg shadow-pink-500/40" />

              <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/15 hover:border-purple-400/50 transition">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-600/40 border border-purple-400/30 text-[11px] font-bold text-purple-200">
                        {item.day_label} · {item.event_date}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[11px] font-bold text-amber-300">
                        {item.session_slot} Session
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                          typeBadge[item.session_type] || typeBadge.Competition
                        }`}
                      >
                        {item.session_type}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-xl text-white flex items-center gap-2">
                      {item.session_type !== 'Competition' && <Sparkles className="w-4 h-4 text-yellow-300" />}
                      {item.title}
                    </h3>
                    {item.description && <p className="text-xs text-slate-300">{item.description}</p>}
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-black ${
                      item.effective_status === 'Ongoing'
                        ? 'bg-emerald-500 text-slate-950'
                        : item.effective_status === 'Completed'
                        ? 'bg-slate-600 text-white'
                        : 'bg-blue-600/80 text-white'
                    }`}
                  >
                    {item.effective_status}
                  </span>
                </div>

                <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-pink-400 shrink-0" />
                    <span>
                      <strong className="text-white">{item.start_time} – {item.end_time}</strong> ({item.duration_label})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-yellow-300 shrink-0" />
                    <span>{item.venue}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-blue-400 shrink-0" />
                    <span>Coord: {item.coordinator_name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{item.registered_participants?.length || 0} confirmed entries</span>
                  </div>
                </div>

                {item.registered_participants && item.registered_participants.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.registered_participants.map((p, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[11px] text-slate-200"
                      >
                        {p.display_name} ({p.college_name})
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
