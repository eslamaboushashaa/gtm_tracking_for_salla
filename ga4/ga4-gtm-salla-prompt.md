# GA4 through GTM for Salla

Set up GA4 for a Salla store in an unpublished workspace. Read the reference before starting. For audit-only requests skip all writes and use Preview.

## Inputs

- Authorized store URL, GTM account, web container and workspace
- GA4 property, stream, G- measurement ID and checkout domains
- Delivery route and, for server delivery, the server container, tagging URL and workspace
- Approved actions, consent policy, store currency, catalog key and test checkout method

Resolve inputs from the approved brief and verified configuration. Stop on an account mismatch. Ask for missing decisions. Never request credentials in chat.

## Workflow

1. Capture a read-only baseline of existing tags, variables, triggers, duplicates and routes. Check live Salla pushes using a safe test session. Never export personal data.
2. Use the authorized draft workspace. Only create one if the build calls for it. Reuse matching EA - Core variables and exact case-sensitive EA - Trigger - <Salla event> triggers after checking conditions and types. Use EA - GA4 for the platform folder and tag prefix. Put destination IDs in constants. Record the source, trigger and purpose in notes. Leave existing unrelated assets untouched.
3. Apply the reference event and field mappings. Set consent defaults before measurement and propagate updates to the server. Check analytics_storage, ad_storage, ad_user_data and ad_personalization against the approved policy. Distinguish basic blocking from advanced cookieless pings. If unknown, keep the affected build blocked.
4. Compile the drafts, then connect Preview. Trigger each action once and wait at least two seconds. Compare the current push, variables, firing conditions, Network, server requests, outgoing vendor payload and platform diagnostics. Include a negative control, a second intentional action, a reload and denied consent. Only use an approved test purchase.
5. Report created and reused entities, test evidence per event, unverified stages and blockers. Never publish, create a version, alter account goals or place a live order.

[Consent in server GTM](https://developers.google.com/tag-platform/tag-manager/server-side/consent-mode) · [Preview](https://developers.google.com/tag-platform/tag-manager/server-side/debug)

# REFERENCE — GA4 ecommerce for Salla

## Delivery

1. Match property, web stream, measurement ID, domain, web container and, when applicable, tagging URL and server container. Inventory native Salla integrations, Google tag destinations, enhanced measurement and duplicate GTM snippets. Confirm the active dataLayer name. Compare the actual event sequence to the samples.
2. Reuse one Google tag for the stream. For server delivery set its configuration parameter `server_container_url` to the verified HTTPS tagging URL. Ensure configuration runs before event tags. Choose automatic page_view or a controlled manual send. Check route changes and checkout domains for page duplication, referrer, session and client continuity.
3. In web GTM create GA4 Event tags with explicit parameter mappings below. Avoid sending the entire Salla ecommerce object. Read the current event in Preview. A version 2 Data Layer Variable can retain old nested values. Reuse variables only after checking semantics and type. For a custom ecommerce object clear old ecommerce state before a new push. Never overwrite the store's own dataLayer.
4. In server GTM verify a GA4 client claims the request. Scope the forwarding GA4 tag to that client and the intended stream. Preserve the allowed events including session and engagement signals. Use transformations to remove advertising-only fields before GA4 dispatch. Never add a parallel direct copy to the same stream for reliability. For a migration comparison Google describes separate properties. Treat deliberate Data Manager uploads as a separate integration.
5. Verify one logical hit in browser Network, server Preview and GA4 DebugView. Check debug_mode is active only for debugging. A successful HTTP response does not prove that ecommerce fields populated. Reconcile item and transaction totals with the approved order later.

## Event map

| Current Salla signal | GA4 event | Build from the current action |
|---|---|---|
| Page or verified route change | page_view | Sanitized page_location, page_title and page_referrer strings |
| impressions | view_item_list | Verified ecommerce.impressions mapped to items, list name or ID if known |
| Product Viewed | view_item | One item from 0.id, 0.name, 0.price and verified currency |
| Products Searched | search | Sanitized search_term string. Check automatic view_search_results separately. |
| Product Added | add_to_cart | 0.price × units added from 0.quantity. Ignore stale 0.value and legacy addToCart. Verify widget duplicate pushes. |
| Product Added to Wishlist | add_to_wishlist | Require a successful change and the actual item. Skip if the push lacks products and there is no reliable correlation. |
| Confirmed cart removal | remove_from_cart | Removed units, never remaining stock or a zero remaining quantity |
| Cart opened | view_cart | Current cart snapshot with all lines |
| checkout::started | begin_checkout | Join only to a verified fresh cart. The sample push has value and currency only. Flag missing items as incomplete. |
| Confirmed shipping or payment step | add_shipping_info or add_payment_info | Current items and applicable shipping_tier or payment_type string. Apple Pay start alone cannot establish coverage. |
| Order Completed | purchase | 0.order_id, 0.products, currency, tax and shipping. Exclude duplicate purchase and mobile::order.placed pushes. |
| Confirmed refund if in scope | refund | Original transaction_id and actual refunded lines and units for partial refunds. Keep separate partial refunds distinct. |

## Payload and privacy checks

### Salla checkout and revenue decisions

These rules take priority over the sample mappings below. Confirm the store's reporting basis first. For ad platforms, choose either paid total or merchandise after discounts excluding tax and fees as agreed with the merchant. Keep it consistent across web and server. If using net merchandise, replace the sample paid-total mappings and reconcile line prices, units, VAT, shipping, fees and discount rounding. For GA4 use net merchandise. Check whether Salla's nested tax field is a rate. Validate the actual tax amount against the order. Never remove VAT twice.

Verify the checkout signal in Preview. If checkout::started is absent on a hosted checkout, investigate cart::submitted on the cart page. Require a successful transition to checkout and a current cart snapshot. On stores that expose them, check boolean success and data.next_step.to on the same message. Capture the allowed cart fields before navigation. Reject failed submissions, stale state and simple button clicks. Choose one primary signal and test a flow where both are present. Replace the trigger and its dependent value, currency and item variables together. Do not leave both triggers counting the same entry.

Verify the raw push and GTM's merged values separately. Do not assume the raw object contains the same gtm.uniqueEventId as Preview or that they have the same type. If using a normalized event, emit it only from the accepted response and limit it to approved fields. A successful unit test with an invented event ID cannot establish runtime behavior.

- Require a real items array for item-based events, up to 200 objects. Each needs a string item_id or item_name. Prefer both. Map product_id on order lines to the same catalog key used on views. Keep SKU leading zeros. item_brand, item_variant, item_category and coupon are strings. index is numeric.
- For monetary events use numeric value = sum of discounted unit price × quantity for affected lines. Exclude tax and shipping from purchase value and send them separately as numbers. Supply uppercase ISO 4217 currency at event level with value. Item discount is the unit discount amount. Do not subtract it twice. Resolve order-level discounts, inclusive VAT and COD fees against Salla before declaring parity.
- Validate decimal strings before Number conversion. Reject empty, null, boolean, malformed or non-finite inputs. Keep zero and use currency precision. Use positive integer counts for physical units. Missing GA4 quantity defaults to one only when that matches the actual action.
- Purchase transaction_id is a stable, unique, nonempty string without personal data. Suppress reloads and retries at source. GA4 purchase deduplication does not justify duplicating other browser and server events.

Example of resolved GA4 purchase parameters for two units at 98 SAR, with 7 shipping and zero tax. Salla's paid amount is 203 SAR.

```json
{
  "transaction_id": "TEST-0042",
  "currency": "SAR",
  "value": 196,
  "shipping": 7,
  "tax": 0,
  "items": [{"item_id":"0012","item_name":"Sample","price":98,"quantity":2}]
}
```

Never put email, phone, names, address, payment data or matching hashes in ordinary event parameters, user properties, URLs, titles, search terms or user_id. If permitted, user_id is a stable opaque internal ID for signed-in users. Clear it on logout. Keep advertising matching data out of Analytics. A separately enabled Google user-provided data feature requires its own policy review, dedicated user_data mapping and consent. For Measurement Protocol use the documented normalized and hashed fields. Do not infer permission from an Ads setup. Enable URL redaction as an additional safeguard when authorized.

[Events](https://developers.google.com/analytics/devguides/collection/ga4/reference/events) · [Ecommerce](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce) · [Server route](https://developers.google.com/tag-platform/tag-manager/server-side/send-data) · [Parallel measurement](https://developers.google.com/tag-platform/learn/sst-fundamentals/5-sst-setup-analytics) · [Purchase deduplication](https://support.google.com/analytics/answer/12313109) · [PII](https://support.google.com/analytics/answer/6366371) · [User data](https://developers.google.com/analytics/devguides/collection/ga4/uid-data) · [DebugView](https://support.google.com/analytics/answer/7201382)
