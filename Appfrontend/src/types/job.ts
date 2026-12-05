export interface JobPost {
  profile: string;
  desc: string;
  exp: number;
  techs: string[];
}

export type ExperienceFilter = 'all' | 'entry' | 'mid' | 'senior';

export type SortOption = 'default' | 'exp-asc' | 'exp-desc' | 'title-asc';

export type ConnectionStatus = 'loading' | 'connected' | 'offline';

export type TabKey = 'explore' | 'post' | 'saved' | 'settings';

export interface ExperienceTier {
  key: Exclude<ExperienceFilter, 'all'>;
  label: string;
  tone: 'emerald' | 'indigo' | 'amber';
}
