// DealHound boot: build the controls, render the list, and re-render
// whenever the hash route (list or one deal) or a filter changes.

import { renderStats, renderList, buildControls } from './render.js';

const state = {
  search: '',
  category: 'All',
  store: 'All',
  discount: 0,
  sort: 'discount',
  strongOnly: false,
};

renderStats();
buildControls(state, () => renderList(state));
renderList(state);

window.addEventListener('hashchange', () => renderList(state));

// Screenshot harness hook: the page is ready once the grid has rendered.
window.__shotReady = true;
