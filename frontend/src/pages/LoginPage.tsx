import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Lock, Sparkles } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';

export const LoginPage: React.FC = () => {
  const { login, loginAsDemo, showToast } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(email, password)) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F4F2EC] relative overflow-hidden pt-10 pb-24 md:py-12 px-4 flex items-center justify-center">
      <div
        className="hidden sm:block absolute -top-10 right-10 w-40 h-40 rounded-full border-[20px] border-[#F6D567]/60 animate-float-a pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="hidden sm:block absolute bottom-12 left-10 w-24 h-24 rounded-2xl bg-[#9ACBF4]/60 animate-float-b pointer-events-none"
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

        <div className="space-y-1.5 mb-7">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#EA5B3C]">
            SELAMAT DATANG KEMBALI
          </p>
          <h1 className="font-display text-3xl font-bold text-[#161616]">Masuk ke Trip&amp;Stay</h1>
          <p className="text-sm text-[#666662]">Masuk untuk melanjutkan perjalanan dan reservasi kamu.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#161616] mb-1.5">
              Email atau Username
            </label>
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] bg-[#FAF9F6] focus-within:border-[#161616] focus-within:bg-white transition-colors">
              <Mail className="w-4 h-4 text-[#8C8C87]" />
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Masukkan email atau username"
                className="w-full bg-transparent text-sm text-[#161616] placeholder:text-[#8C8C87] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#161616] mb-1.5">
              Password
            </label>
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-[#E5E4DE] bg-[#FAF9F6] focus-within:border-[#161616] focus-within:bg-white transition-colors">
              <Lock className="w-4 h-4 text-[#8C8C87]" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                className="w-full bg-transparent text-sm text-[#161616] placeholder:text-[#8C8C87] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <label className="inline-flex items-center gap-2 text-[#666662] cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-[#E5E4DE] accent-[#161616]"
              />
              Ingat saya
            </label>
            <button
              type="button"
              onClick={() =>
                showToast('Link atur ulang password (simulasi) telah dikirim ke email Anda.', 'info')
              }
              className="font-semibold text-[#EA5B3C] hover:underline"
            >
              Lupa password?
            </button>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-[#161616] text-white font-semibold text-sm hover:bg-[#2c2c2c] active:scale-[0.99] transition-all shadow-sm"
          >
            Masuk
          </button>

          <button
            type="button"
            onClick={() => {
              loginAsDemo('user');
              navigate('/');
            }}
            className="w-full py-3 rounded-xl border border-[#E5E4DE] bg-white text-[#161616] font-semibold text-sm hover:border-[#161616] transition-colors"
          >
            G Lanjut dengan Google (Demo)
          </button>
        </form>

        {/* Demo Quick Switch */}
        <div className="mt-6 pt-5 border-t border-[#E5E4DE] space-y-2.5">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#8C8C87] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#EA5B3C]" />
            AKSES CEPAT DEMO FRONTEND
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                loginAsDemo('user');
                navigate('/');
              }}
              className="py-2 px-3 rounded-lg bg-[#F4F2EC] hover:bg-[#E5E4DE] text-xs font-semibold text-[#161616] transition-colors"
            >
              Masuk Tamu (Naufal)
            </button>
            <button
              type="button"
              onClick={() => {
                loginAsDemo('admin');
                navigate('/admin');
              }}
              className="py-2 px-3 rounded-lg bg-[#FDF0EC] hover:bg-[#EA5B3C]/20 text-xs font-semibold text-[#EA5B3C] transition-colors"
            >
              Masuk Admin
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[#666662]">
          Belum punya akun?{' '}
          <Link to="/register" className="font-bold text-[#EA5B3C] hover:underline">
            Daftar di sini
          </Link>
        </p>
      </div>
    </div>
  );
};
