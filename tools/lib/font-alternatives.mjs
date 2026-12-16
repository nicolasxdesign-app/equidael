// Free look-alikes for the commercial fonts that agency and studio sites use most, for npm run referentie: when the
// leading reference's font cannot be self-hosted under a free licence (CLAUDE.md, "Wat u overneemt"), the closest
// family npm run font can install. The first is the closest; check them side by side with npm run font -- --specimen.
// Keys are lower case, without spaces, hyphens or weights ("neuemontreal" matches "PP Neue Montreal Medium").

export const ALTERNATIVES = {
  // Neo-grotesques
  helveticaneue: ['Inter', 'Switzer', 'Inter Tight'],
  helvetica: ['Inter', 'Switzer'],
  neuehaasgrotesk: ['Inter Tight', 'Switzer', 'Inter'],
  neuehaasunica: ['Inter Tight', 'Switzer'],
  neuemontreal: ['Inter Tight', 'General Sans', 'Switzer'],
  suisseintl: ['Switzer', 'Inter', 'Inter Tight'],
  suisse: ['Switzer', 'Inter'],
  sohne: ['Inter Tight', 'Inter', 'Switzer'],
  aktivgrotesk: ['Inter', 'Hanken Grotesk'],
  graphik: ['Inter', 'Hanken Grotesk', 'Public Sans'],
  abcdiatype: ['Inter Tight', 'Switzer', 'Geist'],
  diatype: ['Inter Tight', 'Switzer', 'Geist'],
  haasgrotesk: ['Inter Tight', 'Switzer'],
  untitledsans: ['Inter', 'Hanken Grotesk'],
  basisgrotesque: ['Hanken Grotesk', 'Instrument Sans'],
  maisonneue: ['Instrument Sans', 'Hanken Grotesk'],
  apercu: ['Instrument Sans', 'Albert Sans'],
  sfprodisplay: ['Inter', 'Geist'],
  sfprotext: ['Inter', 'Geist'],
  // Geometric and rounded
  aeonik: ['General Sans', 'Manrope', 'Albert Sans'],
  circular: ['Figtree', 'DM Sans', 'Albert Sans'],
  circularstd: ['Figtree', 'DM Sans', 'Albert Sans'],
  gtwalsheim: ['Plus Jakarta Sans', 'Outfit', 'Figtree'],
  gtamerica: ['Libre Franklin', 'Public Sans'],
  gilroy: ['Plus Jakarta Sans', 'Outfit', 'Urbanist'],
  proximanova: ['Figtree', 'Montserrat', 'Nunito Sans'],
  avenir: ['Nunito Sans', 'Figtree', 'Albert Sans'],
  avenirnext: ['Nunito Sans', 'Figtree', 'Albert Sans'],
  futura: ['Jost', 'Outfit'],
  futurapt: ['Jost', 'Outfit'],
  brandongrotesque: ['Josefin Sans', 'Outfit'],
  ppmori: ['Manrope', 'Albert Sans', 'General Sans'],
  roobert: ['Switzer', 'Manrope', 'General Sans'],
  sharpgrotesk: ['Familjen Grotesk', 'Archivo'],
  foundersgrotesk: ['Familjen Grotesk', 'Archivo', 'Hanken Grotesk'],
  favorit: ['Space Grotesk', 'Familjen Grotesk'],
  sctogrotesk: ['Inter Tight', 'Hanken Grotesk', 'Switzer'],
  // Display and condensed
  druk: ['Anton', 'Big Shoulders Display', 'Oswald'],
  drukwide: ['Unbounded', 'Archivo'],
  monumentextended: ['Unbounded', 'Archivo'],
  monument: ['Unbounded', 'Archivo'],
  ppformula: ['Big Shoulders Display', 'Barlow Condensed'],
  knockout: ['Oswald', 'Barlow Condensed'],
  tungsten: ['Oswald', 'Anton'],
  // Serifs
  ppeditorialnew: ['Instrument Serif', 'Gambetta', 'Playfair Display'],
  editorialnew: ['Instrument Serif', 'Gambetta', 'Playfair Display'],
  canela: ['Fraunces', 'Gambetta', 'Erode'],
  gtsectra: ['Zodiak', 'Fraunces'],
  tiempos: ['Newsreader', 'Source Serif 4', 'Erode'],
  tiemposheadline: ['Newsreader', 'Erode', 'Fraunces'],
  tiempostext: ['Source Serif 4', 'Newsreader'],
  ogg: ['Fraunces', 'Zodiak'],
  saol: ['Gambetta', 'Fraunces'],
  rhymes: ['Gambetta', 'Erode'],
  freightdisplay: ['Playfair Display', 'Gambetta'],
  freighttext: ['Source Serif 4', 'Newsreader'],
  garamond: ['EB Garamond', 'Cormorant Garamond'],
  adobegaramond: ['EB Garamond', 'Cormorant Garamond'],
  ppneuemachina: ['Space Grotesk', 'Unbounded'],
  // Monospace
  ppneuemontrealmono: ['JetBrains Mono', 'IBM Plex Mono'],
  ppsupplymono: ['IBM Plex Mono', 'JetBrains Mono'],
  sfmono: ['JetBrains Mono', 'IBM Plex Mono'],
  gtamericamono: ['IBM Plex Mono', 'JetBrains Mono'],
  abcdiatypemono: ['JetBrains Mono', 'Geist Mono'],
};

/** Family name to lookup key: lower case, without quotes, spaces, hyphens or weight and style words. */
export const fontKey = (name) =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/["']/g, '')
    .replace(/\b(variable|vf|web|webfont|regular|medium|book|light|bold|semibold|black|italic|pro|std)\b/g, '')
    .replace(/[\s_-]+/g, '');

/** The free look-alikes for a family, or [] when none is known: the exact key, else the longest key it contains
 *  ("ppneuemontreal" contains "neuemontreal"). */
export function alternativesFor(name) {
  const key = fontKey(name);
  if (ALTERNATIVES[key]) return ALTERNATIVES[key];
  const inside = Object.keys(ALTERNATIVES)
    .filter((candidate) => key.includes(candidate))
    .sort((a, b) => b.length - a.length)[0];
  return inside ? ALTERNATIVES[inside] : [];
}
