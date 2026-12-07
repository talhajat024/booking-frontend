const GRID_X = [36, 72, 108, 144];
const GRID_Y = [92, 122, 152];

export default function HeroIllustration(){
    return(
        <svg viewBox="0 0 250 220" className="h-full w-full" aria-hidden="true">
      {/* calendar body */}
      <rect x="20" y="40" width="170" height="150" rx="16" fill="#ffffff" stroke="#dbeafe" strokeWidth="2" />
      <path d="M20 76V56a16 16 0 0 1 16-16h138a16 16 0 0 1 16 16v20z" fill="#2563eb" />
      <rect x="58" y="28" width="10" height="24" rx="5" fill="#3b82f6" />
      <rect x="142" y="28" width="10" height="24" rx="5" fill="#3b82f6" />

      {/* date squares */}
      {GRID_Y.map((y) =>
        GRID_X.map((x) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="26" height="22" rx="5" fill="#dbeafe" />
        )),
      )}

      {/* clock */}
      <circle cx="168" cy="158" r="40" fill="#ffffff" stroke="#2563eb" strokeWidth="8" />
      <path d="M168 136V159H186" fill="none" stroke="#2563eb" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />

      {/* teal sparks */}
      <path d="M205 30l-5-16M220 46l14-8M226 66l16-2" fill="none" stroke="#1b9aaa" strokeWidth="5" strokeLinecap="round" />
    </svg>
    )
}