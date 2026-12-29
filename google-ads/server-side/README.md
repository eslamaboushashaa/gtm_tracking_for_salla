# Google Ads — server-side

Server conversions and enhanced conversions for a Salla store, built in a server GTM container on Stape and paired with the [client-side build](../client-side/).

| Path | Use it when |
|---|---|
| [`google-ads-sgtm-salla-prompt.md`](google-ads-sgtm-salla-prompt.md) | You use any LLM agent. One self-contained file: workflow, reference and the shared server-side foundation. Paste it in and fill the inputs. |
| [`skill/google-ads-sgtm-salla/`](skill/google-ads-sgtm-salla/) | You use Claude Code. `SKILL.md` is the workflow, `reference.md` is the platform detail, `foundation.md` is a copy of [`server-side-core/foundation.md`](../../server-side-core/foundation.md). |

Follow the [Master instructions](../../MASTER.md). Use one GA4 forwarding path and one Ads conversion per intended action. Validate the new route before any authorized cutover. Never turn on parallel equivalent delivery.

```bash
cp -r skill/google-ads-sgtm-salla ~/.claude/skills/
```

Nothing is published. Run the [pre-publication audit](../../audit/README.md) before release.
