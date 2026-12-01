import { createFileRoute } from '@tanstack/react-router';
import { TanglawLanding } from '@/components/tanglaw-landing';

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'TANGLAW — Philippine Career Pathway Planner' },
      { name: 'description', content: 'Match your SHS strand and interests to real Philippine jobs, salaries, and free TESDA or college routes in 4 bite-sized levels.' },
      { property: 'og:title', content: 'TANGLAW — Philippine Career Pathway Planner' },
      { property: 'og:description', content: 'A DepEd & PQF career quest for Senior High students: find jobs that fit you, compare pay, and map your pathway.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: IndexPage,
});

function IndexPage() {
  return <TanglawLanding />;
}
