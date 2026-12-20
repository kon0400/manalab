import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/** Allow built dist/index.html to work both over HTTP and direct file:// open */
function fileProtocolFriendlyHtml(): Plugin {
  return {
    name: 'file-protocol-friendly-html',
    enforce: 'post',
    transformIndexHtml(html) {
      return html
        .replace(
          /<script type="module" crossorigin src="([^"]+)"><\/script>/g,
          '<script defer src="$1"></script>'
        )
        .replace(
          /<link rel="stylesheet" crossorigin href="([^"]+)">/g,
          '<link rel="stylesheet" href="$1">'
        )
        .replace(
          /<link rel="manifest" href="[^"]*"\s*\/?>/g,
          '<link rel="manifest" href="../manifest.json" />'
        );
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), fileProtocolFriendlyHtml()],
  build: {
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
      },
    },
  },
  server: {
    port: 5173,
    host: true,
  },
});
