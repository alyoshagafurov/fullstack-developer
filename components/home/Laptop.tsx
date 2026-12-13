import { Logo } from '@/components/ui/Logo';

// Each curve follows the same fold from a different point on the luminous edge.
function Silk() {
  return (
    <svg className="a-silk" viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="silk" x1="0" y1="0" x2="1" y2=".15">
          <stop stopColor="#2960f4" />
          <stop offset=".18" stopColor="#b6f9ff" />
          <stop offset=".37" stopColor="#4088ff" />
          <stop offset=".54" stopColor="#3040be" />
          <stop offset=".8" stopColor="#27aaff" />
          <stop offset="1" stopColor="#edefff" />
        </linearGradient>
        <linearGradient id="edge" x2="1" y2="0">
          <stop stopColor="#c1eaff" />
          <stop offset=".2" stopColor="#3667ff" />
          <stop offset=".52" stopColor="#233591" />
          <stop offset=".84" stopColor="#4698ff" />
          <stop offset="1" stopColor="#6ce6ff" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#silk)" strokeWidth="2.4">
        {Array.from({ length: 105 }, (_, i) => {
          const t = i / 104;
          return (
            <path
              key={i}
              opacity={(0.04 + 0.88 * (1 - t) ** 4).toFixed(4)}
              d={`M-10 ${90 + 350 * t} C${195 + 75 * t} ${130 + 300 * t} ${112 + 290 * t} ${584 - 108 * t} 534 ${550 + 100 * t} S${760 + 60 * t} ${121 + 240 * t} 1010 ${102 + 40 * t}`}
            />
          );
        })}
      </g>
      <g fill="none" stroke="url(#edge)" strokeWidth="1.6">
        {Array.from({ length: 94 }, (_, i) => {
          const t = i / 93;
          return (
            <path
              key={i}
              opacity={(0.02 + 0.8 * (1 - t) ** 5).toFixed(4)}
              d={`M-10 ${272 - 200 * t} C${156 + 120 * t} ${331 - 280 * t} ${290 - 100 * t} ${610 - 50 * t} 517 ${642 - 84 * t} S${876 - 130 * t} ${112 + 304 * t} 1010 ${55 + 286 * t}`}
            />
          );
        })}
      </g>
    </svg>
  );
}
export function Laptop() {
  return (
    <div className="a-mac">
      <div className="a-lid">
        <div className="a-panel">
          <Silk />
          <div className="a-camera" />
          <div className="a-person">
            <Logo priority className="invert" />
            <span>Alisher Gafurov</span>
          </div>
        </div>
      </div>
      <div className="a-base" />
    </div>
  );
}
