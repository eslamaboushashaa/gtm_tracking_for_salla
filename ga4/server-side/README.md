# Google Analytics 4 — server-side

GA4 through the server container for a Salla store, built in a server GTM container on Stape and paired with the [client-side build](../client-side/).

| Path | Use it when |
|---|---|
| [`ga4-sgtm-salla-prompt.md`](ga4-sgtm-salla-prompt.md) | You use any LLM agent. One self-contained file: workflow, reference and the shared server-side foundation. Paste it in and fill the inputs. |
| [`skill/ga4-sgtm-salla/`](skill/ga4-sgtm-salla/) | You use Claude Code. `SKILL.md` is the workflow, `reference.md` is the platform detail, `foundation.md` is a copy of [`server-side-core/foundation.md`](../../server-side-core/foundation.md). |

Follow the [Master instructions](../../MASTER.md). Use one GA4 forwarding path and one Ads conversion per intended action. Validate the new route before any authorized cutover. Never turn on parallel equivalent delivery.

```bash
cp -r skill/ga4-sgtm-salla ~/.claude/skills/
```

Nothing is published. Run the [pre-publication audit](../../audit/README.md) before release.
