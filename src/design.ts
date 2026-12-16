// How buttons, text links and arrows move on hover and keyboard focus, and how one page goes over into the next: one
// choice per client, for the whole site
// (CLAUDE.md, "Beweging van knoppen en links"). Base.astro puts it on <html> (data-btn, data-link, data-arrow), the
// styles are in src/styles/global.css (.btn-motion, .link-motion, .arrow-motion), and ui/Button.astro follows it.
// Page transitions: PageTransitions.astro (CLAUDE.md, "Paginaovergangen"). The voice of buttons, nav and labels and
// the shape of the buttons: src/lib/ui-voice.ts (CLAUDE.md, "Knoppen en labels").
// Basis keeps the starter's quiet states: 'basis' + 'thicken' + 'nudge', the 'fade' between pages, a 'still' first
// screen, 'sentence' buttons and labels in a 'plain' shape. Next level picks a combination no other
// client has (npm run qa warns), suited to the business. See them all side by side: npm run motion.
// This file belongs to the client: npm run sync-starter never replaces it.

export type ButtonMotion = 'basis' | 'roll' | 'wipe' | 'inset' | 'push' | 'swap' | 'radial' | 'stagger' | 'outline' | 'magnetic';
export type LinkMotion = 'thicken' | 'draw' | 'center' | 'marker' | 'dotted';
export type ArrowMotion = 'nudge' | 'shoot' | 'tilt';
export type { HeroMotion, PageMotion } from './lib/page-motion';
import type { HeroMotion, PageMotion } from './lib/page-motion';
import type { IconWeight } from './lib/icons';
export type { UiVoice, ButtonShape } from './lib/ui-voice';
import type { UiVoice, ButtonShape } from './lib/ui-voice';

export interface Interaction {
  button: ButtonMotion;
  link: LinkMotion;
  arrow: ArrowMotion;
  /** Between pages: 'fade', 'curtain', 'wipe', 'columns', 'scale', 'iris', 'title' or 'none' (src/lib/page-motion.ts). */
  page: PageMotion;
  /** The first screen: 'still' (there at once) or 'intro' (its entrance on a direct visit only). */
  hero: HeroMotion;
  /** The weight of every icon: 'thin', 'light', 'regular', 'bold', 'fill' or 'duotone' (src/lib/icons.ts). */
  icons: IconWeight;
  /** Buttons, nav links and labels: 'sentence', 'compact', 'caps' or 'mono' (src/lib/ui-voice.ts). */
  ui: UiVoice;
  /** Buttons: 'plain', 'pill', 'pill-icon', 'split' or 'ring' (src/lib/ui-voice.ts). */
  shape: ButtonShape;
}

// Equidael (DESIGN.md, "Knoppen en beweging"): calm and careful, like a 90-minute treatment. The label of a button
// rolls up letter by letter (closest to the approved prototype, where the text rolled up), text links grow a line from
// the middle, arrows nudge. Pills in a quiet medium sentence case (docs/smaak.md: no caps by default). Pages fade;
// the hero plays its rising lines on a direct visit only.
export const interaction: Interaction = {
  button: 'stagger',
  link: 'center',
  arrow: 'nudge',
  page: 'fade',
  hero: 'intro',
  icons: 'light',
  ui: 'compact',
  shape: 'pill',
};

/** Every option, in the order of the proof sheet, with what it does (npm run motion, the QA report). */
export const motions = {
  button: {
    basis: '8% darker, 12% when pressed: quiet, for Basis sites',
    roll: 'fills from the bottom while the label rolls up',
    wipe: 'a fill grows from left to right; the label stays',
    inset: 'the border grows inwards until the button is full',
    push: 'the label steps aside and an arrow slides in',
    swap: 'the label fades up and returns in the italic of the heading font',
    radial: 'a round fill grows from where the pointer comes in',
    stagger: 'the letters roll up one after the other',
    outline: 'a line runs around the edge, like a hand on a clock',
    magnetic: 'the button leans towards the pointer, the label a little more (mouse only)',
  },
  link: {
    thicken: 'the underline gets thicker and closer to the words',
    draw: 'a line grows from the left, and shrinks back',
    center: 'a line grows from the middle outwards',
    marker: 'a light marker grows behind the words from below',
    dotted: 'a dotted underline fades into a solid one',
  },
  arrow: {
    nudge: 'moves a few pixels in its direction',
    shoot: 'leaves and its copy comes in from the other side',
    tilt: 'turns to point up and away (for a link to another site)',
  },
} as const satisfies { button: Record<ButtonMotion, string>; link: Record<LinkMotion, string>; arrow: Record<ArrowMotion, string> };
