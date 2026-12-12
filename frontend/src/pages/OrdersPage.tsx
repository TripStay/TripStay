import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Star, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BookingStatus, Reservation } from '../types';
import { formatDateRange, formatIDR } from '../utils/format';

type OrderTab = 'all' | 'villa' | 'wisata';

const STATUS_STYLE: Record<BookingStatus, string> = {
  Dikonfirmasi: 'bg-[#FEF8E2] text-[#161616] border-[#F6D567]',
  Menunggu: 'bg-[#EDF6FE] text-[#161616] border-[#9ACBF4]',
  Selesai: 'bg-[#F4F2EC] text-[#161616] border-[#E5E4DE]',
  Dibatalkan: 'bg-[#FDF0EC] text-[#9E2A2B] border-[#D9381E]/30',
};

export const OrdersPage: React.FC = () => {
  const { reservations, currentUser, cancelReservation } = useApp();
  const [tab, setTab] = useState<OrderTab>('all');
  const [selectedOrder, setSelectedOrder] = useState<Reservation | null>(null);

  const userOrders = useMemo(() => {
    return reservations.filter((r) => {
      if (currentUser && currentUser.role === 'user' && r.userId !== currentUser.id) {
        return false;
      }
      if (tab !== 'all' && r.itemType !== tab) return false;
      return true;
    });
  }, [reservations, currentUser, tab]);

  return (
    <div className="bg-[#FAF9F6] min-h-screen pb-24 md:pb-16 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#C22D15]">
            AKTIVITAS PERJALANAN
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#161616] mt-1">
            Riwayat Pemesanan
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: 'all', label: 'Semua' },
              { key: 'villa', label: 'Villa' },
              { key: 'wisata', label: 'Wisata' },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                tab === t.key
                  ? 'bg-[#161616] text-white'
                  : 'bg-white border border-[#E5E4DE] text-[#666662] hover:text-[#161616]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {userOrders.length === 0 ? (
            <div className="bg-white border border-[#E5E4DE] rounded-2xl p-10 text-center space-y-3">
              <div className="space-y-2.5">
              <p className="font-display text-xl font-bold text-[#171717]">
                Belum ada riwayat pemesanan.
              </p>
              <Link
                to="/search"
                className="inline-block px-5 py-2.5 rounded-xl bg-[#D9381E] text-white text-sm font-semibold"
              >
                Cari Penginapan
              </Link>
              </div>
            </div>
          ) : (
            userOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white border border-[#E5E4DE] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center justify-between hover:shadow-editorial transition-shadow"
              >
                <div className="flex gap-4 items-center">
                  <img
                    src={order.itemImage}
                    alt={order.itemName}
                    className="w-24 h-24 rounded-xl object-cover shrink-0"
                  />
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#525252]">
                      {order.bookingCode}
                    </p>
                    <h2 className="font-display text-lg font-bold text-[#161616]">
                      {order.itemName}
                    </h2>
                    <p className="text-xs text-[#666662] inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#EA5B3C]" />
                      {formatDateRange(order.checkIn, order.checkOut)} &bull; {order.guests} Tamu
                    </p>
                    <div className="pt-1 flex flex-wrap items-center gap-2.5">
                      <span className="text-sm font-bold text-[#161616]">
                        {formatIDR(order.total)}
                      </span>
                      <span
                        className={`px-3 py-0.5 rounded-full border text-[11px] font-bold ${
                          STATUS_STYLE[order.status]
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E5E4DE]">
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(order)}
                    className="px-4 py-2 rounded-xl border border-[#E5E4DE] hover:border-[#161616] text-xs font-semibold text-[#161616]"
                  >
                    Detail
                  </button>
                  {order.status === 'Selesai' && !order.reviewed && (
                    <Link
                      to={`/review/${order.itemType}/${order.itemId}?resId=${order.id}`}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#F5D45F] text-[#161616] text-xs font-bold hover:brightness-95"
                    >
                      <Star className="w-3.5 h-3.5" />
                      Tulis Ulasan
                    </Link>
                  )}
                  {(order.status === 'Menunggu' || order.status === 'Dikonfirmasi') && (
                    <button
                      type="button"
                      onClick={() => cancelReservation(order.id)}
                      className="px-3 py-1.5 text-xs font-semibold text-[#D9381E] hover:underline"
                    >
                      Batalkan
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-[#161616]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#E5E4DE] max-w-md w-full p-6 space-y-5 shadow-editorial-hover animate-fade-slide-up">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#C22D15]">
                  DETAIL PEMESANAN
                </p>
                <h3 className="font-display text-xl font-bold text-[#161616]">
                  {selectedOrder.bookingCode}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-2 rounded-lg hover:bg-[#F4F2EC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E5E4DE] space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#666662]">Item</span>
                <span className="font-bold text-[#161616]">{selectedOrder.itemName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666662]">Tanggal</span>
                <span className="font-semibold text-[#161616]">
                  {formatDateRange(selectedOrder.checkIn, selectedOrder.checkOut)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666662]">Tamu</span>
                <span className="font-semibold">{selectedOrder.guests} Orang</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666662]">Metode Bayar</span>
                <span className="font-semibold">{selectedOrder.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666662]">Subtotal</span>
                <span>{formatIDR(selectedOrder.subtotal)}</span>
              </div>
              {selectedOrder.discount > 0 && (
                <div className="flex justify-between text-[#D9381E]">
                  <span>Diskon ({selectedOrder.promoCode})</span>
                  <span>-{formatIDR(selectedOrder.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#666662]">Biaya Layanan</span>
                <span>{formatIDR(selectedOrder.serviceFee)}</span>
              </div>
              <div className="pt-2 border-t border-[#E5E4DE] flex justify-between font-bold text-base">
                <span>Total</span>
                <span>{formatIDR(selectedOrder.total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="w-full py-3 rounded-xl bg-[#161616] text-white text-sm font-semibold"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
