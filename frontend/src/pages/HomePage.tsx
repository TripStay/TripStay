import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  Users,
  Search,
  CheckCircle2,
  Zap,
  Headphones,
  ArrowRight,
  Clock,
  Star,
  Heart,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StayCard } from '../components/StayCard';
import { Reveal } from '../components/Reveal';
import { formatIDR } from '../utils/format';

export const HomePage: React.FC = () => {
  const { villas, wisataList, promos, claimVoucher, isFavorite, toggleFavorite } = useApp();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [checkIn, setCheckIn] = useState('2026-11-22');
  const [checkOut, setCheckOut] = useState('2026-11-23');
  const [guests, setGuests] = useState(2);

  const featuredVillas = villas.slice(0, 3);
  const featuredWisata = wisataList.slice(0, 3);
  const primaryPromo = promos.find((p) => p.code === 'STAYHEMAT30') || promos[0];
  const secondaryPromo = promos.find((p) => p.code === 'WEEKEND15') || promos[1];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    params.set('guests', String(guests));
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="relative bg-white pt-10 pb-16 sm:pt-16 sm:pb-24 border-b border-[#E5E4DE]">
        {/* Decorative floating editorial geometry */}
        <div
          className="hidden sm:block absolute -top-10 -right-14 w-56 h-56 rounded-full border-[28px] border-[#F6D567]/75 animate-float-a pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="hidden sm:block absolute bottom-12 -left-10 w-24 h-24 rounded-2xl bg-[#9ACBF4]/75 animate-float-b pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="hidden lg:block absolute top-28 right-1/4 w-4 h-4 rounded-full bg-[#EA5B3C]/80 animate-float-c pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 max-w-3xl">
              <p
                className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#EA5B3C] mb-3 hero-stagger"
                style={{ animationDelay: '40ms' }}
              >
                DEKAT TANPA PERGI JAUH &bull; VILLA &amp; WISATA
              </p>
              <h1
                className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#161616] leading-[1.08] hero-stagger"
                style={{ animationDelay: '120ms' }}
              >
                Temukan Penginapan,{' '}
                <span className="text-[#EA5B3C]">Ciptakan Ceritamu.</span>
              </h1>
              <p
                className="mt-4 text-base sm:text-lg text-[#666662] max-w-xl leading-relaxed hero-stagger"
                style={{ animationDelay: '200ms' }}
              >
                Pesan villa pilihan, kabin pegunungan, dan destinasi wisata favoritmu untuk jeda yang benar-benar kamu butuhkan.
              </p>
            </div>

            {/* Subtle floating hero preview images with varied durations */}
            <div className="hidden lg:flex lg:col-span-4 items-center justify-end gap-4 relative">
              <Link
                to="/villa/villa-sunset-view"
                className="w-36 h-48 rounded-2xl overflow-hidden border border-[#E5E4DE] shadow-editorial animate-float-a group"
              >
                <img
                  src="/images/villa-sunset.jpg"
                  alt="Villa Sunset View"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </Link>
              <Link
                to="/wisata/pantai-dreamland"
                className="w-36 h-48 rounded-2xl overflow-hidden border border-[#E5E4DE] shadow-editorial mt-10 animate-float-c group"
              >
                <img
                  src="/images/wisata-dreamland.jpg"
                  alt="Pantai Dreamland"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </Link>
            </div>
          </div>

          {/* Structured Horizontal Search Box */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-8 sm:mt-10 bg-white border border-[#E5E4DE] rounded-2xl p-4 sm:p-5 shadow-editorial hero-stagger"
            style={{ animationDelay: '280ms' }}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E5E4DE]/70">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#161616]">
                <span className="w-2 h-2 rounded-full bg-[#EA5B3C]" />
                <span>Cari penginapan atau destinasi wisata</span>
              </div>
              <span className="hidden sm:inline text-[10px] font-semibold uppercase tracking-widest text-[#8C8C87]">
                TANPA BIAYA TERSEMBUNYI
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-stretch">
              <label className="lg:col-span-4 flex flex-col justify-center px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] bg-[#FAF9F6] focus-within:border-[#161616] focus-within:bg-white transition-colors">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C8C87]">
                  TUJUAN ATAU NAMA VILLA
                </span>
                <div className="flex items-center gap-2 mt-1">
                  <MapPin className="w-4 h-4 text-[#EA5B3C] shrink-0" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Cari villa atau tempat wisata..."
                    className="w-full bg-transparent text-sm font-medium text-[#161616] placeholder:text-[#8C8C87] focus:outline-none"
                  />
                </div>
              </label>

              <label className="lg:col-span-3 flex flex-col justify-center px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] bg-[#FAF9F6] focus-within:border-[#161616] focus-within:bg-white transition-colors">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C8C87]">
                  CHECK-IN
                </span>
                <div className="flex items-center gap-2 mt-1">
                  <Calendar className="w-4 h-4 text-[#666662] shrink-0" />
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full bg-transparent text-sm font-medium text-[#161616] focus:outline-none"
                  />
                </div>
              </label>

              <label className="lg:col-span-2 flex flex-col justify-center px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] bg-[#FAF9F6] focus-within:border-[#161616] focus-within:bg-white transition-colors">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C8C87]">
                  CHECK-OUT
                </span>
                <div className="flex items-center gap-2 mt-1">
                  <Calendar className="w-4 h-4 text-[#666662] shrink-0" />
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full bg-transparent text-sm font-medium text-[#161616] focus:outline-none"
                  />
                </div>
              </label>

              <label className="lg:col-span-1 flex flex-col justify-center px-3 py-2.5 rounded-xl border border-[#E5E4DE] bg-[#FAF9F6] focus-within:border-[#161616] focus-within:bg-white transition-colors">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C8C87]">
                  TAMU
                </span>
                <div className="flex items-center gap-1.5 mt-1">
                  <Users className="w-4 h-4 text-[#666662] shrink-0" />
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full bg-transparent text-sm font-medium text-[#161616] focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
              </label>

              <div className="lg:col-span-2 flex">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#EA5B3C] hover:bg-[#D64A2B] active:scale-[0.98] text-white font-semibold text-sm shadow-sm transition-all"
                >
                  <Search className="w-4 h-4" />
                  <span>Cari Stay</span>
                </button>
              </div>
            </div>
          </form>

          {/* Trust indicators */}
          <div
            className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-2 text-xs text-[#666662] hero-stagger"
            style={{ animationDelay: '360ms' }}
          >
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#EA5B3C]" />
              Harga terjamin transparan
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#EA5B3C]" />
              Konfirmasi langsung tanpa antre
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Headphones className="w-3.5 h-3.5 text-[#EA5B3C]" />
              Bantuan 24/7
            </span>
          </div>
        </div>
      </section>

      {/* PROMO SPESIAL HARI INI (Asymmetric Editorial Promo Bento) */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#EA5B3C]">
                  PROMO SPESIAL HARI INI
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#161616] mt-1.5">
                  Alasan untuk menginap.
                </h2>
              </div>
              <Link
                to="/promos"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#161616] hover:text-[#EA5B3C] transition-colors"
              >
                Lihat semua promo <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Dark Charcoal Promo Card */}
            {primaryPromo && (
              <Reveal delay={80} className="lg:col-span-7">
                <div className="relative h-full min-h-[260px] rounded-2xl bg-[#161616] text-white p-7 sm:p-9 overflow-hidden flex flex-col justify-between group shadow-editorial">
                  {/* Geometric accents overlapping */}
                  <div
                    className="absolute -right-8 -top-8 w-44 h-44 rounded-full bg-[#EA5B3C] transition-transform duration-500 group-hover:scale-105"
                    aria-hidden="true"
                  />
                  <div
                    className="absolute right-14 -bottom-10 w-28 h-28 rounded-xl bg-[#9ACBF4] rotate-12 transition-transform duration-500 group-hover:rotate-6"
                    aria-hidden="true"
                  />

                  <div className="relative z-10">
                    <span className="inline-block px-3 py-1 rounded-md border border-white/25 bg-white/5 text-[11px] font-bold uppercase tracking-widest text-white">
                      KODE: {primaryPromo.code}
                    </span>
                  </div>

                  <div className="relative z-10 max-w-md mt-8 space-y-3">
                    <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                      Hemat hingga 30% untuk villa pilihan.
                    </h3>
                    <p className="text-sm text-white/75">
                      {primaryPromo.subtitle} &bull; Berlaku hingga {primaryPromo.validUntil}.
                    </p>
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => claimVoucher(primaryPromo.code)}
                        className="px-4 py-2 rounded-lg bg-[#EA5B3C] hover:bg-[#D64A2B] text-white text-xs font-bold uppercase tracking-wider transition-colors"
                      >
                        Klaim Sekarang
                      </button>
                      <Link
                        to={`/promos/${primaryPromo.id}`}
                        className="text-xs font-semibold text-white/85 hover:text-white underline underline-offset-4"
                      >
                        Syarat &amp; Ketentuan
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>
            )}

            {/* Mustard Yellow Promo Card */}
            {secondaryPromo && (
              <Reveal delay={180} className="lg:col-span-5">
                <div className="relative h-full min-h-[260px] rounded-2xl bg-[#F6D567] text-[#161616] p-7 sm:p-9 overflow-hidden flex flex-col justify-between group shadow-editorial">
                  <div className="flex items-start justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#161616]/75">
                      {secondaryPromo.badgeLabel}
                    </span>
                    <div className="w-16 h-16 rounded-full border-2 border-[#161616] flex items-center justify-center font-display font-bold text-lg group-hover:scale-105 transition-transform">
                      {secondaryPromo.discountValue}%
                    </div>
                  </div>

                  <div className="mt-8 space-y-3">
                    <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                      {secondaryPromo.title}.
                    </h3>
                    <p className="text-sm text-[#161616]/75">
                      Gunakan kode <strong className="font-bold">{secondaryPromo.code}</strong> saat checkout.
                    </p>
                    <div className="pt-1 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => claimVoucher(secondaryPromo.code)}
                        className="px-4 py-2 rounded-lg bg-[#161616] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#2d2d2d] transition-colors"
                      >
                        Pakai Kode
                      </button>
                      <Link
                        to={`/promos/${secondaryPromo.id}`}
                        className="text-xs font-semibold text-[#161616] underline underline-offset-4"
                      >
                        Detail promo
                      </Link>
                    </div>
                  </div>
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      {/* REKOMENDASI UNTUK KAMU — PILIHAN EDITOR (Warm Sand Editorial Section) */}
      <section className="py-16 sm:py-24 bg-[#F4F2EC] border-y border-[#E5E4DE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <Reveal className="lg:col-span-4 space-y-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#EA5B3C]">
                REKOMENDASI UNTUK KAMU
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#161616] leading-[1.08]">
                Tempat untuk pulang dengan cerita.
              </h2>
              <p className="text-sm sm:text-base text-[#666662] leading-relaxed">
                Villa dan kabin pilihan editor yang membuatmu betah tinggal lebih lama, berenang, dan menikmati waktu berkualitas.
              </p>
              <div className="pt-2">
                <Link
                  to="/search?type=villa"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#161616] text-white text-sm font-semibold hover:bg-[#2c2c2c] active:scale-[0.98] transition-all shadow-sm"
                >
                  Lihat semua villa
                  <ArrowRight className="w-4 h-4 text-[#F6D567]" />
                </Link>
              </div>
            </Reveal>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-5 items-start">
              {featuredVillas.map((villa, idx) => (
                <Reveal key={villa.id} delay={idx * 100}>
                  <StayCard
                    id={villa.id}
                    type="villa"
                    name={villa.name}
                    location={villa.location}
                    price={villa.pricePerNight}
                    priceUnit="/malam"
                    rating={villa.rating}
                    image={villa.image}
                    variant="editorial-portrait"
                    offsetClass={idx === 1 ? 'sm:mt-8' : ''}
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* WISATA PILIHAN */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#EA5B3C]">
                  WISATA PILIHAN
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#161616] mt-1.5">
                  Lengkapi perjalanan dengan destinasi terbaik.
                </h2>
              </div>
              <Link
                to="/search?type=wisata"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#161616] hover:text-[#EA5B3C] transition-colors"
              >
                Jelajahi wisata <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredWisata.map((w, idx) => {
              const fav = isFavorite('wisata', w.id);
              return (
                <Reveal key={w.id} delay={idx * 90}>
                  <Link
                    to={`/wisata/${w.id}`}
                    className="group block rounded-2xl bg-[#FAF9F6] border border-[#E5E4DE] overflow-hidden hover:shadow-editorial-hover hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <img
                        src={w.image}
                        alt={w.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleFavorite('wisata', w.id, w.name);
                        }}
                        aria-label={`Simpan ${w.name} ke favorit`}
                        className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 flex items-center justify-center shadow-sm hover:scale-110 transition-transform"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            fav ? 'fill-[#EA5B3C] text-[#EA5B3C]' : 'text-[#161616]'
                          }`}
                        />
                      </button>
                    </div>
                    <div className="p-5 space-y-3">
                      <div className="flex items-center justify-between text-xs text-[#666662]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#EA5B3C]" />
                          {w.location}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#161616]">
                          <Star className="w-3.5 h-3.5 fill-[#F6D567] text-[#F6D567]" />
                          {w.rating}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#161616] group-hover:text-[#EA5B3C] transition-colors">
                        {w.name}
                      </h3>
                      <div className="pt-2 border-t border-[#E5E4DE] flex items-center justify-between text-sm">
                        <span className="font-bold text-[#161616]">
                          {formatIDR(w.ticketPrice)}
                          <span className="text-xs font-normal text-[#666662]">/orang</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-[#666662]">
                          <Clock className="w-3.5 h-3.5" />
                          {w.openHours}
                        </span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* KATA TAMU (Editorial Pull-Quote Band) */}
      <section className="py-16 sm:py-24 bg-[#FAF9F6] border-t border-[#E5E4DE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-4xl">
              <span className="inline-block px-3 py-1 rounded-md bg-[#F6D567] text-[#161616] text-[10px] font-bold uppercase tracking-widest mb-6">
                KATA TAMU
              </span>
              <blockquote className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#161616] leading-[1.15]">
                &ldquo;Nemunya cepat, harganya jelas, dan vilanya persis seperti foto.&rdquo;
              </blockquote>

              <div className="mt-10 pt-6 border-t border-[#161616]/20 flex items-center justify-between max-w-md sm:ml-auto">
                <div>
                  <p className="text-sm font-bold text-[#161616]">Alya Putri</p>
                  <p className="text-xs text-[#666662]">Staycation akhir pekan &bull; Puncak, Bogor</p>
                </div>
                <div className="w-10 h-10 rounded-full border border-[#161616]/25 bg-white flex items-center justify-center font-display font-bold text-sm text-[#161616]">
                  AP
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};
