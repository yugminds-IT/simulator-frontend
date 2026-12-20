import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
// Dev server: rebuilt models (npm run models) reload open pages, so lessons never keep a stale .glb in memory.
// /api goes to simulator/backend (YugMinds sign-in and assigned books).
const api = process.env.SIM_API || 'http://localhost:3100'; // SIM_API=http://localhost:3101 to test against another backend
// public/about/ and the like are their own pages: serve their index.html for /about/, as nginx does live (try_files $uri/),
// instead of Vite's fallback to the app.
const pages = (dir) => (req, _res, next) => {
  const path = req.url.split('?')[0];
  if (/^\/[\w-]+\/?$/.test(path) && existsSync(`${fileURLToPath(new URL(dir, import.meta.url))}${path.replace(/\/?$/, '/')}index.html`)) req.url = path.replace(/\/?$/, '/index.html');
  next();
};
export default {
  server: { proxy: { '/api': api } },
  preview: { proxy: { '/api': api } },
  plugins: [{
    name: 'folder-pages',
    configureServer: (server) => { server.middlewares.use(pages('./public')); },
    configurePreviewServer: (server) => { server.middlewares.use(pages('./dist')); },
  }, {
    name: 'reload-on-model-change',
    handleHotUpdate({ file, server }) {
      if (/\/models\/[^/]+\.(glb|json)$/.test(file)) { server.ws.send({ type: 'full-reload' }); return []; }
    },
  }],
};
