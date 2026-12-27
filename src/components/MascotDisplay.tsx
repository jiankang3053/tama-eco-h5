import React from 'react';
import type { EvolutionStage } from '../data/gameData';

export interface EquippedAccessories {
  head: string | null;
  eyes: string | null;
  neck: string | null;
}

interface MascotDisplayProps {
  stage: EvolutionStage;
  equipped: EquippedAccessories;
  animState?: 'idle' | 'poke' | 'jump' | 'dance';
  eggTaps?: number;
  size?: number;
  onTap?: (e: React.MouseEvent | React.TouchEvent) => void;
  interactive?: boolean;
}

/**
 * Shared SVG coordinate system: viewBox="0 0 200 200" mapped 1:1 over the 640x640 sprite canvas.
 * Verified anchor points against mossy-stage2.png & mossy-stage3.png:
 * - Eyes center Y: ~90 (45%), left eye X: ~80, right eye X: ~120
 * - Head dome top Y: ~56 (28%), ear sides X: ~54 & ~146 at Y: ~86
 * - Neck / upper chest Y: ~112–124
 */
export const AccessoryOverlaySvg: React.FC<{
  equipped: EquippedAccessories;
  stage: EvolutionStage;
}> = ({ equipped, stage }) => {
  if (stage === 1) return null;
  const isStage3 = stage === 3;

  return (
    <svg
      viewBox="0 0 200 200"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        overflow: 'visible'
      }}
    >
      {/* Rainbow Sparkle Aura (behind or framing character) */}
      {equipped.neck === 'neck-aura' && (
        <g>
          <ellipse
            cx="100"
            cy="104"
            rx="78"
            ry="76"
            fill="none"
            stroke="url(#rainbowAuraGrad)"
            strokeWidth="5"
            strokeDasharray="10 8"
            opacity="0.92"
          />
          <path d="M28 54 L31 61 L38 64 L31 67 L28 74 L25 67 L18 64 L25 61 Z" fill="#FFE14D" stroke="#2A1B3D" strokeWidth="1.8" />
          <path d="M174 48 L176 53 L181 55 L176 57 L174 62 L172 57 L167 55 L172 53 Z" fill="#FF79B0" stroke="#2A1B3D" strokeWidth="1.8" />
          <path d="M168 148 L171 154 L177 157 L171 160 L168 166 L165 160 L159 157 L165 154 Z" fill="#55D6FF" stroke="#2A1B3D" strokeWidth="1.8" />
        </g>
      )}

      {/* NECK SLOT */}
      {equipped.neck === 'neck-scarf' && (
        <g transform={isStage3 ? 'translate(0, 6)' : ''}>
          {/* Cozy tangerine striped knit scarf */}
          <path
            d="M57 109 Q100 127 143 109 Q146 119 138 124 Q100 139 62 124 Q54 119 57 109 Z"
            fill="#FF793F"
            stroke="#2A1B3D"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path d="M74 117 Q77 125 75 129" stroke="#FFE14D" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M92 122 Q95 130 93 133" stroke="#FFF9EE" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M112 122 Q115 130 113 133" stroke="#FFE14D" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M128 116 Q131 124 129 128" stroke="#FFF9EE" strokeWidth="3.2" strokeLinecap="round" />
          {/* Dangling scarf tail */}
          <path
            d="M118 123 L133 121 L140 144 Q132 149 123 144 Z"
            fill="#FF6B35"
            stroke="#2A1B3D"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <line x1="124" y1="136" x2="136" y2="135" stroke="#FFE14D" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {equipped.neck === 'neck-camera' && (
        <g transform={isStage3 ? 'translate(0, 8)' : ''}>
          {/* Camera strap */}
          <path
            d="M66 112 Q100 136 134 112"
            fill="none"
            stroke="#2A1B3D"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Cute pastel mint retro camera */}
          <g transform="translate(84, 121)">
            <rect x="0" y="3" width="32" height="22" rx="6" fill="#4BE3B5" stroke="#2A1B3D" strokeWidth="2.8" />
            <rect x="4" y="0" width="9" height="4" rx="2" fill="#FFE14D" stroke="#2A1B3D" strokeWidth="2.2" />
            <circle cx="17" cy="14" r="7.5" fill="#FFF9EE" stroke="#2A1B3D" strokeWidth="2.6" />
            <circle cx="17" cy="14" r="4.2" fill="#3B2A54" />
            <circle cx="15.2" cy="12.2" r="1.5" fill="#FFFFFF" />
            <circle cx="27" cy="8" r="1.8" fill="#FF5C8A" />
          </g>
        </g>
      )}

      {/* EYES SLOT */}
      {equipped.eyes === 'eyes-heart' && (
        <g transform="translate(0, 1)">
          {/* Bridge */}
          <path d="M93 88 Q100 84 107 88" fill="none" stroke="#2A1B3D" strokeWidth="3" strokeLinecap="round" />
          {/* Left Heart Lens */}
          <path
            d="M79 101 C65 92 62 79 71 76 C76 74 79 79 79 81 C79 79 82 74 87 76 C96 79 93 92 79 101 Z"
            fill="rgba(255, 92, 138, 0.72)"
            stroke="#2A1B3D"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M70 81 L74 84" stroke="#FFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
          {/* Right Heart Lens */}
          <path
            d="M121 101 C107 92 104 79 113 76 C118 74 121 79 121 81 C121 79 124 74 129 76 C138 79 135 92 121 101 Z"
            fill="rgba(255, 92, 138, 0.72)"
            stroke="#2A1B3D"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M112 81 L116 84" stroke="#FFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
        </g>
      )}

      {equipped.eyes === 'eyes-star' && (
        <g>
          {/* Cool Y2K cyan-yellow visor shades */}
          <path
            d="M59 83 Q100 76 141 83 L137 97 Q122 103 106 96 L100 92 L94 96 Q78 103 63 97 Z"
            fill="url(#cyberVisorGrad)"
            stroke="#2A1B3D"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path d="M68 85 L80 94" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" opacity="0.8" />
          <path d="M77 83 L86 90" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
          <path d="M118 84 L129 93" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" opacity="0.8" />
        </g>
      )}

      {equipped.eyes === 'eyes-round' && (
        <g>
          <circle cx="79" cy="89" r="14" fill="rgba(255,255,255,0.22)" stroke="#5B3FD9" strokeWidth="3.2" />
          <circle cx="121" cy="89" r="14" fill="rgba(255,255,255,0.22)" stroke="#5B3FD9" strokeWidth="3.2" />
          <path d="M93 88 Q100 84 107 88" fill="none" stroke="#5B3FD9" strokeWidth="3" strokeLinecap="round" />
          <line x1="65" y1="88" x2="55" y2="85" stroke="#5B3FD9" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="135" y1="88" x2="145" y2="85" stroke="#5B3FD9" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M72 82 L76 85" stroke="#FFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.9" />
          <path d="M114 82 L118 85" stroke="#FFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.9" />
        </g>
      )}

      {/* HEAD SLOT */}
      {equipped.head === 'head-headphones' && (
        <g transform={isStage3 ? 'translate(0, -4)' : ''}>
          {/* Glossy tangerine Y2K headband arch */}
          <path
            d="M49 85 C48 40 152 40 151 85"
            fill="none"
            stroke="#2A1B3D"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M49 85 C48 40 152 40 151 85"
            fill="none"
            stroke="#FF6B35"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path
            d="M72 52 Q100 44 128 52"
            fill="none"
            stroke="#FFE14D"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.9"
          />
          {/* Left Earcup */}
          <rect x="38" y="74" width="18" height="30" rx="9" fill="#FF6B35" stroke="#2A1B3D" strokeWidth="3.2" />
          <rect x="49" y="77" width="8" height="24" rx="4" fill="#FFF9EE" stroke="#2A1B3D" strokeWidth="2.5" />
          <circle cx="44" cy="89" r="3" fill="#FFE14D" />
          {/* Right Earcup */}
          <rect x="144" y="74" width="18" height="30" rx="9" fill="#FF6B35" stroke="#2A1B3D" strokeWidth="3.2" />
          <rect x="143" y="77" width="8" height="24" rx="4" fill="#FFF9EE" stroke="#2A1B3D" strokeWidth="2.5" />
          <circle cx="156" cy="89" r="3" fill="#FFE14D" />
        </g>
      )}

      {equipped.head === 'head-strawhat' && (
        <g transform={isStage3 ? 'translate(0, -10) rotate(-6 100 54)' : 'translate(0, -2) rotate(-6 100 54)'}>
          {/* Brim */}
          <ellipse cx="100" cy="60" rx="52" ry="12" fill="#FFE082" stroke="#2A1B3D" strokeWidth="3.2" />
          {/* Dome */}
          <path
            d="M66 59 C68 35 132 35 134 59 Z"
            fill="#FFD166"
            stroke="#2A1B3D"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Strawberry pink ribbon */}
          <path
            d="M67 54 Q100 62 133 54 L134 60 Q100 67 66 60 Z"
            fill="#FF5C8A"
            stroke="#2A1B3D"
            strokeWidth="2.4"
          />
          {/* Cute tiny strawberry emblem */}
          <circle cx="122" cy="54" r="5.5" fill="#FF4757" stroke="#2A1B3D" strokeWidth="2" />
          <path d="M119 49 L122 52 L125 49" fill="none" stroke="#2ED573" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {equipped.head === 'head-crown' && (
        <g transform={isStage3 ? 'translate(0, -16)' : 'translate(0, -4)'}>
          <path
            d="M72 58 L67 34 L86 46 L100 28 L114 46 L133 34 L128 58 Z"
            fill="#FFE14D"
            stroke="#2A1B3D"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <circle cx="100" cy="48" r="4.5" fill="#FF5C8A" stroke="#2A1B3D" strokeWidth="2" />
          <circle cx="82" cy="51" r="3" fill="#55D6FF" stroke="#2A1B3D" strokeWidth="1.8" />
          <circle cx="118" cy="51" r="3" fill="#5BE8C1" stroke="#2A1B3D" strokeWidth="1.8" />
        </g>
      )}

      {equipped.head === 'head-ribbon' && (
        <g transform={isStage3 ? 'translate(22, -4) rotate(14 100 54)' : 'translate(22, 4) rotate(14 100 54)'}>
          <path
            d="M100 54 C86 42 74 44 76 58 C78 68 92 64 100 57 Z"
            fill="#FF5C8A"
            stroke="#2A1B3D"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M100 54 C114 42 126 44 124 58 C122 68 108 64 100 57 Z"
            fill="#FF5C8A"
            stroke="#2A1B3D"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="100" cy="55" r="6" fill="#FFE14D" stroke="#2A1B3D" strokeWidth="2.6" />
        </g>
      )}

      <defs>
        <linearGradient id="cyberVisorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(56, 239, 215, 0.88)" />
          <stop offset="55%" stopColor="rgba(108, 92, 231, 0.84)" />
          <stop offset="100%" stopColor="rgba(255, 92, 138, 0.86)" />
        </linearGradient>
        <linearGradient id="rainbowAuraGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE14D" />
          <stop offset="35%" stopColor="#FF5C8A" />
          <stop offset="70%" stopColor="#55D6FF" />
          <stop offset="100%" stopColor="#5BE8C1" />
        </linearGradient>
      </defs>
    </svg>
  );
};

/**
 * Dynamic Cracking Eco-Egg (Stage 1) matched 1:1 to Mossy's exact cel-shaded outline & pastel mint palette!
 */
const EcoEggSvg: React.FC<{ taps: number }> = ({ taps }) => (
  <svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
    <defs>
      <radialGradient id="eggGlow" cx="50%" cy="52%" r="50%">
        <stop offset="0%" stopColor="#FFF59D" stopOpacity={0.35 + taps * 0.22} />
        <stop offset="100%" stopColor="#5BE8C1" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="eggShell" x1="25%" y1="15%" x2="80%" y2="95%">
        <stop offset="0%" stopColor="#E9FFF3" />
        <stop offset="55%" stopColor="#C9F5DE" />
        <stop offset="100%" stopColor="#9CE8C6" />
      </linearGradient>
    </defs>

    {/* Warm aura behind egg grows with taps */}
    <circle cx="100" cy="108" r={72 + taps * 8} fill="url(#eggGlow)" />

    {/* Floating kawaii sparkles around egg */}
    <path d="M32 62 L35 69 L42 72 L35 75 L32 82 L29 75 L22 72 L29 69 Z" fill="#FFE14D" stroke="#2A1B3D" strokeWidth="2" />
    <path d="M168 56 L170 61 L175 63 L170 65 L168 70 L166 65 L161 63 L166 61 Z" fill="#FF85AC" stroke="#2A1B3D" strokeWidth="1.8" />
    <circle cx="164" cy="138" r="4" fill="#FFE14D" stroke="#2A1B3D" strokeWidth="1.8" />
    <circle cx="34" cy="144" r="3.5" fill="#5BE8C1" stroke="#2A1B3D" strokeWidth="1.8" />

    {/* Glowing sprout bud peeking on top */}
    <g transform="translate(100, 44)">
      <path d="M0 10 Q-2 -4 0 -10" stroke="#2A1B3D" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path
        d="M-1 -6 C-18 -20 -30 -8 -20 4 C-12 12 -3 4 -1 -2 Z"
        fill="#7CE86B"
        stroke="#2A1B3D"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M1 -6 C18 -20 30 -8 20 4 C12 12 3 4 1 -2 Z"
        fill="#9BF37D"
        stroke="#2A1B3D"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="-10" r="3.5" fill="#FFE66D" stroke="#2A1B3D" strokeWidth="1.6" />
    </g>

    {/* Main plump egg body */}
    <path
      d="M100 46 C136 46 158 84 156 124 C154 156 130 174 100 174 C70 174 46 156 44 124 C42 84 64 46 100 46 Z"
      fill="url(#eggShell)"
      stroke="#2A1B3D"
      strokeWidth="4.6"
      strokeLinejoin="round"
    />

    {/* Glossy cel-highlight */}
    <ellipse cx="75" cy="82" rx="10" ry="18" transform="rotate(24 75 82)" fill="#FFFFFF" opacity="0.72" />
    <circle cx="65" cy="103" r="4" fill="#FFFFFF" opacity="0.72" />

    {/* Rosy blush cheeks on egg */}
    <ellipse cx="72" cy="116" rx="9" ry="5.5" fill="#FF92B2" opacity="0.7" />
    <ellipse cx="128" cy="116" rx="9" ry="5.5" fill="#FF92B2" opacity="0.7" />

    {/* Signature yellow 5-petal flower emblem */}
    <g transform="translate(100, 128)">
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse
          key={deg}
          cx="0"
          cy="-9"
          rx="6.2"
          ry="8"
          transform={`rotate(${deg})`}
          fill="#FFE47A"
          stroke="#C89B3C"
          strokeWidth="1.8"
        />
      ))}
      <circle cx="0" cy="0" r="5" fill="#FFF3B0" />
    </g>

    {/* Dynamic golden crack line widening per tap */}
    {taps >= 1 && (
      <path
        d="M68 86 L84 96 L96 84 L112 97 L130 88"
        fill="none"
        stroke="#FFF07C"
        strokeWidth={taps >= 2 ? 7 : 4.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.95"
      />
    )}
    {taps >= 1 && (
      <path
        d="M68 86 L84 96 L96 84 L112 97 L130 88"
        fill="none"
        stroke="#2A1B3D"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
    {taps >= 2 && (
      <g>
        <path d="M96 84 L100 68" stroke="#FFF07C" strokeWidth="5" strokeLinecap="round" />
        <path d="M96 84 L100 68" stroke="#2A1B3D" strokeWidth="2.4" strokeLinecap="round" />
        {/* Light rays bursting out */}
        <line x1="100" y1="62" x2="100" y2="30" stroke="#FFE14D" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
        <line x1="76" y1="74" x2="54" y2="54" stroke="#FFE14D" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
        <line x1="124" y1="74" x2="146" y2="54" stroke="#FFE14D" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
      </g>
    )}
  </svg>
);

export const MascotDisplay: React.FC<MascotDisplayProps> = ({
  stage,
  equipped,
  animState = 'idle',
  eggTaps = 0,
  size = 210,
  onTap,
  interactive = true
}) => {
  const animClass =
    stage === 1
      ? animState === 'poke'
        ? 'egg-wobble'
        : 'mascot-breathe'
      : animState === 'poke'
        ? 'mascot-poke'
        : animState === 'jump'
          ? 'mascot-jump'
          : animState === 'dance'
            ? 'mascot-dance'
            : 'mascot-breathe';

  return (
    <div
      onClick={onTap}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      style={{
        position: 'relative',
        width: size,
        height: size,
        cursor: interactive ? 'pointer' : 'default',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        touchAction: 'manipulation'
      }}
    >
      {/* Ground soft contact shadow */}
      <div
        style={{
          position: 'absolute',
          bottom: size * 0.08,
          left: '50%',
          transform: 'translateX(-50%)',
          width: size * 0.56,
          height: size * 0.11,
          borderRadius: '50%',
          background: 'rgba(42, 27, 61, 0.2)',
          filter: 'blur(4px)',
          pointerEvents: 'none'
        }}
      />

      <div
        className={animClass}
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          transformOrigin: '50% 82%'
        }}
      >
        {stage === 1 ? (
          <EcoEggSvg taps={eggTaps} />
        ) : (
          <>
            <img
              src={stage === 3 ? './assets/mossy-stage3.png' : './assets/mossy-stage2.png'}
              alt="芽团生态小精灵"
              draggable={false}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                display: 'block',
                filter: 'drop-shadow(0 6px 10px rgba(42, 27, 61, 0.14))'
              }}
            />
            <AccessoryOverlaySvg equipped={equipped} stage={stage} />
          </>
        )}
      </div>
    </div>
  );
};
