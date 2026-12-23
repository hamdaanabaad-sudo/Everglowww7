import { useMemo, useRef, useState } from 'react';
import {
  GARLAND_OPTIONS,
  GiftItem,
  LIGHT_COLORWAYS,
  OrnamentPlacement,
  OrnamentType,
  TREE_SPECIES_OPTIONS,
  TopperStyle,
  TreeData,
} from '../types';
import GiftBoxSvg from './GiftBoxSvg';

interface ChristmasTreeProps {
  tree: TreeData;
  isDecorateMode: boolean;
  selectedOrnament: OrnamentType;
  removeMode: boolean;
  onPlaceOrnament: (x: number, y: number) => void;
  onMoveOrnament: (id: string, x: number, y: number) => void;
  onRemoveOrnament: (id: string) => void;
  onGiftClick: (gift: GiftItem) => void;
  recentGiftId?: string | null;
  shakingGiftId?: string | null;
}

const LIGHT_BULBS: { x: number; y: number }[] = [
  // Row 1
  { x: 45, y: 24 },
  { x: 51, y: 26 },
  { x: 56, y: 24.5 },
  // Row 2
  { x: 39, y: 34 },
  { x: 45, y: 36.5 },
  { x: 51, y: 37 },
  { x: 57, y: 35.5 },
  { x: 62, y: 33.5 },
  // Row 3
  { x: 34, y: 45 },
  { x: 40, y: 47.8 },
  { x: 47, y: 48.6 },
  { x: 54, y: 48.2 },
  { x: 61, y: 46.8 },
  { x: 67, y: 44.6 },
  // Row 4
  { x: 28, y: 57.5 },
  { x: 35, y: 60.5 },
  { x: 42, y: 61.8 },
  { x: 50, y: 62.2 },
  { x: 58, y: 61.5 },
  { x: 65, y: 60 },
  { x: 72, y: 57.2 },
  // Row 5
  { x: 23, y: 70 },
  { x: 30, y: 73.2 },
  { x: 38, y: 74.8 },
  { x: 46, y: 75.5 },
  { x: 54, y: 75.5 },
  { x: 62, y: 74.6 },
  { x: 70, y: 73 },
  { x: 77, y: 69.8 },
];

function isPointInsideCanopy(x: number, y: number): boolean {
  if (y < 14 || y > 79) return false;
  const t = (y - 12) / 68;
  const halfWidth = 4 + t * 34;
  return Math.abs(x - 50) <= halfWidth;
}

export function OrnamentGraphic({ type }: { type: OrnamentType }) {
  switch (type) {
    case 'bauble-crimson':
    case 'bauble-gold':
    case 'bauble-emerald':
    case 'bauble-navy':
    case 'bauble-pearl': {
      const palette = {
        'bauble-crimson': { base: '#C2353B', dark: '#7D191E', hi: '#F59CA0' },
        'bauble-gold': { base: '#DEB052', dark: '#8F681F', hi: '#FFF0B8' },
        'bauble-emerald': { base: '#2D8A61', dark: '#174F36', hi: '#8DE0B9' },
        'bauble-navy': { base: '#36588C', dark: '#1A2D4F', hi: '#9DBCE6' },
        'bauble-pearl': { base: '#ECE4D4', dark: '#B4A791', hi: '#FFFFFF' },
      }[type];
      return (
        <g>
          <line x1="0" y1="-5.2" x2="0" y2="-3.4" stroke="#E2C17A" strokeWidth="0.45" />
          <rect x="-1.1" y="-3.7" width="2.2" height="1.2" rx="0.3" fill="#D9B056" />
          <circle cx="0" cy="0" r="3.1" fill={palette.base} stroke={palette.dark} strokeWidth="0.3" />
          <ellipse cx="-1" cy="-1" rx="0.9" ry="0.65" fill={palette.hi} fillOpacity="0.8" transform="rotate(-25 -1 -1)" />
        </g>
      );
    }
    case 'candy-cane':
      return (
        <g>
          <path
            d="M -1.4 -2 C -1.4 -4.2 1.8 -4.2 1.8 -1.8 L 1.8 4"
            fill="none"
            stroke="#FFF9F0"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M -1.4 -2 C -1.4 -4.2 1.8 -4.2 1.8 -1.8 L 1.8 4"
            fill="none"
            stroke="#C83434"
            strokeWidth="1.5"
            strokeDasharray="1.1 1.4"
            strokeLinecap="round"
          />
        </g>
      );
    case 'snowflake':
      return (
        <g stroke="#E3F2FD" strokeWidth="0.6" strokeLinecap="round">
          <line x1="0" y1="-3.6" x2="0" y2="3.6" />
          <line x1="-3.1" y1="-1.8" x2="3.1" y2="1.8" />
          <line x1="-3.1" y1="1.8" x2="3.1" y2="-1.8" />
          <circle cx="0" cy="0" r="0.9" fill="#FFFFFF" stroke="none" />
        </g>
      );
    case 'bell':
      return (
        <g>
          <path d="M -2.5 2.4 C -2.3 -1.2 -1.6 -2.6 0 -2.6 C 1.6 -2.6 2.3 -1.2 2.5 2.4 Z" fill="#E3B34C" stroke="#8C6519" strokeWidth="0.3" />
          <rect x="-2.9" y="2" width="5.8" height="0.9" rx="0.4" fill="#F4CE72" />
          <circle cx="0" cy="3.1" r="0.7" fill="#A07520" />
          <path d="M -1.6 -2.8 Q 0 -4 1.6 -2.8 Q 0 -2 -1.6 -2.8 Z" fill="#B82B2B" />
        </g>
      );
    case 'gingerbread':
      return (
        <g>
          <circle cx="0" cy="-1.7" r="1.45" fill="#B5713B" stroke="#7A461E" strokeWidth="0.25" />
          <path d="M -2.5 0.1 L 2.5 0.1 L 1.8 1.2 L 1.4 3.4 L 0.2 2.2 L -0.2 2.2 L -1.4 3.4 L -1.8 1.2 Z" fill="#B5713B" stroke="#7A461E" strokeWidth="0.25" strokeLinejoin="round" />
          <circle cx="-0.5" cy="-1.9" r="0.25" fill="#FFF8EB" />
          <circle cx="0.5" cy="-1.9" r="0.25" fill="#FFF8EB" />
          <circle cx="0" cy="0.6" r="0.3" fill="#C83434" />
          <circle cx="0" cy="1.6" r="0.3" fill="#2D8A61" />
        </g>
      );
    case 'pinecone':
      return (
        <g>
          <ellipse cx="0" cy="0.4" rx="2" ry="2.8" fill="#6E4427" stroke="#3F2413" strokeWidth="0.3" />
          <path d="M -1.6 -0.8 Q 0 -0.2 1.6 -0.8 M -1.9 0.5 Q 0 1.2 1.9 0.5 M -1.5 1.8 Q 0 2.4 1.5 1.8" stroke="#A6744E" strokeWidth="0.45" fill="none" />
          <path d="M -1.2 -2.2 L 0 -3.4 L 1.2 -2.2" fill="none" stroke="#E2B45A" strokeWidth="0.4" />
        </g>
      );
    case 'heart-ornament':
      return (
        <g>
          <line x1="0" y1="-4.4" x2="0" y2="-2.2" stroke="#E2C17A" strokeWidth="0.4" />
          <path
            d="M 0 3.1 C -3.4 0.8 -3.6 -2 -1.6 -2.6 C -0.6 -2.9 0 -2 0 -1.3 C 0 -2 0.6 -2.9 1.6 -2.6 C 3.6 -2 3.4 0.8 0 3.1 Z"
            fill="#A82C3C"
            stroke="#66141E"
            strokeWidth="0.3"
          />
          <circle cx="-1.1" cy="-1.2" r="0.45" fill="#F2A4AE" fillOpacity="0.65" />
        </g>
      );
    case 'star-ornament':
      return (
        <g>
          <path
            d="M 0 -3.5 L 1 -1.1 L 3.4 -0.9 L 1.6 0.8 L 2.2 3.2 L 0 1.9 L -2.2 3.2 L -1.6 0.8 L -3.4 -0.9 L -1 -1.1 Z"
            fill="#F2C96B"
            stroke="#A1761E"
            strokeWidth="0.3"
            strokeLinejoin="round"
          />
        </g>
      );
  }
}

function renderTopper(topper: TopperStyle) {
  if (topper === 'bethlehem') {
    return (
      <g className="anim-topper" transform="translate(50, 9.5)">
        <circle r="7.5" fill="#FDE68A" fillOpacity="0.22" />
        <path
          d="M 0 -7.5 L 1.3 -1.6 L 5.8 0 L 1.3 1.6 L 0 7.5 L -1.3 1.6 L -5.8 0 L -1.3 -1.6 Z"
          fill="#F9DE8D"
          stroke="#B38324"
          strokeWidth="0.45"
        />
        <path d="M -3.5 -3.5 L 0 -0.8 L 3.5 -3.5 L 0.8 0 L 3.5 3.5 L 0 0.8 L -3.5 3.5 L -0.8 0 Z" fill="#FFF7DC" fillOpacity="0.9" />
      </g>
    );
  }
  if (topper === 'silver-snowflake') {
    return (
      <g className="anim-topper" transform="translate(50, 9.5)">
        <circle r="7" fill="#CBE7FF" fillOpacity="0.2" />
        <g stroke="#EBF6FF" strokeWidth="0.9" strokeLinecap="round">
          <line x1="0" y1="-6.2" x2="0" y2="6.2" />
          <line x1="-5.4" y1="-3.1" x2="5.4" y2="3.1" />
          <line x1="-5.4" y1="3.1" x2="5.4" y2="-3.1" />
        </g>
        <circle r="2" fill="#FFFFFF" />
      </g>
    );
  }
  if (topper === 'velvet-bow') {
    return (
      <g transform="translate(50, 11.2)">
        <path d="M -1 0 C -6 -5 -9.5 -2 -8 2 C -6.5 5 -2 2.5 0 1 Z" fill="#B82B31" stroke="#6E1418" strokeWidth="0.4" />
        <path d="M 1 0 C 6 -5 9.5 -2 8 2 C 6.5 5 2 2.5 0 1 Z" fill="#B82B31" stroke="#6E1418" strokeWidth="0.4" />
        <path d="M -1 1 L -5.5 9 L -3 7.5 L -1.5 9.5 L 0 2 Z" fill="#9E2126" />
        <path d="M 1 1 L 5.5 9 L 3 7.5 L 1.5 9.5 L 0 2 Z" fill="#9E2126" />
        <rect x="-1.8" y="-1.3" width="3.6" height="3" rx="1" fill="#D9454B" stroke="#6E1418" strokeWidth="0.3" />
      </g>
    );
  }
  if (topper === 'angel') {
    return (
      <g className="anim-topper" transform="translate(50, 10.5)">
        <circle r="6.8" fill="#FDE68A" fillOpacity="0.18" />
        <path d="M -5.5 -1 C -3.8 -3.5 -1.4 -2 -0.5 0.5 L -4.8 2 Z" fill="#FFF7E6" fillOpacity="0.92" />
        <path d="M 5.5 -1 C 3.8 -3.5 1.4 -2 0.5 0.5 L 4.8 2 Z" fill="#FFF7E6" fillOpacity="0.92" />
        <path d="M 0 -1 L -3 5.2 L 3 5.2 Z" fill="#E8C268" stroke="#A37A20" strokeWidth="0.35" />
        <circle cx="0" cy="-2.7" r="1.7" fill="#F7DFBC" />
        <ellipse cx="0" cy="-4.7" rx="1.6" ry="0.45" fill="none" stroke="#F7D87A" strokeWidth="0.5" />
      </g>
    );
  }

  // Default gold star
  return (
    <g className="anim-topper" transform="translate(50, 9.8)">
      <circle r="7.5" fill="#FFD97D" fillOpacity="0.24" />
      <path
        d="M 0 -6.4 L 1.75 -2 L 6.3 -1.7 L 2.8 1.2 L 3.9 5.7 L 0 3.2 L -3.9 5.7 L -2.8 1.2 L -6.3 -1.7 L -1.75 -2 Z"
        fill="#F4CB68"
        stroke="#A77A20"
        strokeWidth="0.45"
        strokeLinejoin="round"
      />
      <path d="M 0 -4.8 L 0.9 -1.5 L 3.6 -1.2 L 0.4 0.3 Z" fill="#FFF6D6" fillOpacity="0.65" />
    </g>
  );
}

export default function ChristmasTree({
  tree,
  isDecorateMode,
  selectedOrnament,
  removeMode,
  onPlaceOrnament,
  onMoveOrnament,
  onRemoveOrnament,
  onGiftClick,
  recentGiftId,
  shakingGiftId,
}: ChristmasTreeProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const species =
    TREE_SPECIES_OPTIONS.find((s) => s.id === tree.species) || TREE_SPECIES_OPTIONS[0];
  const colorway =
    LIGHT_COLORWAYS.find((c) => c.id === tree.lightColorway) || LIGHT_COLORWAYS[0];
  const garlandValid = GARLAND_OPTIONS.some((g) => g.id === tree.garland)
    ? tree.garland
    : 'gold-beads';

  const svgPoint = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    return { x, y };
  };

  const handleTreeClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!isDecorateMode || removeMode || draggingId) return;
    const pt = svgPoint(e.clientX, e.clientY);
    if (!pt) return;
    if (isPointInsideCanopy(pt.x, pt.y)) {
      onPlaceOrnament(pt.x, pt.y);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingId) return;
    const pt = svgPoint(e.clientX, e.clientY);
    if (!pt) return;
    if (isPointInsideCanopy(pt.x, pt.y)) {
      onMoveOrnament(draggingId, pt.x, pt.y);
    }
  };

  const handlePointerUp = () => {
    if (draggingId) {
      setDraggingId(null);
    }
  };

  const bulbStyles = useMemo(
    () =>
      LIGHT_BULBS.map((_, idx) => ({
        dur: `${1.8 + ((idx * 17) % 14) * 0.12}s`,
        delay: `${((idx * 23) % 15) * 0.16}s`,
        cascadeDelay: `${idx * 0.08}s`,
      })),
    []
  );

  // Arrange gifts gracefully under the tree on the cabin floor
  const displayedGifts = tree.gifts.slice(0, 12);

  return (
    <div className="relative mx-auto flex w-full max-w-[600px] flex-col items-center select-none">
      {/* Subtle warm radial aura cast behind the tree */}
      {tree.lightColorway !== 'off' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[12%] left-1/2 h-[64%] w-[78%] -translate-x-1/2 rounded-full blur-3xl transition-opacity duration-500"
          style={{
            background:
              tree.lightColorway === 'ice-blue'
                ? 'radial-gradient(circle, rgba(160,214,255,0.22) 0%, rgba(160,214,255,0) 70%)'
                : tree.lightColorway === 'cranberry-glow'
                ? 'radial-gradient(circle, rgba(230,90,90,0.22) 0%, rgba(255,205,120,0.12) 40%, rgba(0,0,0,0) 72%)'
                : 'radial-gradient(circle, rgba(246,196,102,0.24) 0%, rgba(246,196,102,0.06) 45%, rgba(0,0,0,0) 72%)',
          }}
        />
      )}

      {/* Main interactive tree SVG */}
      <svg
        ref={svgRef}
        viewBox="0 0 100 100"
        onClick={handleTreeClick}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`relative z-10 w-full max-w-[490px] drop-shadow-[0_18px_36px_rgba(0,0,0,0.55)] ${
          isDecorateMode && !removeMode ? 'cursor-crosshair' : ''
        }`}
        aria-label={`${tree.ownerName || 'Holiday'} Christmas tree`}
      >
        <defs>
          <radialGradient id="skirtGrad" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#9B2D33" />
            <stop offset="70%" stopColor="#6E1B20" />
            <stop offset="100%" stopColor="#481014" />
          </radialGradient>
          <linearGradient id="trunkGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3B2416" />
            <stop offset="45%" stopColor="#5C3A23" />
            <stop offset="100%" stopColor="#2F1B10" />
          </linearGradient>
        </defs>

        {/* Woven Crimson Tree Skirt resting on the oak floor */}
        <ellipse cx="50" cy="87.5" rx="34" ry="7.8" fill="#040807" fillOpacity="0.48" />
        <ellipse cx="50" cy="86" rx="31" ry="6.8" fill="url(#skirtGrad)" stroke="#E2B45A" strokeWidth="0.65" strokeDasharray="1.8 1.2" />
        <ellipse cx="50" cy="85.8" rx="26.5" ry="5.2" fill="none" stroke="#E2B45A" strokeOpacity="0.32" strokeWidth="0.4" />

        {/* Wooden Trunk */}
        <rect x="45.2" y="75" width="9.6" height="11.2" rx="1.4" fill="url(#trunkGrad)" />

        {/* Multi-tiered botanical pine boughs (bottom -> top) */}
        {/* Tier 5 (widest base) */}
        <path
          d="M 50 52 C 38 62 24 68 12 73.5 C 18 75 21 76.8 25 76 C 31 79 38 78.8 43 78 C 46 80 54 80 57 78 C 62 78.8 69 79 75 76 C 79 76.8 82 75 88 73.5 C 76 68 62 62 50 52 Z"
          fill={species.layers[0]}
        />
        <path
          d="M 50 54 C 39 63 26 69 16 74.2 C 25 76.2 35 77 50 77.2 C 65 77 75 76.2 84 74.2 C 74 69 61 63 50 54 Z"
          fill={species.layers[1]}
          fillOpacity="0.72"
        />

        {/* Tier 4 */}
        <path
          d="M 50 40 C 39 49 27 56 17 61.8 C 22 63.4 26 64.5 31 63.6 C 37 66.2 44 66 50 65.8 C 56 66 63 66.2 69 63.6 C 74 64.5 78 63.4 83 61.8 C 73 56 61 49 50 40 Z"
          fill={species.layers[0]}
        />
        <path
          d="M 50 42 C 40 50.5 29 57 21 62.2 C 30 64.2 40 65 50 65 C 60 65 70 64.2 79 62.2 C 71 57 60 50.5 50 42 Z"
          fill={species.layers[1]}
          fillOpacity="0.82"
        />

        {/* Tier 3 */}
        <path
          d="M 50 28.5 C 40 37 31 44 23 49.6 C 28 51.3 32 52.2 36 51.2 C 41 53.5 46 53.8 50 53.6 C 54 53.8 59 53.5 64 51.2 C 68 52.2 72 51.3 77 49.6 C 69 44 60 37 50 28.5 Z"
          fill={species.layers[1]}
        />
        <path
          d="M 50 30.5 C 42 38.5 33 44.8 27 49.8 C 34 51.4 42 52.2 50 52.2 C 58 52.2 66 51.4 73 49.8 C 67 44.8 58 38.5 50 30.5 Z"
          fill={species.layers[2]}
          fillOpacity="0.78"
        />

        {/* Tier 2 */}
        <path
          d="M 50 18.5 C 43 26 35 32.5 29 37.8 C 34 39.2 38 39.8 41.5 39 C 45 41 55 41 58.5 39 C 62 39.8 66 39.2 71 37.8 C 65 32.5 57 26 50 18.5 Z"
          fill={species.layers[1]}
        />
        <path
          d="M 50 20 C 44 27 37 33 32 37.8 C 38 39.2 44 39.8 50 39.8 C 56 39.8 62 39.2 68 37.8 C 63 33 56 27 50 20 Z"
          fill={species.layers[2]}
          fillOpacity="0.88"
        />

        {/* Tier 1 (apex) */}
        <path
          d="M 50 10.5 C 45 17 40 22.5 35.5 27 C 40.5 28.8 45.5 29.2 50 29 C 54.5 29.2 59.5 28.8 64.5 27 C 60 22.5 55 17 50 10.5 Z"
          fill={species.layers[2]}
        />

        {/* Soft botanical needle highlights or frosted snow tips */}
        {species.snowTint ? (
          <g fill="#EAF3F0" fillOpacity="0.65">
            <path d="M 38 26.2 Q 44 28.2 50 27.6 Q 56 28.2 62 26.2 Q 56 25.5 50 26.4 Q 44 25.5 38 26.2 Z" />
            <path d="M 30 37.2 Q 39 39.6 50 38.8 Q 61 39.6 70 37.2 Q 61 36.2 50 37.4 Q 39 36.2 30 37.2 Z" />
            <path d="M 24 49.4 Q 36 52 50 51 Q 64 52 76 49.4 Q 64 48 50 49.2 Q 36 48 24 49.4 Z" />
            <path d="M 18 61.5 Q 32 64.5 50 63.5 Q 68 64.5 82 61.5 Q 68 59.8 50 61.4 Q 32 59.8 18 61.5 Z" />
            <path d="M 13 73.2 Q 30 76.8 50 75.6 Q 70 76.8 87 73.2 Q 70 71.2 50 73.2 Q 30 71.2 13 73.2 Z" />
          </g>
        ) : (
          <g stroke={species.highlight} strokeOpacity="0.34" strokeWidth="0.45" fill="none" strokeLinecap="round">
            <path d="M 41 26 L 38 27.8 M 59 26 L 62 27.8" />
            <path d="M 34 36.5 L 31 38.6 M 66 36.5 L 69 38.6" />
            <path d="M 28 48 L 25 50.6 M 72 48 L 75 50.6" />
            <path d="M 22 60 L 19 62.6 M 78 60 L 81 62.6" />
            <path d="M 17 71.5 L 14 74.2 M 83 71.5 L 86 74.2" />
          </g>
        )}

        {/* Garland strands draped naturally along boughs */}
        {garlandValid === 'gold-beads' && (
          <g fill="none" stroke="#E5BE66" strokeWidth="0.95" strokeDasharray="0.1 2.1" strokeLinecap="round">
            <path d="M 41 28 Q 50 32.5 59 26.5" />
            <path d="M 34 40.5 Q 50 47 65.5 38.5" />
            <path d="M 26 53.8 Q 50 62 73 51.5" />
            <path d="M 20 67.5 Q 50 76.5 79 65" />
          </g>
        )}
        {garlandValid === 'crimson-ribbon' && (
          <g fill="none" strokeLinecap="round">
            <path d="M 40 28 Q 50 32.5 59 26.5" stroke="#9F2429" strokeWidth="1.9" />
            <path d="M 40 28 Q 50 32.5 59 26.5" stroke="#D95358" strokeWidth="0.45" strokeOpacity="0.6" />
            <path d="M 33 40.5 Q 50 47 66 38.5" stroke="#9F2429" strokeWidth="2.1" />
            <path d="M 33 40.5 Q 50 47 66 38.5" stroke="#D95358" strokeWidth="0.45" strokeOpacity="0.6" />
            <path d="M 25 53.8 Q 50 62 74 51.5" stroke="#9F2429" strokeWidth="2.2" />
            <path d="M 25 53.8 Q 50 62 74 51.5" stroke="#D95358" strokeWidth="0.45" strokeOpacity="0.6" />
            <path d="M 19 67.5 Q 50 76.5 80 65" stroke="#9F2429" strokeWidth="2.3" />
          </g>
        )}
        {garlandValid === 'tinsel-silver' && (
          <g fill="none" stroke="#DDE8F0" strokeWidth="1.25" strokeDasharray="0.9 1.1" strokeLinecap="round" strokeOpacity="0.88">
            <path d="M 41 28 Q 50 32.5 59 26.5" />
            <path d="M 34 40.5 Q 50 47 65.5 38.5" />
            <path d="M 26 53.8 Q 50 62 73 51.5" />
            <path d="M 20 67.5 Q 50 76.5 79 65" />
          </g>
        )}
        {garlandValid === 'popcorn-cranberry' && (
          <g>
            <g fill="none" stroke="#F4EBD5" strokeWidth="1.15" strokeDasharray="0.1 2.6" strokeLinecap="round">
              <path d="M 41 28 Q 50 32.5 59 26.5" />
              <path d="M 34 40.5 Q 50 47 65.5 38.5" />
              <path d="M 26 53.8 Q 50 62 73 51.5" />
              <path d="M 20 67.5 Q 50 76.5 79 65" />
            </g>
            <g fill="none" stroke="#C22F37" strokeWidth="0.95" strokeDasharray="0.1 5.2" strokeDashoffset="1.3" strokeLinecap="round">
              <path d="M 41 28 Q 50 32.5 59 26.5" />
              <path d="M 34 40.5 Q 50 47 65.5 38.5" />
              <path d="M 26 53.8 Q 50 62 73 51.5" />
              <path d="M 20 67.5 Q 50 76.5 79 65" />
            </g>
          </g>
        )}

        {/* Twinkling Fairy Lights */}
        {tree.lightColorway !== 'off' && (
          <g>
            {LIGHT_BULBS.map((bulb, idx) => {
              const color = colorway.colors[idx % colorway.colors.length];
              const style = bulbStyles[idx];
              const animClass =
                tree.lightPattern === 'twinkle'
                  ? 'anim-twinkle'
                  : tree.lightPattern === 'breathe'
                  ? 'anim-breathe'
                  : tree.lightPattern === 'cascade'
                  ? 'anim-cascade'
                  : '';
              const cssVars = {
                '--dur': style.dur,
                '--delay': tree.lightPattern === 'cascade' ? style.cascadeDelay : style.delay,
              } as React.CSSProperties;

              return (
                <g key={idx} className={animClass} style={cssVars}>
                  <circle cx={bulb.x} cy={bulb.y} r="2.1" fill={color} fillOpacity="0.28" />
                  <circle cx={bulb.x} cy={bulb.y} r="0.82" fill={color} />
                  <circle cx={bulb.x - 0.15} cy={bulb.y - 0.15} r="0.32" fill="#FFFFFF" fillOpacity="0.85" />
                </g>
              );
            })}
          </g>
        )}

        {/* Placed Custom Ornaments */}
        <g>
          {tree.ornaments.map((orn: OrnamentPlacement) => (
            <g
              key={orn.id}
              transform={`translate(${orn.x}, ${orn.y}) rotate(${orn.rotation}) scale(${orn.scale})`}
              onPointerDown={(e) => {
                if (!isDecorateMode) return;
                e.stopPropagation();
                if (removeMode) {
                  onRemoveOrnament(orn.id);
                } else {
                  setDraggingId(orn.id);
                }
              }}
              onClick={(e) => {
                if (isDecorateMode) e.stopPropagation();
              }}
              onContextMenu={(e) => {
                if (!isDecorateMode) return;
                e.preventDefault();
                onRemoveOrnament(orn.id);
              }}
              className={`anim-ornament-pop ${
                isDecorateMode
                  ? removeMode
                    ? 'cursor-pointer hover:opacity-65'
                    : 'cursor-grab active:cursor-grabbing'
                  : ''
              }`}
            >
              {/* Invisible generous hit target for easy touch drag */}
              <circle cx="0" cy="0" r="4.2" fill="transparent" />
              <OrnamentGraphic type={orn.type} />
            </g>
          ))}
        </g>

        {/* Star / Bow / Angel Topper */}
        {renderTopper(tree.topper)}

        {/* Subtle interactive guide outline when placing ornaments */}
        {isDecorateMode && !removeMode && (
          <g className="pointer-events-none" opacity="0.24">
            <path
              d="M 50 13 L 82 75 L 18 75 Z"
              fill="none"
              stroke="#F2D28B"
              strokeWidth="0.45"
              strokeDasharray="2 2"
            />
          </g>
        )}
      </svg>

      {/* Active tool hint tucked gently below tree when decorating */}
      {isDecorateMode && (
        <div className="relative z-20 -mt-3 mb-2 text-center text-xs text-[#E8DEC8]/85">
          {removeMode
            ? 'Tap any ornament on the tree to remove it'
            : `Tap anywhere on the tree to hang ${
                selectedOrnament.replace('bauble-', '').replace('-', ' ')
              }, or drag ornaments to move`}
        </div>
      )}

      {/* Gifts clustered directly under the tree on the cabin floorboards */}
      <div className="relative z-20 -mt-6 flex w-full flex-col items-center">
        {displayedGifts.length === 0 ? (
          <div className="mt-4 rounded-xl border border-[#F5EFE2]/12 bg-[#0B1914]/65 px-5 py-3 text-center backdrop-blur-sm">
            <p className="text-sm text-[#F5EFE2]/80">
              No gifts under the tree yet. Share your link so friends can leave custom wrapped messages here.
            </p>
          </div>
        ) : (
          <div className="flex max-w-[560px] flex-wrap items-end justify-center gap-x-2 gap-y-3 px-2 pt-2 pb-1">
            {displayedGifts.map((gift, idx) => {
              const isRecent = gift.id === recentGiftId;
              const isShaking = gift.id === shakingGiftId;
              const isOpened = Boolean(gift.openedAt);
              const sizeClass =
                gift.shape === 'wide'
                  ? 'w-[88px] h-[78px] sm:w-[98px] sm:h-[86px]'
                  : gift.shape === 'tall'
                  ? 'w-[70px] h-[84px] sm:w-[78px] sm:h-[94px]'
                  : 'w-[76px] h-[76px] sm:w-[86px] sm:h-[86px]';

              return (
                <button
                  key={gift.id}
                  type="button"
                  onClick={() => onGiftClick(gift)}
                  className={`group relative flex flex-col items-center transition-transform duration-200 hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2B45A] focus-visible:rounded-xl ${
                    isRecent ? 'anim-gift-drop' : ''
                  } ${isShaking ? 'anim-gift-rattle' : ''}`}
                  style={{
                    transform: `translateY(${idx % 2 === 0 ? 0 : -6}px)`,
                  }}
                  title={isOpened ? `Opened gift from ${gift.senderName}` : `Gift from ${gift.senderName}`}
                >
                  <div className={`${sizeClass} drop-shadow-[0_10px_14px_rgba(0,0,0,0.5)]`}>
                    <GiftBoxSvg
                      shape={gift.shape}
                      boxColor={gift.boxColor}
                      ribbonColor={gift.ribbonColor}
                      pattern={gift.pattern}
                      bowStyle={gift.bowStyle}
                      isOpen={isOpened}
                    />
                  </div>
                  {/* Hanging cream paper gift tag showing sender name */}
                  <span className="-mt-1.5 max-w-[96px] truncate rounded-sm border border-[#B89D6A]/45 bg-[#F8F1E1] px-2 py-0.5 text-[11px] font-medium text-[#2A2015] shadow-sm transition-colors group-hover:bg-[#FFFBF2]">
                    {gift.senderName}
                    {isOpened ? ' · Read' : ''}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
