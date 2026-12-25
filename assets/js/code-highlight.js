/* A small, dependency-free tokenizer for source files shown in Toolkit. It returns data, never HTML. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CodeHighlight = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const words = (list) => new Set(list.split(' '));
  const NUMBER = ['number', /(?:0[xX][\da-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)\b/y];
  const QUOTED = ['string', /"(?:\\[\s\S]|[^"\\\n])*"?|'(?:\\[\s\S]|[^'\\\n])*'?/y];
  const WORD = ['word', /[\p{L}_$][\p{L}\p{N}_$]*/yu];
  // Rules run in order at each position; `word` is resolved into keyword / name / plain below.
  const LANGS = {
    python: {
      keywords: words('and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield True False None'),
      rules: [
        ['comment', /#[^\n]*/y],
        ['string', /[rRbBuUfF]{0,2}(?:"""(?:\\[\s\S]|[^\\])*?(?:"""|$)|'''(?:\\[\s\S]|[^\\])*?(?:'''|$)|"(?:\\[\s\S]|[^"\\\n])*"?|'(?:\\[\s\S]|[^'\\\n])*'?)/y],
        ['name', /@[\w.]+/y],
        NUMBER, WORD,
      ],
    },
    javascript: {
      keywords: words('as async await break case catch class const continue default delete do else export extends finally for from function if import in instanceof let new of return static super switch this throw try typeof var void while yield true false null undefined'),
      rules: [
        ['comment', /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|#![^\n]*/y],
        ['string', /`(?:\\[\s\S]|[^`\\])*`?/y], QUOTED,
        ['regex', /\/(?![*/])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\/[a-z]*/y],
        NUMBER, WORD,
      ],
    },
    json: {
      keywords: words('true false null'),
      rules: [['name', /"(?:\\.|[^"\\\n])*"(?=\s*:)/y], QUOTED, NUMBER, WORD],
    },
    yaml: {
      keywords: words('true false null yes no'),
      rules: [
        ['comment', /(?<![^\s])#[^\n]*/y],
        ['name', /(?<=^[ \t]*(?:- +)*)[\w.-]+(?=:(?:\s|$))/my],
        ['string', /"(?:\\[\s\S]|[^"\\\n])*"|(?<![\p{L}\p{N}])'(?:''|[^'\n])*'/yu], NUMBER, WORD,
      ],
    },
    tex: {
      keywords: new Set(),
      rules: [['keyword', /\\(?:[a-zA-Z@]+\*?|[\s\S])/y], ['comment', /%[^\n]*/y], ['string', /\$[^$\n]+\$/y]],
    },
  };
  const EXTENSIONS = {
    py: 'python', js: 'javascript', mjs: 'javascript', cjs: 'javascript', ts: 'javascript', tsx: 'javascript',
    json: 'json', yaml: 'yaml', yml: 'yaml', tex: 'tex', cls: 'tex',
  };

  function languageOf(path) {
    return EXTENSIONS[String(path).split('.').pop().toLowerCase()] || '';
  }

  // Joining every token value gives back the exact source.
  function tokenize(source, language) {
    const lang = LANGS[language];
    if (!lang) return source ? [['', source]] : [];
    const tokens = [];
    let plain = '', last = '', at = 0;
    const push = (type, value) => {
      if (!type) { plain += value; return; }
      if (plain) tokens.push(['', plain]);
      plain = '';
      tokens.push([type, value]);
    };
    while (at < source.length) {
      let type = '', value = source[at];
      for (const [rule, pattern] of lang.rules) {
        // After a value, `/` divides; elsewhere it opens a regular expression.
        if (rule === 'regex' && last && !/^(?:[(,=:[!&|?{};+\-*%<>~^]|return|typeof|case|of|in)$/.test(last)) continue;
        pattern.lastIndex = at;
        const match = pattern.exec(source);
        if (!match || !match[0]) continue;
        type = rule === 'regex' ? 'string' : rule;
        value = match[0];
        break;
      }
      at += value.length;
      if (type === 'word') {
        const isCall = (language === 'python' || language === 'javascript') && source[at] === '(';
        push(lang.keywords.has(value) ? 'keyword' : isCall ? 'name' : '', value);
      } else push(type, value);
      if (type !== 'comment' && value.trim()) last = value;
    }
    if (plain) tokens.push(['', plain]);
    return tokens;
  }

  // Tokens grouped by line; each line keeps its own line break.
  function lines(source, path) {
    const result = [[]];
    for (const [type, value] of tokenize(source, languageOf(path))) {
      value.split(/(?<=\n)/).forEach((part) => {
        result[result.length - 1].push([type, part]);
        if (part.endsWith('\n')) result.push([]);
      });
    }
    if (result.length > 1 && !result[result.length - 1].length) result.pop();
    return result;
  }

  return { languageOf, tokenize, lines };
});
