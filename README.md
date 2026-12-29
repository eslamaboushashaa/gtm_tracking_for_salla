# gtm_tracking_for_salla

Start with [Master instructions](MASTER.md). They define the **event-source question** (asked at the start of every build), [event mapping matrix](MASTER.md#event-mapping-matrix), [customer resolution](MASTER.md#identity-resolution), [template compatibility](MASTER.md#template-compatibility) and delivery checks. The native Salla/GTM app is a separate verified source. Use the existing [audit and monitoring guide](audit/README.md) before and after release.

| Platform | Folder | Client-side (web GTM) | Server-side (server GTM) |
|---|---|---|---|
| Meta (Facebook) | [`meta/`](meta/) | Meta Pixel — `meta-pixel-gtm-salla` | Conversions API — `meta-capi-sgtm-salla` |
| TikTok | [`tiktok/`](tiktok/) | TikTok Pixel — `tiktok-pixel-gtm-salla` | Events API — `tiktok-events-api-sgtm-salla` |
| Snapchat | [`snapchat/`](snapchat/) | Snap Pixel — `snap-pixel-gtm-salla` | Conversions API — `snap-capi-sgtm-salla` |
| Google Analytics 4 | [`ga4/`](ga4/) | GA4 tags — `ga4-gtm-salla` | GA4 through the server container — `ga4-sgtm-salla` |
| Google Ads | [`google-ads/`](google-ads/) | Conversion tags — `google-ads-gtm-salla` | Server conversions and enhanced conversions — `google-ads-sgtm-salla` |
| ChatGPT Ads (OpenAI) | [`chatgpt/`](chatgpt/) | OpenAI pixel — `chatgpt-ads-pixel-gtm-salla` | Status note only: no verified server route yet |

Every platform folder has the same layout:

```
<platform>/
  README.md
  client-side/   browser tags: a paste-and-run prompt and a Claude Code skill
  server-side/   server tags: a paste-and-run prompt and a Claude Code skill
```

Each of the five core platforms has a pasteable prompt and an installable skill. Edit MASTER.md, core/rules.js, server-side-core/foundation.md and the platform SKILL.md / reference.md sources. Run `python3 scripts/sync-foundation.py` to rebuild prompts and shared copies. Verify with `python3 scripts/sync-foundation.py --check` and `node --test tests/*.test.js`. Server Ads also needs a verified GA4 route. ChatGPT Ads is separate from these five workflows.

## How they fit together

- **One shared Salla foundation.** All client-side builds use the same Salla dataLayer variables and triggers, named `EA - Core - salla_…` and `EA - Trigger - <Salla event>` (`::` written as a space), in a folder `EA - Core`. Whichever runs first creates them; the rest reuse them.
- **One shared server-side foundation.** [`server-side-core/foundation.md`](server-side-core/foundation.md) defines what every platform's server build depends on: the transport from web GTM to server GTM, the customer identity variable, customer-data persistence in cookies, the event ID shared by browser and server, click IDs, location, the purchase webhook and the single-source rule. Build it once per store; every platform reuses it.
- **Client-side first.** Pair supported Meta, Snap and TikTok events. Forward GA4 once through the tagging server. Deliver Google Ads once per intended conversion action.
- **Reuse, never duplicate.** Existing triggers and variables for the same Salla event or dataLayer path are reused whatever they are called.
- **Nothing is published.** Each build happens in its own workspace and stops for you to test in GTM Preview.

## Install every skill (Claude Code)

```bash
for d in */client-side/skill/*/ */server-side/skill/*/; do cp -r "$d" ~/.claude/skills/; done
```

## Conventions

- Tags `EA - <Platform> - <event>`, with the platform's own event name. Change the `EA` prefix to your own if you fork this.
- Pixel IDs and dataset IDs live only in a Constant variable, never hardcoded in a tag. Access tokens never go in this repository.
- **Ask the event source first.** On the Stape source check decoration and read ecommerce.transaction_id on the selected purchase. Only use `Order Completed` and `0.order_id` on the native adapter. Reconcile the webhook key and [receipt](ga4/client-side/skill/ga4-gtm-salla/reference.md#reconcile-the-receipt-before-choosing-a-purchase-value). GA4 value is net merchandise. Document the Ads basis.
- Advertising matching is on by default on every event. A customer identified once stays identified on later events in the same browser (stored identity and Event Enhancement, foundation section 4). Set GA4 user_id to null on logout.
- [Run the pre-publication audit](audit/README.md) after every build. Verify consent, event types, actual transport, platform receipt and deduplication. Keep client evidence out of this repository.

## Local verification

Use Python 3 and Node.js 20+ from the repository root. No client account, package installation or live traffic is needed.

```sh
python3 scripts/sync-foundation.py --check
node --test tests/*.test.js
```

The tests run the same helpers included in the prompts. They verify sample mappings, routing and local key stability. They cannot prove webhook delivery, an atomic store, real platform deduplication or an EMQ score. Record those separately in the [existing audit](audit/README.md#post-release-monitoring).

## Notes

- All IDs, product data and customer values in these files are fictional.
- Template IDs (`cvt_…`) are the values seen when these were written; each build reads the real one from the installed template.
- Platform behaviour changes. Check the result in each platform's own test-events tool before relying on the data.
