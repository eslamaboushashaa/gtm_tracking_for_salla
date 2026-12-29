# Google Ads for Salla

Read [Master instructions](../MASTER.md) first. Ask the user which event source the store uses: the Stape app's events or Salla's own events. Native Salla names and paths below apply only to the native adapter. Verify the actual store before creating any trigger.

| Route | Folder | What it builds |
|---|---|---|
| Client-side (web GTM) | [`client-side/`](client-side/) | Google Ads conversion tags in the browser |
| Server-side (server GTM on Stape) | [`server-side/`](server-side/) | Server conversions and enhanced conversions, sharing one event ID and the same customer data with the browser tags |

Build client-side first, then server-side. The rest of this page describes the client-side build.

Paste the [standalone prompt](client-side/google-ads-gtm-salla-prompt.md) into a GTM-enabled agent or install the [skill](client-side/skill/google-ads-gtm-salla/SKILL.md) with its [reference](client-side/skill/google-ads-gtm-salla/reference.md). Provide the store and workspace details, Ads conversion owner, action ID and label per goal, revenue policy and enhanced conversions scope, and the intended delivery route.

The build stops in the draft workspace. Run the [pre-publication audit](../audit/README.md) before deciding whether to release it.
