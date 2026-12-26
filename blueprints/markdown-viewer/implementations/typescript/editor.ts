/** Source editor with a live preview (O2). The host saves; this only reports changes. */
export interface EditorOptions {
  source: string;
  render: (source: string) => string;
  onSourceChange: (source: string) => void;
  labels?: { source?: string; preview?: string; unsaved?: string };
}

export function mountEditor(root: HTMLElement, options: EditorOptions) {
  const labels = { source: 'Source', preview: 'Preview', unsaved: 'Unsaved', ...options.labels };
  let saved = options.source;
  let timer = 0;
  root.classList.add('mdv-editor');
  root.dataset.pane = 'source';

  const bar = document.createElement('div');
  bar.className = 'mdv-editor-bar';
  const tabs = (['source', 'preview'] as const).map((pane) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = labels[pane];
    b.setAttribute('aria-pressed', String(pane === 'source'));
    b.addEventListener('click', () => {
      root.dataset.pane = pane;
      tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === b)));
    });
    return b;
  });
  const status = document.createElement('span');
  status.className = 'mdv-editor-status';
  status.setAttribute('role', 'status');
  bar.append(...tabs, status);

  const input = document.createElement('textarea');
  input.value = options.source;
  input.spellcheck = false;
  input.setAttribute('aria-label', labels.source);
  const preview = document.createElement('div');
  preview.className = 'mdv-editor-preview';

  const draw = () => { preview.innerHTML = options.render(input.value); };
  const mark = () => {
    const dirty = input.value !== saved;
    root.toggleAttribute('data-dirty', dirty);
    status.textContent = dirty ? labels.unsaved : '';
  };
  input.addEventListener('input', () => {
    mark();
    options.onSourceChange(input.value);
    clearTimeout(timer);
    timer = window.setTimeout(draw, 200);
  });
  root.replaceChildren(bar, input, preview);
  draw();
  return {
    /** Call after the host has stored the current text. */
    markSaved() { saved = input.value; mark(); },
    destroy() { clearTimeout(timer); root.replaceChildren(); root.classList.remove('mdv-editor'); root.removeAttribute('data-dirty'); },
  };
}
