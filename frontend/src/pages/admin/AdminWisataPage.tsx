import React, { useEffect, useState } from 'react';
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
  const [openHours, setOpenHours] = useState('07.00 - 18.00 WIB');
  const [image, setImage] = useState('/images/wisata-dreamland.jpg');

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
    setRegion('Bali');
    setTicketPrice('30000');
    setOpenHours('07.00 - 18.00 WIB');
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !location.trim()) return;
    const priceNum = Math.max(5000, Number(ticketPrice) || 25000);
    if (editing) {
      await updateWisata({
        ...editing,
        name: name.trim(),
        location: location.trim(),
        region,
        ticketPrice: priceNum,
        openHours,
        image,
      });
    } else {
      await addWisata({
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
      title="Kelola Destinasi Wisata"
      subtitle="Kelola daftar destinasi wisata, jam buka, dan harga tiket masuk."
      action={
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D9381E] hover:bg-[#B82D16] text-white text-xs font-bold uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Tambah Destinasi
        </button>
      }
    >
      {wisataList.length === 0 ? (
        <div className="bg-white border border-[#DDDDDD] rounded-2xl p-10 text-center space-y-3">
          <p className="font-display text-lg font-bold text-[#171717]">Belum ada destinasi wisata</p>
          <p className="text-xs text-[#525252]">Tambahkan destinasi wisata agar traveler dapat memesan tiket.</p>
          <button
            type="button"
            onClick={openAdd}
            className="px-4 py-2.5 rounded-xl bg-[#D9381E] text-white text-xs font-semibold"
          >
            Tambah Destinasi Pertama
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {wisataList.map((w) => (
            <div
              key={w.id}
              className="bg-white border border-[#DDDDDD] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <img
                  src={w.image}
                  alt={w.name}
                  width={96}
                  height={80}
                  className="w-24 h-20 rounded-xl object-cover shrink-0"
                />
                <div className="space-y-1">
                  <h2 className="font-display text-lg font-bold text-[#171717]">{w.name}</h2>
                  <p className="text-xs text-[#525252]">
                    {w.location} &bull; {w.openHours}
                  </p>
                  <p className="text-sm font-bold text-[#D9381E]">
                    {formatIDR(w.ticketPrice)}/orang
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(w)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DDDDDD] hover:border-[#171717] text-xs font-semibold text-[#171717]"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteWisata(w.id)}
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
          aria-label={editing ? 'Edit Destinasi' : 'Tambah Destinasi Wisata'}
        >
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl border border-[#DDDDDD] max-w-md w-full p-6 space-y-4 shadow-editorial-hover"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#171717]">
                {editing ? 'Edit Destinasi' : 'Tambah Destinasi Wisata'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal destinasi"
                className="p-1.5 rounded-lg hover:bg-[#F5F2EC]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div>
              <label htmlFor="wis-name" className="block text-xs font-semibold mb-1 text-[#171717]">
                Nama Destinasi
              </label>
              <input
                id="wis-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="wis-loc" className="block text-xs font-semibold mb-1 text-[#171717]">
                  Lokasi
                </label>
                <input
                  id="wis-loc"
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm"
                />
              </div>
              <div>
                <label htmlFor="wis-reg" className="block text-xs font-semibold mb-1 text-[#171717]">
                  Wilayah
                </label>
                <select
                  id="wis-reg"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm bg-white"
                >
                  <option value="Bali">Bali</option>
                  <option value="Jawa Barat">Jawa Barat</option>
                  <option value="DKI Jakarta">DKI Jakarta</option>
                  <option value="Yogyakarta">Yogyakarta</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="wis-price" className="block text-xs font-semibold mb-1 text-[#171717]">
                  Tiket Masuk (Rp)
                </label>
                <input
                  id="wis-price"
                  type="number"
                  required
                  value={ticketPrice}
                  onChange={(e) => setTicketPrice(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm"
                />
              </div>
              <div>
                <label htmlFor="wis-hours" className="block text-xs font-semibold mb-1 text-[#171717]">
                  Jam Buka
                </label>
                <input
                  id="wis-hours"
                  type="text"
                  value={openHours}
                  onChange={(e) => setOpenHours(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="wis-img" className="block text-xs font-semibold mb-1 text-[#171717]">
                Foto Destinasi
              </label>
              <select
                id="wis-img"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDDDDD] text-sm bg-white"
              >
                <option value="/images/wisata-dreamland.jpg">Pantai Dreamland</option>
                <option value="/images/wisata-kawah.jpg">Kawah Putih</option>
                <option value="/images/wisata-taman.jpg">Taman Budaya</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#171717] hover:bg-[#2c2c2c] text-white text-sm font-semibold"
            >
              Simpan Destinasi
            </button>
          </form>
        </div>
      )}
    </AdminLayout>
  );
};
