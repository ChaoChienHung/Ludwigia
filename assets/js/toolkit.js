(() => {
  const rootSelector = '[data-toolkit-root]';
  const langRuntime = window.LudwigLanguage || null;
  const listView = window.LudwigListView;
  const PAGE_SIZE = 12;

  const cipherText = {
    en: {
      kicker: 'Labs · Spellbook',
      title: 'Grimoire',
      intro: 'A collection of prompts, skills, patterns, and references. Organized into copy-ready text and structured file/folder artifacts.',
      summaryKicker: 'Tome overview',
      summaryTitle: 'Everything bound in this book',
      summaryCaption: 'Pick a kind or a school to narrow the pages.',
      totalLabel: 'entries',
      totalSub: 'in the toolkit',
      prompt: 'Incantations',
      promptOne: 'Incantation · Prompt',
      promptDesc: (n) => `${n} prompts to paste and cast.`,
      skill: 'Spells',
      skillOne: 'Spell · Skill',
      skillDesc: (n) => `${n} skills for agents to follow.`,
      template: 'Patterns', templateOne: 'Pattern · Template', templateDesc: (n) => `${n} reusable templates.`,
      blueprint: 'Blueprints', blueprintOne: 'Blueprint', blueprintDesc: (n) => `${n} reusable feature${n === 1 ? '' : 's'}.`,
      reference: 'Reference',
      schools: 'Schools',
      all: 'All',
      formatLabel: 'Format',
      formats: { text: 'Text', artifact: 'Artifact', archived: 'Sealed' },
      formatExplain: {
        text: (isLangSet) => isLangSet
          ? 'Plain text with language tabs. Switch language and copy directly.'
          : 'Plain text. Copy and paste directly.',
        artifactFolder: (n) => `File/folder artifact (${n} ${n === 1 ? 'file' : 'files'}). Browse the structure or download as a ZIP.`,
        artifactFile: () => 'Single-file artifact. Browse, copy, or download into your project.',
        archived: () => 'Archived for reference only.',
      },
      note: 'Two formats: Text (copy-ready prompts) and Artifact (files or folders with a browsable structure).',
      open: 'Open',
      close: 'Close',
      referenceLabel: 'Reference',
      lastTested: 'Last tested',
      school: 'School',
      replacedBy: 'Use instead',
      copy: 'Copy text',
      copyPrompt: 'Copy prompt', promptCopied: 'Copied. Paste it into any AI.', promptOmitted: (n) => `Copied, without ${n} ${n === 1 ? 'file' : 'files'} that can only be downloaded.`,
      copied: 'Copied',
      copiedToast: 'Copied full text to clipboard',
      copyFailed: 'Copy failed',
      binaryNotice: 'Binary file: download it to open.', download: 'Download file', downloadBundle: 'Download folder (.zip)', downloading: 'Preparing…', downloadFailed: 'Download failed',
      source: 'View raw file',
      fileTree: 'Files', filesCount: (n) => (n === 1 ? '1 file' : `${n} files`),
      loading: 'Turning the pages...',
      loadFailed: 'The toolkit could not be opened right now.',
      bodyFailed: 'This page could not be read right now.',
      searchPlaceholder: 'Search the pages by name or summary...',
      resultCount: (n) => `${n} ${n === 1 ? 'entry' : 'entries'}`,
      empty: 'No pages match this filter.',
      back: 'Back to Labs',
    },
    'zh-Hant': {
      kicker: 'Labs · 魔導書',
      title: '魔導書',
      intro: '收錄咒語（Prompt）、法術（Skill）、範本與腳本，統一區分為可直接複製的純文字與具目錄結構的 Artifact。',
      summaryKicker: '魔導書總覽',
      summaryTitle: '書中收錄的一切',
      summaryCaption: '選擇類型或流派，縮小要翻閱的範圍。',
      totalLabel: '則',
      totalSub: '收錄於魔導書',
      prompt: '咒語',
      promptOne: '咒語 · Prompt',
      promptDesc: (n) => `${n} 則可直接複製使用的 Prompt。`,
      skill: '法術',
      skillOne: '法術 · Skill',
      skillDesc: (n) => `${n} 個給 Agent 遵循的 Skill。`,
      template: '範本', templateOne: '範本 · Template', templateDesc: (n) => `${n} 份可重用範本。`,
      blueprint: '藍圖', blueprintOne: '藍圖 · Blueprint', blueprintDesc: (n) => `${n} 份可重用功能。`,
      reference: '參考資料',
      schools: '流派',
      all: '全部',
      formatLabel: '格式',
      formats: { text: '純文字', artifact: 'Artifact', archived: '已封印' },
      formatExplain: {
        text: (isLangSet) => isLangSet
          ? '純文字格式，支援多語言切換，可直接複製使用。'
          : '純文字格式，可直接複製貼上使用。',
        artifactFolder: (n) => `Artifact 資料夾結構（共 ${n} 個檔案），可瀏覽目錄或整包下載 ZIP。`,
        artifactFile: () => 'Artifact 單一檔案，可直接複製或下載放進專案。',
        archived: () => '已封存，僅供參考。',
      },
      note: '資源分為兩種格式：純文字（可直接複製使用）與 Artifact（含檔案／資料夾結構，可瀏覽與下載）。',
      open: '翻開',
      close: '闔上',
      referenceLabel: 'Reference',
      lastTested: '最後試煉',
      school: '流派',
      replacedBy: '改用',
      copy: '複製全文',
      copyPrompt: '複製 Prompt', promptCopied: '已複製，貼到任何 AI 就能用', promptOmitted: (n) => `已複製；有 ${n} 個檔案要另外下載`,
      copied: '已複製',
      copiedToast: '已複製全文',
      copyFailed: '複製失敗',
      binaryNotice: '此為二進位檔案，請下載後開啟。', download: '下載檔案', downloadBundle: '下載資料夾（.zip）', downloading: '準備中…', downloadFailed: '下載失敗',
      source: '查看原始檔',
      fileTree: '檔案', filesCount: (n) => `${n} 個檔案`,
      loading: '正在翻頁...',
      loadFailed: '目前無法翻開魔導書。',
      bodyFailed: '目前無法讀取這一頁。',
      searchPlaceholder: '搜尋書頁名稱與摘要...',
      resultCount: (n) => `${n} 項`,
      empty: '沒有符合篩選條件的頁面。',
      back: '回到 Labs',
    },
    'zh-Hans': {
      kicker: 'Labs · 魔导书',
      title: '魔导书',
      intro: '收录咒语（Prompt）、法术（Skill）、模板与脚本，统一区分为可直接复制的纯文本与具目录结构的 Artifact。',
      summaryKicker: '魔导书总览',
      summaryTitle: '书中收录的一切',
      summaryCaption: '选择类型或流派，缩小要翻阅的范围。',
      totalLabel: '则',
      totalSub: '收录于魔导书',
      prompt: '咒语',
      promptOne: '咒语 · Prompt',
      promptDesc: (n) => `${n} 则可直接复制使用的 Prompt。`,
      skill: '法术',
      skillOne: '法术 · Skill',
      skillDesc: (n) => `${n} 个给 Agent 遵循的 Skill。`,
      template: '模板', templateOne: '模板 · Template', templateDesc: (n) => `${n} 份可复用模板。`,
      blueprint: '蓝图', blueprintOne: '蓝图 · Blueprint', blueprintDesc: (n) => `${n} 份可复用功能。`,
      reference: '参考资料',
      schools: '流派',
      all: '全部',
      formatLabel: '格式',
      formats: { text: '纯文本', artifact: 'Artifact', archived: '已封印' },
      formatExplain: {
        text: (isLangSet) => isLangSet
          ? '纯文本格式，支持多语言切换，可直接复制使用。'
          : '纯文本格式，可直接复制粘贴使用。',
        artifactFolder: (n) => `Artifact 文件夹结构（共 ${n} 个文件），可浏览目录或整包下载 ZIP。`,
        artifactFile: () => 'Artifact 单一文件，可直接复制或下载放进项目。',
        archived: () => '已归档，仅供参考。',
      },
      note: '资源分为两种格式：纯文本（可直接复制使用）与 Artifact（含文件／文件夹结构，可浏览与下载）。',
      open: '翻开',
      close: '合上',
      referenceLabel: 'Reference',
      lastTested: '最后试炼',
      school: '流派',
      replacedBy: '改用',
      copy: '复制全文',
      copyPrompt: '复制 Prompt', promptCopied: '已复制，粘贴到任何 AI 就能用', promptOmitted: (n) => `已复制；有 ${n} 个文件要另外下载`,
      copied: '已复制',
      copiedToast: '已复制全文',
      copyFailed: '复制失败',
      binaryNotice: '此为二进制文件，请下载后打开。', download: '下载文件', downloadBundle: '下载文件夹（.zip）', downloading: '准备中…', downloadFailed: '下载失败',
      source: '查看原始文件',
      fileTree: '文件', filesCount: (n) => `${n} 个文件`,
      loading: '正在翻页...',
      loadFailed: '目前无法翻开魔导书。',
      bodyFailed: '目前无法读取这一页。',
      searchPlaceholder: '搜索书页名称与摘要...',
      resultCount: (n) => `${n} 项`,
      empty: '没有符合筛选条件的页面。',
      back: '回到 Labs',
    },
  };

  const neutralText = {
    en: {
      ...cipherText.en,
      kicker: 'Labs · Resources', title: 'Toolkit',
      intro: 'Templates, blueprints, prompts and skills I use or recommend. Organized into copy-ready text and structured file/folder artifacts.',
      summaryKicker: 'Resource overview', summaryTitle: 'Browse the toolkit',
      summaryCaption: 'Choose a type and a purpose to narrow the collection.', totalSub: 'in this toolkit',
      prompt: 'Prompts', promptOne: 'Prompt', promptDesc: (n) => `${n} prompts for specific tasks.`,
      skill: 'Skills', skillOne: 'Skill', skillDesc: (n) => `${n} agent workflows.`,
      template: 'Templates', templateOne: 'Template', blueprint: 'Blueprints', blueprintOne: 'Blueprint',
      schools: 'Purpose', school: 'Purpose',
      formats: { text: 'Text', artifact: 'Artifact', archived: 'Archived' },
      open: 'Open', close: 'Close',
      lastTested: 'Last tested', loading: 'Loading resource...',
      loadFailed: 'Resources are unavailable right now.', bodyFailed: 'This resource could not be loaded.',
      searchPlaceholder: 'Search by name or summary...',
      empty: 'No resources match these filters.',
    },
    'zh-Hant': {
      ...cipherText['zh-Hant'],
      kicker: 'Labs · 資源', title: '工具庫',
      intro: '收錄可重用範本、藍圖、Prompt 與 Skill。依種類與用途篩選，區分為純文字與 Artifact 兩類格式。',
      summaryKicker: '資源總覽', summaryTitle: '瀏覽工具庫',
      summaryCaption: '依種類與用途縮小範圍。', totalSub: '收錄於工具庫',
      prompt: 'Prompt', promptOne: 'Prompt', promptDesc: (n) => `${n} 則實用 Prompt。`,
      skill: 'Skill', skillOne: 'Skill', skillDesc: (n) => `${n} 份 Agent 工作流。`,
      template: '範本', templateOne: '範本 · Template', blueprint: '藍圖', blueprintOne: '藍圖 · Blueprint',
      schools: '用途', school: '用途',
      formats: { text: '純文字', artifact: 'Artifact', archived: '已封存' },
      open: '展開', close: '收起',
      lastTested: '最後驗證', loading: '正在載入資源...',
      loadFailed: '目前無法載入資源。', bodyFailed: '目前無法讀取此資源。',
      searchPlaceholder: '搜尋名稱與摘要...',
      empty: '沒有符合篩選條件的資源。',
    },
    'zh-Hans': {
      ...cipherText['zh-Hans'],
      kicker: 'Labs · 资源', title: '工具库',
      intro: '收录可复用模板、蓝图、Prompt 与 Skill。按种类与用途筛选，区分为纯文本与 Artifact 两类格式。',
      summaryKicker: '资源总览', summaryTitle: '浏览工具库',
      summaryCaption: '按种类与用途缩小范围。', totalSub: '收录于工具库',
      prompt: 'Prompt', promptOne: 'Prompt', promptDesc: (n) => `${n} 则实用 Prompt。`,
      skill: 'Skill', skillOne: 'Skill', skillDesc: (n) => `${n} 份 Agent 工作流。`,
      template: '模板', templateOne: '模板 · Template', blueprint: '蓝图', blueprintOne: '蓝图 · Blueprint',
      schools: '用途', school: '用途',
      formats: { text: '纯文本', artifact: 'Artifact', archived: '已归档' },
      open: '展开', close: '收起',
      lastTested: '最后验证', loading: '正在载入资源...',
      loadFailed: '目前无法载入资源。', bodyFailed: '目前无法读取此资源。',
      searchPlaceholder: '搜索名称与摘要...',
      empty: '没有符合筛选条件的资源。',
    },
  };

  const KIND_ICONS = { prompt: 'fa-solid fa-terminal', skill: 'fa-solid fa-list-check', template: 'fa-regular fa-file-lines', blueprint: 'fa-solid fa-compass-drafting' };
  const ARCHIVED_ICON = 'fa-solid fa-box-archive';

  const state = {
    data: null,
    loadError: false,
    kind: 'all',
    school: 'all',
    query: '',
    page: listView.readPage(),
    openId: null,
    bodies: new Map(),
  };

  let root = null;
  let basePath = '';

  function getLang() {
    const raw = langRuntime && typeof langRuntime.getCurrentLang === 'function'
      ? langRuntime.getCurrentLang()
      : String(document.documentElement.lang || '');
    const l = String(raw || '').toLowerCase();
    if (l.includes('hans') || l === 'zh-cn') return 'zh-Hans';
    if (l.startsWith('zh')) return 'zh-Hant';
    return 'en';
  }

  const isCipher = () => Boolean(window.LudwigCipherMode && window.LudwigCipherMode.isEnabled());
  const t = () => (isCipher() ? cipherText : neutralText)[getLang()] || neutralText.en;

  function localized(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[getLang()] || obj['zh-Hant'] || obj.en || '';
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function icon(className) {
    const i = el('i', className);
    i.setAttribute('aria-hidden', 'true');
    return i;
  }

  function showToast(message, isError = false) {
    let toast = document.getElementById('toolkit-toast');
    if (!toast) {
      toast = el('div', 'toolkit-toast');
      toast.id = 'toolkit-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      const iconWrap = el('span', 'toolkit-toast__icon');
      iconWrap.appendChild(icon('fa-solid fa-check'));
      const textEl = el('span', 'toolkit-toast__text');
      toast.appendChild(iconWrap);
      toast.appendChild(textEl);
      document.body.appendChild(toast);
    }
    const iconEl = toast.querySelector('.toolkit-toast__icon i');
    const textEl = toast.querySelector('.toolkit-toast__text');
    if (iconEl) iconEl.className = isError ? 'fa-solid fa-triangle-exclamation' : 'fa-solid fa-check';
    if (textEl) textEl.textContent = String(message || '');
    toast.classList.toggle('is-error', Boolean(isError));
    toast.classList.add('is-visible');
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2400);
  }

  function resolveFormat(item, files) {
    if (item.format === 'text' || item.format === 'artifact') return item.format;
    const isLanguageSet = files.length > 1 && files.every((f) => f.lang);
    return ['skill', 'template', 'blueprint'].includes(item.kind) || (files.length > 1 && !isLanguageSet)
      ? 'artifact'
      : 'text';
  }

  function hasFolderBundle(item, files, format) {
    return format === 'artifact' && (
      item.kind === 'skill' ||
      Boolean(item.root_folder) ||
      files.length > 1 ||
      files.some((f) => f.label.includes('/'))
    );
  }

  const items = () => (state.data && Array.isArray(state.data.items) ? state.data.items : []);
  const categories = () => (state.data && Array.isArray(state.data.categories) ? state.data.categories : []);
  const findItem = (id) => items().find((item) => item.id === id) || null;

  function renderHeader() {
    const txt = t();
    root.querySelector('[data-toolkit-kicker]').textContent = txt.kicker;
    root.querySelector('[data-toolkit-title]').textContent = txt.title;
    root.querySelector('[data-toolkit-intro]').textContent = txt.intro;
    root.querySelector('[data-toolkit-summary-kicker]').textContent = txt.summaryKicker;
    root.querySelector('[data-toolkit-summary-title]').textContent = txt.summaryTitle;
    root.querySelector('[data-toolkit-summary-caption]').textContent = txt.summaryCaption;
    root.querySelector('[data-toolkit-total-label]').textContent = txt.totalLabel;
    root.querySelector('[data-toolkit-total-sub]').textContent = txt.totalSub;
    root.querySelector('[data-toolkit-schools-title]').textContent = txt.schools;
    root.querySelector('[data-toolkit-back]').textContent = txt.back;
    const search = root.querySelector('[data-toolkit-search]');
    search.placeholder = txt.searchPlaceholder;
    search.setAttribute('aria-label', txt.searchPlaceholder.replace('...', ''));
    document.title = `${txt.title} — Labs — Ludwig`;
  }

  function statTile({ iconClass, title, desc, active, onClick }) {
    const tile = el(onClick ? 'button' : 'div', `tag-summary-stat toolkit-stat${onClick ? '' : ' toolkit-stat--static'}${active ? ' is-active' : ''}`);
    if (onClick) {
      tile.type = 'button';
      tile.setAttribute('aria-pressed', String(Boolean(active)));
      tile.addEventListener('click', onClick);
    }
    const iconBox = el('div', 'hub-card-icon');
    iconBox.appendChild(icon(iconClass));
    const body = el('div', 'hub-card-body');
    const row = el('div', 'hub-card-title-row');
    row.appendChild(el('h2', '', title));
    body.append(row, el('p', 'mb-0', desc));
    tile.append(iconBox, body);
    return tile;
  }

  /** Any change of kind, purpose or query starts again from a closed first page. */
  function resetList() {
    state.page = 1;
    state.openId = null;
  }

  function renderSummary() {
    const txt = t();
    const all = items();
    const count = (kind) => all.filter((item) => item.kind === kind).length;
    root.querySelector('[data-toolkit-total]').textContent = String(all.length);

    const toggleKind = (kind) => () => {
      state.kind = state.kind === kind ? 'all' : kind;
      resetList();
      render();
    };
    root.querySelector('[data-toolkit-stats]').replaceChildren(
      statTile({ iconClass: KIND_ICONS.prompt, title: txt.prompt, desc: txt.promptDesc(count('prompt')), active: state.kind === 'prompt', onClick: toggleKind('prompt') }),
      statTile({ iconClass: KIND_ICONS.skill, title: txt.skill, desc: txt.skillDesc(count('skill')), active: state.kind === 'skill', onClick: toggleKind('skill') }),
      statTile({ iconClass: KIND_ICONS.template, title: txt.template, desc: txt.templateDesc(count('template')), active: state.kind === 'template', onClick: toggleKind('template') }),
      statTile({ iconClass: KIND_ICONS.blueprint, title: txt.blueprint, desc: txt.blueprintDesc(count('blueprint')), active: state.kind === 'blueprint', onClick: toggleKind('blueprint') }),
    );

    const schools = root.querySelector('[data-toolkit-schools]');
    const pills = [{ id: 'all', label: txt.all, n: all.length }]
      .concat(categories().map((c) => ({ id: c.id, label: localized(c.title), n: all.filter((item) => item.category === c.id).length })));
    schools.replaceChildren(...pills.map(({ id, label, n }) => {
      const pill = el('button', `garden-tag${state.school === id ? ' is-active' : ''}`);
      pill.type = 'button';
      pill.setAttribute('aria-pressed', String(state.school === id));
      pill.append(document.createTextNode(`${label} `), el('span', 'garden-tag-count', String(n)));
      pill.addEventListener('click', () => {
        state.school = id;
        resetList();
        render();
      });
      return pill;
    }));
    root.querySelector('[data-toolkit-note]').textContent = txt.note;
  }

  function archivedBadge(item) {
    if (item.status !== 'deprecated') return null;
    const badge = el('span', 'hub-card-cta toolkit-format is-sealed');
    badge.append(icon(ARCHIVED_ICON), document.createTextNode(t().formats.archived));
    return badge;
  }

  async function loadFile(relPath) {
    if (state.bodies.has(relPath)) return state.bodies.get(relPath);
    const res = await fetch(basePath + relPath);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    state.bodies.set(relPath, text);
    return text;
  }

  function getFileIcon(filename) {
    const ext = (filename || '').split('.').pop().toLowerCase();
    if (ext === 'md') return 'fa-regular fa-file-lines';
    if (ext === 'py') return 'fa-brands fa-python';
    if (ext === 'sh' || ext === 'bash') return 'fa-solid fa-terminal';
    if (['js', 'mjs', 'cjs', 'ts', 'json', 'yaml', 'yml', 'toml'].includes(ext)) return 'fa-regular fa-file-code';
    if (ext === 'template' || ext === 'txt') return 'fa-regular fa-file-lines';
    return 'fa-regular fa-file';
  }

  function resolveItemFiles(item) {
    const source = item.source || '';
    const lastSlash = source.lastIndexOf('/');
    const itemDir = lastSlash !== -1 ? source.slice(0, lastSlash + 1) : '';
    if (Array.isArray(item.files) && item.files.length > 0) {
      return item.files.map((f) => {
        const rel = typeof f === 'string' ? f : f.path;
        const label = typeof f === 'object' && f.label ? f.label : rel;
        const fullPath = rel.startsWith('skills/') || rel.startsWith('data/') || rel.startsWith('/') ? rel : itemDir + rel;
        const rawName = (label.endsWith('.md') ? label : rel).split('/').pop() || rel;
        const lang = typeof f === 'object' && f.lang ? f.lang : null;
        return { path: fullPath, label, rawName, lang };
      });
    }
    let rawName = source.split('/').pop() || source;
    let label = rawName;
    if (item.kind === 'template' && item.title && typeof item.title.en === 'string' && item.title.en.includes('.')) {
      label = item.title.en;
      rawName = item.title.en;
    }
    return [{ path: source, label, rawName, lang: null }];
  }

  // Language versions of one resource are file tabs tagged with `lang`; open the one matching the site language.
  function initialFileIndex(files) {
    const lang = getLang();
    const order = lang === 'zh-Hans' ? ['zh-Hans', 'zh-Hant'] : lang === 'zh-Hant' ? ['zh-Hant', 'zh-Hans'] : [lang];
    for (const want of order) {
      const index = files.findIndex((f) => f.lang === want);
      if (index !== -1) return index;
    }
    return 0;
  }

  // One block per line: CSS draws the line numbers, so selecting text never picks them up.
  function renderCode(text, path) {
    const pre = el('pre', 'toolkit-code');
    const code = el('code');
    const lines = window.CodeHighlight ? window.CodeHighlight.lines(text, path) : null;
    if (!lines) {
      code.textContent = text;
    } else {
      pre.style.setProperty('--toolkit-gutter', `${String(lines.length).length}ch`);
      lines.forEach((tokens) => {
        const line = el('span', 'toolkit-code-line');
        tokens.forEach(([type, value]) => line.append(type ? el('span', `tok-${type}`, value) : value));
        code.appendChild(line);
      });
    }
    pre.appendChild(code);
    return pre;
  }

  function renderMarkdown(text, target, sourcePath) {
    const core = window.SearchCore;
    if (core && typeof core.renderMarkdownPreview === 'function') {
      // The renderer escapes source text first, so the slot highlight only wraps already-escaped content.
      const match = text.match(/^(---\r?\n[\s\S]*?\r?\n---)(?:\r?\n|$)/);
      const body = match ? text.slice(match[0].length) : text;
      target.innerHTML = core.renderMarkdownPreview(body)
        .replace(/\{\{([^{}]{1,120})\}\}/g, '<mark class="toolkit-slot">$1</mark>');
      if (match) {
        const pre = el('pre', 'toolkit-frontmatter');
        pre.textContent = match[1];
        target.prepend(pre);
      }
      target.querySelectorAll('a[href]').forEach((link) => {
        try {
          const href = new URL(link.getAttribute('href'), new URL(basePath + sourcePath, window.location.href));
          if (!['http:', 'https:', 'mailto:', 'file:'].includes(href.protocol)) link.removeAttribute('href');
          else link.href = href.href;
        } catch { link.removeAttribute('href'); }
      });
      return;
    }
    target.replaceChildren(el('pre', 'toolkit-raw', text));
  }

  async function buildPrompt(item, files, rootFolder) {
    const picked = window.ToolkitPrompt.filesFor(item.kind, files);
    const texts = await Promise.all(picked.map(async (file) => ({
      path: rootFolder ? `${rootFolder}/${file.label}` : file.label,
      text: window.ToolkitPrompt.isBinary(file.path) ? null : await loadFile(file.path),
    })));
    return window.ToolkitPrompt.build({ kind: item.kind, name: localized(item.title), lang: getLang(), files: texts });
  }

  // Safari only allows copying during the click itself, so the text is handed over as a promise.
  async function copyLater(text) {
    if (window.ClipboardItem && navigator.clipboard.write) {
      const blob = text.then((value) => new Blob([value], { type: 'text/plain' }));
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
    } else await navigator.clipboard.writeText(await text);
  }

  function flash(btn, label) {
    const original = btn.dataset.label || btn.textContent;
    btn.dataset.label = original;
    btn.lastChild.textContent = label;
    setTimeout(() => { btn.lastChild.textContent = original; }, 1600);
  }

  function actionButton(iconClass, label, primary) {
    const btn = el('button', `toolkit-action${primary ? ' toolkit-action--primary' : ''}`);
    btn.type = 'button';
    const span = el('span', '', label);
    btn.dataset.label = label;
    btn.append(icon(iconClass), span);
    return btn;
  }

  function ledgerBlock(label, value) {
    const block = el('div', 'toolkit-ledger-block');
    block.append(el('div', 'toolkit-ledger-label', label));
    if (value instanceof Node) block.appendChild(value);
    else block.appendChild(el('p', 'toolkit-ledger-value', value));
    return block;
  }

  // Builds a collapsible folder tree from file paths such as "references/code.md".
  // Folders holding the active file, or only a few files, start expanded.
  function buildFileTree(files, rootFolder, activeIndex, onSelect, buttons) {
    const root = { folders: new Map(), files: [] };
    files.forEach((file, index) => {
      const parts = rootFolder ? [rootFolder, ...file.label.split('/')] : file.label.split('/');
      let node = root;
      parts.slice(0, -1).forEach((part) => {
        if (!node.folders.has(part)) node.folders.set(part, { folders: new Map(), files: [] });
        node = node.folders.get(part);
      });
      node.files.push({ name: parts[parts.length - 1], file, index });
    });

    const countFiles = (node) => node.files.length + [...node.folders.values()].reduce((n, child) => n + countFiles(child), 0);
    const hasActive = (node) => node.files.some((f) => f.index === activeIndex) || [...node.folders.values()].some(hasActive);

    function renderNode(node) {
      const list = el('ul', 'toolkit-tree-list');
      node.files.forEach(({ name, file, index }) => {
        const li = el('li', 'toolkit-tree-item');
        const btn = el('button', `toolkit-tree-file${index === activeIndex ? ' is-active' : ''}`);
        btn.type = 'button';
        btn.dataset.tree = '1';
        btn.title = file.label;
        if (index === activeIndex) btn.setAttribute('aria-current', 'true');
        btn.append(icon(getFileIcon(file.rawName)), el('span', '', name));
        btn.addEventListener('click', () => onSelect(index));
        buttons[index] = btn;
        li.appendChild(btn);
        list.appendChild(li);
      });
      [...node.folders.entries()].sort(([a], [b]) => a.localeCompare(b)).forEach(([name, child]) => {
        const li = el('li', 'toolkit-tree-item');
        const mobile = window.matchMedia('(max-width: 767.98px)').matches;
        const expanded = hasActive(child) || (!mobile && countFiles(child) <= 6);
        const btn = el('button', 'toolkit-tree-folder');
        btn.type = 'button';
        btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        const folderIcon = icon(expanded ? 'fa-regular fa-folder-open' : 'fa-regular fa-folder');
        btn.append(icon('fa-solid fa-chevron-right toolkit-tree-chevron'), folderIcon, el('span', '', name));
        const children = renderNode(child);
        children.hidden = !expanded;
        btn.addEventListener('click', () => {
          const open = btn.getAttribute('aria-expanded') !== 'true';
          btn.setAttribute('aria-expanded', open ? 'true' : 'false');
          folderIcon.className = open ? 'fa-regular fa-folder-open' : 'fa-regular fa-folder';
          children.hidden = !open;
        });
        li.append(btn, children);
        list.appendChild(li);
      });
      return list;
    }

    const nav = el('nav', 'toolkit-tree');
    nav.setAttribute('aria-label', t().fileTree);
    nav.appendChild(renderNode(root));
    return nav;
  }

  function renderDetail(item) {
    const txt = t();
    const detail = el('div', 'toolkit-detail');

    const files = resolveItemFiles(item);
    const isLanguageSet = files.length > 1 && files.every((f) => f.lang);
    const format = resolveFormat(item, files);
    const useTree = format === 'artifact';
    const bundle = hasFolderBundle(item, files, format);
    const rootFolder = bundle
      ? (item.root_folder || (item.source || '').split('/').slice(-2, -1)[0] || item.id)
      : null;
    let activeIndex = initialFileIndex(files);
    let currentText = '';
    let currentBlob = null;
    let loadSequence = 0;

    const sheet = el('div', 'toolkit-sheet');
    const scroll = el('div', 'toolkit-sheet-scroll');
    scroll.setAttribute('role', 'tabpanel');
    scroll.appendChild(el('p', 'toolkit-ledger-value', txt.loading));

    const tabButtons = [];
    // Artifacts read as a browsable file/folder tree; text entries read as a clean sheet (or language tabs).
    let treePath = null;
    let treeToggle = null;
    let tree = null;
    if (useTree) {
      sheet.classList.add('toolkit-sheet--tree');
      const header = el('div', 'toolkit-sheet-header toolkit-sheet-header--tree');
      treeToggle = el('button', 'toolkit-tree-toggle');
      treeToggle.type = 'button';
      treeToggle.setAttribute('aria-expanded', 'false');
      treeToggle.append(icon('fa-regular fa-folder-open'), el('span', '', txt.fileTree));
      treePath = el('span', 'toolkit-tree-path');
      header.append(treeToggle, treePath, el('span', 'toolkit-sheet-badge', txt.filesCount(files.length)));
      sheet.appendChild(header);

      tree = buildFileTree(files, rootFolder, activeIndex, (index) => {
        if (index !== activeIndex) switchTab(index);
        sheet.classList.remove('is-tree-open');
        treeToggle.setAttribute('aria-expanded', 'false');
      }, tabButtons);
      treeToggle.addEventListener('click', () => {
        const open = sheet.classList.toggle('is-tree-open');
        treeToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      const body = el('div', 'toolkit-sheet-body');
      body.append(tree, scroll);
      sheet.appendChild(body);
    } else if (files.length > 1) {
      const header = el('div', 'toolkit-sheet-header');
      const tabsContainer = el('div', 'toolkit-sheet-tabs');
      tabsContainer.setAttribute('role', 'tablist');

      files.forEach((file, index) => {
        const tabBtn = el('button', `toolkit-sheet-tab${index === activeIndex ? ' is-active' : ''}`);
        tabBtn.type = 'button';
        tabBtn.setAttribute('role', 'tab');
        tabBtn.setAttribute('aria-selected', index === activeIndex ? 'true' : 'false');
        tabBtn.append(icon(getFileIcon(file.rawName)), el('span', '', file.label));
        tabBtn.addEventListener('click', () => {
          if (index === activeIndex) return;
          switchTab(index);
        });
        tabButtons.push(tabBtn);
        tabsContainer.appendChild(tabBtn);
      });

      header.appendChild(tabsContainer);
      sheet.appendChild(header);
    }
    if (!useTree) sheet.appendChild(scroll);

    const ledger = el('aside', 'toolkit-ledger');
    const formatValue = el('p', 'toolkit-ledger-value');
    if (item.status === 'deprecated') formatValue.textContent = txt.formatExplain.archived();
    else if (format === 'text') formatValue.textContent = txt.formatExplain.text(isLanguageSet);
    else if (bundle) formatValue.textContent = txt.formatExplain.artifactFolder(files.length);
    else formatValue.textContent = txt.formatExplain.artifactFile();
    ledger.appendChild(ledgerBlock(txt.formatLabel, formatValue));
    if (item.verified_at) ledger.appendChild(ledgerBlock(txt.lastTested, [item.verified_at, item.verified_with].filter(Boolean).join(' · ')));
    const category = categories().find((c) => c.id === item.category);
    ledger.appendChild(ledgerBlock(txt.school, localized(category && category.title) || item.category));
    const reference = item.reference;
    if (reference) {
      if (/^https:\/\//.test(reference)) {
        const link = el('a', 'toolkit-ledger-reference', reference);
        link.href = reference;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        ledger.appendChild(ledgerBlock(txt.referenceLabel, link));
      } else {
        ledger.appendChild(ledgerBlock(txt.referenceLabel, reference));
      }
    }
    if (item.status === 'deprecated' && item.replaced_by) {
      const target = findItem(item.replaced_by);
      ledger.appendChild(ledgerBlock(txt.replacedBy, target ? localized(target.title) : item.replaced_by));
    }

    const actions = el('div', 'toolkit-actions');
    const withPrompt = window.ToolkitPrompt.supports(item.kind) && item.status !== 'deprecated';
    const copyBtn = actionButton('fa-regular fa-copy', txt.copy, !withPrompt);
    const downloadBtn = actionButton('fa-solid fa-download', txt.download, false);
    const sourceLink = el('a', 'toolkit-action');
    sourceLink.target = '_blank';
    sourceLink.rel = 'noopener';
    sourceLink.append(icon('fa-solid fa-arrow-up-right-from-square'), el('span', '', txt.source));
    copyBtn.disabled = true;
    downloadBtn.disabled = true;
    if (withPrompt) {
      const promptBtn = actionButton('fa-solid fa-wand-magic-sparkles', txt.copyPrompt, true);
      actions.appendChild(promptBtn);
      promptBtn.addEventListener('click', async () => {
        promptBtn.disabled = true;
        try {
          const prompt = buildPrompt(item, files, rootFolder);
          await copyLater(prompt.then((p) => p.text));
          const { omitted } = await prompt;
          showToast(omitted.length ? txt.promptOmitted(omitted.length) : txt.promptCopied);
          flash(promptBtn, txt.copied);
        } catch (err) {
          flash(promptBtn, txt.copyFailed);
          showToast(txt.copyFailed, true);
        } finally { promptBtn.disabled = false; }
      });
    }
    actions.append(copyBtn, downloadBtn, sourceLink);
    if (bundle) {
      const bundleBtn = actionButton('fa-solid fa-file-zipper', txt.downloadBundle, false);
      actions.appendChild(bundleBtn);
      bundleBtn.addEventListener('click', async () => {
        bundleBtn.disabled = true;
        bundleBtn.lastChild.textContent = txt.downloading;
        try {
          const entries = await Promise.all(files.map(async (file) => {
            const path = `${rootFolder}/${file.label}`;
            if (!window.ToolkitArchive.safePath(path)) throw new Error('Invalid archive path');
            const response = await fetch(basePath + file.path);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return { path, data: new Uint8Array(await response.arrayBuffer()) };
          }));
          const blob = window.ToolkitArchive.zip(entries);
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url; a.download = `${rootFolder}.zip`;
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          bundleBtn.lastChild.textContent = txt.downloadBundle;
        } catch (err) {
          bundleBtn.lastChild.textContent = txt.downloadFailed;
          setTimeout(() => { bundleBtn.lastChild.textContent = txt.downloadBundle; }, 3000);
        } finally { bundleBtn.disabled = false; }
      });
    }
    ledger.appendChild(actions);

    detail.append(sheet, ledger);

    async function switchTab(index) {
      activeIndex = index;
      const sequence = ++loadSequence;
      tabButtons.forEach((btn, i) => {
        btn.classList.toggle('is-active', i === index);
        if (btn.dataset.tree) {
          if (i === index) btn.setAttribute('aria-current', 'true');
          else btn.removeAttribute('aria-current');
        } else {
          btn.setAttribute('aria-selected', i === index ? 'true' : 'false');
        }
      });

      const activeFile = files[activeIndex];
      if (treePath) treePath.textContent = rootFolder ? `${rootFolder}/${activeFile.label}` : activeFile.label;
      sourceLink.href = basePath + activeFile.path;
      copyBtn.disabled = true;
      downloadBtn.disabled = true;

      scroll.replaceChildren(el('p', 'toolkit-ledger-value', txt.loading));

      try {
        const binary = window.ToolkitPrompt.isBinary(activeFile.path);
        if (binary) {
          const response = await fetch(basePath + activeFile.path);
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const blob = await response.blob();
          if (sequence !== loadSequence) return;
          currentBlob = blob;
          scroll.replaceChildren(el('p', 'toolkit-ledger-value', txt.binaryNotice));
        } else {
          const text = await loadFile(activeFile.path);
          if (sequence !== loadSequence) return;
          currentText = text;
          currentBlob = new Blob([text], { type: 'text/plain;charset=utf-8' });
          if (activeFile.path.endsWith('.md')) {
            renderMarkdown(text, scroll, activeFile.path);
          } else {
            scroll.replaceChildren(renderCode(text, activeFile.path));
          }
          copyBtn.disabled = false;
        }
        downloadBtn.disabled = false;
      } catch (err) {
        if (sequence === loadSequence) scroll.replaceChildren(el('p', 'toolkit-ledger-value', txt.bodyFailed));
      }
    }

    copyBtn.addEventListener('click', async () => {
      const txtNow = t();
      try {
        await navigator.clipboard.writeText(currentText);
        flash(copyBtn, txtNow.copied);
        showToast(txtNow.copiedToast || txtNow.copied);
      } catch (err) {
        flash(copyBtn, txtNow.copyFailed);
        showToast(txtNow.copyFailed, true);
      }
    });

    downloadBtn.addEventListener('click', () => {
      const activeFile = files[activeIndex];
      const url = URL.createObjectURL(currentBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = activeFile.rawName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    });

    switchTab(activeIndex);

    return detail;
  }

  function scrollToNode(node) {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (node) node.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  function renderEntry(item) {
    const txt = t();
    const files = resolveItemFiles(item);
    const format = resolveFormat(item, files);
    const isOpen = state.openId === item.id;
    const entry = el('article', `hub-card toolkit-entry is-format-${format}${item.status === 'deprecated' ? ' is-sealed' : ''}${isOpen ? ' is-open' : ''}`);
    entry.id = `toolkit-${item.id}`;

    const head = el('button', 'toolkit-entry-head');
    head.type = 'button';
    head.setAttribute('aria-expanded', String(isOpen));
    head.setAttribute('aria-label', `${isOpen ? txt.close : txt.open}: ${localized(item.title)}`);

    const iconBox = el('div', 'hub-card-icon');
    iconBox.appendChild(icon(KIND_ICONS[item.kind] || KIND_ICONS.prompt));
    const body = el('div', 'hub-card-body flex-grow-1');
    body.appendChild(el('div', 'toolkit-entry-kind', txt[`${item.kind}One`] || item.kind));
    const row = el('div', 'hub-card-title-row');
    row.append(el('h2', '', localized(item.title)));
    const badge = archivedBadge(item);
    if (badge) row.append(badge);
    const summary = el('p', 'toolkit-entry-summary');
    // Text in backticks is shown as code; every part stays a text node.
    localized(item.summary).split(/`([^`]+)`/).forEach((part, i) => summary.append(i % 2 ? el('code', '', part) : part));
    body.append(row, summary);
    head.append(iconBox, body, icon('fa-solid fa-chevron-down toolkit-chevron'));

    head.addEventListener('click', () => {
      state.openId = isOpen ? null : item.id;
      renderList();
      if (state.openId) scrollToNode(document.getElementById(`toolkit-${item.id}`));
    });

    entry.appendChild(head);
    if (isOpen) entry.appendChild(renderDetail(item));
    return entry;
  }

  function renderList() {
    const txt = t();
    const list = root.querySelector('[data-toolkit-list]');
    if (state.loadError) {
      list.replaceChildren(el('p', 'toolkit-empty', txt.loadFailed));
      return;
    }
    if (!state.data) {
      list.replaceChildren(el('p', 'toolkit-empty', txt.loading));
      return;
    }
    const visible = items()
      .filter((item) => state.kind === 'all' || item.kind === state.kind)
      .filter((item) => state.school === 'all' || item.category === state.school)
      // Every language is searched, so an English name is found from the Chinese page.
      .filter((item) => listView.matchesText([item.title, item.summary].flatMap((field) => Object.values(field)), state.query))
      // Sealed (deprecated) entries stay visible for reference but sink to the bottom.
      .sort((a, b) => Number(a.status === 'deprecated') - Number(b.status === 'deprecated'));
    const { page, totalPages, items: pageItems } = listView.paginate(visible, state.page, PAGE_SIZE);
    state.page = page;
    listView.syncPage(page);
    root.querySelector('[data-toolkit-count]').textContent = txt.resultCount(visible.length);
    listView.renderPagination(root.querySelector('[data-toolkit-pagination]'), {
      page,
      totalPages,
      totalItems: visible.length,
      lang: getLang(),
      unit: getLang() === 'zh-Hans' ? '项' : '項',
      onPage: (target) => {
        state.page = target;
        state.openId = null;
        renderList();
        scrollToNode(root.querySelector('[data-toolkit-count]'));
      },
    });
    if (!visible.length) list.replaceChildren(el('p', 'toolkit-empty', txt.empty));
    else list.replaceChildren(...pageItems.map(renderEntry));
  }

  function render() {
    if (!root) return;
    renderHeader();
    if (state.data) renderSummary();
    renderList();
  }

  async function init() {
    root = document.querySelector(rootSelector);
    if (!root) return;
    basePath = root.getAttribute('data-toolkit-root') || '';
    const search = root.querySelector('[data-toolkit-search]');
    state.query = search.value;
    search.addEventListener('input', () => {
      state.query = search.value;
      resetList();
      renderList();
    });
    render();
    try {
      const res = await fetch(`${basePath}data/Toolkit/toolkit.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.data = await res.json();
    } catch (err) {
      state.loadError = true;
    }
    render();
    window.addEventListener('ludwig-language-changed', render);
    window.addEventListener('ludwig-cipher-mode-changed', render);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
