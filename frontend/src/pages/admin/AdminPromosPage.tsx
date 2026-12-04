import React, { useState } from 'react';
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
  const [validUntil, setValidUntil] = useState('31 Des 2026');

  const openAdd = () => {
    setEditing(null);
    setCode('');
    setTitle('');
    setDiscountType('percent');
    setDiscountValue('20');
    setValidUntil('31 Des 2026');
    setModalOpen(true);
  };

  const openEdit = (p: Promo) => {
    setEditing(p);
    setCode(p.code);
    setTitle(p.title);
    setDiscountType(p.discountType);
    setDiscountValue(String(p.discountValue));
    setValidUntil(p.validUntil);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !title.trim()) return;
    const valNum = Math.max(1, Number(discountValue) || 10);
    const subtitle =
      discountType === 'percent'
        ? `Diskon ${valNum}%`
        : `Potongan Rp${valNum.toLocaleString('id-ID')}`;

    if (editing) {
      updatePromo({
        ...editing,
        code: code.trim().toUpperCase(),
        title: title.trim(),
        subtitle,
        discountType,
        discountValue: valNum,
        validUntil,
      });
    } else {
      addPromo({
        code: code.trim().toUpperCase(),
        title: title.trim(),
        subtitle,
        discountType,
        discountValue: valNum,
        maxDiscount: discountType === 'percent' ? 250000 : undefined,
        minTransaction: 250000,
        validUntil,
        status: 'Aktif',
        badgeLabel: 'PROMO SPESIAL',
        terms: [
          'Berlaku untuk seluruh villa dan wisata Trip&Stay',
          `Berlaku hingga ${validUntil}`,
        ],
      });
    }
    setModalOpen(false);
  };

  return (
    <AdminLayout
      title="Kelola Promo"
      subtitle="Buat, edit, nonaktifkan, atau hapus kode promo dan voucher."
      action={
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#EA5B3C] hover:bg-[#D64A2B] text-white text-xs font-bold uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" />
          Buat Promo
        </button>
      }
    >
      <div className="space-y-4">
        {promos.map((p) => (
          <div
            key={p.id}
            className="bg-white border border-[#E5E4DE] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-xl font-bold text-[#EA5B3C]">{p.code}</h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    p.status === 'Aktif'
                      ? 'bg-[#FEF8E2] text-[#161616]'
                      : 'bg-[#F4F2EC] text-[#8C8C87]'
                  }`}
                >
                  {p.status}
                </span>
              </div>
              <p className="text-sm font-semibold text-[#161616]">{p.subtitle}</p>
              <p className="text-xs text-[#666662]">Berlaku s.d. {p.validUntil}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
              <button
                type="button"
                onClick={() => openEdit(p)}
                className="text-[#161616] hover:text-[#EA5B3C]"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => togglePromoStatus(p.id)}
                className="text-[#666662] hover:text-[#161616]"
              >
                {p.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
              </button>
              <button
                type="button"
                onClick={() => deletePromo(p.id)}
                className="text-[#EA5B3C] hover:underline"
              >
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#161616]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl border border-[#E5E4DE] max-w-md w-full p-6 space-y-4 shadow-editorial-hover"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">
                {editing ? 'Edit Promo' : 'Buat Promo Baru'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Kode Promo</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="LIBURSERU20"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] text-sm uppercase font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Judul Promo</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Diskon liburan panjang"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Tipe</label>
                <select
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value as 'percent' | 'fixed')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] text-sm bg-white"
                >
                  <option value="percent">Persentase (%)</option>
                  <option value="fixed">Nominal (Rp)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Nilai Diskon</label>
                <input
                  type="number"
                  required
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Berlaku Hingga</label>
              <input
                type="text"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#161616] text-white text-sm font-semibold"
            >
              Simpan Promo
            </button>
          </form>
        </div>
      )}
    </AdminLayout>
  );
};
