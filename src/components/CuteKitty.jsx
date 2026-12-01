import React from 'react';

const HALO_HEARTS = [
  { angle: -90, r: 84, color: '#e6396b', size: 15, delay: '0s' },
  { angle: -65, r: 96, color: '#f48aa5', size: 11, delay: '0.15s' },
  { angle: -38, r: 86, color: '#f5b857', size: 13, delay: '0.28s' },
  { angle: -12, r: 95, color: '#e6396b', size: 14, delay: '0.1s' },
  { angle: 16, r: 84, color: '#ff7096', size: 12, delay: '0.32s' },
  { angle: 44, r: 94, color: '#d43663', size: 14, delay: '0.2s' },
  { angle: 72, r: 82, color: '#f5b857', size: 11, delay: '0.4s' },
  { angle: 108, r: 82, color: '#f48aa5', size: 12, delay: '0.35s' },
  { angle: 136, r: 94, color: '#e6396b', size: 14, delay: '0.18s' },
  { angle: 164, r: 84, color: '#ff7096', size: 12, delay: '0.26s' },
  { angle: 192, r: 95, color: '#f5b857', size: 13, delay: '0.12s' },
  { angle: 218, r: 86, color: '#d43663', size: 14, delay: '0.3s' },
  { angle: 245, r: 96, color: '#f48aa5', size: 11, delay: '0.08s' },
];

export default function CuteKitty({ mood = 'normal', size = 156 }) {
  const isHappy = mood === 'happy';
  const isPleading = mood === 'pleading';

  return (
    <div
      className={`kitty-wrap ${isHappy ? 'kitty-happy' : ''} ${isPleading ? 'kitty-pleading' : ''}`}
      style={{ width: size * 1.45, height: size * 1.25 }}
    >
      <svg
        viewBox="-120 -110 240 220"
        width="100%"
        height="100%"
        aria-hidden="true"
        className="kitty-svg"
      >
        {/* Celebratory Heart Ring (shown when accepted!) */}
        {isHappy &&
          HALO_HEARTS.map((h, i) => {
            const rad = (h.angle * Math.PI) / 180;
            const hx = Math.cos(rad) * h.r;
            const hy = Math.sin(rad) * (h.r * 0.86) - 4;
            return (
              <g
                key={i}
                transform={`translate(${hx}, ${hy}) scale(${h.size / 20})`}
                className="kitty-halo-heart"
                style={{ animationDelay: h.delay }}
              >
                <path
                  d="M0 6 C-12 -6 -18 5 0 18 C18 5 12 -6 0 6 Z"
                  fill={h.color}
                />
              </g>
            );
          })}

        <g className="kitty-body-group">
          {/* Left & Right Ears */}
          <path
            d="M-46 -28 L-55 -74 L-16 -50 Z"
            fill="#ffffff"
            stroke="#4b3b36"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <path d="M-42 -35 L-48 -63 L-23 -47 Z" fill="#f7bcc8" />

          <path
            d="M46 -28 L55 -74 L16 -50 Z"
            fill="#ffffff"
            stroke="#4b3b36"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <path d="M42 -35 L48 -63 L23 -47 Z" fill="#f7bcc8" />

          {/* Plump Body */}
          <ellipse
            cx="0"
            cy="46"
            rx="38"
            ry="34"
            fill="#ffffff"
            stroke="#4b3b36"
            strokeWidth="4.2"
          />

          {/* Little feet */}
          <ellipse
            cx="-18"
            cy="76"
            rx="12"
            ry="8"
            fill="#ffffff"
            stroke="#4b3b36"
            strokeWidth="3.8"
          />
          <ellipse
            cx="18"
            cy="76"
            rx="12"
            ry="8"
            fill="#ffffff"
            stroke="#4b3b36"
            strokeWidth="3.8"
          />

          {/* Head */}
          <ellipse
            cx="0"
            cy="-12"
            rx="54"
            ry="44"
            fill="#ffffff"
            stroke="#4b3b36"
            strokeWidth="4.2"
          />

          {/* Cute Whiskers */}
          <g stroke="#4b3b36" strokeWidth="2.8" strokeLinecap="round">
            <line x1="-47" y1="-13" x2="-67" y2="-18" />
            <line x1="-48" y1="-3" x2="-68" y2="-2" />
            <line x1="47" y1="-13" x2="67" y2="-18" />
            <line x1="48" y1="-3" x2="68" y2="-2" />
          </g>

          {/* Rosy Blush Cheeks */}
          <ellipse cx="-32" cy="1" rx="10.5" ry="6" fill="#f48ea3" opacity={isHappy ? 0.72 : 0.48} />
          <ellipse cx="32" cy="1" rx="10.5" ry="6" fill="#f48ea3" opacity={isHappy ? 0.72 : 0.48} />

          {/* Eyes */}
          {isHappy ? (
            <g fill="none" stroke="#3b2c27" strokeWidth="4.2" strokeLinecap="round">
              <path d="M-29 -10 Q-20 -22 -11 -10" />
              <path d="M11 -10 Q20 -22 29 -10" />
            </g>
          ) : (
            <g>
              <circle cx="-21" cy="-12" r={isPleading ? 7.2 : 6} fill="#3b2c27" />
              <circle cx="21" cy="-12" r={isPleading ? 7.2 : 6} fill="#3b2c27" />
              <circle cx="-23" cy="-14.5" r={isPleading ? 2.6 : 2} fill="#ffffff" />
              <circle cx="19" cy="-14.5" r={isPleading ? 2.6 : 2} fill="#ffffff" />
              {isPleading && (
                <>
                  <circle cx="-18.5" cy="-9.5" r="1.4" fill="#ffffff" />
                  <circle cx="23.5" cy="-9.5" r="1.4" fill="#ffffff" />
                </>
              )}
            </g>
          )}

          {/* Tiny pink nose & cat smile (:3) */}
          <ellipse cx="0" cy="-3" rx="3.4" ry="2.3" fill="#f08ea2" />
          <path
            d="M-9 2 Q-4.5 9 0 3 Q4.5 9 9 2"
            fill="none"
            stroke="#4b3b36"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Plump Red Heart Held Close */}
          <path
            d="M0 37 C-22 18 -30 37 0 60 C30 37 22 18 0 37 Z"
            fill="#df345d"
            stroke="#8a1a35"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Heart highlight */}
          <ellipse cx="-8" cy="36" rx="3.5" ry="2" fill="#ff9eb5" opacity="0.65" transform="rotate(-25 -8 36)" />

          {/* Little White Paws Holding Heart */}
          <ellipse
            cx="-18"
            cy="50"
            rx="10"
            ry="7.5"
            fill="#ffffff"
            stroke="#4b3b36"
            strokeWidth="3.5"
            transform="rotate(20 -18 50)"
          />
          <ellipse
            cx="18"
            cy="50"
            rx="10"
            ry="7.5"
            fill="#ffffff"
            stroke="#4b3b36"
            strokeWidth="3.5"
            transform="rotate(-20 18 50)"
          />
        </g>
      </svg>
    </div>
  );
}
