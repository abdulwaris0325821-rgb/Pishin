export type Language = 'ps' | 'en';

export type FruitCategory =
  | 'apples'
  | 'grapes'
  | 'pomegranates'
  | 'stone_fruits'
  | 'dry_fruits';

export type AppView =
  | 'market'
  | 'rates'
  | 'farmers'
  | 'alerts'
  | 'compare'
  | 'history'
  | 'invoices'
  | 'reports'
  | 'trust'
  | 'backup'
  | 'support'
  | 'sitemap';

export interface PricePoint {
  date: string;
  price: number;
  wholesale: number;
}

export interface NutritionInfo {
  calories: number;
  vitaminC: string;
  fiber: string;
  sugar: string;
  potassium: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  phone?: string;
  role: 'buyer' | 'farmer' | 'admin';
  verified: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Farmer {
  id: string;
  ownerId: string;
  name: string;
  nameEn: string;
  orchardName: string;
  village: string;
  yearsActive: number;
  whatsapp: string;
  specialty: string;
  verified: boolean;
  trustScore: number;
  rating: number;
  totalSales: number;
  bio: string;
  bioEn: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Fruit {
  id: string;
  ownerId: string;
  farmerId: string;
  farmerName: string;
  name: string;
  nameEn: string;
  category: FruitCategory;
  variety: string;
  village: string;
  pricePerKg: number;
  wholesalePrice: number;
  unit: string;
  stockKg: number;
  lowStockThreshold: number;
  harvestDate: string;
  expiryDate: string;
  grade: 'A+' | 'A' | 'B';
  featured: boolean;
  verified: boolean;
  fraudFlagCount: number;
  imageUrl: string;
  description: string;
  descriptionEn: string;
  storageTips: string;
  storageTipsEn: string;
  nutrition: NutritionInfo;
  priceHistory: PricePoint[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MarketRate {
  id: string;
  ownerId: string;
  fruitId: string;
  fruitName: string;
  fruitNameEn: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  prevPrice: number;
  unit: string;
  date: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderItem {
  fruitId: string;
  name: string;
  nameEn: string;
  qtyKg: number;
  pricePerKg: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  invoiceNumber: string;
  buyerUid: string;
  buyerName: string;
  buyerPhone: string;
  buyerAddress: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: 'cod' | 'easypaisa' | 'jazzcash' | 'bank';
  status: 'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled';
  qrPayload: string;
  whatsappSent?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Complaint {
  id: string;
  ticketNumber: string;
  reporterUid: string;
  reporterName: string;
  reporterPhone: string;
  type: 'quality' | 'fraud' | 'delivery' | 'price' | 'contact';
  targetId?: string;
  subject: string;
  message: string;
  status: 'open' | 'investigating' | 'resolved';
  adminNote?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartEntry {
  fruit: Fruit;
  qtyKg: number;
}

export const ADMIN_EMAIL = 'abdulwaris0325821@gmail.com';
export const MARKET_WHATSAPP = '923258210000';
export const HERO_IMAGE_PATH = '/assets/aistudio/file_000000002f209211ade8c7c243b2f789_52701c2d.png';
