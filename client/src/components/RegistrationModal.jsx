import { useState, useEffect } from 'react';
import { X, Users, User, Plus, Trash2, Sparkles, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import PaymentModal from './PaymentModal';

export default function RegistrationModal({ isOpen, onClose, initialEvent = null, allEvents = [], onRegistered }) {
  const { user, showToast } = useAuth();
  const navigate = useNavigate();

  const [events, setEvents] = useState(allEvents);
  const [selectedCategory, setSelectedCategory] = useState(initialEvent?.category || 'All');
  const [eventId, setEventId] = useState(initialEvent?.id || '');
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    mobile: user?.mobile || '',
    college_name: user?.college_name || 'Kingston College',
    department: user?.department || '',
    year_of_study: user?.year_of_study || '2nd Year',
    participant_type: 'College Student',
    participation_mode: initialEvent?.participation_type || 'Individual',
    team_name: '',
  });
  const [teamMembers, setTeamMembers] = useState(['']);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [pendingPaymentReg, setPendingPaymentReg] = useState(null);

  useEffect(() => {
    if (allEvents.length === 0 && isOpen) {
      apiFetch('/api/events').then((res) => setEvents(res.events || [])).catch(() => {});
    } else if (allEvents.length > 0) {
      setEvents(allEvents);
    }
  }, [isOpen, allEvents]);

  useEffect(() => {
    if (initialEvent) {
      setSelectedCategory(initialEvent.category);
      setEventId(String(initialEvent.id));
      setForm((prev) => ({
        ...prev,
        participation_mode: initialEvent.participation_type || 'Individual',
      }));
    }
  }, [initialEvent]);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        full_name: prev.full_name || user.full_name || '',
        email: prev.email || user.email || '',
        mobile: prev.mobile || user.mobile || '',
        college_name: prev.college_name || user.college_name || 'Kingston College',
        department: prev.department || user.department || '',
        year_of_study: prev.year_of_study || user.year_of_study || '2nd Year',
      }));
    }
  }, [user]);

  if (!isOpen) return null;

  const filteredEvents =
    selectedCategory === 'All' ? events : events.filter((e) => e.category === selectedCategory);
  const selectedEvent = events.find((e) => String(e.id) === String(eventId)) || initialEvent;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Please log in or create a Participant account to register.', 'info');
      onClose();
      navigate('/auth?mode=register');
      return;
    }
    if (!selectedEvent) {
      setError('Please select an event.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const cleanMembers = teamMembers.map((m) => m.trim()).filter(Boolean);
      const res = await apiFetch('/api/registrations', {
        method: 'POST',
        body: {
          ...form,
          event_id: selectedEvent.id,
          team_members: form.participation_mode === 'Group' ? cleanMembers : [],
        },
      });

      const reg = res.registration;
      showToast(`Registration created! ID: ${reg.registration_code}`);
      if (onRegistered) onRegistered(reg);

      if (Number(reg.fee_amount) > 0) {
        setPendingPaymentReg(reg);
      } else {
        onClose();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (pendingPaymentReg) {
    return (
      <PaymentModal
        isOpen={true}
        onClose={() => {
          setPendingPaymentReg(null);
          onClose();
        }}
        registrationId={pendingPaymentReg.id}
        title={pendingPaymentReg.event_title || selectedEvent?.title}
        referenceCode={pendingPaymentReg.registration_code}
        amount={pendingPaymentReg.fee_amount}
        onSuccess={() => {
          if (onRegistered) onRegistered();
        }}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-2xl rounded-3xl glass-card border border-white/20 overflow-hidden my-8">
        <div className="bg-gradient-to-r from-purple-700 via-pink-600 to-orange-500 p-5 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-widest text-yellow-200 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Kingston College FESTOBER
            </div>
            <h3 className="font-display font-bold text-xl text-white">Event Registration &amp; Fee Summary</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {!user && (
            <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-amber-100 text-xs font-semibold flex items-center justify-between gap-3">
              <span>You must be logged in as a Participant to complete registration &amp; payment.</span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/auth?mode=register');
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-extrabold shrink-0"
              >
                Sign In / Sign Up
              </button>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-100 text-xs font-semibold">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Full Name *</label>
              <input
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder="Enter your full name"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Email Address *</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@college.edu"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Mobile Number *</label>
              <input
                required
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">College Name *</label>
              <input
                required
                value={form.college_name}
                onChange={(e) => setForm({ ...form, college_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Department *</label>
              <input
                required
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                placeholder="e.g. CSE / ECE / Visual Media"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Year of Study *</label>
                <select
                  value={form.year_of_study}
                  onChange={(e) => setForm({ ...form, year_of_study: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#160F30] border border-white/15 text-sm text-white"
                >
                  <option>1st Year</option>
                  <option>2nd Year</option>
                  <option>3rd Year</option>
                  <option>4th Year</option>
                  <option>PG / Research</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Participant Type</label>
                <select
                  value={form.participant_type}
                  onChange={(e) => setForm({ ...form, participant_type: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#160F30] border border-white/15 text-sm text-white"
                >
                  <option>College Student</option>
                  <option>External College</option>
                  <option>Kingston Hosteller</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Event Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setEventId('');
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#160F30] border border-white/15 text-sm text-white"
              >
                <option value="All">All Categories</option>
                <option value="Technical">Technical</option>
                <option value="Cultural">Cultural</option>
                <option value="Non-Technical">Non-Technical</option>
                <option value="Gaming">Gaming</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Select Event *</label>
              <select
                required
                value={eventId}
                onChange={(e) => {
                  const ev = events.find((x) => String(x.id) === e.target.value);
                  setEventId(e.target.value);
                  if (ev) {
                    setForm((prev) => ({
                      ...prev,
                      participation_mode: ev.participation_type || 'Individual',
                    }));
                  }
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#160F30] border border-white/15 text-sm text-white"
              >
                <option value="">-- Choose an event --</option>
                {filteredEvents.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title} (₹{ev.registration_fee})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedEvent && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-300">Participation Mode:</span>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, participation_mode: 'Individual' })}
                    className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${
                      form.participation_mode === 'Individual'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" /> Individual
                  </button>
                  {selectedEvent.max_team_members > 1 && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, participation_mode: 'Group' })}
                      className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${
                        form.participation_mode === 'Group'
                          ? 'bg-pink-600 text-white'
                          : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      <Users className="w-3.5 h-3.5" /> Group (Max {selectedEvent.max_team_members})
                    </button>
                  )}
                </div>
                <div className="text-xs text-amber-300 font-semibold">
                  {selectedEvent.available_slots} slots left · {selectedEvent.venue}
                </div>
              </div>

              {form.participation_mode === 'Group' && (
                <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-400/30 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-200 mb-1">Team Name *</label>
                    <input
                      required
                      value={form.team_name}
                      onChange={(e) => setForm({ ...form, team_name: e.target.value })}
                      placeholder="e.g. Kingston Titans"
                      className="w-full px-3.5 py-2 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300">
                        Additional Team Members (Up to {selectedEvent.max_team_members - 1} teammates)
                      </span>
                      {teamMembers.length < selectedEvent.max_team_members - 1 && (
                        <button
                          type="button"
                          onClick={() => setTeamMembers([...teamMembers, ''])}
                          className="text-xs font-bold text-yellow-300 flex items-center gap-1 hover:underline"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Member
                        </button>
                      )}
                    </div>
                    {teamMembers.map((member, idx) => (
                      <div key={idx} className="flex gap-2">
                        <input
                          value={member}
                          onChange={(e) => {
                            const copy = [...teamMembers];
                            copy[idx] = e.target.value;
                            setTeamMembers(copy);
                          }}
                          placeholder={`Teammate ${idx + 1} Full Name`}
                          className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
                        />
                        {teamMembers.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setTeamMembers(teamMembers.filter((_, i) => i !== idx))}
                            className="p-2 rounded-xl bg-rose-500/20 text-rose-300"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-900/60 to-pink-900/50 border border-white/15 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-300">Exact Event Registration Fee</div>
                  <div className="text-sm font-bold text-white">
                    {selectedEvent.title} ({selectedEvent.event_date})
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-300">Total Payable</div>
                  <div className="font-display font-black text-2xl text-yellow-300">
                    ₹{selectedEvent.registration_fee}
                  </div>
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !selectedEvent}
            className="w-full py-3.5 rounded-xl font-extrabold text-sm text-white fest-btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span>{submitting ? 'Submitting Registration...' : 'Proceed to Payment Gateway'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
