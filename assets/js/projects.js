(() => {
  const rootSelector = '[data-projects-root]';
  const langRuntime = window.LudwigLanguage || null;
  const dataPath = '../data/Projects/projects.json';

  const state = {
    data: null,
    activeCategory: 'all',
    expandedIds: new Set(),
    isLoading: true,
    loadError: false,
  };

  let highlightTimer = null;

  const uiText = {
    en: {
      loading: 'Loading projects...',
      loadFailed: 'Unable to load projects data right now.',
      empty: 'No projects found in this category.',
      filterAria: 'Filter projects by category',
      jumpAria: 'Jump to a project',
      prevProjects: 'Scroll projects left',
      nextProjects: 'Scroll projects right',
      featuresHeading: 'Key Features',
      scopeHeading: 'Architecture & Scope',
      showDetails: 'Show details',
      hideDetails: 'Hide details',
    },
    'zh-Hant': {
      loading: '正在載入專案資料...',
      loadFailed: '目前無法載入專案資料。',
      empty: '此分類下暫無專案。',
      filterAria: '依分類篩選專案',
      jumpAria: '快速跳轉至指定專案',
      prevProjects: '向左捲動專案列',
      nextProjects: '向右捲動專案列',
      featuresHeading: '核心特色',
      scopeHeading: '架構與範圍',
      showDetails: '展開細節',
      hideDetails: '收合細節',
    },
    'zh-Hans': {
      loading: '正在载入项目数据...',
      loadFailed: '目前无法载入项目数据。',
      empty: '此分类下暂无项目。',
      filterAria: '按分类筛选项目',
      jumpAria: '快速跳转至指定项目',
      prevProjects: '向左滚动项目栏',
      nextProjects: '向右滚动项目栏',
      featuresHeading: '核心特色',
      scopeHeading: '架构与范围',
      showDetails: '展开详情',
      hideDetails: '收起详情',
    },
  };

  function getLang() {
    if (langRuntime && typeof langRuntime.getCurrentLang === 'function') {
      const l = langRuntime.getCurrentLang();
      if (l === 'zh-Hans' || l === 'zh-CN') return 'zh-Hans';
      if (l === 'zh-Hant' || l === 'zh-TW' || l === 'zh') return 'zh-Hant';
      return 'en';
    }
    const htmlLang = String(document.documentElement.lang || '').toLowerCase();
    if (htmlLang.includes('hans') || htmlLang.includes('cn')) return 'zh-Hans';
    if (htmlLang.includes('hant') || htmlLang.includes('tw')) return 'zh-Hant';
    return 'en';
  }

  function getLocalizedText(obj, lang) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[lang] || obj['en'] || obj['zh-Hant'] || '';
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeRepoUrl(url) {
    const raw = String(url || '').trim();
    if (/^https?:\/\//i.test(raw)) return raw;
    return '';
  }

  function getCategoryCount(items, categoryId) {
    if (categoryId === 'all') return items.length;
    return items.filter((item) => item.category === categoryId).length;
  }

  function getVisibleItems(items) {
    if (state.activeCategory === 'all') return items;
    return items.filter((item) => item.category === state.activeCategory);
  }

  async function fetchProjectsData() {
    try {
      const res = await fetch(dataPath, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      state.data = json;
      state.isLoading = false;
      state.loadError = false;
    } catch (err) {
      console.warn('[projects] Failed to load projects.json:', err);
      state.loadError = true;
      state.isLoading = false;
    }
  }

  function findProjectByAnchor(rawAnchor) {
    const items = state.data && Array.isArray(state.data.items) ? state.data.items : [];
    const anchor = String(rawAnchor || '').trim();
    if (!anchor) return null;

    for (const item of items) {
      if (item.id === anchor) return item;
      if (Array.isArray(item.aliases) && item.aliases.includes(anchor)) return item;
    }

    const lowered = anchor.toLowerCase();
    for (const item of items) {
      if (String(item.id || '').toLowerCase() === lowered) return item;
      if (Array.isArray(item.aliases) && item.aliases.some((a) => String(a || '').toLowerCase() === lowered)) {
        return item;
      }
    }
    return null;
  }

  function syncJumpArrows(container) {
    const nav = container.querySelector('.projects-jump-nav');
    const strip = container.querySelector('.projects-jump-strip');
    const prevBtn = container.querySelector('[data-jump-scroll="prev"]');
    const nextBtn = container.querySelector('[data-jump-scroll="next"]');
    if (!nav || !strip || !prevBtn || !nextBtn) return;

    const canScrollLeft = strip.scrollLeft > 2;
    const canScrollRight = strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 2;
    const hasOverflow = strip.scrollWidth > strip.clientWidth + 2;

    nav.classList.toggle('no-overflow', !hasOverflow);
    prevBtn.disabled = !canScrollLeft;
    nextBtn.disabled = !canScrollRight;
  }

  function renderJumpStrip(container, resetScroll = false) {
    const strip = container.querySelector('.projects-jump-strip');
    if (!strip) return;

    const lang = getLang();
    const items = state.data && Array.isArray(state.data.items) ? state.data.items : [];
    const visibleItems = getVisibleItems(items);

    strip.innerHTML = visibleItems.map((item) => {
      const tagline = getLocalizedText(item.tagline, lang);
      return `
        <a class="project-jump-chip"
           href="#${escapeHtml(item.id)}"
           data-project-jump="${escapeHtml(item.id)}"
           ${tagline ? `title="${escapeHtml(tagline)}"` : ''}>${escapeHtml(item.name)}</a>
      `;
    }).join('');

    if (resetScroll) {
      strip.scrollLeft = 0;
    }

    strip.querySelectorAll('[data-project-jump]').forEach((link) => {
      link.addEventListener('click', () => {
        const targetId = link.getAttribute('data-project-jump') || '';
        const currentHash = window.location.hash.replace(/^#/, '');
        if (targetId && currentHash === targetId) {
          focusHashTarget('smooth');
        }
      });
    });

    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => syncJumpArrows(container));
    } else {
      syncJumpArrows(container);
    }
  }

  function renderList(container) {
    const listEl = container.querySelector('.projects-list');
    if (!listEl) return;

    const lang = getLang();
    const txt = uiText[lang] || uiText.en;
    const items = state.data && Array.isArray(state.data.items) ? state.data.items : [];
    const categories = state.data && Array.isArray(state.data.categories) ? state.data.categories : [];
    const categoryMap = new Map();
    categories.forEach((cat) => categoryMap.set(cat.id, cat));

    const visibleItems = getVisibleItems(items);

    if (visibleItems.length === 0) {
      listEl.innerHTML = `
        <section class="project-section">
          <div class="container">
            <div class="project-card text-center py-4">
              <p class="mb-0">${escapeHtml(txt.empty)}</p>
            </div>
          </div>
        </section>
      `;
      return;
    }

    listEl.innerHTML = visibleItems.map((item) => {
      const isExpanded = state.expandedIds.has(item.id);
      const catObj = categoryMap.get(item.category);
      const catLabel = catObj ? getLocalizedText(catObj.label, lang) : item.category;
      const tagline = getLocalizedText(item.tagline, lang);
      const summary = getLocalizedText(item.summary, lang);
      const repoUrl = safeRepoUrl(item.repo);
      const aliasesHtml = (Array.isArray(item.aliases) ? item.aliases : [])
        .map((alias) => `<span id="${escapeHtml(alias)}" class="project-anchor-alias" aria-hidden="true"></span>`)
        .join('');
      const stackHtml = (Array.isArray(item.stack) ? item.stack : [])
        .map((tech) => `<span class="project-stack-chip">${escapeHtml(tech)}</span>`)
        .join('');
      const featuresHtml = (Array.isArray(item.features) ? item.features : [])
        .map((feat) => `<li>${escapeHtml(getLocalizedText(feat, lang))}</li>`)
        .join('');
      const scopeHtml = (Array.isArray(item.scope) ? item.scope : [])
        .map((sc) => `<li>${escapeHtml(getLocalizedText(sc, lang))}</li>`)
        .join('');

      return `
        <section class="project-section" id="${escapeHtml(item.id)}" data-project-id="${escapeHtml(item.id)}">
          ${aliasesHtml}
          <div class="container">
            <div class="project-card${isExpanded ? ' project-card-expanded' : ''}">
              ${repoUrl ? `
                <a href="${escapeHtml(repoUrl)}"
                   class="contact-item project-card-icon"
                   title="GitHub"
                   aria-label="GitHub: ${escapeHtml(item.name)}"
                   target="_blank"
                   rel="noopener noreferrer">
                  <i class="fab fa-github" aria-hidden="true"></i>
                </a>
              ` : ''}
              <div class="project-card-header">
                <h3>${escapeHtml(item.name)}</h3>
                <span class="project-category-badge">${escapeHtml(catLabel)}</span>
              </div>
              ${tagline ? `<p class="project-tagline">${escapeHtml(tagline)}</p>` : ''}
              ${stackHtml ? `<div class="project-stack-list">${stackHtml}</div>` : ''}
              ${summary ? `<p class="project-summary">${escapeHtml(summary)}</p>` : ''}
              <button type="button"
                      class="project-card-toggle"
                      data-project-toggle="${escapeHtml(item.id)}"
                      aria-expanded="${isExpanded ? 'true' : 'false'}">
                ${escapeHtml(isExpanded ? txt.hideDetails : txt.showDetails)}
              </button>
              <div class="project-card-details">
                <hr>
                <h5>${escapeHtml(txt.featuresHeading)}</h5>
                <ul>${featuresHtml}</ul>
                <h5>${escapeHtml(txt.scopeHeading)}</h5>
                <ul>${scopeHtml}</ul>
              </div>
            </div>
          </div>
        </section>
      `;
    }).join('');

    listEl.querySelectorAll('[data-project-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-project-toggle');
        if (!id) return;
        if (state.expandedIds.has(id)) {
          state.expandedIds.delete(id);
        } else {
          state.expandedIds.add(id);
        }
        renderList(container);
      });
    });
  }

  function syncCategoryPills(container) {
    container.querySelectorAll('[data-project-category]').forEach((btn) => {
      const catId = btn.getAttribute('data-project-category') || 'all';
      const active = catId === state.activeCategory;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function render(container) {
    const lang = getLang();
    const txt = uiText[lang] || uiText.en;

    if (state.isLoading) {
      container.innerHTML = `
        <section class="project-section">
          <div class="container">
            <div class="project-card text-center py-4">
              <div class="spinner-border text-primary spinner-border-sm mb-2" role="status"></div>
              <p class="mb-0">${escapeHtml(txt.loading)}</p>
            </div>
          </div>
        </section>
      `;
      return;
    }

    const items = state.data && Array.isArray(state.data.items) ? state.data.items : [];
    const categories = state.data && Array.isArray(state.data.categories) ? state.data.categories : [];

    if (state.loadError || items.length === 0) {
      container.innerHTML = `
        <section class="project-section">
          <div class="container">
            <div class="project-card text-center py-4">
              <p class="mb-0">${escapeHtml(txt.loadFailed)}</p>
            </div>
          </div>
        </section>
      `;
      return;
    }

    const pillsHtml = categories.map((cat) => {
      const isActive = state.activeCategory === cat.id;
      const label = getLocalizedText(cat.label, lang);
      const count = getCategoryCount(items, cat.id);
      const iconClass = cat.icon || 'fa-solid fa-layer-group';
      return `
        <button type="button"
                class="project-filter-pill${isActive ? ' active' : ''}"
                data-project-category="${escapeHtml(cat.id)}"
                aria-pressed="${isActive ? 'true' : 'false'}">
          <i class="${escapeHtml(iconClass)}" aria-hidden="true"></i>
          <span>${escapeHtml(label)}</span>
          <span class="project-filter-count">${count}</span>
        </button>
      `;
    }).join('');

    container.innerHTML = `
      <section class="projects-controls-section">
        <div class="container">
          <div class="projects-controls-shell">
            <div class="projects-filter-pills" role="group" aria-label="${escapeHtml(txt.filterAria)}">
              ${pillsHtml}
            </div>
            <div class="projects-jump-nav">
              <button type="button"
                      class="projects-jump-arrow"
                      data-jump-scroll="prev"
                      aria-label="${escapeHtml(txt.prevProjects)}"
                      title="${escapeHtml(txt.prevProjects)}"
                      disabled>
                <i class="fa-solid fa-chevron-left" aria-hidden="true"></i>
              </button>
              <nav class="projects-jump-strip" aria-label="${escapeHtml(txt.jumpAria)}"></nav>
              <button type="button"
                      class="projects-jump-arrow"
                      data-jump-scroll="next"
                      aria-label="${escapeHtml(txt.nextProjects)}"
                      title="${escapeHtml(txt.nextProjects)}"
                      disabled>
                <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        </div>
      </section>
      <div class="projects-list"></div>
    `;

    bindControlEvents(container);
    renderJumpStrip(container, true);
    renderList(container);
  }

  function bindControlEvents(container) {
    container.querySelectorAll('[data-project-category]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const catId = btn.getAttribute('data-project-category') || 'all';
        if (catId !== state.activeCategory) {
          state.activeCategory = catId;
          syncCategoryPills(container);
          renderJumpStrip(container, true);
          renderList(container);
        }
      });
    });

    const strip = container.querySelector('.projects-jump-strip');
    if (strip) {
      strip.addEventListener('scroll', () => {
        syncJumpArrows(container);
      }, { passive: true });

      container.querySelectorAll('[data-jump-scroll]').forEach((arrowBtn) => {
        arrowBtn.addEventListener('click', () => {
          const dir = arrowBtn.getAttribute('data-jump-scroll') === 'prev' ? -1 : 1;
          const step = Math.max(200, Math.round(strip.clientWidth * 0.65));
          strip.scrollBy({ left: dir * step, behavior: 'smooth' });
        });
      });
    }
  }

  function focusHashTarget(behavior = 'smooth') {
    const rawHash = window.location.hash.replace(/^#/, '');
    if (!rawHash) return;
    let decoded = rawHash;
    try {
      decoded = decodeURIComponent(rawHash);
    } catch (e) {
      decoded = rawHash;
    }

    const matched = findProjectByAnchor(decoded);
    if (!matched) return;

    const container = document.querySelector(rootSelector);
    if (!container) return;

    if (state.activeCategory !== 'all' && matched.category !== state.activeCategory) {
      state.activeCategory = 'all';
      syncCategoryPills(container);
      renderJumpStrip(container, true);
      renderList(container);
    }

    const sectionEl = container.querySelector(`[data-project-id="${CSS.escape(matched.id)}"]`);
    if (!sectionEl) return;

    sectionEl.scrollIntoView({ behavior, block: 'start' });

    const card = sectionEl.querySelector('.project-card');
    if (card) {
      container.querySelectorAll('.project-card-targeted').forEach((el) => {
        el.classList.remove('project-card-targeted');
      });
      card.classList.add('project-card-targeted');
      if (highlightTimer) clearTimeout(highlightTimer);
      highlightTimer = setTimeout(() => {
        card.classList.remove('project-card-targeted');
      }, 1800);
    }
  }

  async function init() {
    const container = document.querySelector(rootSelector);
    if (!container) return;

    window.addEventListener('resize', () => {
      syncJumpArrows(container);
    });

    render(container);
    await fetchProjectsData();
    render(container);
    focusHashTarget('auto');

    window.addEventListener('hashchange', () => {
      focusHashTarget('smooth');
    });

    if (langRuntime && typeof langRuntime.onLangChange === 'function') {
      langRuntime.onLangChange(() => {
        render(container);
      });
    }

    window.addEventListener('ludwig-language-changed', () => {
      render(container);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
