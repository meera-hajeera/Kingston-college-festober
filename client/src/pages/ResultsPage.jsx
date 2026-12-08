import { useEffect, useState } from 'react';
import { Trophy, Award, Medal, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { CertificateModal } from '../components/PassAndCertModals';

export default function ResultsPage() {
  const { user } = useAuth();
  const [results, setResults] = useState([]);
  const [myCerts, setMyCerts] = useState([]);
  const [selectedCert, setSelectedCert] = useState(null);

  useEffect(() => {
    apiFetch('/api/results').then((r) => setResults(r.results || [])).catch(() => {});
    if (user) {
      apiFetch('/api/results/certificates/my').then((r) => setMyCerts(r.certificates || [])).catch(() => {});
    }
  }, [user]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="glass-card rounded-3xl p-7 sm:p-9 bg-gradient-to-r from-amber-600/35 via-pink-700/35 to-purple-800/45 flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="text-xs font-extrabold uppercase tracking-widest text-yellow-300 flex items-center gap-1.5">
            <Trophy className="w-4 h-4" /> Champions Hall of Fame
          </span>
          <h1 className="font-display font-black text-3xl sm:text-5xl text-white">
            Competition Results &amp; Certificates
          </h1>
          <p className="text-sm sm:text-base text-slate-200">
            Official podium winners verified by event coordinators and published by Kingston College administration.
          </p>
        </div>
        {!user && (
          <Link
            to="/auth"
            className="px-5 py-3 rounded-2xl fest-btn-primary text-sm font-extrabold text-white"
          >
            Login to Download Certificates
          </Link>
        )}
      </div>

      {user && myCerts.length > 0 && (
        <section className="glass-card rounded-3xl p-6 border border-emerald-400/35 bg-emerald-950/20 space-y-4">
          <h2 className="font-display font-black text-2xl text-white flex items-center gap-2">
            <Award className="w-6 h-6 text-yellow-300" /> Your Earned FESTOBER Certificates
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myCerts.map((cert) => (
              <div
                key={cert.id}
                className="p-4 rounded-2xl bg-black/35 border border-white/15 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-mono text-amber-300">{cert.certificate_code}</div>
                  <div className="font-bold text-white text-sm mt-0.5">{cert.event_title}</div>
                  <div className="text-xs text-emerald-300">{cert.achievement}</div>
                </div>
                <button
                  onClick={() => setSelectedCert(cert)}
                  className="px-3.5 py-2 rounded-xl bg-yellow-400 text-slate-950 font-extrabold text-xs shrink-0"
                >
                  View / Download
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {results.map((res) => (
          <div key={res.id} className="glass-card rounded-3xl overflow-hidden border border-white/15">
            <div className="relative h-40">
              <img src={res.event_image} alt={res.event_title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B071A] via-black/45 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full bg-pink-600 text-[11px] font-bold">
                    {res.event_category}
                  </span>
                  <h3 className="font-display font-black text-2xl text-white mt-1">{res.event_title}</h3>
                </div>
                <Sparkles className="w-6 h-6 text-yellow-300" />
              </div>
            </div>

            <div className="p-5 space-y-3">
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/20 to-yellow-500/10 border border-amber-400/40 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🥇</span>
                  <div>
                    <div className="text-[11px] font-extrabold uppercase text-amber-300">First Prize</div>
                    <div className="font-bold text-white text-sm">
                      {res.first_prize_winner}
                      {res.first_team_name ? ` (${res.first_team_name})` : ''}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-amber-200">{res.first_college}</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/15 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🥈</span>
                  <div>
                    <div className="text-[11px] font-extrabold uppercase text-slate-300">Second Prize</div>
                    <div className="font-bold text-white text-sm">
                      {res.second_prize_winner}
                      {res.second_team_name ? ` (${res.second_team_name})` : ''}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-slate-300">{res.second_college}</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-orange-950/30 border border-orange-400/25 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🥉</span>
                  <div>
                    <div className="text-[11px] font-extrabold uppercase text-orange-300">Third Prize</div>
                    <div className="font-bold text-white text-sm">
                      {res.third_prize_winner}
                      {res.third_team_name ? ` (${res.third_team_name})` : ''}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-orange-200">{res.third_college}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <CertificateModal certificate={selectedCert} onClose={() => setSelectedCert(null)} />
    </div>
  );
}
