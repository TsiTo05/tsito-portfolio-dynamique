import { useState, useEffect } from 'react';
import { Trash2, X, Loader2 } from 'lucide-react';
import { Project } from '../types/project';

interface ConfirmDeleteModalProps {
  project: Project | null;
  onClose: () => void;
  onConfirm: (project: Project, deleteStorageFiles: boolean) => Promise<void>;
}

export function ConfirmDeleteModal({
  project,
  onClose,
  onConfirm,
}: ConfirmDeleteModalProps) {
  const [deleteStorage, setDeleteStorage] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!project) return;
    setDeleteStorage(true);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !deleting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, deleting, onClose]);

  if (!project) return null;

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      await onConfirm(project, deleteStorage);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !deleting) onClose();
      }}
    >
      <div className="w-full max-w-[440px] rounded-2xl bg-[#141414] border border-white/[0.14] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#f04444]/14 text-[#f04444] flex items-center justify-center shrink-0">
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </div>
            <h2
              id="delete-confirm-title"
              className="font-display text-[19px] font-bold text-[#f5f5f5]"
            >
              Supprimer la réalisation ?
            </h2>
          </div>
          <button
            type="button"
            disabled={deleting}
            onClick={onClose}
            aria-label="Annuler la suppression"
            className="w-8 h-8 rounded-full border border-white/15 hover:border-[#f04444] text-[#a9a9a9] hover:text-[#f04444] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-[14px] leading-relaxed text-[#a9a9a9]">
          Vous êtes sur le point de supprimer définitivement{' '}
          <strong className="text-[#f5f5f5] font-semibold">
            « {project.title} »
          </strong>{' '}
          de votre base de données Supabase. Cette action est irréversible.
        </p>

        <label className="mt-5 flex items-start gap-2.5 text-[13px] text-[#d4d4d4] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={deleteStorage}
            onChange={(e) => setDeleteStorage(e.target.checked)}
            className="mt-0.5 accent-[#f04444] rounded"
          />
          <span>
            Nettoyer également les images hébergées dans le bucket{' '}
            <code className="text-[#f5f5f5] font-mono text-[12px]">
              portfolio-images
            </code>
          </span>
        </label>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={deleting}
            onClick={onClose}
            className="px-4 py-2 rounded-full border border-white/15 text-[13px] font-medium text-[#d4d4d4] hover:border-white/40 hover:text-white transition-colors cursor-pointer"
          >
            Annuler
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleConfirm}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#f04444] hover:bg-[#b92727] disabled:opacity-60 text-white text-[13px] font-semibold transition-colors cursor-pointer"
          >
            {deleting && (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            )}
            Confirmer la suppression
          </button>
        </div>
      </div>
    </div>
  );
}
