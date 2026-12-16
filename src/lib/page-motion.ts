// How a page leaves and the next one comes in, and whether the first screen plays an entrance (CLAUDE.md,
// "Paginaovergangen"): one choice per client in src/design.ts (interaction.page and interaction.hero). Basis: 'fade' and
// 'still'. PageTransitions.astro puts them on <html> as data-page and data-hero; the proof sheet shows them all
// (npm run motion).
import { interaction } from '../design';

export type PageMotion = 'fade' | 'curtain' | 'wipe' | 'columns' | 'scale' | 'iris' | 'title' | 'none';
export type HeroMotion = 'still' | 'intro';

/** Every option, in the order of the proof sheet, with what it does. */
export const pageMotions: Record<PageMotion, string> = {
  fade: 'the page stays until the next one is ready, then fades out as the next one fades in and rises a little',
  curtain: 'a curtain in ink slides up over the screen, then lifts off the next page',
  wipe: 'the page dims, the next one slides up over it from below',
  columns: 'the curtain comes in five strips one after the other, and leaves the same way',
  scale: 'the page shrinks a little and fades, the next one settles in at full size',
  iris: 'the next page opens as a circle from where the visitor clicked',
  title: 'the curtain comes up, the name of the next page shows in the middle, then the curtain lifts',
  none: 'no transition: the browser loads the page as it always did, and the hero plays its intro on every page',
};

/** What the first screen does when a page opens. Further down, entrances play on scroll either way. */
export const heroMotions: Record<HeroMotion, string> = {
  still: 'the first screen is there at once; the page transition is the only way in',
  intro: 'the first screen plays its entrance on a direct visit, and stands still after a page transition',
};

/** The client's choice for the first screen; a design.ts without one gets 'still'. */
export const heroMotion = (): HeroMotion => {
  const chosen = (interaction as { hero?: string }).hero;
  return chosen && chosen in heroMotions ? (chosen as HeroMotion) : 'still';
};

/** The client's choice; a design.ts from before page motions has none, and gets 'fade'. */
export const pageMotion = (): PageMotion => {
  const chosen = (interaction as { page?: string }).page;
  return chosen && chosen in pageMotions ? (chosen as PageMotion) : 'fade';
};
