export type TreeSpecies = 'nordic-pine' | 'blue-spruce' | 'snow-frosted' | 'midnight-fir';

export type TopperStyle = 'gold-star' | 'bethlehem' | 'silver-snowflake' | 'velvet-bow' | 'angel';

export type LightColorway =
  | 'warm-gold'
  | 'multicolor'
  | 'champagne-white'
  | 'cranberry-glow'
  | 'ice-blue'
  | 'off';

export type LightPattern = 'twinkle' | 'steady' | 'cascade' | 'breathe';

export type GarlandStyle =
  | 'gold-beads'
  | 'crimson-ribbon'
  | 'tinsel-silver'
  | 'popcorn-cranberry'
  | 'none';

export type OrnamentType =
  | 'bauble-crimson'
  | 'bauble-gold'
  | 'bauble-emerald'
  | 'bauble-navy'
  | 'bauble-pearl'
  | 'candy-cane'
  | 'snowflake'
  | 'bell'
  | 'gingerbread'
  | 'pinecone'
  | 'heart-ornament'
  | 'star-ornament';

export type GiftShape = 'square' | 'tall' | 'wide' | 'cylinder' | 'heart' | 'star';

export type GiftPattern = 'solid' | 'stripes' | 'dots' | 'plaid' | 'snow';

export type BowStyle = 'double-loop' | 'rosette' | 'classic-cross';

export interface OrnamentPlacement {
  id: string;
  type: OrnamentType;
  /** Normalized horizontal coordinate inside tree SVG (0..100, center is 50) */
  x: number;
  /** Normalized vertical coordinate inside tree SVG (0..100, top tip is ~10, bottom bough is ~78) */
  y: number;
  scale: number;
  rotation: number;
}

export interface GiftItem {
  id: string;
  senderName: string;
  message: string;
  shape: GiftShape;
  boxColor: string;
  ribbonColor: string;
  pattern: GiftPattern;
  bowStyle: BowStyle;
  createdAt: string;
  openedAt?: string | null;
}

export interface TreeData {
  id: string;
  ownerName: string;
  title: string;
  species: TreeSpecies;
  topper: TopperStyle;
  lightColorway: LightColorway;
  lightPattern: LightPattern;
  garland: GarlandStyle;
  ornaments: OrnamentPlacement[];
  gifts: GiftItem[];
  createdAt: string;
  updatedAt: string;
}

export interface ColorOption {
  id: string;
  label: string;
  hex: string;
  darkHex: string;
}

export const TREE_SPECIES_OPTIONS: {
  id: TreeSpecies;
  label: string;
  layers: [string, string, string];
  highlight: string;
  snowTint: boolean;
}[] = [
  {
    id: 'nordic-pine',
    label: 'Nordic Pine',
    layers: ['#173D2B', '#1F5138', '#296547'],
    highlight: '#3E8460',
    snowTint: false,
  },
  {
    id: 'blue-spruce',
    label: 'Blue Spruce',
    layers: ['#17353D', '#1F4952', '#2B5F69'],
    highlight: '#4A828C',
    snowTint: false,
  },
  {
    id: 'snow-frosted',
    label: 'Snow Frosted',
    layers: ['#1D3F33', '#275444', '#346955'],
    highlight: '#DCE9E6',
    snowTint: true,
  },
  {
    id: 'midnight-fir',
    label: 'Midnight Fir',
    layers: ['#102A22', '#173A2E', '#204B3C'],
    highlight: '#336C57',
    snowTint: false,
  },
];

export const TOPPER_OPTIONS: { id: TopperStyle; label: string }[] = [
  { id: 'gold-star', label: 'Gold Star' },
  { id: 'bethlehem', label: 'North Star' },
  { id: 'silver-snowflake', label: 'Ice Crystal' },
  { id: 'velvet-bow', label: 'Velvet Bow' },
  { id: 'angel', label: 'Golden Angel' },
];

export const LIGHT_COLORWAYS: { id: LightColorway; label: string; colors: string[] }[] = [
  { id: 'warm-gold', label: 'Warm Amber', colors: ['#FFD67A', '#FFBA49', '#FFE8A8', '#F6A83B'] },
  {
    id: 'multicolor',
    label: 'Classic Multi',
    colors: ['#FF5E5B', '#FFD166', '#4ECDC4', '#5C8DF6', '#F4A261'],
  },
  {
    id: 'champagne-white',
    label: 'Pearl White',
    colors: ['#FFFDF5', '#F7EFE1', '#FFF6DA', '#E9DFC9'],
  },
  {
    id: 'cranberry-glow',
    label: 'Ruby & Gold',
    colors: ['#E63946', '#FFD166', '#C1121F', '#FFE599'],
  },
  {
    id: 'ice-blue',
    label: 'Winter Frost',
    colors: ['#BDE0FE', '#E0F2FE', '#90E0EF', '#FFFFFF'],
  },
  { id: 'off', label: 'Lights Off', colors: ['#2C3E35'] },
];

export const LIGHT_PATTERNS: { id: LightPattern; label: string }[] = [
  { id: 'twinkle', label: 'Twinkle' },
  { id: 'breathe', label: 'Warm Glow' },
  { id: 'cascade', label: 'Cascade' },
  { id: 'steady', label: 'Steady' },
];

export const GARLAND_OPTIONS: { id: GarlandStyle; label: string }[] = [
  { id: 'gold-beads', label: 'Gold Beads' },
  { id: 'crimson-ribbon', label: 'Velvet Ribbon' },
  { id: 'tinsel-silver', label: 'Silver Tinsel' },
  { id: 'popcorn-cranberry', label: 'Cranberry Chain' },
  { id: 'none', label: 'No Garland' },
];

export const ORNAMENT_CATALOG: { id: OrnamentType; label: string; accent: string }[] = [
  { id: 'bauble-crimson', label: 'Crimson Glass', accent: '#C23B3B' },
  { id: 'bauble-gold', label: 'Burnished Gold', accent: '#E2B45A' },
  { id: 'bauble-emerald', label: 'Emerald Glass', accent: '#2D8A61' },
  { id: 'bauble-navy', label: 'Midnight Blue', accent: '#3B5998' },
  { id: 'bauble-pearl', label: 'Ivory Pearl', accent: '#EDE6D6' },
  { id: 'candy-cane', label: 'Candy Cane', accent: '#D64045' },
  { id: 'snowflake', label: 'Snowflake', accent: '#CBE4F9' },
  { id: 'bell', label: 'Jingle Bell', accent: '#E6B84C' },
  { id: 'gingerbread', label: 'Gingerbread', accent: '#B87333' },
  { id: 'pinecone', label: 'Pinecone', accent: '#7D5132' },
  { id: 'heart-ornament', label: 'Velvet Heart', accent: '#A82E42' },
  { id: 'star-ornament', label: 'Brass Star', accent: '#F2C96B' },
];

export const GIFT_SHAPES: { id: GiftShape; label: string; description: string }[] = [
  { id: 'square', label: 'Classic Box', description: 'Timeless square keepsake' },
  { id: 'tall', label: 'Tall Tower', description: 'Slim festive parcel' },
  { id: 'wide', label: 'Wide Parcel', description: 'Generous ribboned box' },
  { id: 'cylinder', label: 'Hatbox', description: 'Round luxury tin' },
  { id: 'heart', label: 'Heart Box', description: 'Warm affection parcel' },
  { id: 'star', label: 'Star Box', description: 'Holiday wish box' },
];

export const GIFT_COLORS: ColorOption[] = [
  { id: 'crimson', label: 'Crimson Velvet', hex: '#A92C33', darkHex: '#71191E' },
  { id: 'pine', label: 'Forest Pine', hex: '#1F5C42', darkHex: '#123A29' },
  { id: 'navy', label: 'Midnight Navy', hex: '#1F3B5C', darkHex: '#12243B' },
  { id: 'gold', label: 'Champagne Gold', hex: '#C69943', darkHex: '#8E6822' },
  { id: 'plum', label: 'Winter Plum', hex: '#5D2E4F', darkHex: '#3B1B32' },
  { id: 'frost', label: 'Frost Slate', hex: '#547A92', darkHex: '#345063' },
  { id: 'rose', label: 'Muted Berry', hex: '#9E4B5A', darkHex: '#692C38' },
  { id: 'ivory', label: 'Warm Linen', hex: '#E9DFCE', darkHex: '#C5B8A0' },
];

export const RIBBON_COLORS: ColorOption[] = [
  { id: 'gold', label: 'Antique Gold', hex: '#E5BD68', darkHex: '#A77E2E' },
  { id: 'crimson', label: 'Crimson Satin', hex: '#C83B3B', darkHex: '#871E1E' },
  { id: 'ivory', label: 'Ivory Silk', hex: '#F6EFE2', darkHex: '#C8BCAA' },
  { id: 'silver', label: 'Silver Frost', hex: '#D1D9E0', darkHex: '#94A2B0' },
  { id: 'emerald', label: 'Emerald Velvet', hex: '#2D8A61', darkHex: '#19543B' },
  { id: 'rose-gold', label: 'Rose Gold', hex: '#D99B8A', darkHex: '#9F6254' },
  { id: 'copper', label: 'Copper Glow', hex: '#C87544', darkHex: '#8A4822' },
];

export const GIFT_PATTERNS: { id: GiftPattern; label: string }[] = [
  { id: 'solid', label: 'Solid' },
  { id: 'stripes', label: 'Stripes' },
  { id: 'dots', label: 'Polka Dots' },
  { id: 'plaid', label: 'Plaid' },
  { id: 'snow', label: 'Snowflakes' },
];

export const BOW_STYLES: { id: BowStyle; label: string }[] = [
  { id: 'double-loop', label: 'Double Loop' },
  { id: 'rosette', label: 'Satin Rosette' },
  { id: 'classic-cross', label: 'Cross Ribbon' },
];

export const DEFAULT_ORNAMENTS: OrnamentPlacement[] = [
  { id: 'def-1', type: 'bauble-crimson', x: 50, y: 26, scale: 0.92, rotation: -3 },
  { id: 'def-2', type: 'bauble-gold', x: 43, y: 34, scale: 0.96, rotation: 4 },
  { id: 'def-3', type: 'snowflake', x: 57, y: 33, scale: 0.95, rotation: 10 },
  { id: 'def-4', type: 'bauble-pearl', x: 48, y: 42, scale: 0.9, rotation: -2 },
  { id: 'def-5', type: 'candy-cane', x: 37, y: 45, scale: 1.0, rotation: -16 },
  { id: 'def-6', type: 'bauble-crimson', x: 63, y: 46, scale: 1.04, rotation: 5 },
  { id: 'def-7', type: 'bell', x: 55, y: 51, scale: 1.0, rotation: -6 },
  { id: 'def-8', type: 'bauble-gold', x: 33, y: 58, scale: 1.06, rotation: 3 },
  { id: 'def-9', type: 'bauble-emerald', x: 46, y: 58, scale: 1.02, rotation: -4 },
  { id: 'def-10', type: 'gingerbread', x: 66, y: 59, scale: 0.98, rotation: 8 },
  { id: 'def-11', type: 'heart-ornament', x: 58, y: 65, scale: 0.95, rotation: -8 },
  { id: 'def-12', type: 'bauble-crimson', x: 38, y: 69, scale: 1.08, rotation: 2 },
  { id: 'def-13', type: 'pinecone', x: 28, y: 71, scale: 1.0, rotation: -10 },
  { id: 'def-14', type: 'bauble-pearl', x: 50, y: 72, scale: 1.02, rotation: 0 },
  { id: 'def-15', type: 'star-ornament', x: 71, y: 71, scale: 1.04, rotation: 12 },
];
