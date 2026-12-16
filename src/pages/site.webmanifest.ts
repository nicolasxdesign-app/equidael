// Web app manifest: name, colours and the icons that npm run icons made (tools/icons.mjs). Android uses it for the
// home-screen icon and the colour of the browser bar. Linked from Base.astro once the icons exist.
import type { APIRoute } from 'astro';
import { existsSync } from 'node:fs';
import { site } from '../site.config';
import { themeColor } from '../lib/theme';

export const GET: APIRoute = () => {
  const icons = [192, 512]
    .map((size) => `web-app-manifest-${size}x${size}.png`)
    .filter((file) => existsSync(`public/${file}`))
    .flatMap((file) => {
      const sizes = file.match(/(\d+x\d+)/)![1];
      return [
        { src: `/${file}`, sizes, type: 'image/png', purpose: 'any' },
        { src: `/${file}`, sizes, type: 'image/png', purpose: 'maskable' },
      ];
    });
  const manifest = {
    name: site.name,
    short_name: site.shortName || site.name,
    description: site.description,
    start_url: '/',
    display: 'browser',
    background_color: themeColor('canvas'),
    theme_color: themeColor('canvas'),
    icons,
  };
  return new Response(JSON.stringify(manifest, null, 2), {
    headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' },
  });
};
