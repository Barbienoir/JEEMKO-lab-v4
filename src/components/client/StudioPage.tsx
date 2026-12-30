import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Ban,
  Bookmark,
  Check,
  ChevronDown,
  Crown,
  Heart,
  Mic,
  Minus,
  Moon,
  Plus,
  Ruler,
  SlidersHorizontal,
  Sparkles,
  Star,
  Upload,
} from 'lucide-react';
import { JeemkoTagSymbol } from '../shared/BrandMark';
import { CartIcon } from '../shared/CartIcon';
import { ProductThumb } from '../shared/ProductThumb';
import { useStore } from '../../context/StoreContext';
import { translations } from '../../i18n/translations';
import type {
  ClientView,
  LogoPreset,
  PrintFinish,
  TextFontStyle,
  TextReliefStyle,
} from '../../types/jeemko';
import {
  computeDeposit,
  formatDimensionsMm,
  formatFcfa,
} from '../../utils/format';
import { Viewer3D } from '../studio/Viewer3D';

interface StudioPageProps {
  initialProductId?: string;
  initialColorId?: string;
  initialText?: string;
  navigate: (view: ClientView, params?: Record<string, string>) => void;
}

export const StudioPage: React.FC<StudioPageProps> = ({
  initialProductId,
  initialColorId,
  initialText,
  navigate,
}) => {
  const {
    products,
    colors,
    addToCart,
    saveCreation,
    settings,
    darkMode,
    pushToast,
    lang,
  } = useStore();
  const t = translations[lang];

  const customizableProducts = useMemo(
    () => products.filter((p) => p.visible && p.customizable && !p.isPack),
    [products],
  );

  const defaultProd =
    customizableProducts.find((p) => p.id === initialProductId) || customizableProducts[0];
  const defaultColor =
    colors.find((c) => c.id === initialColorId && c.available) ||
    colors.find((c) => c.available) ||
    colors[0];

  const [productId, setProductId] = useState(defaultProd.id);
  const [colorId, setColorId] = useState(defaultColor.id);
  const [textColorId, setTextColorId] = useState<string>('black');
  const [customText, setCustomText] = useState(initialText || 'AWA');
  const [fontStyle, setFontStyle] = useState<TextFontStyle>('Bricolage');
  const [reliefStyle, setReliefStyle] = useState<TextReliefStyle>('relief');
  const [finish, setFinish] = useState<PrintFinish>(defaultColor.finish);
  const [logoPreset, setLogoPreset] = useState<LogoPreset>('none');
  const [customLogoDataUrl, setCustomLogoDataUrl] = useState<string | undefined>(undefined);
  const [customLogoName, setCustomLogoName] = useState<string | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);
  const [listening, setListening] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showOtherModels, setShowOtherModels] = useState(false);

  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const product = customizableProducts.find((p) => p.id === productId) || customizableProducts[0];
  const otherModels = customizableProducts.filter((p) => p.id !== product.id);
  const selectedColor = colors.find((c) => c.id === colorId) || colors[0];
  const availableColors = colors.filter((c) => (showAdvanced ? true : c.guidedVisible || c.id === colorId));

  const effectiveTextColor = useMemo(() => {
    if (showAdvanced) {
      return colors.find((c) => c.id === textColorId)?.hex || '#0E1621';
    }
    const darkHexes = ['#14181f', '#2855a5', '#b3261e', '#ce0033', '#15803d', '#1f7a4d', '#0d9488'];
    return darkHexes.includes(selectedColor.hex.toLowerCase()) ? '#FFFFFF' : '#0E1621';
  }, [showAdvanced, textColorId, colors, selectedColor.hex]);

  const MAX_WORDS = 100;
  const wordCount = useMemo(
    () => (customText.trim() ? customText.trim().split(/\s+/).length : 0),
    [customText],
  );
  const isOverWordLimit = wordCount > MAX_WORDS;
  const previewText = isOverWordLimit ? '' : customText;

  const dimensionsMm = formatDimensionsMm(product.dimensionsCm);
  const unitPrice = product.basePrice;
  const totalPrice = unitPrice * quantity;
  const deposit = computeDeposit(totalPrice, settings.depositPercent);

  const handleVoiceDictation = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onend: () => void;
        onerror: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onend: () => void;
        onerror: () => void;
        start: () => void;
      };
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      pushToast(
        lang === 'fr'
          ? 'La dictée vocale n’est pas disponible sur ce navigateur.'
          : 'Voice dictation is not supported in this browser.',
        'info',
      );
      return;
    }
    const rec = new SR();
    rec.lang = lang === 'fr' ? 'fr-FR' : 'en-US';
    setListening(true);
    rec.onresult = (e) => {
      const phrase = e.results[0][0].transcript.trim();
      setCustomText((prev) => (prev.trim() ? `${prev.trim()} ${phrase}` : phrase));
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const handleLogoUpload = (file: File | null) => {
    if (!file) return;
    if (file.size > settings.limits.maxLogoMb * 1024 * 1024) {
      pushToast(`Le fichier dépasse ${settings.limits.maxLogoMb} Mo.`, 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setCustomLogoDataUrl(String(reader.result));
      setCustomLogoName(file.name);
      setLogoPreset('custom');
      pushToast(lang === 'fr' ? 'Logo chargé sur l’aperçu 3D.' : 'Logo applied to 3D preview.');
    };
    reader.readAsDataURL(file);
  };

  const buildConfig = () => ({
    colorId: selectedColor.id,
    textColorId: showAdvanced ? textColorId : undefined,
    text: product.maxTextLength > 0 ? customText.trim() : '',
    fontStyle,
    reliefStyle,
    finish,
    size: 'S' as const,
    logoPreset,
    customLogoDataUrl: logoPreset === 'custom' ? customLogoDataUrl : undefined,
    customLogoName: logoPreset === 'custom' ? customLogoName : undefined,
  });

  const handleAddToCart = (goCheckout: boolean) => {
    if (isOverWordLimit) {
      pushToast(
        lang === 'fr'
          ? `Votre message dépasse ${MAX_WORDS} mots (${wordCount}). Merci de le raccourcir.`
          : `Your message exceeds ${MAX_WORDS} words (${wordCount}). Please shorten it.`,
        'error',
      );
      return;
    }
    addToCart({
      productId: product.id,
      productName: lang === 'en' ? product.nameEn : product.name,
      unitPrice,
      quantity,
      imageUrl: product.imageUrl,
      model3d: product.model3d,
      config: buildConfig(),
    });
    if (goCheckout) navigate('delivery');
  };

  const handleSaveCreation = () => {
    saveCreation({
      productId: product.id,
      productName: lang === 'en' ? product.nameEn : product.name,
      config: buildConfig(),
      estimatedPrice: totalPrice,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-6">
      {/* Compact single-line header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('catalog')}
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1520] inline-flex items-center justify-center shrink-0 hover:border-slate-400 transition-colors"
            aria-label={t.common.back}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight truncate">
              {lang === 'en' ? product.nameEn : product.name}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {lang === 'en' ? selectedColor.nameEn : selectedColor.name}
              <span className="mx-1.5">·</span>
              <span className="tabular-nums">{dimensionsMm}</span>
              <span className="mx-1.5">·</span>
              <span className="tabular-nums">{product.leadTimeHours} h</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors shrink-0 ${
            showAdvanced
              ? 'bg-jeemko-navy text-white border-jeemko-navy dark:bg-jeemko-yellow dark:text-jeemko-navy dark:border-jeemko-yellow'
              : 'bg-white dark:bg-[#0D1520] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-400'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{lang === 'fr' ? 'Options' : 'Options'}</span>
        </button>
      </div>

      {/* Main No-Scroll Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Compact Interactive 3D Preview */}
        <div className="lg:col-span-7 flex flex-col gap-2">
          <Viewer3D
            modelKind={product.model3d}
            colorHex={selectedColor.hex}
            text={product.maxTextLength > 0 ? previewText : ''}
            textColorHex={effectiveTextColor}
            fontStyle={fontStyle}
            reliefStyle={reliefStyle}
            finish={finish}
            size="S"
            logoPreset={logoPreset}
            customLogoDataUrl={customLogoDataUrl}
            darkBg={darkMode}
            labels={{
              front: t.studio.frontView,
              spin: t.studio.spinView,
              reset: t.studio.resetView,
            }}
          />
        </div>

        {/* Right: Simple Direct Personalization Card (fits cleanly in one screen) */}
        <div className="lg:col-span-5 bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-col gap-4 justify-between">
          <div className="space-y-4">
            {/* 1. Color swatches */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 dark:text-slate-200">{t.common.color}</span>
                <span className="text-slate-500 font-medium">
                  {lang === 'en' ? selectedColor.nameEn : selectedColor.name}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {availableColors.map((c) => {
                  const active = c.id === colorId;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      disabled={!c.available}
                      onClick={() => {
                        setColorId(c.id);
                        setFinish(c.finish);
                      }}
                      title={c.available ? (lang === 'en' ? c.nameEn : c.name) : t.common.outOfStock}
                      className={`relative w-8 h-8 rounded-full border-2 flex items-center justify-center transition-transform ${
                        !c.available
                          ? 'opacity-40 cursor-not-allowed border-slate-300'
                          : active
                            ? 'border-jeemko-navy dark:border-jeemko-yellow scale-110'
                            : 'border-slate-200 dark:border-slate-600 hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    >
                      {active && c.available && (
                        <Check
                          className={`w-3.5 h-3.5 ${
                            c.hex.toLowerCase() === '#f4f3ef' || c.hex.toLowerCase() === '#f6c343' || c.hex.toLowerCase() === '#f8be3d'
                              ? 'text-jeemko-navy'
                              : 'text-white'
                          }`}
                        />
                      )}
                      {!c.available && (
                        <span className="absolute inset-0 flex items-center justify-center">
                          <span className="block w-7 h-0.5 bg-jeemko-red rotate-45" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Name or gift message (up to 100 words; counter hidden until > 100 words) */}
            {product.maxTextLength > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-bold text-slate-700 dark:text-slate-200">
                    {lang === 'fr' ? 'Prénom ou message cadeau' : 'Name or gift message'}
                  </label>
                  {isOverWordLimit && (
                    <span className="text-[11px] font-bold text-jeemko-red tabular-nums">
                      {wordCount}/{MAX_WORDS} {lang === 'fr' ? 'mots' : 'words'}
                    </span>
                  )}
                </div>
                <div className="flex gap-2 items-start">
                  <textarea
                    rows={1}
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    placeholder={
                      lang === 'fr'
                        ? 'Prénom ou petit mot cadeau (jusqu’à 100 mots)…'
                        : 'Name or gift message (up to 100 words)…'
                    }
                    className={`flex-1 min-h-10 max-h-20 py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border text-sm font-semibold resize-none focus:outline-none focus:ring-2 ${
                      isOverWordLimit
                        ? 'border-jeemko-red focus:ring-jeemko-red/40'
                        : 'border-slate-200 dark:border-slate-700 focus:ring-jeemko-yellow'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={handleVoiceDictation}
                    className={`w-10 h-10 rounded-xl border inline-flex items-center justify-center shrink-0 transition-colors ${
                      listening
                        ? 'bg-jeemko-red text-white border-jeemko-red'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                    title={t.studio.dictate}
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                </div>
                {isOverWordLimit && (
                  <p className="flex items-start gap-1.5 text-[11px] font-semibold text-jeemko-red bg-red-50 dark:bg-red-950/40 px-2.5 py-1.5 rounded-lg">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      {lang === 'fr'
                        ? `Limite de ${MAX_WORDS} mots dépassée (${wordCount} mots). Le texte est masqué sur l’aperçu 3D : raccourcissez-le pour valider.`
                        : `${MAX_WORDS}-word limit exceeded (${wordCount} words). Text is hidden on the 3D preview — shorten it to continue.`}
                    </span>
                  </p>
                )}
              </div>
            )}

            {/* 3. Logo presets — icons only + 2 extra symbols (Moon & Crown) + Upload */}
            <div className="space-y-1.5">
              <span className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                {lang === 'fr' ? 'Logo ou symbole' : 'Logo or icon'}
              </span>
              <div className="grid grid-cols-7 gap-1.5">
                {(
                  [
                    { id: 'none' as LogoPreset, label: lang === 'fr' ? 'Aucun' : 'None' },
                    { id: 'jeemko' as LogoPreset, label: 'Jeemko Lab' },
                    { id: 'heart' as LogoPreset, label: lang === 'fr' ? 'Cœur' : 'Heart' },
                    { id: 'star' as LogoPreset, label: lang === 'fr' ? 'Étoile' : 'Star' },
                    { id: 'moon' as LogoPreset, label: lang === 'fr' ? 'Lune' : 'Moon' },
                    { id: 'crown' as LogoPreset, label: lang === 'fr' ? 'Couronne' : 'Crown' },
                  ]
                ).map(({ id, label }) => {
                  const active = logoPreset === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setLogoPreset(id)}
                      title={label}
                      aria-label={label}
                      className={`h-10 rounded-xl border inline-flex items-center justify-center transition-all ${
                        active
                          ? 'bg-jeemko-navy text-jeemko-yellow border-jeemko-navy dark:bg-jeemko-yellow dark:text-jeemko-navy dark:border-jeemko-yellow scale-[1.03]'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {id === 'none' && <Ban className="w-4 h-4" />}
                      {id === 'jeemko' && (
                        <>
                          <JeemkoTagSymbol
                            mode={active ? 'dark' : 'light'}
                            px={20}
                            className="dark:hidden"
                          />
                          <JeemkoTagSymbol
                            mode={active ? 'light' : 'dark'}
                            px={20}
                            className="hidden dark:block"
                          />
                        </>
                      )}
                      {id === 'heart' && <Heart className="w-4 h-4" />}
                      {id === 'star' && <Star className="w-4 h-4" />}
                      {id === 'moon' && <Moon className="w-4 h-4" />}
                      {id === 'crown' && <Crown className="w-4 h-4" />}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  title={t.studio.uploadLogo}
                  aria-label={t.studio.uploadLogo}
                  className={`h-10 rounded-xl border inline-flex items-center justify-center transition-colors ${
                    logoPreset === 'custom'
                      ? 'bg-jeemko-amber-light border-jeemko-yellow text-jeemko-navy'
                      : 'border-dashed border-slate-300 dark:border-slate-600 text-jeemko-red hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Upload className="w-4 h-4" />
                </button>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml"
                  className="hidden"
                  onChange={(e) => handleLogoUpload(e.target.files?.[0] || null)}
                />
              </div>
              {customLogoName && logoPreset === 'custom' && (
                <p className="text-[11px] text-jeemko-green font-medium truncate">
                  {customLogoName}
                </p>
              )}
            </div>

            {/* 4. Standard mm dimensions (Mingda Magician) & Quantity */}
            <div className="grid grid-cols-12 gap-3 items-end">
              <div className="col-span-7 space-y-1.5">
                <span className="flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <Ruler className="w-3.5 h-3.5 text-jeemko-red" />
                  {lang === 'fr' ? 'Dimensions standard' : 'Standard size'}
                </span>
                <div className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-jeemko-navy dark:text-white tabular-nums truncate">
                    {dimensionsMm}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 shrink-0 hidden sm:inline">
                    Magician
                  </span>
                </div>
              </div>

              <div className="col-span-5 space-y-1.5">
                <span className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                  {t.common.quantity}
                </span>
                <div className="flex items-center justify-between h-9 rounded-lg border border-slate-200 dark:border-slate-700 px-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-7 h-7 rounded flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
                    aria-label="Moins"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-bold text-sm tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-7 h-7 rounded flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
                    aria-label="Plus"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Optional Advanced Drawer (collapsed by default) */}
            {showAdvanced && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="block text-[11px] font-bold text-slate-500 mb-1">
                      {lang === 'fr' ? 'Finition' : 'Finish'}
                    </span>
                    <div className="grid grid-cols-3 gap-1">
                      {(['matte', 'satin', 'glossy'] as PrintFinish[]).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setFinish(f)}
                          className={`py-1.5 rounded-lg text-[10px] font-bold border ${
                            finish === f
                              ? 'bg-jeemko-navy text-white border-jeemko-navy dark:bg-jeemko-yellow dark:text-jeemko-navy'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {f === 'matte' ? 'Mat' : f === 'satin' ? 'Satin' : 'Brill.'}
                        </button>
                      ))}
                    </div>
                  </div>
                  {product.maxTextLength > 0 && (
                    <div>
                      <span className="block text-[11px] font-bold text-slate-500 mb-1">
                        {lang === 'fr' ? 'Style texte' : 'Text style'}
                      </span>
                      <div className="grid grid-cols-2 gap-1">
                        {(['relief', 'engraved'] as TextReliefStyle[]).map((rel) => (
                          <button
                            key={rel}
                            type="button"
                            onClick={() => setReliefStyle(rel)}
                            className={`py-1.5 rounded-lg text-[10px] font-bold border ${
                              reliefStyle === rel
                                ? 'bg-jeemko-navy text-white border-jeemko-navy dark:bg-jeemko-yellow dark:text-jeemko-navy'
                                : 'border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {rel === 'relief' ? 'Relief' : 'Gravé'}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {product.maxTextLength > 0 && (
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex gap-1">
                      {(['Bricolage', 'Manrope'] as TextFontStyle[]).map((font) => (
                        <button
                          key={font}
                          type="button"
                          onClick={() => setFontStyle(font)}
                          className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold ${
                            fontStyle === font
                              ? 'bg-jeemko-navy text-white border-jeemko-navy dark:bg-jeemko-yellow dark:text-jeemko-navy'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {font}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-1">
                      {colors.filter((c) => c.available).slice(0, 6).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setTextColorId(c.id)}
                          className={`w-5 h-5 rounded-full border-2 ${
                            textColorId === c.id ? 'border-jeemko-red scale-110' : 'border-slate-300'
                          }`}
                          style={{ backgroundColor: c.hex }}
                          aria-label={c.name}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 5. Price & Direct Actions */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-2xl font-extrabold tabular-nums">
                {formatFcfa(totalPrice)}
              </span>
              <span className="text-xs text-slate-500 tabular-nums">
                {lang === 'fr'
                  ? `Acompte ${settings.depositPercent} % : ${formatFcfa(deposit)}`
                  : `${settings.depositPercent}% deposit: ${formatFcfa(deposit)}`}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleAddToCart(true)}
              className="w-full h-11 rounded-xl bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              {t.studio.orderDirect}
            </button>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleAddToCart(false)}
                className="flex-1 h-10 rounded-xl bg-jeemko-navy dark:bg-white text-white dark:text-jeemko-navy font-bold text-xs inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity"
              >
                <CartIcon className="w-[17px] h-[17px]" variant="add" />
                {t.studio.addToCart}
              </button>
              <button
                type="button"
                onClick={handleSaveCreation}
                title={lang === 'fr' ? 'Sauvegarder' : 'Save'}
                aria-label={lang === 'fr' ? 'Sauvegarder' : 'Save'}
                className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 inline-flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0"
              >
                <Bookmark className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Collapsed Toggle for Other Models */}
      {otherModels.length > 0 && (
        <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-4">
          <button
            type="button"
            onClick={() => setShowOtherModels((v) => !v)}
            className="w-full sm:w-auto mx-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white dark:bg-[#0D1520] border border-slate-200 dark:border-slate-700 hover:border-jeemko-navy dark:hover:border-jeemko-yellow text-xs font-bold text-jeemko-navy dark:text-white transition-colors"
          >
            <Plus className={`w-4 h-4 transition-transform ${showOtherModels ? 'rotate-45' : ''}`} />
            {showOtherModels
              ? lang === 'fr'
                ? 'Masquer les autres modèles'
                : 'Hide other models'
              : lang === 'fr'
                ? `Changer de modèle (${otherModels.length})`
                : `Switch model (${otherModels.length})`}
            <ChevronDown className={`w-4 h-4 transition-transform ${showOtherModels ? 'rotate-180' : ''}`} />
          </button>

          {showOtherModels && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {otherModels.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setProductId(p.id);
                    setShowOtherModels(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="group text-left bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-jeemko-yellow transition-colors"
                >
                  <ProductThumb name={p.name} imageUrl={p.imageUrl} model3d={p.model3d} />
                  <div className="p-2.5">
                    <p className="font-display font-bold text-xs truncate">
                      {lang === 'en' ? p.nameEn : p.name}
                    </p>
                    <p className="text-[11px] font-extrabold text-jeemko-red mt-0.5 tabular-nums">
                      {formatFcfa(p.basePrice)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
