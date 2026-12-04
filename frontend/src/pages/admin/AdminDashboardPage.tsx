import React from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout } from '../../components/AdminLayout';
import { useApp } from '../../context/AppContext';
import { formatDateRange, formatIDR } from '../../utils/format';

const MONTHLY_STATS = [
  { month: 'Jun', count: 42 },
  { month: 'Jul', count: 58 },
  { month: 'Agu', count: 64 },
  { month: 'Sep', count: 51 },
  { month: 'Okt', count: 76 },
  { month: 'Nov', count: 94 },
];

export const AdminDashboardPage: React.FC = () => {
  const { villas, wisataList, reservations, users } = useApp();

  const kpis = [
    { label: 'Total Villa', value: villas.length, accent: 'bg-[#F6D567]' },
    { label: 'Total Wisata', value: wisataList.length, accent: 'bg-[#9ACBF4]' },
    { label: 'Reservasi', value: reservations.length, accent: 'bg-[#EA5B3C] text-white' },
    { label: 'Pengguna', value: users.length, accent: 'bg-[#161616] text-white' },
  ];

  const maxCount = Math.max(...MONTHLY_STATS.map((m) => m.count));

  return (
    <AdminLayout
      title="Dashboard Admin"
      subtitle="Ringkasan aktivitas penginapan, destinasi wisata, dan reservasi terkini."
      action={
        <Link
          to="/admin/reports"
          className="inline-flex items-center px-4 py-2.5 rounded-xl bg-[#161616] text-white text-xs font-semibold hover:bg-[#2c2c2c]"
        >
          Lihat Laporan Lengkap &rarr;
        </Link>
      }
    >
      {/* Ringkasan Aktivitas */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white border border-[#E5E4DE] rounded-2xl p-5 space-y-2 shadow-sm"
          >
            <span
              className={`inline-block w-7 h-1.5 rounded-full ${kpi.accent.split(' ')[0]}`}
            />
            <p className="font-display text-3xl font-bold text-[#161616]">{kpi.value}</p>
            <p className="text-xs font-medium text-[#666662]">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Statistik Reservasi SVG Chart */}
      <div className="bg-white border border-[#E5E4DE] rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#161616]">
              Statistik Reservasi
            </h2>
            <p className="text-xs text-[#666662]">Volume pemesanan 6 bulan terakhir</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#FEF8E2] text-[11px] font-bold text-[#161616]">
            +23% vs bulan lalu
          </span>
        </div>

        <div className="grid grid-cols-6 gap-3 items-end h-44 pt-4">
          {MONTHLY_STATS.map((item) => {
            const pct = Math.round((item.count / maxCount) * 100);
            return (
              <div key={item.month} className="flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[11px] font-bold text-[#161616]">{item.count}</span>
                <div className="w-full max-w-[44px] bg-[#F4F2EC] rounded-t-xl overflow-hidden flex items-end h-28">
                  <div
                    style={{ height: `${pct}%` }}
                    className="w-full bg-[#EA5B3C] rounded-t-xl transition-all duration-500"
                  />
                </div>
                <span className="text-xs font-semibold text-[#666662]">{item.month}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pesanan Terbaru */}
      <div className="bg-white border border-[#E5E4DE] rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#161616]">Pesanan Terbaru</h2>
          <Link
            to="/admin/reservations"
            className="text-xs font-semibold text-[#EA5B3C] hover:underline"
          >
            Kelola semua &rarr;
          </Link>
        </div>

        <div className="space-y-3">
          {reservations.slice(0, 4).map((res) => (
            <div
              key={res.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[#FAF9F6] border border-[#E5E4DE]"
            >
              <div className="flex items-center gap-3.5">
                <img
                  src={res.itemImage}
                  alt={res.itemName}
                  className="w-16 h-16 rounded-xl object-cover shrink-0"
                />
                <div>
                  <p className="font-display text-base font-bold text-[#161616]">{res.itemName}</p>
                  <p className="text-xs text-[#666662]">
                    {res.userName} &bull; {formatDateRange(res.checkIn, res.checkOut)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3">
                <span className="text-sm font-bold text-[#161616]">{formatIDR(res.total)}</span>
                <span className="px-3 py-1 rounded-full bg-[#FEF8E2] text-[11px] font-bold text-[#161616]">
                  {res.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};
