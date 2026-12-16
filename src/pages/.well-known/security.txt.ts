// /.well-known/security.txt (RFC 9116): where a researcher reports a vulnerability. Vexio maintains the site, so
// the contact is Vexio. Expires is rebuilt with every deploy (just under a year ahead), so it never goes stale.
import type { APIRoute } from 'astro';

const CONTACT = 'mailto:nicolas@vexio.be';

export const GET: APIRoute = ({ site: base }) => {
  const expires = new Date(Date.now() + 330 * 24 * 60 * 60 * 1000).toISOString().replace(/\.\d{3}Z$/, 'Z');
  const lines = [
    `Contact: ${CONTACT}`,
    `Expires: ${expires}`,
    'Preferred-Languages: nl, en',
    `Canonical: ${new URL('/.well-known/security.txt', base)}`,
  ];
  return new Response(`${lines.join('\n')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
