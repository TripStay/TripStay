import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Star } from 'lucide-react';
import { ItemType } from '../types';
import { useApp } from '../context/AppContext';
import { formatIDR } from '../utils/format';

interface StayCardProps {
  id: string;
  type: ItemType;
  name: string;
  location: string;
  price: number;
  priceUnit: string;
  rating: number;
  image: string;
  variant?: 'editorial-portrait' | 'standard';
  offsetClass?: string;
}

export const StayCard: React.FC<StayCardProps> = ({
  id,
  type,
  name,
  location,
  price,
  priceUnit,
  rating,
  image,
  variant = 'standard',
  offsetClass = '',
}) => {
  const { isFavorite, toggleFavorite } = useApp();
  const favorited = isFavorite(type, id);
  const detailPath = type === 'villa' ? `/villa/${id}` : `/wisata/${id}`;

  const handleHeartClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(type, id, name);
  };

  if (variant === 'editorial-portrait') {
    return (
      <Link
        to={detailPath}
        className={`group relative block rounded-2xl overflow-hidden bg-[#161616] aspect-[3/4] shadow-editorial hover:shadow-editorial-hover transition-all duration-300 hover:-translate-y-1.5 ${offsetClass}`}
      >
        <img
          src={image}
          alt={name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#161616]/90 via-[#161616]/25 to-transparent" />

        <button
          onClick={handleHeartClick}
          aria-label={favorited ? `Hapus ${name} dari favorit` : `Simpan ${name} ke favorit`}
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/95 backdrop-blur-sm flex items-center justify-center shadow-sm hover:scale-110 active:scale-95 transition-transform"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              favorited ? 'fill-[#EA5B3C] text-[#EA5B3C]' : 'text-[#161616]'
            }`}
          />
        </button>

        <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-[#161616] text-xs font-semibold">
          <Star className="w-3.5 h-3.5 fill-[#F6D567] text-[#F6D567]" />
          <span>{rating.toFixed(1)}</span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
          <p className="text-[11px] uppercase tracking-wider text-white/75 font-medium mb-1">
            {location}
          </p>
          <h3 className="font-display text-xl font-bold leading-snug">{name}</h3>
          <p className="text-xs text-white/85 mt-1.5 font-medium">
            Mulai {formatIDR(price)}
            <span className="text-white/65">{priceUnit}</span>
          </p>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={detailPath}
      className="group flex flex-col rounded-2xl bg-white border border-[#E5E4DE] overflow-hidden shadow-sm hover:shadow-editorial-hover hover:-translate-y-1 transition-all duration-300"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[#F4F2EC]">
        <img
          src={image}
          alt={name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <button
          onClick={handleHeartClick}
          aria-label={favorited ? `Hapus ${name} dari favorit` : `Simpan ${name} ke favorit`}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 backdrop-blur-sm flex items-center justify-center shadow-sm hover:scale-110 active:scale-95 transition-transform"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              favorited ? 'fill-[#EA5B3C] text-[#EA5B3C]' : 'text-[#161616]'
            }`}
          />
        </button>
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#161616]/85 backdrop-blur-sm text-white text-[10px] font-semibold uppercase tracking-wider">
          {type === 'villa' ? 'Villa' : 'Wisata'}
        </span>
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="inline-flex items-center gap-1 text-xs text-[#666662]">
              <MapPin className="w-3.5 h-3.5 text-[#EA5B3C]" />
              {location}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF8E2] text-[#161616] text-xs font-semibold">
              <Star className="w-3 h-3 fill-[#F6D567] text-[#F6D567]" />
              {rating.toFixed(1)}
            </span>
          </div>
          <h3 className="font-display text-lg font-bold text-[#161616] group-hover:text-[#EA5B3C] transition-colors">
            {name}
          </h3>
        </div>

        <div className="pt-2 border-t border-[#E5E4DE]/70 flex items-baseline justify-between">
          <p className="text-base font-bold text-[#161616]">
            {formatIDR(price)}
            <span className="text-xs font-normal text-[#666662]">{priceUnit}</span>
          </p>
          <span className="text-xs font-semibold text-[#EA5B3C] group-hover:translate-x-0.5 transition-transform">
            Lihat detail &rarr;
          </span>
        </div>
      </div>
    </Link>
  );
};
