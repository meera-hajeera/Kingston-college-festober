export default function FestoberLogo({ size = 'md', showInstitution = true }) {
  const dims = size === 'lg' ? 'w-14 h-14' : size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';
  const titleSize = size === 'lg' ? 'text-2xl sm:text-3xl' : size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`${dims} rounded-2xl p-0.5 bg-gradient-to-br from-yellow-400 via-pink-500 to-purple-600 shadow-lg shadow-pink-500/30 shrink-0`}
      >
        <div className="w-full h-full rounded-[14px] bg-[#0B071A] flex items-center justify-center relative overflow-hidden">
          <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none">
            <defs>
              <linearGradient id="festGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FACC15" />
                <stop offset="35%" stopColor="#F97316" />
                <stop offset="68%" stopColor="#EC4899" />
                <stop offset="100%" stopColor="#3B82F6" />
              </linearGradient>
            </defs>
            <path
              d="M12 42L18 18L32 28L46 18L52 42H12Z"
              stroke="url(#festGrad)"
              strokeWidth="4"
              strokeLinejoin="round"
              fill="url(#festGrad)"
              fillOpacity="0.22"
            />
            <circle cx="18" cy="15" r="3.5" fill="#FACC15" />
            <circle cx="32" cy="11" r="4" fill="#EC4899" />
            <circle cx="46" cy="15" r="3.5" fill="#60A5FA" />
            <path
              d="M16 49H48"
              stroke="url(#festGrad)"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
      <div className="leading-tight">
        <div className={`font-display font-black tracking-tight ${titleSize} fest-gradient-text`}>
          FESTOBER
        </div>
        {showInstitution && (
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300/90">
            Kingston College
          </div>
        )}
      </div>
    </div>
  );
}
