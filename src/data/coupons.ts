export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: 'flat' | 'percent';
  value: number;
  /** Maximum rupee discount for percentage coupons */
  maxDiscount?: number;
  /** Minimum bagSubtotal (after product discounts, before delivery) */
  minOrder: number;
  /** ISO YYYY-MM-DD expiry date */
  expiresAt: string;
}

export const COUPONS: Coupon[] = [
  {
    code: 'VINYL100',
    title: 'First Spin ₹100 Off',
    description: 'Flat ₹100 off on orders ₹799 and above.',
    type: 'flat',
    value: 100,
    minOrder: 799,
    expiresAt: '2027-12-31',
  },
  {
    code: 'WAX15',
    title: '15% Off Heavy Grooves',
    description: 'Save 15% up to ₹300 on orders ₹1,200 and above.',
    type: 'percent',
    value: 15,
    maxDiscount: 300,
    minOrder: 1200,
    expiresAt: '2027-12-31',
  },
  {
    code: 'GROOVE200',
    title: 'Crate Digger ₹200 Off',
    description: 'Flat ₹200 off when your bag subtotal hits ₹1,499.',
    type: 'flat',
    value: 200,
    minOrder: 1499,
    expiresAt: '2027-12-31',
  },
  {
    code: 'COLLECTOR20',
    title: "Collector's 20% Cut",
    description: '20% off up to ₹600 on orders ₹2,499 and above.',
    type: 'percent',
    value: 20,
    maxDiscount: 600,
    minOrder: 2499,
    expiresAt: '2027-12-31',
  },
  {
    code: 'HEAVY500',
    title: 'Audiophile ₹500 Off',
    description: 'Flat ₹500 off on heavyweight hauls ₹3,499 and above.',
    type: 'flat',
    value: 500,
    minOrder: 3499,
    expiresAt: '2027-12-31',
  },
  {
    code: 'MONSOON25',
    title: 'Monsoon Crate Special',
    description: 'Flat ₹250 off on orders ₹999+ (expired seasonal promo).',
    type: 'flat',
    value: 250,
    minOrder: 999,
    expiresAt: '2025-10-31',
  },
];

export interface Address {
  id: string;
  name: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
  tag: 'Home' | 'Studio' | 'Work';
}

export const MOCK_ADDRESSES: Address[] = [
  {
    id: 'addr-1',
    name: 'Aakshat Gupta',
    phone: '9876543210',
    line1: '42B Indiranagar 100 Feet Road, Near CMH Park',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    tag: 'Home',
  },
  {
    id: 'addr-2',
    name: 'Aakshat Gupta',
    phone: '9876543210',
    line1: '14 Chapel Road, Ranwar Village, Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400050',
    tag: 'Studio',
  },
];

export const POPULAR_BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
] as const;

export const ALL_BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'IndusInd Bank',
  'Yes Bank',
  'Punjab National Bank',
  'Bank of Baroda',
  'Federal Bank',
] as const;
