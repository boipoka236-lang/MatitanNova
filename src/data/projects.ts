export type VisualTheme = 'ai' | 'saas' | 'web' | 'mobile' | 'cloud' | 'design';

export interface ProjectRecord {
  _id?: string;
  title: string;
  slug: string;
  label?: string;
  category: string;
  shortDescription: string;
  description: string;
  technologies: string[];
  architectureHighlights: string[];
  thumbnail?: string;
  thumbnails?: string[];
  gallery?: string[];
  visualTheme: VisualTheme;
  liveUrl?: string;
  githubUrl?: string;
  status: 'completed' | 'in-progress' | 'showcase';
  isPublished: boolean;
  isFeatured: boolean;
  isSample: boolean;
  createdAt?: string;
}
