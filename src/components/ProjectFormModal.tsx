import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  X,
  Upload,
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  Link as LinkIcon,
} from 'lucide-react';
import {
  PROJECT_CATEGORIES,
  Project,
  ProjectCategory,
  ProjectInput,
} from '../types/project';
import {
  isSafeImageUrl,
  MAX_UPLOAD_SIZE_LABEL,
  STORAGE_BUCKET,
  uploadPortfolioImage,
} from '../lib/supabase';
import { SafeImage } from './SafeImage';

interface ProjectFormModalProps {
  open: boolean;
  editingProject: Project | null;
  onClose: () => void;
  onSave: (payload: ProjectInput, existingId?: string) => Promise<void>;
}

export function ProjectFormModal({
  open,
  editingProject,
  onClose,
  onSave,
}: ProjectFormModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('Identité visuelle');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [client, setClient] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [mainImageUrl, setMainImageUrl] = useState('');
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [galleryUrlInput, setGalleryUrlInput] = useState('');

  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mainFileRef = useRef<HTMLInputElement>(null);
  const galleryFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    if (editingProject) {
      setTitle(editingProject.title);
      setCategory(editingProject.category);
      setYear(editingProject.year ?? '');
      setClient(editingProject.client ?? '');
      setShortDescription(editingProject.short_description ?? '');
      setFullDescription(editingProject.full_description ?? '');
      setMainImageUrl(editingProject.main_image_url);
      setGalleryUrls(editingProject.gallery_urls ?? []);
    } else {
      setTitle('');
      setCategory('Identité visuelle');
      setYear(String(new Date().getFullYear()));
      setClient('');
      setShortDescription('');
      setFullDescription('');
      setMainImageUrl('');
      setGalleryUrls([]);
    }
    setGalleryUrlInput('');
    setError(null);
  }, [open, editingProject]);

  useEffect(() => {
    if (!open) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving && !uploadingMain && !uploadingGallery) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, saving, uploadingMain, uploadingGallery, onClose]);

  if (!open) return null;

  const handleMainImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMain(true);
    setError(null);
    try {
      const publicUrl = await uploadPortfolioImage(file);
      setMainImageUrl(publicUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erreur lors de l’upload de l’image principale.'
      );
    } finally {
      setUploadingMain(false);
      if (mainFileRef.current) mainFileRef.current.value = '';
    }
  };

  const handleGalleryUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploadingGallery(true);
    setError(null);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const publicUrl = await uploadPortfolioImage(file);
        uploadedUrls.push(publicUrl);
      }
      setGalleryUrls((prev) => [...prev, ...uploadedUrls]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erreur lors de l’upload de la galerie.'
      );
    } finally {
      setUploadingGallery(false);
      if (galleryFileRef.current) galleryFileRef.current.value = '';
    }
  };

  const handleAddGalleryUrl = () => {
    const trimmed = galleryUrlInput.trim();
    if (!trimmed) return;
    if (!isSafeImageUrl(trimmed)) {
      setError(
        'URL de galerie invalide. Utilisez une URL http:// ou https://.'
      );
      return;
    }
    setError(null);
    setGalleryUrls((prev) =>
      prev.includes(trimmed) ? prev : [...prev, trimmed]
    );
    setGalleryUrlInput('');
  };

  const handleRemoveGalleryUrl = (indexToRemove: number) => {
    setGalleryUrls((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedTitle = title.trim();
    const trimmedMainUrl = mainImageUrl.trim();

    if (!trimmedTitle) {
      setError('Le titre de la réalisation est obligatoire.');
      return;
    }
    if (!trimmedMainUrl || !isSafeImageUrl(trimmedMainUrl)) {
      setError(
        'Veuillez téléverser une image principale ou renseigner une URL http/https valide.'
      );
      return;
    }

    const sanitizedGallery = galleryUrls
      .map((u) => u.trim())
      .filter((u) => u && isSafeImageUrl(u) && u !== trimmedMainUrl);

    setSaving(true);
    try {
      await onSave(
        {
          title: trimmedTitle,
          category,
          year: year.trim() || null,
          client: client.trim() || null,
          short_description: shortDescription.trim() || null,
          full_description: fullDescription.trim() || null,
          main_image_url: trimmedMainUrl,
          gallery_urls: sanitizedGallery,
        },
        editingProject?.id
      );
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Impossible d’enregistrer la réalisation.'
      );
    } finally {
      setSaving(false);
    }
  };

  const busy = saving || uploadingMain || uploadingGallery;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-form-title"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div className="w-full max-w-[760px] my-6 rounded-2xl bg-[#141414] border border-white/[0.14] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-white/[0.08]">
          <div>
            <h2
              id="project-form-title"
              className="font-display text-[22px] font-bold text-[#f5f5f5]"
            >
              {editingProject
                ? 'Modifier la réalisation'
                : 'Ajouter une réalisation'}
            </h2>
            <p className="text-[13px] text-[#a9a9a9] mt-0.5">
              Les visuels téléversés sont enregistrés dans le bucket Supabase{' '}
              <code className="text-[#f5f5f5] font-mono text-[12px]">
                portfolio-images
              </code>
              . Taille maximale : {MAX_UPLOAD_SIZE_LABEL} Mo par fichier.
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Fermer le formulaire"
            className="w-9 h-9 rounded-full border border-white/15 hover:border-[#f04444] text-[#a9a9a9] hover:text-[#f04444] flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Title & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="proj-title"
                className="block text-[13px] font-medium text-[#d4d4d4] mb-1.5"
              >
                Titre <span className="text-[#f04444]">*</span>
              </label>
              <input
                id="proj-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex. Identité visuelle — Maison Solis"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0b0b0b] border border-white/[0.14] focus:border-[#f04444] focus:outline-none text-[14px] text-[#f5f5f5] placeholder:text-[#666]"
              />
            </div>

            <div>
              <label
                htmlFor="proj-category"
                className="block text-[13px] font-medium text-[#d4d4d4] mb-1.5"
              >
                Catégorie <span className="text-[#f04444]">*</span>
              </label>
              <select
                id="proj-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0b0b0b] border border-white/[0.14] focus:border-[#f04444] focus:outline-none text-[14px] text-[#f5f5f5]"
              >
                {PROJECT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="bg-[#141414]">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="proj-year"
                  className="block text-[13px] font-medium text-[#d4d4d4] mb-1.5"
                >
                  Année
                </label>
                <input
                  id="proj-year"
                  type="text"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="2026"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0b0b0b] border border-white/[0.14] focus:border-[#f04444] focus:outline-none text-[14px] text-[#f5f5f5] placeholder:text-[#666] tabular-nums"
                />
              </div>
              <div>
                <label
                  htmlFor="proj-client"
                  className="block text-[13px] font-medium text-[#d4d4d4] mb-1.5"
                >
                  Client
                </label>
                <input
                  id="proj-client"
                  type="text"
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                  placeholder="Nom du client"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0b0b0b] border border-white/[0.14] focus:border-[#f04444] focus:outline-none text-[14px] text-[#f5f5f5] placeholder:text-[#666]"
                />
              </div>
            </div>
          </div>

          {/* Main Image Upload + External URL */}
          <div className="space-y-3 pt-2 border-t border-white/[0.08]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="proj-main-url"
                className="text-[13px] font-medium text-[#d4d4d4]"
              >
                Image principale <span className="text-[#f04444]">*</span>
              </label>
              <div>
                <input
                  ref={mainFileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  onChange={handleMainImageUpload}
                  className="sr-only"
                  id="main-image-file-input"
                />
                <label
                  htmlFor="main-image-file-input"
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#f04444]/70 text-[12px] font-semibold text-[#f04444] hover:bg-[#f04444] hover:text-white transition-colors cursor-pointer ${
                    uploadingMain ? 'opacity-60 pointer-events-none' : ''
                  }`}
                >
                  {uploadingMain ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {uploadingMain ? 'Upload en cours...' : 'Téléverser une image'}
                </label>
              </div>
            </div>
            <p className="text-[12px] leading-relaxed text-[#888]">
              Fichiers image JPG, PNG, WebP, GIF ou AVIF · maximum{' '}
              {MAX_UPLOAD_SIZE_LABEL} Mo par fichier ({STORAGE_BUCKET}).
            </p>

            <div className="relative">
              <LinkIcon
                className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="proj-main-url"
                type="url"
                value={mainImageUrl}
                onChange={(e) => setMainImageUrl(e.target.value)}
                placeholder="Ou collez directement une URL d’image externe (https://...)"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-[#0b0b0b] border border-white/[0.14] focus:border-[#f04444] focus:outline-none text-[13px] text-[#f5f5f5] placeholder:text-[#666]"
              />
            </div>

            {mainImageUrl && isSafeImageUrl(mainImageUrl) && (
              <div className="aspect-[16/9] max-h-[220px] w-full rounded-xl overflow-hidden bg-[#0b0b0b] border border-white/[0.1]">
                <SafeImage
                  src={mainImageUrl}
                  alt="Aperçu de l’image principale"
                  className="w-full h-full object-contain"
                />
              </div>
            )}
          </div>

          {/* Secondary Gallery Images */}
          <div className="space-y-3 pt-2 border-t border-white/[0.08]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-[#d4d4d4]">
                Galerie d’images secondaires
              </span>
              <div>
                <input
                  ref={galleryFileRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  onChange={handleGalleryUpload}
                  className="sr-only"
                  id="gallery-files-input"
                />
                <label
                  htmlFor="gallery-files-input"
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/20 text-[12px] font-semibold text-[#d4d4d4] hover:border-[#f04444] hover:text-[#f04444] transition-colors cursor-pointer ${
                    uploadingGallery ? 'opacity-60 pointer-events-none' : ''
                  }`}
                >
                  {uploadingGallery ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {uploadingGallery
                    ? 'Upload...'
                    : 'Ajouter des images'}
                </label>
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={galleryUrlInput}
                onChange={(e) => setGalleryUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddGalleryUrl();
                  }
                }}
                placeholder="Ajouter une URL d’image secondaire (https://...)"
                className="flex-1 px-3.5 py-2 rounded-lg bg-[#0b0b0b] border border-white/[0.14] focus:border-[#f04444] focus:outline-none text-[13px] text-[#f5f5f5] placeholder:text-[#666]"
              />
              <button
                type="button"
                onClick={handleAddGalleryUrl}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-white/[0.16] hover:border-[#f04444] text-[13px] font-medium text-[#f5f5f5] hover:text-[#f04444] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Ajouter
              </button>
            </div>

            {galleryUrls.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                {galleryUrls.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="relative group aspect-[4/3] rounded-lg overflow-hidden bg-[#0b0b0b] border border-white/[0.1]"
                  >
                    <SafeImage
                      src={url}
                      alt={`Image galerie ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveGalleryUrl(idx)}
                      aria-label={`Retirer l’image ${idx + 1} de la galerie`}
                      className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/80 text-white hover:bg-[#f04444] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Descriptions */}
          <div className="space-y-4 pt-2 border-t border-white/[0.08]">
            <div>
              <label
                htmlFor="proj-short-desc"
                className="block text-[13px] font-medium text-[#d4d4d4] mb-1.5"
              >
                Description courte (carte du portfolio)
              </label>
              <textarea
                id="proj-short-desc"
                rows={2}
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Résumé concis en une ou deux phrases..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0b0b0b] border border-white/[0.14] focus:border-[#f04444] focus:outline-none text-[14px] text-[#f5f5f5] placeholder:text-[#666] resize-y"
              />
            </div>

            <div>
              <label
                htmlFor="proj-full-desc"
                className="block text-[13px] font-medium text-[#d4d4d4] mb-1.5"
              >
                Description complète / Étude de cas
              </label>
              <textarea
                id="proj-full-desc"
                rows={6}
                value={fullDescription}
                onChange={(e) => setFullDescription(e.target.value)}
                placeholder={`Brief : ...\n\nConcept créatif : ...\n\nTypographies & Couleurs : ...\n\nLivrables : ...`}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0b0b0b] border border-white/[0.14] focus:border-[#f04444] focus:outline-none text-[14px] leading-relaxed text-[#f5f5f5] placeholder:text-[#666] resize-y"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#f04444]/10 border border-[#f04444]/35 text-[13px] text-[#ffb4b4]"
            >
              <AlertCircle
                className="w-4 h-4 shrink-0 mt-0.5 text-[#f04444]"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.08]">
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="px-5 py-2.5 rounded-full border border-white/[0.16] text-[14px] font-medium text-[#d4d4d4] hover:border-white/40 hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#f04444] hover:bg-[#b92727] disabled:opacity-60 text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              {saving && (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              )}
              {editingProject
                ? 'Enregistrer les modifications'
                : 'Publier la réalisation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
