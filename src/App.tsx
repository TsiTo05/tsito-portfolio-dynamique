import { useCallback, useEffect, useState } from 'react';
import { Lock, LogOut } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import {
  isSupabaseConfigured,
  removePortfolioImagesFromStorage,
  supabase,
} from './lib/supabase';
import { PREVIEW_PROJECTS } from './data/previewProjects';
import {
  FilterCategory,
  Project,
  ProjectInput,
  ToastMessage,
  ToastType,
} from './types/project';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProjectsSection } from './components/ProjectsSection';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { AdminAuthModal } from './components/AdminAuthModal';
import { ProjectFormModal } from './components/ProjectFormModal';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { SupabaseGuideModal } from './components/SupabaseGuideModal';
import { ToastContainer } from './components/ToastContainer';

export default function App() {
  const [activeSection, setActiveSection] = useState('accueil');
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('Tout');

  // Dynamic data state
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Auth state (Supabase Auth)
  const [session, setSession] = useState<Session | null>(null);
  const isAdmin = Boolean(session?.user);
  const adminEmail = session?.user?.email ?? null;

  // Modals state
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [setupGuideOpen, setSetupGuideOpen] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((type: ToastType, text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Load projects from Supabase (or curated preview data when env vars aren't set)
  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError(null);

    if (!isSupabaseConfigured || !supabase) {
      setProjects(PREVIEW_PROJECTS);
      setLoading(false);
      return;
    }

    try {
      const { data, error: fetchError } = await supabase
        .from('projects')
        .select(
          'id, created_at, title, category, year, client, short_description, full_description, main_image_url, gallery_urls'
        )
        .order('created_at', { ascending: false });

      if (fetchError) {
        throw new Error(fetchError.message);
      }

      const normalized: Project[] = (data ?? []).map((row) => ({
        ...row,
        gallery_urls: Array.isArray(row.gallery_urls) ? row.gallery_urls : [],
      })) as Project[];

      setProjects(normalized);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Une erreur est survenue lors de la récupération des réalisations.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProjects();
  }, [fetchProjects]);

  // Listen to Supabase Auth session
  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Scroll spy for Header active navigation link
  useEffect(() => {
    const sectionIds = ['accueil', 'realisations', 'a-propos', 'contact'];
    const handleScroll = () => {
      const scrollY = window.scrollY + 180;
      let current = 'accueil';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollY) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Create or Update project in Supabase
  const handleSaveProject = async (
    payload: ProjectInput,
    existingId?: string
  ) => {
    if (!supabase || !isSupabaseConfigured) {
      throw new Error(
        'Supabase n’est pas configuré. Impossible de sauvegarder.'
      );
    }

    if (existingId) {
      const { data, error: updateError } = await supabase
        .from('projects')
        .update(payload)
        .eq('id', existingId)
        .select()
        .single();

      if (updateError) {
        throw new Error(`Mise à jour refusée : ${updateError.message}`);
      }

      const updated: Project = {
        ...(data as Project),
        gallery_urls: Array.isArray(data?.gallery_urls)
          ? data.gallery_urls
          : [],
      };

      setProjects((prev) =>
        prev.map((item) => (item.id === existingId ? updated : item))
      );
      setSelectedProject((prev) => (prev?.id === existingId ? updated : prev));
      pushToast('success', `« ${updated.title} » a été mis à jour.`);
    } else {
      const { data, error: insertError } = await supabase
        .from('projects')
        .insert(payload)
        .select()
        .single();

      if (insertError) {
        throw new Error(`Publication refusée : ${insertError.message}`);
      }

      const created: Project = {
        ...(data as Project),
        gallery_urls: Array.isArray(data?.gallery_urls)
          ? data.gallery_urls
          : [],
      };

      setProjects((prev) => [created, ...prev]);
      pushToast('success', `« ${created.title} » est désormais en ligne.`);
    }
  };

  // Delete project in Supabase (+ optional Storage cleanup)
  const handleConfirmDelete = async (
    project: Project,
    deleteStorageFiles: boolean
  ) => {
    if (!supabase || !isSupabaseConfigured) {
      pushToast('error', 'Supabase n’est pas configuré.');
      return;
    }

    try {
      const { error: deleteError } = await supabase
        .from('projects')
        .delete()
        .eq('id', project.id);

      if (deleteError) {
        throw new Error(deleteError.message);
      }

      setProjects((prev) => prev.filter((item) => item.id !== project.id));
      setSelectedProject((prev) => (prev?.id === project.id ? null : prev));

      if (deleteStorageFiles) {
        const urlsToClean = [
          project.main_image_url,
          ...(project.gallery_urls ?? []),
        ];
        try {
          await removePortfolioImagesFromStorage(urlsToClean);
        } catch (cleanupErr) {
          pushToast(
            'error',
            cleanupErr instanceof Error
              ? cleanupErr.message
              : 'Réalisation supprimée, mais le nettoyage du Storage a échoué.'
          );
          return;
        }
      }

      pushToast('success', `« ${project.title} » a été supprimé.`);
    } catch (err) {
      pushToast(
        'error',
        err instanceof Error
          ? `Suppression impossible : ${err.message}`
          : 'Suppression impossible.'
      );
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
      pushToast('error', `Déconnexion impossible : ${signOutError.message}`);
      return;
    }
    setFormModalOpen(false);
    setEditingProject(null);
    setDeletingProject(null);
    pushToast('info', 'Vous êtes déconnecté du mode Admin.');
  };

  return (
    <div className="min-h-screen bg-[#090909] text-[#f5f5f5] flex flex-col">
      <Header activeSection={activeSection} />

      <main className="flex-1">
        <Hero />

        <ProjectsSection
          projects={projects}
          loading={loading}
          error={error}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          onSelectProject={setSelectedProject}
          onRetry={() => void fetchProjects()}
          isAdmin={isAdmin}
          adminEmail={adminEmail}
          isSupabaseConfigured={isSupabaseConfigured}
          onOpenAddModal={() => {
            setEditingProject(null);
            setFormModalOpen(true);
          }}
          onOpenEditModal={(project) => {
            setEditingProject(project);
            setFormModalOpen(true);
          }}
          onOpenDeleteModal={(project) => setDeletingProject(project)}
          onSignOut={() => void handleSignOut()}
          onOpenSetupGuide={() => setSetupGuideOpen(true)}
        />

        <About />

        <Contact />
      </main>

      {/* Footer with discreet Admin button */}
      <footer className="border-t border-white/[0.1] py-7 px-5 sm:px-8">
        <div className="max-w-[1180px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#787878]">
          <p>© {new Date().getFullYear()} TsiTo Erneste. Tous droits réservés.</p>

          <div className="flex items-center gap-5">
            {isAdmin ? (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="inline-flex items-center gap-1.5 text-[#a9a9a9] hover:text-[#f04444] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                Se déconnecter
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                aria-label="Ouvrir la connexion administrateur"
                className="inline-flex items-center gap-1.5 text-[#787878] hover:text-[#f04444] transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                Admin
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ProjectDetailModal
        project={selectedProject}
        isAdmin={isAdmin}
        onClose={() => setSelectedProject(null)}
        onEdit={(project) => {
          setSelectedProject(null);
          setEditingProject(project);
          setFormModalOpen(true);
        }}
        onDelete={(project) => {
          setSelectedProject(null);
          setDeletingProject(project);
        }}
      />

      <AdminAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(email) =>
          pushToast('success', `Connecté en tant qu’administrateur (${email}).`)
        }
        onOpenSetupGuide={() => setSetupGuideOpen(true)}
      />

      <ProjectFormModal
        open={formModalOpen}
        editingProject={editingProject}
        onClose={() => {
          setFormModalOpen(false);
          setEditingProject(null);
        }}
        onSave={handleSaveProject}
      />

      <ConfirmDeleteModal
        project={deletingProject}
        onClose={() => setDeletingProject(null)}
        onConfirm={handleConfirmDelete}
      />

      <SupabaseGuideModal
        open={setupGuideOpen}
        onClose={() => setSetupGuideOpen(false)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
