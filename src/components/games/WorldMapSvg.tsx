import type { MouseEvent } from 'react';
import type { MapPin, PlayerPublic } from '../../shared/types';

interface WorldMapSvgProps {
  myPin: MapPin | null;
  targetPin?: MapPin | null;
  pins?: Record<string, MapPin> | null;
  distancesKm?: Record<string, number> | null;
  players: PlayerPublic[];
  interactive?: boolean;
  onSelectPin?: (pin: MapPin) => void;
  className?: string;
}

const W = 800;
const H = 400;

function project(pin: MapPin): { x: number; y: number } {
  const x = ((pin.lng + 180) / 360) * W;
  const y = ((90 - pin.lat) / 180) * H;
  return { x, y };
}

function unproject(x: number, y: number): MapPin {
  const lng = (x / W) * 360 - 180;
  const lat = 90 - (y / H) * 180;
  return {
    lat: Math.max(-82, Math.min(82, Math.round(lat * 100) / 100)),
    lng: Math.max(-180, Math.min(180, Math.round(lng * 100) / 100)),
  };
}

export function WorldMapSvg({
  myPin,
  targetPin,
  pins,
  distancesKm,
  players,
  interactive = false,
  onSelectPin,
  className = '',
}: WorldMapSvgProps) {
  const handleClick = (e: MouseEvent<SVGSVGElement>) => {
    if (!interactive || !onSelectPin) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    onSelectPin(unproject(x, y));
  };

  const targetXY = targetPin ? project(targetPin) : null;
  const myXY = myPin ? project(myPin) : null;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      onClick={handleClick}
      className={`w-full h-full select-none rounded-2xl border border-[#2C3354] bg-[#0B162C] ${
        interactive ? 'cursor-crosshair' : ''
      } ${className}`}
    >
      {/* Subtle ocean grid */}
      <g stroke="#1D3354" strokeWidth="1" strokeDasharray="3 6">
        <line x1="0" y1="200" x2={W} y2="200" />
        <line x1="0" y1="100" x2={W} y2="100" />
        <line x1="0" y1="300" x2={W} y2="300" />
        <line x1="200" y1="0" x2="200" y2={H} />
        <line x1="400" y1="0" x2="400" y2={H} />
        <line x1="600" y1="0" x2="600" y2={H} />
      </g>

      {/* Stylized recognizable continent silhouettes (equirectangular approx) */}
      <g fill="#234847" stroke="#34D399" strokeOpacity="0.45" strokeWidth="1.2">
        {/* North America */}
        <path d="M55,68 L135,54 L235,58 L272,88 L244,126 L210,145 L198,176 L176,184 L152,162 L120,144 L96,112 Z" />
        {/* Greenland */}
        <path d="M275,26 L332,24 L344,54 L298,64 Z" />
        {/* South America */}
        <path d="M208,198 L256,198 L296,232 L286,282 L252,334 L228,358 L216,320 L204,264 Z" />
        {/* Europe */}
        <path d="M376,72 L428,60 L476,66 L484,96 L444,114 L406,120 L378,108 Z" />
        {/* UK & Iceland */}
        <path d="M352,58 L368,54 L370,66 L354,68 Z" />
        <path d="M380,82 L392,82 L394,96 L380,98 Z" />
        {/* Africa */}
        <path d="M374,132 L438,128 L478,150 L504,198 L480,264 L448,308 L420,302 L404,242 L368,200 Z" />
        {/* Madagascar */}
        <path d="M498,256 L512,250 L510,286 L496,288 Z" />
        {/* Asia */}
        <path d="M474,62 L578,48 L692,62 L732,96 L702,134 L672,158 L652,188 L612,184 L582,196 L546,184 L512,152 L478,124 Z" />
        {/* India / SE Asia */}
        <path d="M558,158 L592,162 L584,210 L562,212 Z" />
        <path d="M622,196 L658,196 L678,224 L644,234 Z" />
        {/* Japan */}
        <path d="M694,108 L712,102 L716,128 L698,136 Z" />
        {/* Australia */}
        <path d="M642,256 L712,248 L738,284 L718,322 L662,318 L638,288 Z" />
        {/* New Zealand */}
        <path d="M750,318 L764,312 L758,342 L744,344 Z" />
      </g>

      {/* Distance lines on reveal */}
      {targetXY && pins &&
        Object.entries(pins).map(([pid, pin]) => {
          const p = players.find((pl) => pl.id === pid);
          const xy = project(pin);
          return (
            <line
              key={`ln-${pid}`}
              x1={xy.x}
              y1={xy.y}
              x2={targetXY.x}
              y2={targetXY.y}
              stroke={p?.color || '#F5B841'}
              strokeWidth="2"
              strokeDasharray="5 4"
              strokeOpacity="0.85"
            />
          );
        })}

      {/* All player pins on reveal */}
      {pins &&
        Object.entries(pins).map(([pid, pin]) => {
          const p = players.find((pl) => pl.id === pid);
          const xy = project(pin);
          const dist = distancesKm?.[pid];
          return (
            <g key={`pin-${pid}`}>
              <circle cx={xy.x} cy={xy.y} r="9" fill={p?.color || '#38BDF8'} stroke="#0E101E" strokeWidth="2.5" />
              <text
                x={xy.x}
                y={xy.y - 13}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill="#FFFFFF"
                stroke="#0E101E"
                strokeWidth="3"
                paintOrder="stroke"
              >
                {p?.name || ''}{dist !== undefined ? ` (${dist} km)` : ''}
              </text>
            </g>
          );
        })}

      {/* My live pin during guessing */}
      {!pins && myXY && (
        <g>
          <circle cx={myXY.x} cy={myXY.y} r="13" fill="#FF6B57" fillOpacity="0.28" />
          <circle cx={myXY.x} cy={myXY.y} r="7.5" fill="#FF6B57" stroke="#FFFFFF" strokeWidth="2.5" />
        </g>
      )}

      {/* True target pin on reveal */}
      {targetXY && (
        <g>
          <circle cx={targetXY.x} cy={targetXY.y} r="16" fill="#34D399" fillOpacity="0.28" />
          <circle cx={targetXY.x} cy={targetXY.y} r="9" fill="#34D399" stroke="#FFFFFF" strokeWidth="3" />
          <text x={targetXY.x} y={targetXY.y + 4} textAnchor="middle" fontSize="11" fontWeight="900" fill="#0E101E">
            ★
          </text>
        </g>
      )}
    </svg>
  );
}
