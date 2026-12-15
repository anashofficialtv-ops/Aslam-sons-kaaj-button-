import { useCallback, useEffect, useState } from 'react';
import { AppRoute } from '../types';

const VALID_ROUTES: AppRoute[] = [
  '/',
  '/products',
  '/order',
  '/booking',
  '/payment',
  '/about',
  '/admin-login',
  '/admin/today',
  '/admin/bookings',
  '/admin/orders',
  '/admin/udhari',
  '/admin/stock',
  '/admin/settings',
];

function parseHashRoute(): AppRoute {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const cleaned = raw.startsWith('/') ? raw : `/${raw}`;
  if (VALID_ROUTES.includes(cleaned as AppRoute)) {
    return cleaned as AppRoute;
  }
  return '/';
}

export function useHashRoute() {
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute());

  useEffect(() => {
    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/');
    }
    const onHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const targetHash = `#${nextRoute}`;
    if (window.location.hash === targetHash) {
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.location.hash = targetHash;
  }, []);

  const goBack = useCallback(() => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate('/');
    }
  }, [navigate]);

  return { route, navigate, goBack };
}
