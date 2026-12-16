// robots.txt: everything open to search engines, AI search always allowed, AI training per site.config.ts
// (aiTraining). In demo mode every AI crawler is shut out: a proposal for a business that has not hired us yet must
// not end up in an AI answer. Search engines may still crawl it to see the noindex on every page.
import type { APIRoute } from 'astro';
import { site } from '../site.config';

// They fetch a page to answer a question, and link to it in the answer.
const AI_SEARCH = ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'Claude-SearchBot', 'Claude-User'];
// They collect text to train models.
const AI_TRAINING = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'meta-externalagent'];

const group = (agents: string[], rule: string) => `${agents.map((agent) => `User-agent: ${agent}`).join('\n')}\n${rule}\n`;

export const GET: APIRoute = ({ site: base }) => {
  const lines = [
    'User-agent: *\nAllow: /\n',
    site.demo
      ? `# Demo: not the official website of ${site.name}. Kept out of AI answers.\n${group([...AI_SEARCH, ...AI_TRAINING], 'Disallow: /')}`
      : [
          `# AI search: reads a page to answer a question and links to it.\n${group(AI_SEARCH, 'Allow: /')}`,
          `# AI training.\n${group(AI_TRAINING, site.aiTraining ? 'Allow: /' : 'Disallow: /')}`,
        ].join('\n'),
    `Sitemap: ${new URL('/sitemap-index.xml', base)}\n`,
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
