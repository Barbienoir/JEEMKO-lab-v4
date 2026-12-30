import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Printer,
  Wallet,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { AdminView } from '../../types/jeemko';
import {
  formatFcfa,
  paymentMethodLabel,
  productionStatusLabel,
} from '../../utils/format';
import { BrandMotif } from '../shared/BrandMotif';

interface AdminDashboardProps {
  navigateAdmin: (view: AdminView, entityId?: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ navigateAdmin }) => {
  const { orders, quotes, settings, advanceOrderWorkflow, lang } = useStore();

  const activeOrders = orders.filter((o) => !o.archived && o.orderStatus !== 'cancelled');
  const lateOrders = activeOrders.filter((o) => o.isLate && o.orderStatus === 'in_progress');
  const toVerify = activeOrders.filter((o) => o.paymentStatus === 'to_verify');
  const printing = activeOrders.filter((o) => o.productionStatus === 'printing');
  const ready = activeOrders.filter((o) => o.productionStatus === 'ready' && o.deliveryStatus !== 'delivered');

  const receivedVerified = activeOrders.reduce((s, o) => s + o.paidAmount, 0);
  const stillToReceive = activeOrders.reduce((s, o) => s + o.remainingBalance, 0);
  const totalRevenue = activeOrders.reduce((s, o) => s + o.total, 0);

  const pendingQuotes = quotes.filter((q) => q.status === 'received' || q.status === 'studying');
  const sentQuotes = quotes.filter((q) => q.status === 'quoted');

  // Prioritized "À faire maintenant" queue
  const priorityQueue = [
    ...lateOrders.map((o) => ({ order: o, reason: lang === 'fr' ? 'En retard' : 'Late', tone: 'text-jeemko-red', action: 'Avancer' })),
    ...toVerify.map((o) => ({ order: o, reason: `Acompte ${paymentMethodLabel(o.paymentMethod)} à vérifier`, tone: 'text-amber-600 dark:text-amber-400', action: 'Vérifier' })),
    ...ready.map((o) => ({ order: o, reason: lang === 'fr' ? 'Prête à remettre' : 'Ready for delivery', tone: 'text-emerald-600 dark:text-emerald-400', action: 'Livrer' })),
  ].slice(0, 6);

  // Pilot 10-orders progress ring
  const target = settings.pilotTarget || 10;
  const completedCount = activeOrders.filter((o) => o.orderStatus === 'completed').length;
  const pct = Math.min(100, Math.round((completedCount / target) * 100));
  const r = 42;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <div className="space-y-6">
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: lang === 'fr' ? 'En retard' : 'Late',
            value: lateOrders.length,
            icon: AlertTriangle,
            accent: 'text-jeemko-red',
            onClick: () => navigateAdmin('orders'),
          },
          {
            label: lang === 'fr' ? 'Acomptes à vérifier' : 'Deposits to verify',
            value: toVerify.length,
            icon: Wallet,
            accent: 'text-amber-600 dark:text-amber-400',
            onClick: () => navigateAdmin('orders'),
          },
          {
            label: lang === 'fr' ? 'En fabrication' : 'Printing',
            value: printing.length,
            icon: Printer,
            accent: 'text-sky-600 dark:text-sky-400',
            onClick: () => navigateAdmin('orders'),
          },
          {
            label: lang === 'fr' ? 'Prêtes à remettre' : 'Ready',
            value: ready.length,
            icon: CheckCircle2,
            accent: 'text-emerald-600 dark:text-emerald-400',
            onClick: () => navigateAdmin('orders'),
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={kpi.onClick}
              className="text-left p-5 rounded-2xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-800 hover:border-slate-400 transition-colors"
            >
              <div className="flex items-center justify-between">
                <Icon className={`w-5 h-5 ${kpi.accent}`} />
                <span className="font-display text-3xl font-extrabold tabular-nums">{kpi.value}</span>
              </div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-3">
                {kpi.label}
              </p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Priority Action Queue */}
        <section className="lg:col-span-7 bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">
              {lang === 'fr' ? 'À faire maintenant' : 'Action queue'}
            </h2>
            <button
              type="button"
              onClick={() => navigateAdmin('orders')}
              className="text-xs font-bold text-jeemko-red hover:underline inline-flex items-center gap-1"
            >
              {lang === 'fr' ? 'Toutes les commandes' : 'All orders'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {priorityQueue.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              {lang === 'fr' ? 'Tout est à jour !' : 'Everything is up to date!'}
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {priorityQueue.map(({ order, reason, tone, action }) => (
                <div
                  key={`${order.code}-${reason}`}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => navigateAdmin('order-detail', order.code)}
                    className="text-left min-w-0"
                  >
                    <p className="text-xs font-mono font-bold text-jeemko-red">
                      {order.code} · <span className={`font-sans ${tone}`}>{reason}</span>
                    </p>
                    <p className="font-bold text-sm truncate mt-0.5">{order.customerName}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {order.items.map((i) => `${i.quantity} × ${i.productName}`).join(' + ')}
                    </p>
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-bold tabular-nums text-slate-600 dark:text-slate-300">
                      {formatFcfa(order.total)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        order.paymentStatus === 'to_verify'
                          ? navigateAdmin('order-detail', order.code)
                          : advanceOrderWorkflow(order.code)
                      }
                      className="px-3 py-1.5 rounded-lg bg-jeemko-yellow text-jeemko-navy text-xs font-bold"
                    >
                      {action}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right Column: Pilot Ring + Finances + Quotes */}
        <div className="lg:col-span-5 space-y-6">
          {/* Pilot 10 orders tracker */}
          <section className="relative overflow-hidden bg-jeemko-navy text-white rounded-2xl p-6 space-y-4">
            <div className="absolute inset-0 pointer-events-none opacity-65">
              <BrandMotif pattern="outline" tone="dark" />
            </div>
            <div className="relative flex items-center gap-4">
              <svg width="100" height="100" viewBox="0 0 100 100" className="shrink-0">
                <circle cx="50" cy="50" r={r} stroke="#1E293B" strokeWidth="8" fill="none" />
                <circle
                  cx="50"
                  cy="50"
                  r={r}
                  stroke="#F8BE3D"
                  strokeWidth="8"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={offset}
                  transform="rotate(-90 50 50)"
                />
                <text x="50" y="50" textAnchor="middle" dominantBaseline="central" fill="#FFFFFF" fontSize="20" fontWeight="800" className="font-display tabular-nums">
                  {completedCount}/{target}
                </text>
              </svg>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-jeemko-yellow">
                  {lang === 'fr' ? 'Phase pilote' : 'Pilot phase'}
                </p>
                <h3 className="font-display text-lg font-bold leading-snug mt-0.5">
                  {lang === 'fr'
                    ? `Les ${target} premières commandes`
                    : `First ${target} orders`}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {pct}% {lang === 'fr' ? 'complétées et soldées' : 'completed & paid'}
                </p>
              </div>
            </div>

            <div className="relative grid grid-cols-5 gap-2">
              {Array.from({ length: target }).map((_, idx) => {
                const ord = activeOrders[idx];
                const done = ord?.orderStatus === 'completed';
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => ord && navigateAdmin('order-detail', ord.code)}
                    className={`h-9 rounded-lg text-xs font-bold tabular-nums transition-colors ${
                      done
                        ? 'bg-emerald-500 text-white'
                        : ord
                          ? 'bg-jeemko-yellow/20 text-jeemko-yellow border border-jeemko-yellow/40'
                          : 'bg-white/5 text-slate-500'
                    }`}
                    title={ord ? `${ord.code} · ${productionStatusLabel(ord.productionStatus, lang)}` : undefined}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Financial Summary */}
          <section className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <h3 className="font-display font-bold text-base">
              {lang === 'fr' ? 'Situation financière' : 'Financial overview'}
            </h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">{lang === 'fr' ? 'Reçu et vérifié' : 'Verified received'}</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {formatFcfa(receivedVerified)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{lang === 'fr' ? 'Encore à recevoir' : 'Remaining balance'}</span>
                <span className="font-bold tabular-nums">{formatFcfa(stillToReceive)}</span>
              </div>
              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex justify-between font-bold text-base">
                <span>{lang === 'fr' ? 'Chiffre d’affaires' : 'Total revenue'}</span>
                <span className="tabular-nums">{formatFcfa(totalRevenue)}</span>
              </div>
            </div>
          </section>

          {/* Quotes Summary */}
          <button
            type="button"
            onClick={() => navigateAdmin('quotes')}
            className="w-full text-left bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex items-center justify-between hover:border-slate-400 transition-colors"
          >
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                {lang === 'fr' ? 'Demandes et devis' : 'Requests & quotes'}
              </p>
              <p className="font-display font-bold text-base mt-1 flex items-center gap-2">
                <Clock className="w-4 h-4 text-jeemko-red" />
                {pendingQuotes.length} {lang === 'fr' ? 'à traiter' : 'to review'} · {sentQuotes.length} {lang === 'fr' ? 'envoyés' : 'sent'}
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </div>
    </div>
  );
};
