import { createFileRoute, stripSearchParams } from '@tanstack/react-router';
import { PathwayPlanner } from '@/components/pathway-planner';

type PathwaySearch = { job?: string; strand?: string };

// `job` is a job id and `strand` an SHS strand code; the component ignores unknown values.
function validateSearch(search: Record<string, unknown>): PathwaySearch {
  const out: PathwaySearch = {};
  const job = search['job'];
  const strand = search['strand'];
  if (typeof job === 'string') out.job = job;
  if (typeof strand === 'string') out.strand = strand;
  return out;
}

export const Route = createFileRoute('/pathway')({
  validateSearch,
  search: { middlewares: [stripSearchParams({ job: '', strand: '' })] },
  head: () => ({
    meta: [
      { title: 'Level 4: Map Your Pathway — TANGLAW' },
      { name: 'description', content: 'Turn a goal job into steps: Senior High, a TESDA NC, certificate or degree, then your first job and where you can grow next.' },
      { property: 'og:title', content: 'Level 4: Map Your Pathway — TANGLAW' },
      { property: 'og:description', content: 'A step-by-step route from Grade 12 to a Philippine job, ordered by the Philippine Skills Complexity Index, with a summary for your guidance counselor.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: PathwayPlanner,
});
