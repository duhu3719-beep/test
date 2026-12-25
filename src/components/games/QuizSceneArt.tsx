interface QuizSceneArtProps {
  sceneKey: string;
  className?: string;
}

const SCENE_THEME: Record<string, { bg: string; accent: string; emoji: string; glow: string }> = {
  snow: { bg: 'from-sky-900 via-blue-900 to-slate-900', accent: '#7DD3FC', emoji: '❄️', glow: 'rgba(125,211,252,0.35)' },
  ice_cream: { bg: 'from-pink-900 via-sky-900 to-indigo-950', accent: '#F9A8D4', emoji: '🍦', glow: 'rgba(249,168,212,0.35)' },
  fridge: { bg: 'from-cyan-950 via-slate-900 to-blue-950', accent: '#67E8F9', emoji: '🧊', glow: 'rgba(103,232,249,0.3)' },
  champagne: { bg: 'from-amber-950 via-slate-900 to-yellow-950', accent: '#FDE047', emoji: '🥂', glow: 'rgba(253,224,71,0.3)' },
  sea: { bg: 'from-cyan-800 via-blue-900 to-indigo-950', accent: '#22D3EE', emoji: '🌊', glow: 'rgba(34,211,238,0.35)' },
  fever: { bg: 'from-rose-950 via-red-900 to-slate-950', accent: '#FB7185', emoji: '🤒', glow: 'rgba(251,113,133,0.35)' },
  bath: { bg: 'from-teal-900 via-cyan-950 to-slate-900', accent: '#5EEAD4', emoji: '🛁', glow: 'rgba(94,234,212,0.3)' },
  asphalt: { bg: 'from-orange-950 via-stone-900 to-slate-950', accent: '#FB923C', emoji: '🛣️', glow: 'rgba(251,146,60,0.35)' },
  coffee: { bg: 'from-amber-950 via-stone-900 to-neutral-950', accent: '#D97706', emoji: '☕', glow: 'rgba(217,119,6,0.35)' },
  sauna: { bg: 'from-amber-900 via-orange-950 to-stone-950', accent: '#F59E0B', emoji: '🧖', glow: 'rgba(245,158,11,0.35)' },
  tea: { bg: 'from-emerald-950 via-amber-950 to-slate-950', accent: '#34D399', emoji: '🍵', glow: 'rgba(52,211,153,0.3)' },
  boiling: { bg: 'from-sky-950 via-slate-900 to-rose-950', accent: '#60A5FA', emoji: '♨️', glow: 'rgba(248,113,113,0.3)' },
  iron: { bg: 'from-indigo-950 via-slate-900 to-purple-950', accent: '#A78BFA', emoji: '🫧', glow: 'rgba(167,139,250,0.3)' },
  popcorn: { bg: 'from-red-950 via-amber-950 to-slate-950', accent: '#FBBF24', emoji: '🍿', glow: 'rgba(251,191,36,0.35)' },
  fries: { bg: 'from-yellow-950 via-amber-900 to-stone-950', accent: '#FACC15', emoji: '🍟', glow: 'rgba(250,204,21,0.35)' },
  croissant: { bg: 'from-amber-900 via-orange-950 to-stone-950', accent: '#F5B841', emoji: '🥐', glow: 'rgba(245,184,65,0.4)' },
  gratin: { bg: 'from-orange-900 via-amber-950 to-stone-950', accent: '#F97316', emoji: '🧀', glow: 'rgba(249,115,22,0.35)' },
  caramel: { bg: 'from-amber-800 via-orange-950 to-stone-950', accent: '#F59E0B', emoji: '🍮', glow: 'rgba(245,158,11,0.4)' },
  lava: { bg: 'from-red-800 via-orange-900 to-stone-950', accent: '#FF6B57', emoji: '🌋', glow: 'rgba(255,107,87,0.5)' },
  pizza_oven: { bg: 'from-red-900 via-orange-900 to-stone-950', accent: '#FB7185', emoji: '🍕', glow: 'rgba(251,146,60,0.45)' },
  straightener: { bg: 'from-fuchsia-950 via-purple-900 to-slate-950', accent: '#E879F9', emoji: '💇', glow: 'rgba(232,121,249,0.35)' },
  candle: { bg: 'from-amber-900 via-rose-950 to-slate-950', accent: '#FDE047', emoji: '🕯️', glow: 'rgba(253,224,71,0.4)' },
  phone_retro: { bg: 'from-indigo-900 via-blue-950 to-slate-950', accent: '#60A5FA', emoji: '📱', glow: 'rgba(96,165,250,0.35)' },
  console: { bg: 'from-violet-900 via-indigo-950 to-slate-950', accent: '#A78BFA', emoji: '🎮', glow: 'rgba(167,139,250,0.4)' },
  train: { bg: 'from-sky-950 via-indigo-950 to-slate-950', accent: '#38BDF8', emoji: '🚄', glow: 'rgba(56,189,248,0.35)' },
  eiffel: { bg: 'from-amber-950 via-indigo-950 to-slate-950', accent: '#F5B841', emoji: '🗼', glow: 'rgba(245,184,65,0.4)' },
  banana: { bg: 'from-yellow-900 via-amber-950 to-stone-950', accent: '#FDE047', emoji: '🍌', glow: 'rgba(253,224,71,0.4)' },
  gold: { bg: 'from-amber-800 via-yellow-950 to-stone-950', accent: '#FACC15', emoji: '🪙', glow: 'rgba(250,204,21,0.45)' },
  headphones: { bg: 'from-fuchsia-950 via-slate-900 to-cyan-950', accent: '#22D3EE', emoji: '🎧', glow: 'rgba(34,211,238,0.35)' },
  bike: { bg: 'from-emerald-950 via-teal-900 to-slate-950', accent: '#34D399', emoji: '🚴', glow: 'rgba(52,211,153,0.35)' },
  passport: { bg: 'from-rose-950 via-slate-900 to-indigo-950', accent: '#FDA4AF', emoji: '🛂', glow: 'rgba(253,164,175,0.3)' },
  vinyl: { bg: 'from-purple-950 via-neutral-900 to-slate-950', accent: '#C084FC', emoji: '💿', glow: 'rgba(192,132,252,0.35)' },
  duck: { bg: 'from-cyan-900 via-sky-950 to-yellow-950', accent: '#FDE047', emoji: '🦆', glow: 'rgba(253,224,71,0.4)' },
  bowling: { bg: 'from-red-950 via-slate-900 to-blue-950', accent: '#FB7185', emoji: '🎳', glow: 'rgba(251,113,133,0.35)' },
  moon: { bg: 'from-indigo-950 via-slate-950 to-blue-950', accent: '#E2E8F0', emoji: '🌕', glow: 'rgba(226,232,240,0.35)' },
  trophy: { bg: 'from-amber-900 via-indigo-950 to-slate-950', accent: '#F5B841', emoji: '🏆', glow: 'rgba(245,184,65,0.45)' },
  video: { bg: 'from-rose-950 via-red-950 to-slate-950', accent: '#F87171', emoji: '🎬', glow: 'rgba(248,113,113,0.35)' },
  cube: { bg: 'from-emerald-900 via-green-950 to-stone-950', accent: '#4ADE80', emoji: '🧊', glow: 'rgba(74,222,128,0.35)' },
  music: { bg: 'from-pink-950 via-purple-950 to-slate-950', accent: '#F472B6', emoji: '🎵', glow: 'rgba(244,114,182,0.4)' },
  compass: { bg: 'from-teal-950 via-emerald-950 to-slate-950', accent: '#2DD4BF', emoji: '🧭', glow: 'rgba(45,212,191,0.35)' },
  plane: { bg: 'from-sky-900 via-indigo-950 to-slate-950', accent: '#7DD3FC', emoji: '✈️', glow: 'rgba(125,211,252,0.35)' },
  wall: { bg: 'from-stone-800 via-neutral-900 to-slate-950', accent: '#D6D3D1', emoji: '🧱', glow: 'rgba(214,211,209,0.28)' },
  magic: { bg: 'from-violet-950 via-purple-950 to-indigo-950', accent: '#FDE047', emoji: '🪄', glow: 'rgba(167,139,250,0.45)' },
  city_neon: { bg: 'from-fuchsia-950 via-indigo-950 to-cyan-950', accent: '#22D3EE', emoji: '🌃', glow: 'rgba(34,211,238,0.4)' },
  mountain: { bg: 'from-emerald-950 via-sky-950 to-slate-950', accent: '#34D399', emoji: '🏔️', glow: 'rgba(52,211,153,0.35)' },
  pyramid: { bg: 'from-amber-900 via-orange-950 to-stone-950', accent: '#F5B841', emoji: '🏜️', glow: 'rgba(245,184,65,0.4)' },
  liberty: { bg: 'from-teal-900 via-sky-950 to-slate-950', accent: '#5EEAD4', emoji: '🗽', glow: 'rgba(94,234,212,0.38)' },
  clock: { bg: 'from-rose-950 via-amber-950 to-slate-950', accent: '#F5B841', emoji: '🕰️', glow: 'rgba(245,184,65,0.35)' },
};

export function QuizSceneArt({ sceneKey, className = '' }: QuizSceneArtProps) {
  const theme = SCENE_THEME[sceneKey] || {
    bg: 'from-indigo-950 via-slate-900 to-slate-950',
    accent: '#F5B841',
    emoji: '✨',
    glow: 'rgba(245,184,65,0.3)',
  };

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br ${theme.bg} select-none ${className}`}
    >
      {/* Stylized decorative SVG backdrop */}
      <svg
        viewBox="0 0 320 200"
        className="absolute inset-0 h-full w-full opacity-55"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`g-${sceneKey}`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor={theme.accent} stopOpacity="0.45" />
            <stop offset="100%" stopColor={theme.accent} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="320" height="200" fill={`url(#g-${sceneKey})`} />
        <circle cx="160" cy="100" r="68" fill="none" stroke={theme.accent} strokeOpacity="0.24" strokeWidth="1.5" strokeDasharray="6 6" />
        <circle cx="160" cy="100" r="96" fill="none" stroke="#FFFFFF" strokeOpacity="0.1" strokeWidth="1" />
        <path
          d="M0 158 Q80 128 160 152 T320 144 L320 200 L0 200 Z"
          fill="#000000"
          fillOpacity="0.28"
        />
        <circle cx="48" cy="36" r="3" fill="#FFFFFF" fillOpacity="0.45" />
        <circle cx="272" cy="44" r="4" fill={theme.accent} fillOpacity="0.5" />
        <circle cx="240" cy="28" r="2" fill="#FFFFFF" fillOpacity="0.4" />
        <circle cx="82" cy="54" r="2" fill={theme.accent} fillOpacity="0.45" />
      </svg>

      <div
        className="relative flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-full border border-white/15 bg-black/25 backdrop-blur-[2px]"
        style={{ boxShadow: `0 0 42px ${theme.glow}` }}
      >
        <span className="text-6xl sm:text-7xl drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]">
          {theme.emoji}
        </span>
      </div>
    </div>
  );
}
