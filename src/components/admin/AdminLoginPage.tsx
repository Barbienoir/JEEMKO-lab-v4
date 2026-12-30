import React, { useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { BrandMark } from '../shared/BrandMark';
import { BrandMotif } from '../shared/BrandMotif';

interface AdminLoginPageProps {
  onBackPublic: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onBackPublic }) => {
  const { signInAdmin, settings, lang } = useStore();
  const [login, setLogin] = useState(settings.adminLogin);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signInAdmin(login, password)) {
      setError(
        lang === 'fr'
          ? 'Identifiant ou mot de passe incorrect.'
          : 'Invalid login or password.',
      );
    }
  };

  const quickDemo = () => {
    signInAdmin(settings.adminLogin, settings.adminPassword);
  };

  return (
    <div className="relative overflow-hidden min-h-screen bg-jeemko-navy text-white flex flex-col items-center justify-center p-4">
      <div className="absolute inset-0 pointer-events-none">
        <BrandMotif pattern="outline" tone="dark" opacity={0.9} />
      </div>
      <div className="relative w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <BrandMark variant="app-icon" compact size="lg" />
          <BrandMark variant="inverted" subtitle={lang === 'fr' ? 'Fabriquer autrement' : 'Craft differently'} size="lg" />
          <p className="text-sm text-slate-400">
            {lang === 'fr'
              ? 'Pilotage des commandes, devis, filaments et livraisons.'
              : 'Manage orders, quotes, filaments, and deliveries.'}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-[#111B2B] border border-slate-800 rounded-2xl p-6 sm:p-7 space-y-4 shadow-xl"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-jeemko-yellow">
            <Lock className="w-4 h-4" />
            {lang === 'fr' ? 'Accès atelier sécurisé (démo)' : 'Workshop login (demo)'}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">
              {lang === 'fr' ? 'Identifiant' : 'Username'}
            </label>
            <input
              type="text"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-jeemko-navy border border-slate-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-jeemko-yellow"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">
              {lang === 'fr' ? 'Mot de passe' : 'Password'}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-11 px-3.5 rounded-xl bg-jeemko-navy border border-slate-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-jeemko-yellow"
            />
          </div>

          {error && <p className="text-xs font-semibold text-red-400">{error}</p>}

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-jeemko-yellow hover:bg-jeemko-yellow-hover text-jeemko-navy font-bold text-sm transition-colors"
          >
            {lang === 'fr' ? 'Ouvrir l’atelier' : 'Sign in'}
          </button>

          <button
            type="button"
            onClick={quickDemo}
            className="w-full h-10 rounded-xl bg-white/5 hover:bg-white/10 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors"
          >
            {lang === 'fr'
              ? `Accès démo rapide (${settings.adminLogin} / ${settings.adminPassword})`
              : `Quick demo access (${settings.adminLogin} / ${settings.adminPassword})`}
          </button>
        </form>

        <button
          type="button"
          onClick={onBackPublic}
          className="mx-auto flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-jeemko-yellow transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {lang === 'fr' ? 'Retour au site public' : 'Back to storefront'}
        </button>
      </div>
    </div>
  );
};
