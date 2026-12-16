// Opening hours, from one place for every part of the site that shows them (footer, structured data, llms.txt).
// From site.config.ts (openingHours), or, on a site in the Vexio-portaal, from src/content/portaal/openingsuren.json,
// which the client changes in the portal (CLAUDE.md, "Vexio-portaal"). Format of that file:
//   { "openingsuren": [{ "label": "Maandag tot vrijdag", "days": ["Monday", …], "slots": [{ "opens": "09:00", "closes": "12:30" }, …] }] }
// Every day in exactly one row; closed = "slots": []. The times shown on the site are made from the slots, so the page
// and Google never disagree. A section of a client that shows the hours reads openingHours(locale) from here, never
// site.openingHours.
import type { OpeningHours } from '../site.config';
import { defaultLocale, siteFor, t, type Locale } from '../i18n';
import { veld } from './portaal';

type Day = OpeningHours['days'][number];
export type Slot = { opens: string; closes: string };
export type HoursRow = {
  label: string;
  /** As shown: '9:00 – 12:30, 13:30 – 18:00' or 'Gesloten'. */
  hours: string;
  days: Day[];
  /** 24h times; empty when closed. */
  slots: Slot[];
  /** Attributes for the portal (data-veld): the row as a block, and its label as a text. Empty without the portal. */
  rowVeld: Record<string, string>;
  labelVeld: Record<string, string>;
};

type PortaalRij = { label: string; days: Day[]; slots: Slot[] };
export const HOURS_FILE = 'src/content/portaal/openingsuren.json';
const fromPortal = Object.values(
  import.meta.glob<{ openingsuren: PortaalRij[] }>('../content/portaal/openingsuren.json', { eager: true, import: 'default' }),
)[0]?.openingsuren;

/** True when the hours come from the portal file. */
export const hoursFromPortal = Boolean(fromPortal);

const WEEK: Day[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** What is wrong with hours from the portal file; empty when they are fine. */
export function hoursProblems(rows: PortaalRij[]): string[] {
  const problems: string[] = [];
  const seen = new Map<string, string>();
  rows.forEach((row, i) => {
    const name = `row ${i + 1} (${row.label})`;
    if (!row.label?.trim()) problems.push(`${name}: no label`);
    for (const day of row.days ?? []) {
      if (!WEEK.includes(day)) problems.push(`${name}: "${day}" is not a day (Monday … Sunday)`);
      else if (seen.has(day)) problems.push(`${name}: ${day} is also in ${seen.get(day)}`);
      else seen.set(day, name);
    }
    let previous = '';
    for (const slot of row.slots ?? []) {
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.opens) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.closes))
        problems.push(`${name}: times as 09:00, not ${slot.opens} and ${slot.closes}`);
      else if (slot.opens >= slot.closes) problems.push(`${name}: ${slot.opens} is not before ${slot.closes}`);
      else if (slot.opens < previous) problems.push(`${name}: the slots overlap or are not in order`);
      previous = slot.closes;
    }
  });
  const missing = WEEK.filter((day) => !seen.has(day));
  if (missing.length) problems.push(`${missing.join(', ')} in no row (a closed day: a row with "slots": [])`);
  return problems;
}

// Wrong hours stop the build: a change from the portal then fails its check and cannot go live, instead of telling
// Google or a visitor the wrong time.
if (fromPortal) {
  const problems = hoursProblems(fromPortal);
  if (problems.length) throw new Error(`${HOURS_FILE}: ${problems.join('; ')}`);
}

/** '09:00' → '9:00'. */
const time = (value: string) => value.replace(/^0(\d)/, '$1');
const slotsText = (slots: Slot[], locale: Locale) =>
  slots.length ? slots.map((slot) => `${time(slot.opens)} – ${time(slot.closes)}`).join(', ') : t(locale).closed;

/** A label in another language, from the days: 'lundi – vendredi', 'samedi, dimanche'. */
function dayLabel(days: Day[], locale: Locale): string {
  const name = (day: Day) => new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(new Date(Date.UTC(2024, 0, 1 + WEEK.indexOf(day))));
  const sorted = [...days].sort((a, b) => WEEK.indexOf(a) - WEEK.indexOf(b));
  const consecutive = sorted.every((day, i) => i === 0 || WEEK.indexOf(day) === WEEK.indexOf(sorted[i - 1]) + 1);
  const label = sorted.length > 2 && consecutive ? `${name(sorted[0])} – ${name(sorted.at(-1)!)}` : sorted.map(name).join(', ');
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** The opening hours in a language. */
export function openingHours(locale: Locale = defaultLocale): HoursRow[] {
  if (!fromPortal) {
    return siteFor(locale).openingHours.map((row) => ({
      label: row.label,
      hours: row.hours,
      days: row.days,
      slots: row.opens && row.closes ? [{ opens: row.opens, closes: row.closes }] : [],
      rowVeld: {},
      labelVeld: {},
    }));
  }
  // Another language: the label of its translation (site.translations) when that row has the same days, otherwise
  // one made from the days. The times always come from the portal file.
  const translated = locale === defaultLocale ? [] : siteFor(locale).openingHours;
  return fromPortal.map((row, i) => {
    const own = locale === defaultLocale;
    const same = translated.find((other) => other.days.join() === row.days.join());
    return {
      label: own ? row.label : (same?.label ?? dayLabel(row.days, locale)),
      hours: slotsText(row.slots, locale),
      days: row.days,
      slots: row.slots,
      rowVeld: veld(`${HOURS_FILE}#openingsuren.${i}`, `Openingsuren: ${row.label}`, true),
      labelVeld: own ? veld(`${HOURS_FILE}#openingsuren.${i}.label`, 'Dagen in de openingsuren') : {},
    };
  });
}

/** For Google (schema.org): one specification per time slot; closed rows are left out. */
export function hoursSpecification() {
  return openingHours().flatMap((row) =>
    row.days.length ? row.slots.map((slot) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: row.days, opens: slot.opens, closes: slot.closes })) : [],
  );
}
