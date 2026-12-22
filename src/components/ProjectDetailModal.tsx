import { useEffect, useState } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Project } from '../types/project';
import { SafeImage } from './SafeImage';

interface ProjectDetailModalProps {
  project: Project | null;
  isAdmin: boolean;
  onClose: () => void;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
}

export function ProjectDetailModal({
  project,
  isAdmin,
  onClose,
  onEdit,
  onDelete,
}: ProjectDetailModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const images = project
    ? [
        project.main_image_url,
        ...(project.gallery_urls ?? []).filter(
          (url) => url && url !== project.main_image_url
        ),
      ]
    : [];

  useEffect(() => {
    setActiveIndex(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (images.length > 1) {
        if (e.key === 'ArrowRight') {
          setActiveIndex((prev) => (prev + 1) % images.length);
        }
        if (e.key === 'ArrowLeft') {
          setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, images.length, onClose]);

  if (!project) return null;

  const currentImage = images[activeIndex] ?? project.main_image_url;
  const paragraphs = (project.full_description || project.short_description || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-detail-title"
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/88 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[1040px] my-auto rounded-2xl bg-[#111111] border border-white/[0.14] overflow-hidden shadow-2xl">
        {/* Top Modal Bar */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-white/[0.08]">
          <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#a9a9a9] min-w-0">
            <span className="text-[#f04444] font-semibold">
              {project.category}
            </span>
            {project.year && (
              <>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span className="tabular-nums">{project.year}</span>
              </>
            )}
            {project.client && (
              <>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span className="truncate">{project.client}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => onEdit(project)}
                  aria-label="Modifier cette réalisation"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.14] hover:border-[#f04444] text-[12px] font-semibold text-[#f5f5f5] hover:text-[#f04444] transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Modifier</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(project)}
                  aria-label="Supprimer cette réalisation"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.14] hover:border-[#f04444] text-[12px] font-semibold text-[#a9a9a9] hover:text-[#f04444] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Supprimer</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer la fenêtre"
              className="w-9 h-9 rounded-full border border-white/[0.14] hover:border-[#f04444] text-[#f5f5f5] hover:text-[#f04444] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Media Viewer */}
        <div className="relative bg-[#090909]">
          <div className="aspect-[16/10] sm:aspect-[16/9] max-h-[62vh] w-full flex items-center justify-center overflow-hidden">
            <SafeImage
              src={currentImage}
              alt={`${project.title} — visuel ${activeIndex + 1}`}
              loading="eager"
              fallbackTitle={project.title}
              className="w-full h-full object-contain"
            />
          </div>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex(
                    (prev) => (prev - 1 + images.length) % images.length
                  )
                }
                aria-label="Image précédente"
                className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/75 border border-white/15 hover:border-[#f04444] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev + 1) % images.length)
                }
                aria-label="Image suivante"
                className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/75 border border-white/15 hover:border-[#f04444] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
              <div className="absolute bottom-3 right-4 px-2.5 py-1 rounded bg-black/75 text-[12px] text-white/90 tabular-nums">
                {activeIndex + 1} / {images.length}
              </div>
            </>
          )}
        </div>

        {/* Gallery Thumbnails */}
        {images.length > 1 && (
          <div className="flex items-center gap-2.5 px-5 sm:px-7 py-3 bg-[#0e0e0e] border-b border-white/[0.08] overflow-x-auto">
            {images.map((imgUrl, idx) => (
              <button
                key={`${imgUrl}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Afficher le visuel ${idx + 1}`}
                className={`w-16 h-12 rounded-md overflow-hidden border transition-all shrink-0 cursor-pointer ${
                  idx === activeIndex
                    ? 'border-[#f04444] opacity-100'
                    : 'border-white/10 opacity-55 hover:opacity-90'
                }`}
              >
                <SafeImage
                  src={imgUrl}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* Case Study Details */}
        <div className="p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-[1.4fr_0.6fr] gap-8 lg:gap-12">
          <div>
            <h2
              id="project-detail-title"
              className="font-display font-bold text-[#f5f5f5] tracking-[-0.03em] leading-[1.1]"
              style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}
            >
              {project.title}
            </h2>

            {project.short_description && (
              <p className="mt-3 text-[16px] leading-[1.6] text-[#d8d8d8]">
                {project.short_description}
              </p>
            )}

            {paragraphs.length > 0 && (
              <div className="mt-6 space-y-4 text-[14.5px] leading-[1.75] text-[#a9a9a9]">
                {paragraphs.map((paragraph, i) => {
                  const colonIdx = paragraph.indexOf(' : ');
                  if (colonIdx > 0 && colonIdx < 32) {
                    const label = paragraph.slice(0, colonIdx);
                    const rest = paragraph.slice(colonIdx + 3);
                    return (
                      <p key={i}>
                        <strong className="text-[#f5f5f5] font-semibold">
                          {label} :
                        </strong>{' '}
                        {rest}
                      </p>
                    );
                  }
                  return <p key={i}>{paragraph}</p>;
                })}
              </div>
            )}
          </div>

          <dl className="space-y-5 lg:border-l lg:border-white/[0.08] lg:pl-8 text-[14px]">
            <div>
              <dt className="text-[12px] text-[#787878] mb-1">Catégorie</dt>
              <dd className="font-medium text-[#f5f5f5]">{project.category}</dd>
            </div>
            {project.client && (
              <div>
                <dt className="text-[12px] text-[#787878] mb-1">Client</dt>
                <dd className="font-medium text-[#f5f5f5]">{project.client}</dd>
              </div>
            )}
            {project.year && (
              <div>
                <dt className="text-[12px] text-[#787878] mb-1">Année</dt>
                <dd className="font-medium text-[#f5f5f5] tabular-nums">
                  {project.year}
                </dd>
              </div>
            )}
            <div className="pt-3 border-t border-white/[0.08]">
              <a
                href={`mailto:tsitoerneste@gmail.com?subject=${encodeURIComponent(
                  `Projet similaire à « ${project.title} »`
                )}`}
                className="inline-flex items-center justify-center w-full px-5 py-2.5 rounded-full bg-[#f04444] hover:bg-[#b92727] text-white text-[13px] font-semibold transition-colors"
              >
                Discuter d’un projet similaire
              </a>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
