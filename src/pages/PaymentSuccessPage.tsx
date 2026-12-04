import React from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Reservation } from '../types';
import { formatIDR } from '../utils/format';

export const PaymentSuccessPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const location = useLocation();
  const { reservations } = useApp();

  const stateRes = (location.state as { reservation?: Reservation } | null)?.reservation;
  const reservation =
    stateRes || reservations.find((r) => r.id === bookingId) || reservations[0];

  return (
    <div className="min-h-[80vh] bg-[#FAF9F6] flex items-center justify-center px-4 pt-10 pb-24 md:py-12 relative overflow-hidden">
      <div
        className="hidden sm:block absolute top-14 right-14 w-36 h-36 rounded-full border-[18px] border-[#F6D567]/70 animate-float-a pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="hidden sm:block absolute bottom-14 left-14 w-24 h-24 rounded-2xl bg-[#9ACBF4]/60 animate-float-b pointer-events-none"
        aria-hidden="true"
      />

      <div className="w-full max-w-md bg-white border border-[#E5E4DE] rounded-3xl p-8 text-center shadow-editorial space-y-6 relative z-10 hero-stagger">
        <div className="w-16 h-16 rounded-full bg-[#EA5B3C] text-white flex items-center justify-center mx-auto shadow-md">
          <Check className="w-8 h-8 stroke-[2.8]" />
        </div>

        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold text-[#161616]">
            Pembayaran Berhasil!
          </h1>
          <p className="text-sm text-[#666662]">Reservasi Anda telah dikonfirmasi.</p>
        </div>

        {reservation && (
          <div className="p-5 rounded-2xl bg-[#FAF9F6] border border-[#E5E4DE] text-left space-y-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#8C8C87]">
                KODE BOOKING
              </p>
              <p className="font-display text-2xl font-bold text-[#EA5B3C] mt-0.5">
                {reservation.bookingCode}
              </p>
            </div>
            <div className="pt-3 border-t border-[#E5E4DE] text-xs text-[#666662] space-y-1">
              <p>
                Pesanan: <strong className="text-[#161616]">{reservation.itemName}</strong>
              </p>
              <p>
                Total dibayar:{' '}
                <strong className="text-[#161616]">{formatIDR(reservation.total)}</strong>
              </p>
            </div>
          </div>
        )}

        <div className="space-y-3 pt-1">
          <Link
            to="/orders"
            className="block w-full py-3.5 rounded-xl bg-[#161616] hover:bg-[#2c2c2c] text-white font-semibold text-sm transition-colors"
          >
            Lihat Detail Pesanan
          </Link>
          <Link
            to="/"
            className="block w-full py-2.5 text-sm font-semibold text-[#EA5B3C] hover:underline"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
};
