import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  MessageCircle,
  Search,
  Send,
  Star,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { translations } from '../../i18n/translations';
import type { ClientView, PaymentMethod } from '../../types/jeemko';
import {
  buildWhatsappUrl,
  computeDeposit,
  deliveryStatusLabel,
  formatFcfa,
  paymentMethodLabel,
  paymentStatusLabel,
  productionStatusLabel,
  quoteStatusLabel,
} from '../../utils/format';
import { PaymentBadge } from '../shared/PaymentBadges';
import { QrCodeSvg } from '../shared/QrCodeSvg';

interface TrackingNavProps {
  navigate: (view: ClientView, params?: Record<string, string>) => void;
}

/* 1. TRACK SEARCH */
export const TrackSearchPage: React.FC<TrackingNavProps> = ({ navigate }) => {
  const { findOrdersByPhone, findQuotesByPhone, lang } = useStore();
  const [phone, setPhone] = useState('');
  const [searched, setSearched] = useState(false);

  const matchedOrders = searched ? findOrdersByPhone(phone) : [];
  const matchedQuotes = searched ? findQuotesByPhone(phone) : [];

  const runSearch = (value: string) => {
    setPhone(value);
    setSearched(true);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-jeemko-red">
          {lang === 'fr' ? 'Suivi en direct' : 'Live tracking'}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
          {lang === 'fr' ? 'Retrouver ma commande' : 'Find my order'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {lang === 'fr'
            ? 'Saisissez votre numéro de téléphone utilisé lors de la commande ou du devis.'
            : 'Enter the phone number used for your order or quote request.'}
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSearched(true);
        }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Ex. 77 458 12 90"
            className="w-full h-12 pl-10 pr-4 rounded-xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-700 text-sm font-semibold tabular-nums"
          />
        </div>
        <button
          type="submit"
          className="h-12 px-6 rounded-xl bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy font-bold text-sm"
        >
          {lang === 'fr' ? 'Rechercher' : 'Search'}
        </button>
      </form>

      {/* Demo helper links */}
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
        <span>{lang === 'fr' ? 'Exemples démo :' : 'Demo numbers:'}</span>
        <button
          type="button"
          onClick={() => runSearch('77 458 12 90')}
          className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 tabular-nums"
        >
          77 458 12 90 (Moussa · en fabrication)
        </button>
        <button
          type="button"
          onClick={() => runSearch('77 111 22 33')}
          className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 tabular-nums"
        >
          77 111 22 33 (Fatou · devis DEV-003)
        </button>
      </div>

      {searched && (
        <div className="space-y-6">
          {matchedOrders.length === 0 && matchedQuotes.length === 0 ? (
            <p className="text-center text-sm text-slate-500 py-8 bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800">
              {lang === 'fr'
                ? 'Aucune commande ni devis trouvé pour ce numéro.'
                : 'No order or quote found for this phone number.'}
            </p>
          ) : (
            <>
              {matchedOrders.length > 0 && (
                <div className="space-y-3">
                  <h2 className="font-display font-bold text-lg">
                    {lang === 'fr' ? 'Commandes' : 'Orders'} ({matchedOrders.length})
                  </h2>
                  {matchedOrders.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => navigate('track-detail', { code: o.code })}
                      className="w-full p-5 rounded-2xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-800 hover:border-jeemko-navy dark:hover:border-jeemko-yellow text-left flex items-center justify-between gap-4 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-bold text-jeemko-red">{o.code}</p>
                        <p className="font-display font-bold text-base truncate mt-0.5">
                          {o.items.map((i) => `${i.quantity} × ${i.productName}`).join(' + ')}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {productionStatusLabel(o.productionStatus, lang)} · {paymentStatusLabel(o.paymentStatus, lang)}
                        </p>
                      </div>
                      <ArrowRight className="w-5 h-5 shrink-0 text-slate-400" />
                    </button>
                  ))}
                </div>
              )}

              {matchedQuotes.length > 0 && (
                <div className="space-y-3">
                  <h2 className="font-display font-bold text-lg">
                    {lang === 'fr' ? 'Devis & demandes' : 'Quotes & requests'} ({matchedQuotes.length})
                  </h2>
                  {matchedQuotes.map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => navigate('quote-detail', { code: q.code })}
                      className="w-full p-5 rounded-2xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-800 hover:border-jeemko-navy dark:hover:border-jeemko-yellow text-left flex items-center justify-between gap-4 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-bold text-jeemko-red">{q.code}</p>
                        <p className="font-display font-bold text-base truncate mt-0.5">{q.title}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          {quoteStatusLabel(q.status, lang)}
                          {q.quotedPrice ? ` · ${formatFcfa(q.quotedPrice)}` : ''}
                        </p>
                      </div>
                      <ArrowRight className="w-5 h-5 shrink-0 text-slate-400" />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

/* 2. TRACK DETAIL */
export const TrackDetailPage: React.FC<TrackingNavProps & { orderCode: string }> = ({
  orderCode,
  navigate,
}) => {
  const {
    orders,
    settings,
    addOrderMessage,
    updateOrderStatuses,
    submitReview,
    lang,
  } = useStore();
  const t = translations[lang];

  const order = orders.find((o) => o.code === orderCode) || orders[0];
  const [messageText, setMessageText] = useState('');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('wave');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  if (!order) return null;

  const steps: { key: 'received' | 'validated' | 'printing' | 'quality_check' | 'ready' | 'delivered'; label: string }[] = [
    { key: 'received', label: lang === 'fr' ? 'Commande reçue' : 'Order received' },
    { key: 'validated', label: lang === 'fr' ? 'Acompte & validation' : 'Deposit & validation' },
    { key: 'printing', label: lang === 'fr' ? 'En fabrication' : 'Printing' },
    { key: 'quality_check', label: lang === 'fr' ? 'Contrôle qualité' : 'Quality check' },
    { key: 'ready', label: lang === 'fr' ? 'Prête à remettre' : 'Ready for delivery' },
    { key: 'delivered', label: lang === 'fr' ? 'Livrée' : 'Delivered' },
  ];

  const activeIdx = order.deliveryStatus === 'delivered'
    ? 5
    : order.productionStatus === 'ready'
      ? 4
      : order.productionStatus === 'quality_check'
        ? 3
        : order.productionStatus === 'printing'
          ? 2
          : order.productionStatus === 'to_launch'
            ? 1
            : 0;

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    addOrderMessage(order.code, 'client', messageText);
    setMessageText('');
  };

  const handleSimulateDeposit = () => {
    updateOrderStatuses(order.code, { paymentStatus: 'to_verify' });
  };

  const handleSendReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    submitReview({
      orderCode: order.code,
      author: order.customerName,
      role: 'Client vérifié · Dakar',
      rating: reviewRating,
      comment: reviewComment,
    });
    setReviewComment('');
  };

  const trackingUrl = `${window.location.origin}${window.location.pathname}#/suivi/${order.code}`;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('track-search')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-jeemko-navy dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.common.back}
        </button>

        <button
          type="button"
          onClick={() => navigate('receipt', { code: order.code })}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <FileText className="w-4 h-4" />
          {t.common.downloadReceipt}
        </button>
      </div>

      {/* Header Card */}
      <div className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-sm font-bold text-jeemko-red">{order.code}</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-0.5">
            {productionStatusLabel(order.productionStatus, lang)}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {paymentStatusLabel(order.paymentStatus, lang)} · {deliveryStatusLabel(order.deliveryStatus, lang)} ·{' '}
            <span className="tabular-nums">{lang === 'fr' ? 'Prévu le' : 'Due'} {order.dueDate}</span>
          </p>
        </div>
        <div className="sm:text-right">
          <p className="text-xs text-slate-500">{t.common.balance}</p>
          <p className="font-display text-2xl font-bold tabular-nums">{formatFcfa(order.remainingBalance)}</p>
        </div>
      </div>

      {/* Unpaid Deposit Prompt */}
      {order.paymentStatus === 'deposit_unpaid' && (
        <div className="rounded-2xl bg-jeemko-navy text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1">
            <p className="text-xs uppercase font-bold text-jeemko-yellow tracking-wider">
              {t.common.demoMode} · {lang === 'fr' ? 'Acompte requis' : 'Deposit required'}
            </p>
            <p className="font-display text-2xl font-bold tabular-nums">
              {formatFcfa(order.depositRequired)}
            </p>
            <p className="text-xs text-slate-300">
              {lang === 'fr'
                ? 'Choisissez un moyen de paiement pour lancer la fabrication.'
                : 'Select a method to start workshop printing.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(['wave', 'orange_money'] as PaymentMethod[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setPayMethod(m)}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold ${
                  payMethod === m ? 'border-jeemko-yellow bg-white/15' : 'border-white/20'
                }`}
              >
                <PaymentBadge method={m} size="sm" />
                {paymentMethodLabel(m)}
              </button>
            ))}
            <button
              type="button"
              onClick={handleSimulateDeposit}
              className="px-5 py-2.5 rounded-xl bg-jeemko-yellow text-jeemko-navy font-bold text-xs"
            >
              {lang === 'fr' ? 'Simuler le versement' : 'Simulate payment'}
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live 6-step Vertical Timeline */}
        <div className="lg:col-span-7 bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6">
          <h2 className="font-display font-bold text-lg">
            {lang === 'fr' ? 'Avancement en atelier' : 'Workshop progress'}
          </h2>
          <ol className="relative space-y-5">
            {steps.map((step, idx) => {
              const done = idx < activeIdx;
              const current = idx === activeIdx;
              const date = order.timelineDates[step.key];
              return (
                <li key={step.key} className="relative flex gap-4">
                  {idx < steps.length - 1 && (
                    <span
                      className={`absolute left-[13px] top-7 bottom-[-20px] w-0.5 ${
                        done ? 'bg-jeemko-red' : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    />
                  )}
                  <span
                    className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      done
                        ? 'bg-jeemko-red text-white'
                        : current
                          ? 'bg-jeemko-yellow text-jeemko-navy ring-4 ring-jeemko-yellow/25'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                    }`}
                  >
                    {done ? <Check className="w-4 h-4" /> : idx + 1}
                  </span>
                  <div className="pt-0.5">
                    <p
                      className={`font-semibold text-sm ${
                        current
                          ? 'text-jeemko-navy dark:text-white font-bold'
                          : done
                            ? 'text-slate-700 dark:text-slate-200'
                            : 'text-slate-400'
                      }`}
                    >
                      {step.label}
                    </p>
                    {date && <p className="text-xs text-slate-500 tabular-nums mt-0.5">{date}</p>}
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Messages thread */}
          <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <h3 className="font-display font-bold text-base">
              {lang === 'fr' ? 'Message à l’atelier' : 'Message the workshop'}
            </h3>
            {order.messages.length > 0 && (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {order.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-3 rounded-xl text-sm ${
                      m.sender === 'client'
                        ? 'bg-slate-100 dark:bg-slate-800 ml-6'
                        : 'bg-jeemko-navy text-white mr-6'
                    }`}
                  >
                    <p>{m.text}</p>
                    <p className="text-[10px] opacity-60 mt-1 tabular-nums">
                      {m.sender === 'client' ? 'Vous' : 'Jeemko Lab'} · {m.timestamp}
                    </p>
                  </div>
                ))}
              </div>
            )}
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder={lang === 'fr' ? 'Ex. Livraison après 18 h svp…' : 'E.g. Please deliver after 6pm…'}
                className="flex-1 h-10 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
              />
              <button
                type="submit"
                className="h-10 px-3.5 rounded-xl bg-jeemko-navy dark:bg-jeemko-yellow text-white dark:text-jeemko-navy font-bold inline-flex items-center gap-1.5 text-xs"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Right Side Summary, QR & Review */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h3 className="font-display font-bold text-base">{lang === 'fr' ? 'Détails' : 'Order details'}</h3>
            <ul className="space-y-2.5 text-sm">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-3">
                  <span className="text-slate-700 dark:text-slate-200">
                    {item.quantity} × {item.productName}
                    {item.config.text ? ` (« ${item.config.text} »)` : ''}
                  </span>
                  <span className="font-bold tabular-nums shrink-0">
                    {formatFcfa(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">{t.common.total}</span>
                <span className="font-bold tabular-nums">{formatFcfa(order.total)}</span>
              </div>
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>{lang === 'fr' ? 'Déjà payé' : 'Paid'}</span>
                <span className="font-bold tabular-nums">{formatFcfa(order.paidAmount)}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <QrCodeSvg value={trackingUrl} size={76} />
              <div className="text-xs text-slate-500 space-y-1.5">
                <p>{lang === 'fr' ? 'Lien de suivi personnel' : 'Personal tracking link'}</p>
                <a
                  href={buildWhatsappUrl(settings.whatsappPhone, `Bonjour, concernant ma commande ${order.code}`)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-emerald-600 font-bold hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp atelier
                </a>
              </div>
            </div>
          </div>

          {order.deliveryStatus === 'delivered' && !order.reviewSubmitted && (
            <form
              onSubmit={handleSendReview}
              className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3"
            >
              <h3 className="font-display font-bold text-base">
                {lang === 'fr' ? 'Votre avis nous aide beaucoup' : 'Leave a review'}
              </h3>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setReviewRating(n)}
                    className="p-0.5 text-jeemko-yellow"
                    aria-label={`${n}/5`}
                  >
                    <Star className={`w-5 h-5 ${n <= reviewRating ? 'fill-current' : 'opacity-30'}`} />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder={lang === 'fr' ? 'Comment s’est passée votre commande ?' : 'How was your experience?'}
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
              />
              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-jeemko-navy dark:bg-jeemko-yellow text-white dark:text-jeemko-navy font-bold text-xs"
              >
                {lang === 'fr' ? 'Publier mon avis' : 'Submit review'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

/* 3. CLIENT QUOTE DETAIL (ACCEPT / REFUSE) */
export const ClientQuoteDetailPage: React.FC<TrackingNavProps & { quoteCode: string }> = ({
  quoteCode,
  navigate,
}) => {
  const { quotes, settings, acceptQuote, refuseQuote, lang } = useStore();
  const quote = quotes.find((q) => q.code === quoteCode) || quotes[0];
  const [zoneId, setZoneId] = useState(quote?.deliveryZoneId || 'dakar');
  const [address, setAddress] = useState(quote?.deliveryAddress || '');

  if (!quote) return null;

  const zone = settings.deliveryZones.find((z) => z.id === zoneId) || settings.deliveryZones[0];
  const grandTotal = (quote.quotedPrice || 0) + zone.fee;
  const deposit = computeDeposit(grandTotal, settings.depositPercent);

  const handleAccept = () => {
    const order = acceptQuote(quote.code, {
      deliveryZoneId: zoneId,
      deliveryAddress: address || settings.pickupAddress,
      acceptedBy: 'client',
    });
    if (order) navigate('track-detail', { code: order.code });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <button
        type="button"
        onClick={() => navigate('track-search')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-jeemko-navy dark:hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" />
        Retour
      </button>

      <div className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div>
            <p className="font-mono text-sm font-bold text-jeemko-red">{quote.code}</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">{quote.title}</h1>
            <p className="text-sm text-slate-500 mt-1">{quoteStatusLabel(quote.status, lang)}</p>
          </div>
          {quote.quotedPrice && (
            <div className="sm:text-right">
              <p className="text-xs text-slate-500">{lang === 'fr' ? 'Prix proposé' : 'Quoted price'}</p>
              <p className="font-display text-3xl font-bold tabular-nums">{formatFcfa(quote.quotedPrice)}</p>
              {quote.quotedLeadTime && (
                <p className="text-xs text-slate-500 mt-0.5">{lang === 'fr' ? 'Délai :' : 'Lead time:'} {quote.quotedLeadTime}</p>
              )}
            </div>
          )}
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{quote.details}</p>

        {quote.status === 'quoted' && quote.quotedPrice && (
          <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <h2 className="font-display font-bold text-lg">
              {lang === 'fr' ? 'Accepter ce devis' : 'Accept this quote'}
            </h2>
            <div className="space-y-2">
              {settings.deliveryZones.map((z) => (
                <label
                  key={z.id}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer text-sm"
                >
                  <span className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="qzone"
                      checked={zoneId === z.id}
                      onChange={() => setZoneId(z.id)}
                      className="accent-jeemko-red"
                    />
                    {lang === 'en' ? z.labelEn : z.label}
                  </span>
                  <span className="font-bold tabular-nums">{z.fee === 0 ? 'Gratuit' : formatFcfa(z.fee)}</span>
                </label>
              ))}
            </div>
            {zoneId !== 'pickup' && (
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Adresse / quartier de livraison"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
              />
            )}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 text-sm space-y-1">
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span className="tabular-nums">{formatFcfa(grandTotal)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>Acompte ({settings.depositPercent} %)</span>
                <span className="tabular-nums font-semibold">{formatFcfa(deposit)}</span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleAccept}
                className="flex-1 h-12 rounded-xl bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy font-bold text-sm"
              >
                {lang === 'fr' ? 'Accepter et passer à l’acompte' : 'Accept & pay deposit'}
              </button>
              <button
                type="button"
                onClick={() => refuseQuote(quote.code, 'client')}
                className="h-12 px-5 rounded-xl border border-slate-300 dark:border-slate-600 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {lang === 'fr' ? 'Refuser' : 'Decline'}
              </button>
            </div>
          </div>
        )}

        {quote.status === 'converted' && quote.orderCode && (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
              {lang === 'fr' ? `Converti en commande ${quote.orderCode}` : `Converted to order ${quote.orderCode}`}
            </span>
            <button
              type="button"
              onClick={() => navigate('track-detail', { code: quote.orderCode! })}
              className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold"
            >
              {lang === 'fr' ? 'Voir le suivi' : 'Track'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
