export type ItemType = 'villa' | 'wisata';

export interface Review {
  id: string;
  itemId: string;
  itemType: ItemType;
  userName: string;
  userInitials: string;
  rating: number;
  comment: string;
  date: string;
  photoUrl?: string;
}

export interface Villa {
  id: string;
  name: string;
  location: string;
  region: string;
  pricePerNight: number;
  rating: number;
  reviewCount: number;
  image: string;
  gallery: string[];
  description: string;
  facilities: string[];
  maxGuests: number;
  bedrooms: number;
  featured?: boolean;
  bookedDates: string[]; // YYYY-MM-DD
}

export interface Wisata {
  id: string;
  name: string;
  location: string;
  region: string;
  ticketPrice: number;
  rating: number;
  reviewCount: number;
  image: string;
  description: string;
  openHours: string;
  facilities: string[];
  featured?: boolean;
}

export interface Promo {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  maxDiscount?: number;
  minTransaction: number;
  validUntil: string;
  status: 'Aktif' | 'Draft' | 'Nonaktif';
  badgeLabel: string;
  terms: string[];
}

export type BookingStatus = 'Dikonfirmasi' | 'Menunggu' | 'Selesai' | 'Dibatalkan';
export type PaymentMethod = 'Transfer Bank' | 'E-Wallet (OVO, DANA, GoPay)' | 'Kartu Kredit / Debit';

export interface Reservation {
  id: string;
  bookingCode: string;
  userId: string;
  userName: string;
  itemId: string;
  itemType: ItemType;
  itemName: string;
  itemLocation: string;
  itemImage: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  notes?: string;
  subtotal: number;
  discount: number;
  serviceFee: number;
  total: number;
  promoCode?: string;
  paymentMethod: PaymentMethod;
  status: BookingStatus;
  createdAt: string;
  reviewed?: boolean;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'admin';
  status: 'Aktif' | 'Diblokir';
  joinedAt: string;
}

export interface NotificationItem {
  id: string;
  badge: 'INFO' | 'PROMO' | 'BOOKING';
  title: string;
  message: string;
  timeAgo: string;
  read: boolean;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'Reservasi' | 'Promo' | 'Pembayaran' | 'Umum';
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
