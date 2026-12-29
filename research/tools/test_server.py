"""Exercise the local MCP connection, including errors and supported simulation versions."""
import json
from pathlib import Path
import sys
import unittest

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client


class LogbookTools(unittest.IsolatedAsyncioTestCase):
    async def test_stdio(self):
        server = Path(__file__).with_name("server.py").resolve()
        args = StdioServerParameters(command=sys.executable, args=["-B", str(server)])
        async with stdio_client(args) as pipes, ClientSession(*pipes) as client:
            await client.initialize()
            tools = (await client.list_tools()).tools
            self.assertEqual({t.name for t in tools}, {"research_index", "find_evidence", "inspect_life", "follow_call", "unseen_journey"})
            self.assertTrue(all(t.annotations.readOnlyHint for t in tools))

            async def ask(name, **values):
                reply = await client.call_tool(name, values)
                self.assertFalse(reply.isError, reply.content)
                return json.loads(reply.content[0].text)

            index = await ask("research_index")
            self.assertIn("reunions", index["studies"])
            gift = dict(study="motives", seed=73421, being=20, tick=13, arm="trait", limit=1)
            one = await ask("find_evidence", **gift)
            two = await ask("find_evidence", **gift, offset=one["next"])
            self.assertEqual((one["matches"], one["next"], two["next"]), (2, 1, None))
            for page, version in [(one, 11), (two, 12)]:
                row = page["rows"][0]
                self.assertIn(f"version={version}", row["detail"])
                self.assertIn("task=Share", row["detail"])
                self.assertTrue(row["line"] > 1)
            life = await ask("inspect_life", seed=73421, being=20, tick=13, version=11)
            self.assertEqual((life["parent"], life["action"]), (15, "Share"))

            # Query by the counterpart, then replay the focal being independently.
            reunion = await ask("find_evidence", study="reunions", seed=10111, being=33, tick=187)
            self.assertTrue(any("being=4 tick=187 source=33" in r["detail"] for r in reunion["rows"]))
            life = await ask("inspect_life", seed=10111, being=4, tick=187, version=12)
            self.assertEqual((life["version"], life["action"]), (12, "Approach another"))
            case = await ask("inspect_life", seed=73421, being=13, tick=97, version=13)
            self.assertEqual((case["watched"], case["attention"]["neutral"]), (8, 21))
            meal = await ask("find_evidence", study="attention", seed=11002, being=12, tick=94, arm="all")
            self.assertIn("source=27", meal["rows"][0]["detail"])
            ledger = await ask("find_evidence", study="provision", seed=13009, being=21, tick=113)
            self.assertTrue(any("inferred=21" in r["detail"] for r in ledger["rows"]))
            recipient = await ask("inspect_life", seed=13009, being=29, tick=113, version=14)
            self.assertEqual((recipient["watched"], recipient["lastMeal"]["who"]), (17, 21))
            audit = await ask("inspect_life", seed=14001, being=1, tick=1, version=15)
            self.assertEqual(audit["action"], audit["decision"]["cases"][0]["action"])
            fragment = await ask("find_evidence", study="exchange", seed=14205, being=11, tick=452)
            self.assertTrue(any("lastSource=11" in row["detail"] for row in fragment["rows"]))
            mix = await ask("inspect_life", seed=15107, being=24, tick=113, version=16)
            self.assertEqual((mix["action"], mix["decision"]["boundary"]["mixed"]), ("Wander", 1))
            self.assertEqual(mix["decision"]["actionOrder"][1], "Approach food")
            result = await ask("follow_call", seed=15107, being=24, tick=113, version=16, omit="pair")
            self.assertEqual(result["ordinary"]["firstRandomStateDifference"], 113)
            self.assertEqual(result["matched"]["through"], 153)
            self.assertLess(result["matched"]["snapshots"][-1]["distance"], .1)
            hidden = await ask("inspect_life", seed=17005, being=19, tick=67, version=17)
            self.assertTrue(hidden["decision"]["hiddenLineage"] and hidden["decision"]["kin"])
            self.assertFalse(any(row["code"] == "family" for row in hidden["decision"]["cases"]))
            reverse = await ask("find_evidence", study="kinship", seed=17005, being=16, tick=67, arm="neither")
            self.assertTrue(any("item=223" in r["detail"] for r in reverse["rows"]))
            case = await ask("inspect_life", seed=18001, being=5, tick=436, version=17)
            low, high, full = case["decision"]["hunger"]
            self.assertEqual((low["action"], high["action"]), ("Share", "Last seen"))
            self.assertLess(low["share"], high["share"])
            self.assertLess(high["share"], full["share"])
            entry = await ask("find_evidence", study="energy", seed=18001, being=48, tick=436)
            self.assertTrue(any("being=5 " in r["detail"] for r in entry["rows"]))
            trace = await ask("unseen_journey", seed=19001, being=23, tick=40, version=17,
                              until=150, offset=55, limit=2)
            self.assertEqual(trace["summary"]["end"], "death")
            self.assertEqual(trace["steps"][-1]["losses"]["food"], 14)
            self.assertIsNone(trace["next"])
            missing = await ask("find_evidence", study="reunions", seed=73421)
            self.assertEqual(missing["matches"], 0)
            self.assertIn("selective", missing["coverage"])

            for name, values in [
                ("follow_call", dict(seed=15107, being=24, tick=113, version=16, omit="pair", horizon=41)),
                ("follow_call", dict(seed=15107, being=24, tick=113, version=16, omit="fragment")),
                ("find_evidence", dict(being=20)),
                ("find_evidence", dict(study="../")),
                ("find_evidence", dict(limit=21)),
                ("inspect_life", dict(seed=1, being=1, tick=1, version=18)),
                ("inspect_life", dict(seed=73421, being=17, tick=130, version=11)),
            ]:
                self.assertTrue((await client.call_tool(name, values)).isError)


if __name__ == "__main__":
    unittest.main()
