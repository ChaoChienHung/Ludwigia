/**
 * Shared paging and text matching for the client-rendered lists (section landings, Toolkit).
 * The page number lives in `?page=`; styles are `.section-pagination*` in shared-09-garden-search.css.
 */
(function (global) {
  'use strict';

  const TEXT = {
    en: { nav: 'Pagination', prev: 'Previous page', next: 'Next page', info: (p, n, total) => `Page ${p} of ${n} · ${total} items` },
    'zh-Hant': { nav: '分頁導覽', prev: '上一頁', next: '下一頁', info: (p, n, total, unit) => `第 ${p} / ${n} 頁 · 共 ${total} ${unit}` },
    'zh-Hans': { nav: '分页导航', prev: '上一页', next: '下一页', info: (p, n, total, unit) => `第 ${p} / ${n} 页 · 共 ${total} ${unit}` },
  };

  /** Cut one page out of `items`; an out-of-range page is clamped. */
  function paginate(items, page, size) {
    const totalPages = Math.max(1, Math.ceil(items.length / size));
    const current = Math.min(Math.max(1, page), totalPages);
    return { page: current, totalPages, items: items.slice((current - 1) * size, current * size) };
  }

  function pageTokens(current, total) {
    if (total <= 7) return Array.from({ length: total }, (_, idx) => idx + 1);
    const pages = new Set([1, total, current - 1, current, current + 1]);
    if (current <= 3) pages.add(2);
    if (current >= total - 2) pages.add(total - 1);
    const sorted = Array.from(pages).filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
    const tokens = [];
    sorted.forEach((p, idx) => {
      if (idx > 0 && p - sorted[idx - 1] > 1) tokens.push('...');
      tokens.push(p);
    });
    return tokens;
  }

  const normalize = (value) => String(value || '').normalize('NFKC').toLowerCase();

  /** True when every whitespace-separated word of `query` appears somewhere in `texts`. */
  function matchesText(texts, query) {
    const haystack = texts.map(normalize).join('\n');
    return normalize(query).split(/\s+/).filter(Boolean).every((word) => haystack.includes(word));
  }

  function readPage() {
    try {
      const raw = Number.parseInt(new URLSearchParams(global.location.search).get('page') || '1', 10);
      return Number.isFinite(raw) && raw > 0 ? raw : 1;
    } catch (_) {
      return 1;
    }
  }

  function syncPage(page) {
    try {
      const url = new URL(global.location.href);
      if (page > 1) url.searchParams.set('page', String(page));
      else url.searchParams.delete('page');
      global.history.replaceState(null, '', url.toString());
    } catch (_) {}
  }

  /** Fill `nav` with page buttons; it hides itself when there is only one page. */
  function renderPagination(nav, { page, totalPages, totalItems, lang, unit, onPage }) {
    const txt = TEXT[lang] || TEXT.en;
    nav.className = 'section-pagination';
    nav.setAttribute('aria-label', txt.nav);
    nav.hidden = totalPages <= 1;
    nav.replaceChildren();
    if (nav.hidden) return;

    const controls = document.createElement('div');
    controls.className = 'section-pagination-controls';
    const button = (className, target) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `section-pagination-btn${className}`;
      btn.addEventListener('click', () => {
        if (target !== page && target >= 1 && target <= totalPages) onPage(target);
      });
      controls.appendChild(btn);
      return btn;
    };
    const arrow = (iconName, label, target) => {
      const btn = button(' section-pagination-arrow', target);
      btn.disabled = target < 1 || target > totalPages;
      btn.setAttribute('aria-label', label);
      btn.innerHTML = `<i class="fa-solid ${iconName}" aria-hidden="true"></i>`;
    };

    arrow('fa-chevron-left', txt.prev, page - 1);
    for (const token of pageTokens(page, totalPages)) {
      if (token === '...') {
        const ellipsis = document.createElement('span');
        ellipsis.className = 'section-pagination-ellipsis';
        ellipsis.textContent = '…';
        ellipsis.setAttribute('aria-hidden', 'true');
        controls.appendChild(ellipsis);
        continue;
      }
      const btn = button(token === page ? ' is-active' : '', token);
      btn.textContent = String(token);
      if (token === page) btn.setAttribute('aria-current', 'page');
    }
    arrow('fa-chevron-right', txt.next, page + 1);

    const info = document.createElement('div');
    info.className = 'section-pagination-info';
    info.textContent = txt.info(page, totalPages, totalItems, unit);
    nav.append(controls, info);
  }

  const api = { matchesText, pageTokens, paginate, readPage, renderPagination, syncPage };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.LudwigListView = api;
})(typeof window !== 'undefined' ? window : globalThis);
