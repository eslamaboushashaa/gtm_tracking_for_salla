---
name: ga4-gtm-salla
description: Build or review GA4 tracking for Salla through web and server Google Tag Manager without publishing.
---

# GA4 through GTM for Salla

Read `master.md` first (embedded in a pasted prompt). Its event-source question, matrix and identity rules govern this workflow. Ask the user which event source the store uses before anything else. Select only observed actions. Tables using native Salla names describe the alternative adapter. Never build both for one action.

Set up GA4 for a Salla store in an unpublished workspace. Read the reference before starting. For audit-only requests skip all writes and use Preview.

## Inputs

- Authorized store URL, GTM account, web container and workspace
- GA4 property, stream, G- measurement ID and checkout domains
- Delivery route and, for server delivery, the server container, tagging URL and workspace
- Approved actions, consent policy, store currency, catalog key and test checkout method

Resolve inputs from the approved brief and verified configuration. Stop on an account mismatch. Ask for missing decisions. Never request credentials in chat.

Confirm whether a separate gross order total is needed. Preserve the standard GA4 value. Record the agreed treatment of tax, shipping, COD fees and discounts.

## Workflow

1. Capture a read-only baseline of existing tags, variables, triggers, duplicates and routes. Check live Salla pushes using a safe test session. Never export personal data.
2. Use the authorized draft workspace. Only create one if the build calls for it. Reuse matching EA - Core variables and exact case-sensitive EA - Trigger - <Salla event> (`::` written as a space) triggers after checking conditions and types. Use EA - GA4 for the platform folder and tag prefix. Put destination IDs in constants. Record the source, trigger and purpose in notes. Leave existing unrelated assets untouched.
3. Apply the reference event and field mappings. Set consent defaults before measurement and propagate updates to the server. Check analytics_storage, ad_storage, ad_user_data and ad_personalization against the approved policy. Distinguish basic blocking from advanced cookieless pings. If unknown, keep the affected build blocked.
4. Compile the drafts, then connect Preview. Trigger each action once and wait at least two seconds. Compare the current push, variables, firing conditions, Network, server requests, outgoing vendor payload and platform diagnostics. Include a negative control, a second intentional action, a reload and denied consent. Only use an approved test purchase.
5. Report created and reused entities, test evidence per event, unverified stages and blockers. Never publish, create a version, alter account goals or place a live order.

[Consent in server GTM](https://developers.google.com/tag-platform/tag-manager/server-side/consent-mode) · [Preview](https://developers.google.com/tag-platform/tag-manager/server-side/debug)