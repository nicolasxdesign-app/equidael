// Content that changes without a component change (CLAUDE.md, "Inhoud die vaak wijzigt").
import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Notices at the top of the home page: holiday closure, who is on call, … One Markdown file per notice;
// the body is the text. Files starting with _ are ignored (see _voorbeeld.md for the format).
const mededelingen = defineCollection({
  loader: glob({ pattern: '[^_]*.md', base: './src/content/mededelingen' }),
  schema: z.object({
    /** First day the notice shows. */
    van: z.coerce.date(),
    /** Last day the notice shows (inclusive). The page hides it in the browser after this day, even without a rebuild. */
    tot: z.coerce.date(),
  }),
});

// Prices, one list in src/content/prijzen.yaml (the format is in its comments). Read by a price section on the site,
// and by Base.astro for structured data (makesOffer, priceRange) and llms.txt.
const prijzen = defineCollection({
  loader: file('src/content/prijzen.yaml'),
  schema: z.object({
    naam: z.string(),
    /** In euro. */
    prijs: z.number().nonnegative(),
    /** A starting price: "vanaf €28". */
    vanaf: z.boolean().default(false),
    /** 'per uur', 'per m²' …; empty = one price. */
    eenheid: z.string().default(''),
    omschrijving: z.string().default(''),
    /** To group the list on the site. */
    groep: z.string().default(''),
    btwInbegrepen: z.boolean().default(true),
    /** Goods rather than a service (a cut of meat, a bottle of wine): offered as a Product in structured data. */
    product: z.boolean().default(false),
  }),
});

export const collections = { mededelingen, prijzen };
