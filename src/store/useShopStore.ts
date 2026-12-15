import { useCallback, useEffect, useMemo, useState } from 'react';
import { DEFAULT_SETTINGS, INITIAL_PRODUCTS } from '../data/defaults';
import { TRANSLATIONS } from '../data/translations';
import {
  Booking,
  CartItem,
  LanguageCode,
  Order,
  PaymentMethod,
  Product,
  ShopSettings,
  ThemeMode,
  UdhariEntry,
  WorkStatus,
} from '../types';
import { getSlotsForRange, getTodayISO } from '../utils/helpers';

const STORAGE_KEYS = {
  products: 'aslamsons_products_v1',
  settings: 'aslamsons_settings_v1',
  bookings: 'aslamsons_bookings_v1',
  orders: 'aslamsons_orders_v1',
  udhari: 'aslamsons_udhari_v1',
  cart: 'aslamsons_cart_v1',
  dark: 'aslamsons_dark_v1',
  themeMode: 'aslamsons_theme_mode_v1',
  language: 'aslamsons_language_v1',
  adminAuth: 'aslamsons_admin_session_v1',
  adminCreds: 'aslamsons_admin_creds_v1',
  adminPin: 'aslamsons_admin_pin_v1',
};

export interface AdminCredentials {
  email: string;
  password: string;
}

const DEFAULT_ADMIN_CREDS: AdminCredentials = {
  email: 'admin@aslamsons.in',
  password: 'aslam1234',
};

const DEFAULT_ADMIN_PIN = '7860';
const OLD_PLACEHOLDER_ADDRESS = 'मुख्य बाज़ार, टेलर मार्केट के पास (पता सेटिंग से बदलें)';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function useShopStore() {
  const [products, setProducts] = useState<Product[]>(() =>
    readStorage<Product[]>(STORAGE_KEYS.products, INITIAL_PRODUCTS)
  );
  const [settings, setSettings] = useState<ShopSettings>(() => {
    const saved = readStorage<Partial<ShopSettings>>(STORAGE_KEYS.settings, {});
    const resolvedAddress =
      !saved.address || saved.address.trim() === OLD_PLACEHOLDER_ADDRESS
        ? DEFAULT_SETTINGS.address
        : saved.address;
    return {
      ...DEFAULT_SETTINGS,
      ...saved,
      address: resolvedAddress,
      typography: {
        ...DEFAULT_SETTINGS.typography,
        ...(saved.typography || {}),
        brandTitle: {
          ...DEFAULT_SETTINGS.typography.brandTitle,
          ...(saved.typography?.brandTitle || {}),
        },
        brandSubtitle: {
          ...DEFAULT_SETTINGS.typography.brandSubtitle,
          ...(saved.typography?.brandSubtitle || {}),
        },
        heroTagline: {
          ...DEFAULT_SETTINGS.typography.heroTagline,
          ...(saved.typography?.heroTagline || {}),
        },
        proverb: {
          ...DEFAULT_SETTINGS.typography.proverb,
          ...(saved.typography?.proverb || {}),
        },
      },
    };
  });
  const [bookings, setBookings] = useState<Booking[]>(() =>
    readStorage<Booking[]>(STORAGE_KEYS.bookings, [])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage<Order[]>(STORAGE_KEYS.orders, [])
  );
  const [udhari, setUdhari] = useState<UdhariEntry[]>(() =>
    readStorage<UdhariEntry[]>(STORAGE_KEYS.udhari, [])
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const savedTheme = readStorage<ThemeMode | null>(STORAGE_KEYS.themeMode, null);
    if (savedTheme === 'white' || savedTheme === 'dark' || savedTheme === 'brown') {
      return savedTheme;
    }
    const legacyDark = readStorage<boolean>(STORAGE_KEYS.dark, false);
    return legacyDark ? 'dark' : 'white';
  });
  const [language, setLanguage] = useState<LanguageCode>(() => {
    const savedLang = readStorage<LanguageCode>(STORAGE_KEYS.language, 'hi');
    return savedLang === 'hi' || savedLang === 'en' || savedLang === 'ur' ? savedLang : 'hi';
  });
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.adminAuth, false)
  );
  const [isPreviewingAsCustomer, setIsPreviewingAsCustomer] = useState<boolean>(false);
  const [adminCreds, setAdminCreds] = useState<AdminCredentials>(() =>
    readStorage<AdminCredentials>(STORAGE_KEYS.adminCreds, DEFAULT_ADMIN_CREDS)
  );
  const [adminPin, setAdminPin] = useState<string>(() => {
    const savedPin = readStorage<string>(STORAGE_KEYS.adminPin, DEFAULT_ADMIN_PIN);
    return /^\d{4}$/.test(savedPin) ? savedPin : DEFAULT_ADMIN_PIN;
  });

  // Sync themeMode classes (white / dark / brown) on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'brown');
    if (themeMode === 'dark') {
      root.classList.add('dark');
    } else if (themeMode === 'brown') {
      root.classList.add('brown');
    }
    writeStorage(STORAGE_KEYS.themeMode, themeMode);
  }, [themeMode]);

  // Sync language & text direction (RTL for Urdu, LTR for Hindi/English)
  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dir = language === 'ur' ? 'rtl' : 'ltr';
    writeStorage(STORAGE_KEYS.language, language);
  }, [language]);

  useEffect(() => writeStorage(STORAGE_KEYS.products, products), [products]);
  useEffect(() => writeStorage(STORAGE_KEYS.settings, settings), [settings]);
  useEffect(() => writeStorage(STORAGE_KEYS.bookings, bookings), [bookings]);
  useEffect(() => writeStorage(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => writeStorage(STORAGE_KEYS.udhari, udhari), [udhari]);
  useEffect(() => writeStorage(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => writeStorage(STORAGE_KEYS.adminAuth, isAdminLoggedIn), [isAdminLoggedIn]);
  useEffect(() => writeStorage(STORAGE_KEYS.adminCreds, adminCreds), [adminCreds]);
  useEffect(() => writeStorage(STORAGE_KEYS.adminPin, adminPin), [adminPin]);

  const isDarkMode = themeMode === 'dark';
  const toggleDarkMode = useCallback(() => {
    setThemeMode((prev) => (prev === 'dark' ? 'white' : 'dark'));
  }, []);
  const t = TRANSLATIONS[language];

  // Cart operations
  const updateCartItem = useCallback(
    (product: Product, variantId: string, delta: number) => {
      const variant = product.variants.find((v) => v.id === variantId);
      if (!variant) return;
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.variantId === variantId
        );
        if (idx === -1) {
          if (delta <= 0) return prev;
          return [
            ...prev,
            {
              productId: product.id,
              productName: product.name,
              variantId: variant.id,
              variantLabel: variant.label,
              unit: variant.unit,
              price: variant.price,
              quantity: delta,
            },
          ];
        }
        const nextQty = prev[idx].quantity + delta;
        if (nextQty <= 0) {
          return prev.filter((_, i) => i !== idx);
        }
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: nextQty, price: variant.price };
        return copy;
      });
    },
    []
  );

  const removeCartItem = useCallback((productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.productId === productId && i.variantId === variantId))
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  // Order creation
  const createOrder = useCallback(
    (payload: {
      customerName: string;
      tailorName: string;
      phone: string;
      address?: string;
      deliveryType: 'normal' | 'emergency' | 'pickup';
      paymentMethod: PaymentMethod;
    }): Order => {
      const deliveryCharge =
        payload.deliveryType === 'emergency' ? Math.max(0, settings.emergencyDeliveryCharge) : 0;
      const newOrder: Order = {
        id: makeId('ord'),
        createdAt: new Date().toISOString(),
        dateISO: getTodayISO(),
        customerName: payload.customerName.trim(),
        tailorName: payload.tailorName.trim(),
        phone: payload.phone.trim(),
        address: payload.address?.trim() || '',
        items: cart.map((c) => ({ ...c })),
        subtotalAmount: cartTotal,
        deliveryType: payload.deliveryType,
        deliveryCharge,
        totalAmount: cartTotal + deliveryCharge,
        paymentMethod: payload.paymentMethod,
        paid: false,
        status: 'pending',
      };
      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      return newOrder;
    },
    [cart, cartTotal, settings.emergencyDeliveryCharge]
  );

  // Active booked slots map by dateISO (only non-cancelled bookings occupy slots!)
  const bookedSlotsByDate = useMemo(() => {
    const map: Record<string, Set<string>> = {};
    for (const b of bookings) {
      if (b.status === 'cancelled') continue;
      if (!map[b.dateISO]) map[b.dateISO] = new Set();
      for (const s of b.occupiedSlots) {
        map[b.dateISO].add(s);
      }
    }
    return map;
  }, [bookings]);

  // Booking creation with conflict validation
  const createBooking = useCallback(
    (payload: {
      dateISO: string;
      startTime: string;
      durationMinutes: number;
      slotBlockMinutes: number;
      bookingMode: 'minutes' | 'kaj';
      kajCount: number;
      amount: number;
      customerName: string;
      tailorName: string;
      phone: string;
      paymentMethod: PaymentMethod;
    }): { ok: true; booking: Booking } | { ok: false; error: string } => {
      const neededSlots = getSlotsForRange(payload.startTime, payload.slotBlockMinutes);
      const bookedSet = bookedSlotsByDate[payload.dateISO] || new Set<string>();
      const blockedList = settings.blockedSlots[payload.dateISO] || [];

      if (settings.holidays.includes(payload.dateISO)) {
        return { ok: false, error: 'चुनी गई तारीख़ पर दुकान बंद (छुट्टी) है।' };
      }

      for (const slot of neededSlots) {
        if (bookedSet.has(slot) || blockedList.includes(slot)) {
          return { ok: false, error: 'यह समय अब उपलब्ध नहीं है, कृपया दूसरा समय चुनें।' };
        }
      }

      const newBooking: Booking = {
        id: makeId('bkg'),
        createdAt: new Date().toISOString(),
        dateISO: payload.dateISO,
        startTime: payload.startTime,
        durationMinutes: payload.durationMinutes,
        slotBlockMinutes: payload.slotBlockMinutes,
        occupiedSlots: neededSlots,
        bookingMode: payload.bookingMode,
        kajCount: payload.kajCount,
        amount: Math.round(payload.amount),
        customerName: payload.customerName.trim(),
        tailorName: payload.tailorName.trim(),
        phone: payload.phone.trim(),
        paymentMethod: payload.paymentMethod,
        paid: false,
        status: 'pending',
      };

      setBookings((prev) => [newBooking, ...prev]);
      return { ok: true, booking: newBooking };
    },
    [bookedSlotsByDate, settings.blockedSlots, settings.holidays]
  );

  // Admin: bookings & orders management
  const updateBookingStatus = useCallback((id: string, status: WorkStatus) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status } : b))
    );
  }, []);

  const toggleBookingPaid = useCallback((id: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              paid: !b.paid,
              paidAt: !b.paid ? getTodayISO() : undefined,
            }
          : b
      )
    );
  }, []);

  const updateOrderStatus = useCallback((id: string, status: WorkStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status } : o))
    );
  }, []);

  const toggleOrderPaid = useCallback((id: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
              ...o,
              paid: !o.paid,
              paidAt: !o.paid ? getTodayISO() : undefined,
            }
          : o
      )
    );
  }, []);

  // Admin: Udhari management
  const addUdhari = useCallback(
    (entry: { tailorName: string; phone: string; principal: number; dueDateISO: string; note?: string }) => {
      const next: UdhariEntry = {
        id: makeId('udh'),
        tailorName: entry.tailorName.trim(),
        phone: entry.phone.trim(),
        principal: Math.max(0, Math.round(entry.principal)),
        dueDateISO: entry.dueDateISO,
        note: entry.note?.trim() || '',
        payments: [],
        createdAt: new Date().toISOString(),
      };
      setUdhari((prev) => [next, ...prev]);
    },
    []
  );

  const recordUdhariPayment = useCallback((id: string, amount: number) => {
    const cleanAmt = Math.round(amount);
    if (cleanAmt <= 0) return;
    setUdhari((prev) =>
      prev.map((u) =>
        u.id === id
          ? {
              ...u,
              payments: [
                ...u.payments,
                {
                  id: makeId('pay'),
                  amount: cleanAmt,
                  dateISO: getTodayISO(),
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : u
      )
    );
  }, []);

  const deleteUdhari = useCallback((id: string) => {
    setUdhari((prev) => prev.filter((u) => u.id !== id));
  }, []);

  // Admin: Product / stock management
  const saveProduct = useCallback((product: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.map((p) => (p.id === product.id ? product : p));
      }
      return [product, ...prev];
    });
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((c) => c.productId !== id));
  }, []);

  // Admin: Settings update
  const updateSettings = useCallback((patch: Partial<ShopSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  // Admin Auth with 4-digit PIN (default 7860) + Security Question Reset
  const loginAdmin = useCallback(
    (email: string, password: string): boolean => {
      const ok =
        email.trim().toLowerCase() === adminCreds.email.trim().toLowerCase() &&
        password === adminCreds.password;
      if (ok) setIsAdminLoggedIn(true);
      return ok;
    },
    [adminCreds]
  );

  const loginAdminWithPin = useCallback(
    (pinInput: string): boolean => {
      const cleaned = pinInput.trim();
      const ok = cleaned === adminPin;
      if (ok) setIsAdminLoggedIn(true);
      return ok;
    },
    [adminPin]
  );

  const verifySecurityAnswer = useCallback((answer: string): boolean => {
    const normalized = answer.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!normalized) return false;
    const validKeywords = [
      'मलाई',
      'हारून',
      'हारून मार्केट',
      'हारुन',
      'होडल रोड',
      'malai',
      'harun',
      'haroon',
      'harun market',
      'haroon market',
      'hodal road',
    ];
    return validKeywords.some((kw) => normalized.includes(kw));
  }, []);

  const updateAdminPin = useCallback((newPin: string): boolean => {
    const cleaned = newPin.trim();
    if (!/^\d{4}$/.test(cleaned)) return false;
    setAdminPin(cleaned);
    writeStorage(STORAGE_KEYS.adminPin, cleaned);
    return true;
  }, []);

  const logoutAdmin = useCallback(() => {
    setIsAdminLoggedIn(false);
    setIsPreviewingAsCustomer(false);
  }, []);

  const updateAdminCredentials = useCallback((email: string, password: string) => {
    setAdminCreds({ email: email.trim(), password });
  }, []);

  return {
    products,
    settings,
    bookings,
    orders,
    udhari,
    cart,
    cartCount,
    cartTotal,
    isDarkMode,
    themeMode,
    setThemeMode,
    language,
    setLanguage,
    t,
    isAdminLoggedIn,
    isPreviewingAsCustomer,
    setIsPreviewingAsCustomer,
    adminCreds,
    adminPin,
    bookedSlotsByDate,
    toggleDarkMode,
    updateCartItem,
    removeCartItem,
    clearCart,
    createOrder,
    createBooking,
    updateBookingStatus,
    toggleBookingPaid,
    updateOrderStatus,
    toggleOrderPaid,
    addUdhari,
    recordUdhariPayment,
    deleteUdhari,
    saveProduct,
    deleteProduct,
    updateSettings,
    loginAdmin,
    loginAdminWithPin,
    verifySecurityAnswer,
    updateAdminPin,
    logoutAdmin,
    updateAdminCredentials,
  };
}

export type ShopStore = ReturnType<typeof useShopStore>;
