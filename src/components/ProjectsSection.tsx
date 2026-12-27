import {
  Plus,
  Pencil,
  Trash2,
  LogOut,
  AlertCircle,
  RefreshCw,
  ArrowUpRight,
  Database,
} from 'lucide-react';
import {
  FILTER_CATEGORIES,
  FilterCategory,
  Project,
} from '../types/project';
import { SafeImage } from './SafeImage';
import { SiteImageSettings } from './SiteImageSettings';

interface ProjectsSectionProps {
  projects: Project[];
  loading: boolean;
  error: string | null;
  activeFilter: FilterCategory;
  onFilterChange: (filter: FilterCategory) => void;
  onSelectProject: (project: Project) => void;
  onRetry: () => void;
  isAdmin: boolean;
  adminEmail: string | null;
  isSupabaseConfigured: boolean;
  avatarUrl: string | null;
  aboutUrl: string | null;
  siteSettingsError: string | null;
  onSaveSiteImage: (
    image: 'avatar' | 'about',
    file: File | null
  ) => Promise<void>;
  onOpenAddModal: () => void;
  onOpenEditModal: (project: Project) => void;
  onOpenDeleteModal: (project: Project) => void;
  onSignOut: () => void;
  onOpenSetupGuide: () => void;
}

export function ProjectsSection({
  projects,
  loading,
  error,
  activeFilter,
  onFilterChange,
  onSelectProject,
  onRetry,
  isAdmin,
  adminEmail,
  isSupabaseConfigured,
  avatarUrl,
  aboutUrl,
  siteSettingsError,
  onSaveSiteImage,
  onOpenAddModal,
  onOpenEditModal,
  onOpenDeleteModal,
  onSignOut,
  onOpenSetupGuide,
}: ProjectsSectionProps) {
  const filteredProjects =
    activeFilter === 'Tout'
      ? projects
      : projects.filter((p) => p.category === activeFilter);

  return (
    <section
      id="realisations"
      className="border-t border-white/[0.08] py-20 sm:py-28"
    >
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8">
        {/* Section Heading */}
        <div className="max-w-[680px] mx-auto text-center">
          <p className="text-[13px] font-medium tracking-[0.16em] text-[#f04444] mb-4">
            Sélection créative
          </p>
          <h2
            className="font-display font-bold text-[#f5f5f5] tracking-[-0.04em] leading-[1.06]"
            style={{
              fontSize: 'clamp(2.2rem, 4.2vw, 3.6rem)',
              textWrap: 'balance',
            }}
          >
            Mes <span className="text-[#f04444]">réalisations</span>
          </h2>
          <p className="mt-4 text-[16px] leading-[1.68] text-[#a9a9a9]">
            Une sélection de travaux en identité visuelle, affiches, édition,
            packaging et direction artistique.
          </p>
        </div>

        {/* Fallback notice strictly when Supabase env vars are not configured */}
        {!isSupabaseConfigured && (
          <div className="mt-8 max-w-[780px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 rounded-xl bg-[#141414] border border-white/[0.12] text-[13px] text-[#a9a9a9]">
            <div className="flex items-start sm:items-center gap-3">
              <Database
                className="w-4 h-4 text-[#f04444] shrink-0 mt-0.5 sm:mt-0"
                aria-hidden="true"
              />
              <span>
                Mode aperçu actif — connectez{' '}
                <code className="text-[#f5f5f5] font-mono text-[12px]">
                  VITE_SUPABASE_URL
                </code>{' '}
                et{' '}
                <code className="text-[#f5f5f5] font-mono text-[12px]">
                  VITE_SUPABASE_ANON_KEY
                </code>{' '}
                pour synchroniser vos projets en direct.
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenSetupGuide}
              className="self-start sm:self-center text-[13px] font-semibold text-[#f04444] hover:text-white transition-colors whitespace-nowrap shrink-0 underline underline-offset-4 cursor-pointer"
            >
              Guide SQL
            </button>
          </div>
        )}

        {/* Admin Toolbar (visible only when signed in via Supabase Auth) */}
        {isAdmin && (
          <>
            <div className="mt-8 flex min-w-0 flex-col gap-4 rounded-xl border border-[#f04444]/40 bg-[#141414] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 break-words text-[13px] text-[#d4d4d4]">
                <span className="font-semibold text-[#f5f5f5]">Mode Admin</span>
                {adminEmail && (
                  <>
                    <span aria-hidden="true" className="mx-2 text-white/25">
                      ·
                    </span>
                    <span className="break-all text-[#a9a9a9]">{adminEmail}</span>
                  </>
                )}
                <span aria-hidden="true" className="mx-2 text-white/25">
                  ·
                </span>
                <span className="text-[#a9a9a9] tabular-nums">
                  {projects.length} réalisation{projects.length > 1 ? 's' : ''}
                </span>
              </div>

              <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onOpenAddModal}
                  className="inline-flex max-w-full items-center justify-center gap-2 rounded-full bg-[#f04444] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#b92727] cursor-pointer"
                >
                  <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Ajouter une réalisation
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-[13px] font-medium text-[#d4d4d4] transition-colors hover:border-[#f04444] hover:text-[#f04444] cursor-pointer"
                >
                  <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Se déconnecter
                </button>
              </div>
            </div>

            <SiteImageSettings
              avatarUrl={avatarUrl}
              aboutUrl={aboutUrl}
              setupError={siteSettingsError}
              onSave={onSaveSiteImage}
            />
          </>
        )}

        {/* Interactive Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filtrer les réalisations par catégorie"
          className="mt-10 flex flex-wrap items-center justify-center gap-2"
        >
          {FILTER_CATEGORIES.map((category) => {
            const isActive = activeFilter === category;
            const count =
              category === 'Tout'
                ? projects.length
                : projects.filter((p) => p.category === category).length;

            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onFilterChange(category)}
                className={`px-4 py-2 rounded-full text-[13px] font-medium border transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f04444] ${
                  isActive
                    ? 'bg-[#f04444] border-[#f04444] text-white'
                    : 'bg-transparent border-white/[0.12] text-[#a9a9a9] hover:border-[#f04444]/70 hover:text-[#f5f5f5]'
                }`}
              >
                {category}
                {!loading && !error && (
                  <span
                    className={`ml-1.5 text-[12px] tabular-nums ${
                      isActive ? 'text-white/80' : 'text-[#737373]'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Loading Skeletons */}
        {loading && (
          <div
            aria-label="Chargement des réalisations"
            className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
          >
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-xl overflow-hidden bg-[#141414] border border-white/[0.08] animate-pulse"
              >
                <div className="aspect-[4/3] bg-white/[0.05]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-28 bg-white/[0.06] rounded" />
                  <div className="h-5 w-3/4 bg-white/[0.08] rounded" />
                  <div className="h-3.5 w-full bg-white/[0.05] rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="mt-12 max-w-[540px] mx-auto p-8 rounded-xl bg-[#141414] border border-[#f04444]/35 text-center">
            <AlertCircle
              className="w-8 h-8 text-[#f04444] mx-auto mb-3"
              aria-hidden="true"
            />
            <h3 className="font-display text-[18px] font-semibold text-[#f5f5f5]">
              Impossible de charger les réalisations
            </h3>
            <p className="mt-2 text-[14px] text-[#a9a9a9] leading-relaxed">
              {error}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/15 hover:border-[#f04444] text-[#f5f5f5] hover:text-[#f04444] text-[13px] font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Réessayer
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredProjects.length === 0 && (
          <div className="mt-12 py-16 px-6 rounded-xl bg-[#141414] border border-white/[0.08] text-center">
            <p className="font-display text-[20px] font-semibold text-[#f5f5f5]">
              Aucune réalisation dans cette catégorie
            </p>
            <p className="mt-2 text-[14px] text-[#a9a9a9]">
              {activeFilter === 'Tout'
                ? 'Le portfolio ne contient pas encore de projet publié.'
                : `Aucun projet n’est encore classé dans « ${activeFilter} ».`}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {activeFilter !== 'Tout' && (
                <button
                  type="button"
                  onClick={() => onFilterChange('Tout')}
                  className="px-5 py-2.5 rounded-full border border-white/15 hover:border-[#f04444] text-[#f5f5f5] text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  Voir toutes les catégories
                </button>
              )}
              {isAdmin && (
                <button
                  type="button"
                  onClick={onOpenAddModal}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#f04444] hover:bg-[#b92727] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Ajouter une réalisation
                </button>
              )}
            </div>
          </div>
        )}

        {/* Editorial Portfolio Grid (zero-pill metadata, hairline framing) */}
        {!loading && !error && filteredProjects.length > 0 && (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProjects.map((project, index) => {
              const isFeatured =
                activeFilter === 'Tout' &&
                index === 0 &&
                filteredProjects.length >= 4;

              return (
                <article
                  key={project.id}
                  className={`group flex flex-col rounded-xl overflow-hidden bg-[#141414] border border-white/[0.1] hover:border-[#f04444]/60 transition-all duration-200 ${
                    isFeatured ? 'lg:col-span-2' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className={`relative block w-full overflow-hidden bg-[#0c0c0c] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#f04444] ${
                      isFeatured ? 'aspect-[16/9]' : 'aspect-[4/3]'
                    }`}
                  >
                    <SafeImage
                      src={project.main_image_url}
                      alt={`${project.title} — ${project.category}`}
                      fallbackTitle={project.title}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-end p-4">
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-white">
                        Voir l’étude de cas
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                  </button>

                  <div className="flex-1 flex flex-col p-5 sm:p-6">
                    {/* Clean unboxed metadata (zero pill badges) */}
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#a9a9a9]">
                      <span className="text-[#f04444] font-medium">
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
                          <span className="truncate max-w-[180px]">
                            {project.client}
                          </span>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="mt-2 text-left cursor-pointer group/title"
                    >
                      <h3 className="font-display text-[20px] font-bold text-[#f5f5f5] tracking-[-0.02em] leading-snug group-hover/title:text-[#f04444] transition-colors">
                        {project.title}
                      </h3>
                    </button>

                    {project.short_description && (
                      <p className="mt-2.5 text-[14px] leading-[1.6] text-[#a9a9a9] line-clamp-2">
                        {project.short_description}
                      </p>
                    )}

                    {/* Admin Actions */}
                    {isAdmin && (
                      <div className="mt-auto pt-5">
                        <div className="pt-4 flex items-center gap-2 border-t border-white/[0.08]">
                          <button
                            type="button"
                            onClick={() => onOpenEditModal(project)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/[0.14] hover:border-[#f04444] text-[12px] font-semibold text-[#f5f5f5] hover:text-[#f04444] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            Modifier
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenDeleteModal(project)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/[0.14] hover:border-[#f04444] hover:bg-[#f04444]/10 text-[12px] font-semibold text-[#a9a9a9] hover:text-[#f04444] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Supprimer
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
