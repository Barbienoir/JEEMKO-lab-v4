import React from 'react';
import { ArrowLeft, Printer } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { translations } from '../../i18n/translations';
import type { ClientView } from '../../types/jeemko';
import {
  formatFcfa,
  paymentMethodLabel,
  paymentStatusLabel,
} from '../../utils/format';
import { BrandMark } from '../shared/BrandMark';
import { BrandMotif } from '../shared/BrandMotif';
import { QrCodeSvg } from '../shared/QrCodeSvg';

interface ReceiptPageProps {
  orderCode: string;
  navigate: (view: ClientView, params?: Record<string, string>) => void;
}

export const ReceiptPage: React.FC<ReceiptPageProps> = ({ orderCode, navigate }) => {
  const { orders, colors, settings, lang } = useStore();
  const t = translations[lang];

  const order = orders.find((o) => o.code === orderCode) || orders[0];
  if (!order) return null;

  const trackingUrl = `${window.location.origin}${window.location.pathname}#/suivi/${order.code}`;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('track-detail', { code: order.code })}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-jeemko-navy dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.common.back}
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy font-bold text-sm"
        >
          <Printer className="w-4 h-4" />
          {t.common.printReceipt}
        </button>
      </div>

      <article className="print-surface relative overflow-hidden bg-white text-jeemko-navy rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-10 space-y-8">
        <div className="absolute top-0 inset-x-0 h-2.5 overflow-hidden">
          <BrandMotif pattern="strata" tone="light" />
        </div>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b border-slate-200 pb-6">
          <div className="space-y-2">
            <BrandMark variant="color" subtitle={t.brandTagline} />
            <p className="text-xs text-slate-500">
              {settings.pickupAddress} · +221 {settings.whatsappPhone}
              <br />
              {settings.email}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-bold uppercase tracking-widest text-jeemko-red">
              {lang === 'fr' ? 'Reçu de commande' : 'Order receipt'}
            </p>
            <p className="font-mono text-2xl font-bold mt-1">{order.code}</p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">{order.createdAt}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div>
            <p className="text-xs font-bold uppercase text-slate-400 mb-1">
              {lang === 'fr' ? 'Client' : 'Customer'}
            </p>
            <p className="font-bold">{order.customerName}</p>
            <p className="text-slate-600 tabular-nums">{order.customerPhone}</p>
            <p className="text-slate-600">{order.customerAddress}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-bold uppercase text-slate-400 mb-1">
              {lang === 'fr' ? 'Paiement' : 'Payment'}
            </p>
            <p className="font-bold">{paymentStatusLabel(order.paymentStatus, lang)}</p>
            <p className="text-slate-600">{paymentMethodLabel(order.paymentMethod)}</p>
            <p className="text-slate-600">{order.deliveryZoneLabel}</p>
          </div>
        </div>

        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-y border-slate-200 text-xs uppercase text-slate-500 text-left">
              <th className="py-2.5 pr-3">{lang === 'fr' ? 'Article' : 'Item'}</th>
              <th className="py-2.5 px-2 text-center">{lang === 'fr' ? 'Qté' : 'Qty'}</th>
              <th className="py-2.5 pl-3 text-right">{lang === 'fr' ? 'Montant' : 'Amount'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {order.items.map((item) => {
              const col = colors.find((c) => c.id === item.config.colorId);
              return (
                <tr key={item.id}>
                  <td className="py-3 pr-3">
                    <p className="font-semibold">{item.productName}</p>
                    <p className="text-xs text-slate-500">
                      {col ? col.name : ''}
                      {item.config.size ? ` · ${item.config.size}` : ''}
                      {item.config.text ? ` · « ${item.config.text} »` : ''}
                      {item.config.stlFileName ? ` · ${item.config.stlFileName}` : ''}
                    </p>
                  </td>
                  <td className="py-3 px-2 text-center tabular-nums">{item.quantity}</td>
                  <td className="py-3 pl-3 text-right font-semibold tabular-nums">
                    {formatFcfa(item.unitPrice * item.quantity)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pt-4 border-t border-slate-200">
          <div className="flex items-center gap-3">
            <QrCodeSvg value={trackingUrl} size={88} />
            <p className="text-xs text-slate-500 max-w-[200px]">
              {lang === 'fr'
                ? 'Scannez ce QR code pour consulter l’avancement en direct.'
                : 'Scan this QR code to check live status.'}
            </p>
          </div>

          <div className="w-full sm:w-64 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>{lang === 'fr' ? 'Sous-total' : 'Subtotal'}</span>
              <span className="tabular-nums">{formatFcfa(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>{t.common.delivery}</span>
              <span className="tabular-nums">
                {order.deliveryFee === 0 ? t.common.free : formatFcfa(order.deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between font-bold text-base pt-2 border-t border-slate-200">
              <span>{t.common.total}</span>
              <span className="tabular-nums">{formatFcfa(order.total)}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-semibold">
              <span>{lang === 'fr' ? 'Montant payé' : 'Amount paid'}</span>
              <span className="tabular-nums">{formatFcfa(order.paidAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-700 font-semibold">
              <span>{t.common.balance}</span>
              <span className="tabular-nums">{formatFcfa(order.remainingBalance)}</span>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
};
