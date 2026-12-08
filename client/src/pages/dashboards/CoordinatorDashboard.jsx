import { useEffect, useState } from 'react';
import {
  UserCheck,
  Users,
  CheckCircle2,
  Megaphone,
  Trophy,
  Phone,
  Mail,
} from 'lucide-react';
import { apiFetch } from '../../api';
import { useAuth } from '../../context/AuthContext';

export default function CoordinatorDashboard() {
  const { user, showToast } = useAuth();
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [annForm, setAnnForm] = useState({ title: '', message: '', priority: 'Normal' });
  const [resultForm, setResultForm] = useState({
    first_prize_winner: '',
    first_team_name: '',
    first_college: 'Kingston College',
    second_prize_winner: '',
    second_team_name: '',
    second_college: 'Kingston College',
    third_prize_winner: '',
    third_team_name: '',
    third_college: 'Kingston College',
  });

  const loadAssigned = () => {
    apiFetch('/api/events/coordinator/assigned')
      .then((res) => {
        const list = res.events || [];
        setEvents(list);
        if (list.length > 0 && !selectedEventId) {
          setSelectedEventId(list[0].id);
        }
      })
      .catch((err) => showToast(err.message, 'error'));
  };

  useEffect(() => {
    loadAssigned();
  }, []);

  useEffect(() => {
    if (!selectedEventId) return;
    apiFetch(`/api/registrations/event/${selectedEventId}`)
      .then((res) => setParticipants(res.registrations || []))
      .catch(() => setParticipants([]));
  }, [selectedEventId]);

  const activeEvent = events.find((e) => e.id === selectedEventId);

  const handleStatusChange = async (status) => {
    if (!activeEvent) return;
    try {
      await apiFetch(`/api/events/${activeEvent.id}`, {
        method: 'PUT',
        body: { status },
      });
      showToast(`Event status updated to ${status}.`);
      loadAssigned();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleCheckIn = async (reg) => {
    const next = reg.check_in_status === 'Checked In' ? 'Not Checked In' : 'Checked In';
    try {
      await apiFetch(`/api/registrations/${reg.id}/checkin`, {
        method: 'PATCH',
        body: { check_in_status: next },
      });
      showToast(`${reg.full_name} marked as ${next}.`);
      const res = await apiFetch(`/api/registrations/event/${selectedEventId}`);
      setParticipants(res.registrations || []);
      loadAssigned();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const postEventAnnouncement = async (e) => {
    e.preventDefault();
    if (!activeEvent) return;
    try {
      await apiFetch('/api/announcements', {
        method: 'POST',
        body: {
          ...annForm,
          category: 'Event Update',
          event_id: activeEvent.id,
        },
      });
      showToast('Event announcement published!');
      setAnnForm({ title: '', message: '', priority: 'Normal' });
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const submitResults = async (e) => {
    e.preventDefault();
    if (!activeEvent) return;
    try {
      await apiFetch('/api/results', {
        method: 'POST',
        body: {
          ...resultForm,
          event_id: activeEvent.id,
        },
      });
      showToast('Winners submitted to Admin for final publishing!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="glass-card rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-blue-800/50 via-indigo-700/45 to-purple-800/50">
        <span className="px-3 py-1 rounded-full bg-blue-500 text-xs font-black uppercase">
          Event Coordinator Console
        </span>
        <h1 className="font-display font-black text-3xl text-white mt-2">
          Coordinator Dashboard · {user?.full_name}
        </h1>
        <p className="text-xs sm:text-sm text-slate-200 mt-1">
          Manage your assigned events, verify payment status, check in participants, post updates, and submit winners to Admin.
        </p>
      </div>

      {/* ASSIGNED EVENTS SELECTOR */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map((ev) => {
          const active = ev.id === selectedEventId;
          return (
            <button
              key={ev.id}
              onClick={() => setSelectedEventId(ev.id)}
              className={`p-4 rounded-2xl text-left border transition ${
                active
                  ? 'bg-gradient-to-br from-blue-600/40 to-purple-600/40 border-yellow-300 shadow-lg'
                  : 'glass-card border-white/15 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-amber-300">{ev.category}</span>
                <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-extrabold">{ev.status}</span>
              </div>
              <div className="font-display font-bold text-lg text-white mt-1">{ev.title}</div>
              <div className="text-xs text-slate-300 mt-2 flex items-center justify-between">
                <span>Total: <strong>{ev.registered_count}</strong></span>
                <span className="text-emerald-300">Paid: <strong>{ev.paid_count}</strong></span>
                <span className="text-blue-300">Checked In: <strong>{ev.checked_in_count}</strong></span>
              </div>
            </button>
          );
        })}
      </div>

      {activeEvent && (
        <>
          {/* STATUS CONTROL + PARTICIPANT CHECK-INS */}
          <section className="glass-card rounded-3xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h2 className="font-display font-bold text-2xl text-white">{activeEvent.title}</h2>
                <div className="text-xs text-slate-300">
                  {activeEvent.event_date} · {activeEvent.start_time} – {activeEvent.end_time} | {activeEvent.venue}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-300">Update Status:</span>
                {['Upcoming', 'Ongoing', 'Completed'].map((st) => (
                  <button
                    key={st}
                    onClick={() => handleStatusChange(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${
                      activeEvent.status === st
                        ? 'bg-yellow-400 text-slate-950'
                        : 'bg-white/10 text-slate-200 hover:bg-white/20'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-slate-400 border-b border-white/10">
                  <tr>
                    <th className="py-2.5 pr-4">Reg ID</th>
                    <th className="py-2.5 pr-4">Participant / Team</th>
                    <th className="py-2.5 pr-4">Contact</th>
                    <th className="py-2.5 pr-4">College</th>
                    <th className="py-2.5 pr-4">Payment</th>
                    <th className="py-2.5">Check-In</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {participants.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-slate-400">
                        No participants registered for this event yet.
                      </td>
                    </tr>
                  ) : (
                    participants.map((p) => (
                      <tr key={p.id}>
                        <td className="py-3 pr-4 font-mono font-bold text-amber-300">{p.registration_code}</td>
                        <td className="py-3 pr-4">
                          <div className="font-bold text-white">{p.full_name}</div>
                          {p.team_name && <div className="text-pink-300">Team: {p.team_name}</div>}
                        </td>
                        <td className="py-3 pr-4 space-y-0.5 text-slate-300">
                          <div className="flex items-center gap-1"><Phone className="w-3 h-3" /> {p.mobile}</div>
                          <div className="flex items-center gap-1"><Mail className="w-3 h-3" /> {p.email}</div>
                        </td>
                        <td className="py-3 pr-4 text-slate-300">
                          {p.college_name} ({p.department})
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                              p.payment_status === 'Paid'
                                ? 'bg-emerald-500/25 text-emerald-300'
                                : 'bg-amber-500/25 text-amber-300'
                            }`}
                          >
                            {p.payment_status}
                          </span>
                        </td>
                        <td className="py-3">
                          <button
                            onClick={() => toggleCheckIn(p)}
                            className={`px-3 py-1.5 rounded-xl font-bold text-[11px] flex items-center gap-1 ${
                              p.check_in_status === 'Checked In'
                                ? 'bg-emerald-500 text-slate-950'
                                : 'bg-white/10 text-white hover:bg-white/20'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {p.check_in_status}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* EVENT ANNOUNCEMENT */}
            <form onSubmit={postEventAnnouncement} className="glass-card rounded-3xl p-6 space-y-4">
              <h3 className="font-display font-bold text-xl text-white flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-pink-400" /> Post Announcement for {activeEvent.title}
              </h3>
              <input
                required
                placeholder="Announcement Title *"
                value={annForm.title}
                onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
              />
              <textarea
                required
                rows={3}
                placeholder="Reporting instructions, room update, or round timing..."
                value={annForm.message}
                onChange={(e) => setAnnForm({ ...annForm, message: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
              />
              <button type="submit" className="px-5 py-2.5 rounded-xl fest-btn-secondary text-xs font-extrabold text-white">
                Publish Event Update
              </button>
            </form>

            {/* SUBMIT WINNERS TO ADMIN */}
            <form onSubmit={submitResults} className="glass-card rounded-3xl p-6 space-y-3">
              <h3 className="font-display font-bold text-xl text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-300" /> Submit Winners to Admin
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  required
                  placeholder="🥇 1st Prize Name *"
                  value={resultForm.first_prize_winner}
                  onChange={(e) => setResultForm({ ...resultForm, first_prize_winner: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
                />
                <input
                  placeholder="Team (optional)"
                  value={resultForm.first_team_name}
                  onChange={(e) => setResultForm({ ...resultForm, first_team_name: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
                />
                <input
                  required
                  placeholder="College"
                  value={resultForm.first_college}
                  onChange={(e) => setResultForm({ ...resultForm, first_college: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  required
                  placeholder="🥈 2nd Prize Name *"
                  value={resultForm.second_prize_winner}
                  onChange={(e) => setResultForm({ ...resultForm, second_prize_winner: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
                />
                <input
                  placeholder="Team (optional)"
                  value={resultForm.second_team_name}
                  onChange={(e) => setResultForm({ ...resultForm, second_team_name: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
                />
                <input
                  required
                  placeholder="College"
                  value={resultForm.second_college}
                  onChange={(e) => setResultForm({ ...resultForm, second_college: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  required
                  placeholder="🥉 3rd Prize Name *"
                  value={resultForm.third_prize_winner}
                  onChange={(e) => setResultForm({ ...resultForm, third_prize_winner: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
                />
                <input
                  placeholder="Team (optional)"
                  value={resultForm.third_team_name}
                  onChange={(e) => setResultForm({ ...resultForm, third_team_name: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
                />
                <input
                  required
                  placeholder="College"
                  value={resultForm.third_college}
                  onChange={(e) => setResultForm({ ...resultForm, third_college: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
                />
              </div>
              <button type="submit" className="px-5 py-2.5 rounded-xl fest-btn-primary text-xs font-extrabold text-white">
                Submit Winners for Admin Approval
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
