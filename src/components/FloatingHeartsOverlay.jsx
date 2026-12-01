import React, { useMemo } from 'react';

export default function FloatingHeartsOverlay({ active, intense = false }) {
  const hearts = useMemo(() => {
    const count = 28;
    const colors = ['#e6396b', '#f26a8d', '#ff8fab', '#d82e5f', '#f79ab5'];
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${4 + ((i * 37) % 92)}%`,
      size: 14 + (i % 5) * 7,
      duration: `${4.2 + (i % 6) * 0.9}s`,
      delay: `${(i * 0.27) % 3.8}s`,
      color: colors[i % colors.length],
      sway: (i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 10),
    }));
  }, []);

  if (!active) return null;

  return (
    <div className={`hearts-overlay ${intense ? 'hearts-intense' : ''}`} aria-hidden="true">
      {hearts.map((h) => (
        <span
          key={h.id}
          className="floating-heart-item"
          style={{
            left: h.left,
            width: `${h.size}px`,
            height: `${h.size}px`,
            animationDuration: h.duration,
            animationDelay: h.delay,
            '--sway': `${h.sway}px`,
          }}
        >
          <svg viewBox="0 0 24 24" width="100%" height="100%" fill={h.color}>
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </span>
      ))}
    </div>
  );
}
