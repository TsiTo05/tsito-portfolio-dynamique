import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2, RotateCcw, Trash2, X } from 'lucide-react';
import {
  MAX_UPLOAD_SIZE_LABEL,
  STORAGE_BUCKET,
  validatePortfolioImageFile,
} from '../lib/supabase';
import { SafeImage } from './SafeImage';

interface SiteImageSettingsProps {
  avatarUrl: string | null;
  aboutUrl: string | null;
  setupError: string | null;
  onSave: (image: 'avatar' | 'about', file: File | null) => Promise<void>;
}

interface SiteImageControlProps {
  title: string;
  description: string;
  imageUrl: string | null;
  imageKind: 'avatar' | 'about';
  onSave: SiteImageSettingsProps['onSave'];
}

function SiteImageControl({
  title,
  description,
  imageUrl,
  imageKind,
  onSave,
}: SiteImageControlProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      validatePortfolioImageFile(file);
      setError(null);
      setSelectedFile(file);
    } catch (validationError) {
      setSelectedFile(null);
      setError(
        validationError instanceof Error
          ? validationError.message
          : 'Ce fichier image ne peut pas être utilisé.'
      );
    }
  };

  const handleSave = async (file: File | null) => {
    setIsSaving(true);
    setError(null);
    try {
      await onSave(imageKind, file);
      setSelectedFile(null);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Impossible d’enregistrer cette image.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <article className="grid min-w-0 grid-cols-1 gap-4 rounded-xl border border-white/[0.1] bg-[#101010] p-4 sm:grid-cols-[112px_minmax(0,1fr)] sm:items-center">
      <div
        className={`h-28 w-full overflow-hidden rounded-lg border border-white/[0.1] bg-[#141414] sm:w-28 ${
          imageKind === 'avatar' ? 'rounded-full' : ''
        }`}
      >
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={`Aperçu de la nouvelle image : ${title}`}
            className={`h-full w-full ${
              imageKind === 'avatar'
                ? 'rounded-full object-cover object-top'
                : 'object-cover'
            }`}
          />
        ) : (
          <SafeImage
            src={imageUrl}
            alt={`Aperçu actuel : ${title}`}
            fallbackTitle={title}
            className={`h-full w-full ${
              imageKind === 'avatar'
                ? 'rounded-full object-cover object-top'
                : 'object-cover'
            }`}
          />
        )}
      </div>

      <div className="min-w-0">
        <h3 className="font-display text-[15px] font-semibold text-[#f5f5f5]">
          {title}
        </h3>
        <p className="mt-1 text-[13px] leading-relaxed text-[#a9a9a9]">
          {description} JPG, PNG, WebP, GIF ou AVIF · maximum{' '}
          {MAX_UPLOAD_SIZE_LABEL} Mo par fichier ({STORAGE_BUCKET}).
        </p>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          aria-label={`Choisir une image pour ${title}`}
        />

        <div className="mt-3 flex min-w-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={isSaving}
            className="inline-flex max-w-full items-center justify-center gap-2 rounded-full border border-white/15 px-3.5 py-2 text-[12px] font-semibold text-[#f5f5f5] transition-colors hover:border-[#f04444] hover:text-[#f04444] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {selectedFile ? 'Choisir une autre image' : 'Choisir une image'}
            </span>
          </button>

          {selectedFile && (
            <>
              <button
                type="button"
                onClick={() => void handleSave(selectedFile)}
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#f04444] px-3.5 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#b92727] disabled:cursor-wait disabled:opacity-60"
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                )}
                Envoyer
              </button>
              <button
                type="button"
                onClick={() => setSelectedFile(null)}
                disabled={isSaving}
                aria-label={`Annuler le remplacement de ${title}`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#a9a9a9] transition-colors hover:border-white/35 hover:text-white disabled:opacity-60"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          )}

          {!selectedFile && imageUrl && (
            <button
              type="button"
              onClick={() => void handleSave(null)}
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-3.5 py-2 text-[12px] font-semibold text-[#d4d4d4] transition-colors hover:border-[#f04444] hover:text-[#f04444] disabled:cursor-wait disabled:opacity-60"
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              )}
              Réinitialiser
            </button>
          )}
        </div>

        {selectedFile && (
          <p className="mt-2 flex items-center gap-1.5 text-[12px] text-[#a9a9a9]">
            <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
            Aperçu prêt : <span className="truncate">{selectedFile.name}</span>
          </p>
        )}
        {error && (
          <p role="alert" className="mt-2 break-words text-[12px] text-[#ff7777]">
            {error}
          </p>
        )}
      </div>
    </article>
  );
}

export function SiteImageSettings({
  avatarUrl,
  aboutUrl,
  setupError,
  onSave,
}: SiteImageSettingsProps) {
  return (
    <section
      aria-labelledby="site-image-settings-title"
      className="mt-4 min-w-0 rounded-xl border border-white/[0.1] bg-[#141414] p-4 sm:p-5"
    >
      <div className="mb-4">
        <h2
          id="site-image-settings-title"
          className="font-display text-[16px] font-semibold text-[#f5f5f5]"
        >
          Photos du site
        </h2>
        <p className="mt-1 text-[13px] text-[#a9a9a9]">
          Gérez les images du portrait et de la section « À propos ».
        </p>
      </div>

      {setupError && (
        <p
          role="status"
          className="mb-4 break-words rounded-lg border border-[#f04444]/30 bg-[#f04444]/[0.08] p-3 text-[13px] leading-relaxed text-[#f3b0b0]"
        >
          Les photos ne peuvent pas être chargées. Vérifiez la table{' '}
          <code className="font-mono text-[#f5f5f5]">site_settings</code> et ses
          politiques RLS, puis relancez le site. Détail : {setupError}
        </p>
      )}

      <div className="grid min-w-0 gap-3">
        <SiteImageControl
          title="Portrait du Hero"
          description="Photo ronde affichée en haut de la page."
          imageUrl={avatarUrl}
          imageKind="avatar"
          onSave={onSave}
        />
        <SiteImageControl
          title="Photo « À propos »"
          description="Visuel de l’espace de travail dans la section À propos."
          imageUrl={aboutUrl}
          imageKind="about"
          onSave={onSave}
        />
      </div>
    </section>
  );
}
