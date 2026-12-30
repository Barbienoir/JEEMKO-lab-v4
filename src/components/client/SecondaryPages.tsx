import React, { useState } from 'react';
import {
  Bell,
  ChevronDown,
  Clock,
  Heart,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Trash2,
  User,
  Wrench,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { translations } from '../../i18n/translations';
import type { ClientView } from '../../types/jeemko';
import { buildWhatsappUrl, formatFcfa, productionStatusLabel } from '../../utils/format';
import { ProductThumb } from '../shared/ProductThumb';
import { CartIcon } from '../shared/CartIcon';

interface SecondaryNavProps {
  navigate: (view: ClientView, params?: Record<string, string>) => void;
  goAdmin?: () => void;
}

/* 1. FAVORITES & SAVED CREATIONS */
export const FavoritesPage: React.FC<SecondaryNavProps> = ({ navigate }) => {
  const {
    products,
    favorites,
    toggleFavorite,
    addToCart,
    savedCreations,
    deleteSavedCreation,
    colors,
    lang,
  } = useStore();
  const [addedId, setAddedId] = useState<string | null>(null);
  const favProducts = products.filter((p) => favorites.includes(p.id));

  const handleQuickAdd = (p: (typeof products)[number]) => {
    const defaultColor = colors.find((c) => c.available) || colors[0];
    if (!defaultColor) return;
    addToCart({
      productId: p.id,
      productName: lang === 'en' ? p.nameEn : p.name,
      unitPrice: p.basePrice,
      quantity: 1,
      imageUrl: p.imageUrl,
      model3d: p.model3d,
      config: {
        colorId: defaultColor.id,
        text: '',
        fontStyle: 'Bricolage',
        reliefStyle: 'relief',
        finish: defaultColor.finish,
        size: 'S',
        logoPreset: 'none',
      },
    });
    setAddedId(p.id);
    window.setTimeout(() => {
      setAddedId((prev) => (prev === p.id ? null : prev));
    }, 1300);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">
          {translations[lang].nav.favorites}
        </h1>
      </div>

      {favProducts.length === 0 && savedCreations.length === 0 ? (
        <div className="py-16 text-center bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
          <Heart className="w-8 h-8 mx-auto text-slate-400" />
          <p className="text-sm text-slate-500">
            {lang === 'fr'
              ? 'Aucun favori ni création sauvegardée pour l’instant.'
              : 'No favorites or saved creations yet.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('catalog')}
            className="px-5 py-2.5 rounded-xl bg-jeemko-yellow text-jeemko-navy font-bold text-sm"
          >
            {translations[lang].nav.catalog}
          </button>
        </div>
      ) : (
        <>
          {favProducts.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {favProducts.map((p) => (
                <div
                  key={p.id}
                  className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => navigate('product', { id: p.id })}
                    className="block w-full"
                  >
                    <ProductThumb name={p.name} imageUrl={p.imageUrl} model3d={p.model3d} />
                  </button>
                  <div className="p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-display font-bold text-base">
                        {lang === 'en' ? p.nameEn : p.name}
                      </p>
                      <p className="text-xs font-semibold text-jeemko-red tabular-nums">
                        {formatFcfa(p.basePrice)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(p)}
                        title={lang === 'fr' ? 'Ajouter au panier' : 'Add to cart'}
                        aria-label={lang === 'fr' ? `Ajouter ${p.name} au panier` : `Add ${p.nameEn} to cart`}
                        className={`w-9 h-9 rounded-xl inline-flex items-center justify-center border transition-all ${
                          addedId === p.id
                            ? 'bg-jeemko-green border-jeemko-green text-white scale-105'
                            : 'bg-jeemko-amber-light dark:bg-slate-800 border-jeemko-yellow/60 dark:border-slate-700 text-jeemko-navy dark:text-jeemko-yellow hover:bg-jeemko-yellow hover:text-jeemko-navy'
                        }`}
                      >
                        <CartIcon
                          className="w-[18px] h-[18px]"
                          variant={addedId === p.id ? 'added' : 'add'}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(p.id)}
                        className="p-2 text-slate-400 hover:text-jeemko-red"
                        aria-label="Retirer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {savedCreations.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-bold">
                {lang === 'fr' ? 'Créations Studio 3D sauvegardées' : 'Saved 3D Studio creations'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedCreations.map((c) => {
                  const col = colors.find((k) => k.id === c.config.colorId);
                  return (
                    <div
                      key={c.id}
                      className="p-4 rounded-2xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-10 h-10 rounded-xl border border-slate-300 shrink-0"
                          style={{ backgroundColor: col?.hex || '#F6C343' }}
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-sm truncate">{c.productName}</p>
                          <p className="text-xs text-slate-500">
                            {c.config.text || 'Sans texte'} · {c.config.size} · {formatFcfa(c.estimatedPrice)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            navigate('studio', {
                              productId: c.productId,
                              colorId: c.config.colorId,
                              text: c.config.text,
                            })
                          }
                          className="px-3 py-1.5 rounded-lg bg-jeemko-navy dark:bg-jeemko-yellow text-white dark:text-jeemko-navy text-xs font-bold"
                        >
                          {lang === 'fr' ? 'Rouvrir' : 'Open'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSavedCreation(c.id)}
                          className="p-1.5 text-slate-400 hover:text-jeemko-red"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};

/* 2. ACCOUNT (OPTIONAL PIN) */
export const AccountPage: React.FC<SecondaryNavProps> = ({ navigate, goAdmin }) => {
  const {
    accounts,
    currentAccountId,
    signInCustomer,
    registerCustomer,
    signOutCustomer,
    findOrdersByPhone,
    findQuotesByPhone,
    lang,
  } = useStore();

  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');

  const active = currentAccountId ? accounts.find((a) => a.id === currentAccountId) : null;

  if (active) {
    const myOrders = findOrdersByPhone(active.phone);
    const myQuotes = findQuotesByPhone(active.phone);
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="w-12 h-12 rounded-2xl bg-jeemko-yellow text-jeemko-navy flex items-center justify-center font-display font-bold text-xl">
              {active.name[0]}
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold">{active.name}</h1>
              <p className="text-xs text-slate-500 tabular-nums">{active.phone} · {active.address}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={signOutCustomer}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
          >
            <LogOut className="w-4 h-4" />
            {lang === 'fr' ? 'Se déconnecter' : 'Sign out'}
          </button>
        </div>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">
            {lang === 'fr' ? 'Mes commandes' : 'My orders'} ({myOrders.length})
          </h2>
          {myOrders.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => navigate('track-detail', { code: o.code })}
              className="w-full p-4 rounded-2xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-800 flex items-center justify-between text-left"
            >
              <div>
                <p className="font-mono text-xs font-bold text-jeemko-red">{o.code}</p>
                <p className="font-bold text-sm">{productionStatusLabel(o.productionStatus, lang)}</p>
              </div>
              <span className="font-bold text-sm tabular-nums">{formatFcfa(o.total)}</span>
            </button>
          ))}
        </section>

        {myQuotes.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold">
              {lang === 'fr' ? 'Mes devis' : 'My quotes'} ({myQuotes.length})
            </h2>
            {myQuotes.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => navigate('quote-detail', { code: q.code })}
                className="w-full p-4 rounded-2xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-800 flex items-center justify-between text-left"
              >
                <div>
                  <p className="font-mono text-xs font-bold text-jeemko-red">{q.code}</p>
                  <p className="font-bold text-sm">{q.title}</p>
                </div>
                <span className="font-bold text-sm tabular-nums">
                  {q.quotedPrice ? formatFcfa(q.quotedPrice) : 'En étude'}
                </span>
              </button>
            ))}
          </section>
        )}
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (tab === 'login') {
      const ok = signInCustomer(phone, pin);
      if (!ok) setError(lang === 'fr' ? 'Numéro ou code PIN incorrect.' : 'Wrong phone or PIN.');
    } else {
      if (!name.trim() || !phone.trim() || pin.length < 4) {
        setError(lang === 'fr' ? 'Remplissez tous les champs (PIN 4 chiffres).' : 'Fill all fields (4-digit PIN).');
        return;
      }
      registerCustomer(name, phone, pin, address);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 space-y-6">
      <div className="text-center space-y-2">
        <span className="w-12 h-12 rounded-2xl bg-jeemko-navy text-jeemko-yellow flex items-center justify-center mx-auto">
          <User className="w-6 h-6" />
        </span>
        <h1 className="font-display text-3xl font-bold">
          {lang === 'fr' ? 'Mon compte' : 'My account'}
        </h1>
        <p className="text-xs text-slate-500">
          {lang === 'fr'
            ? 'Optionnel : retrouvez votre historique plus rapidement (démo Moussa : 77 458 12 90 · PIN 1234).'
            : 'Optional: access your order history (demo: 77 458 12 90 · PIN 1234).'}
        </p>
      </div>

      <div className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setTab('login')}
            className={`py-2 rounded-lg text-xs font-bold ${
              tab === 'login' ? 'bg-white dark:bg-jeemko-navy shadow-sm' : 'text-slate-500'
            }`}
          >
            {lang === 'fr' ? 'Connexion' : 'Sign in'}
          </button>
          <button
            type="button"
            onClick={() => setTab('register')}
            className={`py-2 rounded-lg text-xs font-bold ${
              tab === 'register' ? 'bg-white dark:bg-jeemko-navy shadow-sm' : 'text-slate-500'
            }`}
          >
            {lang === 'fr' ? 'Créer un compte' : 'Create account'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {tab === 'register' && (
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nom complet"
              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
            />
          )}
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Téléphone (+221)"
            className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm tabular-nums"
          />
          <input
            type="password"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Code PIN (4 chiffres)"
            className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
          />
          {tab === 'register' && (
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Quartier habituel"
              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
            />
          )}

          {error && <p className="text-xs font-semibold text-jeemko-red">{error}</p>}

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-jeemko-yellow text-jeemko-navy font-bold text-sm"
          >
            {tab === 'login' ? (lang === 'fr' ? 'Entrer' : 'Sign in') : lang === 'fr' ? 'Créer' : 'Register'}
          </button>
        </form>

        {goAdmin && (
          <button
            type="button"
            onClick={goAdmin}
            className="w-full pt-3 border-t border-slate-100 dark:border-slate-800 inline-flex items-center justify-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-jeemko-red"
          >
            <Wrench className="w-3.5 h-3.5" />
            {lang === 'fr' ? 'Accéder à l’Espace Atelier (Admin)' : 'Open Workshop Admin'}
          </button>
        )}
      </div>
    </div>
  );
};

/* 3. NOTIFICATIONS */
export const NotificationsPage: React.FC<SecondaryNavProps> = ({ navigate }) => {
  const { notifications, markNotificationRead, markAllNotificationsRead, lang } = useStore();
  const list = notifications.filter((n) => n.audience === 'client');

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold">
          {translations[lang].admin.notifications}
        </h1>
        {list.some((n) => !n.read) && (
          <button
            type="button"
            onClick={() => markAllNotificationsRead('client')}
            className="text-xs font-bold text-jeemko-red hover:underline"
          >
            {lang === 'fr' ? 'Tout marquer lu' : 'Mark all read'}
          </button>
        )}
      </div>

      <div className="space-y-2.5">
        {list.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => {
              markNotificationRead(n.id);
              if (n.link && n.link.space === 'client') {
                navigate(n.link.view as ClientView, n.link.entityId ? { code: n.link.entityId } : undefined);
              }
            }}
            className={`w-full text-left p-4 rounded-2xl border flex items-start gap-3 transition-colors ${
              n.read
                ? 'bg-white dark:bg-[#0D1520] border-slate-200 dark:border-slate-800 opacity-75'
                : 'bg-white dark:bg-[#0D1520] border-jeemko-yellow ring-1 ring-jeemko-yellow/40'
            }`}
          >
            <Bell className={`w-4.5 h-4.5 shrink-0 mt-0.5 ${n.read ? 'text-slate-400' : 'text-jeemko-red'}`} />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm">{n.title}</p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{n.message}</p>
              <p className="text-[11px] text-slate-400 mt-1 tabular-nums">{n.createdAt}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

/* 4. HELP / FAQ */
export const HelpPage: React.FC<SecondaryNavProps> = ({ navigate }) => {
  const { settings, lang } = useStore();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs = lang === 'fr'
    ? [
        { q: 'Comment fonctionne l’acompte de 50 % ?', a: 'Un acompte de 50 % (arrondi aux 100 FCFA supérieurs) valide la commande et lance l’impression. Le solde est réglé à la livraison ou au retrait.' },
        { q: 'Puis-je payer à la livraison ?', a: 'Oui, vous pouvez choisir « Paiement à la livraison (Wave / Orange Money) » lors de la commande.' },
        { q: 'Quels fichiers 3D acceptez-vous ?', a: `Les fichiers .STL jusqu’à ${settings.limits.maxStlMb} Mo, compatibles avec notre plateau de ${settings.limits.buildPlate}.` },
        { q: 'Quels sont les délais de fabrication ?', a: 'Comptez 24 h à 72 h selon la taille et le volume de la pièce, à compter de la validation de la commande.' },
        { q: 'Livrez-vous hors de Dakar ?', a: 'Oui, dans tout le Sénégal par groupage (2 000 FCFA). Dakar : 1 000 FCFA. Retrait à Yeumbeul : gratuit.' },
      ]
    : [
        { q: 'How does the 50% deposit work?', a: 'A 50% deposit (rounded up to 100 FCFA) validates your order and starts printing. The remaining balance is paid upon delivery or pickup.' },
        { q: 'Can I pay on delivery?', a: 'Yes, select "Pay on delivery (Wave / Orange Money)" at checkout.' },
        { q: 'Which 3D files do you accept?', a: `.STL files up to ${settings.limits.maxStlMb} MB, fitting our ${settings.limits.buildPlate} build plate.` },
        { q: 'How long does printing take?', a: '24 to 72 hours depending on size and print volume after order validation.' },
        { q: 'Do you ship outside Dakar?', a: 'Yes, across Senegal via groupage (2,000 FCFA). Dakar delivery is 1,000 FCFA. Workshop pickup in Yeumbeul is free.' },
      ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">
            {lang === 'fr' ? 'Aide & questions fréquentes' : 'Help & FAQ'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {settings.pickupAddress} · +221 {settings.whatsappPhone} · {settings.email}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('contact')}
          className="px-4 py-2 rounded-xl bg-jeemko-yellow text-jeemko-navy text-xs font-bold"
        >
          {lang === 'fr' ? 'Contacter l’atelier' : 'Contact workshop'}
        </button>
      </div>

      <div className="space-y-3">
        {faqs.map((item, idx) => (
          <div
            key={item.q}
            className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
              className="w-full p-5 flex items-center justify-between text-left font-bold text-sm gap-4"
            >
              <span>{item.q}</span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform ${openIdx === idx ? 'rotate-180' : ''}`}
              />
            </button>
            {openIdx === idx && (
              <div className="px-5 pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

/* 5. CONTACT */
export const ContactPage: React.FC<SecondaryNavProps> = () => {
  const { settings, sendContactMessage, lang } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState(lang === 'fr' ? 'Devis / information' : 'Quote / inquiry');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    sendContactMessage({ name, phone, subject, message });
    setName('');
    setPhone('');
    setMessage('');
    setSent(true);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-jeemko-red">
          {lang === 'fr' ? 'Atelier Dakar' : 'Dakar Workshop'}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1">
          {lang === 'fr' ? 'Contacter Jeemko Lab' : 'Contact Jeemko Lab'}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {lang === 'fr'
            ? 'Une question sur un objet, un fichier STL ou une commande groupée ? Écrivez-nous directement.'
            : 'Questions about a model, STL file, or bulk order? Reach out directly.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-jeemko-red shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">{lang === 'fr' ? 'Adresse atelier' : 'Address'}</p>
                <p className="text-slate-600 dark:text-slate-300">{settings.pickupAddress}, Sénégal</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-jeemko-red shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">WhatsApp / Téléphone</p>
                <p className="text-slate-600 dark:text-slate-300 tabular-nums">+221 {settings.whatsappPhone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-jeemko-red shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Email</p>
                <p className="text-slate-600 dark:text-slate-300">{settings.email}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-jeemko-red shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">{lang === 'fr' ? 'Horaires atelier' : 'Workshop hours'}</p>
                <p className="text-slate-600 dark:text-slate-300">
                  {lang === 'fr' ? 'Lun – Sam : 9 h 00 – 19 h 00' : 'Mon – Sat: 9:00 AM – 7:00 PM'}
                </p>
              </div>
            </div>
            <a
              href={buildWhatsappUrl(settings.whatsappPhone, 'Bonjour Jeemko Lab, je souhaite échanger sur un projet d’impression 3D.')}
              target="_blank"
              rel="noreferrer"
              className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4.5 h-4.5" />
              {lang === 'fr' ? 'Écrire sur WhatsApp' : 'Chat on WhatsApp'}
            </a>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
        >
          <h2 className="font-display text-xl font-bold">
            {lang === 'fr' ? 'Envoyer un message rapide' : 'Send a quick message'}
          </h2>
          {sent && (
            <p className="text-xs font-semibold text-jeemko-green bg-emerald-50 dark:bg-emerald-950/40 p-3 rounded-xl">
              {lang === 'fr'
                ? 'Merci ! Votre message a bien été transmis dans les notifications de l’atelier.'
                : 'Thanks! Your message has been sent to the workshop notifications.'}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={lang === 'fr' ? 'Nom complet *' : 'Full name *'}
              className="h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
            />
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={lang === 'fr' ? 'Téléphone / WhatsApp *' : 'Phone / WhatsApp *'}
              className="h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm tabular-nums"
            />
          </div>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
          >
            <option>{lang === 'fr' ? 'Devis / information' : 'Quote / inquiry'}</option>
            <option>{lang === 'fr' ? 'Commande en cours' : 'Existing order'}</option>
            <option>{lang === 'fr' ? 'Commande entreprise / école (B2B)' : 'B2B / School bulk order'}</option>
            <option>{lang === 'fr' ? 'Fichier STL' : 'STL file check'}</option>
          </select>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={lang === 'fr' ? 'Écrivez votre message...' : 'Write your message...'}
            className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
          />
          <button
            type="submit"
            className="h-11 px-6 rounded-xl bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy font-bold text-sm inline-flex items-center gap-2 transition-colors"
          >
            <Send className="w-4 h-4" />
            {lang === 'fr' ? 'Envoyer le message' : 'Send message'}
          </button>
        </form>
      </div>
    </div>
  );
};

/* 6. 404 */
export const NotFoundPage: React.FC<SecondaryNavProps> = ({ navigate }) => {
  const { lang } = useStore();
  return (
    <div className="max-w-md mx-auto px-4 py-20 text-center space-y-5">
      <p className="font-mono text-5xl font-bold text-jeemko-red">404</p>
      <h1 className="font-display text-2xl font-bold">
        {lang === 'fr' ? 'Page introuvable' : 'Page not found'}
      </h1>
      <button
        type="button"
        onClick={() => navigate('home')}
        className="px-6 py-3 rounded-xl bg-jeemko-yellow text-jeemko-navy font-bold text-sm"
      >
        {translations[lang].nav.home}
      </button>
    </div>
  );
};
