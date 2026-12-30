import React, { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { computeQuoteEstimate, formatFcfa } from '../../utils/format';

export const AdminSettings: React.FC = () => {
  const { settings, updateSettings, resetDemoData } = useStore();
  const [draft, setDraft] = useState(settings);

  const previewSmall = computeQuoteEstimate(8, 0.5, draft.pricing);
  const previewMedium = computeQuoteEstimate(40, 2, draft.pricing);
  const previewLarge = computeQuoteEstimate(110, 5, draft.pricing);

  return (
    <div className="max-w-4xl space-y-6">
      <div className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h2 className="font-display text-lg font-bold">Identité de l’atelier</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Nom</label>
            <input
              type="text"
              value={draft.displayName}
              onChange={(e) => setDraft({ ...draft, displayName: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">WhatsApp atelier</label>
            <input
              type="text"
              value={draft.whatsappPhone}
              onChange={(e) => setDraft({ ...draft, whatsappPhone: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">E-mail</label>
            <input
              type="email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Adresse retrait</label>
            <input
              type="text"
              value={draft.pickupAddress}
              onChange={(e) => setDraft({ ...draft, pickupAddress: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
            />
          </div>
        </div>
      </div>

      {/* Pricing Formula & Live Preview */}
      <div className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h2 className="font-display text-lg font-bold">Tarification & acompte</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Acompte (%)</label>
            <input
              type="number"
              min={10}
              max={100}
              value={draft.depositPercent}
              onChange={(e) => setDraft({ ...draft, depositPercent: Number(e.target.value) })}
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">FCFA / gramme</label>
            <input
              type="number"
              value={draft.pricing.materialPerGram}
              onChange={(e) =>
                setDraft({ ...draft, pricing: { ...draft.pricing, materialPerGram: Number(e.target.value) } })
              }
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">FCFA / heure</label>
            <input
              type="number"
              value={draft.pricing.machinePerHour}
              onChange={(e) =>
                setDraft({ ...draft, pricing: { ...draft.pricing, machinePerHour: Number(e.target.value) } })
              }
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Coeff ≤ 1 h</label>
            <input
              type="number"
              value={draft.pricing.coeffUnder1h}
              onChange={(e) =>
                setDraft({ ...draft, pricing: { ...draft.pricing, coeffUnder1h: Number(e.target.value) } })
              }
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Coeff &gt; 1 h</label>
            <input
              type="number"
              value={draft.pricing.coeffOver1h}
              onChange={(e) =>
                setDraft({ ...draft, pricing: { ...draft.pricing, coeffOver1h: Number(e.target.value) } })
              }
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Objectif pilote</label>
            <input
              type="number"
              min={1}
              value={draft.pilotTarget}
              onChange={(e) => setDraft({ ...draft, pilotTarget: Number(e.target.value) })}
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold tabular-nums"
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 grid grid-cols-3 gap-3 text-xs">
          <div>
            <p className="text-slate-500">Petit (8 g · 0,5 h)</p>
            <p className="font-bold text-sm tabular-nums mt-0.5">{formatFcfa(previewSmall)}</p>
          </div>
          <div>
            <p className="text-slate-500">Moyen (40 g · 2 h)</p>
            <p className="font-bold text-sm tabular-nums mt-0.5">{formatFcfa(previewMedium)}</p>
          </div>
          <div>
            <p className="text-slate-500">Grand (110 g · 5 h)</p>
            <p className="font-bold text-sm tabular-nums mt-0.5">{formatFcfa(previewLarge)}</p>
          </div>
        </div>
      </div>

      {/* Payments & Access */}
      <div className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h2 className="font-display text-lg font-bold">Moyens de paiement & accès</h2>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.paymentMethods.wave}
              onChange={(e) =>
                setDraft({ ...draft, paymentMethods: { ...draft.paymentMethods, wave: e.target.checked } })
              }
              className="accent-jeemko-red"
            />
            Wave
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.paymentMethods.orange_money}
              onChange={(e) =>
                setDraft({ ...draft, paymentMethods: { ...draft.paymentMethods, orange_money: e.target.checked } })
              }
              className="accent-jeemko-red"
            />
            Orange Money
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Identifiant admin</label>
            <input
              type="text"
              value={draft.adminLogin}
              onChange={(e) => setDraft({ ...draft, adminLogin: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1">Mot de passe admin</label>
            <input
              type="text"
              value={draft.adminPassword}
              onChange={(e) => setDraft({ ...draft, adminPassword: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => updateSettings(draft)}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy font-bold text-sm"
        >
          <Save className="w-4 h-4" />
          Enregistrer les paramètres
        </button>

        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-red-200 dark:border-red-900 text-jeemko-red font-bold text-xs"
        >
          <RotateCcw className="w-4 h-4" />
          Réinitialiser les données démo
        </button>
      </div>
    </div>
  );
};
