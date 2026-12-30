import React, { useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import type { AdminView } from '../../types/jeemko';
import {
  deliveryStatusLabel,
  formatFcfa,
  paymentMethodLabel,
  paymentStatusLabel,
} from '../../utils/format';

interface OpsProps {
  navigateAdmin: (view: AdminView, entityId?: string) => void;
}

export const AdminClients: React.FC<OpsProps> = ({ navigateAdmin }) => {
  const { orders } = useStore();

  const clients = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; address: string; count: number; spent: number; lastCode: string }>();
    orders.forEach((o) => {
      const key = o.customerPhone.replace(/\D/g, '');
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
        existing.spent += o.total;
      } else {
        map.set(key, {
          name: o.customerName,
          phone: o.customerPhone,
          address: o.customerAddress,
          count: 1,
          spent: o.total,
          lastCode: o.code,
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => b.spent - a.spent);
  }, [orders]);

  return (
    <div className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
      <table className="w-full text-sm text-left min-w-[600px]">
        <thead className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
          <tr>
            <th className="py-3.5 px-4">Client</th>
            <th className="py-3.5 px-4">Téléphone</th>
            <th className="py-3.5 px-4">Quartier</th>
            <th className="py-3.5 px-4 text-center">Commandes</th>
            <th className="py-3.5 px-4 text-right">Total commandé</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {clients.map((c) => (
            <tr
              key={c.phone}
              onClick={() => navigateAdmin('order-detail', c.lastCode)}
              className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
            >
              <td className="py-3.5 px-4 font-bold">{c.name}</td>
              <td className="py-3.5 px-4 tabular-nums">{c.phone}</td>
              <td className="py-3.5 px-4 text-slate-500">{c.address}</td>
              <td className="py-3.5 px-4 text-center font-bold tabular-nums">{c.count}</td>
              <td className="py-3.5 px-4 text-right font-bold tabular-nums">{formatFcfa(c.spent)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const AdminPayments: React.FC<OpsProps> = ({ navigateAdmin }) => {
  const { orders, lang } = useStore();
  return (
    <div className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
      <table className="w-full text-sm text-left min-w-[640px]">
        <thead className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
          <tr>
            <th className="py-3.5 px-4">Commande</th>
            <th className="py-3.5 px-4">Client</th>
            <th className="py-3.5 px-4">Moyen</th>
            <th className="py-3.5 px-4">Statut</th>
            <th className="py-3.5 px-4 text-right">Payé</th>
            <th className="py-3.5 px-4 text-right">Solde</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {orders.map((o) => (
            <tr
              key={o.id}
              onClick={() => navigateAdmin('order-detail', o.code)}
              className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
            >
              <td className="py-3.5 px-4 font-mono text-xs font-bold text-jeemko-red">{o.code}</td>
              <td className="py-3.5 px-4 font-semibold">{o.customerName}</td>
              <td className="py-3.5 px-4">{paymentMethodLabel(o.paymentMethod)}</td>
              <td className="py-3.5 px-4 text-xs font-semibold">{paymentStatusLabel(o.paymentStatus, lang)}</td>
              <td className="py-3.5 px-4 text-right font-bold text-emerald-600 tabular-nums">{formatFcfa(o.paidAmount)}</td>
              <td className="py-3.5 px-4 text-right tabular-nums">{formatFcfa(o.remainingBalance)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const AdminDeliveries: React.FC<OpsProps> = ({ navigateAdmin }) => {
  const { orders, settings, lang } = useStore();
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {settings.deliveryZones.map((z) => (
          <div key={z.id} className="p-4 rounded-2xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-800">
            <p className="font-bold text-sm">{z.label}</p>
            <p className="font-display text-xl font-bold text-jeemko-red mt-1 tabular-nums">
              {z.fee === 0 ? 'Gratuit' : formatFcfa(z.fee)}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
        {orders.filter((o) => !o.archived).map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => navigateAdmin('order-detail', o.code)}
            className="w-full p-4 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40"
          >
            <div>
              <p className="font-mono text-xs font-bold text-jeemko-red">{o.code}</p>
              <p className="font-bold text-sm">{o.customerName} · {o.customerAddress}</p>
            </div>
            <span className="text-xs font-bold">{deliveryStatusLabel(o.deliveryStatus, lang)}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
