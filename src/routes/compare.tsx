import { createFileRoute, stripSearchParams } from '@tanstack/react-router';
import { CompareJobs } from '@/components/compare-jobs';

type CompareSearch = { jobs?: string };

// `jobs` is a comma-separated list of job ids; the component keeps known ids only (max 3).
function validateSearch(search: Record<string, unknown>): CompareSearch {
  const v = search['jobs'];
  return typeof v === 'string' ? { jobs: v } : {};
}

export const Route = createFileRoute('/compare')({
  validateSearch,
  search: { middlewares: [stripSearchParams({ jobs: '' })] },
  head: () => ({
    meta: [
      { title: 'Level 3: Compare Pay & Skills — TANGLAW' },
      { name: 'description', content: 'Compare up to three Philippine jobs side by side: monthly pay, readiness after Grade 12, skills complexity (PSCI) and shared skills.' },
      { property: 'og:title', content: 'Level 3: Compare Pay & Skills — TANGLAW' },
      { property: 'og:description', content: 'See which job you can reach first, which pays more, and which skills carry over, using the Philippine Skills Complexity Index.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: CompareJobs,
});
