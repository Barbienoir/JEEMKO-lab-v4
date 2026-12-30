import React, { useEffect, useState } from 'react';
import {
  Bell,
  Box,
  Grid,
  Heart,
  HelpCircle,
  Home,
  Menu,
  MessageCircle,
  Moon,
  PackageSearch,
  Search,
  Sun,
  User,
  Wrench,
  X,
  Globe,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { translations } from '../../i18n/translations';
import type { ClientView } from '../../types/jeemko';
import { buildWhatsappUrl } from '../../utils/format';
import { BrandMark } from '../shared/BrandMark';
import { BrandMotif } from '../shared/BrandMotif';
import { CartIcon } from '../shared/CartIcon';

interface ClientLayoutProps {
  currentView: ClientView;
  navigate: (view: ClientView, params?: Record<string, string>) => void;
  goAdmin: () => void;
  children: React.ReactNode;
}

export const ClientLayout: React.FC<ClientLayoutProps> = ({
  currentView,
  navigate,
  goAdmin,
  children,
}) => {
  const {
    cart,
    favorites,
    notifications,
    settings,
    darkMode,
    setDarkMode,
    lang,
    setLang,
    currentAccountId,
    accounts,
  } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setScrollProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [currentView]);

  const t = translations[lang];
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const unreadClientNotifs = notifications.filter((n) => n.audience === 'client' && !n.read).length;
  const activeAccount = currentAccountId ? accounts.find((a) => a.id === currentAccountId) : null;

  const isNavActive = (view: ClientView) => {
    if (view === 'home') return currentView === 'home';
    if (view === 'catalog') return currentView === 'catalog' || currentView === 'product';
    if (view === 'studio') return currentView === 'studio';
    if (view === 'custom') return currentView === 'custom';
    if (view === 'track-search')
      return currentView === 'track-search' || currentView === 'track-detail' || currentView === 'quote-detail';
    return currentView === view;
  };

  const navTo = (view: ClientView, params?: Record<string, string>) => {
    setMenuOpen(false);
    navigate(view, params);
  };

  return (
    <div className="min-h-screen flex flex-col bg-jeemko-ice dark:bg-[#080E17] text-jeemko-navy dark:text-slate-100 transition-colors">
      {/* Desktop / Mobile Top Header */}
      <header className="no-print sticky top-0 z-40 h-16 bg-white/95 dark:bg-jeemko-navy/95 border-b border-jeemko-stone/80 dark:border-slate-800 backdrop-blur-sm">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-[2.5px] bg-gradient-to-r from-jeemko-yellow via-jeemko-gold-brown to-jeemko-red origin-left transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
        <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
          {/* Zone 1: Brand (compact on mobile so right controls never clip) */}
          <button
            type="button"
            onClick={() => navTo('home')}
            className="jeemko-tag-interactive flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-jeemko-yellow rounded-lg"
            aria-label="Accueil Jeemko Lab"
          >
            <span className="sm:hidden">
              <BrandMark size="sm" />
            </span>
            <span className="hidden sm:inline-flex xl:hidden">
              <BrandMark size="sm" />
            </span>
            <span className="hidden xl:inline-flex">
              <BrandMark subtitle={t.brandTagline} />
            </span>
          </button>

          {/* Zone 2: Clean typographic navigation (Desktop lg+) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2 min-w-0" aria-label="Navigation principale">
            {(
              [
                ['home', t.nav.home],
                ['catalog', t.nav.catalog],
                ['studio', lang === 'fr' ? 'Studio 3D' : '3D Studio'],
                ['custom', t.nav.custom],
                ['track-search', t.nav.track],
              ] as [ClientView, string][]
            ).map(([view, label]) => {
              const active = isNavActive(view);
              return (
                <button
                  key={view}
                  type="button"
                  onClick={() => navTo(view)}
                  className={`relative px-2.5 xl:px-3 py-2 text-[13px] xl:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors rounded-lg ${
                    active
                      ? 'text-jeemko-navy dark:text-jeemko-yellow'
                      : 'text-slate-600 dark:text-slate-300 hover:text-jeemko-navy dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
                  }`}
                >
                  {label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2.5 bottom-0.5 h-[2.5px] rounded-full bg-jeemko-yellow"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Compact, always-visible responsive actions */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => navTo('catalog', { focusSearch: '1' })}
              className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
              aria-label={t.common.search}
              title={t.common.search}
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Language Toggle (FR / EN) — always visible on mobile & desktop */}
            <button
              type="button"
              onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
              className="inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 h-9 rounded-lg text-[11px] sm:text-xs font-extrabold text-jeemko-navy dark:text-slate-100 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              title={lang === 'fr' ? 'Passer en anglais' : 'Switch to French'}
              aria-label={lang === 'fr' ? 'Passer en anglais' : 'Switch to French'}
            >
              <Globe className="w-3.5 h-3.5 hidden sm:inline" />
              {lang.toUpperCase()}
            </button>

            {/* Light / Dark Mode Toggle — always visible on mobile & desktop */}
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
              aria-label={darkMode ? t.common.lightMode : t.common.darkMode}
              title={darkMode ? t.common.lightMode : t.common.darkMode}
            >
              {darkMode ? <Sun className="w-4 h-4 text-jeemko-yellow" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => navTo('notifications')}
              className="hidden sm:inline-flex relative items-center justify-center w-9 h-9 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadClientNotifs > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-jeemko-red text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadClientNotifs}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navTo('favorites')}
              className="hidden lg:inline-flex relative items-center justify-center w-9 h-9 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
              aria-label={`${t.nav.favorites} (${favorites.length})`}
              title={`${t.nav.favorites} (${favorites.length})`}
            >
              <Heart className={`w-4 h-4 ${favorites.length > 0 ? 'text-jeemko-red fill-jeemko-red/15' : ''}`} />
              {favorites.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-jeemko-red text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {favorites.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navTo('account')}
              className="hidden xl:inline-flex items-center justify-center gap-1.5 px-2.5 h-9 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              title={activeAccount ? activeAccount.name : t.nav.account}
            >
              <User className="w-4 h-4" />
              <span>{activeAccount ? activeAccount.name.split(' ')[0] : t.nav.account}</span>
            </button>

            {/* Compact Icon Cart Button with Floating Count Badge */}
            <button
              type="button"
              onClick={() => navTo('cart')}
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy font-bold transition-all active:scale-95 shrink-0"
              aria-label={`${t.nav.cart} (${cartCount})`}
              title={`${t.nav.cart} (${cartCount})`}
            >
              <CartIcon className="w-[19px] h-[19px]" />
              {cartCount > 0 && (
                <span
                  key={cartCount}
                  className="animate-jeemko-pop absolute -top-1.5 -right-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-jeemko-navy text-white ring-2 ring-white dark:ring-jeemko-navy text-[10px] font-extrabold tabular-nums"
                >
                  {cartCount}
                </span>
              )}
            </button>

            {/* Menu Burger Button — always clearly visible on far right */}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-jeemko-navy dark:text-white border border-slate-200 dark:border-slate-700 hover:bg-slate-200/80 dark:hover:bg-slate-700 transition-colors shrink-0"
              aria-label="Ouvrir le menu"
              title="Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 lg:pb-0">
        <div key={currentView} className="animate-jeemko-page">
          {children}
        </div>
      </main>

      {/* Dark Navy Footer */}
      <footer className="no-print relative overflow-hidden bg-jeemko-navy text-slate-300 mt-14 border-t border-slate-800">
        <div className="absolute -inset-6 pointer-events-none animate-jeemko-motif-drift">
          <BrandMotif pattern="outline" tone="dark" opacity={0.7} />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <BrandMark inverted subtitle={t.brandTagline} />
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              {lang === 'fr'
                ? 'Atelier d’impression 3D sur mesure à Dakar. Objets personnalisés, fichiers STL et lots pour entreprises et écoles.'
                : 'Custom 3D printing workshop in Dakar. Personalized gifts, STL printing, and B2B/school batches.'}
            </p>
            <p className="text-xs text-slate-400 tabular-nums">
              {settings.pickupAddress} · +221 {settings.whatsappPhone}
            </p>
          </div>

          <div>
            <h4 className="font-display text-white font-semibold text-sm mb-3">
              {lang === 'fr' ? 'Boutique & création' : 'Shop & create'}
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button type="button" onClick={() => navTo('catalog')} className="hover:text-jeemko-yellow transition-colors">
                  {t.nav.catalog}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navTo('studio')} className="hover:text-jeemko-yellow transition-colors">
                  {t.nav.studio}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navTo('custom', { tab: 'stl' })} className="hover:text-jeemko-yellow transition-colors">
                  {lang === 'fr' ? 'Importer un fichier STL' : 'Upload STL file'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navTo('custom', { tab: 'photo' })} className="hover:text-jeemko-yellow transition-colors">
                  {lang === 'fr' ? 'Partir d’une photo' : 'Start from a photo'}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-white font-semibold text-sm mb-3">
              {lang === 'fr' ? 'Aide & suivi' : 'Help & tracking'}
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button type="button" onClick={() => navTo('track-search')} className="hover:text-jeemko-yellow transition-colors">
                  {lang === 'fr' ? 'Retrouver ma commande' : 'Track my order'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navTo('help')} className="hover:text-jeemko-yellow transition-colors">
                  {lang === 'fr' ? 'FAQ & livraison' : 'FAQ & delivery'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navTo('contact')} className="hover:text-jeemko-yellow transition-colors">
                  {lang === 'fr' ? 'Contact atelier' : 'Contact'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navTo('account')} className="hover:text-jeemko-yellow transition-colors">
                  {t.nav.account}
                </button>
              </li>
              <li>
                <button type="button" onClick={goAdmin} className="inline-flex items-center gap-1.5 text-jeemko-yellow hover:underline font-medium">
                  <Wrench className="w-3.5 h-3.5" />
                  {lang === 'fr' ? 'Espace Atelier (Admin)' : 'Workshop Admin'}
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-display text-white font-semibold text-sm">
              {lang === 'fr' ? 'Une question rapide ?' : 'Need help fast?'}
            </h4>
            <p className="text-sm text-slate-400">
              {lang === 'fr'
                ? 'Écrivez directement à l’atelier pour un devis, un délai ou un fichier.'
                : 'Message the workshop directly for a quote, lead time, or file check.'}
            </p>
            <a
              href={buildWhatsappUrl(settings.whatsappPhone, 'Bonjour Jeemko Lab, j’ai une question pour une impression 3D.')}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              {t.common.whatsapp}
            </a>
            <p className="text-[11px] text-slate-500">
              {settings.email}
            </p>
          </div>
        </div>
        <div className="border-t border-slate-800/80 py-4 px-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} {settings.displayName} · {settings.pickupAddress} · {t.common.demoPaymentNote}
        </div>
      </footer>

      {/* Floating WhatsApp CTA (desktop) */}
      <a
        href={buildWhatsappUrl(settings.whatsappPhone, 'Bonjour Jeemko Lab, je souhaite personnaliser un objet 3D.')}
        target="_blank"
        rel="noreferrer"
        className="no-print hidden lg:inline-flex fixed bottom-6 left-6 z-30 items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold shadow-lg transition-transform hover:-translate-y-0.5"
        aria-label={t.common.whatsapp}
      >
        <MessageCircle className="w-4.5 h-4.5" />
        WhatsApp
      </a>

      {/* Mobile Bottom Tab Bar (compact <= 64px) */}
      <nav
        className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-white dark:bg-[#0D1520] border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 px-1"
        aria-label="Navigation mobile"
      >
        {(
          [
            { view: 'home' as ClientView, label: t.nav.home, icon: Home },
            { view: 'catalog' as ClientView, label: t.nav.catalog, icon: Grid },
            { view: 'studio' as ClientView, label: 'Studio', icon: Box },
            { view: 'favorites' as ClientView, label: t.nav.favorites, icon: Heart, dot: favorites.length > 0 },
            { view: 'cart' as ClientView, label: t.nav.cart, icon: CartIcon, badge: cartCount },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = isNavActive(item.view);
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => navTo(item.view)}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                active
                  ? 'text-jeemko-red dark:text-jeemko-yellow'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <span className="relative">
                <Icon className="w-5 h-5" />
                {'badge' in item && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-jeemko-yellow text-jeemko-navy text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {item.badge}
                  </span>
                )}
                {'dot' in item && item.dot && (
                  <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-jeemko-red" />
                )}
              </span>
              <span className="truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Slide-over Menu Drawer */}
      {menuOpen && (
        <div className="no-print fixed inset-0 z-50 flex justify-end">
          <button
            type="button"
            className="absolute inset-0 bg-jeemko-navy/60"
            onClick={() => setMenuOpen(false)}
            aria-label="Fermer le menu"
          />
          <div className="relative w-full max-w-xs h-full bg-white dark:bg-[#0D1520] shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 dark:border-slate-800">
              <BrandMark compact />
              <span className="font-display font-bold text-base">Menu</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="w-9 h-9 rounded-lg inline-flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {(
                [
                  ['home', t.nav.home, Home],
                  ['catalog', t.nav.catalog, Grid],
                  ['studio', t.nav.studio, Box],
                  ['custom', t.nav.custom, Sparkles],
                  ['track-search', lang === 'fr' ? 'Retrouver ma commande' : 'Track my order', PackageSearch],
                  ['favorites', `${t.nav.favorites} (${favorites.length})`, Heart],
                  ['account', activeAccount ? activeAccount.name : t.nav.account, User],
                  ['notifications', `${t.admin.notifications}${unreadClientNotifs ? ` (${unreadClientNotifs})` : ''}`, Bell],
                  ['help', lang === 'fr' ? 'Aide & FAQ' : 'Help & FAQ', HelpCircle],
                  ['contact', lang === 'fr' ? 'Contact' : 'Contact', MessageCircle],
                ] as [ClientView, string, React.ElementType][]
              ).map(([view, label, Icon]) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => navTo(view)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isNavActive(view)
                      ? 'bg-jeemko-navy text-white dark:bg-jeemko-yellow dark:text-jeemko-navy'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5 shrink-0" />
                  <span>{label}</span>
                </button>
              ))}

              <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 px-1">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setDarkMode(!darkMode)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    {darkMode ? <Sun className="w-4 h-4 text-jeemko-yellow" /> : <Moon className="w-4 h-4" />}
                    {darkMode ? t.common.lightMode : t.common.darkMode}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
                  >
                    <Globe className="w-4 h-4" />
                    {lang.toUpperCase()}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    goAdmin();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-jeemko-navy dark:bg-slate-800 text-jeemko-yellow text-sm font-bold hover:opacity-95 transition-opacity"
                >
                  <Wrench className="w-4 h-4" />
                  {lang === 'fr' ? 'Ouvrir l’Espace Atelier' : 'Open Workshop Admin'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
