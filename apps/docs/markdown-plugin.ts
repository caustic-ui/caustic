// Serves generated catalog markdown (/guide.md, /grammar.md)
// plus Foundation specs (/foundation/<slug>.md), /principles.md and /design-language.md.
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { buildFoundationMarkdownMap } from './foundation-markdown.ts';

const FILES =
  /^\/(guide\.md|grammar\.md|principles\.md|design-language\.md|foundation\/[\w.-]+\.md)$/;
// A Foundation page asked for as markdown, at its docs URL or its old one.
const FOLDER = /^\/(?:docs\/)?(foundation\/[\w.-]+)$/;

export function catalogMarkdown(contextsDir: string, repoRoot?: string): Plugin {
  const root = repoRoot ?? resolve(contextsDir, '../../../..');
  let extraFiles = buildFoundationMarkdownMap(root);
  let base = '';

  const read = (path: string): string | undefined => {
    const extra = extraFiles.get(path);
    if (extra !== undefined) return extra;
    const file = join(contextsDir, path);
    if (!existsSync(file)) return undefined;
    return readFileSync(file, 'utf8');
  };

  return {
    name: 'caustic-catalog-markdown',
    configResolved(config) {
      base = (config.base ?? '/').replace(/\/+$/, '');
    },
    buildStart() {
      extraFiles = buildFoundationMarkdownMap(root);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = (req.url ?? '/').split('?')[0] ?? '/';
        const url =
          base && (rawUrl === base || rawUrl.startsWith(`${base}/`))
            ? rawUrl.slice(base.length) || '/'
            : rawUrl;
        const wantsMarkdown = /text\/markdown/.test(req.headers.accept ?? '');
        let path: string | undefined;
        if (FILES.test(url)) path = url.slice(1);
        else if (wantsMarkdown && FOLDER.test(url)) path = `${FOLDER.exec(url)?.[1] ?? ''}.md`;
        else if (wantsMarkdown && (url === '/' || url === '/docs')) path = 'grammar.md';
        else if (wantsMarkdown && (url === '/docs/install' || url === '/install'))
          path = 'guide.md';
        else if (wantsMarkdown && (url === '/docs/principles' || url === '/principles'))
          path = 'principles.md';
        else if (wantsMarkdown && (url === '/docs/design-language' || url === '/design-language'))
          path = 'design-language.md';
        else if (wantsMarkdown && (url === '/docs/icons' || url === '/icons'))
          path = 'foundation/icons.md';
        const body = path ? read(path) : undefined;
        if (path === undefined || body === undefined) return next();
        res.setHeader(
          'Content-Type',
          extname(path) === '.md' || wantsMarkdown
            ? 'text/markdown; charset=utf-8'
            : 'text/plain; charset=utf-8',
        );
        res.setHeader('Vary', 'Accept');
        res.end(body);
      });
    },
    generateBundle() {
      const emit = (path: string) => {
        const source = read(path);
        if (source !== undefined) this.emitFile({ type: 'asset', fileName: path, source });
      };
      for (const f of ['guide.md', 'grammar.md']) {
        emit(f);
      }
      for (const f of extraFiles.keys()) {
        emit(f);
      }
    },
  };
}
