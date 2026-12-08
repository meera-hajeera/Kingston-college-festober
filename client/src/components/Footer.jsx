import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone, Sparkles } from 'lucide-react';
import FestoberLogo from './FestoberLogo';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/15 bg-gradient-to-b from-[#110A29] to-[#070412] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <FestoberLogo size="md" />
          <p className="text-sm text-slate-300 leading-relaxed">
            <span className="text-amber-300 font-semibold">
              “One Campus. Endless Talents. Unforgettable Memories.”
            </span>
            <br />
            Kingston College’s flagship annual inter-collegiate Technical, Cultural, Non-Technical,
            Esports &amp; Culinary Mega Festival.
          </p>
          <div className="flex items-center gap-3 pt-1">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="p-2.5 rounded-xl bg-gradient-to-tr from-pink-600 to-orange-500 text-white hover:scale-105 transition"
              aria-label="Instagram"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              className="p-2.5 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white hover:scale-105 transition"
              aria-label="Facebook"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-display font-bold text-white text-base mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-yellow-400" />
            Explore FESTOBER
          </h4>
          <ul className="space-y-2.5 text-sm text-slate-300">
            <li><Link to="/events" className="hover:text-pink-400 transition">All 24 Competitions</Link></li>
            <li><Link to="/schedule" className="hover:text-pink-400 transition">3-Day Festival Timetable</Link></li>
            <li><Link to="/food-zone" className="hover:text-pink-400 transition">Food Court &amp; Pre-Orders</Link></li>
            <li><Link to="/results" className="hover:text-pink-400 transition">Results &amp; Certificates</Link></li>
            <li><Link to="/gallery" className="hover:text-pink-400 transition">Sponsors &amp; Photo Gallery</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display font-bold text-white text-base mb-4">User Portals</h4>
          <ul className="space-y-2.5 text-sm text-slate-300">
            <li><Link to="/auth" className="hover:text-amber-300 transition">Participant Login &amp; Passes</Link></li>
            <li><Link to="/auth" className="hover:text-amber-300 transition">Audience Favourites &amp; Alerts</Link></li>
            <li><Link to="/auth" className="hover:text-amber-300 transition">Event Coordinator Console</Link></li>
            <li><Link to="/auth" className="hover:text-amber-300 transition">Administrator Command Center</Link></li>
            <li><Link to="/contact" className="hover:text-amber-300 transition">Help Desk &amp; FAQs</Link></li>
          </ul>
        </div>

        <div className="space-y-3 text-sm text-slate-300">
          <h4 className="font-display font-bold text-white text-base mb-4">Kingston College Campus</h4>
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
            <span>Kingston College Campus, Innovation Avenue, Vellore – Chennai Highway, Tamil Nadu 632059</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Mail className="w-4 h-4 text-yellow-400 shrink-0" />
            <span>festober@kingston.edu</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-blue-400 shrink-0" />
            <span>+91 98400 11223 / +91 98765 43201</span>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 px-4 text-center text-xs text-slate-400">
        © 2026 Kingston College – FESTOBER Festival Management System. Designed for Students, Performers, Coordinators &amp; Campus Leaders.
      </div>
    </footer>
  );
}
