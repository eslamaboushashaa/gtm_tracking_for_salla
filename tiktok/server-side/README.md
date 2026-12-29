# TikTok — server-side

TikTok Events API for a Salla store, built in a server GTM container on Stape and paired with the [client-side build](../client-side/).

| Path | Use it when |
|---|---|
| [`tiktok-events-api-sgtm-salla-prompt.md`](tiktok-events-api-sgtm-salla-prompt.md) | You use any LLM agent. One self-contained file: workflow, reference and the shared server-side foundation. Paste it in and fill the inputs. |
| [`skill/tiktok-events-api-sgtm-salla/`](skill/tiktok-events-api-sgtm-salla/) | You use Claude Code. `SKILL.md` is the workflow, `reference.md` is the platform detail, `foundation.md` is a copy of [`server-side-core/foundation.md`](../../server-side-core/foundation.md). |

Build the client-side skill first. The server build adds a second route for the same events and changes the browser tags so that every event carries the shared event ID and customer matching data.

```bash
cp -r skill/tiktok-events-api-sgtm-salla ~/.claude/skills/
```

Nothing is published. Run the [pre-publication audit](../../audit/README.md) before release.
