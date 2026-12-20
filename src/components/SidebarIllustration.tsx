export default function SidebarIllustration() {
  return (
    <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden="true">
      <rect x="0" y="112" width="200" height="3" rx="1.5" fill="#bfdbfe" />
      <rect x="62" y="28" width="52" height="84" rx="4" fill="#dbeafe" />
      <rect x="114" y="52" width="38" height="60" rx="4" fill="#e0ecff" />
      {[40, 58, 76, 94].map((y) => (
        <g key={y}>
          <rect x="72" y={y} width="12" height="9" rx="2" fill="#ffffff" />
          <rect x="92" y={y} width="12" height="9" rx="2" fill="#ffffff" />
        </g>
      ))}
      {[64, 82, 100].map((y) => (
        <rect key={y} x="124" y={y} width="18" height="9" rx="2" fill="#ffffff" />
      ))}
      <rect x="20" y="86" width="4" height="26" rx="2" fill="#93c5fd" />
      <ellipse cx="22" cy="78" rx="11" ry="18" fill="#bfdbfe" />
      <rect x="168" y="92" width="4" height="20" rx="2" fill="#93c5fd" />
      <ellipse cx="170" cy="85" rx="9" ry="14" fill="#bfdbfe" />
      <ellipse cx="44" cy="109" rx="13" ry="8" fill="#bfdbfe" />
      <ellipse cx="150" cy="109" rx="11" ry="7" fill="#bfdbfe" />
    </svg>
  );
}