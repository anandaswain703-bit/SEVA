import React, { useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { ToastContainer } from './components/ui/CommonUI';
import { AppProvider, useApp } from './context/AppContext';
import {
  AdminBookingsPage,
  AdminCommissionPage,
  AdminDashboardPage,
  AdminPaymentsPage,
  AdminProfessionalsPage,
  AdminReportsPage,
  AdminSettingsPage,
  AdminSupportPage,
  AdminUsersPage,
} from './pages/AdminPages';
import {
  AdminLoginPage,
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
} from './pages/AuthPages';
import { MessagesPage, NotificationsPage } from './pages/CommunicationPages';
import {
  CommunityHelpPage,
  CommunityRequestDetailsPage,
  CreateCommunityRequestPage,
} from './pages/CommunityPages';
import {
  BookingModal,
  ExploreServicesPage,
  ProfessionalProfilePage,
  ServiceDetailsPage,
} from './pages/ExploreServicesPage';
import { HomePage } from './pages/HomePage';
import {
  AboutPage,
  ContactPage,
  FaqPage,
  HelpCentrePage,
  PolicyDocumentPage,
} from './pages/InfoAndLegalPages';
import {
  BecomeProfessionalPage,
  EarningsPage,
  ManageAvailabilityPage,
  ManageServicesPage,
  ProfessionalDashboardOverview,
  ProfessionalRegistrationPage,
  ProfessionalVerificationPage,
} from './pages/ProfessionalPages';
import { SystemErrorPage } from './pages/SystemStatusPages';
import {
  BookingDetailsPage,
  MyBookingsPage,
  PaymentHistoryPage,
  SavedProfessionalsPage,
  UserDashboardOverview,
  UserProfilePage,
  UserReviewsPage,
  UserSettingsPage,
} from './pages/UserDashboardPages';

const AppShell: React.FC = () => {
  const { route, navigate } = useApp();
  const [searchSeed, setSearchSeed] = useState<{ q: string; loc: string }>({ q: '', loc: '' });
  const [bookingModal, setBookingModal] = useState<{
    open: boolean;
    proId?: string;
    serviceId?: string;
  }>({ open: false });

  const openBookModal = (proId: string, serviceId?: string) => {
    setBookingModal({ open: true, proId, serviceId });
  };

  const renderPage = () => {
    // 1. Home
    if (route === '/' || route === '') {
      return (
        <HomePage
          onQuickBookPro={(proId) => openBookModal(proId)}
          onSearchNavigate={(q, loc) => {
            setSearchSeed({ q, loc });
            navigate('/services');
          }}
        />
      );
    }

    // Static routes covering all 53 specified pages
    if (route === '/about') return <AboutPage />;
    if (route === '/contact') return <ContactPage />;
    if (route === '/services') {
      return (
        <ExploreServicesPage
          initialQuery={searchSeed.q}
          initialLocation={searchSeed.loc}
          onBookPro={openBookModal}
        />
      );
    }
    if (route.startsWith('/categories/')) {
      const slug = route.replace('/categories/', '');
      return <ExploreServicesPage categorySlug={slug} onBookPro={openBookModal} />;
    }
    if (route.startsWith('/services/')) {
      const id = route.replace('/services/', '');
      return <ServiceDetailsPage serviceId={id} onBookService={openBookModal} />;
    }
    if (route.startsWith('/professionals/')) {
      const id = route.replace('/professionals/', '');
      return <ProfessionalProfilePage proId={id} onBookPro={openBookModal} />;
    }

    // Auth
    if (route === '/login') return <LoginPage />;
    if (route === '/register') return <RegisterPage />;
    if (route === '/forgot-password') return <ForgotPasswordPage />;
    if (route === '/reset-password') return <ResetPasswordPage />;

    // User Dashboard
    if (route === '/dashboard') return <UserDashboardOverview />;
    if (route === '/dashboard/profile') return <UserProfilePage />;
    if (route === '/dashboard/profile/edit') return <UserProfilePage editMode />;
    if (route === '/dashboard/bookings') return <MyBookingsPage />;
    if (route.startsWith('/dashboard/bookings/')) {
      return <BookingDetailsPage bookingId={route.replace('/dashboard/bookings/', '')} />;
    }
    if (route === '/dashboard/payments') return <PaymentHistoryPage />;
    if (route === '/dashboard/saved') return <SavedProfessionalsPage onBookPro={(id) => openBookModal(id)} />;
    if (route === '/dashboard/reviews') return <UserReviewsPage />;
    if (route === '/dashboard/settings') return <UserSettingsPage />;

    // Community Help
    if (route === '/community') return <CommunityHelpPage />;
    if (route === '/community/new') return <CreateCommunityRequestPage />;
    if (route.startsWith('/community/')) {
      return <CommunityRequestDetailsPage reqId={route.replace('/community/', '')} />;
    }

    // Professional
    if (route === '/become-professional') return <BecomeProfessionalPage />;
    if (route === '/pro/register') return <ProfessionalRegistrationPage />;
    if (route === '/pro/verification') return <ProfessionalVerificationPage />;
    if (route === '/pro/dashboard') return <ProfessionalDashboardOverview />;
    if (route === '/pro/services') return <ManageServicesPage />;
    if (route === '/pro/availability') return <ManageAvailabilityPage />;
    if (route === '/pro/earnings') return <EarningsPage />;

    // Messaging & Notifications
    if (route === '/messages') return <MessagesPage />;
    if (route === '/notifications') return <NotificationsPage />;

    // Support & Legal
    if (route === '/help') return <HelpCentrePage />;
    if (route === '/faq') return <FaqPage />;
    if (route === '/privacy') return <PolicyDocumentPage kind="privacy" />;
    if (route === '/terms') return <PolicyDocumentPage kind="terms" />;
    if (route === '/refund-policy') return <PolicyDocumentPage kind="refund" />;
    if (route === '/cancellation-policy') return <PolicyDocumentPage kind="cancellation" />;
    if (route === '/community-guidelines') return <PolicyDocumentPage kind="guidelines" />;

    // Admin
    if (route === '/admin/login') return <AdminLoginPage />;
    if (route === '/admin/dashboard') return <AdminDashboardPage />;
    if (route === '/admin/users') return <AdminUsersPage />;
    if (route === '/admin/professionals') return <AdminProfessionalsPage />;
    if (route === '/admin/verification') return <AdminProfessionalsPage verificationQueueOnly />;
    if (route === '/admin/bookings') return <AdminBookingsPage />;
    if (route === '/admin/payments') return <AdminPaymentsPage />;
    if (route === '/admin/commission') return <AdminCommissionPage />;
    if (route === '/admin/reports') return <AdminReportsPage />;
    if (route === '/admin/support') return <AdminSupportPage />;
    if (route === '/admin/settings') return <AdminSettingsPage />;

    // System Status Pages
    if (route === '/403') return <SystemErrorPage code="403" />;
    if (route === '/500') return <SystemErrorPage code="500" />;
    if (route === '/maintenance') return <SystemErrorPage code="maintenance" />;
    return <SystemErrorPage code="404" />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] dark:bg-[#0B111E] text-[#182230] dark:text-[#F1F5F9]">
      <Navbar />
      <div className="flex-1">{renderPage()}</div>
      <Footer />

      <BookingModal
        open={bookingModal.open}
        onClose={() => setBookingModal({ open: false })}
        initialProfessionalId={bookingModal.proId}
        initialServiceId={bookingModal.serviceId}
      />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
