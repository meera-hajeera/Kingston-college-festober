import { useEffect, useState } from 'react';
import { Megaphone, Sparkles } from 'lucide-react';
import { apiFetch } from '../api';

export default function AnnouncementTicker() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    apiFetch('/api/announcements')
      .then((res) => setItems((res.announcements || []).filter((a) => a.is_ticker)))
      .catch(() => {});
  }, []);

  if (items.length === 0) return null;

  const looped = [...items, ...items];

  return (
    <div className="bg-gradient-to-r from-purple-700 via-pink-600 to-orange-500 text-white py-2.5 px-4 overflow-hidden border-y border-white/20 shadow-lg relative z-20">
      <div className="flex items-center gap-4">
        <div className="shrink-0 flex items-center gap-1.5 bg-black/35 backdrop-blur-md px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider text-yellow-300 border border-yellow-300/40">
          <Megaphone className="w-3.5 h-3.5 animate-pulse" />
          <span>Live Updates</span>
        </div>
        <div className="overflow-hidden flex-1">
          <div className="animate-marquee gap-10 items-center text-sm font-semibold whitespace-nowrap">
            {looped.map((item, idx) => (
              <span key={`${item.id}-${idx}`} className="inline-flex items-center gap-2.5">
                <span className="px-2 py-0.5 rounded-md bg-white/20 text-[11px] font-extrabold uppercase">
                  {item.category}
                </span>
                <span className="text-yellow-200 font-bold">{item.title}:</span>
                <span className="text-white/95">{item.message}</span>
                <Sparkles className="w-4 h-4 text-yellow-300 ml-3" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
