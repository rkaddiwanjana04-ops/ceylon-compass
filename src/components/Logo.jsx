export default function Logo({ className = "h-10 w-10" }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ccBg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#064E3B" />
          <stop offset="55%" stopColor="#0D9488" />
          <stop offset="100%" stopColor="#042F24" />
        </linearGradient>
        <linearGradient id="ccGold" x1="12" y1="6" x2="36" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      {/* Rounded emerald-teal emblem */}
      <rect width="48" height="48" rx="14" fill="url(#ccBg)" />
      {/* Outer compass ring */}
      <circle cx="24" cy="24" r="16.5" stroke="url(#ccGold)" strokeWidth="1.8" strokeOpacity="0.9" />
      <circle cx="24" cy="24" r="13" stroke="white" strokeWidth="0.7" strokeOpacity="0.25" strokeDasharray="2 2.5" />
      {/* Cardinal ticks */}
      <line x1="24" y1="5.5" x2="24" y2="9" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
      <line x1="24" y1="39" x2="24" y2="42.5" stroke="#FDE68A" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.75" />
      <line x1="5.5" y1="24" x2="9" y2="24" stroke="#FDE68A" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.75" />
      <line x1="39" y1="24" x2="42.5" y2="24" stroke="#FDE68A" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.75" />
      {/* Compass needle (North = gold, South = crisp white/teal) */}
      <path d="M24 10.5L29 24H19L24 10.5Z" fill="url(#ccGold)" />
      <path d="M24 37.5L19 24H29L24 37.5Z" fill="white" fillOpacity="0.88" />
      {/* Center jewel */}
      <circle cx="24" cy="24" r="3" fill="#064E3B" stroke="#FDE68A" strokeWidth="1.6" />
    </svg>
  );
}
