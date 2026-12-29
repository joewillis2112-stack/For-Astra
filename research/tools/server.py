"""Optional local, read-only logbook tools. Start with python research/tools/server.py."""
import json
from pathlib import Path
import subprocess
from typing import Annotated, Literal

from mcp.server.fastmcp import FastMCP
from mcp.types import ToolAnnotations
from pydantic import Field

app = FastMCP("Astra logbook")
readonly = ToolAnnotations(readOnlyHint=True, destructiveHint=False, openWorldHint=False)
root = Path(__file__).resolve().parents[2]
Seed = Annotated[int, Field(ge=0, le=4294967295, strict=True)]
Being = Annotated[int, Field(ge=1, le=10**9, strict=True)]
Label = Annotated[str, Field(min_length=1, max_length=180)]


def query(tool, **filters):
    request = {"tool": tool, "filters": {k: v for k, v in filters.items() if v is not None}}
    result = subprocess.run(
        ["node", "research/tools/query.mjs"], cwd=root, input=json.dumps(request),
        text=True, capture_output=True, timeout=90, check=False,
    )
    if result.returncode:
        if result.stdout:
            raise ValueError(json.loads(result.stdout)["error"])
        raise RuntimeError("The local query failed. Check Node and the repository files.")
    return result.stdout.strip()


@app.tool(annotations=readonly)
def research_index() -> str:
    """List searchable studies, logbook run names and topics in this checkout."""
    return query("index")


@app.tool(annotations=readonly)
def find_evidence(
    study: Label | None = None,
    seed: Seed | None = None,
    being: Being | None = None,
    tick: Annotated[int, Field(ge=0, le=10**9, strict=True)] | None = None,
    topic: Label | None = None,
    arm: Label | None = None,
    text: Label | None = None,
    offset: Annotated[int, Field(ge=0, le=10**9)] = 0,
    limit: Annotated[int, Field(ge=1, le=20)] = 5,
) -> str:
    """Return matching evidence with paths, line numbers, total matches and next offset.
    Give the seed with any being ID. Matches include recorded counterparts.
    Filters are exact except for case-insensitive text. An empty result is inconclusive.
    """
    return query("find", **locals())


@app.tool(annotations=readonly)
def inspect_life(
    seed: Seed, being: Being, tick: Annotated[int, Field(ge=0, le=8000, strict=True)],
    version: Literal[11, 12, 13, 14, 15, 16, 17],
) -> str:
    """Replay a fresh v11, v12, v13, v14, v15, v16 or v17 world to the end of a tick. The last living action
    remains available on the death tick. No browser or user save is accessed.
    """
    return query("life", seed=seed, being=being, tick=tick, version=version)


@app.tool(annotations=readonly)
def follow_call(
    seed: Seed, being: Being, tick: Annotated[int, Field(ge=1, le=8000, strict=True)],
    version: Literal[11, 12, 13, 14, 15, 16, 17], omit: Literal["pair", "fragment"],
    horizon: Annotated[int, Field(ge=0, le=40, strict=True)] = 40,
) -> str:
    """Compare a learned pair or fragment with its one-time omission in a seeded replay.
    Returns ordinary and shared draws up to two days after the call, within 8,000 ticks.
    The shared simulation stops when population membership differs.
    """
    return query("follow", **locals())


@app.tool(annotations=readonly)
def unseen_journey(
    seed: Seed, being: Being, tick: Annotated[int, Field(ge=1, le=8000, strict=True)],
    version: Literal[13, 14, 15, 16, 17], until: Annotated[int, Field(ge=1, le=8000, strict=True)],
    offset: Annotated[int, Field(ge=0, le=8000)] = 0, limit: Annotated[int, Field(ge=1, le=20)] = 5,
) -> str:
    """Rebuild a journey of a day or longer outside every other being's view.
    Tick is the first unseen step. Until is the observation horizon. Returns the
    witnesses on either side, episode summary and a page of actual steps.
    """
    return query("absence", **locals())


if __name__ == "__main__":
    app.run(transport="stdio")
