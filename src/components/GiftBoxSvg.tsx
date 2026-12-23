import { useId } from 'react';
import { BowStyle, GiftPattern, GiftShape } from '../types';

interface GiftBoxSvgProps {
  shape: GiftShape;
  boxColor: string;
  ribbonColor: string;
  pattern: GiftPattern;
  bowStyle: BowStyle;
  isOpen?: boolean;
  className?: string;
}

function shadeColor(hex: string, percent: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + percent));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + percent));
  const b = Math.max(0, Math.min(255, (num & 255) + percent));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function getPatternOverlay(pattern: GiftPattern, baseHex: string, id: string) {
  const light = shadeColor(baseHex, 42);
  const dark = shadeColor(baseHex, -28);

  if (pattern === 'stripes') {
    return (
      <pattern id={id} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
        <rect width="12" height="12" fill="transparent" />
        <rect x="0" y="0" width="4" height="12" fill={light} fillOpacity="0.28" />
      </pattern>
    );
  }
  if (pattern === 'dots') {
    return (
      <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse">
        <circle cx="4" cy="4" r="2" fill="#FFF8EB" fillOpacity="0.3" />
        <circle cx="11" cy="11" r="1.7" fill="#FFF8EB" fillOpacity="0.24" />
      </pattern>
    );
  }
  if (pattern === 'plaid') {
    return (
      <pattern id={id} width="18" height="18" patternUnits="userSpaceOnUse">
        <rect x="0" y="6" width="18" height="4" fill={dark} fillOpacity="0.32" />
        <rect x="6" y="0" width="4" height="18" fill={dark} fillOpacity="0.32" />
        <line x1="0" y1="8" x2="18" y2="8" stroke="#FFF8EB" strokeOpacity="0.22" strokeWidth="0.9" />
        <line x1="8" y1="0" x2="8" y2="18" stroke="#FFF8EB" strokeOpacity="0.22" strokeWidth="0.9" />
      </pattern>
    );
  }
  if (pattern === 'snow') {
    return (
      <pattern id={id} width="22" height="22" patternUnits="userSpaceOnUse">
        <g stroke="#FFFFFF" strokeOpacity="0.48" strokeWidth="1" strokeLinecap="round">
          <line x1="6" y1="3" x2="6" y2="9" />
          <line x1="3" y1="6" x2="9" y2="6" />
          <line x1="4" y1="4" x2="8" y2="8" />
          <line x1="8" y1="4" x2="4" y2="8" />
        </g>
        <circle cx="16" cy="15" r="1.4" fill="#FFFFFF" fillOpacity="0.45" />
        <circle cx="18" cy="5" r="0.9" fill="#FFFFFF" fillOpacity="0.35" />
      </pattern>
    );
  }
  return null;
}

function renderBow(bowStyle: BowStyle, ribbonColor: string, cx: number, cy: number, scale = 1) {
  const ribbonDark = shadeColor(ribbonColor, -34);
  const ribbonLight = shadeColor(ribbonColor, 34);

  if (bowStyle === 'rosette') {
    return (
      <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = i * 45;
          return (
            <ellipse
              key={i}
              cx="0"
              cy="-9"
              rx="5.2"
              ry="9.5"
              transform={`rotate(${angle})`}
              fill={i % 2 === 0 ? ribbonColor : ribbonLight}
              stroke={ribbonDark}
              strokeWidth="0.8"
            />
          );
        })}
        <circle cx="0" cy="0" r="4.8" fill={ribbonDark} />
        <circle cx="-1" cy="-1" r="2.2" fill={ribbonLight} fillOpacity="0.55" />
      </g>
    );
  }

  if (bowStyle === 'classic-cross') {
    return (
      <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
        <path
          d="M -2 0 L -14 14 L -6 14 L 0 5 L 6 14 L 14 14 L 2 0 Z"
          fill={ribbonDark}
        />
        <path
          d="M 0 0 C -12 -14 -24 -6 -20 4 C -17 11 -6 7 0 2 Z"
          fill={ribbonColor}
          stroke={ribbonDark}
          strokeWidth="0.8"
        />
        <path
          d="M 0 0 C 12 -14 24 -6 20 4 C 17 11 6 7 0 2 Z"
          fill={ribbonColor}
          stroke={ribbonDark}
          strokeWidth="0.8"
        />
        <ellipse cx="0" cy="1" rx="5.5" ry="4.2" fill={ribbonLight} stroke={ribbonDark} strokeWidth="0.8" />
      </g>
    );
  }

  // double-loop default
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <path
        d="M -3 0 C -18 -20 -30 -8 -24 2 C -20 9 -8 5 0 2 Z"
        fill={ribbonDark}
      />
      <path
        d="M 3 0 C 18 -20 30 -8 24 2 C 20 9 8 5 0 2 Z"
        fill={ribbonDark}
      />
      <path
        d="M -2 -1 C -14 -16 -24 -10 -19 1 C -15 8 -5 4 0 1 Z"
        fill={ribbonColor}
        stroke={ribbonLight}
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />
      <path
        d="M 2 -1 C 14 -16 24 -10 19 1 C 15 8 5 4 0 1 Z"
        fill={ribbonColor}
        stroke={ribbonLight}
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />
      <path d="M -3 2 L -9 14 L -4 11 L -1 14 L 0 4 Z" fill={ribbonColor} />
      <path d="M 3 2 L 9 14 L 4 11 L 1 14 L 0 4 Z" fill={ribbonColor} />
      <rect x="-5" y="-4" width="10" height="8.5" rx="3" fill={ribbonLight} stroke={ribbonDark} strokeWidth="0.8" />
    </g>
  );
}

export default function GiftBoxSvg({
  shape,
  boxColor,
  ribbonColor,
  pattern,
  bowStyle,
  isOpen = false,
  className = 'w-full h-full',
}: GiftBoxSvgProps) {
  const uid = useId().replace(/:/g, '');
  const patId = `pat-${uid}`;
  const gradId = `grad-${uid}`;
  const darkBox = shadeColor(boxColor, -26);
  const lightBox = shadeColor(boxColor, 20);
  const darkRibbon = shadeColor(ribbonColor, -24);
  const hasPattern = pattern !== 'solid';

  const lidTransform = isOpen ? 'translate(8, -22) rotate(14 60 40)' : undefined;

  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={lightBox} />
          <stop offset="65%" stopColor={boxColor} />
          <stop offset="100%" stopColor={darkBox} />
        </linearGradient>
        {getPatternOverlay(pattern, boxColor, patId)}
      </defs>

      {/* Soft grounded shadow */}
      <ellipse cx="60" cy="107" rx={shape === 'wide' ? 46 : shape === 'tall' ? 28 : 36} ry="6.5" fill="#040A08" fillOpacity="0.48" />

      {shape === 'square' && (
        <g>
          <rect x="24" y="48" width="72" height="58" rx="4" fill={`url(#${gradId})`} />
          {hasPattern && <rect x="24" y="48" width="72" height="58" rx="4" fill={`url(#${patId})`} />}
          <rect x="53" y="48" width="14" height="58" fill={ribbonColor} />
          <rect x="53" y="48" width="2.2" height="58" fill={darkRibbon} fillOpacity="0.45" />
          <rect x="24" y="48" width="72" height="5" fill="#000" fillOpacity="0.16" />
          <g style={{ transition: 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)' }} transform={lidTransform}>
            <rect x="19" y="34" width="82" height="17" rx="4" fill={lightBox} stroke={darkBox} strokeOpacity="0.3" strokeWidth="1" />
            {hasPattern && <rect x="19" y="34" width="82" height="17" rx="4" fill={`url(#${patId})`} />}
            <rect x="52.5" y="34" width="15" height="17" fill={ribbonColor} />
            {renderBow(bowStyle, ribbonColor, 60, 32, 0.96)}
          </g>
          {isOpen && (
            <g>
              <rect x="28" y="46" width="64" height="6" rx="2" fill="#231910" fillOpacity="0.7" />
              <circle cx="60" cy="40" r="8" fill="#FDE68A" fillOpacity="0.45" />
            </g>
          )}
        </g>
      )}

      {shape === 'tall' && (
        <g>
          <rect x="33" y="30" width="54" height="76" rx="4" fill={`url(#${gradId})`} />
          {hasPattern && <rect x="33" y="30" width="54" height="76" rx="4" fill={`url(#${patId})`} />}
          <rect x="53.5" y="30" width="13" height="76" fill={ribbonColor} />
          <rect x="33" y="30" width="54" height="5" fill="#000" fillOpacity="0.16" />
          <g style={{ transition: 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)' }} transform={lidTransform}>
            <rect x="28" y="18" width="64" height="15" rx="4" fill={lightBox} stroke={darkBox} strokeOpacity="0.3" strokeWidth="1" />
            {hasPattern && <rect x="28" y="18" width="64" height="15" rx="4" fill={`url(#${patId})`} />}
            <rect x="53" y="18" width="14" height="15" fill={ribbonColor} />
            {renderBow(bowStyle, ribbonColor, 60, 17, 0.85)}
          </g>
          {isOpen && <rect x="36" y="28" width="48" height="6" rx="2" fill="#231910" fillOpacity="0.7" />}
        </g>
      )}

      {shape === 'wide' && (
        <g>
          <rect x="12" y="60" width="96" height="46" rx="4" fill={`url(#${gradId})`} />
          {hasPattern && <rect x="12" y="60" width="96" height="46" rx="4" fill={`url(#${patId})`} />}
          <rect x="53" y="60" width="14" height="46" fill={ribbonColor} />
          <rect x="12" y="79" width="96" height="9" fill={ribbonColor} fillOpacity="0.92" />
          <rect x="12" y="60" width="96" height="5" fill="#000" fillOpacity="0.16" />
          <g style={{ transition: 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)' }} transform={lidTransform}>
            <rect x="8" y="47" width="104" height="16" rx="4" fill={lightBox} stroke={darkBox} strokeOpacity="0.3" strokeWidth="1" />
            {hasPattern && <rect x="8" y="47" width="104" height="16" rx="4" fill={`url(#${patId})`} />}
            <rect x="52.5" y="47" width="15" height="16" fill={ribbonColor} />
            {renderBow(bowStyle, ribbonColor, 60, 45, 0.96)}
          </g>
        </g>
      )}

      {shape === 'cylinder' && (
        <g>
          <path d="M 24 48 L 24 96 A 36 10 0 0 0 96 96 L 96 48 Z" fill={`url(#${gradId})`} />
          {hasPattern && <path d="M 24 48 L 24 96 A 36 10 0 0 0 96 96 L 96 48 Z" fill={`url(#${patId})`} />}
          <rect x="53" y="49" width="14" height="57" fill={ribbonColor} />
          <path d="M 24 73 A 36 9 0 0 0 96 73 L 96 81 A 36 9 0 0 1 24 81 Z" fill={ribbonColor} fillOpacity="0.9" />
          <g style={{ transition: 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)' }} transform={lidTransform}>
            <path d="M 20 38 L 20 51 A 40 10 0 0 0 100 51 L 100 38 Z" fill={darkBox} />
            <ellipse cx="60" cy="38" rx="40" ry="11" fill={lightBox} stroke={darkBox} strokeOpacity="0.35" strokeWidth="1" />
            {hasPattern && <ellipse cx="60" cy="38" rx="40" ry="11" fill={`url(#${patId})`} />}
            <rect x="53" y="37" width="14" height="24" fill={ribbonColor} />
            {renderBow(bowStyle, ribbonColor, 60, 34, 0.9)}
          </g>
        </g>
      )}

      {shape === 'heart' && (
        <g>
          <g style={{ transition: 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)' }} transform={isOpen ? 'translate(4,-10) rotate(-6 60 60)' : undefined}>
            <path
              d="M 60 104 C 30 85 16 66 16 48 C 16 32 29 22 43 22 C 52 22 57 27 60 33 C 63 27 68 22 77 22 C 91 22 104 32 104 48 C 104 66 90 85 60 104 Z"
              fill={`url(#${gradId})`}
              stroke={darkBox}
              strokeWidth="1.2"
            />
            {hasPattern && (
              <path
                d="M 60 104 C 30 85 16 66 16 48 C 16 32 29 22 43 22 C 52 22 57 27 60 33 C 63 27 68 22 77 22 C 91 22 104 32 104 48 C 104 66 90 85 60 104 Z"
                fill={`url(#${patId})`}
              />
            )}
            <path
              d="M 54 27 L 54 99 L 66 99 L 66 27 Z"
              fill={ribbonColor}
              fillOpacity="0.92"
              clipPath="none"
            />
            <rect x="18" y="52" width="84" height="10" rx="4" fill={ribbonColor} fillOpacity="0.92" />
            {renderBow(bowStyle, ribbonColor, 60, 56, 0.88)}
          </g>
        </g>
      )}

      {shape === 'star' && (
        <g>
          <g style={{ transition: 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)' }} transform={isOpen ? 'translate(0,-12) rotate(10 60 60)' : undefined}>
            <path
              d="M 60 14 L 73 42 L 104 45 L 81 66 L 88 97 L 60 82 L 32 97 L 39 66 L 16 45 L 47 42 Z"
              fill={`url(#${gradId})`}
              stroke={darkBox}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {hasPattern && (
              <path
                d="M 60 14 L 73 42 L 104 45 L 81 66 L 88 97 L 60 82 L 32 97 L 39 66 L 16 45 L 47 42 Z"
                fill={`url(#${patId})`}
              />
            )}
            <path
              d="M 54 26 L 66 26 L 66 84 L 54 84 Z"
              fill={ribbonColor}
              fillOpacity="0.92"
            />
            <path
              d="M 27 49 L 93 49 L 93 60 L 27 60 Z"
              fill={ribbonColor}
              fillOpacity="0.92"
            />
            {renderBow(bowStyle, ribbonColor, 60, 54, 0.86)}
          </g>
        </g>
      )}
    </svg>
  );
}
