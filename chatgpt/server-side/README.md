# ChatGPT Ads (OpenAI) — server-side status

There is no server-side build for the OpenAI pixel in this repository.

- No server GTM template or server-to-server conversion endpoint for ChatGPT Ads has been verified by this repository. Do not build one from memory or from another platform's pattern.
- Before any work, check OpenAI's current advertiser documentation for a server-side or conversions API. If one exists, build it on the shared [`server-side-core/foundation.md`](../../server-side-core/foundation.md): same Data Tag transport, same identity variable, same event ID as the browser pixel, same purchase rules.
- Until then the [client-side build](../client-side/) is the only route, and the foundation's identity and single-source rules still apply to it.
