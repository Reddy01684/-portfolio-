export type ProjectCategory =
  | 'All Works'
  | 'Video Editing'
  | 'Poster Design'
  | 'Photography';

export type ProjectMediaType = 'video' | 'image';

export interface ProjectItem {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'All Works'>;
  mediaType: ProjectMediaType;
  src: string;
  poster?: string;
  subtitle: string;
  description: string;
  featured?: boolean;
  isLocalUpload?: boolean;
}

export interface StatItem {
  id: string;
  value: number;
  suffix: string;
  label: string;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  summary: string;
  details: string;
  deliverables: string[];
  badge: string;
}

export interface SkillItem {
  id: string;
  name: string;
  percentage: number;
}

export interface ArsenalTool {
  id: string;
  monogram: string;
  name: string;
  role: string;
  accent: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormData, string>>;
}
