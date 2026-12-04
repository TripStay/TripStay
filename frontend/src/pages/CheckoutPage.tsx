import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Tag, CreditCard, Landmark, Wallet, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PaymentMethod } from '../types';
import {
  calculateNights,
  calculatePromoDiscount,
  formatDateRange,
  formatIDR,
} from '../utils/format';

const PAYMENT_METHODS: Array<{ label: PaymentMethod; icon: React.ComponentType<{ className?: string }> }> = [
  { label: 'Transfer Bank', icon: Landmark },
  { label: 'E-Wallet (OVO, DANA, GoPay)', icon: Wallet },
  { label: 'Kartu Kredit / Debit', icon: CreditCard },
];

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    bookingDraft,
    villas,
    wisataList,
    promos,
    selectedPromoCode,
    setSelectedPromoCode,
    confirmReservation,
    showToast,
  } = useApp();

  const [promoInput, setPromoInput] = useState(selectedPromoCode || '');
  const [appliedCode, setAppliedCode] = useState(selectedPromoCode || '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Transfer Bank');

  if (!bookingDraft) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#161616]">
          Belum ada reservasi aktif
        </h1>
        <p className="text-sm text-[#666662]">
          Pilih villa atau destinasi wisata terlebih dahulu sebelum melakukan checkout.
        </p>
        <Link
          to="/search"
          className="px-6 py-3 rounded-xl bg-[#EA5B3C] text-white text-sm font-semibold"
        >
          Jelajahi Penginapan
        </Link>
      </div>
    );
  }

  const villa =
    bookingDraft.itemType === 'villa'
      ? villas.find((v) => v.id === bookingDraft.itemId)
      : undefined;
  const wisata =
    bookingDraft.itemType === 'wisata'
      ? wisataList.find((w) => w.id === bookingDraft.itemId)
      : undefined;

  if (!villa && !wisata) return null;

  const itemName = villa ? villa.name : wisata!.name;
  const itemImage = villa ? villa.image : wisata!.image;
  const itemRating = villa ? villa.rating : wisata!.rating;
  const nights =
    bookingDraft.itemType === 'villa'
      ? calculateNights(bookingDraft.checkIn, bookingDraft.checkOut)
      : 1;
  const subtotal = villa
    ? villa.pricePerNight * nights
    : wisata!.ticketPrice * bookingDraft.guests;
  const serviceFee = bookingDraft.itemType === 'villa' ? 25000 : 10000;

  const activePromo = appliedCode
    ? promos.find((p) => p.code.toUpperCase() === appliedCode.toUpperCase() && p.status === 'Aktif')
    : undefined;
  const discount = calculatePromoDiscount(activePromo, subtotal);
  const total = Math.max(0, subtotal - discount + serviceFee);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setAppliedCode('');
      setSelectedPromoCode('');
      return;
    }
    const found = promos.find((p) => p.code.toUpperCase() === code && p.status === 'Aktif');
    if (!found) {
      showToast('Kode promo tidak ditemukan atau sudah tidak aktif.', 'error');
      return;
    }
    if (subtotal < found.minTransaction) {
      showToast(
        `Minimal transaksi untuk kode ${found.code} adalah ${formatIDR(found.minTransaction)}.`,
        'error'
      );
      return;
    }
    setAppliedCode(found.code);
    setSelectedPromoCode(found.code);
    showToast(`Kode promo ${found.code} berhasil diterapkan!`);
  };

  const handlePayNow = () => {
    const res = confirmReservation(paymentMethod, activePromo?.code);
    if (res) {
      navigate(`/payment-success/${res.id}`, { state: { reservation: res } });
    }
  };

  return (
    <div className="bg-[#FAF9F6] min-h-screen pb-24 md:pb-16 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#161616] hover:text-[#EA5B3C]"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </button>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#EA5B3C]">
            LANGKAH 2 DARI 2
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#161616]">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            {/* Ringkasan Pesanan */}
            <div className="bg-white border border-[#E5E4DE] rounded-2xl p-5 flex gap-4 items-center">
              <img
                src={itemImage}
                alt={itemName}
                className="w-24 h-24 rounded-xl object-cover shrink-0"
              />
              <div className="space-y-1 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#EA5B3C]">
                  RINGKASAN PESANAN
                </p>
                <h2 className="font-display text-xl font-bold text-[#161616]">{itemName}</h2>
                <p className="text-xs text-[#666662]">
                  {formatDateRange(bookingDraft.checkIn, bookingDraft.checkOut)} &bull;{' '}
                  {bookingDraft.guests} Orang
                </p>
                <div className="flex items-center gap-3 pt-1">
                  <span className="text-sm font-bold text-[#161616]">{formatIDR(subtotal)}</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#FEF8E2] text-xs font-bold">
                    ★ {itemRating}
                  </span>
                </div>
              </div>
            </div>

            {/* Promo Code Input matching Screen 08 */}
            <div className="bg-white border border-[#E5E4DE] rounded-2xl p-5 sm:p-6 space-y-3">
              <label className="flex items-center gap-2 text-sm font-bold text-[#161616]">
                <Tag className="w-4 h-4 text-[#EA5B3C]" />
                Punya kode promo?
              </label>
              <div className="flex gap-2.5">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="Masukkan kode promo (contoh: STAYHEMAT30)"
                  className="flex-1 px-4 py-3 rounded-xl border border-[#E5E4DE] bg-[#FAF9F6] text-sm font-semibold uppercase tracking-wide text-[#161616] placeholder:normal-case placeholder:font-normal placeholder:text-[#8C8C87] focus:outline-none focus:border-[#161616] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="px-6 py-3 rounded-xl bg-[#F4F2EC] hover:bg-[#161616] hover:text-white text-sm font-bold text-[#161616] transition-colors"
                >
                  Pakai
                </button>
              </div>
              {activePromo && discount > 0 && (
                <p className="text-xs font-semibold text-[#161616] inline-flex items-center gap-1.5 bg-[#FEF8E2] px-3 py-1.5 rounded-lg">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#EA5B3C]" />
                  Promo {activePromo.code} aktif — hemat {formatIDR(discount)}!
                </p>
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                {promos
                  .filter((p) => p.status === 'Aktif')
                  .slice(0, 3)
                  .map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setPromoInput(p.code);
                        setAppliedCode(p.code);
                        setSelectedPromoCode(p.code);
                      }}
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-md border border-[#E5E4DE] bg-[#FAF9F6] hover:border-[#EA5B3C] text-[#666662] hover:text-[#EA5B3C] transition-colors"
                    >
                      {p.code}
                    </button>
                  ))}
              </div>
            </div>

            {/* Metode Pembayaran */}
            <div className="bg-white border border-[#E5E4DE] rounded-2xl p-5 sm:p-6 space-y-3">
              <h3 className="font-display text-xl font-bold text-[#161616]">Metode Pembayaran</h3>
              <div className="space-y-2.5">
                {PAYMENT_METHODS.map((pm) => {
                  const Icon = pm.icon;
                  const active = paymentMethod === pm.label;
                  return (
                    <label
                      key={pm.label}
                      className={`flex items-center gap-3.5 p-4 rounded-xl border cursor-pointer transition-all ${
                        active
                          ? 'border-[#161616] bg-[#FAF9F6] shadow-sm'
                          : 'border-[#E5E4DE] bg-white hover:border-[#161616]/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={active}
                        onChange={() => setPaymentMethod(pm.label)}
                        className="accent-[#EA5B3C] w-4 h-4"
                      />
                      <Icon className="w-4 h-4 text-[#EA5B3C]" />
                      <span className="text-sm font-medium text-[#161616]">{pm.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Rincian Biaya */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-white border border-[#E5E4DE] rounded-2xl p-6 shadow-editorial space-y-5">
              <h3 className="font-display text-xl font-bold text-[#161616]">Rincian Biaya</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#666662]">
                    {bookingDraft.itemType === 'villa' ? 'Harga penginapan' : 'Harga tiket'}
                  </span>
                  <span className="font-semibold text-[#161616]">{formatIDR(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#666662]">Diskon promo</span>
                  <span className="font-semibold text-[#EA5B3C]">
                    {discount > 0 ? `- ${formatIDR(discount)}` : 'Rp0'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#666662]">Biaya layanan</span>
                  <span className="font-semibold text-[#161616]">{formatIDR(serviceFee)}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5E4DE] flex items-center justify-between">
                <span className="text-sm font-bold text-[#161616]">Total pembayaran</span>
                <span className="font-display text-2xl font-bold text-[#161616]">
                  {formatIDR(total)}
                </span>
              </div>

              <button
                type="button"
                onClick={handlePayNow}
                className="w-full py-4 rounded-xl bg-[#EA5B3C] hover:bg-[#D64A2B] active:scale-[0.99] text-white font-semibold text-sm shadow-sm transition-all"
              >
                Bayar Sekarang
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
