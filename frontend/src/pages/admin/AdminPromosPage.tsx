import React, { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { useApp } from '../../context/AppContext';
import { Promo } from '../../types';

export const AdminPromosPage: React.FC = () => {
  const { promos, addPromo, updatePromo, togglePromoStatus, deletePromo } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Promo | null>(null);

  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>('percent');
  const [discountValue, setDiscountValue] = useState('20');
  const [validUntilDate, setValidUntilDate] = useState('2026-12-31');

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  const openAdd = () => {
    setEditing(null);
    setCode('');
    setTitle('');
    setDiscountType('percent');
    setDiscountValue('20');
    setValidUntilDate('2026-12-31');
    setModalOpen(true);
  };

  const openEdit = (p: Promo) => {
    setEditing(p);
    setCode(p.code);
    setTitle(p.title);
    setDiscountType(p.discountType);
    setDiscountValue(String(p.discountValue));
    setValidUntilDate(p.validUntilRaw || '2026-12-31');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !title.trim()) return;
    const valNum = Math.max(1, Number(discountValue) || 10);
    const subtitle =
      discountType === 'percent'
        ? `Potongan ${valNum}% untuk reservasi pilihan.`
        : `Potongan Rp${valNum.toLocaleString('id-ID')} untuk reservasi pilihan.`;

    if (editing) {
      await updatePromo({
        ...editing,
        code: code.trim().toUpperCase(),
        title: title.trim(),
        subtitle,
        discountType,
        discountValue: valNum,
        validUntilRaw: validUntilDate,
        validUntil: validUntilDate,
      });
    } else {
      await addPromo({
        code: code.trim().toUpperCase(),
        title: title.trim(),
        subtitle,
        discountType,
        discountValue: valNum,
        maxDiscount: discountType === 'percent' ? 250000 : undefined,
        minTransaction: 250000,
        validUntilRaw: validUntilDate,
        validUntil: validUntilDate,
        status: 'Aktif',
        badgeLabel: 'PROMO SPESIAL',
        terms: [
          'Berlaku untuk seluruh villa dan wisata TripStay',
          `Berlaku hingga ${validUntilDate}`,
        ],
      });
    }
    setModalOpen(false);
  };

  return (
    <AdminLayout
      title="Kelola Promo &amp; Voucher"
      subtitle="Buat, edit, nonaktifkan, atau hapus kode voucher yang terhubung ke checkout."
      action={
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D9381E] hover:bg-[#B82D16] text-white text-xs font-bold uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Buat Promo
        </button>
      }
    >
      {promos.length === 0 ? (
        <div className="bg-white border border-[#DDDDDD] rounded-2xl p-10 text-center space-y-3">
          <p className="font-display text-lg font-bold text-[#171717]">Belum ada voucher</p>
          <button
            type="button"
            onClick={openAdd}
            className="px-4 py-2.5 rounded-xl bg-[#D9381E] text-white text-xs font-semibold"
          >
            Buat Promo Pertama
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {promos.map((p) => (
            <div
              key={p.id}
              className="bg-white border border-[#DDDDDD] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h2 className="font-mono text-xl font-bold text-[#D9381E]">{p.code}</h2>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                      p.status === 'Aktif'
                        ? 'bg-[#F5D45F] text-[#171717]'
                        : 'bg-[#F5F2EC] text-[#525252]'
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
                <p className="text-sm font-semibold text-[#171717]">{p.title}</p>
                <p className="text-xs text-[#525252]">
                  {p.subtitle} &bull; Berlaku s.d. {p.validUntil}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="text-[#171717] hover:text-[#D9381E]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => togglePromoStatus(p.id)}
                  className="text-[#525252] hover:text-[#171717]"
                >
                  {p.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
                <button
                  type="button"
                  onClick={() => deletePromo(p.id)}
                  className="text-[#D9381E] hover:underline"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#171717]/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editing ? 'Edit Promo' : 'Buat Promo Baru'}
        >
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl border border-[#DDDDDD] max-w-md w-full p-6 space-y-4 shadow-editorial-hover"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#171717]">
                {editing ? 'Edit Promo' : 'Buat Promo Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal promo"
                className="p-1.5 rounded-lg hover:bg-[#F5F2EC]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div>
              <label htmlFor="promo-code" className="block text-xs font-semibold mb-1 text-[#171717]">
                Kode Promo
              </label>
              <input
                id="promo-code"
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="LIBURSERU20"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm uppercase font-bold"
              />
            </div>

            <div>
              <label htmlFor="promo-title" className="block text-xs font-semibold mb-1 text-[#171717]">
                Judul Promo
              </label>
              <input
                id="promo-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Diskon liburan panjang"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="promo-type" className="block text-xs font-semibold mb-1 text-[#171717]">
                  Tipe
                </label>
                <select
                  id="promo-type"
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value as 'percent' | 'fixed')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm bg-white"
                >
                  <option value="percent">Persentase (%)</option>
                  <option value="fixed">Nominal (Rp)</option>
                </select>
              </div>
              <div>
                <label htmlFor="promo-val" className="block text-xs font-semibold mb-1 text-[#171717]">
                  Nilai Diskon
                </label>
                <input
                  id="promo-val"
                  type="number"
                  required
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="promo-until" className="block text-xs font-semibold mb-1 text-[#171717]">
                Berlaku Hingga
              </label>
              <input
                id="promo-until"
                type="date"
                required
                value={validUntilDate}
                onChange={(e) => setValidUntilDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#171717] hover:bg-[#2c2c2c] text-white text-sm font-semibold"
            >
              Simpan Promo
            </button>
          </form>
        </div>
      )}
    </AdminLayout>
  );
};
