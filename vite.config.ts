import { defineConfig } from 'vite';

/**
 * Vite configuration.
 *
 * `base` matters for GitHub Pages: the site is served from
 * https://<user>.github.io/<repo>/ , so in production every asset URL has to be
 * prefixed with the repository name. Locally (dev / preview) we serve from root.
 *
 * The repository name can be overridden with the GITHUB_PAGES_BASE env var,
 * which the deploy workflow sets automatically from the repo it runs in — so
 * this keeps working even if the repository is renamed or forked.
 */
export default defineConfig(({ command }) => {
  const base =
    command === 'build'
      ? process.env.GITHUB_PAGES_BASE ?? '/aurora/'
      : '/';

  return {
    base,
    build: {
      target: 'es2021',
      outDir: 'dist',
      sourcemap: true,
    },
    server: {
      host: true,
      port: 5173,
      open: false,
    },
    preview: {
      port: 4173,
    },
  };
});
