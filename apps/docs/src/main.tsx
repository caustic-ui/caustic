import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './app.tsx';
import { installChunkRecovery } from './chunk-recovery.ts';
import { BASE_URL, currentRoute, pathFor } from './router.ts';
import { loadRoute, locate } from './routes.tsx';

installChunkRecovery();

const container = document.getElementById('root');
if (!container) throw new Error('index.html has no #root element to mount the docs app on');
const root: HTMLElement = container;

// An old URL (a hash route or a path from before the docs moved under /docs) is replaced with the current one here.
const route = currentRoute();

const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

function mount(): void {
  const ssrRoute = root.getAttribute('data-ssr-route');
  const currentPath = pathFor(route).slice(BASE_URL.length);
  if (root.hasChildNodes() && ssrRoute === currentPath) {
    hydrateRoot(root, app);
  } else {
    createRoot(root).render(app);
  }
}

// The page is a lazy chunk. Resolving it before the first render means the client renders what the server
// did, so the prerendered HTML hydrates in place. If the chunk fails, the app mounts and retries.
void loadRoute(locate(route).entry).then(mount, mount);
