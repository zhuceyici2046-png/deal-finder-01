// DealHound's rendering: filter, sort and draw the deal list, plus one
// detail view per deal on a hash route (#/deal/<id>). Everything runs
// client-side from the data in data.js; nothing is fetched.

import { DEALS, CATEGORIES, STORES, VERDICTS, discountOf, savedOf } from './data.js';

export function money(n) {
  return '$' + n.toFixed(2).replace(/\.00$/, '');
}

export function verdictBadge(deal) {
  const v = VERDICTS[deal.verdict];
  return `<span class="verdict verdict-${deal.verdict}" title="${v.hint}">${v.label}</span>`;
}

function cardHtml(deal) {
  const off = discountOf(deal);
  const saved = savedOf(deal);
  const lowest = deal.lowestYet
    ? '<span class="lowest-flag">Lowest price yet</span>'
    : '';
  const also = deal.alsoAt ? `<p class="deal-also">${deal.alsoAt}</p>` : '';
  return `<article class="deal-card${deal.lowestYet ? ' lowest' : ''}">
    <div class="deal-top">
      <span class="deal-cat">${deal.category}</span>
      <span class="deal-store">${deal.store}</span>
    </div>
    <h3 class="deal-name"><a href="#/deal/${deal.id}">${deal.name}</a></h3>
    <div class="deal-prices">
      <span class="sale-price">${money(deal.sale)}</span>
      <span class="usual-price">${money(deal.usual)}</span>
      <span class="off-badge">${off}% off</span>
    </div>
    <p class="save-line">You save ${money(saved)}</p>
    ${verdictBadge(deal)}
    ${lowest}
    <p class="deal-evidence">${deal.evidence}</p>
    <p class="deal-meta">Checked ${deal.checked} &middot; ${deal.source} &middot; ${deal.ends}</p>
    ${also}
    <div class="deal-actions">
      <a class="store-link" href="${deal.url}" target="_blank" rel="noopener">View at ${deal.store} &rarr;</a>
      <a class="details-link" href="#/deal/${deal.id}">Details</a>
    </div>
  </article>`;
}

function detailHtml(deal) {
  const off = discountOf(deal);
  const saved = savedOf(deal);
  const v = VERDICTS[deal.verdict];
  const lowest = deal.lowestYet
    ? '<p><span class="lowest-flag">Lowest price yet</span></p>'
    : '';
  const also = deal.alsoAt ? `<p class="deal-also">${deal.alsoAt}</p>` : '';
  return `<a class="back-link" href="#/">&larr; All deals</a>
  <h2>${deal.name}</h2>
  <p class="detail-sub">${deal.category} &middot; ${deal.store}</p>
  <div class="detail-prices">
    <span class="sale-price">${money(deal.sale)}</span>
    <span class="usual-price">${money(deal.usual)}</span>
    <span class="off-badge">${off}% off</span>
  </div>
  <p class="save-line">You save ${money(saved)} off the store&rsquo;s usual price of ${money(deal.usual)}.</p>
  <p>${verdictBadge(deal)} <span class="deal-meta">${v.hint}.</span></p>
  ${lowest}
  <p class="detail-evidence">${deal.evidence}</p>
  <p class="detail-meta">Checked ${deal.checked} &middot; Source: ${deal.source} &middot; ${deal.ends}</p>
  ${also}
  <div class="detail-actions">
    <a class="store-link" href="${deal.url}" target="_blank" rel="noopener">View at ${deal.store} &rarr;</a>
    <a class="details-link" href="#/">Back to all deals</a>
  </div>`;
}

export function applyFilters(deals, state) {
  const q = state.search.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All' && d.store !== state.store) return false;
    if (state.strongOnly && d.verdict !== 'strong') return false;
    const off = discountOf(d);
    if (state.discount === -1 && off >= 10) return false;
    if (state.discount > 0 && off < state.discount) return false;
    if (q && !(d.name + ' ' + d.store + ' ' + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    discount: (a, b) => discountOf(b) - discountOf(a),
    saved: (a, b) => savedOf(b) - savedOf(a),
    'price-asc': (a, b) => a.sale - b.sale,
    'price-desc': (a, b) => b.sale - a.sale,
  };
  return out.sort(by[state.sort] || by.discount);
}

export function renderStats() {
  const totalSaved = DEALS.reduce((s, d) => s + savedOf(d), 0);
  const avg = DEALS.reduce((s, d) => s + discountOf(d), 0) / DEALS.length;
  document.getElementById('stat-count').textContent = String(DEALS.length);
  document.getElementById('stat-stores').textContent = String(
    new Set(DEALS.map((d) => d.store)).size,
  );
  document.getElementById('stat-avg').textContent = Math.round(avg) + '%';
  document.getElementById('stat-saved').textContent = money(totalSaved);
}

export function renderList(state) {
  const grid = document.getElementById('deal-grid');
  const detail = document.getElementById('detail');
  const line = document.getElementById('result-line');
  const match = location.hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) {
    const deal = DEALS.find((d) => d.id === match[1]);
    if (deal) {
      grid.hidden = true;
      line.hidden = true;
      detail.hidden = false;
      detail.innerHTML = detailHtml(deal);
      document.title = `${deal.name} — ${money(deal.sale)} at ${deal.store} | DealHound`;
      window.scrollTo(0, 0);
      return;
    }
  }
  document.title = 'DealHound — Black Friday 2026, every price checked';
  grid.hidden = false;
  line.hidden = false;
  detail.hidden = true;
  const shown = applyFilters(DEALS, state);
  line.textContent =
    shown.length === DEALS.length
      ? `Showing all ${DEALS.length} deals, sorted by ${state.sort === 'discount' ? 'biggest discount' : state.sort === 'saved' ? 'most dollars saved' : state.sort === 'price-asc' ? 'lowest price' : 'highest price'}.`
      : `Showing ${shown.length} of ${DEALS.length} deals.`;
  grid.innerHTML = shown.length
    ? shown.map(cardHtml).join('')
    : '<p class="empty">No deals match those filters. Loosen the discount or clear the search.</p>';
}

export function buildControls(state, onChange) {
  const cats = document.getElementById('categories');
  cats.innerHTML = CATEGORIES.map(
    (c) =>
      `<button type="button" class="chip" data-category="${c}" aria-pressed="${c === state.category}">${c}</button>`,
  ).join('');
  cats.addEventListener('click', (e) => {
    const b = e.target.closest('[data-category]');
    if (!b) return;
    state.category = b.dataset.category;
    cats.querySelectorAll('.chip').forEach((x) =>
      x.setAttribute('aria-pressed', String(x === b)),
    );
    onChange();
  });

  const storeSel = document.getElementById('store');
  storeSel.innerHTML = STORES.map((s) => `<option value="${s}">${s === 'All' ? 'All stores' : s}</option>`).join('');
  storeSel.addEventListener('change', () => {
    state.store = storeSel.value;
    onChange();
  });

  document.getElementById('discount').addEventListener('change', (e) => {
    state.discount = Number(e.target.value);
    onChange();
  });
  document.getElementById('sort').addEventListener('change', (e) => {
    state.sort = e.target.value;
    onChange();
  });
  document.getElementById('search').addEventListener('input', (e) => {
    state.search = e.target.value;
    onChange();
  });
  document.getElementById('strong-only').addEventListener('change', (e) => {
    state.strongOnly = e.target.checked;
    onChange();
  });
}
