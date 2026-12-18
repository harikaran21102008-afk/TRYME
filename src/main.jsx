import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

const rootEl = document.getElementById('root');
// Query-only views have no matching prerendered document on disk.
const query = new URLSearchParams(window.location.search);
const dynamicView =
  Boolean(query.get('brief')) || query.get('page') === 'workspace';
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

if (
  !dynamicView &&
  rootEl &&
  rootEl.hasChildNodes() &&
  rootEl.innerHTML.trim() !== '<!--ssr-outlet-->'
) {
  hydrateRoot(rootEl, app);
} else if (rootEl) {
  createRoot(rootEl).render(app);
}
