export const EXP_FILTERS = [
  { key: 'all', label: 'All Levels' },
  { key: 'entry', label: 'Entry (0–1 yr)' },
  { key: 'mid', label: 'Mid (2–4 yrs)' },
  { key: 'senior', label: 'Senior (5+ yrs)' },
];

export const SORT_OPTIONS = [
  { key: 'default', label: 'Default Order' },
  { key: 'exp-asc', label: 'Experience: Low → High' },
  { key: 'exp-desc', label: 'Experience: High → Low' },
  { key: 'title-asc', label: 'Role: A → Z' },
];

export function getExperienceTier(exp) {
  const years = Number(exp) || 0;
  if (years <= 1) {
    return { key: 'entry', label: 'Entry Level', tone: 'emerald' };
  }
  if (years <= 4) {
    return { key: 'mid', label: 'Mid Level', tone: 'indigo' };
  }
  return { key: 'senior', label: 'Senior / Lead', tone: 'amber' };
}

export function formatExperience(exp) {
  const years = Number(exp) || 0;
  if (years === 0) return 'Fresher · 0 yrs';
  if (years === 1) return '1 yr exp';
  return `${years} yrs exp`;
}

export function extractUniqueTechs(posts, limit = 12) {
  const counts = new Map();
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

export function filterAndSortPosts(posts, { expFilter = 'all', techFilter = '', sortBy = 'default' }) {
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
