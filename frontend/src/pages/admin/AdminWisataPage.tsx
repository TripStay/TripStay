import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { useApp } from '../../context/AppContext';
import { Wisata } from '../../types';
import { formatIDR } from '../../utils/format';

export const AdminWisataPage: React.FC = () => {
  const { wisataList, addWisata, updateWisata, deleteWisata } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Wisata | null>(null);

  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [region, setRegion] = useState('Bali');
  const [ticketPrice, setTicketPrice] = useState('30000');
  const [openHours, setOpenHours] = useState('07.00–18.00 WIB');
  const [image, setImage] = useState('/images/wisata-dreamland.jpg');

  const openAdd = () => {
    setEditing(null);
    setName('');
    setLocation('');
    setRegion('Bali');
    setTicketPrice('30000');
    setOpenHours('07.00–18.00 WIB');
    setImage('/images/wisata-dreamland.jpg');
    setModalOpen(true);
  };

  const openEdit = (w: Wisata) => {
    setEditing(w);
    setName(w.name);
    setLocation(w.location);
    setRegion(w.region);
    setTicketPrice(String(w.ticketPrice));
    setOpenHours(w.openHours);
    setImage(w.image);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !location.trim()) return;
    const priceNum = Math.max(5000, Number(ticketPrice) || 25000);
    if (editing) {
      updateWisata({
        ...editing,
        name: name.trim(),
        location: location.trim(),
        region,
        ticketPrice: priceNum,
        openHours,
        image,
      });
    } else {
      addWisata({
        name: name.trim(),
        location: location.trim(),
        region,
        ticketPrice: priceNum,
        openHours,
        image,
        description: 'Destinasi wisata unggulan dengan fasilitas pengunjung lengkap.',
        facilities: ['Parkir', 'Toilet', 'Area Makan'],
        featured: true,
      });
    }
    setModalOpen(false);
  };

  return (
    <AdminLayout
      title="Kelola Wisata"
      subtitle="Kelola daftar destinasi wisata, jam buka, dan harga tiket masuk."
      action={
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#EA5B3C] hover:bg-[#D64A2B] text-white text-xs font-bold uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" />
          Tambah Destinasi
        </button>
      }
    >
      <div className="space-y-4">
        {wisataList.map((w) => (
          <div
            key={w.id}
            className="bg-white border border-[#E5E4DE] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
          >
            <div className="flex items-center gap-4">
              <img
                src={w.image}
                alt={w.name}
                className="w-24 h-20 rounded-xl object-cover shrink-0"
              />
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-[#161616]">{w.name}</h2>
                <p className="text-xs text-[#666662]">
                  {w.location} &bull; {w.openHours}
                </p>
                <p className="text-sm font-bold text-[#EA5B3C]">
                  {formatIDR(w.ticketPrice)}/orang
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEdit(w)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5E4DE] hover:border-[#161616] text-xs font-semibold"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => deleteWisata(w.id)}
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
                {editing ? 'Edit Destinasi' : 'Tambah Destinasi Wisata'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Nama Destinasi</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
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
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Tiket Masuk (Rp)</label>
                <input
                  type="number"
                  required
                  value={ticketPrice}
                  onChange={(e) => setTicketPrice(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Jam Buka</label>
              <input
                type="text"
                value={openHours}
                onChange={(e) => setOpenHours(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Foto Destinasi</label>
              <select
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] text-sm bg-white"
              >
                <option value="/images/wisata-dreamland.jpg">Pantai Dreamland</option>
                <option value="/images/wisata-kawah.jpg">Kawah Putih</option>
                <option value="/images/wisata-taman.jpg">Taman Budaya</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#161616] text-white text-sm font-semibold"
            >
              Simpan Destinasi
            </button>
          </form>
        </div>
      )}
    </AdminLayout>
  );
};
