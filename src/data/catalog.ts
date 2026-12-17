export type GenreCategory =
  | 'Jazz'
  | 'Rock'
  | 'Electronic'
  | 'Hip-Hop'
  | 'Classical';

export const GENRE_CATEGORIES: GenreCategory[] = [
  'Jazz',
  'Rock',
  'Electronic',
  'Hip-Hop',
  'Classical',
];

export type VariantId = 'standard' | 'heavyweight' | 'coloured';

export interface VariantOption {
  id: VariantId;
  label: 'Standard LP' | '180g Heavyweight' | 'Coloured Vinyl';
  shortNote: string;
  /** Rupee delta added to the record's base selling price */
  priceDelta: number;
  /** Rupee delta added to the record's base MRP so struck-through MRP stays proportional */
  mrpDelta: number;
}

export const VARIANT_OPTIONS: VariantOption[] = [
  {
    id: 'standard',
    label: 'Standard LP',
    shortNote: '140g classic black wax',
    priceDelta: 0,
    mrpDelta: 0,
  },
  {
    id: 'heavyweight',
    label: '180g Heavyweight',
    shortNote: 'Audiophile pressing + gatefold',
    priceDelta: 300,
    mrpDelta: 350,
  },
  {
    id: 'coloured',
    label: 'Coloured Vinyl',
    shortNote: 'Limited signal-orange splatter',
    priceDelta: 500,
    mrpDelta: 600,
  },
];

export interface VinylRecord {
  id: string;
  title: string;
  artist: string;
  label: string;
  category: GenreCategory;
  imageUrl: string;
  /** Standard LP selling price in whole INR */
  basePrice: number;
  /** Standard LP MRP in whole INR (strictly > basePrice) */
  baseMrp: number;
  year: number;
}

/**
 * 14 fictional vinyl records across all 5 genre categories.
 * Prices are intentionally chosen to make ₹999 delivery & ₹4,999 COD boundaries easy to test.
 */
export const CATALOG: VinylRecord[] = [
  {
    id: 'monsoon-nocturne',
    title: 'Monsoon Nocturne',
    artist: 'The Bombay Brass Quartet',
    label: 'Colaba Wax',
    category: 'Jazz',
    imageUrl:
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=640&q=80',
    basePrice: 1499,
    baseMrp: 1999,
    year: 2024,
  },
  {
    id: 'late-train-dadar',
    title: 'Late Train to Dadar',
    artist: 'Meera Kulkarni Trio',
    label: 'Blue Monsoon Records',
    category: 'Jazz',
    imageUrl:
      'https://images.unsplash.com/photo-1539375665275-f9de415ef9ac?auto=format&fit=crop&w=640&q=80',
    basePrice: 999,
    baseMrp: 1299,
    year: 2023,
  },
  {
    id: 'velvet-horn-sessions',
    title: 'Velvet Horn Sessions',
    artist: 'Cyrus Irani Quintet',
    label: 'Saffron Groove',
    category: 'Jazz',
    imageUrl:
      'https://images.unsplash.com/photo-1461784121038-f088ca1e7714?auto=format&fit=crop&w=640&q=80',
    basePrice: 2499,
    baseMrp: 3199,
    year: 2025,
  },
  {
    id: 'static-over-konkan',
    title: 'Static Over Konkan',
    artist: 'The Rusty Needles',
    label: 'High Voltage Press',
    category: 'Rock',
    imageUrl:
      'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&w=640&q=80',
    basePrice: 1299,
    baseMrp: 1799,
    year: 2022,
  },
  {
    id: 'neon-monsoon',
    title: 'Neon Monsoon',
    artist: 'Paper & Petrol',
    label: 'Signal Records',
    category: 'Rock',
    imageUrl:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=640&q=80',
    basePrice: 1899,
    baseMrp: 2499,
    year: 2024,
  },
  {
    id: 'feedback-cathedral',
    title: 'Feedback Cathedral',
    artist: 'Kaveri Sundaram',
    label: 'Analog Riot',
    category: 'Rock',
    imageUrl:
      'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=640&q=80',
    basePrice: 2500,
    baseMrp: 3299,
    year: 2025,
  },
  {
    id: 'sub-bass-monsoon',
    title: 'Sub-Bass Monsoon',
    artist: 'Kinetix 808',
    label: 'Modular Press',
    category: 'Electronic',
    imageUrl:
      'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?auto=format&fit=crop&w=640&q=80',
    basePrice: 1699,
    baseMrp: 2299,
    year: 2024,
  },
  {
    id: 'tape-loop-1994',
    title: 'Tape Loop 1994',
    artist: 'Arjun Rao',
    label: 'Clockwork Wax',
    category: 'Electronic',
    imageUrl:
      'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=640&q=80',
    basePrice: 2199,
    baseMrp: 2999,
    year: 2021,
  },
  {
    id: 'solaris-dub',
    title: 'Solaris Dub',
    artist: 'Nadia & The Synths',
    label: 'Warm Circuit',
    category: 'Electronic',
    imageUrl:
      'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=640&q=80',
    basePrice: 899,
    baseMrp: 1199,
    year: 2023,
  },
  {
    id: 'concrete-and-chai',
    title: 'Concrete & Chai',
    artist: 'MC Kabir',
    label: 'Gully Groove',
    category: 'Hip-Hop',
    imageUrl:
      'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=640&q=80',
    basePrice: 1199,
    baseMrp: 1599,
    year: 2024,
  },
  {
    id: '808s-and-amber',
    title: '808s & Amber',
    artist: 'Rohan Verse',
    label: 'Brown Paper Wax',
    category: 'Hip-Hop',
    imageUrl:
      'https://images.unsplash.com/photo-1526327760257-75f515c74478?auto=format&fit=crop&w=640&q=80',
    basePrice: 1599,
    baseMrp: 2199,
    year: 2025,
  },
  {
    id: 'boom-bap-express',
    title: 'Boom Bap Express',
    artist: 'Sana & Beatbox',
    label: 'Crate Diggers',
    category: 'Hip-Hop',
    imageUrl:
      'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=640&q=80',
    basePrice: 799,
    baseMrp: 1099,
    year: 2022,
  },
  {
    id: 'midnight-raga-c-minor',
    title: 'Midnight Raga in C Minor',
    artist: 'Pt. Devendra Joshi',
    label: 'Darbar Analog',
    category: 'Classical',
    imageUrl:
      'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=640&q=80',
    basePrice: 2999,
    baseMrp: 3999,
    year: 2024,
  },
  {
    id: 'chamber-strings-vol-4',
    title: 'Chamber Strings Vol. IV',
    artist: 'Clara Varma Ensemble',
    label: 'Ivory Press',
    category: 'Classical',
    imageUrl:
      'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?auto=format&fit=crop&w=640&q=80',
    basePrice: 1999,
    baseMrp: 2699,
    year: 2023,
  },
];
