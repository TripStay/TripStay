import React, { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Star, ImagePlus, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ItemType } from '../types';

export const WriteReviewPage: React.FC = () => {
  const { type, id } = useParams<{ type: ItemType; id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { villas, wisataList, addReview, showToast } = useApp();

  const itemType: ItemType = type === 'wisata' ? 'wisata' : 'villa';
  const item =
    itemType === 'villa'
      ? villas.find((v) => v.id === id) || villas[0]
      : wisataList.find((w) => w.id === id) || wisataList[0];

  const reservationId = searchParams.get('resId') || undefined;

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [attachedSamplePhoto, setAttachedSamplePhoto] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      showToast('Ceritakan pengalamanmu terlebih dahulu.', 'error');
      return;
    }
    addReview(
      itemType,
      item.id,
      rating,
      comment,
      reservationId,
      attachedSamplePhoto ? item.image : undefined
    );
    navigate(`/${itemType}/${item.id}`);
  };

  return (
    <div className="bg-[#FAF9F6] min-h-screen pb-24 md:pb-16 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 space-y-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#161616] hover:text-[#EA5B3C]"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali
        </button>

        <h1 className="font-display text-3xl font-bold text-[#161616]">Tulis Ulasan</h1>

        <div className="bg-white border border-[#E5E4DE] rounded-2xl p-4 flex items-center gap-4">
          <img
            src={item.image}
            alt={item.name}
            className="w-20 h-20 rounded-xl object-cover shrink-0"
          />
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[#161616]">{item.name}</h2>
            <p className="text-xs text-[#666662] inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#EA5B3C]" />
              {item.location}
            </p>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FEF8E2] text-xs font-bold">
              ★ {item.rating}
            </span>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E5E4DE] rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div className="text-center space-y-2">
            <p className="font-display text-xl font-bold text-[#161616]">
              Bagaimana pengalaman menginapmu?
            </p>
            <div className="flex items-center justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= (hoverRating || rating);
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 transition-transform hover:scale-110"
                    aria-label={`Beri ${star} bintang`}
                  >
                    <Star
                      className={`w-9 h-9 transition-colors ${
                        active ? 'fill-[#F6D567] text-[#F6D567]' : 'text-[#E5E4DE]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#8C8C87]">Ketuk bintang untuk memberi rating ({rating}/5)</p>
          </div>

          <div>
            <label className="block text-sm font-bold text-[#161616] mb-2">
              Ceritakan pengalamanmu
            </label>
            <textarea
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Apa yang paling kamu sukai? Kebersihan, lokasi, suasana, atau pelayanannya?"
              className="w-full px-4 py-3 rounded-xl border border-[#E5E4DE] bg-[#FAF9F6] text-sm text-[#161616] placeholder:text-[#8C8C87] focus:outline-none focus:border-[#161616] focus:bg-white"
            />
          </div>

          <div>
            <p className="text-sm font-bold text-[#161616] mb-2">
              Tambahkan foto <span className="text-xs font-normal text-[#8C8C87]">(opsional)</span>
            </p>
            <button
              type="button"
              onClick={() => setAttachedSamplePhoto((v) => !v)}
              className={`w-28 h-24 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-1.5 text-xs font-semibold transition-colors ${
                attachedSamplePhoto
                  ? 'border-[#EA5B3C] bg-[#FDF0EC] text-[#EA5B3C]'
                  : 'border-[#E5E4DE] bg-[#FAF9F6] text-[#666662] hover:border-[#161616]'
              }`}
            >
              <ImagePlus className="w-5 h-5" />
              <span>{attachedSamplePhoto ? '1 Foto Siap' : '+ Foto'}</span>
            </button>
          </div>

          <button
            type="submit"
            className="w-full py-4 rounded-xl bg-[#161616] hover:bg-[#2c2c2c] text-white font-semibold text-sm transition-colors"
          >
            Kirim Ulasan
          </button>
        </form>
      </div>
    </div>
  );
};
