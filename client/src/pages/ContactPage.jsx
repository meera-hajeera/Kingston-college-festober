import { useState } from 'react';
import { MapPin, Mail, Phone, Send, ChevronDown, Users } from 'lucide-react';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';

const COMMITTEE = [
  { name: 'Dr. Kavitha Raman', role: 'Festival Convener & Admin', dept: 'Management', phone: '+91 98400 11223', email: 'admin@kingston.edu' },
  { name: 'Priya Nair', role: 'Technical Events Coordinator', dept: 'Computer Science', phone: '+91 98765 43201', email: 'priya.coord@kingston.edu' },
  { name: 'Arjun Menon', role: 'Cultural Stage Coordinator', dept: 'Performing Arts', phone: '+91 98765 43202', email: 'arjun.coord@kingston.edu' },
  { name: 'Sneha Kapoor', role: 'Non-Technical & Creative Lead', dept: 'Visual Media', phone: '+91 98765 43203', email: 'sneha.coord@kingston.edu' },
  { name: 'Rahul Verma', role: 'Gaming & Esports Coordinator', dept: 'IT & Esports', phone: '+91 98765 43204', email: 'rahul.coord@kingston.edu' },
];

const FAQS = [
  {
    q: 'Can students from other colleges participate in FESTOBER 2026?',
    a: 'Yes! FESTOBER is open to both Kingston College students and external college students. Select "External College" in the Registration Form and bring your valid College ID on event day.',
  },
  {
    q: 'When is my registration confirmed?',
    a: 'Your registration gets a unique Registration ID immediately, and your participation status becomes confirmed (Paid) only after the online payment gateway verifies your transaction.',
  },
  {
    q: 'Are meals free for participants and audience members?',
    a: 'Meals at the Food Zone stalls are paid (with a 15% combo discount for registered participants). Only duty-shift volunteers, assigned coordinators, and special guests receive complimentary hospitality meals as listed in Food Zone.',
  },
  {
    q: 'How do I download my registration pass and certificates?',
    a: 'Log in to your Participant Dashboard to print or save your Entry Pass anytime. Once results are published and certificates are issued by Admin, they appear directly in your dashboard.',
  },
];

export default function ContactPage() {
  const { showToast } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await apiFetch('/api/contact', { method: 'POST', body: form });
      showToast(res.message);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="glass-card rounded-3xl p-7 sm:p-9 bg-gradient-to-r from-blue-800/45 via-purple-800/45 to-pink-700/40">
        <span className="text-xs font-extrabold uppercase tracking-widest text-yellow-300">
          Kingston College Support Desk
        </span>
        <h1 className="font-display font-black text-3xl sm:text-5xl text-white mt-1">
          Contact, Committee &amp; FAQs
        </h1>
        <p className="text-sm text-slate-200 mt-2">
          Reach out to our organizing committee, category coordinators, or drop an inquiry below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* ADDRESS & COMMITTEE */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card rounded-3xl p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-white">Kingston College Campus</h2>
            <div className="space-y-3 text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-pink-400 shrink-0 mt-0.5" />
                <span>
                  Kingston College Campus, Innovation Avenue, Vellore – Chennai Highway, Tamil Nadu 632059
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-yellow-300 shrink-0" />
                <span>festober@kingston.edu</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-blue-400 shrink-0" />
                <span>+91 98400 11223</span>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-orange-500 text-xs font-extrabold text-white flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg> @kingston_festober
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-xs font-extrabold text-white flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg> KingstonFestober
              </a>
            </div>
          </div>

          <div className="glass-card rounded-3xl p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-300" /> Organizing Committee
            </h2>
            <div className="space-y-3">
              {COMMITTEE.map((c) => (
                <div key={c.email} className="p-3 rounded-2xl bg-white/5 border border-white/10 text-xs">
                  <div className="flex items-center justify-between font-bold text-white">
                    <span>{c.name}</span>
                    <span className="text-amber-300">{c.dept}</span>
                  </div>
                  <div className="text-pink-300 font-semibold mt-0.5">{c.role}</div>
                  <div className="text-slate-400 mt-1">
                    {c.phone} · {c.email}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CONTACT FORM + FAQS */}
        <div className="lg:col-span-7 space-y-6">
          <form onSubmit={handleSubmit} className="glass-card rounded-3xl p-6 sm:p-8 space-y-4">
            <h2 className="font-display font-bold text-2xl text-white">Send a Message</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                placeholder="Your Full Name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="px-4 py-3 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
              />
              <input
                required
                type="email"
                placeholder="Email Address *"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="px-4 py-3 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
              />
              <input
                placeholder="Mobile Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="px-4 py-3 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
              />
              <input
                required
                placeholder="Subject *"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="px-4 py-3 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
              />
            </div>
            <textarea
              required
              rows={4}
              placeholder="Write your question about events, registrations, accommodation, or sponsorships... *"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/15 text-sm text-white"
            />
            <button
              type="submit"
              disabled={sending}
              className="px-7 py-3.5 rounded-xl fest-btn-primary text-sm font-extrabold text-white flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>{sending ? 'Sending...' : 'Send Message'}</span>
            </button>
          </form>

          <div className="glass-card rounded-3xl p-6 space-y-3">
            <h2 className="font-display font-bold text-xl text-white">Frequently Asked Questions</h2>
            {FAQS.map((item, idx) => (
              <div key={idx} className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full p-4 text-left font-bold text-sm text-white flex items-center justify-between gap-3"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-amber-300 transition ${openFaq === idx ? 'rotate-180' : ''}`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="px-4 pb-4 text-xs text-slate-300 leading-relaxed">{item.a}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
