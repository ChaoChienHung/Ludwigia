"""Shared by every stage. If an app/ folder sits beside this one, it becomes importable as `app`."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HAS_APP = (ROOT.parent / 'app/core/pipeline.py').is_file()
if HAS_APP and str(ROOT.parent) not in sys.path:
    sys.path.insert(0, str(ROOT.parent))
