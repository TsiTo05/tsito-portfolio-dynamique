import { createClient, SupabaseClient } from '@supabase/supabase-js';

export const STORAGE_BUCKET = 'portfolio-images';
const configuredUploadLimit = Number(import.meta.env.VITE_MAX_UPLOAD_SIZE_MB);
export const MAX_UPLOAD_SIZE_MB =
  Number.isFinite(configuredUploadLimit) && configuredUploadLimit > 0
    ? configuredUploadLimit
    : 50;
export const MAX_UPLOAD_SIZE_LABEL = MAX_UPLOAD_SIZE_MB.toLocaleString(
  'fr-FR',
  { maximumFractionDigits: 2 }
);
const MAX_FILE_SIZE_BYTES = MAX_UPLOAD_SIZE_MB * 1024 * 1024;

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const rawAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const isSupabaseConfigured: boolean =
  Boolean(rawUrl && rawAnonKey) &&
  isValidHttpUrl(rawUrl) &&
  !rawUrl.includes('votre-projet.supabase.co') &&
  !rawAnonKey.includes('votre-cle-anon');

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

/**
 * Validates URLs rendered in <img src> or <a href> to prevent unsafe schemes
 * such as javascript:, data:, or vbscript:.
 */
export function isSafeImageUrl(url: string | null | undefined): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  return isValidHttpUrl(trimmed);
}

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

const EXTENSION_MAP: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

const IMAGE_FOLDERS = new Set(['projects', 'profile', 'about']);

export function validatePortfolioImageFile(file: File): void {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error(
      'Format non pris en charge. Utilisez JPG, PNG, WebP, GIF ou AVIF.'
    );
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error(
      `Image trop volumineuse (maximum ${MAX_UPLOAD_SIZE_LABEL} Mo par fichier pour le bucket ${STORAGE_BUCKET}).`
    );
  }
}

function isStorageSizeLimitError(
  statusCode: string | undefined,
  message: string
): boolean {
  return (
    statusCode === '413' ||
    /\b413\b|payload too large|exceeded the maximum allowed size|maximum allowed size|file size exceeds/i.test(
      message
    )
  );
}

/**
 * Uploads an image file to the public Supabase Storage bucket `portfolio-images`
 * and returns its public HTTPS URL (never base64).
 */
export async function uploadPortfolioImage(
  file: File,
  folder = 'projects'
): Promise<string> {
  if (!supabase) {
    throw new Error(
      'Supabase n’est pas configuré. Renseignez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY.'
    );
  }

  if (!IMAGE_FOLDERS.has(folder)) {
    throw new Error('Dossier de stockage non autorisé.');
  }
  validatePortfolioImageFile(file);

  const ext = EXTENSION_MAP[file.type] ?? 'jpg';
  const uniqueId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const filePath = `${folder}/${uniqueId}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    if (
      isStorageSizeLimitError(uploadError.statusCode, uploadError.message)
    ) {
      throw new Error(
        `Le fichier dépasse la taille maximale autorisée par le bucket ${STORAGE_BUCKET} (maximum configuré côté site : ${MAX_UPLOAD_SIZE_LABEL} Mo par fichier). Vérifiez également la limite définie pour ce bucket dans Supabase.`
      );
    }
    throw new Error(`Échec de l’upload : ${uploadError.message}`);
  }

  const { data } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(filePath);

  if (!data?.publicUrl || !isSafeImageUrl(data.publicUrl)) {
    throw new Error('Impossible de récupérer l’URL publique du visuel.');
  }

  return data.publicUrl;
}

/**
 * Extracts the object path inside `portfolio-images` from a Supabase public URL.
 * Returns null for external URLs not hosted in this bucket.
 */
export function extractStoragePathFromUrl(publicUrl: string): string | null {
  if (!rawUrl || !publicUrl) return null;
  try {
    const parsed = new URL(publicUrl);
    const configured = new URL(rawUrl);
    if (parsed.origin !== configured.origin) return null;
    const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
    const idx = parsed.pathname.indexOf(marker);
    if (idx === -1) return null;
    const relativePath = decodeURIComponent(
      parsed.pathname.slice(idx + marker.length)
    );
    if (!relativePath || relativePath.includes('..')) return null;
    return relativePath;
  } catch {
    return null;
  }
}

/**
 * Removes one or more files from `portfolio-images` if they belong to this bucket.
 */
export async function removePortfolioImagesFromStorage(
  urls: string[]
): Promise<void> {
  if (!supabase || urls.length === 0) return;
  const paths = urls
    .map(extractStoragePathFromUrl)
    .filter((p): p is string => Boolean(p));

  if (paths.length === 0) return;
  const { error } = await supabase.storage.from(STORAGE_BUCKET).remove(paths);
  if (error) {
    throw new Error(
      `La réalisation est supprimée, mais le nettoyage du Storage a échoué : ${error.message}`
    );
  }
}
