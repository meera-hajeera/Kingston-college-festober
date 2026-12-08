import { useEffect, useState } from 'react';
import {
  Ticket,
  CreditCard,
  Award,
  Bell,
  Calendar,
  MapPin,
  Clock,
  CheckCircle2,
  Printer,
  PlusCircle,
} from 'lucide-react';
import { apiFetch } from '../../api';
import { useAuth } from '../../context/AuthContext';
import PaymentModal from '../../components/PaymentModal';
import RegistrationModal from '../../components/RegistrationModal';
import { PrintablePassModal, CertificateModal } from '../../components/PassAndCertModals';

export default function ParticipantDashboard() {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [payTarget, setPayTarget] = useState(null);
  const [passTarget, setPassTarget] = useState(null);
  const [certTarget, setCertTarget] = useState(null);
  const [showNewReg, setShowNewReg] = useState(false);

  const loadData = () => {
    apiFetch('/api/registrations/my').then((r) => setRegistrations(r.registrations || [])).catch(() => {});
    apiFetch('/api/payments/my').then((r) => setPayments(r.payments || [])).catch(() => {});
    apiFetch('/api/results/certificates/my').then((r) => setCertificates(r.certificates || [])).catch(() => {});
    apiFetch('/api/announcements').then((r) => setAnnouncements(r.announcements || [])).catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="glass-card rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-purple-800/50 via-pink-700/40 to-orange-600/35 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 rounded-full bg-pink-500 text-xs font-black uppercase">
            Participant Portal
          </span>
          <h1 className="font-display font-black text-3xl text-white mt-2">
            Welcome, {user?.full_name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 mt-1">
            {user?.college_name} · {user?.department} · {user?.email}
          </p>
        </div>
        <button
          onClick={() => setShowNewReg(true)}
          className="px-5 py-3 rounded-2xl fest-btn-primary text-sm font-extrabold text-white flex items-center gap-2"
        >
          <PlusCircle className="w-4 h-4" /> Register for Another Event
        </button>
      </div>

      {/* METRICS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Registered Events', value: registrations.length, color: 'from-purple-600 to-indigo-600' },
          {
            label: 'Confirmed Paid',
            value: registrations.filter((r) => r.payment_status === 'Paid').length,
            color: 'from-emerald-600 to-teal-600',
          },
          {
            label: 'Pending Payments',
            value: registrations.filter((r) => r.payment_status === 'Pending').length,
            color: 'from-orange-500 to-amber-500',
          },
          { label: 'Certificates Earned', value: certificates.length, color: 'from-pink-600 to-rose-500' },
        ].map((m) => (
          <div key={m.label} className={`rounded-2xl p-4 bg-gradient-to-br ${m.color} shadow-lg border border-white/15`}>
            <div className="font-display font-black text-3xl text-white">{m.value}</div>
            <div className="text-xs font-bold text-white/90 mt-0.5">{m.label}</div>
          </div>
        ))}
      </div>

      {/* REGISTERED EVENTS */}
      <section className="glass-card rounded-3xl p-6 space-y-4">
        <h2 className="font-display font-bold text-2xl text-white flex items-center gap-2">
          <Ticket className="w-5 h-5 text-yellow-300" /> My Event Registrations &amp; Passes
        </h2>

        {registrations.length === 0 ? (
          <p className="text-sm text-slate-300 py-6">
            You have not registered for any events yet. Click “Register for Another Event” above to begin!
          </p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {registrations.map((reg) => (
              <div key={reg.id} className="p-5 rounded-2xl bg-white/5 border border-white/15 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono font-bold text-amber-300">
                      ID: {reg.registration_code}
                    </div>
                    <h3 className="font-display font-bold text-lg text-white">{reg.event_title}</h3>
                    <div className="text-xs text-slate-300">
                      {reg.participation_mode}
                      {reg.team_name ? ` · Team: ${reg.team_name}` : ''}
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                        reg.payment_status === 'Paid'
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-amber-400 text-slate-950'
                      }`}
                    >
                      {reg.payment_status} (₹{reg.fee_amount})
                    </span>
                    <div className="text-[11px] font-bold text-blue-300">{reg.check_in_status}</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-300 bg-black/25 p-3 rounded-xl">
                  <div className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-pink-400" /> {reg.event_date}</div>
                  <div className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-yellow-300" /> {reg.start_time}</div>
                  <div className="flex items-center gap-1 truncate"><MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0" /> {reg.venue}</div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {reg.payment_status !== 'Paid' && (
                    <button
                      onClick={() => setPayTarget(reg)}
                      className="flex-1 py-2.5 rounded-xl fest-btn-primary text-xs font-extrabold text-white"
                    >
                      Complete Payment (₹{reg.fee_amount})
                    </button>
                  )}
                  <button
                    onClick={() => setPassTarget(reg)}
                    className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white flex items-center justify-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5 text-yellow-300" /> Download Confirmation Pass
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CERTIFICATES */}
        <section className="lg:col-span-6 glass-card rounded-3xl p-6 space-y-4">
          <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-300" /> My Certificates
          </h2>
          {certificates.length === 0 ? (
            <p className="text-xs text-slate-400">
              Certificates will appear here after the event when uploaded/issued by Admin.
            </p>
          ) : (
            <div className="space-y-3">
              {certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/30 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-mono text-amber-300">{cert.certificate_code}</div>
                    <div className="font-bold text-sm text-white">{cert.event_title}</div>
                    <div className="text-xs text-emerald-300">{cert.achievement}</div>
                  </div>
                  <button
                    onClick={() => setCertTarget(cert)}
                    className="px-3.5 py-2 rounded-xl bg-yellow-400 text-slate-950 font-extrabold text-xs"
                  >
                    Download
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ANNOUNCEMENTS & NOTIFICATIONS */}
        <section className="lg:col-span-6 glass-card rounded-3xl p-6 space-y-4">
          <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-pink-400" /> Announcements &amp; Notifications
          </h2>
          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {announcements.map((a) => (
              <div key={a.id} className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-yellow-300">{a.title}</span>
                  <span className="px-2 py-0.5 rounded bg-purple-600/40 text-[10px] font-bold">{a.category}</span>
                </div>
                <p className="text-slate-300">{a.message}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* PAYMENT HISTORY */}
      <section className="glass-card rounded-3xl p-6 space-y-4">
        <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-blue-400" /> Payment History
        </h2>
        {payments.length === 0 ? (
          <p className="text-xs text-slate-400">No payment transactions recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-slate-400 border-b border-white/10">
                <tr>
                  <th className="py-2.5 pr-4">Order ID</th>
                  <th className="py-2.5 pr-4">Transaction ID</th>
                  <th className="py-2.5 pr-4">Item / Event</th>
                  <th className="py-2.5 pr-4">Amount</th>
                  <th className="py-2.5 pr-4">Method</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4 font-mono text-slate-300">{p.gateway_order_id}</td>
                    <td className="py-3 pr-4 font-mono text-white">{p.transaction_id || '-'}</td>
                    <td className="py-3 pr-4 font-semibold">{p.event_title || p.order_code || 'Festival'}</td>
                    <td className="py-3 pr-4 font-bold text-yellow-300">₹{p.amount}</td>
                    <td className="py-3 pr-4 text-slate-300">{p.payment_method}</td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                          p.status === 'Successful'
                            ? 'bg-emerald-500/25 text-emerald-300'
                            : p.status === 'Failed'
                            ? 'bg-rose-500/25 text-rose-300'
                            : 'bg-amber-500/25 text-amber-300'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {payTarget && (
        <PaymentModal
          isOpen={true}
          onClose={() => {
            setPayTarget(null);
            loadData();
          }}
          registrationId={payTarget.id}
          title={payTarget.event_title}
          referenceCode={payTarget.registration_code}
          amount={payTarget.fee_amount}
          onSuccess={loadData}
        />
      )}

      <RegistrationModal
        isOpen={showNewReg}
        onClose={() => {
          setShowNewReg(false);
          loadData();
        }}
        onRegistered={loadData}
      />

      <PrintablePassModal registration={passTarget} onClose={() => setPassTarget(null)} />
      <CertificateModal certificate={certTarget} onClose={() => setCertTarget(null)} />
    </div>
  );
}
