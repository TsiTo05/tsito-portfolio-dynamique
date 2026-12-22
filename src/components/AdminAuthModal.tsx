import { FormEvent, useState, useEffect } from 'react';
import { X, Lock, Loader2, AlertCircle, Database } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface AdminAuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (email: string) => void;
  onOpenSetupGuide: () => void;
}

export function AdminAuthModal({
  open,
  onClose,
  onSuccess,
  onOpenSetupGuide,
}: AdminAuthModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !isSupabaseConfigured) {
      setError(
        'Supabase n’est pas encore configuré. Ajoutez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY.'
      );
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Veuillez saisir votre adresse email et votre mot de passe.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword(
        {
          email: trimmedEmail,
          password,
        }
      );

      if (authError) {
        setError(
          authError.message === 'Invalid login credentials'
            ? 'Identifiants invalides. Vérifiez votre email et mot de passe Supabase.'
            : authError.message
        );
        return;
      }

      setPassword('');
      onSuccess(data.user?.email ?? trimmedEmail);
      onClose();
    } catch {
      setError('Erreur réseau lors de la connexion à Supabase.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-auth-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[430px] rounded-2xl bg-[#141414] border border-white/[0.14] p-6 sm:p-8 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#f04444]/12 text-[#f04444] flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="admin-auth-title"
                className="font-display text-[20px] font-bold text-[#f5f5f5]"
              >
                Administration
              </h2>
              <p className="text-[13px] text-[#a9a9a9]">
                Connexion sécurisée Supabase Auth
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre de connexion"
            className="w-8 h-8 rounded-full border border-white/15 hover:border-[#f04444] text-[#a9a9a9] hover:text-[#f04444] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {!isSupabaseConfigured ? (
          <div className="mt-6 space-y-4">
            <div className="p-4 rounded-xl bg-[#0e0e0e] border border-white/[0.1] text-[13px] leading-relaxed text-[#a9a9a9]">
              <div className="flex items-center gap-2 text-[#f5f5f5] font-semibold mb-1.5">
                <Database className="w-4 h-4 text-[#f04444]" aria-hidden="true" />
                Connexion Supabase requise
              </div>
              Renseignez vos variables d’environnement{' '}
              <code className="text-[#f5f5f5] font-mono text-[12px]">
                VITE_SUPABASE_URL
              </code>{' '}
              et{' '}
              <code className="text-[#f5f5f5] font-mono text-[12px]">
                VITE_SUPABASE_ANON_KEY
              </code>
              , puis exécutez le script{' '}
              <code className="text-[#f5f5f5] font-mono text-[12px]">
                supabase_setup.sql
              </code>{' '}
              pour activer l’authentification Email / Mot de passe et l’édition
              en ligne.
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSetupGuide();
              }}
              className="w-full py-2.5 px-4 rounded-full bg-[#f04444] hover:bg-[#b92727] text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              Ouvrir le guide SQL Supabase
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-[13px] font-medium text-[#d4d4d4] mb-1.5"
              >
                Email administrateur
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@exemple.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0b0b0b] border border-white/[0.14] focus:border-[#f04444] focus:outline-none text-[14px] text-[#f5f5f5] placeholder:text-[#666]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-[13px] font-medium text-[#d4d4d4] mb-1.5"
              >
                Mot de passe
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0b0b0b] border border-white/[0.14] focus:border-[#f04444] focus:outline-none text-[14px] text-[#f5f5f5] placeholder:text-[#666]"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3 rounded-lg bg-[#f04444]/10 border border-[#f04444]/35 text-[13px] text-[#ffb4b4]"
              >
                <AlertCircle
                  className="w-4 h-4 shrink-0 mt-0.5 text-[#f04444]"
                  aria-hidden="true"
                />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-[#f04444] hover:bg-[#b92727] disabled:opacity-60 text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  Connexion en cours...
                </>
              ) : (
                'Se connecter'
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
