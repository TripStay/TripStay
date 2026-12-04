import React from 'react';
import { Download } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { useApp } from '../../context/AppContext';
import { formatIDR } from '../../utils/format';

const REVENUE_TREND = [
  { label: 'Mgg 1', value: 8.2 },
  { label: 'Mgg 2', value: 11.4 },
  { label: 'Mgg 3', value: 16.8 },
  { label: 'Mgg 4', value: 12.1 },
];

export const AdminReportsPage: React.FC = () => {
  const { reservations, showToast } = useApp();

  const totalRevenue = reservations
    .filter((r) => r.status !== 'Dibatalkan')
    .reduce((acc, r) => acc + r.total, 0);

  const successRate = reservations.length
    ? Math.round(
        (reservations.filter((r) => r.status === 'Dikonfirmasi' || r.status === 'Selesai').length /
          reservations.length) *
          100
      )
    : 100;

  const handleDownloadCSV = () => {
    const header = 'Kode Booking,Tamu,Item,Check-In,Check-Out,Total,Status\n';
    const rows = reservations
      .map(
        (r) =>
          `${r.bookingCode},"${r.userName}","${r.itemName}",${r.checkIn},${r.checkOut},${r.total},${r.status}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'laporan-trip-and-stay-2026.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Laporan CSV berhasil diunduh!');
  };

  return (
    <AdminLayout
      title="Laporan"
      subtitle="Ringkasan performa reservasi, tren pendapatan, dan ekspor laporan."
      action={
        <button
          type="button"
          onClick={handleDownloadCSV}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#161616] hover:bg-[#2c2c2c] text-white text-xs font-bold uppercase tracking-wider"
        >
          <Download className="w-4 h-4 text-[#F6D567]" />
          Unduh Laporan
        </button>
      }
    >
      {/* Ringkasan Laporan matching Screen 27 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E4DE] rounded-2xl p-5 shadow-sm">
          <p className="font-display text-3xl font-bold text-[#161616]">{reservations.length}</p>
          <p className="text-xs text-[#666662] mt-1">Total Reservasi</p>
        </div>
        <div className="bg-white border border-[#E5E4DE] rounded-2xl p-5 shadow-sm">
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#EA5B3C]">
            {formatIDR(totalRevenue)}
          </p>
          <p className="text-xs text-[#666662] mt-1">Pendapatan Tercatat</p>
        </div>
        <div className="bg-white border border-[#E5E4DE] rounded-2xl p-5 shadow-sm">
          <p className="font-display text-3xl font-bold text-[#161616]">{successRate}%</p>
          <p className="text-xs text-[#666662] mt-1">Pembayaran Berhasil</p>
        </div>
        <div className="bg-white border border-[#E5E4DE] rounded-2xl p-5 shadow-sm">
          <p className="font-display text-3xl font-bold text-[#161616]">4,8/5</p>
          <p className="text-xs text-[#666662] mt-1">Rating Rata-rata</p>
        </div>
      </div>

      {/* Tren Pendapatan SVG Chart */}
      <div className="bg-white border border-[#E5E4DE] rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#161616]">Tren Pendapatan</h2>
            <p className="text-xs text-[#666662]">Dalam jutaan Rupiah per minggu</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#FEF8E2] text-xs font-bold">
            Puncak: Minggu ke-3
          </span>
        </div>

        <svg viewBox="0 0 600 180" className="w-full h-44 overflow-visible">
          <defs>
            <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EA5B3C" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#EA5B3C" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path
            d="M 40 130 L 200 90 L 380 32 L 560 75 L 560 155 L 40 155 Z"
            fill="url(#revGrad)"
          />
          <path
            d="M 40 130 L 200 90 L 380 32 L 560 75"
            fill="none"
            stroke="#EA5B3C"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {[
            { x: 40, y: 130, item: REVENUE_TREND[0] },
            { x: 200, y: 90, item: REVENUE_TREND[1] },
            { x: 380, y: 32, item: REVENUE_TREND[2] },
            { x: 560, y: 75, item: REVENUE_TREND[3] },
          ].map((pt) => (
            <g key={pt.item.label}>
              <circle cx={pt.x} cy={pt.y} r="6" fill="#161616" stroke="#FFFFFF" strokeWidth="2.5" />
              <text
                x={pt.x}
                y={pt.y - 14}
                textAnchor="middle"
                className="fill-[#161616] text-[11px] font-bold"
              >
                Rp{pt.item.value}jt
              </text>
              <text
                x={pt.x}
                y="174"
                textAnchor="middle"
                className="fill-[#666662] text-[11px] font-medium"
              >
                {pt.item.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Ringkasan */}
      <div className="bg-white border border-[#E5E4DE] rounded-2xl p-6 shadow-sm space-y-2">
        <h2 className="font-display text-xl font-bold text-[#161616]">Ringkasan</h2>
        <p className="text-sm text-[#666662]">
          Villa terlaris: <strong className="text-[#161616]">Villa Sunset View</strong>
        </p>
        <p className="text-sm text-[#666662]">
          Reservasi tertinggi: <strong className="text-[#161616]">Minggu ke-3</strong>
        </p>
      </div>
    </AdminLayout>
  );
};
