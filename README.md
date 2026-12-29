# gtm_tracking_for_salla

Prompts and skills that let an LLM agent set up analytics and advertising tracking through Google Tag Manager on **Salla** stores, in the browser (web GTM) and on the server (server GTM on Stape).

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

Each prompt is one self-contained file for any LLM agent (Claude, ChatGPT, Codex, a local model). Each skill is the same workflow split into `SKILL.md` and `reference.md`. Server-side skills also carry `foundation.md`, a copy of [`server-side-core/foundation.md`](server-side-core/foundation.md). Edit only that file, then run `python3 scripts/sync-foundation.py` to rewrite the copies in the skills and prompts (`--check` reports a copy that differs).

## How they fit together

- **One shared Salla foundation.** All client-side builds use the same Salla dataLayer variables and triggers, named `EA - Core - salla_…` and `EA - Trigger - <Salla event>` (`::` written as a space), in a folder `EA - Core`. Whichever runs first creates them; the rest reuse them.
- **One shared server-side foundation.** [`server-side-core/foundation.md`](server-side-core/foundation.md) defines what every platform's server build depends on: the transport from web GTM to server GTM, the customer identity variable, customer-data persistence in cookies, the event ID shared by browser and server, click IDs, location, the purchase webhook and the single-source rule. Build it once per store; every platform reuses it.
- **Client-side first, then server-side.** A server build adds a second route for the same events. It needs the client-side tags to exist, and it changes three things in them: every event carries an event ID, every event carries matching data, and identity comes from the shared identity variable. The server-side foundation lists those changes.
- **Reuse, never duplicate.** Existing triggers and variables for the same Salla event or dataLayer path are reused whatever they are called.
- **Nothing is published.** Each build happens in its own workspace and stops for you to test in GTM Preview.

## Install every skill (Claude Code)

```bash
for d in */client-side/skill/*/ */server-side/skill/*/; do cp -r "$d" ~/.claude/skills/; done
```

## Conventions

- Tags `EA - <Platform> - <event>`, with the platform's own event name. Change the `EA` prefix to your own if you fork this.
- Pixel IDs and dataset IDs live only in a Constant variable, never hardcoded in a tag. Access tokens never go in this repository.
- Use Salla's `Order Completed` as the single purchase source in the browser after verifying the store. By default GA4 reports net merchandise in `value`. [Reconcile the receipt](ga4/client-side/skill/ga4-gtm-salla/reference.md#reconcile-the-receipt-before-choosing-a-purchase-value) and keep the order total and charges separate. Document the approved Ads revenue basis. OpenAI uses integer minor units.
- The browser tag and the server tag of one platform send the same event name and the same event ID for the same action. Without that pair the platform counts the action twice.
- [Run the pre-publication audit](audit/README.md) after every build. Verify consent, event types, actual transport, platform receipt and deduplication. Keep client evidence out of this repository.

## Notes

- All IDs, product data and customer values in these files are fictional.
- Template IDs (`cvt_…`) are the values seen when these were written; each build reads the real one from the installed template.
- Platform behaviour changes. Check the result in each platform's own test-events tool before relying on the data.
