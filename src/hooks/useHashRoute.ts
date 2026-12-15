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
  '/admin/reviews',
  '/admin/settings',
];

function hasAdminQueryFlag(): boolean {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get('admin') === 'true') return true;
    const hash = window.location.hash || '';
    const qIdx = hash.indexOf('?');
    if (qIdx !== -1) {
      const hashParams = new URLSearchParams(hash.slice(qIdx + 1));
      if (hashParams.get('admin') === 'true') return true;
    }
  } catch {
    // Ignore malformed query
  }
  return false;
}

function parseHashRoute(): AppRoute {
  const rawHash = window.location.hash.replace(/^#/, '') || '/';
  const [pathOnly] = rawHash.split('?');
  const cleaned = pathOnly.startsWith('/') ? pathOnly : `/${pathOnly}`;

  if (hasAdminQueryFlag() && (cleaned === '/' || cleaned === '')) {
    return '/admin-login';
  }

  if (VALID_ROUTES.includes(cleaned as AppRoute)) {
    return cleaned as AppRoute;
  }
  return '/';
}

export function useHashRoute() {
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute());

  useEffect(() => {
    if (hasAdminQueryFlag()) {
      const cleanUrl = `${window.location.pathname}#/admin-login`;
      window.history.replaceState(null, '', cleanUrl);
      setRoute('/admin-login');
    } else if (!window.location.hash) {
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
