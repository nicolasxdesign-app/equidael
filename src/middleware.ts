// "e-mail" never breaks at its hyphen. A browser may end a line after "e-" and put "mail" on the next one, which looks
// broken in a heading, an FAQ question or a narrow column. A non-breaking hyphen (U+2011) is easy to forget, and many
// fonts lack it (Chrome then draws it in a system font). So every visible e-mail word on every page (e-mail, e-mails,
// e-mailadres, E-mail …) gets a span that does not wrap. Only text between tags: attributes, <script> (also the
// structured data), <style>, <title>, <textarea> and <svg> stay as they are. Runs at build time for the static pages.
import { defineMiddleware } from 'astro:middleware';

const RAW = /<(script|style|title|textarea|svg)\b[\s\S]*?<\/\1\s*>/gi;
const TAG = /(<(?:[^>"']|"[^"]*"|'[^']*')*>)/;
const WORD = /\be-mail[\p{L}\p{N}]*/giu;

const wrap = (text: string) => text.replace(WORD, (word) => `<span class="whitespace-nowrap">${word}</span>`);

/** The page with every e-mail word between its tags in a span that does not wrap. */
export function keepEmailWhole(html: string): string {
  const raw: string[] = [];
  const masked = html.replace(RAW, (block) => `\u0000${raw.push(block) - 1}\u0000`);
  // Split on the tags (kept by the capturing group): text and tags take turns, the tags at the odd places.
  const out = masked
    .split(TAG)
    .map((part, index) => (index % 2 ? part : wrap(part)))
    .join('');
  return out.replace(/\u0000(\d+)\u0000/g, (_, index) => raw[Number(index)]);
}

export const onRequest = defineMiddleware(async (_, next) => {
  const response = await next();
  if (!response.headers.get('content-type')?.includes('text/html')) return response;
  const html = keepEmailWhole(await response.text());
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  return new Response(html, { status: response.status, statusText: response.statusText, headers });
});
