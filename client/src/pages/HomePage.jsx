import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  MapPin,
  Sparkles,
  Trophy,
  Users,
  UtensilsCrossed,
  ArrowRight,
  Music,
  Cpu,
  Gamepad2,
  Camera,
  Star,
  Clock,
  Flame,
} from 'lucide-react';
import { apiFetch } from '../api';
import FestoberLogo from '../components/FestoberLogo';
import AnnouncementTicker from '../components/AnnouncementTicker';
import RegistrationModal from '../components/RegistrationModal';

const FESTIVAL_START = new Date('2026-12-18T09:00:00+05:30').getTime();

function useCountdown() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, FESTIVAL_START - Date.now());
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);
  return timeLeft;
}

export default function HomePage() {
  const countdown = useCountdown();
  const [overview, setOverview] = useState({ total_events: 24, total_participants: 0, total_food_stalls: 5 });
  const [events, setEvents] = useState([]);
  const [sponsors, setSponsors] = useState([]);
  const [foodItems, setFoodItems] = useState([]);
  const [regModalEvent, setRegModalEvent] = useState(null);
  const [showRegModal, setShowRegModal] = useState(false);

  useEffect(() => {
    apiFetch('/api/admin/public/overview').then(setOverview).catch(() => {});
    apiFetch('/api/events').then((r) => setEvents(r.events || [])).catch(() => {});
    apiFetch('/api/admin/public/sponsors').then((r) => setSponsors(r.sponsors || [])).catch(() => {});
    apiFetch('/api/food/items').then((r) => setFoodItems(r.items || [])).catch(() => {});
  }, []);

  const featuredPerformances = events.filter((e) => e.is_featured).slice(0, 6);
  const upcomingEvents = events.filter((e) => e.status !== 'Completed').slice(0, 6);
  const specialFoods = foodItems.filter((f) => f.is_todays_special).slice(0, 4);

  const categoryCards = [
    {
      name: 'Technical Events',
      count: events.filter((e) => e.category === 'Technical').length || 6,
      desc: 'Coding, Hackathon, Paper Presentation, Project Expo, Tech Quiz & Debugging',
      img: '/images/banners/banner-tech.jpg',
      icon: Cpu,
      grad: 'from-blue-600/80 to-purple-700/85',
      filter: 'Technical',
    },
    {
      name: 'Cultural Events',
      count: events.filter((e) => e.category === 'Cultural').length || 7,
      desc: 'Solo Dance, Group Dance, Singing, Fashion Show, Drama, Mime & Instrumental',
      img: '/images/banners/banner-cultural.jpg',
      icon: Music,
      grad: 'from-pink-600/80 to-orange-500/85',
      filter: 'Cultural',
    },
    {
      name: 'Non-Technical Events',
      count: events.filter((e) => e.category === 'Non-Technical').length || 6,
      desc: 'Photography, Treasure Hunt, Quiz, Poster Designing, Short Film & Fun Games',
      img: '/images/events/photography.jpg',
      icon: Camera,
      grad: 'from-amber-500/80 to-rose-600/85',
      filter: 'Non-Technical',
    },
    {
      name: 'Gaming Events',
      count: events.filter((e) => e.category === 'Gaming').length || 5,
      desc: 'BGMI, Free Fire, FIFA PS5, Chess Championship & Mobile Gaming Arcade',
      img: '/images/events/mobilegaming.jpg',
      icon: Gamepad2,
      grad: 'from-purple-700/85 to-indigo-600/85',
      filter: 'Gaming',
    },
  ];

  const specialAttractions = [
    {
      title: 'Celebrity Singer Karthik Live Concert',
      tag: 'Day 1 · 6:30 PM',
      venue: 'Kingston Main Open-Air Stage',
      desc: 'An electrifying evening of film hits, fusion melodies, and live symphony under stadium laser lights.',
      image: '/images/events/singing.jpg',
      color: 'from-pink-600 to-purple-700',
    },
    {
      title: 'DJ Sunburn Campus Afterparty',
      tag: 'Day 2 · 8:15 PM',
      venue: 'Kingston Main Open-Air Stage',
      desc: 'High-voltage EDM drops, CO2 cannons, LED wristbands, and 10,000+ cheering students.',
      image: '/images/gallery/gal-crowd.png',
      color: 'from-blue-600 to-indigo-700',
    },
    {
      title: 'Neon Heritage Fashion Runway',
      tag: 'Day 3 · 5:00 PM',
      venue: 'Kingston Main Open-Air Stage',
      desc: 'Showstopping college designers and models competing on a dazzling 60-foot illuminated ramp.',
      image: '/images/events/fashion.jpg',
      color: 'from-orange-500 to-pink-600',
    },
    {
      title: '5-Zone Gourmet Food Carnival',
      tag: 'All 3 Days · 8 AM – 10:30 PM',
      venue: 'Zones A – E Campus Promenade',
      desc: '25+ mouthwatering dishes across South Indian, Fast Food, Snacks, Beverages & Royal BBQ.',
      image: '/images/banners/banner-food.jpg',
      color: 'from-amber-500 to-orange-600',
    },
  ];

  return (
    <div>
      {/* FULL-SCREEN COLOURFUL FESTIVAL HERO */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden">
        <img
          src="/images/banners/hero-festival.jpg"
          alt="Kingston College FESTOBER Stage"
          className="absolute inset-0 w-full h-full object-cover scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#140736]/92 via-[#2A0B4D]/82 to-[#9D174D]/75" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_30%,rgba(250,204,21,0.22),transparent_45%),radial-gradient(circle_at_80%_70%,rgba(37,99,235,0.35),transparent_45%)]" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-yellow-300/40 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-yellow-300">
              <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: '6s' }} />
              <span>Kingston College Presents · Annual Mega Fest 2026</span>
            </div>

            <div className="pt-1">
              <FestoberLogo size="lg" showInstitution={true} />
            </div>

            <h1 className="font-display font-black text-4xl sm:text-6xl lg:text-7xl tracking-tight leading-[1.04]">
              <span className="fest-gradient-text">FESTOBER 2026</span>
              <span className="block text-2xl sm:text-3xl lg:text-4xl text-white font-extrabold mt-2">
                Kingston College Cultural, Tech &amp; Esports Extravaganza
              </span>
            </h1>

            <p className="text-lg sm:text-xl font-bold text-amber-300">
              “One Campus. Endless Talents. Unforgettable Memories.”
            </p>

            <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
              Experience 3 electrifying days of 24+ inter-collegiate competitions, celebrity concerts,
              10-hour hackathons, runway fashion, LAN esports, and a 5-zone gourmet food court — all powered by
              one unified festival platform.
            </p>

            <div className="flex flex-wrap gap-3 text-sm font-bold">
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-black/35 border border-white/20 backdrop-blur-md">
                <Calendar className="w-4 h-4 text-yellow-400" />
                <span>Dec 18 – Dec 20, 2026</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-black/35 border border-white/20 backdrop-blur-md">
                <MapPin className="w-4 h-4 text-pink-400" />
                <span>Kingston College Main Campus</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <button
                onClick={() => {
                  setRegModalEvent(null);
                  setShowRegModal(true);
                }}
                className="px-7 py-4 rounded-2xl font-extrabold text-base text-white fest-btn-primary shadow-2xl flex items-center gap-2"
              >
                <span>Register Now</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <Link
                to="/events"
                className="px-6 py-4 rounded-2xl font-extrabold text-base text-white fest-btn-secondary shadow-xl flex items-center gap-2"
              >
                <Trophy className="w-5 h-5 text-yellow-300" />
                <span>Explore Events</span>
              </Link>
              <Link
                to="/food-zone"
                className="px-6 py-4 rounded-2xl font-extrabold text-base text-slate-950 bg-gradient-to-r from-yellow-300 via-amber-400 to-orange-400 hover:brightness-105 shadow-xl flex items-center gap-2 transition"
              >
                <UtensilsCrossed className="w-5 h-5" />
                <span>Food Court</span>
              </Link>
            </div>
          </motion.div>

          {/* LIVE COUNTDOWN + LIVE STATS GLASS PANEL */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="lg:col-span-5 space-y-5"
          >
            <div className="glass-card rounded-3xl p-6 sm:p-7 border border-white/20">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-extrabold uppercase tracking-widest text-yellow-300 flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> Festival Countdown
                </span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-bold">
                  Registrations Live
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2.5 text-center">
                {[
                  { label: 'Days', value: countdown.days, color: 'from-purple-600 to-indigo-600' },
                  { label: 'Hours', value: countdown.hours, color: 'from-blue-600 to-cyan-500' },
                  { label: 'Mins', value: countdown.minutes, color: 'from-pink-600 to-rose-500' },
                  { label: 'Secs', value: countdown.seconds, color: 'from-orange-500 to-amber-500' },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className={`rounded-2xl p-3 bg-gradient-to-br ${unit.color} shadow-lg border border-white/20`}
                  >
                    <div className="font-display font-black text-2xl sm:text-3xl text-white">
                      {String(unit.value).padStart(2, '0')}
                    </div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-white/85 mt-0.5">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-white/15 text-center">
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                  <Trophy className="w-5 h-5 text-yellow-300 mx-auto mb-1" />
                  <div className="font-display font-black text-2xl text-white">{overview.total_events}</div>
                  <div className="text-[11px] font-semibold text-slate-300">Total Events</div>
                </div>
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                  <Users className="w-5 h-5 text-pink-400 mx-auto mb-1" />
                  <div className="font-display font-black text-2xl text-white">
                    {overview.total_participants}+
                  </div>
                  <div className="text-[11px] font-semibold text-slate-300">Registrations</div>
                </div>
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                  <UtensilsCrossed className="w-5 h-5 text-orange-400 mx-auto mb-1" />
                  <div className="font-display font-black text-2xl text-white">
                    {overview.total_food_stalls}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-300">Food Stalls</div>
                </div>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4 flex items-center justify-between gap-4 bg-gradient-to-r from-amber-500/20 via-pink-500/20 to-purple-600/20 border-yellow-300/30">
              <div>
                <div className="text-xs font-extrabold uppercase text-yellow-300">Total Prize Pool</div>
                <div className="font-display font-black text-2xl text-white">₹2,50,000+ in Prizes</div>
              </div>
              <Link
                to="/results"
                className="px-4 py-2 rounded-xl bg-yellow-400 text-slate-950 font-extrabold text-xs hover:bg-yellow-300 transition shrink-0"
              >
                View Winners
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SCROLLING ANNOUNCEMENTS */}
      <AnnouncementTicker />

      {/* 4 EVENT CATEGORIES SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-pink-400">
              Four Vibrant Arenas
            </span>
            <h2 className="font-display font-black text-3xl sm:text-4xl text-white mt-1">
              Explore Festival Categories
            </h2>
          </div>
          <Link to="/events" className="text-sm font-bold text-amber-300 hover:underline flex items-center gap-1">
            Browse all 24 events <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {categoryCards.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.name}
                to={`/events?category=${encodeURIComponent(cat.filter)}`}
                className="group relative h-72 rounded-3xl overflow-hidden border border-white/15 shadow-2xl"
              >
                <img
                  src={cat.img}
                  alt={cat.name}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition duration-500"
                />
                <div className={`absolute inset-0 bg-gradient-to-t ${cat.grad} opacity-85`} />
                <div className="relative z-10 h-full p-6 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <div className="p-3 rounded-2xl bg-black/35 backdrop-blur-md border border-white/20">
                      <Icon className="w-6 h-6 text-yellow-300" />
                    </div>
                    <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-extrabold">
                      {cat.count} Events
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display font-black text-2xl text-white">{cat.name}</h3>
                    <p className="text-xs text-white/90 mt-1.5 leading-relaxed">{cat.desc}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED PERFORMANCES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-yellow-300 flex items-center gap-1.5">
              <Star className="w-4 h-4" /> Headliners &amp; Flagships
            </span>
            <h2 className="font-display font-black text-3xl sm:text-4xl text-white mt-1">
              Featured Performances &amp; Showdowns
            </h2>
          </div>
          <Link to="/events" className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-bold transition">
            View Full Lineup
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredPerformances.map((ev) => (
            <motion.div
              key={ev.id}
              whileHover={{ y: -6 }}
              className="glass-card rounded-3xl overflow-hidden flex flex-col border border-white/15"
            >
              <div className="relative h-52 overflow-hidden">
                <img src={ev.image_url} alt={ev.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B071A] via-transparent to-transparent" />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-gradient-to-r from-pink-600 to-orange-500 text-xs font-extrabold">
                  {ev.category}
                </span>
                <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md text-yellow-300 text-xs font-black">
                  Fee ₹{ev.registration_fee}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-display font-bold text-xl text-white">{ev.title}</h3>
                  <p className="text-xs text-slate-300 mt-1.5 line-clamp-2">{ev.description}</p>
                </div>
                <div className="space-y-2 text-xs text-slate-300">
                  <div className="flex items-center justify-between">
                    <span>📅 {ev.event_date} · {ev.start_time}</span>
                    <span className="text-amber-300 font-bold">{ev.prize_first}</span>
                  </div>
                  <div className="text-slate-400">📍 {ev.venue}</div>
                </div>
                <button
                  onClick={() => {
                    setRegModalEvent(ev);
                    setShowRegModal(true);
                  }}
                  className="w-full py-2.5 rounded-xl font-extrabold text-sm text-white fest-btn-primary"
                >
                  Register Now
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* SPECIAL ATTRACTIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="mb-8">
          <span className="text-xs font-extrabold uppercase tracking-widest text-orange-400 flex items-center gap-1.5">
            <Flame className="w-4 h-4" /> Unmissable Campus Experiences
          </span>
          <h2 className="font-display font-black text-3xl sm:text-4xl text-white mt-1">
            Special Festival Attractions
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {specialAttractions.map((item) => (
            <div
              key={item.title}
              className="glass-card rounded-3xl overflow-hidden grid grid-cols-1 sm:grid-cols-5 border border-white/15"
            >
              <div className="sm:col-span-2 h-52 sm:h-auto relative">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
              </div>
              <div className="sm:col-span-3 p-6 flex flex-col justify-between space-y-3">
                <div>
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-[11px] font-extrabold bg-gradient-to-r ${item.color} text-white`}
                  >
                    {item.tag}
                  </span>
                  <h3 className="font-display font-bold text-xl text-white mt-2.5">{item.title}</h3>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
                <div className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> {item.venue}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* UPCOMING EVENTS + FOOD COURT PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-black text-2xl text-white">Upcoming Competitions</h3>
            <Link to="/schedule" className="text-xs font-bold text-pink-400 hover:underline">
              Full Timetable →
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingEvents.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center gap-4 p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition"
              >
                <img src={ev.image_url} alt={ev.title} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm text-white truncate">{ev.title}</h4>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/30 text-purple-200">
                      {ev.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {ev.event_date} · {ev.start_time} | {ev.venue}
                  </div>
                </div>
                <button
                  onClick={() => {
                    setRegModalEvent(ev);
                    setShowRegModal(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-xs font-bold text-white shrink-0"
                >
                  ₹{ev.registration_fee}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-5 bg-gradient-to-br from-orange-500/15 via-pink-600/10 to-purple-700/15">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-300">
                5 Stalls · 25+ Dishes
              </span>
              <h3 className="font-display font-black text-2xl text-white">FESTOBER Food Zone</h3>
            </div>
            <Link
              to="/food-zone"
              className="px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-xs"
            >
              Order Food
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {specialFoods.map((item) => (
              <Link
                to="/food-zone"
                key={item.id}
                className="rounded-2xl overflow-hidden bg-black/30 border border-white/10 hover:border-amber-300/50 transition group"
              >
                <div className="h-28 overflow-hidden">
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                </div>
                <div className="p-2.5">
                  <div className="text-xs font-bold text-white truncate">{item.name}</div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-black text-yellow-300">₹{item.price}</span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        item.diet_type === 'Veg'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {item.diet_type}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SPONSORS BAR */}
      {sponsors.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="glass-card rounded-3xl p-6 sm:p-8 text-center">
            <div className="text-xs font-extrabold uppercase tracking-widest text-amber-300 mb-5">
              Proudly Powered By Our Festival Sponsors
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {sponsors.map((sp) => (
                <a
                  key={sp.id}
                  href={sp.website_url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-3 rounded-2xl bg-white/5 hover:bg-white/15 border border-white/10 transition flex flex-col items-center gap-2"
                >
                  <img src={sp.logo_url} alt={sp.name} className="w-12 h-12 rounded-xl object-cover" />
                  <div className="text-xs font-bold text-white">{sp.name}</div>
                  <div className="text-[10px] font-semibold text-pink-300">{sp.tier}</div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      <RegistrationModal
        isOpen={showRegModal}
        onClose={() => setShowRegModal(false)}
        initialEvent={regModalEvent}
        allEvents={events}
      />
    </div>
  );
}
