# Architecture rules

- Use semantic CSS tokens and shared shadcn variants so theme and accessibility states stay consistent.
- Keep student quiz answers, results, and pathway plans in browser storage only (src/lib/riasec.ts, src/lib/pathway.ts) — never send learner data to external servers, because TANGLAW promises learners that answers stay on their device.
- Keep RIASEC scoring and question data in the pure src/lib/riasec.ts module with vitest tests in src/test/, so the scoring rules stay auditable and verified.
- Keep Level 2 job data, readiness-tier, pay and match rules in the pure src/lib/careers.ts module with tests in src/test/careers.test.ts, and take every job fact from the uploaded PSCI paper or TOR with its source noted, so counselors and auditors can trace each figure.
- Derive any job shown elsewhere (e.g. the landing Vibe Check) from src/lib/careers.ts instead of hard-coding tier, PSCI or pay, so figures never drift apart.
- Keep Career Explorer filters, sort and the open job in URL search params (validateSearch on /careers) so views can be shared and deep-linked.
- Use a hand-written validateSearch with optional string fields on /careers (checked in the component), because @tanstack/zod-adapter did not type-check with the project's zod v3.
- Keep Level 3 comparison rules in the pure src/lib/compare.ts with tests in src/test/compare.test.ts, and shared student UI pieces (Img, LangSwitch, TierBadge, MatchMeter, careerIcon) in src/components/tanglaw-ui.tsx, so levels stay consistent.
- Keep Level 4 pathway rules (job ladder with at most 2 complexity points per step from PSCI §6.3, training per step, other paths) in the pure src/lib/pathway.ts with tests in src/test/pathway.test.ts, and keep the plan (goal job, strand) in /pathway URL params plus browser storage only, so routes stay traceable and private.
