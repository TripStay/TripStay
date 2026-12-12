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
  backendId?: number;
  defaultRoomId?: number;
  slug?: string;
  name: string;
  location: string;
  region: string;
  address?: string;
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
  status?: string;
  bookedDates: string[];
}

export interface Wisata {
  id: string;
  backendId?: number;
  slug?: string;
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
  status?: string;
}

export interface Promo {
  id: string;
  backendId?: number;
  code: string;
  title: string;
  subtitle: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  maxDiscount?: number;
  minTransaction: number;
  validUntil: string;
  validFromRaw?: string;
  validUntilRaw?: string;
  status: 'Aktif' | 'Draft' | 'Nonaktif';
  badgeLabel: string;
  terms: string[];
}

export type BookingStatus = 'Dikonfirmasi' | 'Menunggu' | 'Selesai' | 'Dibatalkan';
export type PaymentMethod =
  | 'QRIS'
  | 'Transfer Bank'
  | 'E-Wallet (OVO, DANA, GoPay)'
  | 'Kartu Kredit / Debit';

export interface Reservation {
  id: string;
  backendId?: number;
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
  paymentStatus?: string;
  midtransOrderId?: string;
  status: BookingStatus;
  createdAt: string;
  reviewed?: boolean;
}

export interface AppUser {
  id: string;
  backendId?: number;
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'admin';
  roleName?: string;
  status: 'Aktif' | 'Diblokir';
  joinedAt: string;
}

export interface PartnerItem {
  id: number;
  companyName: string;
  email: string;
  phone: string;
  verifyStatus: 'pending' | 'verified' | 'rejected';
}

export interface AdminDashboardData {
  total_revenue: number;
  active_reservations: number;
  total_bookings: number;
  total_villas: number;
  total_wisata: number;
  total_users: number;
  total_partners: number;
  pending_partners: number;
  pending_hotels: number;
  total_rooms: number;
  average_rating: number;
  review_count: number;
  monthly_series: Array<{
    month: string;
    short_month: string;
    bookings: number;
    revenue: number;
  }>;
  property_performance: Array<{
    id: number;
    name: string;
    city: string;
    status: string;
    bookings_count: number;
    revenue: number;
  }>;
  occupancy_calendar: {
    days: string[];
    rows: Array<{
      hotel_id: number;
      hotel_name: string;
      slots: Array<{
        date: string;
        occupied: boolean;
        booking_code?: string | null;
        status?: string | null;
      }>;
    }>;
  };
}

export interface AdminReportsData {
  total_paid_revenue: number;
  villa_revenue: number;
  wisata_revenue: number;
  status_breakdown: Record<string, number>;
  top_villas: Array<{
    name: string;
    city: string;
    total_bookings: number;
    paid_revenue: number;
  }>;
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
