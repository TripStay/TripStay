import React, { useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { useApp } from '../../context/AppContext';
import { BookingStatus } from '../../types';
import { formatDateRange, formatIDR } from '../../utils/format';

const ALL_STATUSES: BookingStatus[] = ['Dikonfirmasi', 'Menunggu', 'Selesai', 'Dibatalkan'];

export const AdminReservationsPage: React.FC = () => {
  const { reservations, updateReservationStatus } = useApp();
  const [filterStatus, setFilterStatus] = useState<'Semua' | BookingStatus>('Semua');

  const filtered = reservations.filter((r) =>
    filterStatus === 'Semua' ? true : r.status === filterStatus
  );

  return (
    <AdminLayout
      title="Kelola Reservasi"
      subtitle="Pantau daftar reservasi tamu dan perbarui status pemesanan."
    >
      <div className="flex flex-wrap gap-2">
        {(['Semua', ...ALL_STATUSES] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilterStatus(st)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
              filterStatus === st
                ? 'bg-[#161616] text-white'
                : 'bg-white border border-[#E5E4DE] text-[#666662] hover:text-[#161616]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((res) => (
          <div
            key={res.id}
            className="bg-white border border-[#E5E4DE] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
          >
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#EA5B3C]">
                {res.bookingCode}
              </p>
              <h2 className="font-display text-lg font-bold text-[#161616]">{res.userName}</h2>
              <p className="text-sm text-[#666662]">
                {res.itemName} &bull; {formatDateRange(res.checkIn, res.checkOut)}
              </p>
              <p className="text-xs font-bold text-[#161616]">{formatIDR(res.total)}</p>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={res.status}
                onChange={(e) =>
                  updateReservationStatus(res.id, e.target.value as BookingStatus)
                }
                aria-label={`Ubah status ${res.bookingCode}`}
                className="px-3.5 py-2 rounded-xl border border-[#E5E4DE] bg-[#FAF9F6] text-xs font-bold text-[#161616] focus:outline-none focus:border-[#161616]"
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
};
