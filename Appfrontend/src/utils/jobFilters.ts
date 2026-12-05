import { ExperienceFilter, ExperienceTier, JobPost, SortOption } from '../types/job';

export const EXP_FILTERS: { key: ExperienceFilter; label: string }[] = [
  { key: 'all', label: 'All Levels' },
  { key: 'entry', label: 'Entry (0-1 yr)' },
  { key: 'mid', label: 'Mid (2-4 yrs)' },
  { key: 'senior', label: 'Senior (5+ yrs)' },
];

export const SORT_OPTIONS: { key: SortOption; label: string }[] = [
  { key: 'default', label: 'Default' },
  { key: 'exp-asc', label: 'Exp: Low -> High' },
  { key: 'exp-desc', label: 'Exp: High -> Low' },
  { key: 'title-asc', label: 'Role: A -> Z' },
];

export function getExperienceTier(exp: number): ExperienceTier {
  const years = Number(exp) || 0;
  if (years <= 1) {
    return { key: 'entry', label: 'Entry Level', tone: 'emerald' };
  }
  if (years <= 4) {
    return { key: 'mid', label: 'Mid Level', tone: 'indigo' };
  }
  return { key: 'senior', label: 'Senior / Lead', tone: 'amber' };
}

export function formatExperience(exp: number): string {
  const years = Number(exp) || 0;
  if (years === 0) return 'Fresher · 0 yrs';
  if (years === 1) return '1 yr exp';
  return `${years} yrs exp`;
}

export function extractUniqueTechs(posts: JobPost[], limit = 12): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tech of post.techs || []) {
      const normalized = tech.trim();
      if (!normalized) continue;
      counts.set(normalized, (counts.get(normalized) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([name, count]) => ({ name, count }));
}

export function filterAndSortPosts(
  posts: JobPost[],
  {
    expFilter = 'all',
    techFilter = '',
    sortBy = 'default',
  }: {
    expFilter?: ExperienceFilter;
    techFilter?: string;
    sortBy?: SortOption;
  }
): JobPost[] {
  let result = posts.filter((post) => {
    if (expFilter !== 'all') {
      const tier = getExperienceTier(post.exp).key;
      if (tier !== expFilter) return false;
    }
    if (techFilter) {
      const target = techFilter.toLowerCase();
      const hasTech = (post.techs || []).some((t) => t.toLowerCase() === target);
      if (!hasTech) return false;
    }
    return true;
  });

  if (sortBy === 'exp-asc') {
    result = [...result].sort((a, b) => a.exp - b.exp);
  } else if (sortBy === 'exp-desc') {
    result = [...result].sort((a, b) => b.exp - a.exp);
  } else if (sortBy === 'title-asc') {
    result = [...result].sort((a, b) => a.profile.localeCompare(b.profile));
  }

  return result;
}

export function getJobKey(post: JobPost): string {
  return `${post.profile.trim().toLowerCase()}::${post.exp}::${post.desc.trim().slice(0, 48).toLowerCase()}`;
}
