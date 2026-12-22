"""Load a DAG, run its nodes in order, and reuse saved results. Standard library only.

A DAG is one JSON file:
  {"nodes": {"name": {"use": "stage/node", "inputs": ["upstream"], ...settings}}, "output": "name"}

A node is nodes/<stage>/<node>.py with:
  def run(request, inputs, params, context) -> a JSON-serializable result
"""
import hashlib
import importlib.util
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
APP_NODES = HERE.parent / 'nodes'


class PipelineError(Exception):
    pass


def load(path):
    try:
        return json.loads(Path(path).read_text(encoding='utf-8'))
    except FileNotFoundError:
        raise PipelineError(f'File not found: {path}')
    except json.JSONDecodeError as error:
        raise PipelineError(f'{path} is not valid JSON: {error}')


def plan(dag, output=None):
    """Return node names in running order, limited to what `output` needs."""
    nodes, output = dag.get('nodes') or {}, output or dag.get('output')
    if output not in nodes:
        raise PipelineError(f'Output "{output}" is not a node; choose from {", ".join(nodes)}')
    order, visiting = [], []

    def visit(name, parent=None):
        if name not in nodes:
            raise PipelineError(f'Node "{parent}" needs "{name}", which does not exist')
        if name in visiting:
            raise PipelineError(f'The DAG has a cycle: {" -> ".join([*visiting[visiting.index(name):], name])}')
        if name in order:
            return
        if not nodes[name].get('use'):
            raise PipelineError(f'Node "{name}" has no "use"')
        visiting.append(name)
        for upstream in nodes[name].get('inputs', []):
            visit(upstream, name)
        visiting.pop()
        order.append(name)

    visit(output)
    return order


class Runner:
    """Look for nodes in `folders`, in order. The app passes only its own; experiments add theirs."""

    def __init__(self, folders=(APP_NODES,), cache=None):
        self.folders, self.cache, self.modules = [Path(f) for f in folders], cache and Path(cache), {}
        # Code shared by nodes affects their results; this file only schedules them.
        shared = b''.join(p.read_bytes() for p in sorted(HERE.glob('*.py')) if p != Path(__file__).resolve())
        self.shared = hashlib.sha256(shared).hexdigest()

    def find(self, use):
        path = next((f / f'{use}.py' for f in self.folders if (f / f'{use}.py').is_file()), None)
        if path is None:
            raise PipelineError(f'Node "{use}" not found')
        return path

    def module(self, use):
        # Imported only when it must run, so cached results do not need the node's packages.
        if use not in self.modules:
            spec = importlib.util.spec_from_file_location('node_' + use.replace('/', '_').replace('-', '_'), self.find(use))
            module = importlib.util.module_from_spec(spec)
            try:
                spec.loader.exec_module(module)
            except ModuleNotFoundError as error:
                raise PipelineError(f'Node "{use}" needs the package {error.name}')
            self.modules[use] = module
        return self.modules[use]

    def run(self, dag, request, context, output=None, fingerprint=''):
        """`fingerprint` identifies the data in `context`; change it whenever that data changes."""
        results, keys = {}, {}
        for name in plan(dag, output):
            config = dag['nodes'][name]
            source = hashlib.sha256(self.find(config['use']).read_bytes()).hexdigest()
            params = {k: v for k, v in config.items() if k not in ('use', 'inputs')}
            upstream = config.get('inputs', [])
            keys[name] = hashlib.sha256(json.dumps(
                [self.shared, source, params, [keys[u] for u in upstream], request, fingerprint],
                sort_keys=True, ensure_ascii=False).encode()).hexdigest()
            saved = self.cache and self.cache / keys[name][:2] / f'{keys[name]}.json'
            if saved and saved.exists():
                results[name] = json.loads(saved.read_text(encoding='utf-8'))
                continue
            results[name] = self.module(config['use']).run(request, [results[u] for u in upstream], params, context)
            if saved:
                saved.parent.mkdir(parents=True, exist_ok=True)
                temp = saved.with_suffix('.tmp')
                temp.write_text(json.dumps(results[name], ensure_ascii=False), encoding='utf-8')
                temp.replace(saved)
        return results[name]
