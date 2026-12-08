import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';

interface StudioLampProps {
  lampOn: boolean;
  onToggle: () => void;
  idPrefix?: string;
}

export const StudioLamp: React.FC<StudioLampProps> = ({
  lampOn,
  onToggle,
  idPrefix = 'studio',
}) => {
  const { t, isBn } = useLanguage();
  const [pullOffset, setPullOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartYRef = useRef<number | null>(null);
  const didTriggerInDragRef = useRef(false);
  const maxDragOffsetRef = useRef(0);
  const onToggleRef = useRef(onToggle);
  onToggleRef.current = onToggle;

  useEffect(() => {
    if (!isDragging) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (dragStartYRef.current === null) return;
      const rawDelta = Math.max(0, e.clientY - dragStartYRef.current);
      const clamped = Math.min(44, rawDelta * 0.85);
      maxDragOffsetRef.current = Math.max(maxDragOffsetRef.current, clamped);
      setPullOffset(clamped);

      if (clamped >= 22 && !didTriggerInDragRef.current) {
        didTriggerInDragRef.current = true;
        onToggleRef.current();
      }
    };

    const handlePointerUp = () => {
      if (!didTriggerInDragRef.current && maxDragOffsetRef.current < 8) {
        onToggleRef.current();
      }
      dragStartYRef.current = null;
      didTriggerInDragRef.current = false;
      maxDragOffsetRef.current = 0;
      setIsDragging(false);
      setPullOffset(0);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isDragging]);

  const handleCordPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    dragStartYRef.current = e.clientY;
    didTriggerInDragRef.current = false;
    maxDragOffsetRef.current = 0;
    setIsDragging(true);
  };

  const triggerPullAnimation = () => {
    setPullOffset(24);
    onToggle();
    setTimeout(() => setPullOffset(0), 220);
  };

  const handleCordKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerPullAnimation();
    }
  };

  const beamDarkId = `${idPrefix}-beam-dark`;
  const beamLightId = `${idPrefix}-beam-light`;
  const shadeLitDarkId = `${idPrefix}-shade-lit-dark`;
  const shadeLitLightId = `${idPrefix}-shade-lit-light`;
  const shadeUnlitDarkId = `${idPrefix}-shade-unlit-dark`;
  const shadeUnlitLightId = `${idPrefix}-shade-unlit-light`;
  const poleMetalId = `${idPrefix}-pole-metal`;
  const brassAccentId = `${idPrefix}-brass-accent`;
  const bulbGlowId = `${idPrefix}-bulb-glow`;

  return (
    <div className="relative w-[250px] h-[270px] sm:w-[270px] sm:h-[340px] md:w-[280px] md:h-[390px] flex items-center justify-center select-none">
      {/* Warm Architectural Light Cone (Visible when ON) */}
      <svg
        viewBox="0 0 420 420"
        className={`absolute -inset-x-16 top-0 w-[calc(100%+8rem)] h-full pointer-events-none overflow-visible transition-opacity duration-500 ${
          lampOn ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={beamDarkId} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FAD8A6" stopOpacity="0.26" />
            <stop offset="45%" stopColor="#E6B16A" stopOpacity="0.10" />
            <stop offset="100%" stopColor="#E6B16A" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={beamLightId} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#D97706" stopOpacity="0.30" />
            <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </linearGradient>
        </defs>

        <polygon
          points="146,144 274,144 398,408 22,408"
          className="hidden dark:block"
          fill={`url(#${beamDarkId})`}
        />
        <polygon
          points="146,144 274,144 398,408 22,408"
          className="block dark:hidden"
          fill={`url(#${beamLightId})`}
        />
      </svg>

      {/* Floor / Studio Lamp Hardware SVG */}
      <svg
        viewBox="0 0 280 400"
        className="w-full h-full overflow-visible"
        aria-label="Interactive studio lamp"
      >
        <defs>
          <linearGradient id={shadeLitDarkId} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#CF9653" />
            <stop offset="50%" stopColor="#EAC186" />
            <stop offset="92%" stopColor="#FCE9C9" />
            <stop offset="100%" stopColor="#FFF6E5" />
          </linearGradient>

          <linearGradient id={shadeLitLightId} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#9E581C" />
            <stop offset="48%" stopColor="#C87E34" />
            <stop offset="90%" stopColor="#E6A954" />
            <stop offset="100%" stopColor="#F5CC82" />
          </linearGradient>

          <linearGradient id={shadeUnlitDarkId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#26282E" />
            <stop offset="55%" stopColor="#1B1D22" />
            <stop offset="100%" stopColor="#141519" />
          </linearGradient>

          <linearGradient id={shadeUnlitLightId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#5C5E66" />
            <stop offset="55%" stopColor="#45474E" />
            <stop offset="100%" stopColor="#32343A" />
          </linearGradient>

          <linearGradient id={poleMetalId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3B3D42" />
            <stop offset="35%" stopColor="#232428" />
            <stop offset="100%" stopColor="#121316" />
          </linearGradient>

          <linearGradient id={brassAccentId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E0BF88" />
            <stop offset="50%" stopColor="#B9935A" />
            <stop offset="100%" stopColor="#7C5E34" />
          </linearGradient>

          <radialGradient id={bulbGlowId} cx="50%" cy="40%" r="55%">
            <stop offset="0%" stopColor="#FFF9EC" stopOpacity="0.98" />
            <stop offset="45%" stopColor="#F5C77E" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#E6A957" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft Floor Contact Shadow */}
        <ellipse
          cx="140"
          cy="376"
          rx={lampOn ? 58 : 48}
          ry="8"
          className="fill-black/25 dark:fill-black/65 transition-all duration-500"
        />

        {/* Weighted Base */}
        <ellipse cx="140" cy="372" rx="46" ry="7.5" fill="#18191D" />
        <ellipse
          cx="140"
          cy="369.5"
          rx="43"
          ry="6"
          fill={`url(#${poleMetalId})`}
          stroke={lampOn ? 'rgba(235, 195, 130, 0.35)' : 'rgba(255,255,255,0.08)'}
          strokeWidth="0.8"
        />
        <rect x="131" y="361" width="18" height="7" rx="2" fill={`url(#${brassAccentId})`} />

        {/* Main Vertical Stem */}
        <rect x="136.5" y="146" width="7" height="216" rx="1.5" fill={`url(#${poleMetalId})`} />
        <line
          x1="138.2"
          y1="150"
          x2="138.2"
          y2="360"
          stroke={lampOn ? 'rgba(252, 226, 178, 0.36)' : 'rgba(255,255,255,0.12)'}
          strokeWidth="1"
        />

        {/* Brass Collars */}
        <rect x="134.5" y="256" width="11" height="6" rx="1.5" fill={`url(#${brassAccentId})`} />
        <rect x="134.5" y="148" width="11" height="10" rx="2" fill={`url(#${brassAccentId})`} />

        {/* Inner Shade Rim & Bulb */}
        <ellipse
          cx="140"
          cy="144"
          rx="64"
          ry="11"
          fill={lampOn ? '#432A14' : '#111216'}
          className="transition-colors duration-500"
        />
        {lampOn && (
          <>
            <circle cx="140" cy="144" r="34" fill={`url(#${bulbGlowId})`} />
            <ellipse cx="140" cy="145" rx="9" ry="7" fill="#FFF8E8" />
          </>
        )}

        {/* Tapered Architectural Lampshade */}
        {lampOn ? (
          <>
            <path
              d="M 96 58 Q 140 53 184 58 L 204 144 Q 140 151 76 144 Z"
              fill={`url(#${shadeLitDarkId})`}
              stroke="rgba(255, 240, 210, 0.45)"
              strokeWidth="1"
              className="hidden dark:block"
            />
            <path
              d="M 96 58 Q 140 53 184 58 L 204 144 Q 140 151 76 144 Z"
              fill={`url(#${shadeLitLightId})`}
              stroke="rgba(120, 66, 18, 0.55)"
              strokeWidth="1.1"
              className="block dark:hidden"
            />
          </>
        ) : (
          <>
            <path
              d="M 96 58 Q 140 53 184 58 L 204 144 Q 140 151 76 144 Z"
              fill={`url(#${shadeUnlitDarkId})`}
              stroke="rgba(160, 165, 180, 0.22)"
              strokeWidth="1"
              className="hidden dark:block"
            />
            <path
              d="M 96 58 Q 140 53 184 58 L 204 144 Q 140 151 76 144 Z"
              fill={`url(#${shadeUnlitLightId})`}
              stroke="rgba(34, 34, 34, 0.45)"
              strokeWidth="1.1"
              className="block dark:hidden"
            />
          </>
        )}

        <ellipse
          cx="140"
          cy="58"
          rx="44"
          ry="5"
          className={
            lampOn
              ? 'fill-[#8F4E18] dark:fill-[#BD8244]'
              : 'fill-[#32343A] dark:fill-[#25272E]'
          }
          opacity="0.92"
        />

        {/* Pull-Cord Line & Brass Bead */}
        <line
          x1="178"
          y1="145"
          x2="178"
          y2={212 + pullOffset}
          strokeWidth="1.75"
          strokeLinecap="round"
          className={`${
            lampOn
              ? 'stroke-[#4A3219] dark:stroke-[#F5DFBA]'
              : 'stroke-[#222222] dark:stroke-[#9A9EA8]'
          } ${!isDragging ? 'transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]' : ''}`}
        />
        <circle cx="178" cy="147" r="2.2" fill={`url(#${brassAccentId})`} />

        <g
          transform={`translate(178, ${215 + pullOffset})`}
          className={!isDragging ? 'transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]' : ''}
        >
          <ellipse
            cx="0"
            cy="0"
            rx="4.4"
            ry="6.8"
            strokeWidth="1"
            className={
              lampOn
                ? 'fill-[#9A6326] stroke-[#4A3219] dark:fill-[#E7C084] dark:stroke-[#FFF3DC]'
                : 'fill-[#3F4147] stroke-[#1A1A1C] dark:fill-[#A6AAB4] dark:stroke-white/35'
            }
          />
          {!lampOn && !isDragging && (
            <circle
              cx="0"
              cy="0"
              r="11"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              className="text-[#666666] dark:text-[#D4A24C]/55 animate-ping"
              style={{ animationDuration: '2.6s' }}
            />
          )}
        </g>

        {/* Generous Invisible Drag/Click Hit Target */}
        <rect
          x="152"
          y="142"
          width="54"
          height={102 + pullOffset}
          fill="transparent"
          role="button"
          tabIndex={0}
          aria-label={lampOn ? 'Turn off lamp' : 'Pull cord to turn on lamp'}
          onPointerDown={handleCordPointerDown}
          onKeyDown={handleCordKeyDown}
          className={`${isDragging ? 'cursor-grabbing' : 'cursor-grab'} touch-none focus:outline-none`}
        />
      </svg>

      {/* Subtle Micro Label next to Pull-Cord */}
      <button
        type="button"
        onClick={triggerPullAnimation}
        style={{ transform: `translateY(${pullOffset}px)` }}
        className={`absolute left-[68%] top-[53%] text-left cursor-pointer group focus:outline-none whitespace-nowrap ${
          !isDragging ? 'transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]' : ''
        }`}
      >
        <span
          className={`block text-[10px] font-mono uppercase tracking-[0.12em] transition-colors ${
            lampOn
              ? 'text-[#7A6B58] dark:text-[#A89B87]/75 hover:text-[#222222] dark:hover:text-[#F4E6CE]'
              : 'text-[#555555] dark:text-[#A1A1AA] group-hover:text-[#111111] dark:group-hover:text-[#F4E6CE]'
          }`}
        >
          {lampOn
            ? isBn
              ? 'নেভাতে টানুন'
              : 'Pull to dim'
            : t('Pull down for light')}
        </span>
      </button>
    </div>
  );
};
