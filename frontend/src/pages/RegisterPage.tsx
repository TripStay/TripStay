import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Mail, Lock } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';

export const RegisterPage: React.FC = () => {
  const { register, showToast } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 4) {
      showToast('Password minimal 4 karakter.', 'error');
      return;
    }
    if (password !== confirmPassword) {
      showToast('Konfirmasi password belum cocok.', 'error');
      return;
    }
    if (register(name, email, password)) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F4F2EC] relative overflow-hidden pt-10 pb-24 md:py-12 px-4 flex items-center justify-center">
      <div
        className="hidden sm:block absolute top-14 -left-10 w-36 h-36 rounded-full bg-[#EA5B3C]/15 animate-float-a pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="hidden sm:block absolute -bottom-10 right-12 w-36 h-36 rounded-full border-[20px] border-[#F6D567]/70 animate-float-c pointer-events-none"
        aria-hidden="true"
      />

      <div className="w-full max-w-md bg-white border border-[#E5E4DE] rounded-3xl p-7 sm:p-9 shadow-editorial relative z-10 hero-stagger">
        <div className="flex items-center justify-between mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#666662] hover:text-[#161616]"
          >
            <ArrowLeft className="w-4 h-4" />
            Beranda
          </Link>
          <BrandLogo size="sm" />
        </div>

        <div className="space-y-1.5 mb-6">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#EA5B3C]">
            MULAI MENJELAJAHI
          </p>
          <h1 className="font-display text-3xl font-bold text-[#161616]">Buat Akun Baru</h1>
          <p className="text-sm text-[#666662]">
            Daftar gratis dan dapatkan voucher pengguna baru Rp50.000.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#161616] mb-1.5">
              Nama Lengkap
            </label>
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] bg-[#FAF9F6] focus-within:border-[#161616] focus-within:bg-white">
              <User className="w-4 h-4 text-[#8C8C87]" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masukkan nama lengkap"
                className="w-full bg-transparent text-sm text-[#161616] placeholder:text-[#8C8C87] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#161616] mb-1.5">Email</label>
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] bg-[#FAF9F6] focus-within:border-[#161616] focus-within:bg-white">
              <Mail className="w-4 h-4 text-[#8C8C87]" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Masukkan email"
                className="w-full bg-transparent text-sm text-[#161616] placeholder:text-[#8C8C87] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#161616] mb-1.5">Password</label>
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] bg-[#FAF9F6] focus-within:border-[#161616] focus-within:bg-white">
              <Lock className="w-4 h-4 text-[#8C8C87]" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Buat password"
                className="w-full bg-transparent text-sm text-[#161616] placeholder:text-[#8C8C87] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#161616] mb-1.5">
              Konfirmasi Password
            </label>
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] bg-[#FAF9F6] focus-within:border-[#161616] focus-within:bg-white">
              <Lock className="w-4 h-4 text-[#8C8C87]" />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password"
                className="w-full bg-transparent text-sm text-[#161616] placeholder:text-[#8C8C87] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-[#EA5B3C] hover:bg-[#D64A2B] text-white font-semibold text-sm active:scale-[0.99] transition-all shadow-sm"
          >
            Daftar Sekarang
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#666662]">
          Sudah punya akun?{' '}
          <Link to="/login" className="font-bold text-[#161616] hover:text-[#EA5B3C] underline">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
};
