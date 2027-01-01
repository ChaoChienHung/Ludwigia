/* Wraps a Toolkit skill, template or blueprint in a prompt, so an AI can use it without downloading anything. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ToolkitPrompt = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const BINARY = /\.(?:docx|png|jpe?g|gif|webp|pdf|zip)$/i;
  // One paste should stay readable for common chat apps; anything past this is named instead of included.
  const MAX_CHARS = 120000;
  const isBinary = (path) => BINARY.test(path);
  const supports = (kind) => ['skill', 'template', 'blueprint'].includes(kind);

  const TEXT = {
    en: {
      blueprint: (name) => [`Build the "${name}" feature in my project from the specification below.`, [
        'First ask me which language or framework to use and where it goes, unless you can already see my project.',
        'The specification is the only source of truth. If something is unclear, ask instead of guessing.',
        'Turn every case (C01, C02, ...) into an automated test, and run the tests if you can.',
        'Finish with a list of the cases that pass, and say plainly which ones you could not run.']],
      skill: (name) => [`Use the "${name}" skill below.`, [
        'If you can edit my files, save every file under its given path in my skills folder, without changing the content. Ask me where that folder is if you cannot tell.',
        'If you cannot edit files, read SKILL.md and follow it in this conversation. Then ask me for whatever input it needs.']],
      template: (name) => [`Fill in the "${name}" template below for me.`, [
        'First read the template and ask me, in one message, for the information it needs. If you can see my project, look there before asking.',
        'Keep the structure and headings. Do not invent facts: leave a clear mark where something is still unknown.',
        'Give me the finished content of each file under its path, without the template\'s own instructions.']],
      omitted: 'These files are not included (too long, or not text). Tell me if you need one:',
    },
    'zh-Hant': {
      blueprint: (name) => [`請依照下面的規格，在我的專案做出「${name}」這個功能。`, [
        '先問我要用什麼語言或框架、要放在哪裡；已經看得到我的專案時就不用問。',
        '規格是唯一的依據。有不清楚的地方先問我，不要自己猜。',
        '每個案例（C01、C02…）都寫成自動測試；可以執行的話就跑一次。',
        '最後列出通過的案例，並直接說明哪些你沒辦法執行。']],
      skill: (name) => [`請使用下面的「${name}」這個 Skill。`, [
        '如果你能修改我的檔案：把每個檔案依照標示的路徑存進我的 skills 資料夾，內容不要改；不確定資料夾在哪裡就問我。',
        '如果你不能修改檔案：讀完 SKILL.md，直接在這個對話照著做，並問我它需要的資料。']],
      template: (name) => [`請幫我填好下面的「${name}」範本。`, [
        '先讀完範本，一次問完我需要提供的資料；看得到我的專案時，先從裡面找，找不到再問。',
        '保留原本的結構與標題。不要編造內容，還不知道的地方清楚標出來。',
        '依照檔案路徑給我每個檔案的完成內容，不要留下範本本身的填寫說明。']],
      omitted: '下面這些檔案沒有附上（太長，或不是文字）。需要的話告訴我：',
    },
    'zh-Hans': {
      blueprint: (name) => [`请依照下面的规格，在我的项目做出「${name}」这个功能。`, [
        '先问我要用什么语言或框架、要放在哪里；已经看得到我的项目时就不用问。',
        '规格是唯一的依据。有不清楚的地方先问我，不要自己猜。',
        '每个案例（C01、C02…）都写成自动测试；可以执行的话就跑一次。',
        '最后列出通过的案例，并直接说明哪些你没办法执行。']],
      skill: (name) => [`请使用下面的「${name}」这个 Skill。`, [
        '如果你能修改我的文件：把每个文件依照标示的路径存进我的 skills 文件夹，内容不要改；不确定文件夹在哪里就问我。',
        '如果你不能修改文件：读完 SKILL.md，直接在这个对话照着做，并问我它需要的资料。']],
      template: (name) => [`请帮我填好下面的「${name}」模板。`, [
        '先读完模板，一次问完我需要提供的资料；看得到我的项目时，先从里面找，找不到再问。',
        '保留原本的结构与标题。不要编造内容，还不知道的地方清楚标出来。',
        '依照文件路径给我每个文件的完成内容，不要留下模板本身的填写说明。']],
      omitted: '下面这些文件没有附上（太长，或不是文字）。需要的话告诉我：',
    },
  };

  /** Files worth reading for the prompt. A blueprint is its specification; code for it is left to the AI. */
  function filesFor(kind, files) {
    return kind === 'blueprint' ? files.filter((f) => f.path.endsWith('/DESCRIPTION.md')) : files;
  }

  /** `files`: `{ path, text }` in display order; `text` is null for a file that is not text. */
  function build({ kind, name, lang, files }) {
    const words = TEXT[lang] || TEXT.en;
    const [intro, steps] = words[kind](name);
    const omitted = [];
    let left = MAX_CHARS;
    const included = files.filter((file) => {
      if (file.text === null || file.text.length > left) {
        omitted.push(file.path);
        return false;
      }
      left -= file.text.length;
      return true;
    });
    const parts = [intro, steps.map((step, i) => `${i + 1}. ${step}`).join('\n')];
    if (omitted.length) parts.push([words.omitted, ...omitted.map((path) => `- ${path}`)].join('\n'));
    parts.push(...included.map((file) => `<file path="${file.path}">\n${file.text.trimEnd()}\n</file>`));
    return { text: parts.join('\n\n') + '\n', omitted };
  }

  return { build, filesFor, isBinary, supports, MAX_CHARS };
});
