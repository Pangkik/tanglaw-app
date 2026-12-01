import { createFileRoute } from '@tanstack/react-router';
import { RiasecQuiz } from '@/components/riasec-quiz';

export const Route = createFileRoute('/quiz')({
  head: () => ({
    meta: [
      { title: 'Level 1: Know Yourself — TANGLAW Career Quiz' },
      { name: 'description', content: 'Rate 30 short statements to find your three-letter Holland interest code. Free, about 4 minutes, and your answers stay on your phone.' },
      { property: 'og:title', content: 'Level 1: Know Yourself — TANGLAW Career Quiz' },
      { property: 'og:description', content: 'A 30-statement RIASEC interest quiz for Senior High students, aligned with the Philippine Qualifications Framework.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: RiasecQuiz,
});
