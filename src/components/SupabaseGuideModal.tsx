import { useEffect, useState } from 'react';
import { X, Copy, Check, Database } from 'lucide-react';
import { SUPABASE_SETUP_SQL } from '../lib/setupSql';

interface SupabaseGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function SupabaseGuideModal({ open, onClose }: SupabaseGuideModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SETUP_SQL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="supabase-guide-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/84 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[700px] max-h-[88vh] flex flex-col rounded-2xl bg-[#141414] border border-white/[0.14] overflow-hidden shadow-2xl">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#f04444]/12 text-[#f04444] flex items-center justify-center shrink-0">
              <Database className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="supabase-guide-title"
                className="font-display text-[20px] font-bold text-[#f5f5f5]"
              >
                Connexion à Supabase
              </h2>
              <p className="text-[13px] text-[#a9a9a9]">
                Le script complet se trouve aussi dans{' '}
                <code className="text-[#f5f5f5] font-mono text-[12px]">
                  supabase_setup.sql
                </code>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le guide"
            className="w-8 h-8 rounded-full border border-white/15 hover:border-[#f04444] text-[#a9a9a9] hover:text-[#f04444] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <ol className="space-y-3 text-[14px] leading-relaxed text-[#a9a9a9] list-decimal list-inside">
            <li>
              Exécutez le script SQL ci-dessous dans{' '}
              <strong className="text-[#f5f5f5]">SQL Editor</strong> de votre
              projet Supabase               pour créer les tables{' '}
              <code className="text-[#f5f5f5] font-mono text-[12px]">
                projects
              </code>{' '}
              et{' '}
              <code className="text-[#f5f5f5] font-mono text-[12px]">
                site_settings
              </code>
              , le bucket public{' '}
              <code className="text-[#f5f5f5] font-mono text-[12px]">
                portfolio-images
              </code>{' '}
              (dossiers <code className="text-[#f5f5f5] font-mono text-[12px]">profile/</code> et{' '}
              <code className="text-[#f5f5f5] font-mono text-[12px]">about/</code>)
              et les règles RLS.
            </li>
            <li>
              Dans{' '}
              <strong className="text-[#f5f5f5]">Authentication &gt; Users</strong>
              , créez votre compte administrateur (Email + Mot de passe) puis
              désactivez l’inscription publique.
            </li>
            <li>
              Ajoutez{' '}
              <code className="text-[#f5f5f5] font-mono text-[12px]">
                VITE_SUPABASE_URL
              </code>{' '}
              et{' '}
              <code className="text-[#f5f5f5] font-mono text-[12px]">
                VITE_SUPABASE_ANON_KEY
              </code>{' '}
              dans vos variables d’environnement.
            </li>
          </ol>

          <div className="rounded-xl overflow-hidden border border-white/[0.1] bg-[#0a0a0a]">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.08] bg-[#111111]">
              <span className="font-mono text-[12px] text-[#a9a9a9]">
                supabase_setup.sql
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md border border-white/[0.14] hover:border-[#f04444] text-[12px] font-medium text-[#f5f5f5] hover:text-[#f04444] transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Copié
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    Copier SQL
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 text-[12px] leading-relaxed text-[#d4d4d4] font-mono overflow-x-auto max-h-[300px]">
              <code>{SUPABASE_SETUP_SQL}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
