// One icon set per site: Phosphor, in one weight chosen per client in src/design.ts (interaction.icons), so a quiet
// site and a loud one do not share the same line (CLAUDE.md, "Iconen"). ui/Icon.astro reads it.
import { interaction } from '../design';

export type IconWeight = 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone';

/** Every weight, in the order of the proof sheet, with when it suits. */
export const iconWeights: Record<IconWeight, string> = {
  thin: 'a hairline: quiet, refined (24 px and up)',
  light: 'light and open: calm, editorial',
  regular: 'the middle: most sites (Basis)',
  bold: 'firm: a site read at a glance, a strong look',
  fill: 'solid shapes: friendly, playful',
  duotone: 'a line with a soft fill: warm, crafted',
};

/** The client's weight; a design.ts without one gets 'regular'. */
export const iconWeight = (): IconWeight => {
  const chosen = (interaction as { icons?: string }).icons;
  return chosen && chosen in iconWeights ? (chosen as IconWeight) : 'regular';
};
