// A phone number for site.config.ts: the label as written, with non-breaking spaces so it never breaks over two
// lines ("0470 / 12 34 56" stayed apart on a phone), and the tel: link built from it. Belgian numbers (0…) get +32.
const NBSP = ' ';

/** '0470 / 12 34 56' → '+32470123456'; '+31 …' and '0031 …' keep their country code. */
function international(number: string) {
  const digits = number.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) return digits;
  if (digits.startsWith('00')) return `+${digits.slice(2)}`;
  return `+32${digits.replace(/^0/, '')}`;
}

/** Non-breaking spaces, so the number stays on one line. */
export const keepTogether = (number: string) => number.trim().replace(/\s+/g, NBSP);

/** phone('') = no number on the site: label and href stay empty, and structured data and llms.txt leave it out. */
export function phone(label: string, href?: string) {
  if (!label.trim()) return { label: '', href: '' };
  return { label: keepTogether(label), href: href ?? `tel:${international(label)}` };
}

/** WhatsApp chat link for a number as the business writes it: https://wa.me/32493031099. */
export const whatsappHref = (number: string) => `https://wa.me/${international(number).slice(1)}`;

/** The label with ordinary spaces, for plain text files (llms.txt). */
export const plainPhone = (label: string) => label.replaceAll(NBSP, ' ');
