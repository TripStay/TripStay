import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const NotificationsPage: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const navigate = useNavigate();

  return (
    <div className="bg-[#FAF9F6] min-h-screen pb-24 md:pb-16 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#161616] hover:text-[#D9381E]"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </button>

          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D9381E] hover:underline"
          >
            <CheckCheck className="w-4 h-4" />
            Tandai semua dibaca
          </button>
        </div>

        <h1 className="font-display text-3xl font-bold text-[#161616]">Notifikasi</h1>

        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={`cursor-pointer rounded-2xl border p-5 transition-all ${
                n.read
                  ? 'bg-white border-[#E5E4DE]'
                  : 'bg-white border-[#161616] shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className={`px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    n.badge === 'PROMO'
                      ? 'bg-[#F5D45F] text-[#161616]'
                      : n.badge === 'BOOKING'
                      ? 'bg-[#FDF0EC] text-[#C22D15]'
                      : 'bg-[#EDF6FE] text-[#161616]'
                  }`}
                >
                  {n.badge}
                </span>
                {!n.read && <span className="w-2.5 h-2.5 rounded-full bg-[#D9381E]" />}
              </div>
              <h2 className="font-display text-lg font-bold text-[#161616]">{n.title}</h2>
              <p className="text-sm text-[#525252] mt-1">{n.message}</p>
              <p className="text-[11px] text-[#525252] mt-2">{n.timeAgo}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
