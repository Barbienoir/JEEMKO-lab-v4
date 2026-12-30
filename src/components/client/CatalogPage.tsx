import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Heart,
  Package,
  Palette,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { translations } from '../../i18n/translations';
import type { ClientView, UniverseId } from '../../types/jeemko';
import { formatFcfa } from '../../utils/format';
import { ProductThumb } from '../shared/ProductThumb';
import { BrandMotif } from '../shared/BrandMotif';
import { CartIcon } from '../shared/CartIcon';

interface CatalogPageProps {
  initialUniverse?: string;
  initialFocusSearch?: boolean;
  initialMaxPrice?: string;
  navigate: (view: ClientView, params?: Record<string, string>) => void;
}

export const CatalogPage: React.FC<CatalogPageProps> = ({
  initialUniverse,
  initialFocusSearch,
  initialMaxPrice,
  navigate,
}) => {
  const { products, colors, favorites, toggleFavorite, addToCart, lang } = useStore();
  const t = translations[lang];
  const [addedId, setAddedId] = useState<string | null>(null);

  const handleQuickAdd = (product: (typeof products)[number]) => {
    const defaultColor = colors.find((c) => c.available) || colors[0];
    if (!defaultColor) return;
    addToCart({
      productId: product.id,
      productName: lang === 'en' ? product.nameEn : product.name,
      unitPrice: product.basePrice,
      quantity: 1,
      imageUrl: product.imageUrl,
      model3d: product.model3d,
      config: {
        colorId: defaultColor.id,
        text: '',
        fontStyle: 'Bricolage',
        reliefStyle: 'relief',
        finish: defaultColor.finish,
        size: 'S',
        logoPreset: 'none',
      },
    });
    setAddedId(product.id);
    window.setTimeout(() => {
      setAddedId((prev) => (prev === product.id ? null : prev));
    }, 1300);
  };

  const [query, setQuery] = useState('');
  const [universe, setUniverse] = useState<'all' | UniverseId>(
    initialUniverse && ['bureau', 'enfants', 'cadeaux', 'maison'].includes(initialUniverse)
      ? (initialUniverse as UniverseId)
      : 'all',
  );
  const [maxPrice, setMaxPrice] = useState<number>(() => {
    const parsed = initialMaxPrice ? Number(initialMaxPrice) : NaN;
    return Number.isFinite(parsed) && parsed >= 1000 && parsed <= 20000 ? parsed : 20000;
  });
  const [maxLeadHours, setMaxLeadHours] = useState<number>(72);
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'fast'>('popular');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => p.visible && !p.isPack)
      .filter((p) => (universe === 'all' ? true : p.universe === universe))
      .filter((p) => p.basePrice <= maxPrice)
      .filter((p) => p.leadTimeHours <= maxLeadHours)
      .filter((p) => {
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.nameEn.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.basePrice - b.basePrice;
        if (sortBy === 'price-desc') return b.basePrice - a.basePrice;
        if (sortBy === 'fast') return a.leadTimeHours - b.leadTimeHours;
        return b.popularity - a.popularity;
      });
  }, [products, query, universe, maxPrice, maxLeadHours, sortBy]);

  const packs = products.filter((p) => p.visible && p.isPack);

  const universeTabs: { id: 'all' | UniverseId; label: string }[] = [
    { id: 'all', label: t.common.all },
    { id: 'bureau', label: lang === 'fr' ? 'Bureau' : 'Desk' },
    { id: 'enfants', label: lang === 'fr' ? 'Enfants' : 'Kids' },
    { id: 'cadeaux', label: lang === 'fr' ? 'Cadeaux' : 'Gifts' },
    { id: 'maison', label: lang === 'fr' ? 'Maison et déco' : 'Home decor' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-jeemko-red">
            {lang === 'fr' ? 'Modèles prêts à personnaliser' : 'Ready to customize'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1">
            {t.nav.catalog}
          </h1>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 tabular-nums">
          {visibleProducts.length} {lang === 'fr' ? 'modèles disponibles' : 'models available'}
        </p>
      </div>

      {/* Search & Controls */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus={initialFocusSearch}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.common.search}
              className="w-full h-11 pl-10 pr-9 rounded-xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-jeemko-yellow"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-jeemko-navy dark:hover:text-white"
                aria-label="Effacer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="h-11 px-3.5 rounded-xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-jeemko-yellow"
              aria-label="Trier"
            >
              <option value="popular">{lang === 'fr' ? 'Populaires' : 'Popular'}</option>
              <option value="price-asc">{lang === 'fr' ? 'Prix croissant' : 'Price: low to high'}</option>
              <option value="price-desc">{lang === 'fr' ? 'Prix décroissant' : 'Price: high to low'}</option>
              <option value="fast">{lang === 'fr' ? 'Délai le plus rapide' : 'Fastest lead time'}</option>
            </select>

            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className={`h-11 px-3.5 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 transition-colors ${
                filtersOpen
                  ? 'bg-jeemko-navy text-white border-jeemko-navy dark:bg-jeemko-yellow dark:text-jeemko-navy dark:border-jeemko-yellow'
                  : 'bg-white dark:bg-[#0D1520] border-slate-200 dark:border-slate-700 text-jeemko-navy dark:text-slate-100'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">{lang === 'fr' ? 'Filtres' : 'Filters'}</span>
            </button>
          </div>
        </div>

        {/* Universe Filter Tabs + <= 2 500 FCFA Budget Quick-Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {universeTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setUniverse(tab.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors border ${
                universe === tab.id
                  ? 'bg-jeemko-navy text-white border-jeemko-navy dark:bg-jeemko-yellow dark:text-jeemko-navy dark:border-jeemko-yellow'
                  : 'bg-white dark:bg-[#0D1520] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setMaxPrice((prev) => (prev === 2500 ? 20000 : 2500))}
            className={`px-4 py-2 rounded-xl text-sm font-extrabold whitespace-nowrap shrink-0 transition-colors border ${
              maxPrice === 2500
                ? 'bg-jeemko-yellow text-jeemko-navy border-jeemko-yellow'
                : 'bg-jeemko-amber-light dark:bg-slate-800 text-jeemko-gold-brown dark:text-jeemko-yellow border-jeemko-yellow/60 dark:border-slate-700 hover:bg-jeemko-yellow hover:text-jeemko-navy'
            }`}
          >
            {lang === 'fr' ? '≤ 2 500 FCFA' : '≤ 2,500 FCFA'}
          </button>
        </div>

        {/* Expandable Price / Lead-time Filters */}
        {filtersOpen && (
          <div className="p-5 rounded-2xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center justify-between text-sm font-semibold mb-2">
                <span>{lang === 'fr' ? 'Budget maximum' : 'Maximum price'}</span>
                <span className="tabular-nums text-jeemko-red">{formatFcfa(maxPrice)}</span>
              </div>
              <input
                type="range"
                min={1000}
                max={20000}
                step={500}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-jeemko-red"
              />
            </div>
            <div>
              <div className="flex items-center justify-between text-sm font-semibold mb-2">
                <span>{lang === 'fr' ? 'Délai maximum' : 'Maximum lead time'}</span>
                <span className="tabular-nums text-jeemko-red">{maxLeadHours} h</span>
              </div>
              <input
                type="range"
                min={24}
                max={72}
                step={24}
                value={maxLeadHours}
                onChange={(e) => setMaxLeadHours(Number(e.target.value))}
                className="w-full accent-jeemko-red"
              />
            </div>
          </div>
        )}
      </div>

      {/* Product Grid */}
      {visibleProducts.length === 0 ? (
        <div className="py-16 text-center bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800">
          <p className="font-display font-bold text-lg">{t.common.noResults}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setUniverse('all');
              setMaxPrice(20000);
              setMaxLeadHours(72);
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-jeemko-yellow text-jeemko-navy font-bold text-sm"
          >
            {lang === 'fr' ? 'Réinitialiser les filtres' : 'Reset filters'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {visibleProducts.map((product) => {
            const isFav = favorites.includes(product.id);
            return (
              <article
                key={product.id}
                className="jeemko-card group bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden hover:border-slate-300 dark:hover:border-slate-600 flex flex-col"
              >
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => navigate('product', { id: product.id })}
                    className="block w-full text-left"
                  >
                    <ProductThumb
                      name={lang === 'en' ? product.nameEn : product.name}
                      imageUrl={product.imageUrl}
                      model3d={product.model3d}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(product.id)}
                    className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center border transition-all active:scale-90 ${
                      isFav
                        ? 'bg-jeemko-red border-jeemko-red text-white animate-jeemko-heart'
                        : 'bg-white/95 dark:bg-slate-900/95 border-slate-200 dark:border-slate-700 text-slate-500 hover:text-jeemko-red'
                    }`}
                    aria-label="Favori"
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div className="p-4 flex-1 flex flex-col">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {lang === 'en' ? product.categoryEn : product.category}
                    <span className="mx-1.5">·</span>
                    <span className="tabular-nums">{product.leadTimeHours} h</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('product', { id: product.id })}
                    className="text-left mt-1"
                  >
                    <h3 className="font-display font-bold text-base text-jeemko-navy dark:text-white group-hover:text-jeemko-red transition-colors line-clamp-2">
                      {lang === 'en' ? product.nameEn : product.name}
                    </h3>
                  </button>

                  <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                    <span className="font-display font-extrabold text-sm text-jeemko-navy dark:text-white tabular-nums">
                      {formatFcfa(product.basePrice)}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(product)}
                        title={lang === 'fr' ? 'Ajouter au panier' : 'Add to cart'}
                        aria-label={lang === 'fr' ? `Ajouter ${product.name} au panier` : `Add ${product.nameEn} to cart`}
                        className={`w-8 h-8 rounded-lg inline-flex items-center justify-center border transition-all active:scale-90 ${
                          addedId === product.id
                            ? 'bg-jeemko-green border-jeemko-green text-white animate-jeemko-pop'
                            : 'bg-jeemko-amber-light dark:bg-slate-800 border-jeemko-yellow/60 dark:border-slate-700 text-jeemko-navy dark:text-jeemko-yellow hover:bg-jeemko-yellow hover:text-jeemko-navy'
                        }`}
                      >
                        <CartIcon
                          className="w-[17px] h-[17px]"
                          variant={addedId === product.id ? 'added' : 'add'}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('studio', { productId: product.id })}
                        title={t.common.customize}
                        aria-label={`${t.common.customize} ${lang === 'en' ? product.nameEn : product.name}`}
                        className="w-8 h-8 rounded-lg inline-flex items-center justify-center bg-jeemko-navy dark:bg-jeemko-yellow text-white dark:text-jeemko-navy hover:opacity-90 active:scale-90 transition-all"
                      >
                        <Palette className="w-[16px] h-[16px]" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Packs Section */}
      {packs.length > 0 && (
        <section className="pt-4">
          <div className="flex items-center gap-2 mb-4">
            <Package className="w-5 h-5 text-jeemko-red" />
            <h2 className="font-display text-2xl font-bold tracking-tight">
              {lang === 'fr' ? 'Nos coffrets & packs' : 'Curated packs'}
            </h2>
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {packs.map((pack) => (
              <div
                key={pack.id}
                className="jeemko-card group bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row gap-5 items-stretch sm:items-center overflow-hidden min-w-0"
              >
                <div className="w-full sm:w-44 shrink-0 rounded-xl overflow-hidden">
                  <ProductThumb name={pack.name} imageUrl={pack.imageUrl} model3d={pack.model3d} />
                </div>
                <div className="flex-1 min-w-0 w-full space-y-2 flex flex-col">
                  <p className="text-xs font-bold uppercase tracking-wider text-jeemko-red">
                    {lang === 'en' ? pack.badgeEn || 'Bundle' : pack.badge || 'Coffret'}
                  </p>
                  <h3 className="font-display font-bold text-xl leading-snug">
                    {lang === 'en' ? pack.nameEn : pack.name}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {lang === 'en' ? pack.descriptionEn : pack.description}
                  </p>
                  <div className="pt-2 mt-auto flex flex-wrap items-center justify-between gap-3">
                    <span className="font-display font-extrabold text-lg tabular-nums whitespace-nowrap">
                      {formatFcfa(pack.basePrice)}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(pack)}
                        title={lang === 'fr' ? 'Ajouter au panier' : 'Add to cart'}
                        aria-label={lang === 'fr' ? `Ajouter ${pack.name} au panier` : `Add ${pack.nameEn} to cart`}
                        className={`w-9 h-9 rounded-xl inline-flex items-center justify-center border transition-all ${
                          addedId === pack.id
                            ? 'bg-jeemko-green border-jeemko-green text-white scale-105'
                            : 'bg-jeemko-amber-light dark:bg-slate-800 border-jeemko-yellow/60 dark:border-slate-700 text-jeemko-navy dark:text-jeemko-yellow hover:bg-jeemko-yellow hover:text-jeemko-navy'
                        }`}
                      >
                        <CartIcon
                          className="w-[18px] h-[18px]"
                          variant={addedId === pack.id ? 'added' : 'add'}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('product', { id: pack.id })}
                        className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy font-bold text-xs whitespace-nowrap transition-colors"
                      >
                        {t.common.orderNow}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Custom CTA Card */}
      <section className="relative overflow-hidden rounded-2xl bg-jeemko-navy text-white p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="absolute -inset-y-4 right-0 w-1/3 pointer-events-none opacity-20 hidden sm:block animate-jeemko-strata-glide">
          <BrandMotif pattern="strata" tone="dark" />
        </div>
        <div className="relative space-y-2">
          <div className="inline-flex items-center gap-2 text-jeemko-yellow text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            {lang === 'fr' ? 'Sur mesure' : 'Custom made'}
          </div>
          <h3 className="font-display text-2xl font-bold">
            {lang === 'fr' ? 'Rien ne correspond exactement à votre besoin ?' : 'Looking for something unique?'}
          </h3>
          <p className="text-sm text-slate-300 max-w-xl">
            {lang === 'fr'
              ? 'Décrivez votre idée, envoyez une photo ou importez votre fichier .STL : nous réalisons votre pièce à Dakar.'
              : 'Describe your idea, upload a photo, or send an .STL file — we print it right here in Dakar.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('custom')}
          className="jeemko-shine-btn inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy font-bold text-sm whitespace-nowrap shrink-0 transition-all active:scale-[0.98]"
        >
          {lang === 'fr' ? 'Créer sur mesure' : 'Start custom request'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
};
