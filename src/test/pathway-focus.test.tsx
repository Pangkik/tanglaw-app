// @vitest-environment jsdom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { computeAccessibleName } from 'dom-accessibility-api';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { PathwayPlanner } from '@/components/pathway-planner';
import { SHORTLIST_KEY } from '@/lib/careers';
import { STORAGE_KEYS } from '@/lib/riasec';

type Search = { job: string; strand: string };
let search: Search;
let root: Root;
const scroll = vi.fn();

// Commit router changes on the next render, separately from the click.
vi.mock('@tanstack/react-router', () => ({
  Link: ({ children }: { children: ReactNode }) => children,
  getRouteApi: () => ({
    useSearch: () => search,
    useNavigate: () => ({ search: next }: { search: (prev: Search) => Search }) => {
      search = next(search);
    },
  }),
}));

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  search = { job: 'ai-research-scientist', strand: 'HUMSS' };
  localStorage.setItem(SHORTLIST_KEY, JSON.stringify(['junior-web-developer', 'ai-research-scientist']));
  root = createRoot(document.body.appendChild(document.createElement('div')));
  // jsdom has no layout. Verify scroll requests, not pixel visibility.
  HTMLElement.prototype.scrollIntoView = scroll.mockClear();
});

afterEach(async () => {
  await act(async () => root.unmount());
  Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
  document.body.replaceChildren();
  localStorage.clear();
  vi.unstubAllGlobals();
});

const render = () => act(async () => root.render(<PathwayPlanner />));
const status = () => document.querySelector('[role="status"]')?.textContent;
const action = () => Array.from(document.querySelectorAll('button')).find(
  b => /View updated route|Tingnan ang bagong daan/.test(b.textContent ?? ''),
);

async function map(label: string) {
  const button = document.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
  scroll.mockClear();
  button.focus();
  await act(async () => button.click());
  await render();
  expect(action()).toBeTruthy();
  expect(document.activeElement).toBe(action());
  expect(status()).toBe('');
  expect(scroll).toHaveBeenLastCalledWith({ block: 'nearest' });
  expect(scroll.mock.contexts.at(-1)).toBe(action());
  return action()!;
}

async function selectGoal(job: string) {
  const select = document.querySelector<HTMLSelectElement>('#goal-job')!;
  select.focus();
  select.value = job;
  await act(async () => { select.dispatchEvent(new Event('change', { bubbles: true })); });
  await render();
  expect(document.activeElement).toBe(select);
  expect(action()).toBeUndefined();
}

test.each([
  ['en', 'Make Junior Web Developer my goal job', '7 steps to Junior Web Developer', 'View updated route'],
  ['fil', 'Gawing target ang Junior Web Developer', '7 hakbang papuntang Junior Web Developer', 'Tingnan ang bagong daan'],
])('the %s confirmation names the route, step count and action', async (lang, label, summary, view) => {
  localStorage.setItem(STORAGE_KEYS.lang, lang);
  await render();
  const button = await map(label);
  const name = computeAccessibleName(button);
  expect(name).toContain(summary);
  expect(name).toContain(view);
  await act(async () => button.click());
  expect(document.activeElement?.id).toBe('route-h');
  expect(scroll).toHaveBeenLastCalledWith({ block: 'start' });
  expect(scroll.mock.contexts.at(-1)).toBe(document.activeElement);
  expect(action()).toBeUndefined();
});

test('remapping replaces the summary, then dropdown selection keeps focus and populates the status region', async () => {
  localStorage.setItem(STORAGE_KEYS.lang, 'en');
  await render();
  await map('Make Junior Web Developer my goal job');
  const next = await map('Make Network Administrator my goal job');
  expect(computeAccessibleName(next)).toContain('Network Administrator');
  expect(computeAccessibleName(next)).not.toContain('Junior Web Developer');
  await selectGoal('contact-center-agent');
  expect(status()).toContain('Contact Center Agent');
});

test('restoring a cleared goal does not restore an old confirmation or take focus', async () => {
  localStorage.setItem(STORAGE_KEYS.lang, 'en');
  await render();
  await map('Make Junior Web Developer my goal job');
  await selectGoal('');
  search.job = 'junior-web-developer';
  await render();
  expect(action()).toBeUndefined();
  expect(status()).toBe('');
  expect(document.activeElement?.id).toBe('goal-job');
});
