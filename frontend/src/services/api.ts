import {
  AdminDashboardData,
  AdminReportsData,
  AppUser,
  BookingStatus,
  PartnerItem,
  PaymentMethod,
  Promo,
  Reservation,
  Review,
  Villa,
  Wisata,
} from '../types';
import { getInitials } from '../utils/format';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'https://api.tripstay.me/api/v1'
).replace(/\/$/, '');

const TOKEN_KEY = 'tripstay_token';

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage restriction errors.
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const firstError =
      payload?.errors && typeof payload.errors === 'object'
        ? (Object.values(payload.errors).flat()[0] as string | undefined)
        : undefined;
    throw new ApiError(firstError || payload?.message || `HTTP ${res.status}`, res.status);
  }

  return payload as T;
}

export function mapRoleToFrontend(roleName?: string | null): 'user' | 'admin' {
  return roleName === 'Admin' || roleName === 'Super_Admin' ? 'admin' : 'user';
}

export function mapUser(raw: any): AppUser {
  const roleName = raw?.role?.role_name || raw?.role_name || 'Customer';
  return {
    id: String(raw.id),
    backendId: Number(raw.id),
    name: raw.name || 'Pengguna TripStay',
    email: raw.email || '',
    phone: raw.phone || '-',
    role: mapRoleToFrontend(roleName),
    roleName,
    status: raw.status === 'active' ? 'Aktif' : 'Diblokir',
    joinedAt: raw.created_at
      ? new Date(raw.created_at).toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : 'Terdaftar',
  };
}

export function mapVilla(raw: any): Villa {
  const rooms = Array.isArray(raw.rooms) ? raw.rooms : [];
  const defaultRoom = rooms.length > 0 ? rooms[0] : null;
  const photos = Array.isArray(raw.gallery)
    ? raw.gallery
    : Array.isArray(raw.photos)
    ? raw.photos.map((p: any) => p.photo_url)
    : [];
  const primary = raw.image || photos[0] || '/images/villa-sunset.jpg';

  const rawFacilities = Array.isArray(raw.facilities)
    ? raw.facilities.map((f: any) => (typeof f === 'string' ? f : f.name))
    : [];

  return {
    id: raw.slug || String(raw.id),
    backendId: Number(raw.id),
    defaultRoomId: Number(raw.default_room_id || defaultRoom?.id || 0) || undefined,
    slug: raw.slug,
    name: raw.name,
    location: raw.location || raw.city || '',
    region: raw.region || 'Jawa Barat',
    address: raw.address || '',
    pricePerNight: Number(raw.price_per_night ?? defaultRoom?.base_price ?? 0),
    rating: Number(raw.rating ?? 0),
    reviewCount: Number(raw.review_count ?? 0),
    image: primary,
    gallery: photos.length > 0 ? photos : [primary],
    description: raw.description || '',
    facilities: rawFacilities,
    maxGuests: Number(raw.max_guests ?? 4),
    bedrooms: Number(raw.bedrooms ?? 2),
    featured: Boolean(raw.featured),
    status: raw.status || 'active',
    bookedDates: Array.isArray(raw.booked_dates) ? raw.booked_dates : [],
  };
}

export function mapWisata(raw: any): Wisata {
  return {
    id: raw.slug || String(raw.id),
    backendId: Number(raw.id),
    slug: raw.slug,
    name: raw.name,
    location: raw.location || '',
    region: raw.region || 'Jawa Barat',
    ticketPrice: Number(raw.ticket_price ?? 0),
    rating: Number(raw.rating ?? 0),
    reviewCount: Number(raw.review_count ?? 0),
    image: raw.image || raw.image_url || '/images/wisata-dreamland.jpg',
    description: raw.description || '',
    openHours: raw.open_hours || '07.00 - 17.00 WIB',
    facilities: Array.isArray(raw.facilities) ? raw.facilities : [],
    featured: Boolean(raw.featured),
    status: raw.status || 'active',
  };
}

export function mapPromo(raw: any): Promo {
  const statusMap: Record<string, Promo['status']> = {
    active: 'Aktif',
    draft: 'Draft',
    inactive: 'Nonaktif',
  };
  const endDateStr = raw.end_date
    ? new Date(String(raw.end_date).slice(0, 10) + 'T00:00:00').toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '31 Des 2026';

  return {
    id: String(raw.id),
    backendId: Number(raw.id),
    code: raw.code,
    title: raw.title || raw.code,
    subtitle: raw.subtitle || '',
    discountType: raw.discount_type === 'percent' ? 'percent' : 'fixed',
    discountValue: Number(raw.discount ?? 0),
    maxDiscount: raw.max_discount !== null ? Number(raw.max_discount) : undefined,
    minTransaction: Number(raw.min_booking ?? 0),
    validUntil: endDateStr,
    validFromRaw: raw.start_date ? String(raw.start_date).slice(0, 10) : undefined,
    validUntilRaw: raw.end_date ? String(raw.end_date).slice(0, 10) : undefined,
    status: statusMap[raw.status] || 'Aktif',
    badgeLabel: raw.discount_type === 'percent' ? `DISKON ${Number(raw.discount)}%` : 'POTONGAN LANGSUNG',
    terms: [
      `Minimal transaksi Rp${Number(raw.min_booking ?? 0).toLocaleString('id-ID')}.`,
      `Berlaku s.d. ${endDateStr}.`,
    ],
  };
}

export function mapBackendBookingStatus(status: string): BookingStatus {
  switch (status) {
    case 'paid':
    case 'confirmed':
    case 'checked_in':
      return 'Dikonfirmasi';
    case 'completed':
      return 'Selesai';
    case 'cancelled':
      return 'Dibatalkan';
    default:
      return 'Menunggu';
  }
}

export function mapFrontendStatusToBackend(status: BookingStatus): string {
  switch (status) {
    case 'Dikonfirmasi':
      return 'confirmed';
    case 'Selesai':
      return 'completed';
    case 'Dibatalkan':
      return 'cancelled';
    default:
      return 'pending';
  }
}

export function mapReservation(raw: any): Reservation {
  const isWisata = raw.item_type === 'wisata';
  const hotel = raw.room?.hotel;
  const wisata = raw.wisata;
  const primaryPhoto = hotel?.photos?.[0]?.photo_url;
  const payment = raw.latest_payment || (Array.isArray(raw.payments) ? raw.payments[0] : null);

  const methodRaw = payment?.method || 'QRIS';
  const paymentMethod: PaymentMethod =
    methodRaw.includes('Bank')
      ? 'Transfer Bank'
      : methodRaw.includes('Wallet')
      ? 'E-Wallet (OVO, DANA, GoPay)'
      : methodRaw.includes('Kartu')
      ? 'Kartu Kredit / Debit'
      : 'QRIS';

  return {
    id: String(raw.id),
    backendId: Number(raw.id),
    bookingCode: raw.booking_code,
    userId: String(raw.customer?.user_id || raw.customer_id),
    userName: raw.customer?.full_name || raw.customer?.user?.name || 'Tamu TripStay',
    itemId: isWisata
      ? wisata?.slug || String(raw.wisata_id || '')
      : hotel?.slug || String(hotel?.id || raw.room_id || ''),
    itemType: isWisata ? 'wisata' : 'villa',
    itemName: isWisata ? wisata?.name || 'Paket Wisata' : hotel?.name || 'Villa TripStay',
    itemLocation: isWisata ? wisata?.location || '' : hotel?.city || '',
    itemImage: isWisata
      ? wisata?.image_url || '/images/wisata-dreamland.jpg'
      : primaryPhoto || '/images/villa-sunset.jpg',
    checkIn: String(raw.check_in).slice(0, 10),
    checkOut: String(raw.check_out).slice(0, 10),
    guests: Number(raw.guests ?? 1),
    notes: raw.notes || undefined,
    subtotal: Number(raw.subtotal ?? 0),
    discount: Number(raw.discount_amount ?? 0),
    serviceFee: Number(raw.service_fee ?? 0),
    total: Number(raw.total_price ?? 0),
    promoCode: raw.voucher?.code,
    paymentMethod,
    paymentStatus: payment?.status || 'pending',
    midtransOrderId: payment?.midtrans_order_id,
    status: mapBackendBookingStatus(raw.status),
    createdAt: raw.created_at
      ? new Date(raw.created_at).toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : 'Hari ini',
    reviewed: Boolean(raw.review),
  };
}

export function mapReview(raw: any, villas: Villa[], wisataList: Wisata[]): Review {
  const userName = raw.customer_name || raw.customer?.full_name || 'Traveler TripStay';
  const itemType = raw.item_type === 'wisata' ? 'wisata' : 'villa';
  const numericItemId = Number(raw.item_id || 0);
  let matchedSlug = String(numericItemId || '');
  if (itemType === 'villa') {
    matchedSlug = villas.find((v) => v.backendId === numericItemId)?.id || matchedSlug;
  } else {
    matchedSlug = wisataList.find((w) => w.backendId === numericItemId)?.id || matchedSlug;
  }

  return {
    id: String(raw.id),
    itemId: matchedSlug,
    itemType,
    userName,
    userInitials: getInitials(userName),
    rating: Number(raw.rating ?? 5),
    comment: raw.comment || '',
    date: raw.created_at
      ? new Date(raw.created_at).toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : 'Baru saja',
  };
}

export function mapPartner(raw: any): PartnerItem {
  return {
    id: Number(raw.id),
    companyName: raw.company_name || 'Mitra Properti',
    email: raw.user?.email || '-',
    phone: raw.user?.phone || '-',
    verifyStatus: raw.verify_status || 'pending',
  };
}

export const api = {
  async login(email: string, password: string) {
    const res = await request<{ data: { user: any; role: string; token: string } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(res.data.token);
    return mapUser({ ...res.data.user, role_name: res.data.role });
  },

  async register(name: string, email: string, password: string, phone = '') {
    const res = await request<{ data: { user: any; role: string; token: string } }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name,
        email,
        phone: phone || null,
        password,
        password_confirmation: password,
      }),
    });
    setAuthToken(res.data.token);
    return mapUser({ ...res.data.user, role_name: res.data.role });
  },

  async me() {
    const res = await request<{ data: { user: any; role: string } }>('/auth/me');
    return mapUser({ ...res.data.user, role_name: res.data.role });
  },

  async updateProfile(name: string, email: string, phone: string) {
    const res = await request<{ data: any }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify({ name, email, phone }),
    });
    return mapUser(res.data);
  },

  async logout() {
    try {
      await request('/auth/logout', { method: 'POST' });
    } finally {
      setAuthToken(null);
    }
  },

  async fetchVillas() {
    const res = await request<{ data: any[] }>('/villas');
    return (res.data || []).map(mapVilla);
  },

  async fetchWisata() {
    const res = await request<{ data: any[] }>('/wisata');
    return (res.data || []).map(mapWisata);
  },

  async fetchVouchers(all = false) {
    const res = await request<{ data: any[] }>(`/vouchers${all ? '?all=1' : ''}`);
    return (res.data || []).map(mapPromo);
  },

  async validateVoucher(code: string, subtotal: number) {
    const res = await request<{ data: { voucher: any; discount_amount: number } }>('/vouchers/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal }),
    });
    return {
      promo: mapPromo(res.data.voucher),
      discountAmount: Number(res.data.discount_amount),
    };
  },

  async fetchReviews(villas: Villa[], wisataList: Wisata[]) {
    const res = await request<{ data: any[] }>('/reviews');
    return (res.data || []).map((r) => mapReview(r, villas, wisataList));
  },

  async fetchBookings() {
    const res = await request<{ data: any[] }>('/bookings');
    return (res.data || []).map(mapReservation);
  },

  async createBooking(payload: {
    item_type: 'villa' | 'wisata';
    room_id?: number;
    villa_id?: number;
    wisata_id?: number;
    check_in: string;
    check_out: string;
    guests: number;
    notes?: string;
    voucher_code?: string;
  }) {
    const res = await request<{ data: any }>('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return mapReservation(res.data);
  },

  async createSnapPayment(bookingId: number, method: string) {
    const res = await request<{
      data: {
        already_paid?: boolean;
        snap_token?: string;
        redirect_url?: string;
        midtrans_order_id?: string;
        booking: any;
      };
    }>('/payments/snap', {
      method: 'POST',
      body: JSON.stringify({ booking_id: bookingId, method }),
    });
    return res.data;
  },

  async syncPayment(idOrOrderId: string) {
    const res = await request<{ data: { payment: any; booking: any } }>(
      `/payments/${encodeURIComponent(idOrOrderId)}/sync`
    );
    return {
      payment: res.data.payment,
      reservation: mapReservation(res.data.booking),
    };
  },

  async cancelBooking(bookingId: number) {
    await request(`/bookings/${bookingId}/cancel`, { method: 'PATCH' });
  },

  async createReview(bookingId: number, rating: number, comment: string) {
    await request('/reviews', {
      method: 'POST',
      body: JSON.stringify({ booking_id: bookingId, rating, comment }),
    });
  },

  // Admin endpoints
  async fetchAdminDashboard() {
    const res = await request<{ data: AdminDashboardData }>('/admin/dashboard');
    return res.data;
  },

  async fetchAdminReports() {
    const res = await request<{ data: AdminReportsData }>('/admin/reports');
    return res.data;
  },

  async fetchAdminHotels() {
    const res = await request<{ data: any[] }>('/admin/hotels');
    return (res.data || []).map(mapVilla);
  },

  async verifyHotel(id: number, status: 'active' | 'rejected') {
    await request(`/admin/hotels/${id}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async createAdminHotel(payload: Record<string, unknown>) {
    const res = await request<{ data: any }>('/admin/hotels', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return mapVilla(res.data);
  },

  async updateAdminHotel(id: number, payload: Record<string, unknown>) {
    const res = await request<{ data: any }>(`/admin/hotels/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return mapVilla(res.data);
  },

  async deleteAdminHotel(id: number) {
    await request(`/admin/hotels/${id}`, { method: 'DELETE' });
  },

  async fetchAdminWisata() {
    const res = await request<{ data: any[] }>('/admin/wisata');
    return (res.data || []).map(mapWisata);
  },

  async createAdminWisata(payload: Record<string, unknown>) {
    const res = await request<{ data: any }>('/admin/wisata', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return mapWisata(res.data);
  },

  async updateAdminWisata(id: number, payload: Record<string, unknown>) {
    const res = await request<{ data: any }>(`/admin/wisata/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return mapWisata(res.data);
  },

  async deleteAdminWisata(id: number) {
    await request(`/admin/wisata/${id}`, { method: 'DELETE' });
  },

  async updateBookingStatus(id: number, status: string) {
    await request(`/admin/bookings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async createVoucher(payload: Record<string, unknown>) {
    const res = await request<{ data: any }>('/admin/vouchers', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return mapPromo(res.data);
  },

  async updateVoucher(id: number, payload: Record<string, unknown>) {
    const res = await request<{ data: any }>(`/admin/vouchers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return mapPromo(res.data);
  },

  async deleteVoucher(id: number) {
    await request(`/admin/vouchers/${id}`, { method: 'DELETE' });
  },

  async fetchAdminUsers() {
    const res = await request<{ data: any[] }>('/admin/users');
    return (res.data || []).map(mapUser);
  },

  async toggleAdminUserStatus(id: number) {
    const res = await request<{ data: any }>(`/admin/users/${id}/status`, { method: 'PATCH' });
    return mapUser(res.data);
  },

  async fetchAdminPartners() {
    const res = await request<{ data: any[] }>('/admin/partners');
    return (res.data || []).map(mapPartner);
  },

  async verifyAdminPartner(id: number, verifyStatus: 'verified' | 'rejected') {
    const res = await request<{ data: any }>(`/admin/partners/${id}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ verify_status: verifyStatus }),
    });
    return mapPartner(res.data);
  },
};
