import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Download,
  Plus,
  Trash2,
  Megaphone,
  Calendar,
  UtensilsCrossed,
  Trophy,
  Users,
  CreditCard,
  Award,
  Upload,
  CheckCircle2,
} from 'lucide-react';
import { apiFetch } from '../../api';
import { useAuth } from '../../context/AuthContext';

const TABS = [
  { id: 'overview', label: 'Overview & Stats', icon: ShieldCheck },
  { id: 'events', label: 'Events & Fees', icon: Trophy },
  { id: 'registrations', label: 'Registrations & Payments', icon: CreditCard },
  { id: 'schedules', label: 'Schedules', icon: Calendar },
  { id: 'food', label: 'Food Court', icon: UtensilsCrossed },
  { id: 'announcements', label: 'Announcements & Media', icon: Megaphone },
  { id: 'results', label: 'Results & Certificates', icon: Award },
  { id: 'users', label: 'Users & Coordinators', icon: Users },
];

export default function AdminDashboard() {
  const { showToast } = useAuth();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState({});
  const [eventStats, setEventStats] = useState([]);
  const [events, setEvents] = useState([]);
  const [users, setUsers] = useState([]);
  const [coordinators, setCoordinators] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [stalls, setStalls] = useState([]);
  const [foodItems, setFoodItems] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [results, setResults] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [sponsors, setSponsors] = useState([]);
  const [gallery, setGallery] = useState([]);

  // Forms state
  const [newEvent, setNewEvent] = useState({
    title: '',
    category: 'Technical',
    description: '',
    rules: '1. Bring valid College ID.\n2. Follow coordinator instructions.',
    participation_type: 'Individual',
    max_team_members: 1,
    registration_fee: 150,
    prize_first: '₹5,000 + Trophy',
    prize_second: '₹3,000 + Medal',
    prize_third: '₹1,500 + Certificate',
    event_date: '2026-12-19',
    start_time: '11:00',
    end_time: '13:00',
    venue: 'Main Seminar Hall',
    coordinator_id: '',
    total_slots: 60,
    image_url: '/images/banners/banner-tech.jpg',
  });

  const [newSchedule, setNewSchedule] = useState({
    day_label: 'Day 1',
    event_date: '2026-12-18',
    session_slot: 'Morning',
    title: '',
    start_time: '09:00',
    end_time: '10:00',
    venue: 'Kingston Main Open-Air Stage',
    coordinator_name: 'Festival Committee',
    session_type: 'Competition',
    allow_overlap: false,
    description: '',
  });

  const [newFoodItem, setNewFoodItem] = useState({
    stall_id: 1,
    category: 'Snacks',
    name: '',
    description: '',
    price: 60,
    diet_type: 'Veg',
  });

  const [newAnn, setNewAnn] = useState({
    title: '',
    message: '',
    category: 'General',
    priority: 'Normal',
  });

  const [newCoord, setNewCoord] = useState({
    full_name: '',
    email: '',
    password: '',
    mobile: '',
    department: 'Events',
    designation: 'Event Coordinator',
  });

  const [certForm, setCertForm] = useState({
    registration_id: '',
    achievement: 'First Prize Winner',
    file: null,
  });

  const [newSponsor, setNewSponsor] = useState({
    name: '',
    tier: 'Gold Partner',
    tagline: '',
    website_url: 'https://example.com',
    logo_url: '/images/banners/banner-tech.jpg',
  });

  const [newGallery, setNewGallery] = useState({
    title: '',
    category: 'Memories',
    caption: '',
    image_url: '/images/gallery/gal-campus.jpg',
  });

  const loadAll = async () => {
    try {
      const [sRes, eRes, uRes, rRes, pRes, schRes, stRes, fiRes, annRes, resRes, certRes, spRes, galRes] =
        await Promise.all([
          apiFetch('/api/admin/stats'),
          apiFetch('/api/events'),
          apiFetch('/api/admin/users'),
          apiFetch('/api/admin/registrations'),
          apiFetch('/api/payments/all'),
          apiFetch('/api/schedules'),
          apiFetch('/api/food/stalls'),
          apiFetch('/api/food/items'),
          apiFetch('/api/announcements'),
          apiFetch('/api/results'),
          apiFetch('/api/results/certificates/all'),
          apiFetch('/api/admin/public/sponsors'),
          apiFetch('/api/admin/public/gallery'),
        ]);
      setStats(sRes.stats || {});
      setEventStats(sRes.eventStats || []);
      setEvents(eRes.events || []);
      const allUsers = uRes.users || [];
      setUsers(allUsers);
      setCoordinators(allUsers.filter((u) => u.role_name === 'coordinator'));
      setRegistrations(rRes.registrations || []);
      setPayments(pRes.payments || []);
      setSchedules(schRes.schedules || []);
      setStalls(stRes.stalls || []);
      setFoodItems(fiRes.items || []);
      setAnnouncements(annRes.announcements || []);
      setResults(resRes.results || []);
      setCertificates(certRes.certificates || []);
      setSponsors(spRes.sponsors || []);
      setGallery(galRes.gallery || []);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const exportCsv = async () => {
    try {
      const blob = await apiFetch('/api/registrations/export/csv');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'festober-participants-report.csv';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Participant Excel/CSV report downloaded!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleUploadImage = async (file, onDone) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    try {
      const res = await apiFetch('/api/admin/upload', { method: 'POST', body: fd });
      onDone(res.url);
      showToast('Image uploaded successfully!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const createEvent = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/events', { method: 'POST', body: newEvent });
      showToast('Event created!');
      setNewEvent({ ...newEvent, title: '', description: '' });
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const updateEventQuick = async (ev, patch) => {
    try {
      await apiFetch(`/api/events/${ev.id}`, { method: 'PUT', body: patch });
      showToast(`Updated ${ev.title}`);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteEvent = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    await apiFetch(`/api/events/${id}`, { method: 'DELETE' });
    showToast('Event deleted.');
    loadAll();
  };

  const createSchedule = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/schedules', { method: 'POST', body: newSchedule });
      showToast('Schedule entry added!');
      setNewSchedule({ ...newSchedule, title: '', description: '' });
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const createFoodItem = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/food/items', { method: 'POST', body: newFoodItem });
      showToast('Food item added to Food Zone!');
      setNewFoodItem({ ...newFoodItem, name: '', description: '' });
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleFoodAvailability = async (item) => {
    const next = item.availability_status === 'Available' ? 'Sold Out' : 'Available';
    await apiFetch(`/api/food/items/${item.id}`, {
      method: 'PUT',
      body: { availability_status: next },
    });
    showToast(`${item.name} marked as ${next}`);
    loadAll();
  };

  const publishAnnouncement = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/announcements', { method: 'POST', body: newAnn });
      showToast('Announcement published to Notification Centre!');
      setNewAnn({ title: '', message: '', category: 'General', priority: 'Normal' });
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const createCoordinator = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/coordinators', { method: 'POST', body: newCoord });
      showToast('Coordinator account created!');
      setNewCoord({ full_name: '', email: '', password: '', mobile: '', department: 'Events', designation: 'Event Coordinator' });
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const issueCertificate = async (e) => {
    e.preventDefault();
    if (!certForm.registration_id) {
      showToast('Select a registration first.', 'error');
      return;
    }
    const fd = new FormData();
    fd.append('registration_id', certForm.registration_id);
    fd.append('achievement', certForm.achievement);
    if (certForm.file) fd.append('file', certForm.file);
    try {
      await apiFetch('/api/results/certificates/issue', { method: 'POST', body: fd });
      showToast('Certificate issued to participant!');
      setCertForm({ registration_id: '', achievement: 'First Prize Winner', file: null });
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="glass-card rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-amber-600/35 via-pink-700/40 to-purple-800/50 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black uppercase">
            Administrator Command Center
          </span>
          <h1 className="font-display font-black text-3xl text-white mt-2">
            Kingston College FESTOBER Admin
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 mt-1">
            Complete control over events, coordinators, fees, payments, food court, schedules, announcements, sponsors, results &amp; certificates.
          </p>
        </div>
        <button
          onClick={exportCsv}
          className="px-5 py-3 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-xs sm:text-sm flex items-center gap-2 transition"
        >
          <Download className="w-4 h-4" /> Export Participant CSV / Excel
        </button>
      </div>

      {/* TAB BAR */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ${
                tab === t.id
                  ? 'fest-btn-primary text-white shadow-lg'
                  : 'bg-white/10 text-slate-300 hover:bg-white/20'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Users', val: stats.totalUsers || 0, color: 'from-purple-600 to-indigo-600' },
              { label: 'Participants', val: stats.participants || 0, color: 'from-pink-600 to-rose-500' },
              { label: 'Audience Accounts', val: stats.audience || 0, color: 'from-emerald-600 to-teal-500' },
              { label: 'Coordinators', val: stats.coordinators || 0, color: 'from-blue-600 to-cyan-500' },
              { label: 'Total Registrations', val: stats.totalRegistrations || 0, color: 'from-violet-600 to-purple-600' },
              { label: 'Confirmed Paid', val: stats.paidRegistrations || 0, color: 'from-green-600 to-emerald-500' },
              { label: 'Total Revenue (₹)', val: `₹${stats.totalRevenue || 0}`, color: 'from-amber-500 to-orange-500' },
              { label: 'Food Pre-Orders', val: stats.totalFoodOrders || 0, color: 'from-orange-600 to-pink-600' },
            ].map((card) => (
              <div key={card.label} className={`rounded-2xl p-4 bg-gradient-to-br ${card.color} border border-white/15 shadow-lg`}>
                <div className="font-display font-black text-2xl sm:text-3xl text-white">{card.val}</div>
                <div className="text-xs font-bold text-white/90 mt-0.5">{card.label}</div>
              </div>
            ))}
          </div>

          <div className="glass-card rounded-3xl p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-white">Event-Wise Registration Statistics</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-slate-400 border-b border-white/10">
                  <tr>
                    <th className="py-2.5 pr-4">Event</th>
                    <th className="py-2.5 pr-4">Category</th>
                    <th className="py-2.5 pr-4">Coordinator</th>
                    <th className="py-2.5 pr-4">Fee</th>
                    <th className="py-2.5 pr-4">Registrations</th>
                    <th className="py-2.5 pr-4">Paid</th>
                    <th className="py-2.5">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {eventStats.map((es) => (
                    <tr key={es.id}>
                      <td className="py-2.5 pr-4 font-bold text-white">{es.title}</td>
                      <td className="py-2.5 pr-4 text-pink-300">{es.category}</td>
                      <td className="py-2.5 pr-4 text-slate-300">{es.coordinator_name || 'Unassigned'}</td>
                      <td className="py-2.5 pr-4">₹{es.registration_fee}</td>
                      <td className="py-2.5 pr-4 font-bold">{es.registration_count} / {es.total_slots}</td>
                      <td className="py-2.5 pr-4 text-emerald-300 font-bold">{es.paid_count || 0}</td>
                      <td className="py-2.5 font-bold text-yellow-300">₹{es.revenue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* EVENTS TAB */}
      {tab === 'events' && (
        <div className="space-y-6">
          <form onSubmit={createEvent} className="glass-card rounded-3xl p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
              <Plus className="w-5 h-5 text-yellow-300" /> Add New Event
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                placeholder="Event Title *"
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
              />
              <select
                value={newEvent.category}
                onChange={(e) => setNewEvent({ ...newEvent, category: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-[#160F30] border border-white/15 text-sm text-white"
              >
                <option>Technical</option>
                <option>Cultural</option>
                <option>Non-Technical</option>
                <option>Gaming</option>
              </select>
              <select
                value={newEvent.coordinator_id}
                onChange={(e) => setNewEvent({ ...newEvent, coordinator_id: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-[#160F30] border border-white/15 text-sm text-white"
              >
                <option value="">Assign Coordinator...</option>
                {coordinators.map((c) => (
                  <option key={c.id} value={c.id}>{c.full_name} ({c.department})</option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Fee (INR)"
                value={newEvent.registration_fee}
                onChange={(e) => setNewEvent({ ...newEvent, registration_fee: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
              />
              <input
                type="date"
                value={newEvent.event_date}
                onChange={(e) => setNewEvent({ ...newEvent, event_date: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
              />
              <input
                placeholder="Venue *"
                value={newEvent.venue}
                onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
              />
            </div>
            <textarea
              required
              rows={2}
              placeholder="Event Description *"
              value={newEvent.description}
              onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
            />
            <div className="flex flex-wrap items-center gap-3">
              <label className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-bold cursor-pointer flex items-center gap-1.5">
                <Upload className="w-4 h-4 text-amber-300" /> Upload Poster Image
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleUploadImage(e.target.files[0], (url) => setNewEvent({ ...newEvent, image_url: url }))
                  }
                />
              </label>
              <span className="text-xs text-slate-400">{newEvent.image_url}</span>
              <button type="submit" className="ml-auto px-6 py-2.5 rounded-xl fest-btn-primary text-xs font-extrabold">
                Create Event
              </button>
            </div>
          </form>

          <div className="glass-card rounded-3xl p-6 space-y-3">
            <h3 className="font-display font-bold text-xl text-white">Manage Existing Events ({events.length})</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-slate-400 border-b border-white/10">
                  <tr>
                    <th className="py-2 pr-3">Event</th>
                    <th className="py-2 pr-3">Fee (₹)</th>
                    <th className="py-2 pr-3">Coordinator</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {events.map((ev) => (
                    <tr key={ev.id}>
                      <td className="py-2.5 pr-3 font-bold text-white">{ev.title}</td>
                      <td className="py-2.5 pr-3">
                        <input
                          type="number"
                          defaultValue={ev.registration_fee}
                          onBlur={(e) => {
                            if (Number(e.target.value) !== ev.registration_fee) {
                              updateEventQuick(ev, { registration_fee: Number(e.target.value) });
                            }
                          }}
                          className="w-20 px-2 py-1 rounded bg-black/30 border border-white/15 text-yellow-300 font-bold"
                        />
                      </td>
                      <td className="py-2.5 pr-3">
                        <select
                          value={ev.coordinator_id || ''}
                          onChange={(e) => updateEventQuick(ev, { coordinator_id: Number(e.target.value) })}
                          className="px-2 py-1 rounded bg-[#160F30] border border-white/15 text-white"
                        >
                          <option value="">Unassigned</option>
                          {coordinators.map((c) => (
                            <option key={c.id} value={c.id}>{c.full_name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 pr-3">
                        <select
                          value={ev.status}
                          onChange={(e) => updateEventQuick(ev, { status: e.target.value })}
                          className="px-2 py-1 rounded bg-[#160F30] border border-white/15 text-white"
                        >
                          <option>Upcoming</option>
                          <option>Ongoing</option>
                          <option>Completed</option>
                        </select>
                      </td>
                      <td className="py-2.5">
                        <button
                          onClick={() => deleteEvent(ev.id)}
                          className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/35"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* REGISTRATIONS & PAYMENTS */}
      {tab === 'registrations' && (
        <div className="space-y-6">
          <div className="glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl text-white">All Participant Registrations ({registrations.length})</h2>
              <button onClick={exportCsv} className="px-4 py-2 rounded-xl bg-emerald-400 text-slate-950 font-extrabold text-xs">
                Export CSV
              </button>
            </div>
            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-slate-400 border-b border-white/10">
                  <tr>
                    <th className="py-2 pr-3">Reg ID</th>
                    <th className="py-2 pr-3">Participant</th>
                    <th className="py-2 pr-3">Event</th>
                    <th className="py-2 pr-3">College</th>
                    <th className="py-2 pr-3">Fee</th>
                    <th className="py-2 pr-3">Payment</th>
                    <th className="py-2">Transaction ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {registrations.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 pr-3 font-mono text-amber-300">{r.registration_code}</td>
                      <td className="py-2.5 pr-3 font-bold text-white">{r.full_name}</td>
                      <td className="py-2.5 pr-3">{r.event_title}</td>
                      <td className="py-2.5 pr-3 text-slate-300">{r.college_name}</td>
                      <td className="py-2.5 pr-3">₹{r.fee_amount}</td>
                      <td className="py-2.5 pr-3 font-bold text-emerald-300">{r.payment_status}</td>
                      <td className="py-2.5 font-mono text-slate-300">{r.transaction_id || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="glass-card rounded-3xl p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-white">Payment Gateway Logs ({payments.length})</h2>
            <div className="overflow-x-auto max-h-80 overflow-y-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-slate-400 border-b border-white/10">
                  <tr>
                    <th className="py-2 pr-3">Order ID</th>
                    <th className="py-2 pr-3">Payer</th>
                    <th className="py-2 pr-3">Item</th>
                    <th className="py-2 pr-3">Amount</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Txn ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2 pr-3 font-mono">{p.gateway_order_id}</td>
                      <td className="py-2 pr-3 font-bold text-white">{p.payer_name}</td>
                      <td className="py-2 pr-3">{p.event_title || p.order_code}</td>
                      <td className="py-2 pr-3 text-yellow-300 font-bold">₹{p.amount}</td>
                      <td className="py-2 pr-3 font-bold">{p.status}</td>
                      <td className="py-2 font-mono">{p.transaction_id || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SCHEDULES TAB */}
      {tab === 'schedules' && (
        <div className="space-y-6">
          <form onSubmit={createSchedule} className="glass-card rounded-3xl p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-white">Add Festival Schedule Slot (Overlap Protected)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <select
                value={newSchedule.day_label}
                onChange={(e) => setNewSchedule({ ...newSchedule, day_label: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-[#160F30] border border-white/15 text-xs text-white"
              >
                <option>Day 1</option>
                <option>Day 2</option>
                <option>Day 3</option>
              </select>
              <input
                type="date"
                value={newSchedule.event_date}
                onChange={(e) => setNewSchedule({ ...newSchedule, event_date: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
              />
              <select
                value={newSchedule.session_slot}
                onChange={(e) => setNewSchedule({ ...newSchedule, session_slot: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-[#160F30] border border-white/15 text-xs text-white"
              >
                <option>Morning</option>
                <option>Afternoon</option>
                <option>Evening</option>
              </select>
              <select
                value={newSchedule.session_type}
                onChange={(e) => setNewSchedule({ ...newSchedule, session_type: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-[#160F30] border border-white/15 text-xs text-white"
              >
                <option>Competition</option>
                <option>Ceremony</option>
                <option>Special Performance</option>
              </select>
              <input
                required
                placeholder="Session / Event Title *"
                value={newSchedule.title}
                onChange={(e) => setNewSchedule({ ...newSchedule, title: e.target.value })}
                className="sm:col-span-2 px-3 py-2.5 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
              />
              <input
                type="time"
                value={newSchedule.start_time}
                onChange={(e) => setNewSchedule({ ...newSchedule, start_time: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
              />
              <input
                type="time"
                value={newSchedule.end_time}
                onChange={(e) => setNewSchedule({ ...newSchedule, end_time: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
              />
              <input
                required
                placeholder="Venue *"
                value={newSchedule.venue}
                onChange={(e) => setNewSchedule({ ...newSchedule, venue: e.target.value })}
                className="sm:col-span-2 px-3 py-2.5 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
              />
              <label className="flex items-center gap-2 text-xs text-amber-300 font-semibold">
                <input
                  type="checkbox"
                  checked={newSchedule.allow_overlap}
                  onChange={(e) => setNewSchedule({ ...newSchedule, allow_overlap: e.target.checked })}
                />
                Allow Venue Overlap
              </label>
              <button type="submit" className="px-4 py-2.5 rounded-xl fest-btn-primary text-xs font-extrabold">
                Add to Timetable
              </button>
            </div>
          </form>

          <div className="glass-card rounded-3xl p-6 space-y-2 max-h-96 overflow-y-auto">
            {schedules.map((s) => (
              <div key={s.id} className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-amber-300">{s.day_label}</span> ·{' '}
                  <strong className="text-white">{s.title}</strong> ({s.start_time}–{s.end_time} @ {s.venue})
                </div>
                <button
                  onClick={async () => {
                    await apiFetch(`/api/schedules/${s.id}`, { method: 'DELETE' });
                    loadAll();
                  }}
                  className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FOOD COURT TAB */}
      {tab === 'food' && (
        <div className="space-y-6">
          <form onSubmit={createFoodItem} className="glass-card rounded-3xl p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-white">Add Food Menu Item</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={newFoodItem.stall_id}
                onChange={(e) => setNewFoodItem({ ...newFoodItem, stall_id: Number(e.target.value) })}
                className="px-3 py-2.5 rounded-xl bg-[#160F30] border border-white/15 text-xs text-white"
              >
                {stalls.map((st) => (
                  <option key={st.id} value={st.id}>{st.name}</option>
                ))}
              </select>
              <select
                value={newFoodItem.category}
                onChange={(e) => setNewFoodItem({ ...newFoodItem, category: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-[#160F30] border border-white/15 text-xs text-white"
              >
                <option>South Indian Foods</option>
                <option>Fast Foods</option>
                <option>Snacks</option>
                <option>Beverages</option>
                <option>Special Foods</option>
              </select>
              <input
                required
                placeholder="Food Item Name *"
                value={newFoodItem.name}
                onChange={(e) => setNewFoodItem({ ...newFoodItem, name: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
              />
              <input
                type="number"
                required
                placeholder="Price (INR)"
                value={newFoodItem.price}
                onChange={(e) => setNewFoodItem({ ...newFoodItem, price: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
              />
              <select
                value={newFoodItem.diet_type}
                onChange={(e) => setNewFoodItem({ ...newFoodItem, diet_type: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-[#160F30] border border-white/15 text-xs text-white"
              >
                <option>Veg</option>
                <option>Non-Veg</option>
              </select>
              <button type="submit" className="px-4 py-2.5 rounded-xl fest-btn-primary text-xs font-extrabold">
                Add Food Item
              </button>
            </div>
          </form>

          <div className="glass-card rounded-3xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {foodItems.map((fi) => (
              <div key={fi.id} className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-bold text-white">{fi.name}</div>
                  <div className="text-amber-300">₹{fi.price} · {fi.stall_name}</div>
                </div>
                <button
                  onClick={() => toggleFoodAvailability(fi)}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[10px] ${
                    fi.availability_status === 'Available'
                      ? 'bg-emerald-500/25 text-emerald-300'
                      : 'bg-rose-500/25 text-rose-300'
                  }`}
                >
                  {fi.availability_status}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ANNOUNCEMENTS, SPONSORS & GALLERY TAB */}
      {tab === 'announcements' && (
        <div className="space-y-6">
          <form onSubmit={publishAnnouncement} className="glass-card rounded-3xl p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-white">Publish Festival Announcement</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                placeholder="Announcement Title *"
                value={newAnn.title}
                onChange={(e) => setNewAnn({ ...newAnn, title: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
              />
              <select
                value={newAnn.category}
                onChange={(e) => setNewAnn({ ...newAnn, category: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-[#160F30] border border-white/15 text-xs text-white"
              >
                <option>Registration</option>
                <option>Schedule Change</option>
                <option>Venue Change</option>
                <option>Special Guest</option>
                <option>Food Update</option>
                <option>Results</option>
                <option>Emergency</option>
              </select>
              <select
                value={newAnn.priority}
                onChange={(e) => setNewAnn({ ...newAnn, priority: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-[#160F30] border border-white/15 text-xs text-white"
              >
                <option>Normal</option>
                <option>Urgent</option>
              </select>
            </div>
            <textarea
              required
              rows={2}
              placeholder="Announcement details..."
              value={newAnn.message}
              onChange={(e) => setNewAnn({ ...newAnn, message: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
            />
            <button type="submit" className="px-5 py-2.5 rounded-xl fest-btn-primary text-xs font-extrabold">
              Publish Announcement
            </button>
          </form>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await apiFetch('/api/admin/sponsors', { method: 'POST', body: newSponsor });
                showToast('Sponsor added!');
                setNewSponsor({ ...newSponsor, name: '', tagline: '' });
                loadAll();
              }}
              className="glass-card rounded-3xl p-6 space-y-3"
            >
              <h3 className="font-display font-bold text-lg text-white">Add Sponsor</h3>
              <input
                required
                placeholder="Sponsor Name *"
                value={newSponsor.name}
                onChange={(e) => setNewSponsor({ ...newSponsor, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
              />
              <input
                required
                placeholder="Tier (e.g. Title / Gold Partner)"
                value={newSponsor.tier}
                onChange={(e) => setNewSponsor({ ...newSponsor, tier: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
              />
              <input
                required
                placeholder="Website URL"
                value={newSponsor.website_url}
                onChange={(e) => setNewSponsor({ ...newSponsor, website_url: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
              />
              <div className="flex items-center gap-2">
                <label className="px-3 py-2 rounded-xl bg-white/10 text-xs font-bold cursor-pointer">
                  Upload Logo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleUploadImage(e.target.files[0], (url) => setNewSponsor({ ...newSponsor, logo_url: url }))
                    }
                  />
                </label>
                <button type="submit" className="ml-auto px-4 py-2 rounded-xl fest-btn-secondary text-xs font-bold">
                  Save Sponsor ({sponsors.length})
                </button>
              </div>
            </form>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await apiFetch('/api/admin/gallery', { method: 'POST', body: newGallery });
                showToast('Gallery photo added!');
                setNewGallery({ ...newGallery, title: '', caption: '' });
                loadAll();
              }}
              className="glass-card rounded-3xl p-6 space-y-3"
            >
              <h3 className="font-display font-bold text-lg text-white">Upload Gallery Photo / Banner</h3>
              <input
                required
                placeholder="Photo Title *"
                value={newGallery.title}
                onChange={(e) => setNewGallery({ ...newGallery, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
              />
              <select
                value={newGallery.category}
                onChange={(e) => setNewGallery({ ...newGallery, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#160F30] border border-white/15 text-xs text-white"
              >
                <option>Dance</option>
                <option>Singing</option>
                <option>Fashion Show</option>
                <option>Gaming</option>
                <option>Food Stalls</option>
                <option>Audience Celebrations</option>
                <option>Memories</option>
              </select>
              <div className="flex items-center gap-2">
                <label className="px-3 py-2 rounded-xl bg-white/10 text-xs font-bold cursor-pointer">
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleUploadImage(e.target.files[0], (url) => setNewGallery({ ...newGallery, image_url: url }))
                    }
                  />
                </label>
                <button type="submit" className="ml-auto px-4 py-2 rounded-xl fest-btn-primary text-xs font-bold">
                  Add to Gallery ({gallery.length})
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RESULTS & CERTIFICATES TAB */}
      {tab === 'results' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card rounded-3xl p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-white">Submitted Results &amp; Publishing</h2>
            <div className="space-y-3">
              {results.map((res) => (
                <div key={res.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-base text-white">{res.event_title}</span>
                    <button
                      onClick={async () => {
                        await apiFetch(`/api/results/${res.id}/publish`, {
                          method: 'PATCH',
                          body: { is_published: !res.is_published },
                        });
                        showToast(res.is_published ? 'Unpublished' : 'Published to Results page!');
                        loadAll();
                      }}
                      className={`px-3 py-1 rounded-full font-black text-[10px] flex items-center gap-1 ${
                        res.is_published ? 'bg-emerald-500 text-slate-950' : 'bg-amber-400 text-slate-950'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      {res.is_published ? 'Published' : 'Click to Publish'}
                    </button>
                  </div>
                  <div className="text-slate-300">
                    🥇 {res.first_prize_winner} · 🥈 {res.second_prize_winner} · 🥉 {res.third_prize_winner}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={issueCertificate} className="glass-card rounded-3xl p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-white">Issue / Upload Participant Certificate</h2>
            <select
              required
              value={certForm.registration_id}
              onChange={(e) => setCertForm({ ...certForm, registration_id: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#160F30] border border-white/15 text-xs text-white"
            >
              <option value="">-- Select Confirmed Participant --</option>
              {registrations.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.full_name} — {r.event_title} ({r.registration_code})
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Achievement (e.g. First Prize Winner / Merit / Participation)"
              value={certForm.achievement}
              onChange={(e) => setCertForm({ ...certForm, achievement: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
            />
            <label className="block px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-xs cursor-pointer">
              Optional Certificate File (PDF/Image): {certForm.file?.name || 'Auto-generate Digital Certificate'}
              <input
                type="file"
                className="hidden"
                onChange={(e) => setCertForm({ ...certForm, file: e.target.files[0] })}
              />
            </label>
            <button type="submit" className="w-full py-3 rounded-xl fest-btn-primary text-xs font-extrabold">
              Issue Certificate ({certificates.length} issued)
            </button>
          </form>
        </div>
      )}

      {/* USERS & COORDINATORS TAB */}
      {tab === 'users' && (
        <div className="space-y-6">
          <form onSubmit={createCoordinator} className="glass-card rounded-3xl p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-white">Create Event Coordinator Account</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                placeholder="Full Name *"
                value={newCoord.full_name}
                onChange={(e) => setNewCoord({ ...newCoord, full_name: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
              />
              <input
                required
                type="email"
                placeholder="Email *"
                value={newCoord.email}
                onChange={(e) => setNewCoord({ ...newCoord, email: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
              />
              <input
                required
                type="password"
                placeholder="Password *"
                value={newCoord.password}
                onChange={(e) => setNewCoord({ ...newCoord, password: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
              />
              <input
                placeholder="Mobile"
                value={newCoord.mobile}
                onChange={(e) => setNewCoord({ ...newCoord, mobile: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
              />
              <input
                placeholder="Department"
                value={newCoord.department}
                onChange={(e) => setNewCoord({ ...newCoord, department: e.target.value })}
                className="px-3 py-2.5 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
              />
              <button type="submit" className="px-4 py-2.5 rounded-xl fest-btn-secondary text-xs font-extrabold">
                Create Coordinator
              </button>
            </div>
          </form>

          <div className="glass-card rounded-3xl p-6 space-y-3">
            <h3 className="font-display font-bold text-xl text-white">All System Users ({users.length})</h3>
            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-slate-400 border-b border-white/10">
                  <tr>
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 pr-3">Email</th>
                    <th className="py-2 pr-3">Role</th>
                    <th className="py-2 pr-3">College</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2.5 pr-3 font-bold text-white">{u.full_name}</td>
                      <td className="py-2.5 pr-3 text-slate-300">{u.email}</td>
                      <td className="py-2.5 pr-3 uppercase font-black text-amber-300">{u.role_name}</td>
                      <td className="py-2.5 pr-3 text-slate-300">{u.college_name}</td>
                      <td className="py-2.5">
                        <button
                          onClick={async () => {
                            await apiFetch(`/api/admin/users/${u.id}/toggle`, { method: 'PATCH' });
                            loadAll();
                          }}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                            u.is_active ? 'bg-emerald-500/25 text-emerald-300' : 'bg-rose-500/25 text-rose-300'
                          }`}
                        >
                          {u.is_active ? 'Active' : 'Disabled'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
