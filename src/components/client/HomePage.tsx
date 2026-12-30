import React, { useState } from 'react';
import {
  ArrowRight,
  Box,
  Briefcase,
  Camera,
  Gift,
  Heart,
  Home as HomeIcon,
  MessageCircle,
  Palette,
  Sparkles,
  Star,
  Upload,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { HERO_WORKSHOP_IMAGE } from '../../data/seedData';
import { translations } from '../../i18n/translations';
import type { ClientView, UniverseId } from '../../types/jeemko';
import { buildWhatsappUrl, formatFcfa } from '../../utils/format';
import { ProductThumb } from '../shared/ProductThumb';
import { BrandMotif } from '../shared/BrandMotif';
import { CartIcon } from '../shared/CartIcon';
import { Reveal } from '../shared/Reveal';

interface HomePageProps {
  navigate: (view: ClientView, params?: Record<string, string>) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ navigate }) => {
  const { products, colors, reviews, favorites, toggleFavorite, addToCart, settings, lang } = useStore();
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

  const featured = products
    .filter((p) => p.visible && !p.isPack)
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 6);

  const approvedReviews = reviews.filter((r) => r.status === 'approved').slice(0, 3);

  const universes: { id: UniverseId; title: string; titleEn: string; desc: string; icon: React.ElementType; image?: string }[] = [
    {
      id: 'bureau',
      title: 'Bureau',
      titleEn: 'Desk',
      desc: lang === 'fr' ? 'Supports, organiseurs et câbles' : 'Stands, organizers & clips',
      icon: Briefcase,
      image: '/src/assets/images/prod_desk_organizer_1798631856188.jpg',
    },
    {
      id: 'enfants',
      title: 'Enfants',
      titleEn: 'Kids',
      desc: lang === 'fr' ? 'Kits tactiles et objets ludiques' : 'Tactile kits & playful tools',
      icon: Sparkles,
      image: '/src/assets/images/prod_educational_kit_1798631855951.jpg',
    },
    {
      id: 'cadeaux',
      title: 'Cadeaux',
      titleEn: 'Gifts',
      desc: lang === 'fr' ? 'Porte-clés, cœurs et aimants' : 'Keychains, hearts & magnets',
      icon: Gift,
      image: '/src/assets/images/prod_keychain_name_1798631856515.jpg',
    },
    {
      id: 'maison',
      title: 'Maison et déco',
      titleEn: 'Home decor',
      desc: lang === 'fr' ? 'Vases spirales, arches et lettres' : 'Spiral vases, arches & letters',
      icon: HomeIcon,
      image: '/src/assets/images/prod_spiral_vase_1798631855864.jpg',
    },
  ];

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white dark:bg-[#0D1520] border-b border-slate-200/80 dark:border-slate-800">
        <div className="absolute -inset-6 pointer-events-none animate-jeemko-motif-drift">
          <BrandMotif pattern="outline" tone="light" className="dark:hidden" opacity={0.9} />
          <BrandMotif pattern="outline" tone="dark" className="hidden dark:block" opacity={0.85} />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy & 3 Quick-Entry Cards */}
            <div className="lg:col-span-6 space-y-6">
              <h1
                className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.06] text-jeemko-navy dark:text-white text-balance animate-jeemko-fade-up"
                style={{ animationDelay: '40ms' }}
              >
                {t.home.heroTitlePrefix}{' '}
                <span className="text-jeemko-gold-brown dark:text-jeemko-yellow">{t.home.heroTitleHighlight}</span>
              </h1>

              <p
                className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl animate-jeemko-fade-up"
                style={{ animationDelay: '140ms' }}
              >
                {t.home.heroSubtitle}
              </p>

              <div className="space-y-2.5 pt-2 animate-jeemko-fade-up" style={{ animationDelay: '210ms' }}>
                <button
                  type="button"
                  onClick={() => navigate('studio')}
                  className="jeemko-shine-btn w-full flex items-center gap-4 p-4 rounded-2xl bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy transition-all active:scale-[0.99] text-left group shadow-sm hover:shadow-md"
                >
                  <span className="w-11 h-11 rounded-xl bg-jeemko-navy text-jeemko-yellow flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:rotate-6">
                    <Box className="w-5 h-5" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-display font-bold text-base leading-tight">
                      {t.home.ctaCustomizeTitle}
                    </span>
                    <span className="block text-xs sm:text-sm text-jeemko-navy/80 mt-0.5">
                      {t.home.ctaCustomizeDesc}
                    </span>
                  </span>
                  <ArrowRight className="w-5 h-5 shrink-0 transition-transform group-hover:translate-x-1" />
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => navigate('custom', { tab: 'stl' })}
                    className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-jeemko-navy dark:hover:border-slate-500 transition-colors text-left group"
                  >
                    <span className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 text-jeemko-navy dark:text-jeemko-yellow">
                      <Upload className="w-4.5 h-4.5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-sm leading-tight text-jeemko-navy dark:text-white">
                        {t.home.ctaStlTitle}
                      </span>
                      <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {t.home.ctaStlDesc}
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('custom', { tab: 'photo' })}
                    className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-jeemko-navy dark:hover:border-slate-500 transition-colors text-left group"
                  >
                    <span className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 text-jeemko-red">
                      <Camera className="w-4.5 h-4.5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-sm leading-tight text-jeemko-navy dark:text-white">
                        {t.home.ctaPhotoTitle}
                      </span>
                      <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {t.home.ctaPhotoDesc}
                      </span>
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Workshop Photo */}
            <div className="lg:col-span-6 animate-jeemko-fade-up" style={{ animationDelay: '160ms' }}>
              <div className="group relative rounded-3xl overflow-hidden shadow-xl border border-slate-200/80 dark:border-slate-700 aspect-[16/11] bg-jeemko-navy">
                <img
                  src={HERO_WORKSHOP_IMAGE}
                  alt="Atelier d'impression 3D Jeemko Lab à Dakar"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-jeemko-navy/85 via-jeemko-navy/35 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
                  <div>
                    <p className="text-xs font-medium text-jeemko-yellow tracking-wide uppercase">
                      {t.home.madeInDakar}
                    </p>
                    <p className="font-display font-bold text-lg leading-tight mt-0.5">
                      {lang === 'fr' ? 'PLA+ haute finition · Contrôle qualité atelier' : 'Precision PLA+ · Workshop quality checked'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('catalog')}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-jeemko-navy text-xs font-bold hover:bg-jeemko-yellow transition-colors whitespace-nowrap"
                  >
                    {t.home.viewAllCatalog}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
              {lang === 'fr' ? 'Sélection atelier' : 'Workshop picks'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-1">
              {t.home.featuredTitle}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('catalog', { maxPrice: '2500' })}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-jeemko-amber-light dark:bg-slate-800 border border-jeemko-yellow/70 dark:border-slate-700 text-xs font-extrabold text-jeemko-gold-brown dark:text-jeemko-yellow hover:bg-jeemko-yellow hover:text-jeemko-navy transition-colors"
            >
              {lang === 'fr' ? 'Gamme ≤ 2 500 FCFA' : 'Under 2,500 FCFA'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => navigate('catalog')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-jeemko-red hover:underline"
            >
              {t.home.viewAllCatalog}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((product, idx) => {
            const isFav = favorites.includes(product.id);
            return (
              <Reveal key={product.id} delay={(idx % 3) * 65} className="h-full">
              <article
                className="jeemko-card group h-full bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden hover:border-slate-300 dark:hover:border-slate-600 flex flex-col"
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
                      colorHex="#F6C343"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(product.id)}
                    className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center border shadow-sm transition-all active:scale-90 ${
                      isFav
                        ? 'bg-jeemko-red border-jeemko-red text-white animate-jeemko-heart'
                        : 'bg-white/95 dark:bg-slate-900/95 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-jeemko-red'
                    }`}
                    aria-label="Favori"
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {lang === 'en' ? product.categoryEn : product.category}
                    <span className="mx-1.5">·</span>
                    <span className="tabular-nums">{product.leadTimeHours} h</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('product', { id: product.id })}
                    className="text-left mt-1"
                  >
                    <h3 className="font-display font-bold text-lg text-jeemko-navy dark:text-white group-hover:text-jeemko-red transition-colors">
                      {lang === 'en' ? product.nameEn : product.name}
                    </h3>
                  </button>

                  <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                    <span className="font-display font-extrabold text-base text-jeemko-navy dark:text-white tabular-nums">
                      {formatFcfa(product.basePrice)}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(product)}
                        title={lang === 'fr' ? 'Ajouter au panier' : 'Add to cart'}
                        aria-label={lang === 'fr' ? `Ajouter ${product.name} au panier` : `Add ${product.nameEn} to cart`}
                        className={`w-9 h-9 rounded-xl inline-flex items-center justify-center border transition-all active:scale-90 ${
                          addedId === product.id
                            ? 'bg-jeemko-green border-jeemko-green text-white animate-jeemko-pop'
                            : 'bg-jeemko-amber-light dark:bg-slate-800 border-jeemko-yellow/60 dark:border-slate-700 text-jeemko-navy dark:text-jeemko-yellow hover:bg-jeemko-yellow hover:text-jeemko-navy'
                        }`}
                      >
                        <CartIcon
                          className="w-[19px] h-[19px]"
                          variant={addedId === product.id ? 'added' : 'add'}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('studio', { productId: product.id })}
                        title={t.common.customize}
                        aria-label={`${t.common.customize} ${lang === 'en' ? product.nameEn : product.name}`}
                        className="w-9 h-9 rounded-xl inline-flex items-center justify-center bg-jeemko-navy dark:bg-jeemko-yellow text-white dark:text-jeemko-navy hover:opacity-90 active:scale-90 transition-all"
                      >
                        <Palette className="w-[18px] h-[18px]" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* 4 Universes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
            {lang === 'fr' ? 'Parcourir par usage' : 'Browse by use'}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-1">
            {t.home.universesTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {universes.map((u, idx) => {
            const Icon = u.icon;
            return (
              <Reveal key={u.id} delay={idx * 65}>
                <button
                  type="button"
                  onClick={() => navigate('catalog', { universe: u.id })}
                  className="jeemko-card group relative w-full rounded-2xl overflow-hidden text-left h-56 border border-slate-200 dark:border-slate-800 bg-jeemko-navy"
                >
                  {u.image && (
                    <img
                      src={u.image}
                      alt={u.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-500 ease-out"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-jeemko-navy/90 via-jeemko-navy/40 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <span className="w-9 h-9 rounded-lg bg-jeemko-yellow text-jeemko-navy flex items-center justify-center mb-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-3">
                      <Icon className="w-4.5 h-4.5" />
                    </span>
                    <h3 className="font-display font-bold text-xl leading-tight">
                      {lang === 'en' ? u.titleEn : u.title}
                    </h3>
                    <p className="text-xs text-slate-200 mt-1">{u.desc}</p>
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* 4-Step Dakar Manufacturing Timeline */}
      <section className="relative overflow-hidden bg-white dark:bg-[#0D1520] border-y border-slate-200/80 dark:border-slate-800 py-14 sm:py-16">
        <div className="absolute top-0 inset-x-0 h-2 overflow-hidden">
          <div className="w-[110%] h-full animate-jeemko-strata-glide">
            <BrandMotif pattern="strata" tone="light" opacity={0.85} />
          </div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-jeemko-red">
              {lang === 'fr' ? 'Comment ça marche' : 'How it works'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-1">
              {t.home.processTitle}
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {t.home.processSteps.map((step, idx) => (
              <Reveal key={step.title} delay={idx * 70} className="relative flex flex-col">
                <span className="font-mono text-xs font-bold text-jeemko-red tracking-wider mb-2">
                  0{idx + 1}
                </span>
                <div className="h-px bg-slate-200 dark:bg-slate-700 mb-4" />
                <h3 className="font-display font-bold text-lg text-jeemko-navy dark:text-white">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                  {step.desc}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* B2B / Schools Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal direction="scale">
        <div className="relative overflow-hidden rounded-3xl bg-jeemko-navy text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="absolute -inset-y-6 right-0 w-1/2 pointer-events-none opacity-25 hidden sm:block animate-jeemko-motif-drift">
            <BrandMotif pattern="tags" tone="dark" />
          </div>
          <div className="relative max-w-xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-jeemko-yellow">
              {lang === 'fr' ? 'Lots & projets sur mesure' : 'Batches & custom projects'}
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight leading-tight">
              {t.home.b2bTitle}
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {t.home.b2bDesc}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('custom', { tab: 'idea', b2b: '1' })}
              className="jeemko-shine-btn inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy font-bold text-sm transition-all active:scale-[0.98]"
            >
              {t.home.b2bPrimary}
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={buildWhatsappUrl(settings.whatsappPhone, 'Bonjour Jeemko Lab, je souhaite un devis pour un lot personnalisé (entreprise/école).')}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              {t.home.b2bSecondary}
            </a>
          </div>
        </div>
        </Reveal>
      </section>

      {/* Customer Reviews */}
      {approvedReviews.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
              {lang === 'fr' ? 'Avis vérifiés' : 'Verified reviews'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-1">
              {t.home.reviewsTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {approvedReviews.map((review, idx) => (
              <Reveal key={review.id} delay={idx * 70} className="h-full">
              <div
                className="jeemko-card h-full bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col gap-4"
              >
                <div className="flex items-center gap-1 text-jeemko-yellow">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'opacity-25'}`}
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed flex-1">
                  « {review.comment} »
                </p>
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="font-display font-bold text-sm text-jeemko-navy dark:text-white">
                      {review.author}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{review.role}</p>
                  </div>
                  <span className="text-xs text-slate-400">{review.createdAt}</span>
                </div>
              </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
