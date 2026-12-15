export type QualityLevel = 'बढ़िया' | 'मध्यम' | 'सस्ता';
export type LanguageCode = 'hi' | 'en' | 'ur';
export type ThemeMode = 'white' | 'dark' | 'brown';
export type FontSizeChoice = 'sm' | 'md' | 'lg';
export type FontFamilyChoice = 'serif' | 'sans' | 'devanagari';

export interface TextStyleConfig {
  text: string;
  color: string; // hex color or '' for auto
  bold: boolean;
  italic: boolean;
  size: FontSizeChoice;
  fontFamily: FontFamilyChoice;
}

export interface TypographySettings {
  brandTitle: TextStyleConfig;
  brandSubtitle: TextStyleConfig;
  heroTagline: TextStyleConfig;
  proverb: TextStyleConfig;
  headingColor: string; // '' = auto theme color
  headingBold: boolean;
  bodyScale: FontSizeChoice;
}

export interface ProductVariant {
  id: string;
  label: string; // e.g., टाइप 1
  price: number; // 0 means shopkeeper will fill rate later
  unit: string; // मीटर / दर्जन / किलो / पीस / रोल / पैकेट / डिब्बा
  stockText: string; // e.g., 50 मीटर
  quality: QualityLevel;
  inStock: boolean;
}

export interface Product {
  id: string;
  name: string;
  image?: string; // URL or compressed data URL
  fallbackIcon: 'belt' | 'patti' | 'hook' | 'chain' | 'panni' | 'cone' | 'pasting' | 'chalk' | 'eye' | 'tape' | 'button' | 'oil' | 'bobbin';
  variants: ProductVariant[];
}

export interface CartItem {
  productId: string;
  productName: string;
  variantId: string;
  variantLabel: string;
  unit: string;
  price: number;
  quantity: number;
}

export type PaymentMethod = 'online' | 'shop';
export type WorkStatus = 'pending' | 'done' | 'cancelled';
export type DeliveryType = 'normal' | 'emergency' | 'pickup';

export interface Order {
  id: string;
  createdAt: string; // ISO string
  dateISO: string; // YYYY-MM-DD
  customerName: string;
  tailorName: string;
  phone: string;
  address?: string;
  items: CartItem[];
  subtotalAmount?: number;
  deliveryType?: DeliveryType;
  deliveryCharge?: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paid: boolean;
  paidAt?: string;
  status: WorkStatus;
}

export interface Booking {
  id: string;
  createdAt: string; // ISO string
  dateISO: string; // YYYY-MM-DD (booking date)
  startTime: string; // HH:mm
  durationMinutes: number; // actual work duration in minutes
  slotBlockMinutes: number; // rounded up to 10-min intervals
  occupiedSlots: string[]; // list of HH:mm slots blocked by this booking
  bookingMode: 'minutes' | 'kaj';
  kajCount: number; // >0 if kaj mode or estimated
  amount: number;
  customerName: string;
  tailorName: string;
  phone: string;
  paymentMethod: PaymentMethod;
  paid: boolean;
  paidAt?: string;
  status: WorkStatus;
}

export interface UdhariPayment {
  id: string;
  amount: number;
  dateISO: string;
  createdAt: string;
}

export interface UdhariEntry {
  id: string;
  tailorName: string;
  phone: string;
  principal: number;
  dueDateISO: string; // YYYY-MM-DD
  note?: string;
  payments: UdhariPayment[];
  createdAt: string;
}

export interface RateItem {
  name: string;
  rate: string;
}

export interface ShopSettings {
  whatsappNumber: string; // e.g., 919671513062
  phoneDisplay: string;
  hourlyRate: number; // default 100
  openTime: string; // default "08:00"
  closeTime: string; // default "20:00"
  minutesPerKaj: number; // default 4.5
  penaltyPerDay: number; // default 10
  graceDays: number; // default 0
  normalDeliveryDays: number; // default 3
  emergencyDeliveryCharge: number; // default 20
  upiId1: string;
  upiLabel1: string;
  upiId2: string;
  upiLabel2: string;
  qrImage1?: string;
  qrImage2?: string;
  shopPhoto: string;
  aboutText: string;
  address: string;
  timingsText: string;
  rateListText: string; // lines of "नाम | रेट"
  rateMessages: string; // newline-separated footer notes under rate list
  holidays: string[]; // YYYY-MM-DD dates closed completely
  blockedSlots: Record<string, string[]>; // { "YYYY-MM-DD": ["10:00", "10:10"] }
  typography: TypographySettings;
}

export interface CustomerReview {
  id: string;
  name: string;
  rating: number; // 1 to 5
  comment: string;
  dateISO: string;
  createdAt: string;
}

export type AppRoute =
  | '/'
  | '/products'
  | '/order'
  | '/booking'
  | '/payment'
  | '/about'
  | '/admin-login'
  | '/admin/today'
  | '/admin/bookings'
  | '/admin/orders'
  | '/admin/udhari'
  | '/admin/stock'
  | '/admin/reviews'
  | '/admin/settings';
