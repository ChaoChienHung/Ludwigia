"""Shared by BM25, TF-IDF and Hybrid Search: sections, tokenizer, rank merging and command line. Standard library only.

Each of the three blueprints carries an identical copy so its folder works alone; change them together.
"""
import argparse
import json
import os
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path

SUFFIXES = ('.md', '.mdx', '.markdown')
SKIP = {'node_modules', 'venv', 'dist', 'build', 'coverage', '__pycache__', 'vendor'}
TITLE_WEIGHT, HEADING_WEIGHT = 2, 3
SNIPPET = 140

WORD = re.compile(r'(?:[a-z0-9\u00aa\u00ba\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u02b8\u1e00-\u1eff]|\d)+')
CJK = re.compile('[\u2e80-\u2fd5\u3005\u3007\u3021-\u3029\u3041-\u3096\u309d-\u309f\u30a1-\u30fa\u30fd-\u30ff'
                 '\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uac00-\ud7a3\U00020000-\U000323af]+')
PLURAL = re.compile(r'[a-z]{3,}[a-hj-rtv-z]s')
FENCE = re.compile(r' {0,3}(`{3,}|~{3,})(.*)$')
HEADING = re.compile(r' {0,3}(#{1,6})\s+(.+?)(?:\s+#+)?\s*$')
STOPWORDS = frozenset((
    'a an the and or but if of to in on at by for from with without into over under between about as is are was were be been being '
    'do does did can could may might will would should must have has had not no it its this that these those i me my you your we our '
    'they them their he she his her what which who whom whose when where why how there here than then so such only each some any one '
    '怎麼 什麼 為何 如何 可以 一個 一種 時候 我們 你們 他們 這個 那個 哪些 是否 以及 或者 還是'
).split())


class SearchError(Exception):
    """A problem the user can fix; the message is shown as is."""


# ---------------------------------------------------------------- text

def tokenize(text):
    lower = unicodedata.normalize('NFKC', text).lower()
    # Strip only a plural s, so negatives finds negative
    tokens = [w[:-1] if PLURAL.fullmatch(w) else w for w in WORD.findall(lower) if len(w) > 1]
    # Chinese, Japanese and Korean have no spaces: split into adjacent pairs
    for run in CJK.findall(lower):
        tokens += [run] if len(run) == 1 else [run[i:i + 2] for i in range(len(run) - 1)]
    return tokens


def query_terms(query):
    terms = list(dict.fromkeys(tokenize(query)))
    return [t for t in terms if t not in STOPWORDS] or terms


def term_counts(section):
    """Word counts of a section; words in the title and heading weigh more."""
    counts = Counter(tokenize(section['body']))
    title, heading = section.get('title', ''), section.get('heading', '')
    for text, weight in ((title, TITLE_WEIGHT), (heading if heading != title else '', HEADING_WEIGHT)):
        for term in tokenize(text):
            counts[term] += weight
    return counts


# ---------------------------------------------------------------- sections

def list_markdown(target):
    if os.path.isfile(target):
        return [str(target)]
    files = []
    for folder, dirs, names in os.walk(target):
        dirs[:] = [d for d in dirs if not d.startswith('.') and d not in SKIP]
        files += [os.path.join(folder, n) for n in names if not n.startswith('.') and n.lower().endswith(SUFFIXES)
                  and not os.path.islink(os.path.join(folder, n))]
    return sorted(files)


def parse_sections(text, fallback=''):
    """Split at headings and return (title, sections). A section has line (from 1), heading and body."""
    lines = text.replace('\r\n', '\n').split('\n')
    start, title = 0, ''
    if lines[0].strip() == '---':
        close = next((i for i, l in enumerate(lines) if i and l.strip() == '---'), 0)
        if close:
            start = close + 1
            found = next((m for m in (re.match(r'title:\s*(.+?)\s*$', l) for l in lines[1:close]) if m), None)
            title = re.sub(r'^(["\'])(.*)\1$', r'\2', found[1]) if found else ''
    heads, fence = [], None
    for i in range(start, len(lines)):
        mark = FENCE.match(lines[i])
        if fence:
            if mark and mark[1].startswith(fence) and not mark[2].strip():
                fence = None
        elif mark:
            fence = mark[1]
        elif head := HEADING.match(lines[i]):
            heads.append({'line': i + 1, 'level': len(head[1]), 'heading': head[2]})
    title = title or next((h['heading'] for h in heads if h['level'] == 1), fallback)
    # Content before the first heading, frontmatter included, is its own section
    if not heads or heads[0]['line'] != 1:
        heads.insert(0, {'line': 1, 'level': 0, 'heading': ''})
    sections = []
    for i, h in enumerate(heads):
        end = heads[i + 1]['line'] - 1 if i + 1 < len(heads) else len(lines)
        body = '\n'.join(lines[h['line'] if h['level'] else h['line'] - 1:end]).strip()
        sections.append({'line': h['line'], 'heading': h['heading'], 'body': body})
    return title, sections


def file_weight(text, boost):
    """Factor for a file whose frontmatter matches boost, e.g. {"type": {"synthesis": 1.2}}; otherwise 1."""
    head = re.match(r'---\s*\n(.*?)\n---', text, re.S)
    weight = 1.0
    for field, value in re.findall(r'^(\w+):[ \t]*["\']?([\w-]+)', head[1], re.M) if head else ():
        weight *= boost.get(field, {}).get(value, 1)
    return weight


def load_sections(targets, boost=None):
    """Load every section, with id "file:line". Empty sections are skipped."""
    out = []
    for file in dict.fromkeys(f for t in targets for f in list_markdown(t)):
        text = Path(file).read_text(encoding='utf-8', errors='replace')
        title, sections = parse_sections(text, Path(file).stem)
        weight = file_weight(text, boost or {})
        out += [{**s, 'id': f"{file}:{s['line']}", 'title': title, 'weight': weight} for s in sections if s['body']]
    return out


# ---------------------------------------------------------------- ranking

def ranked(scores):
    """{id: score} → high to low; ties sort by id so results are stable."""
    return [{'id': i, 'score': s} for i, s in sorted(scores.items(), key=lambda x: (-x[1], x[0])) if s > 0]


def fuse(rankings, k=60):
    """Reciprocal Rank Fusion: uses only ranks, so scores in different units can be merged."""
    scores = {}
    for hits in rankings:
        for rank, hit in enumerate(hits, 1):
            scores[hit['id']] = scores.get(hit['id'], 0) + 1 / (k + rank)
    return ranked(scores)


def trim(hits, limit, per_file):
    """At most per_file sections per file, so one file cannot fill the results."""
    seen, out = Counter(), []
    for hit in hits:
        name = hit['id'].rsplit(':', 1)[0]
        seen[name] += 1
        if seen[name] <= per_file:
            out.append(hit)
        if len(out) == limit:
            break
    return out


def search_all(engine, queries, limit=8, per_file=2, weights=None):
    """Rank each phrasing, then merge, so one search can mix languages. weights is {id: factor}, to put some files first."""
    weights = weights or {}
    rankings = [ranked({h['id']: h['score'] * weights.get(h['id'], 1) for h in engine.search(q)}) for q in queries if q.strip()]
    return trim(rankings[0] if len(rankings) == 1 else fuse(rankings), limit, per_file)


# ---------------------------------------------------------------- command line

def snippet(body, terms):
    plain = ' '.join(body.split())
    lower, best, at = plain.lower(), -1, 0
    for i in range(0, len(plain), SNIPPET // 2):
        hits = sum(t in lower[i:i + SNIPPET] for t in terms)
        if hits > best:
            best, at = hits, i
    return ('…' if at else '') + plain[at:at + SNIPPET] + ('…' if at + SNIPPET < len(plain) else '')


def boost_of(script):
    """"boost" in search.json: frontmatter value to score factor."""
    config = Path(script).resolve().with_name('search.json')
    return json.loads(config.read_text(encoding='utf-8')).get('boost', {}) if config.is_file() else {}


def default_targets(script):
    """search.json next to the script sets the default scope: {"paths": ["../docs"]}, relative to that file."""
    config = Path(script).resolve().with_name('search.json')
    if not config.is_file():
        return ['.']
    try:
        paths = json.loads(config.read_text(encoding='utf-8'))['paths']
    except (ValueError, KeyError, TypeError):
        raise SearchError(f'{config} must look like {{"paths": ["folder"]}}') from None
    found = [os.path.relpath(config.parent / p) for p in paths if (config.parent / p).exists()]
    for p in paths:
        if not (config.parent / p).exists():
            print(f'Skipping missing path: {p}', file=sys.stderr)
    if not found:
        raise SearchError(f'None of the paths in {config} exist.')
    return found


def run_cli(script, description, build, add_options=lambda parser: None):
    """build(sections, args) returns an engine with search(query)."""
    parser = argparse.ArgumentParser(description=description)
    parser.add_argument('queries', nargs='+', help='what to find; several phrasings are allowed')
    parser.add_argument('--in', dest='targets', nargs='+', metavar='PATH', help='files or folders to search')
    parser.add_argument('--limit', type=int, default=8, help='maximum number of results (default 8)')
    parser.add_argument('--per-file', type=int, default=2, help='maximum sections per file (default 2)')
    parser.add_argument('--json', action='store_true', help='print JSON for programs and agents')
    add_options(parser)
    args = parser.parse_args()
    try:
        if args.limit < 1 or args.per_file < 1:
            raise SearchError('--limit and --per-file must be greater than 0.')
        if not any(q.strip() for q in args.queries):
            raise SearchError('Enter something to search for.')
        targets = args.targets or default_targets(script)
        for target in targets:
            if not os.path.exists(target):
                raise SearchError(f'Path not found: {target}')
        sections = load_sections(targets, boost_of(script))
        by_id = {s['id']: s for s in sections}
        hits = search_all(build(sections, args), args.queries, args.limit, args.per_file, {s['id']: s['weight'] for s in sections})
    except SearchError as error:
        print(error, file=sys.stderr)
        return 2
    terms = [t for q in args.queries for t in query_terms(q)]
    rows = [{'location': h['id'], 'title': by_id[h['id']]['title'], 'heading': by_id[h['id']]['heading'],
             'score': round(h['score'], 4), 'snippet': snippet(by_id[h['id']]['body'], terms)} for h in hits]
    if args.json:
        print(json.dumps(rows, ensure_ascii=False, indent=2))
    elif not rows:
        print('No results. Try other words, or ask in more than one language at once.')
    else:
        print('\n\n'.join(f"{r['location']}\n  {' > '.join(dict.fromkeys(x for x in (r['title'], r['heading']) if x))}\n  {r['snippet']}" for r in rows))
    return 0
