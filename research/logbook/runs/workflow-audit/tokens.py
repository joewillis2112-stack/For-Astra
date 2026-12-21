"""Optional review-size benchmark, using tiktoken 0.14.0 with o200k_base."""
from pathlib import Path
import gzip
import subprocess
import tiktoken

here = Path(__file__).resolve().parent
enc = tiktoken.get_encoding("o200k_base")

def size(s):
    return len(enc.encode_ordinary(s))

def log(*args):
    return subprocess.check_output(["node", "research/log.mjs", *args],
                                   cwd=here.parents[3], text=True)

brief = log("brief", "workflow-audit")
assert brief == (here / "brief.md").read_text()
lookup = log("find", "--study", "workflow-audit", "--seed", "5011",
             "--being", "101", "--tick", "1454", "--text", "known-changed")
assert "238f retained 38" in lookup
for name in ("README.md", "results.json", "timeline.jsonl"):
    print(name, size((here / name).read_text()))
print("brief", size(brief))
print("lookup", size(lookup))
print("both responses", size(brief) + size(lookup))
print("decision trace", size(gzip.decompress((here / "trace.jsonl.gz").read_bytes()).decode()))
