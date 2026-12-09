/**
 * Refined festive Christmas atmosphere layered lightly over the warm Snow-Ivory (#F8F5EE) canvas:
 * - Soft glowing fairy-light garland tucked under the top navigation bar
 * - Sparse, non-intrusive golden/snow sparkles drifting gently in the background
 * Respects prefers-reduced-motion via CSS and never interferes with clicks or camera stages.
 */
const FAIRY_BULBS = [
  { cx: 78, cy: 17, color: '#D9263D', glow: 'rgba(217,38,61,0.34)', delay: '0s' },
  { cx: 215, cy: 25, color: '#149650', glow: 'rgba(20,150,80,0.32)', delay: '0.6s' },
  { cx: 356, cy: 15, color: '#F2BE22', glow: 'rgba(242,190,34,0.42)', delay: '1.2s' },
  { cx: 495, cy: 25, color: '#D9263D', glow: 'rgba(217,38,61,0.34)', delay: '0.3s' },
  { cx: 642, cy: 16, color: '#149650', glow: 'rgba(20,150,80,0.32)', delay: '1.0s' },
  { cx: 792, cy: 25, color: '#F2BE22', glow: 'rgba(242,190,34,0.42)', delay: '1.6s' },
  { cx: 940, cy: 15, color: '#D9263D', glow: 'rgba(217,38,61,0.34)', delay: '0.5s' },
  { cx: 1090, cy: 25, color: '#149650', glow: 'rgba(20,150,80,0.32)', delay: '1.1s' },
  { cx: 1234, cy: 16, color: '#F2BE22', glow: 'rgba(242,190,34,0.42)', delay: '0.8s' },
  { cx: 1368, cy: 23, color: '#D9263D', glow: 'rgba(217,38,61,0.34)', delay: '1.5s' },
];

const SNOW_MOTES = [
  { left: '8%', size: 6, duration: '15s', delay: '-2s', gold: false },
  { left: '22%', size: 5, duration: '18s', delay: '-8s', gold: true },
  { left: '39%', size: 7, duration: '14s', delay: '-5s', gold: false },
  { left: '57%', size: 5, duration: '19s', delay: '-11s', gold: true },
  { left: '74%', size: 6, duration: '16s', delay: '-4s', gold: false },
  { left: '90%', size: 5, duration: '17s', delay: '-9s', gold: true },
];

export function NewYearAmbientBg() {
  return (
    <>
      {/* Subtle drifting champagne-gold & snow motes behind content */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        {SNOW_MOTES.map((mote, i) => (
          <span
            key={i}
            className="absolute -top-4 rounded-full animate-snowfall"
            style={{
              left: mote.left,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              animationDuration: mote.duration,
              animationDelay: mote.delay,
              backgroundColor: mote.gold ? 'rgba(232, 182, 42, 0.34)' : 'rgba(200, 29, 52, 0.14)',
            }}
          />
        ))}
      </div>

      {/* Delicate top fairy-light festoon right beneath the sticky header */}
      <div
        className="fixed inset-x-0 top-14 pointer-events-none overflow-hidden z-20 h-11"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 44"
          preserveAspectRatio="none"
          className="w-full h-10 opacity-90"
        >
          <path
            d="M0,2 Q180,30 360,4 Q540,30 720,4 Q900,30 1080,4 Q1260,30 1440,2"
            fill="none"
            stroke="#0F7E4E"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.48"
          />
          {FAIRY_BULBS.map((b, i) => (
            <g
              key={i}
              style={{ animationDelay: b.delay, transformOrigin: `${b.cx}px ${b.cy}px` }}
              className="animate-fairy"
            >
              <circle cx={b.cx} cy={b.cy} r="9" fill={b.glow} />
              <circle
                cx={b.cx}
                cy={b.cy}
                r="4.2"
                fill={b.color}
                stroke="#141926"
                strokeWidth="1.35"
              />
              <circle cx={b.cx - 1.2} cy={b.cy - 1.2} r="1.2" fill="#FFFFFF" opacity="0.85" />
            </g>
          ))}
        </svg>
      </div>
    </>
  );
}
