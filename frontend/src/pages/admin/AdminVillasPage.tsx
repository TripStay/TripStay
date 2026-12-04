import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { useApp } from '../../context/AppContext';
import { Villa } from '../../types';
import { formatIDR } from '../../utils/format';

export const AdminVillasPage: React.FC = () => {
  const { villas, addVilla, updateVilla, deleteVilla } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Villa | null>(null);

  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [region, setRegion] = useState('Jawa Barat');
  const [price, setPrice] = useState('1500000');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('/images/villa-sunset.jpg');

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !location.trim()) return;
    const numericPrice = Math.max(100000, Number(price) || 1000000);
    if (editing) {
      updateVilla({
        ...editing,
        name: name.trim(),
        location: location.trim(),
        region,
        pricePerNight: numericPrice,
        description: description.trim() || editing.description,
        image,
      });
    } else {
      addVilla({
        name: name.trim(),
        location: location.trim(),
        region,
        pricePerNight: numericPrice,
        image,
        gallery: [image, '/images/villa-forest.jpg', '/images/villa-ubud.jpg'],
        description:
          description.trim() || 'Villa pilihan dengan kenyamanan lengkap dan pemandangan indah.',
        facilities: ['Wi-Fi', '2 Kamar', 'AC', 'Parkir'],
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
      subtitle="Tambah, perbarui, atau hapus listing villa Trip&Stay."
      action={
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#EA5B3C] hover:bg-[#D64A2B] text-white text-xs font-bold uppercase tracking-wider transition-colors"
        >
          <Plus className="w-4 h-4" />
          Tambah Villa
        </button>
      }
    >
      <div className="space-y-4">
        {villas.map((v) => (
          <div
            key={v.id}
            className="bg-white border border-[#E5E4DE] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
          >
            <div className="flex items-center gap-4">
              <img
                src={v.image}
                alt={v.name}
                className="w-24 h-20 rounded-xl object-cover shrink-0"
              />
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-[#161616]">{v.name}</h2>
                <p className="text-xs text-[#666662]">{v.location}</p>
                <div className="flex items-center gap-3 pt-0.5">
                  <span className="text-sm font-bold text-[#EA5B3C]">
                    {formatIDR(v.pricePerNight)}/malam
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FEF8E2] text-[11px] font-bold">
                    ★ {v.rating}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEdit(v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5E4DE] hover:border-[#161616] text-xs font-semibold text-[#161616]"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => deleteVilla(v.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5E4DE] hover:border-[#EA5B3C] text-xs font-semibold text-[#EA5B3C]"
              >
                <Trash2 className="w-3.5 h-3.5" />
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
                {editing ? 'Edit Villa' : 'Tambah Villa Baru'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Nama Villa</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Villa Harmoni Alam"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Lokasi</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Ubud, Bali"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Wilayah</label>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] text-sm bg-white"
                >
                  <option value="Jawa Barat">Jawa Barat</option>
                  <option value="Bali">Bali</option>
                  <option value="Jakarta">Jakarta</option>
                  <option value="Yogyakarta">Yogyakarta</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Harga per Malam (Rp)</label>
              <input
                type="number"
                required
                min={100000}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Foto Sampul</label>
              <select
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] text-sm bg-white"
              >
                <option value="/images/villa-sunset.jpg">Villa Sunset View</option>
                <option value="/images/villa-forest.jpg">Villa Green Forest</option>
                <option value="/images/villa-ocean.jpg">Villa Ocean Breeze</option>
                <option value="/images/villa-ubud.jpg">Villa Senja Ubud</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Deskripsi</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Deskripsi singkat villa..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#161616] text-white text-sm font-semibold"
            >
              {editing ? 'Simpan Perubahan' : 'Simpan Villa'}
            </button>
          </form>
        </div>
      )}
    </AdminLayout>
  );
};
