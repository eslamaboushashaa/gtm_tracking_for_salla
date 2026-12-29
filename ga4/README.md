# GA4 for Salla

Read [Master instructions](../MASTER.md) first. Ask the user which event source the store uses: the Stape app's events or Salla's own events. Native Salla names and paths below apply only to the native adapter. Verify the actual store before creating any trigger.

| Route | Folder | What it builds |
|---|---|---|
| Client-side (web GTM) | [`client-side/`](client-side/) | GA4 tags in the browser |
| Server-side (server GTM on Stape) | [`server-side/`](server-side/) | GA4 through the server container, sharing one event ID and the same customer data with the browser tags |

Build client-side first, then server-side. The rest of this page describes the client-side build.

Paste the [standalone prompt](client-side/ga4-gtm-salla-prompt.md) into a GTM-enabled agent or install the [skill](client-side/skill/ga4-gtm-salla/SKILL.md) with its [reference](client-side/skill/ga4-gtm-salla/reference.md). Provide the store and workspace details, GA4 property, stream, G- measurement ID and checkout domains, and the intended delivery route.

The build stops in the draft workspace. Run the [pre-publication audit](../audit/README.md) before deciding whether to release it.
