import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Box,
  Check,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileBox,
  Package,
  Plus,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { AdminView, Product, ProductionStatus } from '../../types/jeemko';
import { formatFcfa, productionStatusLabel } from '../../utils/format';
import { Viewer3D } from '../studio/Viewer3D';

const LOW_STOCK_GRAMS = 400;

interface AdminNavProps {
  navigateAdmin: (view: AdminView, entityId?: string) => void;
}

/* 1. PRODUCTION (dedicated print queue / kanban) */
export const AdminProduction: React.FC<AdminNavProps> = ({ navigateAdmin }) => {
  const { orders, advanceOrderWorkflow, updateOrderStatuses, lang } = useStore();
  const activeOrders = orders.filter(
    (o) => !o.archived && o.orderStatus === 'in_progress',
  );

  const columns: { status: ProductionStatus; label: string; tone: string }[] = [
    { status: 'to_validate', label: lang === 'fr' ? 'À valider' : 'To validate', tone: 'border-amber-400' },
    { status: 'to_launch', label: lang === 'fr' ? 'À lancer' : 'Queued', tone: 'border-sky-400' },
    { status: 'printing', label: lang === 'fr' ? 'En fabrication' : 'Printing', tone: 'border-jeemko-yellow' },
    { status: 'quality_check', label: lang === 'fr' ? 'Contrôle qualité' : 'QC', tone: 'border-purple-400' },
    { status: 'ready', label: lang === 'fr' ? 'Prête' : 'Ready', tone: 'border-jeemko-green' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">
            {lang === 'fr' ? 'File de production 3D' : '3D Production Queue'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {activeOrders.length} {lang === 'fr' ? 'commandes actives sur Mingda Magician' : 'active orders'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 items-start">
        {columns.map((col) => {
          const items = activeOrders.filter((o) => o.productionStatus === col.status);
          return (
            <div
              key={col.status}
              className={`bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 border-t-4 ${col.tone} p-3.5 space-y-3`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-sm">{col.label}</h3>
                <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 tabular-nums">
                  {items.length}
                </span>
              </div>

              {items.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">
                  {lang === 'fr' ? 'Aucune pièce' : 'Empty'}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {items.map((o) => (
                    <div
                      key={o.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2"
                    >
                      <button
                        type="button"
                        onClick={() => navigateAdmin('order-detail', o.code)}
                        className="w-full text-left"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-jeemko-red">{o.code}</span>
                          {o.isLate && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-100 text-jeemko-red">
                              Retard
                            </span>
                          )}
                        </div>
                        <p className="font-bold text-xs mt-1 truncate">{o.customerName}</p>
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                          {o.items.map((i) => `${i.quantity} × ${i.productName}`).join(' · ')}
                        </p>
                      </button>
                      <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-slate-200/70 dark:border-slate-800">
                        <span className="text-[10px] text-slate-500 tabular-nums">
                          {lang === 'fr' ? 'Éch.' : 'Due'} {o.dueDate}
                        </span>
                        {col.status !== 'ready' ? (
                          <button
                            type="button"
                            onClick={() => advanceOrderWorkflow(o.code)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-jeemko-yellow text-jeemko-navy text-[10px] font-extrabold hover:bg-jeemko-yellow-hover"
                          >
                            {lang === 'fr' ? 'Avancer' : 'Next'}
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => updateOrderStatuses(o.code, { deliveryStatus: 'in_delivery' })}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-jeemko-green text-white text-[10px] font-bold"
                          >
                            {productionStatusLabel('ready', lang)}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* 2. FILAMENTS (PLA+ spools + automatic low-stock alert < 400 g) */
export const AdminFilaments: React.FC = () => {
  const { colors, updateColor, addColor, lang } = useStore();
  const [name, setName] = useState('');
  const [hex, setHex] = useState('#0EA5E9');
  const [stock, setStock] = useState(1000);

  const lowStock = colors.filter((c) => c.stockGrams > 0 && c.stockGrams < LOW_STOCK_GRAMS);
  const outOfStock = colors.filter((c) => !c.available || c.stockGrams <= 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addColor({
      id: `col-${Date.now()}`,
      name: name.trim(),
      nameEn: name.trim(),
      hex,
      available: stock > 0,
      stockGrams: stock,
      guidedVisible: true,
      finish: 'satin',
    });
    setName('');
    setStock(1000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">
            {lang === 'fr' ? 'Stocks de filaments PLA+' : 'PLA+ Filament Stock'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {colors.length} {lang === 'fr' ? 'bobines référencées · alerte sous 400 g' : 'spools tracked · alert below 400 g'}
          </p>
        </div>
      </div>

      {/* Automatic Low-Stock Alert Banner */}
      {(lowStock.length > 0 || outOfStock.length > 0) && (
        <div className="rounded-2xl bg-red-50 dark:bg-red-950/35 border border-red-200 dark:border-red-900 p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-jeemko-red shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm">
            <p className="font-bold text-jeemko-red">
              {lang === 'fr' ? 'Alerte stock filaments' : 'Filament stock alert'}
            </p>
            {outOfStock.length > 0 && (
              <p className="text-xs text-slate-700 dark:text-slate-300">
                <strong className="text-jeemko-red">{lang === 'fr' ? 'Rupture :' : 'Out of stock:'}</strong>{' '}
                {outOfStock.map((c) => c.name).join(', ')}
              </p>
            )}
            {lowStock.length > 0 && (
              <p className="text-xs text-slate-700 dark:text-slate-300">
                <strong className="text-jeemko-gold-brown dark:text-jeemko-yellow">
                  {lang === 'fr' ? 'Stock bas (< 400 g) :' : 'Low stock (< 400 g):'}
                </strong>{' '}
                {lowStock.map((c) => `${c.name} (${c.stockGrams} g)`).join(', ')}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Spool Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {colors.map((c) => {
          const isOut = !c.available || c.stockGrams <= 0;
          const isLow = !isOut && c.stockGrams < LOW_STOCK_GRAMS;
          const pct = Math.min(100, Math.round((c.stockGrams / 1500) * 100));
          return (
            <div
              key={c.id}
              className={`bg-white dark:bg-[#0D1520] rounded-2xl border p-4 space-y-3 ${
                isOut
                  ? 'border-red-300 dark:border-red-800'
                  : isLow
                    ? 'border-amber-300 dark:border-amber-700'
                    : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-10 h-10 rounded-xl border border-slate-300 shrink-0"
                    style={{ backgroundColor: c.hex }}
                  />
                  <div className="min-w-0">
                    <p className="font-display font-bold text-sm truncate">{c.name}</p>
                    <p className="text-[11px] text-slate-500 uppercase tracking-wide">{c.finish}</p>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                    isOut
                      ? 'bg-red-100 text-jeemko-red'
                      : isLow
                        ? 'bg-amber-100 text-jeemko-gold-brown'
                        : 'bg-emerald-100 text-jeemko-green'
                  }`}
                >
                  {isOut ? 'Rupture' : isLow ? 'Stock bas' : 'OK'}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="text-slate-500">{lang === 'fr' ? 'Restant' : 'Remaining'}</span>
                  <span className="font-extrabold">{c.stockGrams} g</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isOut ? 'bg-jeemko-red' : isLow ? 'bg-jeemko-yellow' : 'bg-jeemko-green'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {[250, 500, 1000].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() =>
                      updateColor(c.id, {
                        stockGrams: c.stockGrams + g,
                        available: true,
                      })
                    }
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-jeemko-yellow hover:text-jeemko-navy text-[11px] font-bold tabular-nums transition-colors"
                  >
                    +{g} g
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    updateColor(c.id, {
                      available: !c.available,
                    })
                  }
                  className="ml-auto px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold"
                >
                  {c.available ? (lang === 'fr' ? 'Marquer rupture' : 'Set OOS') : lang === 'fr' ? 'Réactiver' : 'Enable'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add new spool */}
      <form
        onSubmit={handleAdd}
        className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-wrap items-end gap-3"
      >
        <div className="flex-1 min-w-[180px]">
          <label className="block text-xs font-bold text-slate-500 mb-1">
            {lang === 'fr' ? 'Nouvelle couleur PLA+' : 'New PLA+ color'}
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex. Terracotta"
            className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1">Hex</label>
          <input
            type="color"
            value={hex}
            onChange={(e) => setHex(e.target.value)}
            className="h-10 w-14 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
          />
        </div>
        <div className="w-28">
          <label className="block text-xs font-bold text-slate-500 mb-1">Stock (g)</label>
          <input
            type="number"
            min={0}
            step={50}
            value={stock}
            onChange={(e) => setStock(Number(e.target.value))}
            className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm tabular-nums"
          />
        </div>
        <button
          type="submit"
          className="h-10 px-5 rounded-xl bg-jeemko-yellow text-jeemko-navy font-bold text-xs inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          {lang === 'fr' ? 'Ajouter' : 'Add'}
        </button>
      </form>
    </div>
  );
};

/* 3. NOTIFICATIONS (Dedicated atelier notifications page) */
export const AdminNotifications: React.FC<AdminNavProps> = ({ navigateAdmin }) => {
  const { notifications, markNotificationRead, markAllNotificationsRead, lang } = useStore();
  const list = notifications.filter((n) => n.audience === 'atelier');
  const unread = list.filter((n) => !n.read).length;

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">
            {lang === 'fr' ? 'Notifications atelier' : 'Workshop notifications'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {unread} {lang === 'fr' ? 'non lue(s)' : 'unread'}
          </p>
        </div>
        {unread > 0 && (
          <button
            type="button"
            onClick={() => markAllNotificationsRead('atelier')}
            className="px-4 py-2 rounded-xl bg-jeemko-navy dark:bg-jeemko-yellow text-white dark:text-jeemko-navy text-xs font-bold inline-flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            {lang === 'fr' ? 'Tout marquer lu' : 'Mark all read'}
          </button>
        )}
      </div>

      <div className="space-y-2.5">
        {list.length === 0 ? (
          <p className="text-sm text-slate-500 py-10 text-center bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800">
            {lang === 'fr' ? 'Aucune notification.' : 'No notifications.'}
          </p>
        ) : (
          list.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                markNotificationRead(n.id);
                if (n.link && n.link.space === 'admin') {
                  navigateAdmin(n.link.view as AdminView, n.link.entityId);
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
              {!n.read && <span className="w-2.5 h-2.5 rounded-full bg-jeemko-red shrink-0 mt-1.5" />}
            </button>
          ))
        )}
      </div>
    </div>
  );
};

/* 4. STL FILES (All imported / ordered .STL files + 3D viewer modal) */
export const AdminStlFiles: React.FC<AdminNavProps> = ({ navigateAdmin }) => {
  const { orders, quotes, getStlBuffer, darkMode, lang } = useStore();
  const [preview, setPreview] = useState<{ fileName: string; stlId?: string; dims?: string } | null>(null);

  const orderEntries = orders.flatMap((o) =>
    o.items
      .filter((it) => it.config.stlFileName || it.model3d === 'stl-custom')
      .map((it) => ({
        id: `ord-${o.id}-${it.id}`,
        source: 'order' as const,
        code: o.code,
        customer: o.customerName,
        fileName: it.config.stlFileName || it.productName,
        dims: it.config.stlDimensionsMm || '—',
        date: o.createdAt,
        stlId: it.config.stlId,
      })),
  );

  const quoteEntries = quotes
    .filter((q) => q.type === 'stl' || (q.fileName && q.fileName.toLowerCase().endsWith('.stl')))
    .map((q) => ({
      id: `q-${q.id}`,
      source: 'quote' as const,
      code: q.code,
      customer: q.customerName,
      fileName: q.fileName || q.title,
      dims: q.stlDimensionsMm || '—',
      date: q.createdAt,
      stlId: q.stlId,
    }));

  const files = [...orderEntries, ...quoteEntries];

  const downloadStl = (fileName: string, stlId?: string) => {
    if (!stlId) return;
    const buf = getStlBuffer(stlId);
    if (!buf) return;
    const blob = new Blob([buf], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName.endsWith('.stl') ? fileName : `${fileName}.stl`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">
          {lang === 'fr' ? 'Fichiers 3D (.STL)' : '3D Files (.STL)'}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
          {files.length} {lang === 'fr' ? 'fichier(s) rattaché(s) aux commandes et devis' : 'file(s) linked to orders and quotes'}
        </p>
      </div>

      {files.length === 0 ? (
        <div className="p-10 text-center bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 text-sm text-slate-500">
          {lang === 'fr' ? 'Aucun fichier STL reçu pour le moment.' : 'No STL files received yet.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {files.map((f) => {
            const hasBuffer = Boolean(f.stlId && getStlBuffer(f.stlId));
            return (
              <div
                key={f.id}
                className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col gap-3"
              >
                <div className="flex items-start gap-3">
                  <span className="w-10 h-10 rounded-xl bg-jeemko-amber-light dark:bg-slate-800 text-jeemko-gold-brown dark:text-jeemko-yellow flex items-center justify-center shrink-0">
                    <FileBox className="w-5 h-5" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-bold text-sm truncate">{f.fileName}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {f.customer} · <span className="tabular-nums">{f.dims}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        navigateAdmin(f.source === 'order' ? 'order-detail' : 'quote-detail', f.code)
                      }
                      className="font-mono text-[11px] font-bold text-jeemko-red hover:underline mt-1"
                    >
                      {f.code} · {f.date}
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setPreview({ fileName: f.fileName, stlId: f.stlId, dims: f.dims })}
                    className="flex-1 h-9 rounded-xl bg-jeemko-navy dark:bg-jeemko-yellow text-white dark:text-jeemko-navy text-xs font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <Box className="w-3.5 h-3.5" />
                    {lang === 'fr' ? 'Aperçu 3D' : '3D Preview'}
                  </button>
                  <button
                    type="button"
                    disabled={!hasBuffer}
                    onClick={() => downloadStl(f.fileName, f.stlId)}
                    className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-40"
                    title={hasBuffer ? 'Télécharger .STL' : 'Fichier démo (non téléchargeable)'}
                  >
                    <Download className="w-3.5 h-3.5" />
                    .STL
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-base">{preview.fileName}</h3>
                <p className="text-xs text-slate-500 tabular-nums">{preview.dims}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="w-9 h-9 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <Viewer3D
              modelKind="stl-custom"
              colorHex="#F8BE3D"
              finish="satin"
              darkBg={darkMode}
              stlBuffer={preview.stlId ? getStlBuffer(preview.stlId) : undefined}
              labels={{ front: 'Face', spin: 'Rotation', reset: 'Reset' }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

/* 5. PACKS (Create / edit / toggle packs, discount %, included & compatible products) */
export const AdminPacks: React.FC = () => {
  const { products, upsertProduct, deleteProduct, lang } = useStore();
  const packs = products.filter((p) => p.isPack);
  const itemsCatalog = products.filter((p) => !p.isPack);
  const [editing, setEditing] = useState<Product | null>(null);

  const openNewPack = () => {
    const defaultIds = itemsCatalog.slice(0, 2).map((p) => p.id);
    setEditing({
      id: `pack-${Date.now()}`,
      name: '',
      nameEn: '',
      category: 'Packs',
      categoryEn: 'Packs',
      universe: 'cadeaux',
      description: 'Coffret personnalisable avec remise pack.',
      descriptionEn: 'Customizable bundle with pack discount.',
      basePrice: 6000,
      leadTimeHours: 48,
      weightGrams: 80,
      printHours: 3,
      maxTextLength: 10,
      dimensionsCm: 'Coffret complet',
      material: 'PLA+ couches 0,2 mm',
      model3d: 'desk-organizer',
      customizable: true,
      visible: true,
      isPack: true,
      badge: 'Pack -10 %',
      badgeEn: 'Bundle -10%',
      packDiscountPercent: 10,
      packProductIds: defaultIds,
      compatibleProductIds: [],
      popularity: 80,
    });
  };

  const toggleId = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">
            {lang === 'fr' ? 'Packs personnalisables' : 'Customizable Packs'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {lang === 'fr'
              ? 'Définissez les articles inclus, les ajouts compatibles et le taux de remise.'
              : 'Configure included items, compatible add-ons, and discount rate.'}
          </p>
        </div>
        <button
          type="button"
          onClick={openNewPack}
          className="h-10 px-4 rounded-xl bg-jeemko-yellow text-jeemko-navy font-bold text-xs inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          {lang === 'fr' ? 'Nouveau pack' : 'New pack'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {packs.map((pack) => (
          <div
            key={pack.id}
            className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Package className="w-5 h-5 text-jeemko-red shrink-0" />
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-base truncate">{pack.name}</h3>
                  <p className="text-xs text-slate-500 tabular-nums">
                    -{pack.packDiscountPercent ?? 10} % · {(pack.packProductIds || []).length} article(s) inclus
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => upsertProduct({ ...pack, visible: !pack.visible })}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700"
                title={pack.visible ? 'Masquer' : 'Afficher'}
              >
                {pack.visible ? <Eye className="w-4 h-4 text-jeemko-green" /> : <EyeOff className="w-4 h-4 text-slate-400" />}
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{pack.description}</p>
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="font-display font-extrabold tabular-nums">{formatFcfa(pack.basePrice)}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(pack)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold"
                >
                  {lang === 'fr' ? 'Modifier' : 'Edit'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteProduct(pack.id)}
                  className="p-1.5 text-slate-400 hover:text-jeemko-red"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
          <div className="w-full max-w-xl bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-700 p-6 space-y-4 my-8">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">
                {lang === 'fr' ? 'Configurer le pack' : 'Configure pack'}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value, nameEn: e.target.value })}
                placeholder="Nom du pack"
                className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
              />
              <input
                type="number"
                min={0}
                max={60}
                value={editing.packDiscountPercent ?? 10}
                onChange={(e) => {
                  const pct = Number(e.target.value);
                  setEditing({
                    ...editing,
                    packDiscountPercent: pct,
                    badge: `Pack -${pct} %`,
                    badgeEn: `Bundle -${pct}%`,
                  });
                }}
                placeholder="Remise %"
                className="h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm tabular-nums"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-500">
                {lang === 'fr' ? 'Articles inclus dans le pack (avec remise)' : 'Included pack items (discounted)'}
              </p>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                {itemsCatalog.map((p) => {
                  const active = (editing.packProductIds || []).includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          packProductIds: toggleId(editing.packProductIds || [], p.id),
                        })
                      }
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1 ${
                        active
                          ? 'bg-jeemko-navy text-white border-jeemko-navy dark:bg-jeemko-yellow dark:text-jeemko-navy'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {active && <Check className="w-3 h-3" />}
                      {p.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-500">
                {lang === 'fr' ? 'Ajouts compatibles proposés (plein tarif)' : 'Compatible extras (full price)'}
              </p>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                {itemsCatalog.map((p) => {
                  const active = (editing.compatibleProductIds || []).includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          compatibleProductIds: toggleId(editing.compatibleProductIds || [], p.id),
                        })
                      }
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1 ${
                        active
                          ? 'bg-jeemko-green text-white border-jeemko-green'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {active && <Check className="w-3 h-3" />}
                      {p.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!editing.name.trim()) return;
                  const packItems = (editing.packProductIds || [])
                    .map((id) => itemsCatalog.find((p) => p.id === id)?.name)
                    .filter((n): n is string => Boolean(n));
                  const sumPrice = (editing.packProductIds || []).reduce(
                    (s, id) => s + (itemsCatalog.find((p) => p.id === id)?.basePrice || 0),
                    0,
                  );
                  const discounted =
                    Math.round((sumPrice * (1 - (editing.packDiscountPercent ?? 10) / 100)) / 50) * 50;
                  upsertProduct({
                    ...editing,
                    packItems,
                    basePrice: discounted || editing.basePrice,
                  });
                  setEditing(null);
                }}
                className="px-5 py-2 rounded-xl bg-jeemko-yellow text-jeemko-navy text-xs font-bold"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* 6. CLIENT CREATIONS (Saved Studio 3D configs) */
export const AdminCreations: React.FC = () => {
  const { savedCreations, deleteSavedCreation, colors, lang } = useStore();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">
          {lang === 'fr' ? 'Créations clients (Studio 3D)' : 'Client 3D Creations'}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
          {savedCreations.length} {lang === 'fr' ? 'création(s) sauvegardée(s)' : 'saved creation(s)'}
        </p>
      </div>

      {savedCreations.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
          <Sparkles className="w-7 h-7 mx-auto text-slate-400" />
          <p className="text-sm text-slate-500">
            {lang === 'fr'
              ? 'Les configurations enregistrées dans le Studio 3D apparaîtront ici.'
              : 'Configurations saved from the 3D Studio will appear here.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {savedCreations.map((c) => {
            const col = colors.find((k) => k.id === c.config.colorId);
            return (
              <div
                key={c.id}
                className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-10 h-10 rounded-xl border border-slate-300 shrink-0"
                      style={{ backgroundColor: col?.hex || '#F8BE3D' }}
                    />
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm truncate">{c.productName}</p>
                      <p className="text-[11px] text-slate-500">{c.createdAt}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteSavedCreation(c.id)}
                    className="p-1.5 text-slate-400 hover:text-jeemko-red"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 p-2.5 rounded-xl line-clamp-2">
                  {c.config.text ? `« ${c.config.text} »` : 'Sans texte'}
                </p>
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-500">
                    {col?.name || c.config.colorId} · {c.config.finish}
                  </span>
                  <span className="font-display font-extrabold tabular-nums">
                    {formatFcfa(c.estimatedPrice)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* 7. REVIEWS MODERATION */
export const AdminReviews: React.FC = () => {
  const { reviews, updateReviewStatus, lang } = useStore();

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-display text-2xl font-bold">
          {lang === 'fr' ? 'Avis clients' : 'Customer Reviews'}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
          {reviews.filter((r) => r.status === 'pending').length} {lang === 'fr' ? 'en attente de modération' : 'pending moderation'}
        </p>
      </div>

      <div className="space-y-3">
        {reviews.map((r) => (
          <div
            key={r.id}
            className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display font-bold text-sm">{r.author}</span>
                <span className="text-xs text-slate-500">· {r.role}</span>
                <span className="inline-flex items-center gap-0.5 text-jeemko-yellow">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? 'fill-current' : 'opacity-25'}`} />
                  ))}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    r.status === 'approved'
                      ? 'bg-emerald-100 text-jeemko-green'
                      : r.status === 'hidden'
                        ? 'bg-slate-200 text-slate-600'
                        : 'bg-amber-100 text-jeemko-gold-brown'
                  }`}
                >
                  {r.status === 'approved' ? 'Publié' : r.status === 'hidden' ? 'Masqué' : 'En attente'}
                </span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200">« {r.comment} »</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {r.status !== 'approved' && (
                <button
                  type="button"
                  onClick={() => updateReviewStatus(r.id, 'approved')}
                  className="px-3 py-1.5 rounded-lg bg-jeemko-green text-white text-xs font-bold"
                >
                  Publier
                </button>
              )}
              {r.status !== 'hidden' && (
                <button
                  type="button"
                  onClick={() => updateReviewStatus(r.id, 'hidden')}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold"
                >
                  Masquer
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
