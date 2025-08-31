export interface Team {
  id: string;
  name: string;
  season: string;
  createdAt: Date;
}

export interface ImageUrls {
  thumbnail: string;
  full: string;
}

export interface Player {
  id: string;
  firstName: string;
  lastName: string;
  password: string;
  galleryImages: (string | ImageUrls)[]; // Support both old and new format
  lastViewedAt?: Date;
  viewCount?: number;
}

export interface GalleryImage {
  id: string;
  playerId: string;
  url: string;
  thumbnailUrl: string;
  watermarkedUrl: string;
  originalFilename: string;
  uploadedAt: Date;
  metadata?: {
    width?: number;
    height?: number;
    size?: number;
  };
}

export interface Package {
  id: string;
  name: 'Legend' | 'MVP' | 'Champ' | 'G.O.A.T.';
  price: number;
  includes: {
    size: string;
    quantity: number;
  }[];
}

export interface PrintProduct {
  id: string;
  name: string;
  type: 'print' | 'specialty';
  price: number;
  size?: string;
}

export interface CartItem {
  id: string;
  type: 'package' | 'print';
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageId?: string;
}

export interface Order {
  id: string;
  playerId: string;
  playerName: string;
  parentEmail: string;
  items: CartItem[];
  subtotal: number;
  total: number;
  status: 'pending' | 'paid' | 'processing' | 'fulfilled';
  paymentMethod: 'venmo';
  paymentStatus: 'pending' | 'completed';
  createdAt: Date;
  updatedAt: Date;
  notes?: string;
}

export const PACKAGES: Package[] = [
  {
    id: 'legend',
    name: 'Legend',
    price: 55,
    includes: [
      { size: '8x10', quantity: 1 },
      { size: '5x7', quantity: 4 },
      { size: '4x5', quantity: 4 },
      { size: 'wallets', quantity: 8 }
    ]
  },
  {
    id: 'mvp',
    name: 'MVP',
    price: 45,
    includes: [
      { size: '8x10', quantity: 1 },
      { size: '5x7', quantity: 2 },
      { size: '4x5', quantity: 4 }
    ]
  },
  {
    id: 'champ',
    name: 'Champ',
    price: 35,
    includes: [
      { size: '5x7', quantity: 1 },
      { size: '4x5', quantity: 4 },
      { size: 'wallets', quantity: 4 }
    ]
  },
  {
    id: 'goat',
    name: 'G.O.A.T.',
    price: 25,
    includes: [
      { size: '5x7', quantity: 1 },
      { size: 'wallets', quantity: 4 }
    ]
  }
];

export const PRINT_PRODUCTS: PrintProduct[] = [
  { id: 'print-8x10', name: '8x10 Print', type: 'print', price: 25, size: '8x10' },
  { id: 'print-5x7', name: '5x7 Print', type: 'print', price: 20, size: '5x7' },
  { id: 'print-4x5', name: '4x5 Print', type: 'print', price: 20, size: '4x5' },
  { id: 'print-wallets', name: 'Wallet Prints', type: 'print', price: 20, size: 'wallets' }
];

export const SPECIALTY_PRODUCTS: PrintProduct[] = [
  { id: 'magnet-5x7', name: '5x7 Magnets', type: 'specialty', price: 40 },
  { id: 'magnet-wallet', name: 'Wallet Magnets', type: 'specialty', price: 25 },
  { id: 'keychain', name: 'Deluxe Key Chain', type: 'specialty', price: 19 },
  { id: 'bag-tag', name: 'Bag Tag (Double-Sided)', type: 'specialty', price: 19 },
  { id: 'banner-2x4', name: '2x4 Vinyl Banner', type: 'specialty', price: 69 },
  { id: 'banner-1x2', name: '1x2 Vinyl Banner', type: 'specialty', price: 49 }
];

export const DIGITAL_PRODUCTS: PrintProduct[] = [
  { id: 'digital-download', name: 'Digital Download (High Resolution)', type: 'print', price: 35 }
];