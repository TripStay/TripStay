import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Home,
  Compass,
  CalendarCheck,
  Tag,
  Users,
  BarChart3,
  ArrowLeft,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface AdminLayoutProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/villas', label: 'Kelola Villa', icon: Home },
  { to: '/admin/wisata', label: 'Kelola Wisata', icon: Compass },
  { to: '/admin/reservations', label: 'Kelola Reservasi', icon: CalendarCheck },
  { to: '/admin/promos', label: 'Kelola Promo', icon: Tag },
  { to: '/admin/users', label: 'Kelola Pengguna', icon: Users },
  { to: '/admin/reports', label: 'Laporan', icon: BarChart3 },
];

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  title,
  subtitle,
  action,
  children,
}) => {
  const { resetDemoData } = useApp();

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F4F2EC]/60 pb-20 md:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="lg:w-64 shrink-0 space-y-4">
            <div className="bg-white border border-[#E5E4DE] rounded-2xl p-4 space-y-1.5 shadow-sm">
              <div className="px-3 py-2 mb-2 border-b border-[#E5E4DE]">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#EA5B3C]">
                  PANEL PENGELOLA
                </p>
                <p className="font-display text-lg font-bold text-[#161616]">
                  Trip&amp;Stay Admin
                </p>
              </div>
              <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
                {ADMIN_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                          isActive
                            ? 'bg-[#161616] text-white shadow-sm'
                            : 'text-[#666662] hover:bg-[#F4F2EC] hover:text-[#161616]'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>

              <div className="pt-3 mt-3 border-t border-[#E5E4DE] space-y-1.5 hidden lg:block">
                <Link
                  to="/"
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#666662] hover:text-[#161616] hover:bg-[#F4F2EC] transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Kembali ke Beranda
                </Link>
                <button
                  onClick={resetDemoData}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#EA5B3C] hover:bg-[#FDF0EC] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Data Demo
                </button>
              </div>
            </div>
          </aside>

          {/* Main Admin Workspace */}
          <main className="flex-1 min-w-0 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 bg-white border border-[#E5E4DE] rounded-2xl p-6 shadow-sm">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#EA5B3C]">
                  MANAJEMEN TRIP&amp;STAY
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#161616] mt-1">
                  {title}
                </h1>
                {subtitle && <p className="text-sm text-[#666662] mt-1">{subtitle}</p>}
              </div>
              {action && <div className="shrink-0">{action}</div>}
            </div>

            {children}
          </main>
        </div>
      </div>
    </div>
  );
};
