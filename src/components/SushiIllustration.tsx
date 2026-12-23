import type { CardType } from '../engine';

interface SushiIllustrationProps {
  type: CardType;
  className?: string;
}

function MakiRollUnit({ cx, cy, r = 20 }: { cx: number; cy: number; r?: number }) {
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <circle r={r} fill="#1e293b" />
      <circle r={r * 0.78} fill="#fffdf7" />
      <circle r={r * 0.44} fill="#fb7185" />
      <circle cx={-r * 0.16} cy={-r * 0.12} r={r * 0.18} fill="#4ade80" />
      <circle cx={r * 0.14} cy={r * 0.14} r={r * 0.14} fill="#fbbf24" />
    </g>
  );
}

export function SushiIllustration({ type, className = 'w-16 h-16' }: SushiIllustrationProps) {
  switch (type) {
    case 'tempura':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          {/* Crispy golden prawn tempura */}
          <path
            d="M22 72 C18 46, 36 22, 62 24 C78 25, 84 40, 74 52 C68 60, 56 56, 52 64 C46 74, 30 82, 22 72 Z"
            fill="#fbbf24"
            stroke="#b45309"
            strokeWidth="3.5"
          />
          {/* Batter texture bumps */}
          <circle cx="38" cy="40" r="6" fill="#fde68a" />
          <circle cx="56" cy="36" r="5" fill="#fde68a" />
          <circle cx="48" cy="54" r="5.5" fill="#f59e0b" />
          {/* Red shrimp tail */}
          <path d="M22 70 L8 76 L15 86 L28 76 Z" fill="#f43f5e" stroke="#be123c" strokeWidth="2.5" />
          {/* Kawaii face */}
          <circle cx="58" cy="44" r="3" fill="#1e293b" />
          <circle cx="69" cy="45" r="3" fill="#1e293b" />
          <path d="M61 50 Q64 54 67 50" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <circle cx="53" cy="48" r="2.8" fill="#fda4af" />
          <circle cx="73" cy="49" r="2.8" fill="#fda4af" />
        </svg>
      );

    case 'sashimi':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          {/* Green shiso leaf */}
          <ellipse cx="50" cy="64" rx="38" ry="20" fill="#34d399" stroke="#059669" strokeWidth="3" />
          {/* Three sashimi slices */}
          <rect x="18" y="34" width="24" height="36" rx="10" transform="rotate(-14 30 52)" fill="#fb7185" stroke="#be123c" strokeWidth="3" />
          <rect x="38" y="28" width="24" height="38" rx="10" fill="#f43f5e" stroke="#be123c" strokeWidth="3" />
          <rect x="58" y="34" width="24" height="36" rx="10" transform="rotate(14 70 52)" fill="#fb7185" stroke="#be123c" strokeWidth="3" />
          {/* Marbling lines */}
          <path d="M43 34 L57 42 M42 44 L58 52" stroke="#fecdd3" strokeWidth="2.5" strokeLinecap="round" />
          {/* Cute face on center slice */}
          <circle cx="46" cy="47" r="2.6" fill="#1e293b" />
          <circle cx="54" cy="47" r="2.6" fill="#1e293b" />
          <path d="M48 53 Q50 56 52 53" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'dumpling':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          {/* Steamy lines */}
          <path d="M36 22 Q33 14 37 10 M50 18 Q47 10 51 6 M64 22 Q61 14 65 10" stroke="#7dd3fc" strokeWidth="3" strokeLinecap="round" fill="none" />
          {/* Pleated dumpling crescent */}
          <path
            d="M16 64 C16 36, 32 28, 50 28 C68 28, 84 36, 84 64 C84 78, 70 82, 50 82 C30 82, 16 78, 16 64 Z"
            fill="#fef3c7"
            stroke="#d97706"
            strokeWidth="3.5"
          />
          {/* Top pleats */}
          <path d="M32 31 L36 42 M44 28 L46 40 M56 28 L54 40 M68 31 L64 42" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" />
          {/* Kawaii face */}
          <circle cx="40" cy="58" r="3.4" fill="#1e293b" />
          <circle cx="60" cy="58" r="3.4" fill="#1e293b" />
          <circle cx="39" cy="56.5" r="1.2" fill="#fff" />
          <circle cx="59" cy="56.5" r="1.2" fill="#fff" />
          <path d="M45 64 Q50 70 55 64" stroke="#1e293b" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <ellipse cx="32" cy="64" rx="4.5" ry="2.6" fill="#fda4af" />
          <ellipse cx="68" cy="64" rx="4.5" ry="2.6" fill="#fda4af" />
        </svg>
      );

    case 'maki_1':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <MakiRollUnit cx={50} cy={52} r={28} />
        </svg>
      );

    case 'maki_2':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <MakiRollUnit cx={32} cy={52} r={22} />
          <MakiRollUnit cx={68} cy={52} r={22} />
        </svg>
      );

    case 'maki_3':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <MakiRollUnit cx={50} cy={30} r={19} />
          <MakiRollUnit cx={28} cy={66} r={19} />
          <MakiRollUnit cx={72} cy={66} r={19} />
        </svg>
      );

    case 'nigiri_egg':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          {/* Rice bed */}
          <ellipse cx="50" cy="68" rx="34" ry="15" fill="#fffdf7" stroke="#d6d3d1" strokeWidth="3" />
          {/* Golden tamago egg block */}
          <rect x="16" y="34" width="68" height="32" rx="11" fill="#fde047" stroke="#ca8a04" strokeWidth="3.5" />
          {/* Nori strap */}
          <rect x="42" y="32" width="16" height="51" rx="4" fill="#1e293b" />
          {/* Kawaii face */}
          <circle cx="31" cy="50" r="3" fill="#1e293b" />
          <circle cx="69" cy="50" r="3" fill="#1e293b" />
          <path d="M46 56 Q50 61 54 56" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <circle cx="25" cy="55" r="3" fill="#fca5a5" />
          <circle cx="75" cy="55" r="3" fill="#fca5a5" />
        </svg>
      );

    case 'nigiri_salmon':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          {/* Rice bed */}
          <ellipse cx="50" cy="68" rx="34" ry="15" fill="#fffdf7" stroke="#d6d3d1" strokeWidth="3" />
          {/* Salmon fillet */}
          <path
            d="M14 58 C16 32, 84 32, 86 58 C86 68, 72 70, 50 70 C28 70, 14 68, 14 58 Z"
            fill="#fb923c"
            stroke="#c2410c"
            strokeWidth="3.5"
          />
          {/* White salmon stripes */}
          <path d="M28 40 L34 65 M48 36 L52 67 M68 40 L64 65" stroke="#ffedd5" strokeWidth="3.5" strokeLinecap="round" />
          {/* Kawaii face */}
          <circle cx="40" cy="53" r="3" fill="#1e293b" />
          <circle cx="60" cy="53" r="3" fill="#1e293b" />
          <path d="M46 59 Q50 64 54 59" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <circle cx="33" cy="58" r="3" fill="#fda4af" />
          <circle cx="67" cy="58" r="3" fill="#fda4af" />
        </svg>
      );

    case 'nigiri_squid':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          {/* Rice bed */}
          <ellipse cx="50" cy="69" rx="34" ry="14" fill="#fffdf7" stroke="#d6d3d1" strokeWidth="3" />
          {/* Creamy squid slice */}
          <path
            d="M14 58 C18 32, 82 32, 86 58 C86 67, 74 69, 50 69 C26 69, 14 67, 14 58 Z"
            fill="#fef9c3"
            stroke="#a16207"
            strokeWidth="3.5"
          />
          {/* Subtle score marks */}
          <path d="M26 44 L36 52 M64 52 L74 44" stroke="#eab308" strokeWidth="2.5" strokeLinecap="round" />
          {/* Cute nori belt */}
          <rect x="43" y="36" width="14" height="47" rx="4" fill="#1e293b" />
          {/* Kawaii face */}
          <circle cx="33" cy="54" r="3" fill="#1e293b" />
          <circle cx="67" cy="54" r="3" fill="#1e293b" />
          <path d="M46 58 Q50 63 54 58" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'wasabi':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          {/* Little plate */}
          <ellipse cx="50" cy="78" rx="34" ry="10" fill="#ecfccb" stroke="#65a30d" strokeWidth="3" />
          {/* Swirly wasabi dollop */}
          <path
            d="M22 72 C22 54, 34 46, 36 38 C38 28, 48 22, 52 16 C56 26, 68 32, 70 46 C76 52, 80 62, 78 72 C74 79, 26 79, 22 72 Z"
            fill="#84cc16"
            stroke="#3f6212"
            strokeWidth="3.5"
          />
          {/* Spicy sparkles */}
          <path d="M20 32 L26 36 M78 28 L72 34 M50 6 L50 12" stroke="#eab308" strokeWidth="3" strokeLinecap="round" />
          {/* Cheeky face */}
          <circle cx="42" cy="58" r="3" fill="#1e293b" />
          <circle cx="58" cy="58" r="3" fill="#1e293b" />
          <path d="M46 64 Q50 68 54 64" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <circle cx="35" cy="63" r="3" fill="#f87171" />
          <circle cx="65" cy="63" r="3" fill="#f87171" />
        </svg>
      );

    case 'chopsticks':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          {/* Pair of bamboo chopsticks */}
          <line x1="16" y1="78" x2="84" y2="20" stroke="#0f766e" strokeWidth="8" strokeLinecap="round" />
          <line x1="16" y1="78" x2="84" y2="20" stroke="#2dd4bf" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="22" y1="86" x2="88" y2="42" stroke="#0f766e" strokeWidth="8" strokeLinecap="round" />
          <line x1="22" y1="86" x2="88" y2="42" stroke="#5eead4" strokeWidth="3.5" strokeLinecap="round" />
          {/* Little rice ball / sparkle grabbed */}
          <circle cx="24" cy="70" r="9" fill="#fffdf7" stroke="#0d9488" strokeWidth="2.5" />
          <path d="M74 14 L76 22 M64 16 L70 20" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'pudding':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          {/* Dessert plate */}
          <ellipse cx="50" cy="80" rx="38" ry="10" fill="#fce7f3" stroke="#ec4899" strokeWidth="3" />
          {/* Custard pudding body */}
          <path
            d="M24 76 L32 36 C34 28, 66 28, 68 36 L76 76 C76 82, 24 82, 24 76 Z"
            fill="#fbcfe8"
            stroke="#db2777"
            strokeWidth="3.5"
          />
          {/* Caramel top */}
          <path
            d="M31 40 C34 28, 66 28, 69 40 C65 48, 57 42, 50 47 C43 42, 35 48, 31 40 Z"
            fill="#92400e"
          />
          {/* Cherry on top */}
          <circle cx="50" cy="24" r="8" fill="#ef4444" stroke="#991b1b" strokeWidth="2.5" />
          <path d="M50 16 Q56 8 63 10" stroke="#15803d" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          {/* Kawaii face */}
          <circle cx="42" cy="60" r="3" fill="#1e293b" />
          <circle cx="58" cy="60" r="3" fill="#1e293b" />
          <path d="M46 66 Q50 71 54 66" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <circle cx="35" cy="65" r="3" fill="#f472b6" />
          <circle cx="65" cy="65" r="3" fill="#f472b6" />
        </svg>
      );
  }
}
