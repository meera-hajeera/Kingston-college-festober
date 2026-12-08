import { X, Printer, Award, CheckCircle2, Calendar, MapPin, Clock } from 'lucide-react';

export function PrintablePassModal({ registration, onClose }) {
  if (!registration) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-lg rounded-3xl bg-white text-slate-900 overflow-hidden shadow-2xl">
        <div className="bg-gradient-to-r from-purple-700 via-pink-600 to-orange-500 p-5 text-white flex items-center justify-between no-print">
          <div className="font-display font-bold text-lg">FESTOBER Entry &amp; Confirmation Pass</div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-xl bg-white text-slate-900 font-bold text-xs flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" /> Print / Save PDF
            </button>
            <button onClick={onClose} className="p-1.5 rounded-xl bg-white/20">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5 border-4 border-purple-600 m-3 rounded-2xl">
          <div className="flex items-start justify-between border-b border-slate-200 pb-4">
            <div>
              <div className="text-xs font-black uppercase tracking-widest text-purple-600">
                Kingston College · Official Pass
              </div>
              <h3 className="font-display font-black text-2xl text-slate-900">FESTOBER 2026</h3>
              <p className="text-xs text-slate-500">One Campus. Endless Talents. Unforgettable Memories.</p>
            </div>
            <div className="text-right">
              <div className="text-[11px] font-bold text-slate-400">REGISTRATION ID</div>
              <div className="font-mono font-black text-base text-pink-600">
                {registration.registration_code}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <div className="text-xs text-slate-400">Participant</div>
              <div className="font-bold">{registration.full_name}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400">College &amp; Dept</div>
              <div className="font-semibold">
                {registration.college_name} · {registration.department}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Event</div>
              <div className="font-bold text-purple-700">{registration.event_title}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Participation</div>
              <div className="font-semibold">
                {registration.participation_mode}
                {registration.team_name ? ` (${registration.team_name})` : ''}
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-100 grid grid-cols-3 gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-purple-600" />
              <span className="font-semibold">{registration.event_date}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-pink-600" />
              <span className="font-semibold">
                {registration.start_time} – {registration.end_time}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-orange-600" />
              <span className="font-semibold">{registration.venue}</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                Payment: {registration.payment_status} (₹{registration.fee_amount})
              </span>
            </div>
            <div className="font-mono text-slate-500">
              Txn: {registration.transaction_id || 'Pending'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CertificateModal({ certificate, onClose }) {
  if (!certificate) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-2xl rounded-3xl bg-white text-slate-900 overflow-hidden shadow-2xl">
        <div className="bg-gradient-to-r from-blue-700 via-purple-700 to-pink-600 p-4 text-white flex items-center justify-between no-print">
          <div className="font-display font-bold">Official FESTOBER Certificate</div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-xl bg-yellow-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" /> Download / Print Certificate
            </button>
            <button onClick={onClose} className="p-1.5 rounded-xl bg-white/20">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-8 sm:p-10 text-center border-[10px] border-double border-purple-700 m-4 rounded-2xl bg-gradient-to-br from-amber-50 via-white to-purple-50">
          <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br from-amber-400 to-pink-600 flex items-center justify-center text-white shadow-lg">
            <Award className="w-9 h-9" />
          </div>
          <div className="text-xs font-black uppercase tracking-[0.3em] text-purple-700">
            Kingston College
          </div>
          <h2 className="font-display font-black text-3xl sm:text-4xl text-slate-900 mt-1">
            CERTIFICATE OF MERIT
          </h2>
          <p className="text-xs font-bold uppercase tracking-widest text-pink-600 mt-1">
            FESTOBER 2026 Annual Inter-Collegiate Festival
          </p>

          <p className="mt-6 text-sm text-slate-600">This certificate is proudly presented to</p>
          <div className="font-display font-black text-2xl sm:text-3xl text-purple-800 mt-1 border-b-2 border-amber-400 inline-block px-6 pb-1">
            {certificate.recipient_name}
          </div>

          <p className="mt-5 text-sm text-slate-700 max-w-md mx-auto leading-relaxed">
            in recognition of achieving{' '}
            <span className="font-extrabold text-pink-700">{certificate.achievement}</span> in{' '}
            <span className="font-extrabold text-slate-900">{certificate.event_title}</span> held at
            Kingston College Campus.
          </p>

          <div className="mt-8 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <div>
              Certificate ID: <span className="font-mono font-bold text-slate-800">{certificate.certificate_code}</span>
            </div>
            <div>
              <div className="font-bold text-slate-800">Dr. Kavitha Raman</div>
              <div>Festival Convener, Kingston College</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
