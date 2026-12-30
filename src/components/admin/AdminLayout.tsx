import React, { useState } from 'react';
import {
  Bell,
  ClipboardList,
  CreditCard,
  ExternalLink,
  FileBox,
  FileSpreadsheet,
  Globe,
  Grid,
  Layers,
  LayoutDashboard,
  LogOut,
  MessageSquareHeart,
  Moon,
  Package,
  Printer,
  Settings,
  Sparkles,
  Sun,
  Truck,
  Users,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { translations } from '../../i18n/translations';
import type { AdminView } from '../../types/jeemko';
import { BrandMark } from '../shared/BrandMark';

interface AdminLayoutProps {
  currentView: AdminView;
  navigateAdmin: (view: AdminView, entityId?: string) => void;
  goPublic: () => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentView,
  navigateAdmin,
  goPublic,
  children,
}) => {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    orders,
    quotes,
    colors,
    reviews,
    darkMode,
    setDarkMode,
    lang,
    setLang,
    signOutAdmin,
  } = useStore();
  const t = translations[lang];
  const [notifOpen, setNotifOpen] = useState(false);

  const atelierNotifs = notifications.filter((n) => n.audience === 'atelier');
  const unreadCount = atelierNotifs.filter((n) => !n.read).length;
  const pendingDeposits = orders.filter((o) => !o.archived && o.paymentStatus === 'to_verify').length;
  const pendingQuotes = quotes.filter((q) => q.status === 'received' || q.status === 'studying').length;
  const lowStockCount = colors.filter((c) => !c.available || c.stockGrams < 400).length;
  const pendingReviews = reviews.filter((r) => r.status === 'pending').length;

  // All 12 sections required by the Cahier des charges
  const navItems: { view: AdminView; label: string; icon: React.ElementType; count?: number }[] = [
    { view: 'dashboard', label: t.admin.dashboard, icon: LayoutDashboard },
    { view: 'catalog', label: t.admin.catalog, icon: Grid },
    { view: 'orders', label: t.admin.orders, icon: ClipboardList, count: pendingDeposits },
    { view: 'quotes', label: t.admin.quotes, icon: FileSpreadsheet, count: pendingQuotes },
    { view: 'production', label: lang === 'fr' ? 'Production' : 'Production', icon: Printer },
    { view: 'filaments', label: lang === 'fr' ? 'Filaments PLA' : 'Filaments', icon: Layers, count: lowStockCount },
    { view: 'stl-files', label: lang === 'fr' ? 'Fichiers STL' : 'STL Files', icon: FileBox },
    { view: 'packs', label: lang === 'fr' ? 'Packs' : 'Packs', icon: Package },
    { view: 'creations', label: lang === 'fr' ? 'Créations clients' : 'Creations', icon: Sparkles },
    { view: 'reviews', label: lang === 'fr' ? 'Avis clients' : 'Reviews', icon: MessageSquareHeart, count: pendingReviews },
    { view: 'notifications', label: t.admin.notifications, icon: Bell, count: unreadCount },
    { view: 'settings', label: t.admin.settings, icon: Settings },
  ];

  const opsItems: { view: AdminView; label: string; icon: React.ElementType }[] = [
    { view: 'clients', label: t.admin.clients, icon: Users },
    { view: 'payments', label: t.admin.payments, icon: CreditCard },
    { view: 'deliveries', label: t.admin.deliveries, icon: Truck },
  ];

  const isActive = (view: AdminView) => {
    if (view === 'orders') return currentView === 'orders' || currentView === 'order-detail';
    if (view === 'quotes') return currentView === 'quotes' || currentView === 'quote-detail';
    return currentView === view;
  };

  return (
    <div className="min-h-screen flex bg-[#F3F5F8] dark:bg-[#080E17] text-jeemko-navy dark:text-slate-100">
      {/* Desktop Dark Navy Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 bg-jeemko-navy text-slate-300 flex-col border-r border-slate-800 sticky top-0 h-screen">
        <div className="h-16 px-5 flex items-center border-b border-slate-800">
          <BrandMark inverted subtitle="Atelier · Admin" />
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.view);
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => navigateAdmin(item.view)}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-jeemko-yellow text-jeemko-navy'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4.5 h-4.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.count ? (
                  <span
                    className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center tabular-nums ${
                      active ? 'bg-jeemko-navy text-white' : 'bg-jeemko-red text-white'
                    }`}
                  >
                    {item.count}
                  </span>
                ) : null}
              </button>
            );
          })}
          <div className="pt-3 mt-3 border-t border-slate-800 space-y-1">
            <p className="px-3.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
              {lang === 'fr' ? 'Suivi' : 'Operations'}
            </p>
            {opsItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.view);
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => navigateAdmin(item.view)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-jeemko-yellow text-jeemko-navy'
                      : 'text-slate-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-1.5">
          <button
            type="button"
            onClick={goPublic}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            {t.nav.publicSite}
          </button>
          <button
            type="button"
            onClick={signOutAdmin}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-950/40 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            {t.admin.logout}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white dark:bg-[#0D1520] border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="lg:hidden">
              <BrandMark compact />
            </span>
            <p className="font-display font-bold text-base sm:text-lg truncate">
              {[...navItems, ...opsItems].find((i) => isActive(i.view))?.label || 'Atelier'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={goPublic}
              className="lg:hidden inline-flex items-center gap-1 px-2.5 h-9 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Site
            </button>

            <button
              type="button"
              onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
              className="inline-flex items-center gap-1 px-2.5 h-9 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold"
            >
              <Globe className="w-3.5 h-3.5" />
              {lang.toUpperCase()}
            </button>

            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="w-9 h-9 rounded-lg inline-flex items-center justify-center border border-slate-200 dark:border-slate-700"
              aria-label="Thème"
            >
              {darkMode ? <Sun className="w-4 h-4 text-jeemko-yellow" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative w-9 h-9 rounded-lg inline-flex items-center justify-center border border-slate-200 dark:border-slate-700"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-jeemko-red text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-700 shadow-xl p-3 space-y-2 z-50">
                  <div className="flex items-center justify-between px-1 pb-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="font-display font-bold text-sm">{t.admin.notifications}</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => markAllNotificationsRead('atelier')}
                        className="text-[11px] font-bold text-jeemko-red hover:underline"
                      >
                        Tout lire
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto space-y-1">
                    {atelierNotifs.slice(0, 8).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                          if (n.link && n.link.space === 'admin') {
                            navigateAdmin(n.link.view as AdminView, n.link.entityId);
                          }
                        }}
                        className={`w-full text-left p-2.5 rounded-xl text-xs transition-colors ${
                          n.read
                            ? 'opacity-65 hover:bg-slate-50 dark:hover:bg-slate-800'
                            : 'bg-amber-50/70 dark:bg-amber-950/30 hover:bg-amber-100/70'
                        }`}
                      >
                        <p className="font-bold">{n.title}</p>
                        <p className="text-slate-600 dark:text-slate-300 mt-0.5">{n.message}</p>
                        <p className="text-[10px] text-slate-400 mt-1 tabular-nums">{n.createdAt}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-7xl w-full mx-auto">
          {children}
        </main>

        {/* Mobile Bottom Tab Bar */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-jeemko-navy text-slate-300 border-t border-slate-800 grid grid-cols-5 px-1">
          {[
            { view: 'dashboard' as AdminView, label: 'Tableau', icon: LayoutDashboard },
            { view: 'orders' as AdminView, label: 'Commandes', icon: ClipboardList, badge: pendingDeposits },
            { view: 'quotes' as AdminView, label: 'Demandes', icon: FileSpreadsheet, badge: pendingQuotes },
            { view: 'catalog' as AdminView, label: 'Catalogue', icon: Grid },
            { view: 'settings' as AdminView, label: 'Réglages', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = isActive(item.view);
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => navigateAdmin(item.view)}
                className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                  active ? 'text-jeemko-yellow' : 'text-slate-400'
                }`}
              >
                <span className="relative">
                  <Icon className="w-5 h-5" />
                  {item.badge ? (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-jeemko-red text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {item.badge}
                    </span>
                  ) : null}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
