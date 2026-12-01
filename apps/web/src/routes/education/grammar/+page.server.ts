import type { PageServerLoad } from './$types';

import { vocabularyCrumbs, grammarHref } from '#lib/education-nav.ts';
import { loadGrammarCategories } from '#lib/data/loader.ts';

export const prerender = true;

export const load: PageServerLoad = () => {
  const categories = loadGrammarCategories();

  return {
    categories,
    breadcrumbs: vocabularyCrumbs({ label: 'Grammar', href: grammarHref }),
  };
};
