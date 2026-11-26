import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'fs';
import path from 'path';

// Dev middleware to serve built sub-apps under /books/* when running `npm run dev`
function serveBuiltBooksInDev() {
  const mimeTypes: Record<string, string> = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.json': 'application/json',
  };

  return {
    name: 'serve-built-books-in-dev',
    configureServer(server: { middlewares: { use: (fn: (req: any, res: any, next: () => void) => void) => void } }) {
      server.middlewares.use((req, res, next) => {
        const urlPath = (req.url || '').split('?')[0];
        if (!urlPath.startsWith('/books/') && !urlPath.startsWith('/labs/')) return next();

        let relPath = urlPath.replace(/^\/+/, '');
        let filePath = path.resolve(import.meta.dirname, 'dist', relPath);

        if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
          if (!urlPath.endsWith('/')) {
            const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
            res.statusCode = 302;
            res.setHeader('Location', `${urlPath}/${qs}`);
            res.end();
            return;
          }
          filePath = path.join(filePath, 'index.html');
        }

        if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
          const ext = path.extname(filePath).toLowerCase();
          res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
          fs.createReadStream(filePath).pipe(res);
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), serveBuiltBooksInDev()],
  server: {
    port: 5170,
    strictPort: false,
  },
});
