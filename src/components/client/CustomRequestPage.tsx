import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Lightbulb,
  Upload,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { translations } from '../../i18n/translations';
import type { ClientView, QuoteType, UniverseId } from '../../types/jeemko';
import { formatFcfa, normalizePhone } from '../../utils/format';
import { analyzeStlBuffer, type StlAnalysisResult } from '../studio/stlParser';
import { Viewer3D } from '../studio/Viewer3D';

interface CustomRequestPageProps {
  initialTab?: string;
  isB2b?: boolean;
  refProduct?: string;
  navigate: (view: ClientView, params?: Record<string, string>) => void;
}

export const CustomRequestPage: React.FC<CustomRequestPageProps> = ({
  initialTab,
  isB2b,
  refProduct,
  navigate,
}) => {
  const {
    colors,
    settings,
    createQuote,
    storeStlBuffer,
    darkMode,
    pushToast,
    lang,
  } = useStore();
  const t = translations[lang];

  const [tab, setTab] = useState<'idea' | 'photo' | 'stl'>(
    initialTab === 'photo' || initialTab === 'stl' ? initialTab : 'idea',
  );
  const [b2bMode, setB2bMode] = useState(Boolean(isB2b));

  const [title, setTitle] = useState(refProduct ? `Lot personnalisé · ${refProduct}` : '');
  const [details, setDetails] = useState('');
  const [universe, setUniverse] = useState<UniverseId>('bureau');
  const [quantity, setQuantity] = useState(isB2b ? 20 : 1);
  const [desiredDeadline, setDesiredDeadline] = useState('');
  const [colorId, setColorId] = useState(colors.find((c) => c.available)?.id || 'yellow');
  const [customerName, setCustomerName] = useState('');
  const [customerOrg, setCustomerOrg] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  // Photo state
  const [photoName, setPhotoName] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | undefined>(undefined);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  // STL state
  const [stlFileName, setStlFileName] = useState('');
  const [stlBuffer, setStlBuffer] = useState<ArrayBuffer | null>(null);
  const [stlId, setStlId] = useState<string | undefined>(undefined);
  const [stlAnalysis, setStlAnalysis] = useState<StlAnalysisResult | null>(null);
  const stlInputRef = useRef<HTMLInputElement | null>(null);

  const [error, setError] = useState('');
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  const selectedColor = colors.find((c) => c.id === colorId) || colors[0];

  const handlePhotoFile = (file: File | null) => {
    if (!file) return;
    if (file.size > settings.limits.maxLogoMb * 1024 * 1024) {
      pushToast(`La photo dépasse ${settings.limits.maxLogoMb} Mo.`, 'error');
      return;
    }
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleStlFile = async (file: File | null) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.stl')) {
      pushToast('Veuillez importer un fichier au format .STL.', 'error');
      return;
    }
    if (file.size > settings.limits.maxStlMb * 1024 * 1024) {
      pushToast(`Le fichier dépasse ${settings.limits.maxStlMb} Mo.`, 'error');
      return;
    }
    try {
      const buf = await file.arrayBuffer();
      const result = analyzeStlBuffer(buf, settings.pricing);
      const id = `stl-${Date.now()}`;
      storeStlBuffer(id, buf);
      setStlId(id);
      setStlBuffer(buf);
      setStlFileName(file.name);
      setStlAnalysis(result);
      setTitle(`Fichier ${file.name}`);
      pushToast('Fichier STL analysé avec succès.');
    } catch {
      pushToast('Impossible de lire ce fichier STL.', 'error');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (customerName.trim().length < 2) {
      setError(lang === 'fr' ? 'Veuillez indiquer votre nom complet.' : 'Please enter your name.');
      return;
    }
    if (normalizePhone(customerPhone).length < 9) {
      setError(
        lang === 'fr'
          ? 'Veuillez saisir un numéro sénégalais valide (9 chiffres).'
          : 'Please enter a valid Senegal phone number (9 digits).',
      );
      return;
    }
    if (tab === 'stl' && !stlAnalysis) {
      setError(lang === 'fr' ? 'Importez un fichier .STL avant d’envoyer.' : 'Upload an .STL file first.');
      return;
    }
    if (tab === 'idea' && !details.trim() && !title.trim()) {
      setError(lang === 'fr' ? 'Décrivez brièvement votre idée.' : 'Please describe your idea.');
      return;
    }

    const qType: QuoteType = tab === 'stl' ? 'stl' : tab === 'photo' ? 'photo' : b2bMode ? 'b2b' : 'idea';
    const created = createQuote({
      type: qType,
      title:
        title.trim() ||
        (tab === 'stl'
          ? `Fichier ${stlFileName}`
          : tab === 'photo'
            ? `Création depuis photo ${photoName || ''}`.trim()
            : 'Projet sur mesure'),
      details: details.trim() || (tab === 'stl' ? 'Impression selon le fichier STL joint.' : 'Voir pièce jointe.'),
      universe,
      desiredDeadlineOrBudget: desiredDeadline.trim() || undefined,
      customerName,
      customerOrg: customerOrg.trim() || undefined,
      customerPhone,
      quantity: Math.max(1, quantity),
      colorId,
      fileName: tab === 'stl' ? stlFileName : tab === 'photo' ? photoName : undefined,
      filePreviewDataUrl: tab === 'photo' ? photoPreview : undefined,
      stlDimensionsMm: stlAnalysis?.dimensionsLabel,
      stlVolumeCm3: stlAnalysis?.volumeCm3,
      stlId,
      estimatedGrams: stlAnalysis ? stlAnalysis.estimatedGrams * quantity : undefined,
      estimatedHours: stlAnalysis ? Math.round(stlAnalysis.estimatedHours * quantity * 10) / 10 : undefined,
      calculatedPrice: stlAnalysis ? stlAnalysis.estimatedPrice * quantity : undefined,
    });

    setSubmittedCode(created.code);
  };

  if (submittedCode) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <div className="space-y-2">
          <p className="font-mono text-sm font-bold text-jeemko-red">{submittedCode}</p>
          <h1 className="font-display text-3xl font-bold">
            {lang === 'fr' ? 'Demande bien reçue !' : 'Request received!'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {lang === 'fr'
              ? 'L’atelier Jeemko Lab examine votre demande et vous enverra un devis précis très rapidement.'
              : 'The Jeemko Lab workshop is reviewing your request and will send a detailed quote shortly.'}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <button
            type="button"
            onClick={() => navigate('quote-detail', { code: submittedCode })}
            className="px-6 py-3 rounded-xl bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy font-bold text-sm"
          >
            {lang === 'fr' ? 'Suivre ma demande' : 'Track my request'}
          </button>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-sm"
          >
            {t.nav.home}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-jeemko-red">
          {t.nav.custom}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
          {lang === 'fr' ? 'Donnez vie à une pièce unique' : 'Bring a custom piece to life'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
          {lang === 'fr'
            ? 'Partez d’une idée, d’une photo ou d’un fichier STL. Nous analysons votre pièce et confirmons le prix avant impression.'
            : 'Start from an idea, a photo, or an STL file. We inspect the geometry and confirm pricing before printing.'}
        </p>
      </div>

      {/* 3 Entry Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {(
          [
            { id: 'idea', label: lang === 'fr' ? 'J’ai une idée / B2B' : 'I have an idea / B2B', icon: Lightbulb },
            { id: 'photo', label: lang === 'fr' ? 'J’ai une photo / croquis' : 'I have a photo / sketch', icon: Camera },
            { id: 'stl', label: lang === 'fr' ? 'J’ai un fichier .STL' : 'I have an .STL file', icon: Upload },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setError('');
              }}
              className={`flex items-center gap-3 p-4 rounded-2xl border text-left font-bold text-sm transition-colors ${
                active
                  ? 'bg-jeemko-navy text-white border-jeemko-navy dark:bg-jeemko-yellow dark:text-jeemko-navy dark:border-jeemko-yellow'
                  : 'bg-white dark:bg-[#0D1520] border-slate-200 dark:border-slate-700 hover:border-slate-400'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Specific Upload / Idea Details */}
        <div className="lg:col-span-7 bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          {tab === 'stl' && (
            <div className="space-y-4">
              <input
                ref={stlInputRef}
                type="file"
                accept=".stl"
                className="hidden"
                onChange={(e) => handleStlFile(e.target.files?.[0] || null)}
              />
              <button
                type="button"
                onClick={() => stlInputRef.current?.click()}
                className="w-full p-8 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-jeemko-yellow transition-colors text-center space-y-2"
              >
                <Upload className="w-8 h-8 mx-auto text-jeemko-red" />
                <p className="font-display font-bold text-base">
                  {stlFileName || (lang === 'fr' ? 'Choisir un fichier .STL' : 'Choose an .STL file')}
                </p>
                <p className="text-xs text-slate-500">
                  Max {settings.limits.maxStlMb} Mo · Plateau {settings.limits.buildPlate}
                </p>
              </button>

              {stlAnalysis && (
                <div className="space-y-4">
                  <Viewer3D
                    modelKind="stl-custom"
                    colorHex={selectedColor.hex}
                    stlBuffer={stlBuffer}
                    darkBg={darkMode}
                    heightClass="h-[260px]"
                  />

                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <p className="text-slate-500">Dimensions</p>
                      <p className="font-bold tabular-nums mt-0.5">{stlAnalysis.dimensionsLabel}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">{lang === 'fr' ? 'Volume' : 'Volume'}</p>
                      <p className="font-bold tabular-nums mt-0.5">{stlAnalysis.volumeCm3} cm³</p>
                    </div>
                    <div>
                      <p className="text-slate-500">{lang === 'fr' ? 'Poids est.' : 'Est. weight'}</p>
                      <p className="font-bold tabular-nums mt-0.5">{stlAnalysis.estimatedGrams} g</p>
                    </div>
                    <div>
                      <p className="text-slate-500">{lang === 'fr' ? 'Prix indicatif' : 'Est. price'}</p>
                      <p className="font-bold text-jeemko-red tabular-nums mt-0.5">
                        {formatFcfa(stlAnalysis.estimatedPrice * quantity)}
                      </p>
                    </div>
                  </div>

                  {!stlAnalysis.fitsBuildPlate && (
                    <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        {lang === 'fr'
                          ? `Cette pièce dépasse notre plateau standard (${settings.limits.buildPlate}). L’atelier vous proposera une mise à l’échelle ou un découpage.`
                          : `This part exceeds our standard build plate (${settings.limits.buildPlate}). We can scale or split it for you.`}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {tab === 'photo' && (
            <div className="space-y-4">
              <input
                ref={photoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => handlePhotoFile(e.target.files?.[0] || null)}
              />
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="w-full p-6 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-jeemko-yellow transition-colors text-center space-y-2"
              >
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt="Aperçu de la photo"
                    className="max-h-52 mx-auto rounded-xl object-contain"
                  />
                ) : (
                  <>
                    <Camera className="w-8 h-8 mx-auto text-jeemko-red" />
                    <p className="font-display font-bold text-base">
                      {lang === 'fr' ? 'Ajouter une photo ou un croquis' : 'Upload a photo or sketch'}
                    </p>
                    <p className="text-xs text-slate-500">PNG, JPG, WEBP · Max {settings.limits.maxLogoMb} Mo</p>
                  </>
                )}
              </button>
              {photoName && <p className="text-xs text-slate-500 text-center">{photoName}</p>}
            </div>
          )}

          {tab === 'idea' && (
            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-900 cursor-pointer">
              <input
                type="checkbox"
                checked={b2bMode}
                onChange={(e) => setB2bMode(e.target.checked)}
                className="w-4 h-4 accent-jeemko-red"
              />
              <span className="text-sm font-semibold">
                {lang === 'fr'
                  ? 'Commande en lot (entreprise, école, crèche, événement)'
                  : 'Batch order (company, school, nursery, event)'}
              </span>
            </label>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">
                {lang === 'fr' ? 'Titre du projet' : 'Project title'}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={lang === 'fr' ? 'Ex. 30 porte-clés logo pour séminaire' : 'E.g. 30 branded keychains'}
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-jeemko-yellow"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">
                {lang === 'fr' ? 'Détails, dimensions, usage' : 'Details, dimensions, usage'}
              </label>
              <textarea
                rows={4}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={
                  lang === 'fr'
                    ? 'Précisez les mesures approximatives, le texte souhaité ou toute contrainte…'
                    : 'Share rough measurements, text, or special requirements…'
                }
                className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-jeemko-yellow"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">{t.common.quantity}</label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">{t.common.color}</label>
                <select
                  value={colorId}
                  onChange={(e) => setColorId(e.target.value)}
                  className="w-full h-10 px-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                >
                  {colors.filter((c) => c.available).map((c) => (
                    <option key={c.id} value={c.id}>
                      {lang === 'en' ? c.nameEn : c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-bold text-slate-500 mb-1.5">
                  {lang === 'fr' ? 'Univers' : 'Category'}
                </label>
                <select
                  value={universe}
                  onChange={(e) => setUniverse(e.target.value as UniverseId)}
                  className="w-full h-10 px-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                >
                  <option value="bureau">Bureau</option>
                  <option value="enfants">Enfants</option>
                  <option value="cadeaux">Cadeaux</option>
                  <option value="maison">Maison et déco</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Contact & Submit */}
        <div className="lg:col-span-5 bg-white dark:bg-[#0D1520] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h2 className="font-display font-bold text-xl">
            {lang === 'fr' ? 'Vos coordonnées' : 'Your details'}
          </h2>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1.5">
              {lang === 'fr' ? 'Nom complet *' : 'Full name *'}
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Ex. Fatou Sarr"
              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>

          {b2bMode && (
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">
                {lang === 'fr' ? 'Entreprise / École / Crèche' : 'Organization / School'}
              </label>
              <input
                type="text"
                value={customerOrg}
                onChange={(e) => setCustomerOrg(e.target.value)}
                placeholder="Ex. Crèche Les Baobabs"
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1.5">
              {lang === 'fr' ? 'Téléphone / WhatsApp (+221) *' : 'Phone / WhatsApp (+221) *'}
            </label>
            <input
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="77 000 00 00"
              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1.5">
              {lang === 'fr' ? 'Délai ou budget souhaité' : 'Target deadline or budget'}
            </label>
            <input
              type="text"
              value={desiredDeadline}
              onChange={(e) => setDesiredDeadline(e.target.value)}
              placeholder={lang === 'fr' ? 'Ex. 1 semaine' : 'E.g. 1 week'}
              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>

          {error && (
            <p className="text-xs font-semibold text-jeemko-red bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 p-3 rounded-xl">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            {lang === 'fr' ? 'Envoyer ma demande à l’atelier' : 'Send request to workshop'}
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-xs text-slate-500 text-center">
            {lang === 'fr'
              ? 'Aucun paiement requis à cette étape. L’atelier confirme le prix final sous 24 h.'
              : 'No payment required yet. The workshop confirms the final quote within 24h.'}
          </p>
        </div>
      </form>
    </div>
  );
};
