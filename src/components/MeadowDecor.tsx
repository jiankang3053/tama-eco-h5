import React from 'react';
import { DECOR_ITEMS } from '../data/gameData';
import type { IslandTheme } from '../data/gameData';

interface MeadowDecorProps {
  activeDecors: string[];
  theme: IslandTheme;
}

export const MeadowDecor: React.FC<MeadowDecorProps> = ({ activeDecors, theme }) => {
  const isAurora = theme === 'aurora';

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {/* Dreamy fireflies / pollen motes */}
      {[
        { left: '16%', top: '24%', delay: '0s', size: 6 },
        { left: '78%', top: '18%', delay: '0.8s', size: 5 },
        { left: '84%', top: '44%', delay: '1.5s', size: 7 },
        { left: '22%', top: '52%', delay: '2.1s', size: 5 },
        { left: '54%', top: '28%', delay: '1.2s', size: 6 }
      ].map((mote, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            left: mote.left,
            top: mote.top,
            width: mote.size,
            height: mote.size,
            borderRadius: '50%',
            background: isAurora ? '#FFF08A' : '#FFFFFF',
            boxShadow: isAurora ? '0 0 12px 3px rgba(255, 240, 138, 0.85)' : '0 0 8px 2px rgba(255, 255, 255, 0.7)',
            animation: `fireflyFloat 3.6s ease-in-out ${mote.delay} infinite`
          }}
        />
      ))}

      {/* Rainbow Arch Decor */}
      {activeDecors.includes('decor-rainbow') && (
        <svg
          viewBox="0 0 120 74"
          style={{
            position: 'absolute',
            right: '6%',
            top: '20%',
            width: 112,
            height: 70,
            opacity: 0.92,
            animation: 'floatGentle 4.2s ease-in-out infinite'
          }}
        >
          <path d="M12 62 A48 48 0 0 1 108 62" fill="none" stroke="#FF6B8B" strokeWidth="7" strokeLinecap="round" />
          <path d="M19 62 A41 41 0 0 1 101 62" fill="none" stroke="#FFE14D" strokeWidth="7" strokeLinecap="round" />
          <path d="M26 62 A34 34 0 0 1 94 62" fill="none" stroke="#5BE8C1" strokeWidth="7" strokeLinecap="round" />
          <path d="M33 62 A27 27 0 0 1 87 62" fill="none" stroke="#66D9FF" strokeWidth="6" strokeLinecap="round" />
          <circle cx="16" cy="60" r="10" fill="#FFFDF7" stroke="#2A1B3D" strokeWidth="2.4" />
          <circle cx="104" cy="60" r="10" fill="#FFFDF7" stroke="#2A1B3D" strokeWidth="2.4" />
        </svg>
      )}

      {/* Spinning Pastel Windmill */}
      {activeDecors.includes('decor-windmill') && (
        <div
          style={{
            position: 'absolute',
            left: DECOR_ITEMS[0].position.left,
            bottom: DECOR_ITEMS[0].position.bottom,
            width: 56,
            height: 76,
            transform: 'translateX(-50%)'
          }}
        >
          <svg viewBox="0 0 64 84" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
            <path d="M27 78 L30 30 L34 30 L37 78 Z" fill="#FFF9EE" stroke="#2A1B3D" strokeWidth="2.8" strokeLinejoin="round" />
            <ellipse cx="32" cy="79" rx="14" ry="4" fill="rgba(42,27,61,0.18)" />
            <g style={{ transformOrigin: '32px 30px', animation: 'spinSlow 7s linear infinite' }}>
              {[0, 90, 180, 270].map((rot, idx) => (
                <path
                  key={rot}
                  d="M32 30 C35 20 44 12 40 6 C35 2 28 10 30 30 Z"
                  transform={`rotate(${rot} 32 30)`}
                  fill={idx % 2 === 0 ? '#FF85A1' : '#FFE14D'}
                  stroke="#2A1B3D"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
              ))}
              <circle cx="32" cy="30" r="5" fill="#5BE8C1" stroke="#2A1B3D" strokeWidth="2.5" />
            </g>
          </svg>
        </div>
      )}

      {/* Glowing Mushroom Lamp */}
      {activeDecors.includes('decor-mushroom') && (
        <div
          style={{
            position: 'absolute',
            left: DECOR_ITEMS[1].position.left,
            bottom: DECOR_ITEMS[1].position.bottom,
            width: 54,
            height: 58,
            transform: 'translateX(-50%)'
          }}
        >
          <svg viewBox="0 0 64 64" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
            {isAurora && (
              <circle cx="32" cy="28" r="28" fill="rgba(255, 224, 102, 0.36)" />
            )}
            <ellipse cx="32" cy="57" rx="14" ry="4" fill="rgba(42,27,61,0.2)" />
            <path d="M25 56 L27 32 L37 32 L39 56 Q32 60 25 56 Z" fill="#FFF6DC" stroke="#2A1B3D" strokeWidth="2.8" />
            <path d="M10 35 C12 10 52 10 54 35 Q32 42 10 35 Z" fill="#FF6B8B" stroke="#2A1B3D" strokeWidth="2.8" strokeLinejoin="round" />
            <circle cx="23" cy="24" r="4.5" fill="#FFF9EE" />
            <circle cx="40" cy="21" r="3.5" fill="#FFF9EE" />
            <circle cx="34" cy="31" r="2.8" fill="#FFE14D" />
          </svg>
        </div>
      )}

      {/* Lucky Clover Patch */}
      {activeDecors.includes('decor-clover') && (
        <div
          style={{
            position: 'absolute',
            left: DECOR_ITEMS[2].position.left,
            bottom: DECOR_ITEMS[2].position.bottom,
            width: 56,
            height: 44,
            transform: 'translateX(-50%)'
          }}
        >
          <svg viewBox="0 0 70 50" style={{ width: '100%', height: '100%' }}>
            <g transform="translate(22, 26)">
              <circle cx="-7" cy="-6" r="7" fill="#5BE8C1" stroke="#2A1B3D" strokeWidth="2.4" />
              <circle cx="7" cy="-6" r="7" fill="#5BE8C1" stroke="#2A1B3D" strokeWidth="2.4" />
              <circle cx="-7" cy="6" r="7" fill="#41D8A8" stroke="#2A1B3D" strokeWidth="2.4" />
              <circle cx="7" cy="6" r="7" fill="#41D8A8" stroke="#2A1B3D" strokeWidth="2.4" />
              <circle cx="0" cy="0" r="3.5" fill="#FFE14D" />
            </g>
            <g transform="translate(50, 32) scale(0.76)">
              <circle cx="-7" cy="-6" r="7" fill="#8CF78B" stroke="#2A1B3D" strokeWidth="2.6" />
              <circle cx="7" cy="-6" r="7" fill="#8CF78B" stroke="#2A1B3D" strokeWidth="2.6" />
              <circle cx="-7" cy="6" r="7" fill="#63DE6B" stroke="#2A1B3D" strokeWidth="2.6" />
              <circle cx="7" cy="6" r="7" fill="#63DE6B" stroke="#2A1B3D" strokeWidth="2.6" />
              <circle cx="0" cy="0" r="3.5" fill="#FF85A1" />
            </g>
          </svg>
        </div>
      )}
    </div>
  );
};
