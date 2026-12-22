export const PROJECT_CATEGORIES = [
  'Identité visuelle',
  'Affiches',
  'Édition',
  'Packaging',
  'Direction Artistique',
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export type FilterCategory = 'Tout' | ProjectCategory;

export const FILTER_CATEGORIES: readonly FilterCategory[] = [
  'Tout',
  ...PROJECT_CATEGORIES,
] as const;

export interface Project {
  id: string;
  created_at: string;
  title: string;
  category: ProjectCategory;
  year: string | null;
  client: string | null;
  short_description: string | null;
  full_description: string | null;
  main_image_url: string;
  gallery_urls: string[];
}

export interface ProjectInput {
  title: string;
  category: ProjectCategory;
  year: string | null;
  client: string | null;
  short_description: string | null;
  full_description: string | null;
  main_image_url: string;
  gallery_urls: string[];
}

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  text: string;
}
