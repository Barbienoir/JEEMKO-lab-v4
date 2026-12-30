import React, { useState } from 'react';
import { Eye, EyeOff, Plus, Star, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { FilamentColor, Model3DKind, Product, UniverseId } from '../../types/jeemko';
import { formatFcfa } from '../../utils/format';

export const AdminCatalog: React.FC = () => {
  const {
    products,
    upsertProduct,
    deleteProduct,
    colors,
    updateColor,
    addColor,
    reviews,
    updateReviewStatus,
    lang,
  } = useStore();

  const [tab, setTab] = useState<'products' | 'colors' | 'reviews'>('products');
  const [editing, setEditing] = useState<Product | null>(null);
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#0EA5E9');

  const openNewProduct = () => {
    setEditing({
      id: `prod-${Date.now()}`,
      name: '',
      nameEn: '',
      category: 'Accessoires',
      categoryEn: 'Accessories',
      universe: 'bureau',
      description: '',
      descriptionEn: '',
      basePrice: 3000,
      leadTimeHours: 48,
      weightGrams: 30,
      printHours: 1.5,
      maxTextLength: 10,
      dimensionsCm: '8 × 6 × 2 cm',
      material: 'PLA+ couches 0,2 mm',
      model3d: 'keychain-name',
      customizable: true,
      visible: true,
      popularity: 50,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(
            [
              ['products', lang === 'fr' ? 'Produits & packs' : 'Products'],
              ['colors', lang === 'fr' ? 'Couleurs & stocks' : 'Colors & stock'],
              ['reviews', `${lang === 'fr' ? 'Avis clients' : 'Reviews'} (${reviews.filter((r) => r.status === 'pending').length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border ${
                tab === id
                  ? 'bg-jeemko-navy text-white border-jeemko-navy dark:bg-jeemko-yellow dark:text-jeemko-navy'
                  : 'bg-white dark:bg-[#0D1520] border-slate-200 dark:border-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'products' && (
          <button
            type="button"
            onClick={openNewProduct}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-jeemko-yellow text-jeemko-navy text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            Ajouter un produit
          </button>
        )}
      </div>

      {/* PRODUCTS TAB */}
      {tab === 'products' && (
        <div className="bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          {products.map((p) => (
            <div key={p.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-bold text-sm">
                  {p.name}{' '}
                  {!p.visible && <span className="text-xs text-slate-400">(masqué)</span>}
                </p>
                <p className="text-xs text-slate-500 tabular-nums">
                  {p.category} · {formatFcfa(p.basePrice)} · {p.leadTimeHours} h
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => upsertProduct({ ...p, visible: !p.visible })}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                  title="Afficher / masquer"
                >
                  {p.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(p)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold"
                >
                  Modifier
                </button>
                <button
                  type="button"
                  onClick={() => deleteProduct(p.id)}
                  className="p-2 text-slate-400 hover:text-jeemko-red"
                  aria-label="Supprimer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* COLORS & STOCK TAB */}
      {tab === 'colors' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {colors.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-2xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-8 h-8 rounded-full border border-slate-300 shrink-0"
                      style={{ backgroundColor: c.hex }}
                    />
                    <div>
                      <p className="font-bold text-sm">{c.name}</p>
                      <p className="text-[11px] text-slate-500 capitalize">{c.finish}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateColor(c.id, { available: !c.available })}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                      c.available
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'bg-red-100 dark:bg-red-950/60 text-jeemko-red'
                    }`}
                  >
                    {c.available ? 'En stock' : 'Rupture'}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500">Bobine restante (g)</span>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={c.stockGrams}
                    onChange={(e) => updateColor(c.id, { stockGrams: Number(e.target.value) })}
                    className="w-24 h-8 px-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-right font-bold tabular-nums"
                  />
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newColorName.trim()) return;
              const col: FilamentColor = {
                id: `col-${Date.now()}`,
                name: newColorName.trim(),
                nameEn: newColorName.trim(),
                hex: newColorHex,
                available: true,
                stockGrams: 1000,
                guidedVisible: false,
                finish: 'satin',
              };
              addColor(col);
              setNewColorName('');
            }}
            className="p-4 rounded-2xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3"
          >
            <input
              type="color"
              value={newColorHex}
              onChange={(e) => setNewColorHex(e.target.value)}
              className="w-10 h-10 rounded-lg border border-slate-200 cursor-pointer"
            />
            <input
              type="text"
              value={newColorName}
              onChange={(e) => setNewColorName(e.target.value)}
              placeholder="Nom de la nouvelle bobine…"
              className="flex-1 min-w-[180px] h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
            />
            <button
              type="submit"
              className="h-10 px-4 rounded-xl bg-jeemko-navy dark:bg-jeemko-yellow text-white dark:text-jeemko-navy text-xs font-bold"
            >
              Ajouter la couleur
            </button>
          </form>
        </div>
      )}

      {/* REVIEWS MODERATION TAB */}
      {tab === 'reviews' && (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="p-5 rounded-2xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm">{r.author}</span>
                  <span className="inline-flex text-jeemko-yellow">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </span>
                  <span className="text-[11px] font-bold uppercase text-slate-400">{r.status}</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">« {r.comment} »</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => updateReviewStatus(r.id, 'approved')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                >
                  Publier
                </button>
                <button
                  type="button"
                  onClick={() => updateReviewStatus(r.id, 'hidden')}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold"
                >
                  Masquer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Product Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-jeemko-navy/60 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-[#0D1520] rounded-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">Fiche produit</h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-500 mb-1">Nom</label>
                <input
                  type="text"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value, nameEn: editing.nameEn || e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Prix (FCFA)</label>
                <input
                  type="number"
                  value={editing.basePrice}
                  onChange={(e) => setEditing({ ...editing, basePrice: Number(e.target.value) })}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Univers</label>
                <select
                  value={editing.universe}
                  onChange={(e) => setEditing({ ...editing, universe: e.target.value as UniverseId })}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                >
                  <option value="bureau">Bureau</option>
                  <option value="enfants">Enfants</option>
                  <option value="cadeaux">Cadeaux</option>
                  <option value="maison">Maison et déco</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Modèle 3D</label>
                <select
                  value={editing.model3d}
                  onChange={(e) => setEditing({ ...editing, model3d: e.target.value as Model3DKind })}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                >
                  <option value="keychain-name">Porte-clés prénom</option>
                  <option value="keychain-heart">Porte-clés cœur</option>
                  <option value="phone-stand">Support téléphone</option>
                  <option value="laptop-stand">Support ordinateur</option>
                  <option value="spiral-vase">Vase spirale</option>
                  <option value="desk-organizer">Organiseur</option>
                  <option value="pen-pot">Pot à crayons</option>
                  <option value="math-kit">Kit maths</option>
                  <option value="arch-decor">Arche déco</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Délai (h)</label>
                <input
                  type="number"
                  value={editing.leadTimeHours}
                  onChange={(e) => setEditing({ ...editing, leadTimeHours: Number(e.target.value) })}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 tabular-nums"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-500 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value, descriptionEn: editing.descriptionEn || e.target.value })}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!editing.name.trim()) return;
                upsertProduct(editing);
                setEditing(null);
              }}
              className="w-full h-11 rounded-xl bg-jeemko-yellow text-jeemko-navy font-bold text-sm"
            >
              Enregistrer dans le catalogue
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
