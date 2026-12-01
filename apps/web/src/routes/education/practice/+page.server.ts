import type { PageServerLoad } from './$types';

import { aiEnabled } from '#lib/config.ts';
import { educationCrumbs } from '#lib/education-nav.ts';
import { loadLevelsConfig, loadPracticeThemes } from '#lib/data/loader.ts';

export const prerender = true;

export const load: PageServerLoad = () => {
  const { default: defaultLevel, levels } = loadLevelsConfig();
  const themes = loadPracticeThemes();

  return {
    levels,
    themes,
    defaultLevel,
    aiEnabled,
    breadcrumbs: educationCrumbs({ label: 'Practice' }),
  };
};
