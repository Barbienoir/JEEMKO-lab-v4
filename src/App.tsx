/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import type { AdminView, ClientView } from './types/jeemko';
import { ToastContainer } from './components/shared/ToastContainer';
import { IntroAnimation } from './components/shared/IntroAnimation';

// Client views
import { ClientLayout } from './components/client/ClientLayout';
import { HomePage } from './components/client/HomePage';
import { CatalogPage } from './components/client/CatalogPage';
import { ProductDetailPage } from './components/client/ProductDetailPage';
import { StudioPage } from './components/client/StudioPage';
import { CustomRequestPage } from './components/client/CustomRequestPage';
import {
  CartPage,
  ConfirmationPage,
  DeliveryPage,
  PaymentPage,
} from './components/client/CheckoutPages';
import { ReceiptPage } from './components/client/ReceiptPage';
import {
  ClientQuoteDetailPage,
  TrackDetailPage,
  TrackSearchPage,
} from './components/client/TrackingPages';
import {
  AccountPage,
  ContactPage,
  FavoritesPage,
  HelpPage,
  NotFoundPage,
  NotificationsPage,
} from './components/client/SecondaryPages';

// Admin views
import { AdminLoginPage } from './components/admin/AdminLoginPage';
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminOrders } from './components/admin/AdminOrders';
import { AdminOrderDetail } from './components/admin/AdminOrderDetail';
import { AdminQuotes } from './components/admin/AdminQuotes';
import { AdminCatalog } from './components/admin/AdminCatalog';
import {
  AdminClients,
  AdminDeliveries,
  AdminPayments,
} from './components/admin/AdminOperations';
import { AdminSettings } from './components/admin/AdminSettings';
import {
  AdminCreations,
  AdminFilaments,
  AdminNotifications,
  AdminPacks,
  AdminProduction,
  AdminReviews,
  AdminStlFiles,
} from './components/admin/AdminExtraSections';

interface RouteState {
  space: 'client' | 'admin';
  clientView: ClientView;
  adminView: AdminView;
  params: Record<string, string>;
}

function parseHash(): RouteState {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [pathPart, queryPart] = raw.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const params: Record<string, string> = {};

  if (queryPart) {
    const sp = new URLSearchParams(queryPart);
    sp.forEach((v, k) => {
      params[k] = v;
    });
  }

  if (segments[0] === 'admin' || segments[0] === 'atelier') {
    const sub = segments[1] || 'dashboard';
    if (sub === 'commandes' && segments[2]) {
      return { space: 'admin', clientView: 'home', adminView: 'order-detail', params: { code: segments[2] } };
    }
    if (sub === 'commandes') return { space: 'admin', clientView: 'home', adminView: 'orders', params };
    if (sub === 'devis' && segments[2]) {
      return { space: 'admin', clientView: 'home', adminView: 'quote-detail', params: { code: segments[2] } };
    }
    if (sub === 'devis') return { space: 'admin', clientView: 'home', adminView: 'quotes', params };
    if (sub === 'catalogue') return { space: 'admin', clientView: 'home', adminView: 'catalog', params };
    if (sub === 'production') return { space: 'admin', clientView: 'home', adminView: 'production', params };
    if (sub === 'filaments') return { space: 'admin', clientView: 'home', adminView: 'filaments', params };
    if (sub === 'notifications') return { space: 'admin', clientView: 'home', adminView: 'notifications', params };
    if (sub === 'stl') return { space: 'admin', clientView: 'home', adminView: 'stl-files', params };
    if (sub === 'packs') return { space: 'admin', clientView: 'home', adminView: 'packs', params };
    if (sub === 'creations') return { space: 'admin', clientView: 'home', adminView: 'creations', params };
    if (sub === 'avis') return { space: 'admin', clientView: 'home', adminView: 'reviews', params };
    if (sub === 'clients') return { space: 'admin', clientView: 'home', adminView: 'clients', params };
    if (sub === 'paiements') return { space: 'admin', clientView: 'home', adminView: 'payments', params };
    if (sub === 'livraisons') return { space: 'admin', clientView: 'home', adminView: 'deliveries', params };
    if (sub === 'parametres') return { space: 'admin', clientView: 'home', adminView: 'settings', params };
    return { space: 'admin', clientView: 'home', adminView: 'dashboard', params };
  }

  const head = segments[0] || '';
  if (!head) return { space: 'client', clientView: 'home', adminView: 'dashboard', params };
  if (head === 'catalogue') return { space: 'client', clientView: 'catalog', adminView: 'dashboard', params };
  if (head === 'produit' && segments[1]) {
    return { space: 'client', clientView: 'product', adminView: 'dashboard', params: { ...params, id: segments[1] } };
  }
  if (head === 'studio') return { space: 'client', clientView: 'studio', adminView: 'dashboard', params };
  if (head === 'sur-mesure') return { space: 'client', clientView: 'custom', adminView: 'dashboard', params };
  if (head === 'favoris') return { space: 'client', clientView: 'favorites', adminView: 'dashboard', params };
  if (head === 'panier') return { space: 'client', clientView: 'cart', adminView: 'dashboard', params };
  if (head === 'livraison') return { space: 'client', clientView: 'delivery', adminView: 'dashboard', params };
  if (head === 'paiement') return { space: 'client', clientView: 'payment', adminView: 'dashboard', params };
  if (head === 'confirmation' && segments[1]) {
    return { space: 'client', clientView: 'confirmation', adminView: 'dashboard', params: { ...params, code: segments[1] } };
  }
  if (head === 'recu' && segments[1]) {
    return { space: 'client', clientView: 'receipt', adminView: 'dashboard', params: { ...params, code: segments[1] } };
  }
  if (head === 'suivi' && segments[1]) {
    return { space: 'client', clientView: 'track-detail', adminView: 'dashboard', params: { ...params, code: segments[1] } };
  }
  if (head === 'suivi') return { space: 'client', clientView: 'track-search', adminView: 'dashboard', params };
  if (head === 'devis' && segments[1]) {
    return { space: 'client', clientView: 'quote-detail', adminView: 'dashboard', params: { ...params, code: segments[1] } };
  }
  if (head === 'compte') return { space: 'client', clientView: 'account', adminView: 'dashboard', params };
  if (head === 'notifications') return { space: 'client', clientView: 'notifications', adminView: 'dashboard', params };
  if (head === 'aide') return { space: 'client', clientView: 'help', adminView: 'dashboard', params };
  if (head === 'contact') return { space: 'client', clientView: 'contact', adminView: 'dashboard', params };

  return { space: 'client', clientView: 'not-found', adminView: 'dashboard', params };
}

function buildClientHash(view: ClientView, params?: Record<string, string>): string {
  const p = params || {};
  const qs = new URLSearchParams();
  Object.entries(p).forEach(([k, v]) => {
    if (v && k !== 'id' && k !== 'code') qs.set(k, v);
  });
  const suffix = qs.toString() ? `?${qs.toString()}` : '';

  switch (view) {
    case 'home': return '#/';
    case 'catalog': return `#/catalogue${suffix}`;
    case 'product': return `#/produit/${p.id || ''}${suffix}`;
    case 'studio': return `#/studio${suffix}`;
    case 'custom': return `#/sur-mesure${suffix}`;
    case 'favorites': return '#/favoris';
    case 'cart': return '#/panier';
    case 'delivery': return '#/livraison';
    case 'payment': return '#/paiement';
    case 'confirmation': return `#/confirmation/${p.code || ''}`;
    case 'receipt': return `#/recu/${p.code || ''}`;
    case 'track-search': return '#/suivi';
    case 'track-detail': return `#/suivi/${p.code || ''}`;
    case 'quote-detail': return `#/devis/${p.code || ''}`;
    case 'account': return '#/compte';
    case 'notifications': return '#/notifications';
    case 'help': return '#/aide';
    case 'contact': return '#/contact';
    default: return '#/404';
  }
}

function buildAdminHash(view: AdminView, entityId?: string): string {
  switch (view) {
    case 'dashboard': return '#/admin';
    case 'orders': return '#/admin/commandes';
    case 'order-detail': return `#/admin/commandes/${entityId || ''}`;
    case 'quotes': return '#/admin/devis';
    case 'quote-detail': return `#/admin/devis/${entityId || ''}`;
    case 'catalog': return '#/admin/catalogue';
    case 'production': return '#/admin/production';
    case 'filaments': return '#/admin/filaments';
    case 'notifications': return '#/admin/notifications';
    case 'stl-files': return '#/admin/stl';
    case 'packs': return '#/admin/packs';
    case 'creations': return '#/admin/creations';
    case 'reviews': return '#/admin/avis';
    case 'clients': return '#/admin/clients';
    case 'payments': return '#/admin/paiements';
    case 'deliveries': return '#/admin/livraisons';
    case 'settings': return '#/admin/parametres';
  }
}

const INTRO_STORAGE_KEY = 'jeemko_intro_seen_v1';

const AppContent: React.FC = () => {
  const { adminAuthenticated, lang } = useStore();
  const [route, setRoute] = useState<RouteState>(() => parseHash());
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    try {
      const initialRoute = parseHash();
      if (initialRoute.space === 'admin' || initialRoute.clientView !== 'home') {
        return false;
      }
      return localStorage.getItem(INTRO_STORAGE_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const handleFinishIntro = useCallback(() => {
    try {
      localStorage.setItem(INTRO_STORAGE_KEY, '1');
    } catch {
      // ignore storage restrictions
    }
    setShowIntro(false);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateClient = useCallback((view: ClientView, params?: Record<string, string>) => {
    const nextHash = buildClientHash(view, params);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(parseHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const navigateAdmin = useCallback((view: AdminView, entityId?: string) => {
    const nextHash = buildAdminHash(view, entityId);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(parseHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  if (route.space === 'admin') {
    if (!adminAuthenticated) {
      return (
        <>
          <AdminLoginPage onBackPublic={() => navigateClient('home')} />
          <ToastContainer />
        </>
      );
    }

    return (
      <>
        <AdminLayout
          currentView={route.adminView}
          navigateAdmin={navigateAdmin}
          goPublic={() => navigateClient('home')}
        >
          {route.adminView === 'dashboard' && <AdminDashboard navigateAdmin={navigateAdmin} />}
          {route.adminView === 'orders' && <AdminOrders navigateAdmin={navigateAdmin} />}
          {route.adminView === 'order-detail' && (
            <AdminOrderDetail
              orderCode={route.params.code || ''}
              navigateAdmin={navigateAdmin}
              onOpenReceipt={(code) => navigateClient('receipt', { code })}
            />
          )}
          {(route.adminView === 'quotes' || route.adminView === 'quote-detail') && (
            <AdminQuotes
              selectedCode={route.adminView === 'quote-detail' ? route.params.code : undefined}
              navigateAdmin={navigateAdmin}
            />
          )}
          {route.adminView === 'catalog' && <AdminCatalog />}
          {route.adminView === 'production' && <AdminProduction navigateAdmin={navigateAdmin} />}
          {route.adminView === 'filaments' && <AdminFilaments />}
          {route.adminView === 'notifications' && <AdminNotifications navigateAdmin={navigateAdmin} />}
          {route.adminView === 'stl-files' && <AdminStlFiles navigateAdmin={navigateAdmin} />}
          {route.adminView === 'packs' && <AdminPacks />}
          {route.adminView === 'creations' && <AdminCreations />}
          {route.adminView === 'reviews' && <AdminReviews />}
          {route.adminView === 'clients' && <AdminClients navigateAdmin={navigateAdmin} />}
          {route.adminView === 'payments' && <AdminPayments navigateAdmin={navigateAdmin} />}
          {route.adminView === 'deliveries' && <AdminDeliveries navigateAdmin={navigateAdmin} />}
          {route.adminView === 'settings' && <AdminSettings />}
        </AdminLayout>
        <ToastContainer />
      </>
    );
  }

  return (
    <>
      <ClientLayout
        currentView={route.clientView}
        navigate={navigateClient}
        goAdmin={() => navigateAdmin('dashboard')}
      >
        {route.clientView === 'home' && <HomePage navigate={navigateClient} />}
        {route.clientView === 'catalog' && (
          <CatalogPage
            initialUniverse={route.params.universe}
            initialFocusSearch={route.params.focusSearch === '1'}
            initialMaxPrice={route.params.maxPrice}
            navigate={navigateClient}
          />
        )}
        {route.clientView === 'product' && (
          <ProductDetailPage productId={route.params.id || ''} navigate={navigateClient} />
        )}
        {route.clientView === 'studio' && (
          <StudioPage
            initialProductId={route.params.productId}
            initialColorId={route.params.colorId}
            initialText={route.params.text}
            navigate={navigateClient}
          />
        )}
        {route.clientView === 'custom' && (
          <CustomRequestPage
            initialTab={route.params.tab}
            isB2b={route.params.b2b === '1'}
            refProduct={route.params.refProduct}
            navigate={navigateClient}
          />
        )}
        {route.clientView === 'favorites' && <FavoritesPage navigate={navigateClient} />}
        {route.clientView === 'cart' && <CartPage navigate={navigateClient} />}
        {route.clientView === 'delivery' && <DeliveryPage navigate={navigateClient} />}
        {route.clientView === 'payment' && <PaymentPage navigate={navigateClient} />}
        {route.clientView === 'confirmation' && (
          <ConfirmationPage orderCode={route.params.code} navigate={navigateClient} />
        )}
        {route.clientView === 'receipt' && (
          <ReceiptPage orderCode={route.params.code || ''} navigate={navigateClient} />
        )}
        {route.clientView === 'track-search' && <TrackSearchPage navigate={navigateClient} />}
        {route.clientView === 'track-detail' && (
          <TrackDetailPage orderCode={route.params.code || ''} navigate={navigateClient} />
        )}
        {route.clientView === 'quote-detail' && (
          <ClientQuoteDetailPage quoteCode={route.params.code || ''} navigate={navigateClient} />
        )}
        {route.clientView === 'account' && (
          <AccountPage navigate={navigateClient} goAdmin={() => navigateAdmin('dashboard')} />
        )}
        {route.clientView === 'notifications' && <NotificationsPage navigate={navigateClient} />}
        {route.clientView === 'help' && <HelpPage navigate={navigateClient} />}
        {route.clientView === 'contact' && <ContactPage navigate={navigateClient} />}
        {route.clientView === 'not-found' && <NotFoundPage navigate={navigateClient} />}
      </ClientLayout>
      {showIntro && (
        <IntroAnimation
          lang={lang}
          onFinish={handleFinishIntro}
        />
      )}
      <ToastContainer />
    </>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}
