import React, { useState } from 'react';
import {
  ArrowLeft,
  Box,
  Check,
  Clock,
  Heart,
  Layers,
  Minus,
  Package,
  Plus,
  Ruler,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { translations } from '../../i18n/translations';
import type { ClientView } from '../../types/jeemko';
import { computeDeposit, formatDimensionsMm, formatFcfa } from '../../utils/format';
import { ProductThumb } from '../shared/ProductThumb';
import { Viewer3D } from '../studio/Viewer3D';
import { CartIcon } from '../shared/CartIcon';

interface ProductDetailPageProps {
  productId: string;
  navigate: (view: ClientView, params?: Record<string, string>) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ productId, navigate }) => {
  const {
    products,
    colors,
    favorites,
    toggleFavorite,
    addToCart,
    settings,
    darkMode,
    lang,
  } = useStore();
  const t = translations[lang];

  const product = products.find((p) => p.id === productId) || products[0];
  const initialColor = colors.find((c) => c.available)?.id || colors[0].id;

  const [selectedColorId, setSelectedColorId] = useState(initialColor);
  const [viewMode, setViewMode] = useState<'3d' | 'photo'>(product.imageUrl ? 'photo' : '3d');
  const [activeTab, setActiveTab] = useState<'desc' | 'specs'>('desc');
  const [addedRelatedId, setAddedRelatedId] = useState<string | null>(null);
  const [showRelated, setShowRelated] = useState(false);

  const selectedColor = colors.find((c) => c.id === selectedColorId) || colors[0];
  const isFav = favorites.includes(product.id);

  // Customizable pack state
  const packDiscount = product.isPack ? product.packDiscountPercent ?? 12 : 0;
  const nonPackProducts = products.filter((p) => p.visible && !p.isPack);
  const [packLines, setPackLines] = useState<{ productId: string; quantity: number }[]>(() =>
    product.isPack
      ? (product.packProductIds || []).map((id) => ({ productId: id, quantity: 1 }))
      : [],
  );
  const [extraLines, setExtraLines] = useState<{ productId: string; quantity: number }[]>([]);

  const packPricing = (() => {
    if (!product.isPack) {
      return {
        packRaw: product.basePrice,
        packDiscountAmount: 0,
        packFinal: product.basePrice,
        extrasTotal: 0,
        grandTotal: product.basePrice,
      };
    }
    const packRaw = packLines.reduce((sum, l) => {
      const p = products.find((x) => x.id === l.productId);
      return sum + (p ? p.basePrice * l.quantity : 0);
    }, 0);
    const packFinal =
      packLines.length > 0 ? Math.round((packRaw * (1 - packDiscount / 100)) / 50) * 50 : 0;
    const packDiscountAmount = Math.max(0, packRaw - packFinal);
    const extrasTotal = extraLines.reduce((sum, l) => {
      const p = products.find((x) => x.id === l.productId);
      return sum + (p ? p.basePrice * l.quantity : 0);
    }, 0);
    return {
      packRaw,
      packDiscountAmount,
      packFinal,
      extrasTotal,
      grandTotal: packFinal + extrasTotal,
    };
  })();

  const effectivePrice = product.isPack ? packPricing.grandTotal : product.basePrice;
  const deposit = computeDeposit(effectivePrice, settings.depositPercent);

  const compatibleProducts = product.isPack
    ? (product.compatibleProductIds && product.compatibleProductIds.length > 0
        ? product.compatibleProductIds
            .map((id) => products.find((p) => p.id === id && p.visible && !p.isPack))
            .filter((p): p is NonNullable<typeof p> => Boolean(p))
        : nonPackProducts.filter((p) => !packLines.some((l) => l.productId === p.id)).slice(0, 5))
    : [];

  const related = products
    .filter((p) => p.visible && p.id !== product.id && p.universe === product.universe)
    .slice(0, 4);

  const handleAdd = (goCart: boolean) => {
    if (product.isPack) {
      packLines.forEach((l) => {
        const p = products.find((x) => x.id === l.productId);
        if (!p) return;
        const discountedUnit = Math.round((p.basePrice * (1 - packDiscount / 100)) / 50) * 50;
        addToCart({
          productId: p.id,
          productName: `${lang === 'en' ? p.nameEn : p.name} (Pack -${packDiscount} %)`,
          unitPrice: discountedUnit,
          quantity: l.quantity,
          imageUrl: p.imageUrl,
          model3d: p.model3d,
          config: {
            colorId: selectedColor.id,
            text: '',
            fontStyle: 'Bricolage',
            reliefStyle: 'relief',
            finish: selectedColor.finish,
            size: 'S',
            logoPreset: 'none',
          },
        });
      });
      extraLines.forEach((l) => {
        const p = products.find((x) => x.id === l.productId);
        if (!p) return;
        addToCart({
          productId: p.id,
          productName: lang === 'en' ? p.nameEn : p.name,
          unitPrice: p.basePrice,
          quantity: l.quantity,
          imageUrl: p.imageUrl,
          model3d: p.model3d,
          config: {
            colorId: selectedColor.id,
            text: '',
            fontStyle: 'Bricolage',
            reliefStyle: 'relief',
            finish: selectedColor.finish,
            size: 'S',
            logoPreset: 'none',
          },
        });
      });
      if (goCart) navigate('cart');
      return;
    }

    addToCart({
      productId: product.id,
      productName: lang === 'en' ? product.nameEn : product.name,
      unitPrice: product.basePrice,
      quantity: 1,
      imageUrl: product.imageUrl,
      model3d: product.model3d,
      config: {
        colorId: selectedColor.id,
        text: '',
        fontStyle: 'Bricolage',
        reliefStyle: 'relief',
        finish: selectedColor.finish,
        size: 'S',
        logoPreset: 'none',
      },
    });
    if (goCart) navigate('cart');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      <button
        type="button"
        onClick={() => navigate('catalog')}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-jeemko-navy dark:hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.common.back}
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Visual Preview */}
        <div className="lg:col-span-7 space-y-3 lg:sticky lg:top-24">
          {viewMode === '3d' ? (
            <Viewer3D
              modelKind={product.model3d}
              colorHex={selectedColor.hex}
              finish={selectedColor.finish}
              darkBg={darkMode}
              labels={{
                front: t.studio.frontView,
                spin: t.studio.spinView,
                reset: t.studio.resetView,
              }}
            />
          ) : (
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1520]">
              <ProductThumb
                name={lang === 'en' ? product.nameEn : product.name}
                imageUrl={product.imageUrl}
                model3d={product.model3d}
                colorHex={selectedColor.hex}
                aspectClass="aspect-[4/3]"
              />
            </div>
          )}

          <div className="flex items-center gap-2">
            {product.imageUrl && (
              <button
                type="button"
                onClick={() => setViewMode('photo')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  viewMode === 'photo'
                    ? 'bg-jeemko-navy text-white border-jeemko-navy dark:bg-jeemko-yellow dark:text-jeemko-navy'
                    : 'bg-white dark:bg-[#0D1520] border-slate-200 dark:border-slate-700'
                }`}
              >
                {lang === 'fr' ? 'Photo atelier' : 'Studio photo'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                viewMode === '3d'
                  ? 'bg-jeemko-navy text-white border-jeemko-navy dark:bg-jeemko-yellow dark:text-jeemko-navy'
                  : 'bg-white dark:bg-[#0D1520] border-slate-200 dark:border-slate-700'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              {lang === 'fr' ? 'Aperçu 3D interactif' : 'Interactive 3D view'}
            </button>
          </div>
        </div>

        {/* Right Purchase Panel */}
        <div className="lg:col-span-5 min-w-0 w-full space-y-6 bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-7 overflow-hidden">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-jeemko-red">
                {lang === 'en' ? product.categoryEn : product.category}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-1">
                {lang === 'en' ? product.nameEn : product.name}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => toggleFavorite(product.id)}
              className={`w-10 h-10 rounded-full flex items-center justify-center border shrink-0 transition-colors ${
                isFav
                  ? 'bg-jeemko-red border-jeemko-red text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-jeemko-red'
              }`}
              aria-label="Favori"
            >
              <Heart className={`w-4.5 h-4.5 ${isFav ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="flex items-baseline gap-3 flex-wrap">
            <span className="font-display text-3xl font-bold tabular-nums">
              {formatFcfa(effectivePrice)}
            </span>
            {product.isPack && packPricing.packDiscountAmount > 0 && (
              <span className="text-xs font-extrabold text-jeemko-green tabular-nums">
                -{packDiscount} % ({lang === 'fr' ? 'économie' : 'save'} {formatFcfa(packPricing.packDiscountAmount)})
              </span>
            )}
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {lang === 'fr'
                ? `Acompte ${settings.depositPercent} % : ${formatFcfa(deposit)}`
                : `${settings.depositPercent}% deposit: ${formatFcfa(deposit)}`}
            </span>
          </div>

          {/* Interactive Pack Configurator */}
          {product.isPack && (
            <div className="p-3.5 sm:p-4 rounded-2xl bg-jeemko-ice dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 space-y-4 min-w-0 max-w-full overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-jeemko-navy dark:text-jeemko-yellow">
                  <Package className="w-4 h-4 text-jeemko-red shrink-0" />
                  {lang === 'fr' ? 'Composer votre pack' : 'Customize your bundle'}
                </span>
                <span className="text-[11px] font-bold text-jeemko-green tabular-nums whitespace-nowrap">
                  {lang === 'fr' ? `-${packDiscount} % sur le pack` : `-${packDiscount}% on bundle`}
                </span>
              </div>

              <div className="space-y-2 min-w-0">
                {packLines.map((line, idx) => {
                  const p = products.find((x) => x.id === line.productId);
                  if (!p) return null;
                  return (
                    <div
                      key={`${line.productId}-${idx}`}
                      className="p-2.5 rounded-xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-700 space-y-2 min-w-0"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <select
                          value={line.productId}
                          onChange={(e) =>
                            setPackLines((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, productId: e.target.value } : item)),
                            )
                          }
                          aria-label={lang === 'fr' ? 'Remplacer l’article' : 'Replace item'}
                          className="flex-1 min-w-0 w-full h-8 px-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                        >
                          {nonPackProducts.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {lang === 'en' ? opt.nameEn : opt.name} ({formatFcfa(opt.basePrice)})
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => setPackLines((prev) => prev.filter((_, i) => i !== idx))}
                          className="w-7 h-7 shrink-0 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-jeemko-red hover:bg-red-50 dark:hover:bg-red-950/30"
                          aria-label={lang === 'fr' ? 'Retirer du pack' : 'Remove from pack'}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <div className="inline-flex items-center gap-1 border border-slate-200 dark:border-slate-700 rounded-lg px-1 h-7">
                          <button
                            type="button"
                            onClick={() =>
                              setPackLines((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, quantity: Math.max(1, item.quantity - 1) } : item,
                                ),
                              )
                            }
                            className="w-5 h-5 flex items-center justify-center"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-5 text-center font-bold tabular-nums">{line.quantity}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setPackLines((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, quantity: item.quantity + 1 } : item,
                                ),
                              )
                            }
                            className="w-5 h-5 flex items-center justify-center"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="font-bold text-jeemko-navy dark:text-white tabular-nums">
                          {formatFcfa(p.basePrice * line.quantity)}
                        </span>
                      </div>
                    </div>
                  );
                })}
                {packLines.length === 0 && (
                  <p className="text-xs text-slate-500">
                    {lang === 'fr'
                      ? 'Ajoutez au moins un article compatible ci-dessous.'
                      : 'Add at least one item below.'}
                  </p>
                )}
              </div>

              {/* Extra compatible items billed at regular individual price */}
              {extraLines.length > 0 && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-1.5">
                  <p className="text-[11px] font-bold text-slate-500">
                    {lang === 'fr' ? 'Articles ajoutés (plein tarif)' : 'Extra items (full price)'}
                  </p>
                  {extraLines.map((line, idx) => {
                    const p = products.find((x) => x.id === line.productId);
                    if (!p) return null;
                    return (
                      <div key={`ex-${line.productId}-${idx}`} className="flex items-center justify-between text-xs bg-white dark:bg-[#0D1520] px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700">
                        <span className="truncate font-medium">
                          {line.quantity} × {lang === 'en' ? p.nameEn : p.name}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-bold tabular-nums">{formatFcfa(p.basePrice * line.quantity)}</span>
                          <button
                            type="button"
                            onClick={() => setExtraLines((prev) => prev.filter((_, i) => i !== idx))}
                            className="text-slate-400 hover:text-jeemko-red"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {compatibleProducts.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <p className="text-[11px] font-semibold text-slate-500">
                    {lang === 'fr' ? 'Compléter avec (hors remise pack) :' : 'Add extras (regular price):'}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {compatibleProducts.map((cp) => (
                      <button
                        key={cp.id}
                        type="button"
                        onClick={() =>
                          setExtraLines((prev) => {
                            const existing = prev.find((l) => l.productId === cp.id);
                            if (existing) {
                              return prev.map((l) =>
                                l.productId === cp.id ? { ...l, quantity: l.quantity + 1 } : l,
                              );
                            }
                            return [...prev, { productId: cp.id, quantity: 1 }];
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-jeemko-yellow text-[11px] font-semibold transition-colors"
                      >
                        <Plus className="w-3 h-3 text-jeemko-red" />
                        <span>{lang === 'en' ? cp.nameEn : cp.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Color Swatches */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold">{t.common.color}</span>
              <span className="text-slate-600 dark:text-slate-300 font-medium">
                {lang === 'en' ? selectedColor.nameEn : selectedColor.name}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {colors.slice(0, 8).map((c) => {
                const selected = c.id === selectedColorId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={!c.available}
                    onClick={() => setSelectedColorId(c.id)}
                    title={c.available ? (lang === 'en' ? c.nameEn : c.name) : t.common.outOfStock}
                    className={`relative w-9 h-9 rounded-full border-2 transition-transform flex items-center justify-center ${
                      !c.available
                        ? 'opacity-40 cursor-not-allowed border-slate-300'
                        : selected
                          ? 'border-jeemko-navy dark:border-jeemko-yellow scale-110'
                          : 'border-slate-200 dark:border-slate-600 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  >
                    {selected && c.available && (
                      <Check
                        className={`w-4 h-4 ${
                          c.hex.toLowerCase() === '#f4f3ef' || c.hex.toLowerCase() === '#f6c343'
                            ? 'text-jeemko-navy'
                            : 'text-white'
                        }`}
                      />
                    )}
                    {!c.available && (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="block w-8 h-0.5 bg-jeemko-red rotate-45" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'fr'
                ? 'Toutes les 12 couleurs & finitions sont disponibles dans le Studio 3D.'
                : 'All 12 colors and finishes are available inside the 3D Studio.'}
            </p>
          </div>

          {/* Info Row */}
          <div className="grid grid-cols-3 gap-2 py-3.5 border-y border-slate-100 dark:border-slate-800 text-xs">
            <div className="flex flex-col gap-1">
              <Clock className="w-4 h-4 text-jeemko-red" />
              <span className="text-slate-500">{lang === 'fr' ? 'Délai' : 'Lead time'}</span>
              <span className="font-bold tabular-nums">{product.leadTimeHours} h</span>
            </div>
            <div className="flex flex-col gap-1">
              <Ruler className="w-4 h-4 text-jeemko-red" />
              <span className="text-slate-500">{lang === 'fr' ? 'Dimensions' : 'Dimensions'}</span>
              <span className="font-bold tabular-nums">{formatDimensionsMm(product.dimensionsCm)}</span>
            </div>
            <div className="flex flex-col gap-1">
              <Layers className="w-4 h-4 text-jeemko-red" />
              <span className="text-slate-500">{lang === 'fr' ? 'Matière' : 'Material'}</span>
              <span className="font-bold">{product.material.split(' ')[0]}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5">
            {product.customizable && (
              <button
                type="button"
                onClick={() =>
                  navigate('studio', { productId: product.id, colorId: selectedColor.id })
                }
                className="w-full h-12 rounded-xl bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Sparkles className="w-4.5 h-4.5" />
                {lang === 'fr' ? 'Personnaliser cet objet en 3D' : 'Customize this object in 3D'}
              </button>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={product.isPack && packLines.length === 0 && extraLines.length === 0}
                onClick={() => handleAdd(true)}
                className="h-11 rounded-xl bg-jeemko-navy dark:bg-white text-white dark:text-jeemko-navy font-bold text-sm hover:opacity-90 disabled:opacity-40 transition-opacity"
              >
                {t.common.orderNow}
              </button>
              <button
                type="button"
                disabled={product.isPack && packLines.length === 0 && extraLines.length === 0}
                onClick={() => handleAdd(false)}
                className="h-11 rounded-xl border border-slate-300 dark:border-slate-600 font-bold text-sm inline-flex items-center justify-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
              >
                <CartIcon className="w-[18px] h-[18px]" variant="add" />
                {t.common.add}
              </button>
            </div>
          </div>

          {/* B2B Link */}
          <button
            type="button"
            onClick={() => navigate('custom', { tab: 'idea', b2b: '1', refProduct: product.name })}
            className="w-full text-left text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-jeemko-red underline underline-offset-4"
          >
            {lang === 'fr'
              ? 'Besoin d’un lot pour votre entreprise, école ou événement ? Demander un devis.'
              : 'Need a batch for your company, school, or event? Request a quote.'}
          </button>

          {/* Tabs */}
          <div className="pt-2 space-y-3">
            <div className="flex gap-4 border-b border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setActiveTab('desc')}
                className={`pb-2.5 text-sm font-bold border-b-2 transition-colors ${
                  activeTab === 'desc'
                    ? 'border-jeemko-red text-jeemko-navy dark:text-white'
                    : 'border-transparent text-slate-500'
                }`}
              >
                {lang === 'fr' ? 'Description' : 'Description'}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('specs')}
                className={`pb-2.5 text-sm font-bold border-b-2 transition-colors ${
                  activeTab === 'specs'
                    ? 'border-jeemko-red text-jeemko-navy dark:text-white'
                    : 'border-transparent text-slate-500'
                }`}
              >
                {lang === 'fr' ? 'Dimensions & matière' : 'Dimensions & specs'}
              </button>
            </div>

            {activeTab === 'desc' ? (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {lang === 'en' ? product.descriptionEn : product.description}
              </p>
            ) : (
              <dl className="grid grid-cols-2 gap-y-2.5 text-sm">
                <dt className="text-slate-500">{lang === 'fr' ? 'Matière' : 'Material'}</dt>
                <dd className="font-semibold text-right">{product.material}</dd>
                <dt className="text-slate-500">{lang === 'fr' ? 'Dimensions standard' : 'Standard size'}</dt>
                <dd className="font-semibold text-right tabular-nums">{formatDimensionsMm(product.dimensionsCm)}</dd>
                <dt className="text-slate-500">{lang === 'fr' ? 'Poids estimé' : 'Est. weight'}</dt>
                <dd className="font-semibold text-right tabular-nums">{product.weightGrams} g</dd>
                <dt className="text-slate-500">{lang === 'fr' ? 'Impression' : 'Print time'}</dt>
                <dd className="font-semibold text-right tabular-nums">{product.printHours} h</dd>
              </dl>
            )}
          </div>
        </div>
      </div>

      {/* Related products — collapsed at the bottom behind a clean toggle button */}
      {related.length > 0 && (
        <section className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-4">
          <button
            type="button"
            onClick={() => setShowRelated((v) => !v)}
            className="mx-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-700 hover:border-jeemko-navy dark:hover:border-jeemko-yellow text-xs font-bold text-jeemko-navy dark:text-white transition-colors"
          >
            {showRelated
              ? lang === 'fr'
                ? 'Masquer les autres articles'
                : 'Hide other items'
              : lang === 'fr'
                ? `Voir plus d’articles (${related.length})`
                : `See more items (${related.length})`}
          </button>
          {showRelated && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {related.map((p) => (
              <div
                key={p.id}
                className="group bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-slate-400 transition-colors flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => navigate('product', { id: p.id })}
                  className="block w-full text-left"
                >
                  <ProductThumb name={p.name} imageUrl={p.imageUrl} model3d={p.model3d} />
                </button>
                <div className="p-3.5 flex items-center justify-between gap-2 mt-auto">
                  <button
                    type="button"
                    onClick={() => navigate('product', { id: p.id })}
                    className="min-w-0 text-left"
                  >
                    <p className="font-display font-bold text-sm truncate">
                      {lang === 'en' ? p.nameEn : p.name}
                    </p>
                    <p className="text-xs font-extrabold text-jeemko-red mt-0.5 tabular-nums">
                      {formatFcfa(p.basePrice)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const col = colors.find((c) => c.available) || colors[0];
                      if (!col) return;
                      addToCart({
                        productId: p.id,
                        productName: lang === 'en' ? p.nameEn : p.name,
                        unitPrice: p.basePrice,
                        quantity: 1,
                        imageUrl: p.imageUrl,
                        model3d: p.model3d,
                        config: {
                          colorId: col.id,
                          text: '',
                          fontStyle: 'Bricolage',
                          reliefStyle: 'relief',
                          finish: col.finish,
                          size: 'S',
                          logoPreset: 'none',
                        },
                      });
                      setAddedRelatedId(p.id);
                      window.setTimeout(() => {
                        setAddedRelatedId((prev) => (prev === p.id ? null : prev));
                      }, 1300);
                    }}
                    title={lang === 'fr' ? 'Ajouter au panier' : 'Add to cart'}
                    aria-label={lang === 'fr' ? `Ajouter ${p.name} au panier` : `Add ${p.nameEn} to cart`}
                    className={`w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 border transition-all ${
                      addedRelatedId === p.id
                        ? 'bg-jeemko-green border-jeemko-green text-white scale-105'
                        : 'bg-jeemko-amber-light dark:bg-slate-800 border-jeemko-yellow/60 dark:border-slate-700 text-jeemko-navy dark:text-jeemko-yellow hover:bg-jeemko-yellow hover:text-jeemko-navy'
                    }`}
                  >
                    <CartIcon
                      className="w-[17px] h-[17px]"
                      variant={addedRelatedId === p.id ? 'added' : 'add'}
                    />
                  </button>
                </div>
              </div>
            ))}
          </div>
          )}
        </section>
      )}
    </div>
  );
};
