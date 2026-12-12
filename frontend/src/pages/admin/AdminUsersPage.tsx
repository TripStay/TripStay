import React, { useEffect, useState } from 'react';
import { X, CheckCircle2, XCircle } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { useApp } from '../../context/AppContext';
import { AppUser } from '../../types';

export const AdminUsersPage: React.FC = () => {
  const { users, partners, reservations, toggleUserStatus, verifyPartner } = useApp();
  const [activeTab, setActiveTab] = useState<'users' | 'partners'>('users');
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);

  useEffect(() => {
    if (!selectedUser) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedUser(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedUser]);

  return (
    <AdminLayout
      title="Pengguna &amp; Verifikasi Mitra"
      subtitle="Kelola status akun tamu serta verifikasi mitra properti villa dan wisata."
    >
      {/* Accessible Tabs */}
      <div className="flex gap-2" role="tablist" aria-label="Kelola Pengguna dan Mitra">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'users'}
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'users'
              ? 'bg-[#171717] text-white'
              : 'bg-white border border-[#DDDDDD] text-[#525252] hover:text-[#171717]'
          }`}
        >
          Daftar Pengguna ({users.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'partners'}
          onClick={() => setActiveTab('partners')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'partners'
              ? 'bg-[#171717] text-white'
              : 'bg-white border border-[#DDDDDD] text-[#525252] hover:text-[#171717]'
          }`}
        >
          Verifikasi Mitra ({partners.length})
        </button>
      </div>

      {activeTab === 'users' ? (
        <div className="space-y-3">
          {users.length === 0 ? (
            <div className="bg-white border border-[#DDDDDD] rounded-2xl p-8 text-center">
              <p className="text-sm text-[#525252]">Belum ada akun pengguna terdaftar.</p>
            </div>
          ) : (
            users.map((u) => (
              <div
                key={u.id}
                className="bg-white border border-[#DDDDDD] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-[#171717]">{u.name}</h2>
                    <span className="px-2.5 py-0.5 rounded-md bg-[#F5F2EC] text-[#525252] text-[11px] font-bold">
                      {u.roleName || (u.role === 'admin' ? 'Admin' : 'Customer')}
                    </span>
                    <span
                      className={`px-3 py-0.5 rounded-full text-[11px] font-bold ${
                        u.status === 'Aktif'
                          ? 'bg-[#F5D45F] text-[#171717]'
                          : 'bg-[#FDF0EC] text-[#9E2A2B]'
                      }`}
                    >
                      {u.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#525252]">{u.email}</p>
                </div>

                <div className="flex items-center gap-3 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setSelectedUser(u)}
                    className="px-3.5 py-2 rounded-xl border border-[#DDDDDD] hover:border-[#171717] text-[#171717]"
                  >
                    Detail
                  </button>
                  {u.role !== 'admin' && (
                    <button
                      type="button"
                      onClick={() => toggleUserStatus(u.id)}
                      className="px-3.5 py-2 rounded-xl bg-[#F5F2EC] hover:bg-[#171717] hover:text-white text-[#171717] transition-colors"
                    >
                      {u.status === 'Aktif' ? 'Blokir' : 'Aktifkan'}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {partners.length === 0 ? (
            <div className="bg-white border border-[#DDDDDD] rounded-2xl p-8 text-center">
              <p className="text-sm text-[#525252]">Belum ada mitra properti terdaftar.</p>
            </div>
          ) : (
            partners.map((p) => (
              <div
                key={p.id}
                className="bg-white border border-[#DDDDDD] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <h2 className="font-display text-lg font-bold text-[#171717]">
                      {p.companyName}
                    </h2>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                        p.verifyStatus === 'verified'
                          ? 'bg-[#F5D45F] text-[#171717]'
                          : p.verifyStatus === 'rejected'
                          ? 'bg-[#FDF0EC] text-[#9E2A2B]'
                          : 'bg-[#A8D9FB] text-[#171717]'
                      }`}
                    >
                      {p.verifyStatus}
                    </span>
                  </div>
                  <p className="text-xs text-[#525252]">
                    {p.email} &bull; {p.phone}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => verifyPartner(p.id, 'verified')}
                    disabled={p.verifyStatus === 'verified'}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#171717] text-white disabled:opacity-40 hover:bg-[#2c2c2c]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Verifikasi
                  </button>
                  <button
                    type="button"
                    onClick={() => verifyPartner(p.id, 'rejected')}
                    disabled={p.verifyStatus === 'rejected'}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DDDDDD] text-[#9E2A2B] disabled:opacity-40 hover:border-[#9E2A2B]"
                  >
                    <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    Tolak
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {selectedUser && (
        <div
          className="fixed inset-0 z-50 bg-[#171717]/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Detail Pengguna"
        >
          <div className="bg-white rounded-3xl border border-[#DDDDDD] max-w-md w-full p-6 space-y-4 shadow-editorial-hover">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#171717]">Detail Pengguna</h3>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Tutup detail pengguna"
                className="p-1.5 rounded-lg hover:bg-[#F5F2EC]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="p-4 rounded-2xl bg-[#F5F2EC] border border-[#DDDDDD] space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#525252]">Nama</span>
                <span className="font-bold text-[#171717]">{selectedUser.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#525252]">Email</span>
                <span className="font-semibold text-[#171717]">{selectedUser.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#525252]">Role</span>
                <span className="font-semibold text-[#171717]">{selectedUser.roleName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#525252]">Telepon</span>
                <span>{selectedUser.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#525252]">Bergabung</span>
                <span>{selectedUser.joinedAt}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#525252]">Total Reservasi</span>
                <span className="font-bold">
                  {reservations.filter((r) => r.userId === selectedUser.id).length} transaksi
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedUser(null)}
              className="w-full py-3 rounded-xl bg-[#171717] text-white text-sm font-semibold"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
