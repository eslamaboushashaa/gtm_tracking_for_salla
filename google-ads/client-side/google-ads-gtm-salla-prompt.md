# Google Ads through GTM for Salla

Set up Google Ads for a Salla store in an unpublished workspace. Read the reference before starting. For audit-only requests skip all writes and use Preview.

## Inputs

- Authorized store URL, GTM account, web container and workspace
- Ads conversion owner, action ID and label per goal, revenue policy and enhanced conversions scope
- Delivery route and, for server delivery, the server container, tagging URL and workspace
- Approved actions, consent policy, store currency, catalog key and test checkout method

Resolve inputs from the approved brief and verified configuration. Stop on an account mismatch. Ask for missing decisions. Never request credentials in chat.

## Workflow

1. Capture a read-only baseline of existing tags, variables, triggers, duplicates and routes. Check live Salla pushes using a safe test session. Never export personal data.
2. Use the authorized draft workspace. Only create one if the build calls for it. Reuse matching EA - Core variables and exact case-sensitive EA - Trigger - <Salla event> (`::` written as a space) triggers after checking conditions and types. Use EA - Google Ads for the platform folder and tag prefix. Put destination IDs in constants. Record the source, trigger and purpose in notes. Leave existing unrelated assets untouched.
3. Apply the reference event and field mappings. Set consent defaults before measurement and propagate updates to the server. Check analytics_storage, ad_storage, ad_user_data and ad_personalization against the approved policy. Distinguish basic blocking from advanced cookieless pings. If unknown, keep the affected build blocked.
4. Compile the drafts, then connect Preview. Trigger each action once and wait at least two seconds. Compare the current push, variables, firing conditions, Network, server requests, outgoing vendor payload and platform diagnostics. Include a negative control, a second intentional action, a reload and denied consent. Only use an approved test purchase.
5. Report created and reused entities, test evidence per event, unverified stages and blockers. Never publish, create a version, alter account goals or place a live order.

[Consent in server GTM](https://developers.google.com/tag-platform/tag-manager/server-side/consent-mode) · [Preview](https://developers.google.com/tag-platform/tag-manager/server-side/debug)

# REFERENCE — Google Ads conversions for Salla

## Quantity per successful action

This section governs every add example below. Create `EA - Core - action_quantity` before building dependent variables. Keep raw `salla_product_quantity` available for diagnostics. A Salla push can report the quantity of the whole line after the action.

1. Inspect the raw messages for two separate single-unit adds of the same line. Some themes expose the requested quantity in `cart::before.add.item` under `payload.data` as pairs of key and value. Match the product, options and operation to the corresponding successful `Product Added`. Never fire on the intent alone. Discard on failure or stale/mismatched intent.
2. Alternatively compare two confirmed full snapshots for the same cart, keyed by line ID including options. Calculate `after - before`. Positive means add, negative means remove its absolute value, zero means skip. Keep one owner for each mutation. Suppress mirror events from other pushes. Do not treat an initial snapshot, reload, reset after checkout, missing lines in a partial payload or a failed request as a mutation.
3. On add, return the confirmed **increment** as a positive integer. Only use raw quantity directly when the repeated-add test proves it represents the increment. For product views retain the verified view quantity. If the change cannot be determined, return undefined and block the add tags. Never default an ambiguous add to one.
4. Use the same units for item quantities, counts and monetary value across transports. At 10 per unit, two separate adds of one send 10 and 10 with distinct action IDs. A single add of two sends 20 once. The full cart is worth 20 in both cases. Follow each destination's currency and unit rules.

## Validate Ads tag inputs after transport

- For acquisition reporting use a Boolean `new_customer` when known. Leave unknown absent. Strictly map true and false tokens back to Booleans on the server if transport stringifies them. A nonempty string "false" is truthy in JavaScript.
- The optional transaction discount is numeric. Omit it when already allocated to net unit prices. Never send a hardcoded string zero. For direct Ads cart data verify actual mapped `items.id` against the feed, numeric unit prices and integer quantities. Check the final conversion action, label, currency and transaction ID in diagnostics.
- Verify one Google tag initialization before dependent events. Confirm any browser callbacks in Network after navigation. A server-side 200 alone cannot prove reporting or attribution.

[New customer setup](https://support.google.com/google-ads/answer/12077475?hl=en) · [Cart data](https://support.google.com/google-ads/answer/14943675?hl=en)

## Delivery and triggers

1. Confirm Ads customer, conversion owner including manager-account tracking, action name, source, conversion ID and case-sensitive label from the tag setup. Check primary vs secondary, campaign goal use, counting method and dynamic value settings. Flag simultaneous native and GA4-imported primary purchases for the same outcome. Never change bidding or live goals in this workflow.
2. Inventory Salla integration, Google tags, linkers and conversion tags in both containers. Use one delivery route per action. Keep Google click identifiers through authorized redirects and checkout domains. Inspect real landing parameters and linker cookies under the applicable consent state. Do not fabricate ad clicks.
3. For server-side tagging, route the existing web Google tag via server_container_url. Send a single GA4 purchase event from Order Completed. Reuse the existing event where possible. Confirm the intended GA4 client claims it in server Preview. Configure a server Conversion Linker for the relevant page traffic. Use a server Google Ads Conversion Tracking tag scoped to the intended client, stream and exact purchase event. Map the action ID and label. Verify automatically read ecommerce values and override only where the approved Ads definition differs.
4. For browser-only delivery use the web Google tag, appropriate linker coverage and a web Ads Conversion Tracking tag with the same field checks. During migration Google's guidance is to retire equivalent browser conversion tags once the server route passes. Propose changes to existing tags separately. Do not rely on two simultaneous tags, even with transaction IDs. Google deduplicates the same ID within one conversion action. Separate actions do not share that protection. The multi-source beta concerns eligible uploads.
5. Map other approved goals individually. Product Added means an add succeeded. checkout::started means entry to checkout. Neither is a purchase. Avoid generic clicks and URL-only success tests. Keep dynamic remarketing separate from conversion actions. For retail remarketing verify items[].id matches the Merchant Center offer and google_business_vertical is retail.
6. Check both Previews, vendor request, response, Ads Tag Assistant and action diagnostics. Record enhanced conversion diagnostics separately. A verified tag cannot prove an attributed conversion without a qualifying ad interaction.

## Payload and privacy checks

### Salla checkout and revenue decisions

These rules take priority over the sample mappings below. Confirm the store's reporting basis first. For ad platforms, choose either paid total or merchandise after discounts excluding tax and fees as agreed with the merchant. Keep it consistent across web and server. If using net merchandise, replace the sample paid-total mappings and reconcile line prices, units, VAT, shipping, fees and discount rounding. For GA4 use net merchandise. Check whether Salla's nested tax field is a rate. Validate the actual tax amount against the order. Never remove VAT twice.

Verify the checkout signal in Preview. If checkout::started is absent on a hosted checkout, investigate cart::submitted on the cart page. Require a successful transition to checkout and a current cart snapshot. On stores that expose them, check boolean success and data.next_step.to on the same message. Capture the allowed cart fields before navigation. Reject failed submissions, stale state and simple button clicks. Choose one primary signal and test a flow where both are present. Replace the trigger and its dependent value, currency and item variables together. Do not leave both triggers counting the same entry.

Verify the raw push and GTM's merged values separately. Do not assume the raw object contains the same gtm.uniqueEventId as Preview or that they have the same type. If using a normalized event, emit it only from the accepted response and limit it to approved fields. A successful unit test with an invented event ID cannot establish runtime behavior.

| Field | Mapping and test |
|---|---|
| Conversion ID and label | Use exact values from the action in the format expected by the installed tag. Never substitute the customer ID or GA4 G- ID. |
| transaction_id | String from 0.order_id. Reject blank, constant, personal or recycled values. Preserve across retries. |
| value | Finite number in major units. For paid-total reporting parse 0.prices.total after checking the decimal format. Reject empty, null, booleans and malformed input. Preserve genuine zero. Never silently use the default value for a missing order total. |
| currency | Uppercase three-letter ISO string from the confirmed order |
| items if cart reporting enabled | Array with string id for direct Ads or item_id for GA4 source, numeric unit price excluding tax, shipping and transaction-level discounts, integer quantity. Verify product vs variant against the feed. Check order discount and feed settings where applicable. |

For two units at 98 SAR with 7 shipping and zero tax, GA4 value is 196. When Ads optimizes to paid total, send 203 to Ads. Pass a separate numeric ads_order_total to the tagging server and bind an Event Data variable to the conversion value override. Exclude this extra parameter from GA4 dispatch. Compare the resolved tag and final request. Do not alter the GA4 merchandise value to change Ads reporting.

```json
{"transaction_id":"TEST-0042","value":203,"currency":"SAR","items":[{"id":"0012","price":98,"quantity":2}]}
```

### Enhanced conversions for web

- Confirm eligibility, accepted terms, account configuration, collection method, consent and matching purpose first. Check ad_user_data and the applicable storage and personalization signals. Never route identifiers to ordinary analytics parameters or arbitrary tags.
- For an authorized conversion use the dedicated User-Provided Data variable and Google's documented user_data route. Match the earlier Salla customer push to this order before use. Prefer a verified first-party email, optionally phone. Omit unavailable fields. Do not use payment objects, unverified name hashes or customer.name. Only enable an address group with approved complete source fields meeting Google's requirements.
- Choose one method. A supported Google tag can normalize and hash raw email and E.164 phone in its dedicated fields. For prehashed input trim and lowercase email and remove dots in the local part only for gmail.com and googlemail.com. Normalize phone to E.164 including + and country code. Hash once using SHA-256 hex and use sha256_email_address and sha256_phone_number where supported. A digits-only Salla phone hash cannot represent the plus-prefixed input. Do not assume an email hash used Gmail normalization.
- Check the browser transport, server transformations and outgoing Ads request for leakage. Verify match fields by presence and format only. Keep account IDs and keys out of public examples.

[Server setup and enhanced conversions](https://developers.google.com/tag-platform/tag-manager/server-side/ads-setup) · [Enhanced conversion fields](https://support.google.com/google-ads/answer/13262500) · [Transaction values](https://support.google.com/google-ads/answer/6095947) · [Cart fields](https://support.google.com/google-ads/answer/14943675) · [Duplicate actions](https://support.google.com/google-ads/answer/6386790) · [Multi-source](https://support.google.com/google-ads/answer/17111689) · [Diagnostics](https://support.google.com/google-ads/answer/10989978)
