import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Minus,
  Plus,
  Trash2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { translations } from '../../i18n/translations';
import type { ClientView, NotifyChannel, PaymentMethod } from '../../types/jeemko';
import {
  computeDeposit,
  formatFcfa,
  normalizePhone,
  paymentMethodLabel,
} from '../../utils/format';
import { PaymentBadge } from '../shared/PaymentBadges';
import { ProductThumb } from '../shared/ProductThumb';
import { QrCodeSvg } from '../shared/QrCodeSvg';
import { CartIcon } from '../shared/CartIcon';

interface CheckoutProps {
  navigate: (view: ClientView, params?: Record<string, string>) => void;
  orderCode?: string;
}

/* 1. CART */
export const CartPage: React.FC<CheckoutProps> = ({ navigate }) => {
  const { cart, colors, updateCartQty, removeFromCart, settings, lang } = useStore();
  const t = translations[lang];

  const subtotal = cart.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const deposit = computeDeposit(subtotal, settings.depositPercent);

  if (cart.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-jeemko-amber-light dark:bg-slate-800 flex items-center justify-center mx-auto text-jeemko-gold-brown dark:text-jeemko-yellow">
          <CartIcon className="w-9 h-9" />
        </div>
        <h1 className="font-display text-2xl font-bold">
          {lang === 'fr' ? 'Votre panier est vide' : 'Your cart is empty'}
        </h1>
        <p className="text-sm text-slate-500">
          {lang === 'fr'
            ? 'Explorez nos créations ou personnalisez un objet dans le Studio 3D.'
            : 'Explore our catalog or customize an object in the 3D Studio.'}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => navigate('catalog')}
            className="px-5 py-3 rounded-xl bg-jeemko-yellow text-jeemko-navy font-bold text-sm"
          >
            {t.nav.catalog}
          </button>
          <button
            type="button"
            onClick={() => navigate('studio')}
            className="px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-sm"
          >
            {t.nav.studio}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-jeemko-red">1 / 3</p>
        <h1 className="font-display text-3xl font-bold tracking-tight mt-1">{t.nav.cart}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-3">
          {cart.map((item) => {
            const color = colors.find((c) => c.id === item.config.colorId);
            return (
              <div
                key={item.id}
                className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex gap-4 items-center"
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                  <ProductThumb
                    name={item.productName}
                    imageUrl={item.imageUrl}
                    model3d={item.model3d}
                    colorHex={color?.hex}
                    aspectClass="aspect-square"
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <p className="font-display font-bold text-base truncate">{item.productName}</p>
                  <p className="text-xs text-slate-500">
                    {color ? (lang === 'en' ? color.nameEn : color.name) : ''}
                    {item.config.size ? ` · Taille ${item.config.size}` : ''}
                    {item.config.text ? ` · « ${item.config.text} »` : ''}
                  </p>
                  <p className="font-bold text-sm text-jeemko-red tabular-nums">
                    {formatFcfa(item.unitPrice * item.quantity)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    className="text-slate-400 hover:text-jeemko-red p-1"
                    aria-label="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-1 border border-slate-200 dark:border-slate-700 rounded-lg px-1 h-8">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, -1)}
                      className="w-6 h-6 flex items-center justify-center"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-bold tabular-nums w-5 text-center">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, 1)}
                      className="w-6 h-6 flex items-center justify-center"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-4 bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h2 className="font-display font-bold text-lg">
            {lang === 'fr' ? 'Récapitulatif' : 'Summary'}
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">{lang === 'fr' ? 'Sous-total' : 'Subtotal'}</span>
              <span className="font-bold tabular-nums">{formatFcfa(subtotal)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>{t.common.delivery}</span>
              <span>{lang === 'fr' ? 'À choisir à l’étape suivante' : 'Next step'}</span>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between text-sm">
              <span className="font-semibold">{lang === 'fr' ? `Acompte estimé (${settings.depositPercent} %)` : 'Est. deposit'}</span>
              <span className="font-bold text-jeemko-navy dark:text-jeemko-yellow tabular-nums">
                {formatFcfa(deposit)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('delivery')}
            className="w-full h-12 rounded-xl bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            {lang === 'fr' ? 'Passer à la livraison' : 'Continue to delivery'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

/* 2. DELIVERY */
export const DeliveryPage: React.FC<CheckoutProps> = ({ navigate }) => {
  const { cart, settings, deliveryDraft, updateDeliveryDraft, lang } = useStore();
  const t = translations[lang];
  const [error, setError] = useState('');

  if (cart.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14 text-center space-y-4">
        <p className="font-display font-bold text-xl">
          {lang === 'fr' ? 'Votre panier est vide' : 'Your cart is empty'}
        </p>
        <button
          type="button"
          onClick={() => navigate('catalog')}
          className="px-5 py-2.5 rounded-xl bg-jeemko-yellow text-jeemko-navy font-bold text-sm"
        >
          {t.nav.catalog}
        </button>
      </div>
    );
  }

  const zone = settings.deliveryZones.find((z) => z.id === deliveryDraft.zoneId) || settings.deliveryZones[0];
  const subtotal = cart.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const total = subtotal + zone.fee;

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (deliveryDraft.name.trim().length < 2) {
      setError(lang === 'fr' ? 'Indiquez votre nom complet.' : 'Enter your full name.');
      return;
    }
    if (normalizePhone(deliveryDraft.phone).length < 9) {
      setError(lang === 'fr' ? 'Numéro sénégalais invalide (9 chiffres).' : 'Valid 9-digit Senegal number required.');
      return;
    }
    if (zone.id !== 'pickup' && deliveryDraft.address.trim().length < 3) {
      setError(lang === 'fr' ? 'Précisez votre quartier ou adresse.' : 'Enter your neighborhood or address.');
      return;
    }
    setError('');
    navigate('payment');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <button
        type="button"
        onClick={() => navigate('cart')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-jeemko-navy dark:hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.common.back}
      </button>

      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-jeemko-red">2 / 3</p>
        <h1 className="font-display text-3xl font-bold tracking-tight mt-1">{t.common.delivery}</h1>
      </div>

      <form onSubmit={handleContinue} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="space-y-2.5">
            <p className="text-sm font-bold">{lang === 'fr' ? 'Mode de remise' : 'Delivery option'}</p>
            {settings.deliveryZones.map((z) => (
              <label
                key={z.id}
                className={`flex items-center justify-between gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                  deliveryDraft.zoneId === z.id
                    ? 'border-jeemko-navy bg-jeemko-navy/5 dark:border-jeemko-yellow dark:bg-jeemko-yellow/10'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <span className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="zone"
                    checked={deliveryDraft.zoneId === z.id}
                    onChange={() => updateDeliveryDraft({ zoneId: z.id })}
                    className="accent-jeemko-red"
                  />
                  <span className="text-sm font-semibold">{lang === 'en' ? z.labelEn : z.label}</span>
                </span>
                <span className="text-sm font-bold tabular-nums whitespace-nowrap">
                  {z.fee === 0 ? t.common.free : formatFcfa(z.fee)}
                </span>
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">
                {lang === 'fr' ? 'Nom complet *' : 'Full name *'}
              </label>
              <input
                type="text"
                value={deliveryDraft.name}
                onChange={(e) => updateDeliveryDraft({ name: e.target.value })}
                placeholder="Ex. Awa Diop"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">
                {lang === 'fr' ? 'Téléphone (+221) *' : 'Phone (+221) *'}
              </label>
              <input
                type="tel"
                value={deliveryDraft.phone}
                onChange={(e) => updateDeliveryDraft({ phone: e.target.value })}
                placeholder="77 000 11 22"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm tabular-nums"
              />
            </div>
          </div>

          {zone.id !== 'pickup' && (
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">
                {lang === 'fr' ? 'Quartier / adresse exacte *' : 'Neighborhood / address *'}
              </label>
              <input
                type="text"
                value={deliveryDraft.address}
                onChange={(e) => updateDeliveryDraft({ address: e.target.value })}
                placeholder="Ex. Mermoz, près de la pharmacie"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          )}

          <div>
            <p className="text-xs font-bold text-slate-500 mb-2">
              {lang === 'fr' ? 'Recevoir le lien de suivi par' : 'Send tracking link via'}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {(['whatsapp', 'sms'] as NotifyChannel[]).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => updateDeliveryDraft({ channel: ch })}
                  className={`h-10 rounded-xl border text-xs font-bold uppercase tracking-wider ${
                    deliveryDraft.channel === ch
                      ? 'bg-jeemko-navy text-white border-jeemko-navy dark:bg-jeemko-yellow dark:text-jeemko-navy'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-xs font-semibold text-jeemko-red bg-red-50 dark:bg-red-950/40 p-3 rounded-xl">
              {error}
            </p>
          )}
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h2 className="font-display font-bold text-lg">{lang === 'fr' ? 'Total' : 'Total'}</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">{lang === 'fr' ? 'Articles' : 'Items'}</span>
              <span className="tabular-nums font-semibold">{formatFcfa(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t.common.delivery}</span>
              <span className="tabular-nums font-semibold">
                {zone.fee === 0 ? t.common.free : formatFcfa(zone.fee)}
              </span>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between font-display font-bold text-xl">
              <span>{t.common.total}</span>
              <span className="tabular-nums">{formatFcfa(total)}</span>
            </div>
          </div>
          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            {lang === 'fr' ? 'Continuer vers l’acompte' : 'Continue to deposit'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};

/* 3. PAYMENT (DEMO SIMULATION + PAY ON DELIVERY) */
export const PaymentPage: React.FC<CheckoutProps> = ({ navigate }) => {
  const { cart, settings, deliveryDraft, createOrder, lang } = useStore();
  const t = translations[lang];

  const [payMode, setPayMode] = useState<'deposit' | 'on_delivery'>('deposit');
  const [method, setMethod] = useState<PaymentMethod>('wave');
  const [outcome, setOutcome] = useState<'sent' | 'failed'>('sent');

  const zone = settings.deliveryZones.find((z) => z.id === deliveryDraft.zoneId) || settings.deliveryZones[0];
  const subtotal = cart.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const total = subtotal + zone.fee;
  const deposit = payMode === 'on_delivery' ? 0 : computeDeposit(total, settings.depositPercent);
  const balance = total - deposit;

  const handleConfirm = () => {
    const order = createOrder({
      items: cart,
      customerName: deliveryDraft.name || 'Client Jeemko',
      customerPhone: deliveryDraft.phone || '77 000 00 00',
      customerAddress: deliveryDraft.address || settings.pickupAddress,
      deliveryZoneId: zone.id,
      notifyChannel: deliveryDraft.channel,
      paymentMethod: payMode === 'on_delivery' ? 'cash' : method,
      demoPaymentOutcome: payMode === 'on_delivery' ? 'on_delivery' : outcome,
    });
    navigate('confirmation', { code: order.code });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <button
        type="button"
        onClick={() => navigate('delivery')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-jeemko-navy dark:hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.common.back}
      </button>

      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-jeemko-red">
          3 / 3 · {t.common.demoMode}
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight mt-1">
          {lang === 'fr' ? 'Paiement de l’acompte' : 'Deposit payment'}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          {/* Dark Navy Deposit Card */}
          <div className="rounded-2xl bg-jeemko-navy text-white p-6 space-y-3">
            <p className="text-xs uppercase tracking-widest text-jeemko-yellow font-bold">
              {payMode === 'on_delivery'
                ? lang === 'fr'
                  ? 'Paiement à la livraison'
                  : 'Pay on delivery'
                : lang === 'fr'
                  ? `Acompte (${settings.depositPercent} % arrondi à 100 FCFA)`
                  : `${settings.depositPercent}% deposit`}
            </p>
            <p className="font-display text-4xl font-bold tabular-nums">{formatFcfa(deposit)}</p>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-300 pt-2 border-t border-white/10 tabular-nums">
              <span>{t.common.total} : {formatFcfa(total)}</span>
              <span>
                {payMode === 'on_delivery'
                  ? lang === 'fr'
                    ? `À régler à la remise : ${formatFcfa(total)}`
                    : `Due on delivery: ${formatFcfa(total)}`
                  : `${t.common.balance} : ${formatFcfa(balance)}`}
              </span>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <p className="text-sm font-bold">{lang === 'fr' ? 'Choisir le mode de paiement' : 'Select payment method'}</p>

            {settings.paymentMethods.balanceOnDelivery && (
              <button
                type="button"
                onClick={() => setPayMode('on_delivery')}
                className={`w-full flex items-center gap-3.5 p-4 rounded-xl border text-left transition-colors ${
                  payMode === 'on_delivery'
                    ? 'border-jeemko-navy bg-jeemko-navy/5 dark:border-jeemko-yellow dark:bg-jeemko-yellow/10'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <PaymentBadge method="cash" />
                <div className="flex-1">
                  <p className="font-bold text-sm">
                    {lang === 'fr' ? 'Paiement à la livraison (Wave / Orange Money)' : 'Pay on delivery (Wave / Orange Money)'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {lang === 'fr'
                      ? '0 FCFA maintenant · Réglez à réception ou au retrait'
                      : '0 FCFA now · Pay upon delivery or workshop pickup'}
                  </p>
                </div>
              </button>
            )}

            {settings.paymentMethods.wave && (
              <button
                type="button"
                onClick={() => {
                  setPayMode('deposit');
                  setMethod('wave');
                }}
                className={`w-full flex items-center gap-3.5 p-4 rounded-xl border text-left transition-colors ${
                  payMode === 'deposit' && method === 'wave'
                    ? 'border-jeemko-navy bg-jeemko-navy/5 dark:border-jeemko-yellow dark:bg-jeemko-yellow/10'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <PaymentBadge method="wave" />
                <div className="flex-1">
                  <p className="font-bold text-sm">Wave ({lang === 'fr' ? 'acompte en ligne' : 'online deposit'})</p>
                  <p className="text-xs text-slate-500">SIMULATION · Transfert instantané</p>
                </div>
              </button>
            )}

            {settings.paymentMethods.orange_money && (
              <button
                type="button"
                onClick={() => {
                  setPayMode('deposit');
                  setMethod('orange_money');
                }}
                className={`w-full flex items-center gap-3.5 p-4 rounded-xl border text-left transition-colors ${
                  payMode === 'deposit' && method === 'orange_money'
                    ? 'border-jeemko-navy bg-jeemko-navy/5 dark:border-jeemko-yellow dark:bg-jeemko-yellow/10'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <PaymentBadge method="orange_money" />
                <div className="flex-1">
                  <p className="font-bold text-sm">Orange Money ({lang === 'fr' ? 'acompte en ligne' : 'online deposit'})</p>
                  <p className="text-xs text-slate-500">SIMULATION · Paiement mobile</p>
                </div>
              </button>
            )}

            <div className="flex items-center gap-3.5 p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 opacity-60">
              <PaymentBadge method="card_soon" />
              <div className="flex-1">
                <p className="font-bold text-sm">{lang === 'fr' ? 'Carte bancaire' : 'Bank card'}</p>
                <p className="text-xs text-slate-500">{lang === 'fr' ? 'À venir' : 'Coming soon'}</p>
              </div>
            </div>
          </div>

          {/* Demo simulation selector (online deposit only) */}
          {payMode === 'deposit' && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-2.5">
              <p className="text-xs font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {t.common.demoPaymentNote}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setOutcome('sent')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                    outcome === 'sent'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white dark:bg-slate-900 border-amber-300 dark:border-amber-700'
                  }`}
                >
                  {lang === 'fr' ? 'Simuler : paiement réussi' : 'Simulate: success'}
                </button>
                <button
                  type="button"
                  onClick={() => setOutcome('failed')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                    outcome === 'failed'
                      ? 'bg-jeemko-red text-white border-jeemko-red'
                      : 'bg-white dark:bg-slate-900 border-amber-300 dark:border-amber-700'
                  }`}
                >
                  {lang === 'fr' ? 'Simuler : échec / plus tard' : 'Simulate: pending'}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h2 className="font-display font-bold text-lg">{lang === 'fr' ? 'Validation' : 'Confirm'}</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {payMode === 'on_delivery'
              ? lang === 'fr'
                ? `Votre commande est transmise immédiatement à l’atelier. Vous réglerez ${formatFcfa(total)} à la livraison par Wave, Orange Money ou espèces.`
                : `Your order is sent immediately to the workshop. You will pay ${formatFcfa(total)} on delivery via Wave, Orange Money, or cash.`
              : lang === 'fr'
                ? `En validant, votre commande est transmise instantanément à l’atelier avec un acompte ${paymentMethodLabel(method)} (simulation).`
                : `Your order will be sent instantly to the workshop with a simulated ${paymentMethodLabel(method)} deposit.`}
          </p>
          <button
            type="button"
            onClick={handleConfirm}
            className="w-full h-12 rounded-xl bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            {payMode === 'on_delivery'
              ? lang === 'fr'
                ? 'Confirmer (paiement à la livraison)'
                : 'Confirm (pay on delivery)'
              : outcome === 'sent'
                ? lang === 'fr'
                  ? `Simuler l’acompte de ${formatFcfa(deposit)}`
                  : `Simulate ${formatFcfa(deposit)} deposit`
                : lang === 'fr'
                  ? 'Créer la commande (acompte en attente)'
                  : 'Create order (deposit pending)'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* 4. CONFIRMATION */
export const ConfirmationPage: React.FC<CheckoutProps> = ({ orderCode, navigate }) => {
  const { orders, lang } = useStore();
  const t = translations[lang];
  const order = orders.find((o) => o.code === orderCode) || orders[0];

  if (!order) return null;
  const trackingUrl = `${window.location.origin}${window.location.pathname}#/suivi/${order.code}`;

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 space-y-6">
      <div className="bg-white dark:bg-[#0D1520] rounded-3xl border border-slate-200 dark:border-slate-800 p-7 sm:p-10 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <div>
          <p className="font-mono text-sm font-bold text-jeemko-red">{order.code}</p>
          <h1 className="font-display text-3xl font-bold mt-1">
            {order.paymentStatus === 'to_verify'
              ? lang === 'fr'
                ? 'Merci ! Commande reçue'
                : 'Thank you! Order received'
              : lang === 'fr'
                ? 'Commande enregistrée'
                : 'Order saved'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-md mx-auto">
            {order.depositRequired === 0
              ? lang === 'fr'
                ? `Paiement intégral prévu à la livraison (${formatFcfa(order.total)} par Wave, Orange Money ou espèces).`
                : `Full payment scheduled on delivery (${formatFcfa(order.total)} via Wave, Orange Money, or cash).`
              : order.paymentStatus === 'to_verify'
                ? lang === 'fr'
                  ? `Votre acompte ${paymentMethodLabel(order.paymentMethod)} (simulation) est en cours de vérification par l’atelier.`
                  : `Your simulated ${paymentMethodLabel(order.paymentMethod)} deposit is being verified by the workshop.`
                : lang === 'fr'
                  ? 'Réglez l’acompte depuis votre page de suivi pour démarrer la fabrication.'
                  : 'Pay your deposit from the tracking page to start printing.'}
          </p>
        </div>

        <div className="flex flex-col items-center gap-2 py-2">
          <QrCodeSvg value={trackingUrl} size={136} />
          <p className="text-xs text-slate-500">
            {lang === 'fr' ? 'Scannez pour retrouver votre suivi' : 'Scan to track your order'}
          </p>
        </div>

        <div className="text-left p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">{t.common.total}</span>
            <span className="font-bold tabular-nums">{formatFcfa(order.total)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">{t.common.deposit}</span>
            <span className="font-bold tabular-nums">{formatFcfa(order.depositRequired)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">{lang === 'fr' ? 'Notification' : 'Notify via'}</span>
            <span className="font-semibold uppercase text-xs">{order.notifyChannel} · {order.customerPhone}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <button
            type="button"
            onClick={() => navigate('track-detail', { code: order.code })}
            className="px-6 py-3 rounded-xl bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy font-bold text-sm"
          >
            {lang === 'fr' ? 'Suivre ma commande' : 'Track my order'}
          </button>
          <button
            type="button"
            onClick={() => navigate('receipt', { code: order.code })}
            className="px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-600 font-bold text-sm inline-flex items-center justify-center gap-2"
          >
            <FileText className="w-4 h-4" />
            {t.common.downloadReceipt}
          </button>
        </div>
      </div>
    </div>
  );
};
