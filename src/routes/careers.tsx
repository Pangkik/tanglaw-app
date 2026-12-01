import { createFileRoute, stripSearchParams } from '@tanstack/react-router';
import { CareerExplorer } from '@/components/career-explorer';

const defaults = { tier: 'all', strand: 'all', industry: 'all', q: '', sort: 'match', job: '' };

type CareersSearch = Partial<Record<keyof typeof defaults, string>>;

// Every param is optional so plain links to /careers need no search object. Values are
// accepted as strings and checked against the allowed lists in the component.
function validateSearch(search: Record<string, unknown>): CareersSearch {
  const out: CareersSearch = {};
  for (const key of Object.keys(defaults) as (keyof typeof defaults)[]) {
    const v = search[key];
    if (typeof v === 'string') out[key] = v;
  }
  return out;
}

export const Route = createFileRoute('/careers')({
  validateSearch,
  search: { middlewares: [stripSearchParams(defaults)] },
  head: () => ({
    meta: [
      { title: 'Level 2: Explore Matches — TANGLAW Career Explorer' },
      { name: 'description', content: 'Browse Philippine IT-BPM and Semiconductor & Electronics jobs by readiness after Grade 12, skills complexity (PSCI), pay and SHS strand.' },
      { property: 'og:title', content: 'Level 2: Explore Matches — TANGLAW Career Explorer' },
      { property: 'og:description', content: 'See which jobs you can reach right after Senior High, after a short course, or with a degree, based on the Philippine Skills Complexity Index.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: CareerExplorer,
});
