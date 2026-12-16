// Shared motion setup for the BYQ gems (Next level): one GSAP instance with ScrollTrigger, plus the two checks every
// effect makes before it runs. Components import from here so Astro bundles GSAP once, and only on pages that use it.
// SplitText: import and register it in the component that needs it (`import { SplitText } from 'gsap/SplitText'`,
// then `gsap.registerPlugin(SplitText)`), so other pages do not load it.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// ScrollTrigger measures the page on load by briefly scrolling to the top, which drops a #fragment the visitor
// arrived with (e.g. /diensten#onderhoud). Put the target back in view once that first measurement is done
// (CLAUDE.md, "Valkuilen").
if (location.hash) {
  window.addEventListener(
    'load',
    () =>
      requestAnimationFrame(() => {
        const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (target && Math.abs(target.getBoundingClientRect().top) > 200) target.scrollIntoView({ behavior: 'instant' });
      }),
    { once: true },
  );
}

export { reducedMotion, finePointer, arrivedByTransition, heroIntro } from './motion-lite';
export { gsap, ScrollTrigger };
