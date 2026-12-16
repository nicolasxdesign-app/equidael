// Motion checks without GSAP, for effects that only need CSS transitions or a small requestAnimationFrame loop.
// Components import from here when they do not need GSAP itself.

/** True when the visitor asked for less motion: effects then show their end state at once. */
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True on devices with a mouse or trackpad: cursor-driven effects only run there (CLAUDE.md, "Modus"). */
export const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** True when this page came in through a page transition from another page of the site. PageTransitions.astro knows
 *  it in the <head>, before any script of the page runs. */
export const arrivedByTransition = () => document.documentElement.dataset.arrived === 'transition';

/** Whether an intro in the first screen (a hero gem, a SplitText heading) plays now, or starts at its end state
 *  (CLAUDE.md, "Paginaovergangen"): only with interaction.hero 'intro', only on a direct visit (after a page transition
 *  the transition was the way in), and never under reduced motion. */
export const heroIntro = () => document.documentElement.dataset.hero === 'intro' && !arrivedByTransition() && !reducedMotion();
