# Ecommerce tracking before publication

Use this file as a read-only agent prompt. Audit the named store, unpublished web and server workspaces and approved destinations. Verify their IDs before inspection. Never publish, create versions, change tags, alter consent configuration or place an unapproved order. Keep findings private. If Preview is unavailable, label static findings separately and stop short of runtime sign-off.

For each enabled platform read the matching implementation reference. Use the current store and catalog to verify sample assumptions.

[chatgpt](../chatgpt/client-side/skill/chatgpt-ads-pixel-gtm-salla/reference.md) · [ga4](../ga4/client-side/skill/ga4-gtm-salla/reference.md) · [google-ads](../google-ads/client-side/skill/google-ads-gtm-salla/reference.md) · [meta](../meta/client-side/skill/meta-pixel-gtm-salla/reference.md) · [snapchat](../snapchat/client-side/skill/snap-pixel-gtm-salla/reference.md) · [tiktok](../tiktok/client-side/skill/tiktok-pixel-gtm-salla/reference.md)

Every check starts as untested. Record configuration, observed traffic and platform receipt separately.

## Choose the routes

| Destination | Expected result for one action | Duplicate checks |
|---|---|---|
| GA4 | Browser Google tag sends the event to the tagging server. Its GA4 client claims the request. One server GA4 tag forwards it to the intended stream. | Check native integrations, automatic page views, hard-coded tags and custom events. Google recommends separate properties for parallel comparisons. Purchase transaction IDs protect purchases, with no general guarantee for cart and page events. |
| Google Ads | One intended conversion per configured action, with the correct conversion ID and label. A browser Google tag and linker can support the server route. | Google recommends removing equivalent browser conversion tags after server validation. Matching transaction IDs deduplicate within the same conversion action. Check whether a GA4 import and a native purchase are both primary for the same goal. |
| Meta | One Pixel event and one CAPI event for each action configured for both. | Same dataset, exactly matching event names and Pixel eventID = CAPI event_id. Use a new ID for each distinct action. Preserve the ID for retries. Check deduplication in Events Manager. |

Google also documents multi-source measurement for eligible setups using separate uploads and transaction IDs. Verify eligibility and the source type before relying on it. Ordinary duplicate web and server tags do not establish that setup.

## Test sequence

1. Confirm the store, web and server workspaces and destination IDs. Record the workspace versions, test time, consent state, starting cart and existing integrations. Preview may still send real hits. Use an approved test order path for purchase.
2. Start server Preview where available and web Preview for the unpublished workspace. Confirm the debug session is receiving the correct hostname and container. Open Network with Preserve log. Start with an idle interval to identify background traffic.
3. Perform one action. Wait at least two seconds without clicking again. Extend the interval for navigation, batching, delayed events or retries. Record the time, action, success state, data layer event, trigger conditions, fired and blocked tags, and network requests. Check whether one action legitimately produced several distinct events.
4. Match the browser request to the server Preview request, claiming client, event data, transformations, tag result, vendor request and response. Count logical events within batched payloads. Separate redirects and consent pings from conversions.
5. Verify JavaScript types at the source and in Preview, then inspect decoded requests and typed JSON where applicable. URL query strings are text on the wire. A visible value of 19.5 in a query alone does not establish its JavaScript type. Watch for quoted numbers, double-encoded arrays, stale fields, undefined values and lost leading zeros in IDs.
6. After the route passes, repeat isolated actions in platform diagnostics. Record any delivery gaps or access limits. Keep screenshots dated, cropped to the relevant evidence and free of personal data and secrets. Avoid storing raw HAR files, cookies, hashes or request URLs with credentials.

## Event coverage

Use the actual configured trigger inventory. For each row also test an action that should leave the trigger inactive.

| Action | GA4 if implemented | Meta if implemented | Check |
|---|---|---|---|
| Load page or change route | page_view | PageView | Exactly once per intended view, including history changes |
| View list, then select one item in a separate step | view_item_list, select_item | As configured | Correct displayed products and list context, then selected product only |
| View product | view_item | ViewContent | Variant and product ID match catalog, unit price matches page |
| Search | search or view_search_results | Search | Confirm query field and avoid double counts from automatic tracking |
| Add to wishlist | add_to_wishlist | AddToWishlist | Successful change only |
| Add or remove units | add_to_cart, remove_from_cart | AddToCart on add | Quantity and value reflect the change, including repeated add of the same SKU |
| Open cart | view_cart | As configured | Entire cart including multiple different items |
| Enter checkout | begin_checkout | InitiateCheckout | Correct cart, currency, coupon and unit count. Check failed navigation |
| Submit shipping or payment selection | add_shipping_info, add_payment_info | AddPaymentInfo for payment | Correct step, no sensitive payment details |
| Complete approved test purchase | purchase | Purchase | One confirmed order, consistent ID, totals, tax and shipping. Check reload and failed checkout |

## Parameter checks

- GA4 ecommerce uses an items array with at least one of item_id or item_name per item. Prefer both as strings. Check numeric price and quantity. Omitted quantity defaults to one. Use the discounted unit price and avoid double subtraction. For standard GA4 value-bearing ecommerce events such as add_to_cart and purchase, verify numeric value equals the sum of price × quantity for the affected items, excluding shipping and tax. Supply event-level ISO 4217 currency with value. For purchase require a unique, nonempty transaction_id string without customer information. Check shipping and tax separately as numbers.
- Google Ads uses a numeric conversion value and a currency code for dynamic monetary conversions. Verify the configured revenue basis against the order. For cart data, validate each Merchant Center ID as a string, unit price as a number, and quantity as an integer. Check items.id for direct Ads and items.item_id for Analytics. Verify transaction ID mapping, conversion label and consent for enhanced conversions.
- Meta Purchase requires numeric value and currency. Check content_ids as an actual array, even for one SKU. Pixel supports strings or integers. Prefer strings matching the catalog exactly. If contents is used, check an array of objects with id and quantity plus numeric item_price when supplied. Check content_type against product or product_group and num_items against units. Required fields vary by event and catalog use.
- For CAPI web events check event_name, event_time in Unix seconds, action_source set to website, event_source_url, client_user_agent and permitted user_data fields. Check normalization and hashing rules for customer fields. Do not hash fbp, fbc, IP address or user agent. Check that prohibited data does not leak into GA4, URLs or event names.
- Illustrative arithmetic test with no tax or shipping in item prices. Two units at 19.50 and one at 7.25 give 46.25 for the cart and 7.25 for the last single-unit add. Removing one 19.50 unit leaves 26.75.

## Salla purchase and checkout checks

1. Save the [approved receipt mapping](../ga4/client-side/skill/ga4-gtm-salla/reference.md#reconcile-the-receipt-before-choosing-a-purchase-value) and distinguish amount due from payment collected. Example in SAR with all charges before VAT and no other adjustments. Merchandise 90 + shipping 12 + COD fee 6 + tax 16.20 = total 124.20. Under Google's standard mapping check `value=90` and, where configured, `order_total=124.2`. For an explicit gross exception check `items_subtotal=90` and `value=124.2`. Record the exception and any effect on imported Ads goals. Verify the typed final payload and GA4 DebugView, including payment method, transaction ID and quantities.
2. Exercise a failed submission. A cart may display a quantity the checkout rejects. An HTTP 422 with `cart_error.code=max_qty` or a `cart::submit.failed` message must not trigger begin_checkout, InitiateCheckout or purchase. Reconcile stock and obtain approval for any change to a real test order. Test a separate successful transition.
3. With Network preservation enabled, inspect the actual event name in query parameters or POST form data. A successful automatic `SubscribedButtonClick` is insufficient evidence of InitiateCheckout. Count distinct source requests, match exact event names and IDs across browser and server, and revisit processing status after it settles. Keep missing sources visible even when a server row says Deduplicated. Never infer a transaction count from the raw Test Events row count.
4. Compare the published versions and the preview workspaces. Resolve any sync conflict against the intended live version after comparing local changes and references. Recheck the changes list and compile before trusting a retest. Remove temporary test codes after testing without discarding anyone else's edits.

## Platform evidence

- GA4 DebugView should show the intended device, event and parameters. Check debug mode forwarding and consent before interpreting missing events.
- Google Ads conversion diagnostics and Tag Assistant can verify tagging for the selected conversion action. Separate verification from attribution. A successful HTTP status alone does not establish a counted conversion.
- Meta Test Events should show matching browser and server events. Confirm the server uses the correct temporary test_event_code where needed and check processing errors. Record match quality by event and date separately from delivery. A test event alone cannot establish a match quality trend.

## Official references

- [Google server-side collection and parallel measurement](https://developers.google.com/tag-platform/learn/sst-fundamentals/5-sst-setup-analytics) and [server Preview](https://developers.google.com/tag-platform/tag-manager/server-side/debug)
- [GA4 event reference](https://developers.google.com/analytics/devguides/collection/ga4/reference/events), [ecommerce](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce), [purchase deduplication](https://support.google.com/analytics/answer/12313109), [Data Manager API deduplication](https://developers.google.com/data-manager/api/devguides/events/analytics/recommended-custom-events/send-events), [multi-source purchases](https://support.google.com/analytics/answer/16391665) and [DebugView](https://support.google.com/analytics/answer/7201382)
- [Google Ads dynamic conversion values](https://support.google.com/google-ads/answer/6095947), [Google Ads server tagging](https://developers.google.com/tag-platform/tag-manager/server-side/ads-setup), [transaction IDs](https://support.google.com/google-ads/answer/6386790), [multi-source conversions](https://support.google.com/google-ads/answer/17111689), [cart data](https://support.google.com/google-ads/answer/14943675) and [diagnostics](https://support.google.com/google-ads/answer/10989978)
- [Meta Pixel reference](https://developers.facebook.com/documentation/meta-pixel/reference), [CAPI parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/v25.0), [custom data](https://developers.facebook.com/documentation/ads-commerce/conversions-api/parameters/custom-data) and [deduplication](https://developers.facebook.com/documentation/ads-commerce/conversions-api/deduplicate-pixel-and-server-events)

## Additional destinations

| Platform | Payload and matching | Receipt |
|---|---|---|
| TikTok | Numeric value and price, real contents array. Match event and event_id. Check hashed email and phone only when permitted. | Pixel Helper, Test Events, Diagnostics and catalog coverage |
| Snap | Pixel price vs server value, item_ids vs content_ids, client_dedup_id vs event_id and transaction_id vs order_id | Pixel Helper, Events Manager and CAPI validation results |
| OpenAI | Integer minor units at both levels, matching pixel, event name and event_id. Only verified hashes in init.user. | Event Stream. Test events can affect normal analytics. |

## Required regression fixtures

| Input at 10 per unit | Exactly one expected action unless marked none |
|---|---|
| First single add, then another single add of the same variant | Two add events in total, each quantity 1 and value 10, distinct event IDs |
| Open cart with two units | view_cart, quantity 2, value 20 |
| Change 2 to 4 | add_to_cart, quantity 2, value 20 |
| Change 4 to 3 | remove_from_cart, quantity 1, value 10 |
| Delete the remaining line | remove_from_cart, quantity 3, value 30 |
| Failed mutation, mirror snapshot, reload or purchase reset | No extra add or remove |
| Net total 60.52 across three equal units | Rounded sum 60.52. Three units rounded to 20.17 each fail by 0.01 |
| Two units priced 10 with 4 total merchandise discount | GA4 price 8, discount 2, quantity 2, value 16, tax separate |

Capture a separate result for browser, server and platform for each row. Verify the Google tag precedes the first GA4 event. Inspect GA4 GET and POST for leaked matching fields and custom parameters, Ads Boolean and numeric types after transport, and Meta phone normalization and event_time seconds. Include mixed numbered and unnumbered checkout attempts. Refresh without a new purchase push verifies the page only. Replay the same order in an isolated fixture to test the actual guard.

## Verify Salla cart controls and enrichment

- Compare the last successful full `cart::details.fetched` snapshot with the successful `cart::item.updated` or `cart::item.deleted` response under `data.cart.items`. Verify this shape on the current store. A `cart::updated` mirror may already contain the **new** state before the success event. Using it as the baseline would hide the change. Match the same cart and stable line ID including options. Avoid precision loss on long IDs.
- Check whether a product-page intent visible in Preview can actually be read by the variable at run time. If unavailable, compare the successful line's post-add quantity with the last confirmed quantity for the same line. Verify two independent single adds and a multi-unit add. Track missing adds as failures even when no duplicates appear.
- For [Stape Enricher](https://stape.io/helpdesk/documentation/enricher-power-up), compare the same browser request, server inbound request and outbound GA4 payload. Check automatic mode, consent and both ordinary and `enricher_` fields. Inspect batched bodies as well as query strings. A GTM exclusion on an unrelated key cannot establish privacy. A power-up change may affect the live server immediately. Get approval before changing it.

## Reconcile web and webhook events

[Stape's Salla integration](https://stape.io/helpdesk/documentation/how-to-set-up-salla-app-for-sgtm) describes purchase and refund. Verify any cancellation source separately. Inspect the claimed path and authenticated sender, signed payload or approved verification mechanism, status, store, time and order key. Redact payloads. A new order may be unpaid.

- Join by store and stable internal order ID. Separate the display reference. Use an approved short-lived store for the pending join. Carry allowed consent and attribution from the web event, confirmed financial state from the backend, and the original timestamp. Never infer consent from a webhook.
- Choose one dispatcher per destination. Test either arrival order, no browser, late delivery, concurrent retries, unauthorized input and duplicate messages. Use durable atomic claims per store, order, action and destination. Allow bounded fallback with a defined retry policy. Do not forward a second purchase to enrich an already dispatched event.
- Distinguish cancellation, refund and partial refund. Only reverse an eligible recorded purchase using the destination's supported workflow. For GA4 refund use the original transaction_id and refunded items and quantities when known. Deduplicate by distinct refund ID. Never synthesize a negative Meta Purchase. Do not cancel a real order for testing without specific permission.

## Salla regression cases

- Test each actual trigger and exception, including custom events outside the table. Confirm All Pages and initialization ordering. Test quick add, product detail, bought-together, wishlist failure, repeated search pushes, guest vs authorized signed-in checkout and separate checkout domains where available.
- Challenge a stale push by viewing A then adding B. Compare the current push against merged key 0. Test quantity two, two different variants, leading zeros, fractional price, a coupon, zero-price items and a missing field in a safe fixture. Do not inject fake events into production.
- Check Order Completed against purchase and mobile::order.placed. One order must yield one intended conversion per destination after deduplication. Use a verified current cart for begin_checkout. Record missing items instead of borrowing the last product.
- Verify denied, granted and withdrawn consent. Inspect automatic matching, enhanced measurement, client and server transformations, click IDs and the actual vendor request. Report only field presence and normalization status. Check redirects, titles, referrers and query strings for leaks.
- Compare two separate intentional adds and a retry. Each add needs its own ID and each retry retains the original. Verify duplicate suppression after refresh separately from cross-channel matching.

## Catch false positives before sign-off

1. Record the last draft edit and restart both Previews after changes. Verify a distinctive resolved value or trigger in the new build. Keep historical orders separate from the refreshed run.
2. Check a successful checkout alongside a failed attempt. If the store leaves the tagged domain, preserve Network and compare cart::submitted, checkout::started and the actual navigation. A generic automatic button event is not evidence of checkout. Inspect each condition under Tags Not Fired. Compare raw and merged success, transition target and event ID types without saving customer data.
3. Check browser callbacks and server requests together. A conversion linker firing alone does not prove an Ads conversion. A callback, redirect and measurement request can belong to a single conversion. For GA4 check final event parameters and item lines after server transformations.
4. Compare match-field availability at the purchase event and after customer initialization. Exclude empty strings, hashes of empty inputs and stale users. Test the approved guest fallback, payment statuses and cross-channel ID reuse. Verify the cart and wishlist are restored after the test.
5. Test both valid and malformed fixtures locally, then repeat against the actual draft. Mark unit-only coverage as unverified in Preview.

## Required audit output

Record environment, time zone, test window, verified IDs, workspace versions and consent state in a private report. Use one row per trigger and destination. Attach only sanitized evidence. Keep order or event references pseudonymous.

| Action and time | Trigger and control | Expected vs actual value and type | Browser and server counts | Outbound response | Platform receipt and dedup | Verdict and evidence |
|---|---|---|---|---|---|---|
| Example only, add two units | Product Added, idle control | 39 number, observed pending | pending | pending | pending | UNTESTED |

Use PASS only for verified applicable stages. Use FAIL for a mismatch, BLOCKED for missing access or unsafe tests, UNTESTED for pending work and N/A only with a reason. A successful compilation, a fired tag and an HTTP 200 are different observations. None alone proves processing or attribution.

Recommend HOLD for wrong destinations, identity leakage, consent violations, missing or duplicated key events, incorrect totals or unresolved required checks. For every issue give the reproduction, affected parameter and stage, likely cause, suggested fix and exact retest. Record per-event match quality with capture date separately from accuracy. List remaining monitoring after release and stop without publishing.

## Server-side builds

When the store has a server container, also run the verification list in [`server-side-core/foundation.md`](../server-side-core/foundation.md) (section 14) and the platform checks in each server-side `reference.md`. The four results that decide whether a server build is correct:

1. **Identity** reaches every event of an identified customer, including an anonymous visit after sign-out, and no guest token is sent as `external_id`.
2. **Event ID**: the browser request and the server request of the same action carry the same ID and the platform's same event name, and the platform's own tool shows the pair as deduplicated.
3. **One source**: one browser event and one server event per action per platform. No native Salla integration, Meta-enabled Conversions API, second GTM load or theme script on the same ID.
4. **Purchase**: one per order on every route, same order identifier on the browser route and the webhook route, value on the agreed basis.
