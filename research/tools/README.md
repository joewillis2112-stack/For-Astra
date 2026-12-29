# Read the Astra logbook through MCP

An optional local client can look up an observation, check its source and replay a life from the seed. The server uses the repository's own [search](../logbook/catalog.mjs) and [replay](../logbook/observe.mjs). It does not connect to GitHub, read a browser save, open a listening port or change a simulation. The ordinary [Node commands](../logbook/guide.md) work without Python.

| Tool | Use | Example arguments |
|---|---|---|
| `research_index` | Discover studies, run names and topics | `{}` |
| `find_evidence` | Look up the recorded moment with its path and row | `{"study":"reunions","seed":10111,"being":4,"tick":187}` |
| `inspect_life` | Rebuild a single life at the end of that tick | `{"seed":10111,"being":4,"tick":187,"version":12}` |
| `follow_call` | Follow one pair or fragment omission for up to two days | `{"seed":16003,"being":43,"tick":889,"version":16,"omit":"pair"}` |
| `unseen_journey` | Verify a gap in sight and page through the actions | `{"seed":19001,"being":23,"tick":40,"version":17,"until":150,"offset":55,"limit":2}` |

The #4 example returns a record showing that #4 attended to #33 with another known individual in view. The replay independently returns the action **Approach another** and the body's state after moving. The complete experiment, code and diagram are [here](../reunions/README.md).

For food memory use `find_evidence` with `{"study":"provision","seed":13009,"being":21,"tick":113}` and `inspect_life` with `{"seed":13009,"being":29,"tick":113,"version":14}`. Compare the verified sender with the candidate in the eater’s own record.

For a partially recognized call, use `inspect_life` with `{"seed":14205,"being":49,"tick":452,"version":15}`. The `decision` record describes the conditions before movement, separate from the end-of-tick state. Compare `actual`, `fragment` and `earlier` in `decision.cases`. Search the corresponding rows using `find_evidence` with `{"study":"exchange","seed":14205,"being":49,"tick":452}`.

For the [mixed pair](../hearing/README.md), use `inspect_life` with `{"seed":15107,"being":24,"tick":113,"version":16}`. The fields in `decision.boundary` distinguish the previous and current sources from the first two that produced this pairing. Use `decision.actionOrder` to read each case’s probability vector.

For the [two-day follow-up](../consequences/README.md), `follow_call` accepts `omit` of `pair` or `fragment` and an optional `horizon` from 0 to 40. Tick plus horizon must fit in 8,000. It returns a short comparison at the decision, day one and the endpoint, including observed losses and recovery. Event times are absolute ticks. An unavailable learned influence returns an error. A shared run can stop earlier than an ordinary one.

For [two-way meals](../kinship/README.md) try `find_evidence` with `{"study":"kinship","seed":17005,"being":19,"tick":67,"arm":"neither"}` and `inspect_life` with `{"seed":17005,"being":19,"tick":67,"version":17}`. In this world the observer reports the shared founding line. Neither the controller nor its sharing rule receives that label.

For [energy and sharing](../energy/README.md), use `find_evidence` with `{"study":"energy","seed":18001,"being":5,"tick":436}`. Use `inspect_life` with `{"seed":18001,"being":5,"tick":436,"version":17}` and compare `decision.draw` to each interval beginning at `decision.hunger[].shareStart` with width `share`. This extra field is available on v17 turns with an eligible recipient who has empty hands.

For [out of sight](../absence/README.md), `tick` is the **first unseen action** and `until` is the observation horizon. A stretch of 20 or more ticks may still be open at that horizon. The tool rebuilds v13 through v17 even if the being has left the recent death archive. In the example above the last two actions include the meal and immersion losses. For the birth try `{"seed":19102,"being":31,"tick":170,"version":17,"until":417,"offset":246}`. The lists under `after.probe` report who could still see the subject under each single change.

## Local use

Tested with Python 3.12, the Python MCP SDK 1.29.0 and Node 24. In a trusted checkout, use a Python environment with the package in [requirements.txt](requirements.txt). To run the end-to-end test from the project root, use `python -B research/tools/test_server.py`. It starts a child process over standard input and output and closes it after the checks. The test neither registers the server nor changes client settings.

For clients that support local stdio servers, an example entry looks like this. Use paths to the chosen interpreter and checkout, with Node on the child process's PATH.

```json
{
  "mcpServers": {
    "astra-logbook": {
      "command": "/absolute/path/to/python",
      "args": ["-B", "/absolute/path/to/For-Astra/research/tools/server.py"]
    }
  }
}
```

The interface has four fixed operations. Each creates a fresh Node reader. Treat a checkout as executable code because replay loads the local simulation. No credentials, account configuration or remote database are needed. Only use a client that may receive the returned research records.

## Reading results

- The evidence search accepts study or run name, topic, seed, being, tick, arm and case-insensitive text. Use the seed with a being ID. Matches include explicitly indexed counterparts. Check direction and version in the row.
- The default page has five rows, with a maximum of 20. The reply reports total matches and the next offset. An empty result only tells you about indexed coverage.
- Replay takes an explicit version of 11, 12, 13, 14, 15, 16 or 17 and a tick from 0 to 8,000. The final action remains available on the death tick. The adapter bounds replay to five years and 90 seconds per request. The command line supports longer runs. Results refer to the rules in the current checkout. Use the study revision to reproduce older versions.

## Tool assessment

The GitHub connector already handles scoped repository reads, commits and verification. Local Node runs can retain full event records while the MCP tools return short, addressable excerpts. A separate hosted analytics store would introduce a second copy of the evidence. The browser and hosting integrations reviewed for this pass did not supply a necessary capability for these offline experiments. No account connections, scheduled jobs or hosted services were added.
