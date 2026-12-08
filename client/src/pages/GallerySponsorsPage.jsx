import { useEffect, useState } from 'react';
import { Images, ExternalLink, X, ChevronLeft, ChevronRight, Award } from 'lucide-react';
import { apiFetch } from '../api';

const GALLERY_CATEGORIES = [
  'All',
  'Dance',
  'Singing',
  'Fashion Show',
  'Gaming',
  'Food Stalls',
  'Audience Celebrations',
  'Memories',
];

export default function GallerySponsorsPage() {
  const [gallery, setGallery] = useState([]);
  const [sponsors, setSponsors] = useState([]);
  const [cat, setCat] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    apiFetch('/api/admin/public/gallery').then((r) => setGallery(r.gallery || [])).catch(() => {});
    apiFetch('/api/admin/public/sponsors').then((r) => setSponsors(r.sponsors || [])).catch(() => {});
  }, []);

  const filtered = cat === 'All' ? gallery : gallery.filter((g) => g.category === cat);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      {/* GALLERY SECTION */}
      <section className="space-y-6">
        <div className="glass-card rounded-3xl p-7 sm:p-9 bg-gradient-to-r from-pink-700/40 via-purple-700/40 to-blue-700/40">
          <span className="text-xs font-extrabold uppercase tracking-widest text-yellow-300 flex items-center gap-1.5">
            <Images className="w-4 h-4" /> Relive The Magic
          </span>
          <h1 className="font-display font-black text-3xl sm:text-5xl text-white mt-1">
            FESTOBER Photo Gallery
          </h1>
          <p className="text-sm text-slate-200 mt-2">
            Dance battles, concert nights, runway highlights, esports arenas, food carnivals, and unforgettable crowd celebrations.
          </p>

          <div className="flex flex-wrap gap-2 mt-6">
            {GALLERY_CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                  cat === c
                    ? 'bg-gradient-to-r from-yellow-400 to-pink-500 text-slate-950'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => setLightboxIndex(idx)}
              className="group relative h-64 rounded-3xl overflow-hidden border border-white/15 text-left shadow-xl"
            >
              <img
                src={item.image_url}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B071A] via-black/25 to-transparent" />
              <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-purple-600/85 text-[10px] font-bold">
                {item.category}
              </span>
              <div className="absolute bottom-4 left-4 right-4">
                <div className="font-display font-bold text-base text-white">{item.title}</div>
                <div className="text-[11px] text-slate-300 line-clamp-1">{item.caption}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* SPONSORS SECTION */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <Award className="w-7 h-7 text-amber-300" />
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-pink-400">
              Festival Partners
            </span>
            <h2 className="font-display font-black text-3xl text-white">Official Sponsors</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sponsors.map((sp) => (
            <div key={sp.id} className="glass-card rounded-3xl p-5 border border-white/15 flex items-center gap-4">
              <img
                src={sp.logo_url}
                alt={sp.name}
                className="w-20 h-20 rounded-2xl object-cover border border-white/20 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-extrabold uppercase">
                  {sp.tier}
                </span>
                <h3 className="font-display font-bold text-lg text-white mt-1">{sp.name}</h3>
                <p className="text-xs text-slate-300 line-clamp-2">{sp.tagline}</p>
                <a
                  href={sp.website_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-pink-400 hover:underline mt-2"
                >
                  Visit Sponsor <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* LIGHTBOX MODAL */}
      {lightboxIndex !== null && filtered[lightboxIndex] && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <button
            onClick={() => setLightboxIndex(null)}
            className="absolute top-5 right-5 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            onClick={() => setLightboxIndex((lightboxIndex - 1 + filtered.length) % filtered.length)}
            className="p-3 rounded-full bg-white/10 hover:bg-white/25 text-white mr-3"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div className="max-w-4xl w-full space-y-3 text-center">
            <img
              src={filtered[lightboxIndex].image_url}
              alt={filtered[lightboxIndex].title}
              className="max-h-[75vh] mx-auto rounded-3xl object-contain border border-white/20 shadow-2xl"
            />
            <div className="font-display font-bold text-xl text-white">
              {filtered[lightboxIndex].title}
            </div>
            <p className="text-sm text-slate-300">{filtered[lightboxIndex].caption}</p>
          </div>

          <button
            onClick={() => setLightboxIndex((lightboxIndex + 1) % filtered.length)}
            className="p-3 rounded-full bg-white/10 hover:bg-white/25 text-white ml-3"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
}
