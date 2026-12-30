import React, { useState } from 'react';
import {
  ArrowLeft,
  Box,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type {
  AdminView,
  DeliveryStatus,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  ProductionStatus,
} from '../../types/jeemko';
import {
  buildWhatsappUrl,
  deliveryStatusLabel,
  formatFcfa,
  orderStatusLabel,
  paymentMethodLabel,
  paymentStatusLabel,
  productionStatusLabel,
} from '../../utils/format';
import { Viewer3D } from '../studio/Viewer3D';

interface AdminOrderDetailProps {
  orderCode: string;
  navigateAdmin: (view: AdminView, entityId?: string) => void;
  onOpenReceipt: (code: string) => void;
}

export const AdminOrderDetail: React.FC<AdminOrderDetailProps> = ({
  orderCode,
  navigateAdmin,
  onOpenReceipt,
}) => {
  const {
    orders,
    colors,
    getStlBuffer,
    verifyDeposit,
    updateOrderStatuses,
    advanceOrderWorkflow,
    addOrderMessage,
    updateOrderNote,
    updateOrderDueDate,
    archiveOrder,
    cancelOrder,
    darkMode,
    lang,
  } = useStore();

  const order = orders.find((o) => o.code === orderCode) || orders[0];
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [verifyMethod, setVerifyMethod] = useState<PaymentMethod>(order?.paymentMethod || 'wave');
  const [verifyStatus, setVerifyStatus] = useState<PaymentStatus>('deposit_paid');
  const [replyText, setReplyText] = useState('');
  const [previewItemIdx, setPreviewItemIdx] = useState<number | null>(null);
  const [dueEdit, setDueEdit] = useState(order?.dueDate || '');

  if (!order) return null;

  const primaryCtaLabel = () => {
    if (order.paymentStatus === 'to_verify') return lang === 'fr' ? 'Vérifier l’acompte' : 'Verify deposit';
    if (order.productionStatus === 'to_validate') return lang === 'fr' ? 'Valider pour lancement' : 'Validate order';
    if (order.productionStatus === 'to_launch') return lang === 'fr' ? 'Lancer la fabrication' : 'Start printing';
    if (order.productionStatus === 'printing') return lang === 'fr' ? 'Passer au contrôle qualité' : 'Move to QC';
    if (order.productionStatus === 'quality_check') return lang === 'fr' ? 'Marquer prête' : 'Mark ready';
    if (order.deliveryStatus === 'to_hand_over' || order.deliveryStatus === 'to_prepare')
      return lang === 'fr' ? 'Confier au livreur' : 'Hand to courier';
    if (order.deliveryStatus === 'in_delivery') return lang === 'fr' ? 'Confirmer la livraison' : 'Confirm delivery';
    if (order.paymentStatus !== 'paid') return lang === 'fr' ? 'Encaisser le solde' : 'Collect balance';
    return null;
  };

  const cta = primaryCtaLabel();
  const previewItem = previewItemIdx !== null ? order.items[previewItemIdx] : null;
  const previewColor = previewItem
    ? colors.find((c) => c.id === previewItem.config.colorId)
    : undefined;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigateAdmin('orders')}
            className="w-9 h-9 rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <p className="font-mono text-xs font-bold text-jeemko-red">
              {order.code} · {order.createdAt}
            </p>
            <h1 className="font-display text-2xl font-bold">{order.customerName}</h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenReceipt(order.code)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Reçu
          </button>
          {cta && (
            <button
              type="button"
              onClick={() =>
                order.paymentStatus === 'to_verify'
                  ? setVerifyOpen(true)
                  : advanceOrderWorkflow(order.code)
              }
              className="px-4 py-2 rounded-xl bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy text-xs font-bold"
            >
              {cta}
            </button>
          )}
        </div>
      </div>

      {/* 4 Decoupled Status Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-800 space-y-2">
          <p className="text-[11px] font-bold uppercase text-slate-400">Commande</p>
          <select
            value={order.orderStatus}
            onChange={(e) => updateOrderStatuses(order.code, { orderStatus: e.target.value as OrderStatus })}
            className="w-full text-sm font-bold bg-transparent focus:outline-none"
          >
            {(['in_progress', 'completed', 'cancelled'] as OrderStatus[]).map((s) => (
              <option key={s} value={s} className="text-jeemko-navy">
                {orderStatusLabel(s, lang)}
              </option>
            ))}
          </select>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-800 space-y-2">
          <p className="text-[11px] font-bold uppercase text-slate-400">Paiement</p>
          <select
            value={order.paymentStatus}
            onChange={(e) =>
              verifyDeposit(order.code, {
                paymentStatus: e.target.value as PaymentStatus,
                paymentMethod: order.paymentMethod,
              })
            }
            className="w-full text-sm font-bold bg-transparent focus:outline-none"
          >
            {(['to_verify', 'deposit_paid', 'paid', 'deposit_unpaid', 'refunded'] as PaymentStatus[]).map((s) => (
              <option key={s} value={s} className="text-jeemko-navy">
                {paymentStatusLabel(s, lang)}
              </option>
            ))}
          </select>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-800 space-y-2">
          <p className="text-[11px] font-bold uppercase text-slate-400">Fabrication</p>
          <select
            value={order.productionStatus}
            onChange={(e) => updateOrderStatuses(order.code, { productionStatus: e.target.value as ProductionStatus })}
            className="w-full text-sm font-bold bg-transparent focus:outline-none"
          >
            {(['to_validate', 'to_launch', 'printing', 'quality_check', 'ready'] as ProductionStatus[]).map((s) => (
              <option key={s} value={s} className="text-jeemko-navy">
                {productionStatusLabel(s, lang)}
              </option>
            ))}
          </select>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-800 space-y-2">
          <p className="text-[11px] font-bold uppercase text-slate-400">Livraison</p>
          <select
            value={order.deliveryStatus}
            onChange={(e) => updateOrderStatuses(order.code, { deliveryStatus: e.target.value as DeliveryStatus })}
            className="w-full text-sm font-bold bg-transparent focus:outline-none"
          >
            {(['to_prepare', 'to_hand_over', 'in_delivery', 'delivered'] as DeliveryStatus[]).map((s) => (
              <option key={s} value={s} className="text-jeemko-navy">
                {deliveryStatusLabel(s, lang)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Items, Messages, History */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="font-display font-bold text-lg">
              {lang === 'fr' ? 'Pièces à fabriquer' : 'Items to print'}
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {order.items.map((item, idx) => {
                const col = colors.find((c) => c.id === item.config.colorId);
                return (
                  <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <p className="font-bold text-sm">
                        {item.quantity} × {item.productName}
                      </p>
                      <p className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1">
                          <span
                            className="w-3 h-3 rounded-full border border-slate-300"
                            style={{ backgroundColor: col?.hex || '#F6C343' }}
                          />
                          {col?.name}
                        </span>
                        <span>Taille {item.config.size}</span>
                        {item.config.text && <span>Texte : « {item.config.text} »</span>}
                        {item.config.stlFileName && <span>STL : {item.config.stlFileName} ({item.config.stlDimensionsMm})</span>}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPreviewItemIdx(idx)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold"
                      >
                        <Box className="w-3.5 h-3.5" />
                        3D
                      </button>
                      <span className="font-bold text-sm tabular-nums">
                        {formatFcfa(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Messages synced with client tracking page */}
          <section className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="font-display font-bold text-lg">
              {lang === 'fr' ? 'Messages client' : 'Customer messages'}
            </h2>
            {order.messages.length === 0 ? (
              <p className="text-xs text-slate-500">Aucun message pour l’instant.</p>
            ) : (
              <div className="space-y-2">
                {order.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-3 rounded-xl text-sm ${
                      m.sender === 'atelier'
                        ? 'bg-jeemko-navy text-white ml-8'
                        : 'bg-slate-100 dark:bg-slate-800 mr-8'
                    }`}
                  >
                    <p>{m.text}</p>
                    <p className="text-[10px] opacity-60 mt-1 tabular-nums">
                      {m.sender === 'atelier' ? 'Atelier' : order.customerName} · {m.timestamp}
                    </p>
                  </div>
                ))}
              </div>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!replyText.trim()) return;
                addOrderMessage(order.code, 'atelier', replyText);
                setReplyText('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Répondre au client (visible sur son lien de suivi)…"
                className="flex-1 h-10 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
              />
              <button
                type="submit"
                className="h-10 px-4 rounded-xl bg-jeemko-navy dark:bg-jeemko-yellow text-white dark:text-jeemko-navy text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                Envoyer
              </button>
            </form>
          </section>

          {/* Timestamped History */}
          <section className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <h2 className="font-display font-bold text-lg">Historique</h2>
            <ul className="space-y-2 text-xs">
              {order.history.map((h) => (
                <li key={h.id} className="flex justify-between gap-4 py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
                  <span className="font-medium">{h.text}</span>
                  <span className="text-slate-400 tabular-nums shrink-0">{h.timestamp}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right: Customer, Finances, Internal Note, Actions */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3 text-sm">
            <h3 className="font-display font-bold text-base">Client & livraison</h3>
            <p className="font-bold">{order.customerName}</p>
            <p className="text-slate-500 tabular-nums">{order.customerPhone}</p>
            <p className="text-slate-600 dark:text-slate-300">{order.customerAddress} · {order.deliveryZoneLabel}</p>
            <a
              href={buildWhatsappUrl(order.customerPhone, `Bonjour ${order.customerName}, concernant votre commande Jeemko Lab ${order.code} :`)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold mt-2"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp client
            </a>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-500 shrink-0">Date prévue :</label>
              <input
                type="text"
                value={dueEdit}
                onChange={(e) => setDueEdit(e.target.value)}
                className="flex-1 h-8 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold"
              />
              <button
                type="button"
                onClick={() => updateOrderDueDate(order.code, dueEdit)}
                className="px-2.5 h-8 rounded-lg bg-slate-200 dark:bg-slate-700 text-xs font-bold"
              >
                OK
              </button>
            </div>
          </section>

          <section className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-2.5 text-sm">
            <h3 className="font-display font-bold text-base">Paiement</h3>
            <div className="flex justify-between">
              <span className="text-slate-500">Total</span>
              <span className="font-bold tabular-nums">{formatFcfa(order.total)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Acompte requis</span>
              <span className="font-semibold tabular-nums">{formatFcfa(order.depositRequired)}</span>
            </div>
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
              <span>Payé</span>
              <span className="font-bold tabular-nums">{formatFcfa(order.paidAmount)}</span>
            </div>
            <div className="flex justify-between font-bold pt-2 border-t border-slate-100 dark:border-slate-800">
              <span>Solde restant</span>
              <span className="tabular-nums">{formatFcfa(order.remainingBalance)}</span>
            </div>
            <p className="text-xs text-slate-500 pt-1">
              Moyen : {paymentMethodLabel(order.paymentMethod)}
            </p>
            <button
              type="button"
              onClick={() => setVerifyOpen(true)}
              className="w-full h-10 mt-2 rounded-xl bg-jeemko-navy dark:bg-jeemko-yellow text-white dark:text-jeemko-navy text-xs font-bold"
            >
              Vérifier / mettre à jour le paiement
            </button>
          </section>

          <section className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-2.5">
            <h3 className="font-display font-bold text-base">Note interne atelier</h3>
            <textarea
              rows={3}
              value={order.internalNote}
              onChange={(e) => updateOrderNote(order.code, e.target.value)}
              placeholder="Visible uniquement par l’équipe atelier…"
              className="w-full p-3 rounded-xl bg-amber-50/60 dark:bg-slate-900 border border-amber-200 dark:border-slate-700 text-xs"
            />
          </section>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                archiveOrder(order.code);
                navigateAdmin('orders');
              }}
              className="flex-1 h-10 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
            >
              Archiver
            </button>
            <button
              type="button"
              onClick={() => cancelOrder(order.code)}
              className="flex-1 h-10 rounded-xl border border-red-200 dark:border-red-900 text-jeemko-red text-xs font-bold"
            >
              Annuler la commande
            </button>
          </div>
        </div>
      </div>

      {/* Verify Deposit Modal */}
      {verifyOpen && (
        <div className="fixed inset-0 z-50 bg-jeemko-navy/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-700 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">Vérifier le paiement · {order.code}</h3>
              <button type="button" onClick={() => setVerifyOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Statut confirmé</label>
                <select
                  value={verifyStatus}
                  onChange={(e) => setVerifyStatus(e.target.value as PaymentStatus)}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                >
                  <option value="deposit_paid">Acompte reçu ({formatFcfa(order.depositRequired)})</option>
                  <option value="paid">Totalité reçue ({formatFcfa(order.total)})</option>
                  <option value="deposit_unpaid">Acompte non reçu</option>
                  <option value="refunded">Remboursé</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Moyen utilisé</label>
                <select
                  value={verifyMethod}
                  onChange={(e) => setVerifyMethod(e.target.value as PaymentMethod)}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                >
                  <option value="wave">Wave</option>
                  <option value="orange_money">Orange Money</option>
                  <option value="cash">Espèces</option>
                </select>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                verifyDeposit(order.code, { paymentStatus: verifyStatus, paymentMethod: verifyMethod });
                setVerifyOpen(false);
              }}
              className="w-full h-11 rounded-xl bg-emerald-600 text-white font-bold text-sm inline-flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              Confirmer la vérification
            </button>
          </div>
        </div>
      )}

      {/* 3D Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 bg-jeemko-navy/70 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white dark:bg-[#0D1520] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">{previewItem.productName}</h3>
              <button type="button" onClick={() => setPreviewItemIdx(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <Viewer3D
              modelKind={previewItem.model3d}
              colorHex={previewColor?.hex || '#F6C343'}
              text={previewItem.config.text}
              fontStyle={previewItem.config.fontStyle}
              reliefStyle={previewItem.config.reliefStyle}
              finish={previewItem.config.finish}
              size={previewItem.config.size}
              logoPreset={previewItem.config.logoPreset}
              customLogoDataUrl={previewItem.config.customLogoDataUrl}
              stlBuffer={previewItem.config.stlId ? getStlBuffer(previewItem.config.stlId) : null}
              darkBg={darkMode}
              heightClass="h-[340px]"
            />
          </div>
        </div>
      )}
    </div>
  );
};
