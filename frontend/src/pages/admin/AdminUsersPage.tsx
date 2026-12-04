import React, { useState } from 'react';
import { X } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { useApp } from '../../context/AppContext';
import { AppUser } from '../../types';

export const AdminUsersPage: React.FC = () => {
  const { users, reservations, toggleUserStatus } = useApp();
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);

  return (
    <AdminLayout
      title="Kelola Pengguna"
      subtitle="Daftar akun tamu terdaftar serta kontrol status aktif atau diblokir."
    >
      <div className="space-y-3">
        {users.map((u) => (
          <div
            key={u.id}
            className="bg-white border border-[#E5E4DE] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-lg font-bold text-[#161616]">{u.name}</h2>
                <span
                  className={`px-3 py-0.5 rounded-full text-[11px] font-bold ${
                    u.status === 'Aktif'
                      ? 'bg-[#FEF8E2] text-[#161616]'
                      : 'bg-[#FDF0EC] text-[#EA5B3C]'
                  }`}
                >
                  {u.status}
                </span>
              </div>
              <p className="text-xs text-[#666662]">{u.email}</p>
            </div>

            <div className="flex items-center gap-3 text-xs font-bold">
              <button
                type="button"
                onClick={() => setSelectedUser(u)}
                className="px-3.5 py-2 rounded-xl border border-[#E5E4DE] hover:border-[#161616] text-[#161616]"
              >
                Detail &bull; Kelola
              </button>
              {u.role !== 'admin' && (
                <button
                  type="button"
                  onClick={() => toggleUserStatus(u.id)}
                  className="px-3.5 py-2 rounded-xl bg-[#F4F2EC] hover:bg-[#161616] hover:text-white text-[#161616] transition-colors"
                >
                  {u.status === 'Aktif' ? 'Blokir' : 'Aktifkan'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-[#161616]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#E5E4DE] max-w-md w-full p-6 space-y-4 shadow-editorial-hover">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">Detail Pengguna</h3>
              <button type="button" onClick={() => setSelectedUser(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E5E4DE] space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#666662]">Nama</span>
                <span className="font-bold">{selectedUser.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666662]">Email</span>
                <span className="font-semibold">{selectedUser.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666662]">Telepon</span>
                <span>{selectedUser.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666662]">Bergabung</span>
                <span>{selectedUser.joinedAt}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#666662]">Total Reservasi</span>
                <span className="font-bold">
                  {reservations.filter((r) => r.userId === selectedUser.id).length} transaksi
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedUser(null)}
              className="w-full py-3 rounded-xl bg-[#161616] text-white text-sm font-semibold"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
