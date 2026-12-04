import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  AppUser,
  BookingStatus,
  ItemType,
  NotificationItem,
  PaymentMethod,
  Promo,
  Reservation,
  Review,
  ToastMessage,
  Villa,
  Wisata,
} from '../types';
import {
  INITIAL_NOTIFICATIONS,
  INITIAL_PROMOS,
  INITIAL_RESERVATIONS,
  INITIAL_REVIEWS,
  INITIAL_USERS,
  INITIAL_VILLAS,
  INITIAL_WISATA,
} from '../data/mockData';
import { calculateNights, calculatePromoDiscount, getInitials } from '../utils/format';

export interface BookingDraft {
  itemType: ItemType;
  itemId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  notes: string;
}

interface PersistedState {
  villas: Villa[];
  wisataList: Wisata[];
  promos: Promo[];
  reservations: Reservation[];
  users: AppUser[];
  notifications: NotificationItem[];
  reviews: Review[];
  currentUser: AppUser | null;
  favorites: string[]; // format: "villa:id" or "wisata:id"
  claimedVouchers: string[]; // promo codes
  selectedPromoCode: string;
  bookingDraft: BookingDraft | null;
}

const STORAGE_KEY = 'tripandstay_frontend_state_v1';

const DEFAULT_STATE: PersistedState = {
  villas: INITIAL_VILLAS,
  wisataList: INITIAL_WISATA,
  promos: INITIAL_PROMOS,
  reservations: INITIAL_RESERVATIONS,
  users: INITIAL_USERS,
  notifications: INITIAL_NOTIFICATIONS,
  reviews: INITIAL_REVIEWS,
  currentUser: INITIAL_USERS[0], // Muhammad Naufal logged in for instant demo exploration
  favorites: ['villa:villa-sunset-view', 'villa:villa-green-forest', 'wisata:pantai-dreamland'],
  claimedVouchers: ['STAYHEMAT30', 'WEEKEND15', 'NEWUSER50'],
  selectedPromoCode: '',
  bookingDraft: null,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface AppContextValue {
  villas: Villa[];
  wisataList: Wisata[];
  promos: Promo[];
  reservations: Reservation[];
  users: AppUser[];
  notifications: NotificationItem[];
  reviews: Review[];
  currentUser: AppUser | null;
  favorites: string[];
  claimedVouchers: string[];
  selectedPromoCode: string;
  bookingDraft: BookingDraft | null;
  toasts: ToastMessage[];
  unreadNotificationsCount: number;
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;

  // Auth
  login: (emailOrUsername: string, password: string) => boolean;
  loginAsDemo: (role: 'user' | 'admin') => void;
  register: (name: string, email: string, password: string) => boolean;
  logout: () => void;
  updateProfile: (name: string, email: string, phone: string) => void;

  // Favorites
  isFavorite: (type: ItemType, id: string) => boolean;
  toggleFavorite: (type: ItemType, id: string, label?: string) => void;

  // Vouchers & Promos
  claimVoucher: (code: string) => void;
  setSelectedPromoCode: (code: string) => void;

  // Booking Flow
  setBookingDraft: (draft: BookingDraft | null) => void;
  confirmReservation: (paymentMethod: PaymentMethod, promoCode?: string) => Reservation | null;
  cancelReservation: (reservationId: string) => void;

  // Reviews
  addReview: (itemType: ItemType, itemId: string, rating: number, comment: string, reservationId?: string, photoUrl?: string) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Admin Operations
  addVilla: (villa: Omit<Villa, 'id' | 'rating' | 'reviewCount' | 'bookedDates'>) => void;
  updateVilla: (villa: Villa) => void;
  deleteVilla: (id: string) => void;
  addWisata: (wisata: Omit<Wisata, 'id' | 'rating' | 'reviewCount'>) => void;
  updateWisata: (wisata: Wisata) => void;
  deleteWisata: (id: string) => void;
  updateReservationStatus: (id: string, status: BookingStatus) => void;
  addPromo: (promo: Omit<Promo, 'id'>) => void;
  updatePromo: (promo: Promo) => void;
  togglePromoStatus: (id: string) => void;
  deletePromo: (id: string) => void;
  toggleUserStatus: (id: string) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const login = useCallback(
    (emailOrUsername: string, _password: string) => {
      const normalized = emailOrUsername.trim().toLowerCase();
      if (!normalized) {
        showToast('Masukkan email atau username terlebih dahulu.', 'error');
        return false;
      }
      const matched =
        state.users.find(
          (u) =>
            u.email.toLowerCase() === normalized ||
            u.name.toLowerCase() === normalized
        ) || null;

      if (matched) {
        if (matched.status === 'Diblokir') {
          showToast('Akun ini sedang dinonaktifkan oleh admin.', 'error');
          return false;
        }
        setState((prev) => ({ ...prev, currentUser: matched }));
        showToast(`Selamat datang kembali, ${matched.name}!`);
        return true;
      }

      const demoUser: AppUser = {
        id: `user-${Date.now()}`,
        name: emailOrUsername.includes('@')
          ? emailOrUsername.split('@')[0]
          : emailOrUsername,
        email: emailOrUsername.includes('@') ? emailOrUsername : `${normalized}@email.com`,
        phone: '0812-0000-1234',
        role: normalized.includes('admin') ? 'admin' : 'user',
        status: 'Aktif',
        joinedAt: 'Hari ini',
      };
      setState((prev) => ({
        ...prev,
        users: [...prev.users, demoUser],
        currentUser: demoUser,
      }));
      showToast(`Berhasil masuk sebagai ${demoUser.name}!`);
      return true;
    },
    [state.users, showToast]
  );

  const loginAsDemo = useCallback(
    (role: 'user' | 'admin') => {
      const target =
        state.users.find((u) => u.role === role) ||
        (role === 'admin' ? INITIAL_USERS[5] : INITIAL_USERS[0]);
      setState((prev) => ({ ...prev, currentUser: target }));
      showToast(
        role === 'admin'
          ? `Masuk sebagai ${target.name} (Mode Admin)`
          : `Masuk sebagai ${target.name}`
      );
    },
    [state.users, showToast]
  );

  const register = useCallback(
    (name: string, email: string, _password: string) => {
      if (!name.trim() || !email.trim()) {
        showToast('Lengkapi nama lengkap dan email Anda.', 'error');
        return false;
      }
      const newUser: AppUser = {
        id: `user-${Date.now()}`,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: '0812-8899-0011',
        role: 'user',
        status: 'Aktif',
        joinedAt: 'Baru bergabung',
      };
      setState((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        currentUser: newUser,
        claimedVouchers: Array.from(new Set([...prev.claimedVouchers, 'NEWUSER50'])),
        notifications: [
          {
            id: `notif-${Date.now()}`,
            badge: 'PROMO',
            title: 'Selamat datang di Trip&Stay!',
            message: 'Kode voucher NEWUSER50 senilai Rp50.000 telah ditambahkan ke akunmu.',
            timeAgo: 'Baru saja',
            read: false,
          },
          ...prev.notifications,
        ],
      }));
      showToast('Akun berhasil dibuat! Voucher NEWUSER50 siap digunakan.');
      return true;
    },
    [showToast]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUser: null }));
    showToast('Anda telah keluar dari akun.', 'info');
  }, [showToast]);

  const updateProfile = useCallback(
    (name: string, email: string, phone: string) => {
      setState((prev) => {
        if (!prev.currentUser) return prev;
        const updated: AppUser = {
          ...prev.currentUser,
          name: name.trim() || prev.currentUser.name,
          email: email.trim() || prev.currentUser.email,
          phone: phone.trim() || prev.currentUser.phone,
        };
        return {
          ...prev,
          currentUser: updated,
          users: prev.users.map((u) => (u.id === updated.id ? updated : u)),
        };
      });
      showToast('Profil berhasil diperbarui.');
    },
    [showToast]
  );

  const isFavorite = useCallback(
    (type: ItemType, id: string) => state.favorites.includes(`${type}:${id}`),
    [state.favorites]
  );

  const toggleFavorite = useCallback(
    (type: ItemType, id: string, label?: string) => {
      const key = `${type}:${id}`;
      setState((prev) => {
        const exists = prev.favorites.includes(key);
        const nextFavorites = exists
          ? prev.favorites.filter((f) => f !== key)
          : [key, ...prev.favorites];
        return { ...prev, favorites: nextFavorites };
      });
      const existsNow = state.favorites.includes(key);
      showToast(
        existsNow
          ? `${label || 'Item'} dihapus dari favorit.`
          : `${label || 'Item'} disimpan ke daftar favorit!`,
        existsNow ? 'info' : 'success'
      );
    },
    [state.favorites, showToast]
  );

  const claimVoucher = useCallback(
    (code: string) => {
      setState((prev) => ({
        ...prev,
        claimedVouchers: Array.from(new Set([...prev.claimedVouchers, code])),
        selectedPromoCode: code,
      }));
      showToast(`Kode promo ${code} diklaim dan siap dipakai saat checkout!`);
    },
    [showToast]
  );

  const setSelectedPromoCode = useCallback((code: string) => {
    setState((prev) => ({ ...prev, selectedPromoCode: code }));
  }, []);

  const setBookingDraft = useCallback((draft: BookingDraft | null) => {
    setState((prev) => ({ ...prev, bookingDraft: draft }));
  }, []);

  const confirmReservation = useCallback(
    (paymentMethod: PaymentMethod, promoCode?: string): Reservation | null => {
      if (!state.bookingDraft) return null;
      const draft = state.bookingDraft;
      const user = state.currentUser || INITIAL_USERS[0];
      const villa = draft.itemType === 'villa' ? state.villas.find((v) => v.id === draft.itemId) : undefined;
      const wisata = draft.itemType === 'wisata' ? state.wisataList.find((w) => w.id === draft.itemId) : undefined;

      if (!villa && !wisata) return null;

      const nights = draft.itemType === 'villa' ? calculateNights(draft.checkIn, draft.checkOut) : 1;
      const subtotal = villa
        ? villa.pricePerNight * nights
        : (wisata?.ticketPrice || 0) * draft.guests;

      const promo = promoCode
        ? state.promos.find((p) => p.code.toUpperCase() === promoCode.toUpperCase())
        : undefined;
      const discount = calculatePromoDiscount(promo, subtotal);
      const serviceFee = draft.itemType === 'villa' ? 25000 : 10000;
      const total = Math.max(0, subtotal - discount + serviceFee);
      const codeNum = String(Math.floor(150 + Math.random() * 849)).padStart(5, '0');
      const bookingCode = `TS-2026-${codeNum}`;

      const newRes: Reservation = {
        id: `res-${Date.now()}`,
        bookingCode,
        userId: user.id,
        userName: user.name,
        itemId: draft.itemId,
        itemType: draft.itemType,
        itemName: villa ? villa.name : wisata!.name,
        itemLocation: villa ? villa.location : wisata!.location,
        itemImage: villa ? villa.image : wisata!.image,
        checkIn: draft.checkIn,
        checkOut: draft.checkOut,
        guests: draft.guests,
        notes: draft.notes,
        subtotal,
        discount,
        serviceFee,
        total,
        promoCode: discount > 0 && promo ? promo.code : undefined,
        paymentMethod,
        status: 'Dikonfirmasi',
        createdAt: new Date().toISOString().slice(0, 10),
      };

      setState((prev) => ({
        ...prev,
        reservations: [newRes, ...prev.reservations],
        bookingDraft: null,
        selectedPromoCode: '',
        notifications: [
          {
            id: `notif-${Date.now()}`,
            badge: 'BOOKING',
            title: 'Pembayaran berhasil',
            message: `Reservasi ${newRes.itemName} (${bookingCode}) telah dikonfirmasi.`,
            timeAgo: 'Baru saja',
            read: false,
          },
          ...prev.notifications,
        ],
      }));

      return newRes;
    },
    [state.bookingDraft, state.currentUser, state.villas, state.wisataList, state.promos]
  );

  const cancelReservation = useCallback(
    (reservationId: string) => {
      setState((prev) => ({
        ...prev,
        reservations: prev.reservations.map((r) =>
          r.id === reservationId ? { ...r, status: 'Dibatalkan' } : r
        ),
        notifications: [
          {
            id: `notif-${Date.now()}`,
            badge: 'INFO',
            title: 'Reservasi dibatalkan',
            message: 'Pengajuan pembatalan reservasi Anda telah diproses.',
            timeAgo: 'Baru saja',
            read: false,
          },
          ...prev.notifications,
        ],
      }));
      showToast('Reservasi berhasil dibatalkan.', 'info');
    },
    [showToast]
  );

  const addReview = useCallback(
    (
      itemType: ItemType,
      itemId: string,
      rating: number,
      comment: string,
      reservationId?: string,
      photoUrl?: string
    ) => {
      const user = state.currentUser || INITIAL_USERS[0];
      const newReview: Review = {
        id: `rev-${Date.now()}`,
        itemId,
        itemType,
        userName: user.name,
        userInitials: getInitials(user.name),
        rating,
        comment: comment.trim(),
        date: 'Baru saja',
        photoUrl,
      };
      setState((prev) => ({
        ...prev,
        reviews: [newReview, ...prev.reviews],
        reservations: reservationId
          ? prev.reservations.map((r) => (r.id === reservationId ? { ...r, reviewed: true } : r))
          : prev.reservations,
      }));
      showToast('Terima kasih! Ulasan kamu telah dipublikasikan.');
    },
    [state.currentUser, showToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('Semua notifikasi ditandai sudah dibaca.', 'info');
  }, [showToast]);

  // Admin operations
  const addVilla = useCallback(
    (villa: Omit<Villa, 'id' | 'rating' | 'reviewCount' | 'bookedDates'>) => {
      const newVilla: Villa = {
        ...villa,
        id: `villa-${Date.now()}`,
        rating: 4.8,
        reviewCount: 1,
        bookedDates: [],
      };
      setState((prev) => ({ ...prev, villas: [newVilla, ...prev.villas] }));
      showToast(`Villa "${villa.name}" berhasil ditambahkan.`);
    },
    [showToast]
  );

  const updateVilla = useCallback(
    (villa: Villa) => {
      setState((prev) => ({
        ...prev,
        villas: prev.villas.map((v) => (v.id === villa.id ? villa : v)),
      }));
      showToast(`Data villa "${villa.name}" diperbarui.`);
    },
    [showToast]
  );

  const deleteVilla = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        villas: prev.villas.filter((v) => v.id !== id),
      }));
      showToast('Villa berhasil dihapus.', 'info');
    },
    [showToast]
  );

  const addWisata = useCallback(
    (wisata: Omit<Wisata, 'id' | 'rating' | 'reviewCount'>) => {
      const newWisata: Wisata = {
        ...wisata,
        id: `wisata-${Date.now()}`,
        rating: 4.8,
        reviewCount: 1,
      };
      setState((prev) => ({ ...prev, wisataList: [newWisata, ...prev.wisataList] }));
      showToast(`Destinasi "${wisata.name}" berhasil ditambahkan.`);
    },
    [showToast]
  );

  const updateWisata = useCallback(
    (wisata: Wisata) => {
      setState((prev) => ({
        ...prev,
        wisataList: prev.wisataList.map((w) => (w.id === wisata.id ? wisata : w)),
      }));
      showToast(`Destinasi "${wisata.name}" diperbarui.`);
    },
    [showToast]
  );

  const deleteWisata = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        wisataList: prev.wisataList.filter((w) => w.id !== id),
      }));
      showToast('Destinasi wisata dihapus.', 'info');
    },
    [showToast]
  );

  const updateReservationStatus = useCallback(
    (id: string, status: BookingStatus) => {
      setState((prev) => ({
        ...prev,
        reservations: prev.reservations.map((r) => (r.id === id ? { ...r, status } : r)),
      }));
      showToast(`Status reservasi diubah menjadi ${status}.`);
    },
    [showToast]
  );

  const addPromo = useCallback(
    (promo: Omit<Promo, 'id'>) => {
      const newPromo: Promo = { ...promo, id: `promo-${Date.now()}` };
      setState((prev) => ({ ...prev, promos: [newPromo, ...prev.promos] }));
      showToast(`Promo ${promo.code} berhasil dibuat.`);
    },
    [showToast]
  );

  const updatePromo = useCallback(
    (promo: Promo) => {
      setState((prev) => ({
        ...prev,
        promos: prev.promos.map((p) => (p.id === promo.id ? promo : p)),
      }));
      showToast(`Promo ${promo.code} diperbarui.`);
    },
    [showToast]
  );

  const togglePromoStatus = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        promos: prev.promos.map((p) =>
          p.id === id
            ? { ...p, status: p.status === 'Aktif' ? 'Nonaktif' : 'Aktif' }
            : p
        ),
      }));
      showToast('Status promo diperbarui.', 'info');
    },
    [showToast]
  );

  const deletePromo = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        promos: prev.promos.filter((p) => p.id !== id),
      }));
      showToast('Promo berhasil dihapus.', 'info');
    },
    [showToast]
  );

  const toggleUserStatus = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === id
            ? { ...u, status: u.status === 'Aktif' ? 'Diblokir' : 'Aktif' }
            : u
        ),
      }));
      showToast('Status pengguna berhasil diperbarui.');
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    setState(DEFAULT_STATE);
    localStorage.removeItem(STORAGE_KEY);
    showToast('Data demo berhasil direset ke kondisi awal.', 'info');
  }, [showToast]);

  const unreadNotificationsCount = state.notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        ...state,
        toasts,
        unreadNotificationsCount,
        showToast,
        dismissToast,
        login,
        loginAsDemo,
        register,
        logout,
        updateProfile,
        isFavorite,
        toggleFavorite,
        claimVoucher,
        setSelectedPromoCode,
        setBookingDraft,
        confirmReservation,
        cancelReservation,
        addReview,
        markNotificationRead,
        markAllNotificationsRead,
        addVilla,
        updateVilla,
        deleteVilla,
        addWisata,
        updateWisata,
        deleteWisata,
        updateReservationStatus,
        addPromo,
        updatePromo,
        togglePromoStatus,
        deletePromo,
        toggleUserStatus,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
