import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Columns3,
  List,
  Search,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { translations } from '../../i18n/translations';
import type { AdminView, ProductionStatus } from '../../types/jeemko';
import {
  deliveryStatusLabel,
  formatFcfa,
  paymentStatusLabel,
  productionStatusLabel,
} from '../../utils/format';

interface AdminOrdersProps {
  navigateAdmin: (view: AdminView, entityId?: string) => void;
}

export const AdminOrders: React.FC<AdminOrdersProps> = ({ navigateAdmin }) => {
  const { orders, products, colors, advanceOrderWorkflow, lang } = useStore();
  const t = translations[lang];

  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [query, setQuery] = useState('');
  const [quickTab, setQuickTab] = useState<'all' | 'late' | 'verify'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders
      .filter((o) => !o.archived)
      .filter((o) => {
        if (quickTab === 'late') return Boolean(o.isLate && o.orderStatus === 'in_progress');
        if (quickTab === 'verify') return o.paymentStatus === 'to_verify';
        return true;
      })
      .filter((o) => {
        if (!q) return true;
        return (
          o.code.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.toLowerCase().includes(q)
        );
      });
  }, [orders, query, quickTab]);

  // Filament to prepare for verified orders not yet delivered
  const filamentPrep = useMemo(() => {
    const map = new Map<string, { colorId: string; grams: number; hours: number }>();
    let totalHours = 0;
    orders
      .filter(
        (o) =>
          !o.archived &&
          o.orderStatus === 'in_progress' &&
          (o.paymentStatus === 'deposit_paid' || o.paymentStatus === 'paid') &&
          (o.productionStatus === 'to_launch' || o.productionStatus === 'printing'),
      )
      .forEach((o) => {
        o.items.forEach((it) => {
          const prod = products.find((p) => p.id === it.productId);
          const g = (prod?.weightGrams || 30) * it.quantity;
          const h = (prod?.printHours || 1.5) * it.quantity;
          totalHours += h;
          const cur = map.get(it.config.colorId) || { colorId: it.config.colorId, grams: 0, hours: 0 };
          cur.grams += g;
          cur.hours += h;
          map.set(it.config.colorId, cur);
        });
      });
    return { items: Array.from(map.values()), totalHours: Math.round(totalHours * 10) / 10 };
  }, [orders, products]);

  const kanbanCols: ProductionStatus[] = ['to_launch', 'printing', 'quality_check', 'ready'];

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          {(
            [
              ['all', lang === 'fr' ? 'Toutes' : 'All'],
              ['late', lang === 'fr' ? 'En retard' : 'Late'],
              ['verify', lang === 'fr' ? 'Acompte à vérifier' : 'Verify deposit'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setQuickTab(id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border whitespace-nowrap ${
                quickTab === id
                  ? 'bg-jeemko-navy text-white border-jeemko-navy dark:bg-jeemko-yellow dark:text-jeemko-navy'
                  : 'bg-white dark:bg-[#0D1520] border-slate-200 dark:border-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Code, client, tél…"
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-700 text-xs"
            />
          </div>

          <div className="inline-flex p-1 rounded-xl bg-slate-200/80 dark:bg-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg ${viewMode === 'list' ? 'bg-white dark:bg-jeemko-navy shadow-sm' : 'text-slate-500'}`}
              title={t.admin.listView}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-lg ${viewMode === 'kanban' ? 'bg-white dark:bg-jeemko-navy shadow-sm' : 'text-slate-500'}`}
              title={t.admin.kanbanView}
            >
              <Columns3 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Filament summary when in Kanban */}
      {viewMode === 'kanban' && (
        <div className="bg-jeemko-navy text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-jeemko-yellow">
              {t.admin.filamentToPrep}
            </p>
            <p className="font-display font-bold text-lg mt-0.5 tabular-nums">
              {filamentPrep.totalHours} h {lang === 'fr' ? 'd’impression planifiées' : 'scheduled print time'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {filamentPrep.items.map((item) => {
              const col = colors.find((c) => c.id === item.colorId);
              return (
                <span
                  key={item.colorId}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 text-xs font-semibold tabular-nums"
                >
                  <span
                    className="w-3 h-3 rounded-full border border-white/30"
                    style={{ backgroundColor: col?.hex || '#F6C343' }}
                  />
                  {col?.name || item.colorId} · {item.grams} g
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* LIST VIEW */}
      {viewMode === 'list' ? (
        <div className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[720px]">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-3.5 px-4">Code</th>
                <th className="py-3.5 px-4">Client</th>
                <th className="py-3.5 px-4">{lang === 'fr' ? 'Paiement' : 'Payment'}</th>
                <th className="py-3.5 px-4">{lang === 'fr' ? 'Fabrication' : 'Production'}</th>
                <th className="py-3.5 px-4">{lang === 'fr' ? 'Livraison' : 'Delivery'}</th>
                <th className="py-3.5 px-4 text-right">Total</th>
                <th className="py-3.5 px-4 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((o) => (
                <tr
                  key={o.id}
                  onClick={() => navigateAdmin('order-detail', o.code)}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                >
                  <td className="py-3.5 px-4 font-mono text-xs font-bold text-jeemko-red">
                    {o.code}
                    {o.isLate && (
                      <span className="block font-sans text-[10px] text-jeemko-red font-bold">
                        En retard
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold">{o.customerName}</p>
                    <p className="text-xs text-slate-500 tabular-nums">{o.customerPhone}</p>
                  </td>
                  <td className="py-3.5 px-4 text-xs font-semibold">
                    <span
                      className={
                        o.paymentStatus === 'paid'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : o.paymentStatus === 'to_verify'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-600 dark:text-slate-300'
                      }
                    >
                      {paymentStatusLabel(o.paymentStatus, lang)}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-xs font-semibold">
                    {productionStatusLabel(o.productionStatus, lang)}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                    {deliveryStatusLabel(o.deliveryStatus, lang)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold tabular-nums">
                    {formatFcfa(o.total)}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <ArrowRight className="w-4 h-4 text-slate-400 inline" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* KANBAN VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
          {kanbanCols.map((colStatus) => {
            const colOrders = orders.filter(
              (o) =>
                !o.archived &&
                o.orderStatus === 'in_progress' &&
                o.productionStatus === colStatus,
            );
            return (
              <div
                key={colStatus}
                className="rounded-2xl bg-slate-200/55 dark:bg-slate-900/70 p-3 space-y-3"
              >
                <div className="flex items-center justify-between px-1">
                  <h3 className="font-display font-bold text-sm">
                    {productionStatusLabel(colStatus, lang)}
                  </h3>
                  <span className="text-xs font-bold text-slate-500 tabular-nums">
                    {colOrders.length}
                  </span>
                </div>

                {colOrders.map((o) => (
                  <div
                    key={o.id}
                    className="p-3.5 rounded-xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-800 space-y-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => navigateAdmin('order-detail', o.code)}
                      className="text-left w-full"
                    >
                      <p className="font-mono text-xs font-bold text-jeemko-red">{o.code}</p>
                      <p className="font-bold text-sm mt-0.5">{o.customerName}</p>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                        {o.items.map((i) => `${i.quantity} × ${i.productName}`).join(' + ')}
                      </p>
                    </button>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-[11px] text-slate-500 tabular-nums">{o.dueDate}</span>
                      <button
                        type="button"
                        onClick={() => advanceOrderWorkflow(o.code)}
                        className="px-2.5 py-1 rounded-lg bg-jeemko-yellow text-jeemko-navy text-[11px] font-bold"
                      >
                        {lang === 'fr' ? 'Étape suiv.' : 'Next step'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
