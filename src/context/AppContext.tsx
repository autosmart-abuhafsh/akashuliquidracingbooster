import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { SITE_CONFIG, type SiteConfig } from '../config/site';
import { PRODUCTS, type ProductItem } from '../data/products';
import { TRANSLATIONS, type Language, type Translations } from '../i18n/translations';
import {
  DEFAULT_APPS_SCRIPT_CONFIG,
  DEFAULT_APPS_SCRIPT_WEB_APP_URL,
  fetchFromAppsScript,
  generateAgentId,
  generateOrderId,
  mergeRecordsById,
  postToAppsScript,
  type AgentRecord,
  type AppsScriptConfig,
  type OrderRecord,
} from '../utils/appsScriptTemplates';
import {
  DEFAULT_CREDENTIAL_HASHES,
  type AdminCredentialHashes,
} from '../utils/auth';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEYS = {
  theme: 'akashu_theme_v1',
  lang: 'akashu_lang_v1',
  siteConfig: 'akashu_site_config_v1',
  products: 'akashu_products_v1',
  orders: 'akashu_orders_v1',
  agents: 'akashu_agents_v1',
  appsScript: 'akashu_apps_script_v1',
  credHashes: 'akashu_cred_hashes_v1',
};

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota or private browsing fallback
  }
}

export interface CreateOrderInput {
  product: ProductItem;
  quantity: number;
  promoCode?: string;
  customerName: string;
  customerWhatsapp: string;
  customerCity: string;
  customerAddress: string;
  paymentMethod: string;
  notes?: string;
}

export interface CreateAgentInput {
  fullName: string;
  whatsapp: string;
  city: string;
  province: string;
  occupation: string;
  notes?: string;
}

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  t: Translations;
  siteConfig: SiteConfig;
  updateSiteConfig: (next: Partial<SiteConfig>) => void;
  resetSiteConfig: () => void;
  products: ProductItem[];
  updateProduct: (id: string, patch: Partial<ProductItem>) => void;
  addProduct: (product: ProductItem) => void;
  deleteProduct: (id: string) => void;
  resetProducts: () => void;
  orders: OrderRecord[];
  submitOrder: (input: CreateOrderInput) => Promise<OrderRecord>;
  updateOrderStatus: (id: string, status: OrderRecord['status']) => void;
  deleteOrder: (id: string) => void;
  agents: AgentRecord[];
  submitAgentRegistration: (input: CreateAgentInput) => Promise<AgentRecord>;
  updateAgentStatus: (id: string, status: AgentRecord['status']) => void;
  deleteAgent: (id: string) => void;
  appsScriptConfig: AppsScriptConfig;
  updateAppsScriptConfig: (patch: Partial<AppsScriptConfig>) => void;
  syncFromSheet: () => Promise<{ ok: boolean; message: string }>;
  isSyncingSheet: boolean;
  lastSheetSyncAt: string | null;
  lastSheetSyncStatus: 'idle' | 'ok' | 'error';
  lastSheetSyncMessage: string;
  credHashes: AdminCredentialHashes;
  updateCredHashes: (next: AdminCredentialHashes) => void;
  resetCredHashes: () => void;
  isAdminAuthenticated: boolean;
  setAdminAuthenticated: (val: boolean) => void;
  adminLoginOpen: boolean;
  openAdminLogin: () => void;
  closeAdminLogin: () => void;
  adminDashboardOpen: boolean;
  openAdminDashboard: () => void;
  closeAdminDashboard: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.lang);
      return saved === 'en' ? 'en' : 'id';
    } catch {
      return 'id';
    }
  });

  const [siteConfig, setSiteConfig] = useState<SiteConfig>(() => ({
    ...SITE_CONFIG,
    ...readJsonStorage<Partial<SiteConfig>>(STORAGE_KEYS.siteConfig, {}),
  }));

  const [products, setProducts] = useState<ProductItem[]>(() => {
    const saved = readJsonStorage<ProductItem[] | null>(STORAGE_KEYS.products, null);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return PRODUCTS;
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readJsonStorage<OrderRecord[]>(STORAGE_KEYS.orders, []),
  );

  const [agents, setAgents] = useState<AgentRecord[]>(() =>
    readJsonStorage<AgentRecord[]>(STORAGE_KEYS.agents, []),
  );

  const [appsScriptConfig, setAppsScriptConfig] = useState<AppsScriptConfig>(() => {
    const saved = readJsonStorage<Partial<AppsScriptConfig>>(STORAGE_KEYS.appsScript, {});
    const resolvedUrl =
      typeof saved.webAppUrl === 'string' && saved.webAppUrl.trim()
        ? saved.webAppUrl.trim()
        : DEFAULT_APPS_SCRIPT_WEB_APP_URL;
    return {
      ...DEFAULT_APPS_SCRIPT_CONFIG,
      ...saved,
      webAppUrl: resolvedUrl,
    };
  });

  const [credHashes, setCredHashes] = useState<AdminCredentialHashes>(() => ({
    ...DEFAULT_CREDENTIAL_HASHES,
    ...readJsonStorage<Partial<AdminCredentialHashes>>(STORAGE_KEYS.credHashes, {}),
  }));

  const [isSyncingSheet, setIsSyncingSheet] = useState(false);
  const [lastSheetSyncAt, setLastSheetSyncAt] = useState<string | null>(null);
  const [lastSheetSyncStatus, setLastSheetSyncStatus] = useState<'idle' | 'ok' | 'error'>('idle');
  const [lastSheetSyncMessage, setLastSheetSyncMessage] = useState('');

  // Keep admin authentication strictly in React memory (never persisted to localStorage)
  const [isAdminAuthenticated, setAdminAuthenticated] = useState(false);
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [adminDashboardOpen, setAdminDashboardOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEYS.lang, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const syncFromSheet = useCallback(async (): Promise<{ ok: boolean; message: string }> => {
    const url = appsScriptConfig.webAppUrl.trim();
    if (!url) {
      return { ok: false, message: 'URL Google Apps Script belum diatur.' };
    }
    setIsSyncingSheet(true);
    try {
      const res = await fetchFromAppsScript(url);
      if (res.ok) {
        setOrders((prev) => {
          const merged = mergeRecordsById(res.orders, prev);
          writeJsonStorage(STORAGE_KEYS.orders, merged);
          return merged;
        });
        setAgents((prev) => {
          const merged = mergeRecordsById(res.agents, prev);
          writeJsonStorage(STORAGE_KEYS.agents, merged);
          return merged;
        });
        if (res.settingsPatch) {
          const allowedKeys: (keyof SiteConfig)[] = [
            'brandName',
            'tagline',
            'brandAcronym',
            'ownerName',
            'ownerRole',
            'whatsappDisplay',
            'whatsappNumber',
            'lemigasCode',
            'youtubeShortsUrl',
            'youtubeEmbedUrl',
            'disclaimer',
          ];
          const filtered: Partial<SiteConfig> = {};
          for (const key of allowedKeys) {
            const val = res.settingsPatch[key];
            if (typeof val === 'string' && val.trim()) {
              filtered[key] = val.trim();
            }
          }
          if (Object.keys(filtered).length > 0) {
            setSiteConfig((prev) => {
              const next = { ...prev, ...filtered };
              writeJsonStorage(STORAGE_KEYS.siteConfig, next);
              return next;
            });
          }
        }
        setLastSheetSyncAt(res.fetchedAt);
        setLastSheetSyncStatus('ok');
        setLastSheetSyncMessage(res.message);
        if (res.spreadsheetName && res.spreadsheetName !== appsScriptConfig.spreadsheetName) {
          setAppsScriptConfig((prev) => {
            const next = { ...prev, spreadsheetName: res.spreadsheetName! };
            writeJsonStorage(STORAGE_KEYS.appsScript, next);
            return next;
          });
        }
        return { ok: true, message: res.message };
      }
      setLastSheetSyncStatus('error');
      setLastSheetSyncMessage(res.message);
      return { ok: false, message: res.message };
    } finally {
      setIsSyncingSheet(false);
    }
  }, [appsScriptConfig.spreadsheetName, appsScriptConfig.webAppUrl]);

  // Initial sync on load so every device (HP, laptop, PC) pulls live Google Sheet data
  useEffect(() => {
    void syncFromSheet();
  }, [syncFromSheet]);

  // Refresh when tab regains focus
  useEffect(() => {
    const onFocus = () => {
      if (document.visibilityState === 'visible') {
        void syncFromSheet();
      }
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [syncFromSheet]);

  // Live polling every 15s while Admin Dashboard is open
  useEffect(() => {
    if (!adminDashboardOpen || !isAdminAuthenticated) return;
    void syncFromSheet();
    const timer = window.setInterval(() => {
      void syncFromSheet();
    }, 15000);
    return () => window.clearInterval(timer);
  }, [adminDashboardOpen, isAdminAuthenticated, syncFromSheet]);

  const updateSiteConfig = useCallback(
    (patch: Partial<SiteConfig>) => {
      setSiteConfig((prev) => {
        const next = { ...prev, ...patch };
        writeJsonStorage(STORAGE_KEYS.siteConfig, next);
        if (appsScriptConfig.webAppUrl) {
          void postToAppsScript(appsScriptConfig.webAppUrl, 'sync_settings', {
            settings: next,
          });
        }
        return next;
      });
    },
    [appsScriptConfig.webAppUrl],
  );

  const resetSiteConfig = useCallback(() => {
    setSiteConfig(SITE_CONFIG);
    try {
      localStorage.removeItem(STORAGE_KEYS.siteConfig);
    } catch {
      // ignore
    }
    if (appsScriptConfig.webAppUrl) {
      void postToAppsScript(appsScriptConfig.webAppUrl, 'sync_settings', {
        settings: SITE_CONFIG,
      });
    }
  }, [appsScriptConfig.webAppUrl]);

  const updateProduct = useCallback(
    (id: string, patch: Partial<ProductItem>) => {
      setProducts((prev) => {
        const next = prev.map((item) => (item.id === id ? { ...item, ...patch } : item));
        writeJsonStorage(STORAGE_KEYS.products, next);
        if (appsScriptConfig.webAppUrl) {
          void postToAppsScript(appsScriptConfig.webAppUrl, 'sync_products', {
            products: next,
          });
        }
        return next;
      });
    },
    [appsScriptConfig.webAppUrl],
  );

  const addProduct = useCallback(
    (product: ProductItem) => {
      setProducts((prev) => {
        const next = [...prev, product];
        writeJsonStorage(STORAGE_KEYS.products, next);
        if (appsScriptConfig.webAppUrl) {
          void postToAppsScript(appsScriptConfig.webAppUrl, 'sync_products', {
            products: next,
          });
        }
        return next;
      });
    },
    [appsScriptConfig.webAppUrl],
  );

  const deleteProduct = useCallback(
    (id: string) => {
      setProducts((prev) => {
        const next = prev.filter((item) => item.id !== id);
        writeJsonStorage(STORAGE_KEYS.products, next);
        if (appsScriptConfig.webAppUrl) {
          void postToAppsScript(appsScriptConfig.webAppUrl, 'sync_products', {
            products: next,
          });
        }
        return next;
      });
    },
    [appsScriptConfig.webAppUrl],
  );

  const resetProducts = useCallback(() => {
    setProducts(PRODUCTS);
    try {
      localStorage.removeItem(STORAGE_KEYS.products);
    } catch {
      // ignore
    }
    if (appsScriptConfig.webAppUrl) {
      void postToAppsScript(appsScriptConfig.webAppUrl, 'sync_products', {
        products: PRODUCTS,
      });
    }
  }, [appsScriptConfig.webAppUrl]);

  const updateAppsScriptConfig = useCallback((patch: Partial<AppsScriptConfig>) => {
    setAppsScriptConfig((prev) => {
      const next = { ...prev, ...patch };
      writeJsonStorage(STORAGE_KEYS.appsScript, next);
      return next;
    });
  }, []);

  const updateCredHashes = useCallback((next: AdminCredentialHashes) => {
    setCredHashes(next);
    writeJsonStorage(STORAGE_KEYS.credHashes, next);
  }, []);

  const resetCredHashes = useCallback(() => {
    setCredHashes(DEFAULT_CREDENTIAL_HASHES);
    try {
      localStorage.removeItem(STORAGE_KEYS.credHashes);
    } catch {
      // ignore
    }
  }, []);

  const submitOrder = useCallback(
    async (input: CreateOrderInput): Promise<OrderRecord> => {
      const qty = Math.max(1, Math.floor(input.quantity));
      const baseRecord: OrderRecord = {
        id: generateOrderId(),
        createdAt: new Date().toISOString(),
        productId: input.product.id,
        productName: input.product.name,
        unitPrice: input.product.currentPrice,
        quantity: qty,
        subtotal: input.product.currentPrice * qty,
        promoCode: input.promoCode || '',
        customerName: input.customerName.trim(),
        customerWhatsapp: input.customerWhatsapp.trim(),
        customerCity: input.customerCity.trim(),
        customerAddress: input.customerAddress.trim(),
        paymentMethod: input.paymentMethod.trim() || 'Transfer / Konfirmasi WA',
        notes: input.notes?.trim() || '',
        status: 'Baru',
        sheetSyncStatus: 'queued',
        sheetSyncNote: '',
      };

      let finalRecord = baseRecord;

      if (appsScriptConfig.autoSyncOnOrder) {
        const result = await postToAppsScript(
          appsScriptConfig.webAppUrl,
          'create_order',
          baseRecord as unknown as Record<string, unknown>,
        );
        finalRecord = {
          ...baseRecord,
          sheetSyncStatus: result.status,
          sheetSyncNote: result.message,
        };
      }

      setOrders((prev) => {
        const next = [finalRecord, ...prev];
        writeJsonStorage(STORAGE_KEYS.orders, next);
        return next;
      });

      return finalRecord;
    },
    [appsScriptConfig.autoSyncOnOrder, appsScriptConfig.webAppUrl],
  );

  const updateOrderStatus = useCallback(
    (id: string, status: OrderRecord['status']) => {
      setOrders((prev) => {
        const next = prev.map((o) => (o.id === id ? { ...o, status } : o));
        writeJsonStorage(STORAGE_KEYS.orders, next);
        return next;
      });
      if (appsScriptConfig.webAppUrl) {
        void postToAppsScript(appsScriptConfig.webAppUrl, 'update_order_status', {
          id,
          status,
        });
      }
    },
    [appsScriptConfig.webAppUrl],
  );

  const deleteOrder = useCallback(
    (id: string) => {
      setOrders((prev) => {
        const next = prev.filter((o) => o.id !== id);
        writeJsonStorage(STORAGE_KEYS.orders, next);
        return next;
      });
      if (appsScriptConfig.webAppUrl) {
        void postToAppsScript(appsScriptConfig.webAppUrl, 'delete_order', { id });
      }
    },
    [appsScriptConfig.webAppUrl],
  );

  const submitAgentRegistration = useCallback(
    async (input: CreateAgentInput): Promise<AgentRecord> => {
      const baseRecord: AgentRecord = {
        id: generateAgentId(),
        createdAt: new Date().toISOString(),
        fullName: input.fullName.trim(),
        whatsapp: input.whatsapp.trim(),
        city: input.city.trim(),
        province: input.province.trim(),
        occupation: input.occupation.trim(),
        notes: input.notes?.trim() || '',
        status: 'Baru',
        sheetSyncStatus: 'queued',
        sheetSyncNote: '',
      };

      let finalRecord = baseRecord;

      if (appsScriptConfig.autoSyncOnAgent) {
        const result = await postToAppsScript(
          appsScriptConfig.webAppUrl,
          'create_agent',
          baseRecord as unknown as Record<string, unknown>,
        );
        finalRecord = {
          ...baseRecord,
          sheetSyncStatus: result.status,
          sheetSyncNote: result.message,
        };
      }

      setAgents((prev) => {
        const next = [finalRecord, ...prev];
        writeJsonStorage(STORAGE_KEYS.agents, next);
        return next;
      });

      return finalRecord;
    },
    [appsScriptConfig.autoSyncOnAgent, appsScriptConfig.webAppUrl],
  );

  const updateAgentStatus = useCallback(
    (id: string, status: AgentRecord['status']) => {
      setAgents((prev) => {
        const next = prev.map((a) => (a.id === id ? { ...a, status } : a));
        writeJsonStorage(STORAGE_KEYS.agents, next);
        return next;
      });
      if (appsScriptConfig.webAppUrl) {
        void postToAppsScript(appsScriptConfig.webAppUrl, 'update_agent_status', {
          id,
          status,
        });
      }
    },
    [appsScriptConfig.webAppUrl],
  );

  const deleteAgent = useCallback(
    (id: string) => {
      setAgents((prev) => {
        const next = prev.filter((a) => a.id !== id);
        writeJsonStorage(STORAGE_KEYS.agents, next);
        return next;
      });
      if (appsScriptConfig.webAppUrl) {
        void postToAppsScript(appsScriptConfig.webAppUrl, 'delete_agent', { id });
      }
    },
    [appsScriptConfig.webAppUrl],
  );

  const openAdminLogin = useCallback(() => {
    if (isAdminAuthenticated) {
      setAdminDashboardOpen(true);
    } else {
      setAdminLoginOpen(true);
    }
  }, [isAdminAuthenticated]);

  const closeAdminLogin = useCallback(() => setAdminLoginOpen(false), []);
  const openAdminDashboard = useCallback(() => setAdminDashboardOpen(true), []);
  const closeAdminDashboard = useCallback(() => setAdminDashboardOpen(false), []);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        lang,
        setLang,
        t: TRANSLATIONS[lang],
        siteConfig,
        updateSiteConfig,
        resetSiteConfig,
        products,
        updateProduct,
        addProduct,
        deleteProduct,
        resetProducts,
        orders,
        submitOrder,
        updateOrderStatus,
        deleteOrder,
        agents,
        submitAgentRegistration,
        updateAgentStatus,
        deleteAgent,
        appsScriptConfig,
        updateAppsScriptConfig,
        syncFromSheet,
        isSyncingSheet,
        lastSheetSyncAt,
        lastSheetSyncStatus,
        lastSheetSyncMessage,
        credHashes,
        updateCredHashes,
        resetCredHashes,
        isAdminAuthenticated,
        setAdminAuthenticated,
        adminLoginOpen,
        openAdminLogin,
        closeAdminLogin,
        adminDashboardOpen,
        openAdminDashboard,
        closeAdminDashboard,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return ctx;
}
