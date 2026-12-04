import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';

import { HomePage } from './pages/HomePage';
import { SplashPage } from './pages/SplashPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { SearchPage } from './pages/SearchPage';
import { VillaDetailPage } from './pages/VillaDetailPage';
import { WisataDetailPage } from './pages/WisataDetailPage';
import { ReservationPage } from './pages/ReservationPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { PaymentSuccessPage } from './pages/PaymentSuccessPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProfilePage } from './pages/ProfilePage';
import { PromosPage, PromoDetailPage } from './pages/PromosPage';
import { VouchersPage } from './pages/VouchersPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { WriteReviewPage } from './pages/WriteReviewPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { HelpFAQPage } from './pages/HelpFAQPage';

import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminVillasPage } from './pages/admin/AdminVillasPage';
import { AdminWisataPage } from './pages/admin/AdminWisataPage';
import { AdminReservationsPage } from './pages/admin/AdminReservationsPage';
import { AdminPromosPage } from './pages/admin/AdminPromosPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

const AppShell: React.FC = () => {
  const location = useLocation();
  const hideChrome = location.pathname === '/splash';

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#161616]">
      <ScrollToTop />
      {!hideChrome && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/splash" element={<SplashPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/villa/:id" element={<VillaDetailPage />} />
          <Route path="/wisata/:id" element={<WisataDetailPage />} />
          <Route path="/reserve/:type/:id" element={<ReservationPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/payment-success/:bookingId" element={<PaymentSuccessPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/promos" element={<PromosPage />} />
          <Route path="/promos/:id" element={<PromoDetailPage />} />
          <Route path="/vouchers" element={<VouchersPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/review/:type/:id" element={<WriteReviewPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/help" element={<HelpFAQPage />} />

          {/* Admin Suite */}
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/villas" element={<AdminVillasPage />} />
          <Route path="/admin/wisata" element={<AdminWisataPage />} />
          <Route path="/admin/reservations" element={<AdminReservationsPage />} />
          <Route path="/admin/promos" element={<AdminPromosPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/reports" element={<AdminReportsPage />} />

          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      {!hideChrome && <Footer />}
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
