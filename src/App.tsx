/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { useHashRoute } from './hooks/useHashRoute';
import { useShopStore } from './store/useShopStore';
import { Layout } from './components/Layout';
import { HomePage } from './pages/customer/HomePage';
import { ProductsPage } from './pages/customer/ProductsPage';
import { OrderPage } from './pages/customer/OrderPage';
import { BookingPage } from './pages/customer/BookingPage';
import { PaymentPage } from './pages/customer/PaymentPage';
import { AboutPage } from './pages/customer/AboutPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminTodayPage } from './pages/admin/AdminTodayPage';
import { AdminBookingsPage } from './pages/admin/AdminBookingsPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminUdhariPage } from './pages/admin/AdminUdhariPage';
import { AdminReviewsPage } from './pages/admin/AdminReviewsPage';
import { AdminStockPage } from './pages/admin/AdminStockPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export default function App() {
  const { route, navigate } = useHashRoute();
  const store = useShopStore();
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const isAdminProtectedRoute = route.startsWith('/admin/');

  // Redirect unauthenticated users away from admin routes
  const renderPage = () => {
    if (isAdminProtectedRoute && !store.isAdminLoggedIn) {
      return <AdminLoginPage store={store} navigate={navigate} showToast={showToast} />;
    }

    switch (route) {
      case '/':
        return <HomePage store={store} navigate={navigate} showToast={showToast} />;
      case '/products':
        return <ProductsPage store={store} navigate={navigate} />;
      case '/order':
        return <OrderPage store={store} navigate={navigate} showToast={showToast} />;
      case '/booking':
        return <BookingPage store={store} navigate={navigate} showToast={showToast} />;
      case '/payment':
        return <PaymentPage store={store} showToast={showToast} />;
      case '/about':
        return <AboutPage store={store} />;
      case '/admin-login':
        return store.isAdminLoggedIn ? (
          <AdminTodayPage store={store} route="/admin/today" navigate={navigate} showToast={showToast} />
        ) : (
          <AdminLoginPage store={store} navigate={navigate} showToast={showToast} />
        );
      case '/admin/today':
        return <AdminTodayPage store={store} route={route} navigate={navigate} showToast={showToast} />;
      case '/admin/bookings':
        return (
          <AdminBookingsPage
            store={store}
            route={route}
            navigate={navigate}
            showToast={showToast}
          />
        );
      case '/admin/orders':
        return (
          <AdminOrdersPage
            store={store}
            route={route}
            navigate={navigate}
            showToast={showToast}
          />
        );
      case '/admin/udhari':
        return (
          <AdminUdhariPage
            store={store}
            route={route}
            navigate={navigate}
            showToast={showToast}
          />
        );
      case '/admin/reviews':
        return (
          <AdminReviewsPage
            store={store}
            route={route}
            navigate={navigate}
            showToast={showToast}
          />
        );
      case '/admin/stock':
        return (
          <AdminStockPage
            store={store}
            route={route}
            navigate={navigate}
            showToast={showToast}
          />
        );
      case '/admin/settings':
        return (
          <AdminSettingsPage
            store={store}
            route={route}
            navigate={navigate}
            showToast={showToast}
          />
        );
      default:
        return <HomePage store={store} navigate={navigate} showToast={showToast} />;
    }
  };

  return (
    <Layout
      route={route}
      navigate={navigate}
      store={store}
      toastMessage={toastMessage}
      showToast={showToast}
    >
      {renderPage()}
    </Layout>
  );
}
