export default function WatchSVG({ color = '#4f8ef7', size = 100 }) {
  const h = Math.round(size * 1.28);
  return (
    <svg width={size} height={h} viewBox="0 0 100 128">
      <rect x="35" y="4" width="30" height="22" rx="5" fill="#1a1a26" stroke="#333348" strokeWidth="0.8"/>
      <rect x="15" y="26" width="70" height="76" rx="18" fill="#1e1e2e" stroke="#2a2a3e" strokeWidth="1"/>
      <circle cx="50" cy="64" r="28" fill="#0a0a10"/>
      <circle cx="50" cy="64" r="28" fill="none" stroke={color} strokeWidth="0.5" opacity="0.5"/>
      <circle cx="50" cy="64" r="24" fill="none" stroke={color} strokeWidth="0.2" opacity="0.3" strokeDasharray="4 2"/>
      <line x1="50" y1="64" x2="50" y2="44" stroke="#f0f0f8" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="50" y1="64" x2="64" y2="64" stroke="#f0f0f8" strokeWidth="1" strokeLinecap="round"/>
      <line x1="50" y1="64" x2="40" y2="76" stroke={color} strokeWidth="0.8" strokeLinecap="round"/>
      <circle cx="50" cy="64" r="2.5" fill={color}/>
      <circle cx="50" cy="64" r="1" fill="#f0f0f8"/>
      <rect x="35" y="102" width="30" height="22" rx="5" fill="#1a1a26" stroke="#333348" strokeWidth="0.8"/>
    </svg>
  );
}
