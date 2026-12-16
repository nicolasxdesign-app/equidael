// Colour tokens from src/styles/theme.css, read at build time, for the places that need a colour value outside CSS:
// theme-color in Base.astro and the web app manifest. theme.css stays the only place where colours are defined.
import { readFileSync } from 'node:fs';

const css = readFileSync('src/styles/theme.css', 'utf8');

/** A colour token by name, e.g. themeColor('canvas') → '#FAFAFA'. */
export function themeColor(name: string): string {
  return css.match(new RegExp(`--color-${name}:\\s*([^;]+);`))?.[1].trim() ?? '';
}
