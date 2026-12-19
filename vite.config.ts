import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

/**
 * The website (home, studio, gallery and chat), served by `npm run dev` straight from `src/`.
 *
 * - `npm run build:site` builds it into `site/` for GitHub Pages: regular files, and the sources a
 *   character download needs only load when someone downloads one.
 * - `npm run build:demo` bundles it into a single self-contained `demo/index.html` that opens with a
 *   double click and works offline. It leaves the downloads out to stay light; its download button
 *   sends you to the website instead.
 */
export default defineConfig(({ mode }) => {
  const site = mode === 'site'
  return {
    root: 'playground',
    base: './',
    plugins: site ? [react()] : [react(), viteSingleFile()],
    define: { __DOWNLOADS__: JSON.stringify(site || mode === 'development') },
    build: {
      outDir: site ? '../site' : '../demo',
      emptyOutDir: true
    }
  }
})
