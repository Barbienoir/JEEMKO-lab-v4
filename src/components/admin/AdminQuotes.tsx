import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Calculator, MessageCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { AdminView } from '../../types/jeemko';
import {
  buildWhatsappUrl,
  computeQuoteEstimate,
  formatFcfa,
  quoteStatusLabel,
} from '../../utils/format';

interface AdminQuotesProps {
  selectedCode?: string;
  navigateAdmin: (view: AdminView, entityId?: string) => void;
}

export const AdminQuotes: React.FC<AdminQuotesProps> = ({ selectedCode, navigateAdmin }) => {
  const { quotes, settings, sendQuoteProposal, acceptQuote, refuseQuote, lang } = useStore();
  const [filter, setFilter] = useState<'all' | 'todo' | 'b2b' | 'custom'>('all');

  const selected = selectedCode ? quotes.find((q) => q.code === selectedCode) : null;

  if (selected) {
    return (
      <QuoteDetailPanel
        quote={selected}
        onBack={() => navigateAdmin('quotes')}
        navigateAdmin={navigateAdmin}
        pricing={settings.pricing}
        sendQuoteProposal={sendQuoteProposal}
        acceptQuote={acceptQuote}
        refuseQuote={refuseQuote}
      />
    );
  }

  const list = quotes.filter((q) => {
    if (filter === 'todo') return q.status === 'received' || q.status === 'studying';
    if (filter === 'b2b') return q.type === 'b2b';
    if (filter === 'custom') return q.type === 'stl' || q.type === 'photo' || q.type === 'idea';
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['all', lang === 'fr' ? 'Tous' : 'All'],
            ['todo', lang === 'fr' ? 'À traiter' : 'To review'],
            ['b2b', 'Lots B2B'],
            ['custom', lang === 'fr' ? 'Sur mesure / STL' : 'Custom / STL'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border ${
              filter === id
                ? 'bg-jeemko-navy text-white border-jeemko-navy dark:bg-jeemko-yellow dark:text-jeemko-navy'
                : 'bg-white dark:bg-[#0D1520] border-slate-200 dark:border-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {list.map((q) => (
          <button
            key={q.id}
            type="button"
            onClick={() => navigateAdmin('quote-detail', q.code)}
            className="w-full p-5 rounded-2xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-800 hover:border-slate-400 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
          >
            <div className="min-w-0 space-y-1">
              <p className="font-mono text-xs font-bold text-jeemko-red">
                {q.code} · <span className="font-sans text-slate-500 uppercase">{q.type}</span>
              </p>
              <p className="font-display font-bold text-lg truncate">{q.title}</p>
              <p className="text-xs text-slate-500">
                {q.customerName}
                {q.customerOrg ? ` (${q.customerOrg})` : ''} · {q.customerPhone} · {quoteStatusLabel(q.status, lang)}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {q.quotedPrice && (
                <span className="font-bold text-sm tabular-nums">{formatFcfa(q.quotedPrice)}</span>
              )}
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

interface QuoteDetailPanelProps {
  quote: ReturnType<typeof useStore>['quotes'][number];
  onBack: () => void;
  navigateAdmin: (view: AdminView, entityId?: string) => void;
  pricing: ReturnType<typeof useStore>['settings']['pricing'];
  sendQuoteProposal: ReturnType<typeof useStore>['sendQuoteProposal'];
  acceptQuote: ReturnType<typeof useStore>['acceptQuote'];
  refuseQuote: ReturnType<typeof useStore>['refuseQuote'];
}

const QuoteDetailPanel: React.FC<QuoteDetailPanelProps> = ({
  quote,
  onBack,
  navigateAdmin,
  pricing,
  sendQuoteProposal,
  acceptQuote,
  refuseQuote,
}) => {
  const [grams, setGrams] = useState(quote.estimatedGrams || 40);
  const [hours, setHours] = useState(quote.estimatedHours || 2);
  const autoPrice = computeQuoteEstimate(grams, hours, pricing);
  const [manualPrice, setManualPrice] = useState(quote.quotedPrice ? String(quote.quotedPrice) : '');
  const [leadTime, setLeadTime] = useState(quote.quotedLeadTime || '3 à 5 jours');

  const finalPrice = manualPrice.trim() ? Math.max(0, Number(manualPrice)) : autoPrice;

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-jeemko-navy dark:hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" />
        Retour aux demandes
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div>
            <p className="font-mono text-xs font-bold text-jeemko-red">{quote.code}</p>
            <h1 className="font-display text-2xl font-bold mt-0.5">{quote.title}</h1>
            <p className="text-xs text-slate-500 mt-1">
              {quote.customerName}
              {quote.customerOrg ? ` · ${quote.customerOrg}` : ''} · {quote.customerPhone}
            </p>
          </div>

          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed bg-slate-50 dark:bg-slate-900 p-4 rounded-xl">
            {quote.details}
          </p>

          {quote.filePreviewDataUrl && (
            <img
              src={quote.filePreviewDataUrl}
              alt="Croquis client"
              className="max-h-64 rounded-xl border border-slate-200 dark:border-slate-700"
            />
          )}

          {quote.fileName && (
            <p className="text-xs text-slate-500">
              Pièce jointe : <strong>{quote.fileName}</strong>
              {quote.stlDimensionsMm ? ` · ${quote.stlDimensionsMm}` : ''}
            </p>
          )}

          <a
            href={buildWhatsappUrl(
              quote.customerPhone,
              `Bonjour ${quote.customerName}, suite à votre demande Jeemko Lab ${quote.code} (${quote.title}), nous vous proposons ${formatFcfa(finalPrice)} (délai ${leadTime}).`,
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
          >
            <MessageCircle className="w-4 h-4" />
            Envoyer sur WhatsApp
          </a>
        </div>

        {/* Interactive Calculator */}
        <div className="lg:col-span-5 bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center gap-2 font-display font-bold text-lg">
            <Calculator className="w-5 h-5 text-jeemko-red" />
            Calculateur de devis
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-500 mb-1">Grammes PLA+</label>
              <input
                type="number"
                min={1}
                value={grams}
                onChange={(e) => setGrams(Math.max(1, Number(e.target.value)))}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold tabular-nums"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-500 mb-1">Heures d’impression</label>
              <input
                type="number"
                min={0.5}
                step={0.5}
                value={hours}
                onChange={(e) => setHours(Math.max(0.5, Number(e.target.value)))}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold tabular-nums"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 text-xs flex justify-between items-center">
            <span className="text-slate-500">Estimation formule atelier</span>
            <span className="font-bold text-base tabular-nums">{formatFcfa(autoPrice)}</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              Prix final manuel (optionnel)
            </label>
            <input
              type="number"
              value={manualPrice}
              onChange={(e) => setManualPrice(e.target.value)}
              placeholder={`${autoPrice}`}
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Délai annoncé</label>
            <input
              type="text"
              value={leadTime}
              onChange={(e) => setLeadTime(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>

          <div className="space-y-2 pt-2">
            <button
              type="button"
              onClick={() =>
                sendQuoteProposal(quote.code, {
                  quotedPrice: finalPrice,
                  quotedLeadTime: leadTime,
                  manualPrice: Boolean(manualPrice.trim()),
                })
              }
              className="w-full h-11 rounded-xl bg-jeemko-yellow text-jeemko-navy font-bold text-sm"
            >
              Envoyer le devis ({formatFcfa(finalPrice)})
            </button>

            {quote.quotedPrice && quote.status !== 'converted' && (
              <button
                type="button"
                onClick={() => {
                  const ord = acceptQuote(quote.code, {
                    deliveryZoneId: quote.deliveryZoneId || 'dakar',
                    deliveryAddress: quote.deliveryAddress || 'Dakar',
                    acceptedBy: 'atelier',
                  });
                  if (ord) navigateAdmin('order-detail', ord.code);
                }}
                className="w-full h-10 rounded-xl bg-emerald-600 text-white font-bold text-xs"
              >
                Convertir en commande (accepté WhatsApp)
              </button>
            )}

            {quote.status !== 'refused' && quote.status !== 'converted' && (
              <button
                type="button"
                onClick={() => refuseQuote(quote.code, 'atelier')}
                className="w-full h-10 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-500"
              >
                Marquer refusé
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
