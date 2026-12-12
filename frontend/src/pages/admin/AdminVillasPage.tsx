import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Check } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { useApp } from '../../context/AppContext';
import { Villa } from '../../types';
import { formatIDR } from '../../utils/format';

export const AdminVillasPage: React.FC = () => {
  const { villas, addVilla, updateVilla, deleteVilla, verifyVilla } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Villa | null>(null);

  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [region, setRegion] = useState('Jawa Barat');
  const [price, setPrice] = useState('1500000');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('/images/villa-sunset.jpg');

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
    setName('');
    setLocation('');
    setRegion('Jawa Barat');
    setPrice('1500000');
    setDescription('');
    setImage('/images/villa-sunset.jpg');
    setModalOpen(true);
  };

  const openEdit = (v: Villa) => {
    setEditing(v);
    setName(v.name);
    setLocation(v.location);
    setRegion(v.region);
    setPrice(String(v.pricePerNight));
    setDescription(v.description);
    setImage(v.image);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !location.trim()) return;
    const numericPrice = Math.max(100000, Number(price) || 1000000);
    if (editing) {
      await updateVilla({
        ...editing,
        name: name.trim(),
        location: location.trim(),
        region,
        pricePerNight: numericPrice,
        description: description.trim() || editing.description,
        image,
      });
    } else {
      await addVilla({
        name: name.trim(),
        location: location.trim(),
        region,
        pricePerNight: numericPrice,
        image,
        gallery: [image],
        description:
          description.trim() || 'Villa pilihan dengan kenyamanan lengkap dan pemandangan indah.',
        facilities: ['Wi-Fi', 'AC', 'Parkir Luas'],
        maxGuests: 4,
        bedrooms: 2,
        featured: true,
      });
    }
    setModalOpen(false);
  };

  return (
    <AdminLayout
      title="Kelola Data Villa"
      subtitle="Tambah, perbarui, verifikasi, atau hapus properti villa TripStay."
      action={
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D9381E] hover:bg-[#B82D16] text-white text-xs font-bold uppercase tracking-wider transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Tambah Villa
        </button>
      }
    >
      {villas.length === 0 ? (
        <div className="bg-white border border-[#DDDDDD] rounded-2xl p-10 text-center space-y-3">
          <p className="font-display text-lg font-bold text-[#171717]">Belum ada properti villa</p>
          <p className="text-xs text-[#525252]">Tambahkan unit villa pertama untuk mulai menerima reservasi.</p>
          <button
            type="button"
            onClick={openAdd}
            className="px-4 py-2.5 rounded-xl bg-[#D9381E] text-white text-xs font-semibold"
          >
            Tambah Villa Pertama
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {villas.map((v) => (
            <div
              key={v.id}
              className="bg-white border border-[#DDDDDD] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <img
                  src={v.image}
                  alt={v.name}
                  width={96}
                  height={80}
                  className="w-24 h-20 rounded-xl object-cover shrink-0"
                />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-[#171717]">{v.name}</h2>
                    {v.status && (
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-bold uppercase ${
                          v.status === 'active'
                            ? 'bg-[#F5D45F] text-[#171717]'
                            : 'bg-[#F5F2EC] text-[#525252]'
                        }`}
                      >
                        {v.status}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#525252]">{v.location}</p>
                  <div className="flex items-center gap-3 pt-0.5">
                    <span className="text-sm font-bold text-[#D9381E]">
                      {formatIDR(v.pricePerNight)}/malam
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FEF8E2] text-xs font-bold text-[#171717]">
                      ★ {v.rating > 0 ? v.rating.toFixed(1) : 'Baru'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {v.status !== 'active' && (
                  <button
                    type="button"
                    onClick={() => verifyVilla(v.id, 'active')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#171717] text-white text-xs font-semibold"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Aktifkan
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openEdit(v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DDDDDD] hover:border-[#171717] text-xs font-semibold text-[#171717]"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteVilla(v.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DDDDDD] hover:border-[#D9381E] text-xs font-semibold text-[#D9381E]"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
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
          aria-label={editing ? 'Edit Villa' : 'Tambah Villa Baru'}
        >
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl border border-[#DDDDDD] max-w-md w-full p-6 space-y-4 shadow-editorial-hover"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#171717]">
                {editing ? 'Edit Villa' : 'Tambah Villa Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal villa"
                className="p-1.5 rounded-lg hover:bg-[#F5F2EC]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div>
              <label htmlFor="villa-name" className="block text-xs font-semibold mb-1 text-[#171717]">
                Nama Villa
              </label>
              <input
                id="villa-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Villa Harmoni Alam"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="villa-loc" className="block text-xs font-semibold mb-1 text-[#171717]">
                  Lokasi
                </label>
                <input
                  id="villa-loc"
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Ubud, Bali"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm"
                />
              </div>
              <div>
                <label htmlFor="villa-reg" className="block text-xs font-semibold mb-1 text-[#171717]">
                  Wilayah
                </label>
                <select
                  id="villa-reg"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm bg-white"
                >
                  <option value="Jawa Barat">Jawa Barat</option>
                  <option value="Bali">Bali</option>
                  <option value="DKI Jakarta">DKI Jakarta</option>
                  <option value="Yogyakarta">Yogyakarta</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="villa-price" className="block text-xs font-semibold mb-1 text-[#171717]">
                Harga per Malam (Rp)
              </label>
              <input
                id="villa-price"
                type="number"
                required
                min={100000}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm"
              />
            </div>

            <div>
              <label htmlFor="villa-img" className="block text-xs font-semibold mb-1 text-[#171717]">
                Foto Sampul
              </label>
              <select
                id="villa-img"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm bg-white"
              >
                <option value="/images/villa-sunset.jpg">Villa Sunset View</option>
                <option value="/images/villa-forest.jpg">Villa Green Forest</option>
                <option value="/images/villa-ocean.jpg">Villa Ocean Breeze</option>
                <option value="/images/villa-ubud.jpg">Villa Senja Ubud</option>
              </select>
            </div>

            <div>
              <label htmlFor="villa-desc" className="block text-xs font-semibold mb-1 text-[#171717]">
                Deskripsi
              </label>
              <textarea
                id="villa-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Deskripsi singkat villa..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#171717] hover:bg-[#2c2c2c] text-white text-sm font-semibold"
            >
              {editing ? 'Simpan Perubahan' : 'Simpan Villa'}
            </button>
          </form>
        </div>
      )}
    </AdminLayout>
  );
};
