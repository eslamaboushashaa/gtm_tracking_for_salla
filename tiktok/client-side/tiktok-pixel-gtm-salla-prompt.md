# TikTok Pixel via GTM — Salla Stores

Read `master.md` first (embedded in a pasted prompt). Its Stape-first matrix and identity rules govern this workflow. Select only observed actions. Tables using native Salla names describe the alternative adapter. Never build both for one action.

## Before building or auditing

For an audit, open Preview on the named workspace and skip all write steps. For a build, verify the actual store pushes, consent rules, destination ID and installed template version first. Treat the examples as fixtures. Never publish. After compilation test one action at a time, wait at least two seconds, then compare the current push, resolved types, fired and blocked tags, Network, server Preview where used and platform diagnostics. Mark missing evidence unverified.

Apply the **Payload and privacy checks** in the reference before using any example. Advertising matching is ON by default for eligible actions. Check ownership and destination permission before reading any identity. Gate base and event tags on the store's approved consent state, including withdrawal. If permissions are unknown, keep the affected tags blocked. A missing banner gives no evidence of permission.

## Overview

Verify this sample workflow against the current store: one Custom HTML base tag plus six event tags on TikTok's official gallery template, each fed by exactly one Salla event. Confirm the mappings from Preview.

The Salla dataLayer, the shared `EA - Core` foundation, every GTM payload and the post-publish checklist live in `reference.md` (the REFERENCE section below if this is a pasted prompt). Read it before Step 1.

## Step 0 — Inputs gate

```
GTM account ............ <name or ID>
GTM container .......... <name or GTM-XXXXXXX>
TikTok Pixel ID ........ <20 characters, e.g. C4XXXXXXXXXXXXXXXXXX>
```

Account or container missing: ask and **stop**. Pixel ID missing: ask once; if the user says to build anyway, build everything with every TikTok tag **paused** and say so first in the report — a live base tag with a fake ID runs `ttq.load('<garbage>')` on every page.

## What gets built

| Tag | TikTok event | Native adapter event | Data |
|---|---|---|---|
| `EA - TikTok Pixel - Base Code` | loads `ttq`, sends Pageview | All Pages (`2147479553`), priority 100 | — |
| `EA - TikTok Pixel - ViewContent` | ViewContent | `Product Viewed` | full |
| `EA - TikTok Pixel - Search` | Search | `Products Searched` | search term (`query` + `search_string`) |
| `EA - TikTok Pixel - AddToWishlist` | AddToWishlist | `Product Added to Wishlist` (success = true) | event only — Salla sends no product |
| `EA - TikTok Pixel - AddToCart` | AddToCart | `Product Added` | full |
| `EA - TikTok Pixel - InitiateCheckout` | InitiateCheckout | `checkout::started` | value + currency only |
| `EA - TikTok Pixel - Purchase` | Purchase (or CompletePayment) | `Order Completed` | full, `order_id` + `event_id` = order ID |

Plus, only if the store needs it: `EA - TikTok Pixel - AddToCart - Bought Together` (reference: bought-together check).

Defaults for the sample store
- **TikTok's template does not load the pixel.** The Custom HTML base tag is mandatory.
- **Purchase event name**: TikTok renamed CompletePayment → Purchase for web on 1 May 2025 (legacy name still accepted). Use `Purchase` if the installed template's event dropdown offers it, otherwise `CompletePayment`. Never type a value the dropdown doesn't contain.
- Manual contents: `enhance_ecomm: false`. Salla is not GA4-shaped; the auto-ecommerce toggle would send empty events.
- Matching data goes on every event, not only Purchase, once the store's consent policy allows it: email, phone, first name, last name and `external_id` from the shared identity variable in `server-side-core/foundation.md`. Follow the reference checks.
- Purchase value = `0.prices.total`, the amount paid including shipping.
- AddToWishlist carries no product data. Never fill it from `0.id`.
- **Native sample without a verified payment-info event.** Salla pushes `payments::apple-pay.start-transaction` only for Apple Pay's "Pay now"; card and mada payments send nothing. AddPaymentInfo built on it would count a fraction of payments, so it is deliberately not built.

## Workflow

Follow `reference.md` → **PROCEDURE**, Steps 1–10, in order:

1. Locate the container and create the workspace `EA - TikTok Pixel` (Step 1).
2. Live-site checks when a browser tool exists: dataLayer name, an existing `ttq` or `analytics.tiktok.com` script not loaded by GTM, search frequency, bought-together check (Step 2). An existing install means double counting — stop and warn.
3. Read the TikTok template's tag type from `___INFO___` and its Purchase event name from the `event` dropdown (Step 3).
4. Audit triggers, variables and tags — every page (Step 4).
5. Folders → `EA - Core` foundation (create only what is missing) → TikTok variables → base tag → event tags (Steps 5–8).
6. Verify, compile with `quickPreview`, report, stop (Steps 9–10).

## Hard rules

1. **Never publish and never create a container version.** Build, verify, report, stop.
2. **Reuse before creating.** A Custom Event trigger for the same Salla event, or a Data Layer Variable on the same path, is reused whatever it is called (older builds use `ES - salla_*`).
3. **Never rename, edit or delete anything that already existed.**
4. **Naming:** tags `EA - TikTok Pixel - <TikTokEventName>`; TikTok variables `EA - TikTok Pixel - <snake_case>`; shared variables `EA - Core - salla_<snake_case>`; new triggers `EA - Trigger - <Salla event>` (`::` written as a space).
5. **The Pixel ID lives only in `EA - TikTok Pixel - pixel_id`** — including inside the base Custom HTML.
6. Every entity gets a folder and a `notes` value at creation time.
7. Never read `payments::apple-pay.authorized.init` or send `customer.name`. First and last name come from the separate `first_name` and `last_name` fields, never from splitting the full name.

## Common mistakes

| Mistake | What actually happens |
|---|---|
| No base tag ("the template will load it") | The template's `validate()` fails with `ttq not found`; nothing is sent. |
| `enhance_ecomm: true` | Reads `ecommerce.items`, which Salla doesn't have — empty events, and the `query` / `single_multi_product` fields are disabled. |
| `contents` returning `[]` | Tells TikTok the cart is empty. The variables return `undefined` instead. |
| Purchase also on `purchase` or `mobile::order.placed` | Every order counted two or more times. On native builds select Order Completed alone. On Stape select the verified purchase push alone. |
| AddToCart value from `0.value` | Left over from `Product Viewed`. Use `EA - Core - salla_add_to_cart_value`. |
| Hashed mode with plain values (or the reverse) | Match rate collapses silently. Check the hashing mode against the supplied fields. |
| Publishing with a placeholder Pixel ID | Every page loads a broken pixel. Pause the tags until the real ID exists. |
| `update` with a partial object | `update` replaces the entity. Send the full object plus the current `fingerprint`. |
| Reading `gtm_template list` or `quickPreview` into context | Both are 100k+ characters. Save and search the file. |

## Report

Container, workspace and folder IDs · template ID and the Purchase event name used (and why) · created versus reused · live-site check results (or which checks could not run) · the partial events and why · that the base snippet should be diffed against TikTok Events Manager → Install Code Manually · whether tags were left paused for a missing Pixel ID · "nothing is published". Then stop.

---

# Master instructions for Salla tracking

Use this contract for Meta, TikTok, Snapchat, GA4 and Google Ads. It governs the source, ownership, routing and acceptance decisions in every workflow. Treat example tags, event names and dataLayer paths as fixtures. Verified destination requirements, permission boundaries and the store's observed schema constrain all examples. If evidence conflicts, stop that mapping and report the conflict.

## Start with the store

1. Read-only by default. Identify the store, live versions, workspaces, dataset IDs and existing integrations. Never publish. Keep tokens, order records and personal data out of reports and prompts.
2. Default to **Stape Conversion Tracking for Salla**. Check that ecommerce pushes are enabled, inspect suffix, user-data and webhook settings, and confirm which tool injects GTM. Load one snippet. A Stape loader alone does not prove Stape ecommerce events are active.
3. Select exactly one producer per action and document every exception. Use the native Salla/GTM-app column only after observing that schema. If the selected source is absent, mark the event BLOCKED or out of scope. No silent fallback, broad regex or pairing of two purchase pushes. The web references' native event tables and `0.*` expressions apply only to native builds.
4. Record time zone, sale/payment policy, feed ID, currency, discount treatment and Ads revenue basis. Resolve ownership and permitted purposes before building any user-data variable. For builds edit an authorized draft and validate in isolation. For audits use the existing audit/README.md without writes.

## Event mapping matrix

The source columns contain candidate raw pushes. A dash means no default. An asterisk requires an observed success condition or explicit opt-in. Use the exact suffix once for Stape ecommerce events when decoration is enabled, for example `purchase_stape`. Never decorate platform event names. Pages use a separate route trigger. Social columns are intended destination names. Verify actual template support.

| Action | Stape base | Native Salla / GTM app | Meta | Snap | TikTok | GA4 | Ads action |
|---|---|---|---|---|---|---|---|
| Page | route | route | PageView | PAGE_VIEW | PageView* | page_view | — |
| List | view_collection | impressions | — | LIST_VIEW* | — | view_item_list | — |
| Select product | — | click* | — | — | — | select_item | — |
| Product | view_item | Product Viewed | ViewContent | VIEW_CONTENT | ViewContent | view_item | View item* |
| Search | — | Products Searched | Search | SEARCH | Search | search | — |
| Wishlist | — | Product Added to Wishlist* | AddToWishlist | ADD_TO_WISHLIST | AddToWishlist | add_to_wishlist | — |
| Cart view | view_cart | cart page* | — | — | — | view_cart | — |
| Add | add_to_cart | Product Added | AddToCart | ADD_CART | AddToCart | add_to_cart | — |
| Remove | remove_from_cart | removedFromCart* | — | — | — | remove_from_cart | — |
| Checkout | begin_checkout | checkout::started* | InitiateCheckout | START_CHECKOUT | InitiateCheckout | begin_checkout | Begin checkout* |
| Shipping | — | confirmed step* | — | — | — | add_shipping_info | — |
| Payment | add_payment_info | confirmed step* | AddPaymentInfo* | ADD_BILLING* | AddPaymentInfo* | add_payment_info | — |
| Purchase | purchase | Order Completed | Purchase | PURCHASE | Purchase | purchase | Purchase |
| Refund | webhook* | confirmed refund* | — | — | — | refund | adjustment* |
| Login | — | auth::logged.in* | — | LOGIN* | — | login | — |
| Sign-up | — | confirmed new account* | CompleteRegistration* | SIGN_UP* | CompleteRegistration* | sign_up | — |

- Confirmed steps, routes and webhooks are semantic labels, not literal GTM event names. The built-in Stape list above reflects the observed app version. Capture any additional store event or custom action in the same table before activation. For Search, Wishlist and Login record a verified native exception or leave disabled. LIST_VIEW and LOGIN are browser-only in the supplied Snap workflow. Additional social rows require explicit platform mappings and tests. An ID-less TikTok page stays browser-only.
- If raw names overlap, prefer Stape decoration. With decoration off, require proof of the emitter and current-push structure. A stale merged ecommerce object is not proof. Never infer a checkout from cart contents alone. Ignore failed operations. Deduplicate bundle notifications by action, not by product ID.
- Stape adapter uses the current message's `ecommerce.transaction_id`, `currency`, `value`, `tax`, `shipping` and `items[].item_id/item_name/price/quantity` **under ecommerce**. Read as a snapshot with Data Layer Variable v1 on the whole object or a verified equivalent. Bind EA - Core order ID to that transaction string. For native only, use verified `0.order_id`, `0.products`, `0.prices.*` and `0.id`. Keep leading zeroes. Match internal ID vs reference number to the webhook on a real test receipt.
- Map item_id to the feed key, preserving variants. GA4 items keep item_id, price and quantity. Meta and Snap contents use id, item_price and quantity. TikTok uses content_id, price and quantity. Send string ID arrays and sum quantities for item counts. Derive cart changes from the action delta. Validate money as finite numbers, preserve a real zero and apply each discount once. GA4 value is net merchandise. Tax and shipping are separate. Use ads_value for a distinct Ads basis. The store must verify whether ecommerce.value includes charges before assigning either amount.
- [Stape configuration](https://stape.io/helpdesk/documentation/how-to-set-up-salla-app-for-sgtm) · [Stape diagnostics](https://stape.io/helpdesk/documentation/salla-app-troubleshooting) · [Twilight React](https://docs.salla.dev/twilight/react/hooks/use-gtm) · [Salla device events](https://docs.salla.dev/1804461m0).

### Applying the Stape adapter

- Verify the event in Web Preview. For example, the Stape purchase trigger listens to exactly `purchase_stape` when decorated or `purchase` when undecorated. For native triggers write `::` as a space only in the GTM display name. Preserve the actual filter, e.g. `checkout::started`.
- Use the bundled `sourceEvent` with an adapter-set `msg.source`, `msg.name` from the current GTM event and `msg.verified` after producer and success checks. For the purchase example bundle `sourceEvent`, `orderKey` and `stapePurchase` in one GTM variable. Supply config `{source:'stape', decorated:true, store:'demo', adsBasis:'paid'}` using observed settings. Never trust a source flag supplied by an unverified client.
- Supply a verified receipt snapshot with string id, eligible and reconciled booleans, currency, minorDigits (0/2/3), net, paidTotal and sourceBasis (net or paid). Example for two units at 98 SAR with 7 shipping: net 196, paidTotal 203. Reconcile discounts into unit prices first. The helper expects feed IDs as strings. Adapt verified numeric IDs to strings upstream. An undefined result blocks that mapping and requires an investigation. Preserve a separate permitted order fallback if the browser lacks a receipt.
- Project only the destination's fields from the result. GA4 gets items, value, currency and transaction_id, with verified shipping and tax mapped separately. Ads uses ads_value. For social platforms select the approved value basis and supply the verified feed content_type separately. Do not send the entire result object. Use the Stape identity mapping below, separately from commerce.
- For non-purchase actions use the exact matrix row, the current items or verified change in units and a fresh action ID shared by the pair. Never pass a stale receipt or fire a second trigger to enrich an action.

## Customer matching and permission

**Advertising matching is ON by default** for eligible actions. Configure the mappings without asking whether to switch them on. Use the store's existing verified permission record per purpose and destination. This guide installs no banner or CMP. Saudi location alone does not authorize marketing with personal data. Check direct collection, permitted purposes and withdrawal against [Saudi PDPL, Article 26](https://dgp.sdaia.gov.sa/wps/portal/pdp/knowledgecenter/details/PDPL). Never synthesize a grant. A missing, stale or withdrawn permission blocks the affected processing. Keep a permitted non-personal route separate where supported.

| Destination | Required decision and check |
|---|---|
| Meta | Gate Pixel and CAPI separately, including automatic advanced matching. Test true, false, missing and withdrawal. Verify event_source_url and real browser UA. |
| Snap | Gate base, track, CAPI and cookies. Check the actual URL sent by the template for personal data. |
| TikTok | Gate Pixel, identify, Events API and enhancement. Check automatic reads of user_data, eventModel and tt_external_id. |
| GA4 | Respect analytics_storage and approved basic or advanced mode. No ad identity in analytics. Send actual null at logout, omit user_id for a never-signed-in guest. |
| Ads | Check ad_storage, ad_user_data and ad_personalization independently. Enable enhanced conversions for eligible accounts and confirmed buyers only. Test the primary conversion without EC too. |

Initialize Google defaults before tags and propagate updates. Keep the separate server permission check before cookie handling and each vendor dispatch. Decode only the documented signal format, require strict booleans for custom flags and reject text such as "false" and "denied". Verify the client cannot silently set cookies before the check. No automatic recovery after withdrawal. See [Google consent](https://developers.google.com/tag-platform/tag-manager/server-side/consent-mode) and [GTM consent API defaults](https://developers.google.com/tag-platform/tag-manager/templates/api#isconsentgranted).

### Identity resolution

See core/rules.js in the repository, also bundled in every skill and prompt. Use the bundled pure functions in a web Custom JavaScript variable, wrapping the relevant helper in `function() { /* helper here */ return matchCustomer({{EA - Core - verified_context}}); }`. Keep only verified fields for the destination. For GA4 call gaUserId independently. Never load these helpers as a remote script or put this context into a public dataLayer. Assemble it locally from permitted sources. The store adapter must establish each assertion. On the server repeat permission and subject checks against trusted records before forwarding. Never trust a browser-supplied verification flag. A URL parameter or an unverified push cannot assert permission or ownership.

- Build each context separately per permitted destination. Supply strict flags eventAllowed, matchAllowed, verified, withdrawn and conflict for this action. Use kind signed-in, signed-out or guest. Bind store, destination, home market, purchase, orderId, signedInId and confirmedId as appropriate. Enforce age and field restrictions before reading inputs. extraAllowed covers optional demographic/location fields only if each supplied field is allowed.
- Select the **person before fields**. For Stape use current user_data.customer_id, email_address, phone_number, first_name, last_name and country. Map to customerId, email, phone, firstName, lastName and country in order or profile. Verify each record independently against the authenticated account or order. For native sources join customer to the exact current order. Unrelated or unknown localStorage, stale global snapshots and guest tokens are never proof. Reject conflicting current identities. Never mix two purchases or two customers.
- Supply order.verified and order.orderId for purchases, plus order.customerId for known customers. A guest uses only the current verified guest order. A profile requires profile.verified and the same customerId. sourceEvent expects adapter-verified source, raw name and verified flag, plus a mapping of action, stape and native raw names. Bind IDs as strings without number coercion.
- **Continue advertising matching after logout only for the same independently confirmed customer.** Require current proof such as a store-verified transaction binding or a newly verified customer session, samePerson true and matching confirmedId. A cookie, IP, device or previous sign-in alone is insufficient. Expire session privileges at logout. Unconfirmed browsing gets no prior identity. GA4 logout remains null even when advertising proof exists.
- Prefer a short-lived server record. For an allowed same-person lookup, bind saved.valid to a verified record with matching customerId, store, destination, storageAllowed true and expiresAt in Unix milliseconds. Recheck current permission. Invalidate stale profiles and enhancement cookies on account change, conflict, expiry or withdrawal. Never copy a previous customer's fields into a guest order. Disable unscoped template restoration even when matching is on.
- Use a verified platform-specific pre-hashed fallback only when the source, owner, input normalization and tag support are proven. Never hash twice. Do not feed digests to the plain helper. Test synthetic known inputs. Send digits to Meta/Snap and E.164 with plus to TikTok/Google. Do not invent country, birthday, click ID or missing contact details.

## Delivery and testing

For paired social events share the event ID and destination event name across channels. Give each new action a distinct ID and preserve it for retries. For Purchase use the stable order string. A server-only verified sale may lack a browser twin. Google uses one forwarding path per GA4 stream and one intended Ads conversion per action. Check imports and direct conversions independently.

For webhooks authenticate the original request or the verified intermediary, resolve the store and match the order before dispatch. Creation is not settlement. Track COD, pending transfer, payment updates, refunds and cancellations separately. Use orderKey for a **local** atomic claim per store, destination, action and order. Reject invalid keys, scope partial refunds by their own IDs and never send the internal key as a platform ID. Save pending, accepted, retryable failure and uncertain responses separately. Confirm acceptance before marking success. Reconcile timeouts before retrying. Preserve the original occurrence time. [Webhooks](https://docs.salla.dev/webhooks) · [Transactions](https://docs.salla.dev/transactions/list).

Inspect incoming message, trigger, server client, transformations, outgoing request, response and platform receipt. Run synthetic cases for consent, late profile, same-person logout, switched account, guest, duplicate push, retry, discount, reload and absent thank-you page. Separate event correctness, delivery and order reconciliation. PASS requires evidence. Use FAIL, BLOCKED or UNTESTED otherwise. Test only isolated authorized destinations. Use audit/README.md for the full evidence procedure. Never publish from these instructions.

## Template compatibility

Record installed template owner, internal ID, commit/export fingerprint, verification date and observed fields for each container. These are comparison snapshots, not claims about the installed versions. Read the installed template before binding fields. Rerun the tests on version change or when a field is absent.

| Component | Source snapshot | Verify on this build |
|---|---|---|
| Stape Data Tag / Data Client | [4eb1b4a](https://github.com/stape-io/data-tag/blob/4eb1b4a9570d079030d5ed2829da6351f3c0fe85/template.tpl) / [e97d255](https://github.com/stape-io/data-client/blob/e97d25533bc6886674fed86d0ed77199212a4bc8/template.tpl) | POST /data, exact top-level vs nested fields, permitted cookies only, true zero and webhook IP handling |
| Meta Pixel / Stape CAPI | [457a9e0](https://github.com/meta/GoogleTagManager-WebTemplate-For-FacebookPixel/blob/457a9e0c6d0a2288375e33a49f61756257158e63/template.tpl) / [6147c12](https://github.com/stape-io/facebook-tag/blob/6147c12513adb496f2c5d04ee4fb523fb4cf3020/template.tpl) | Boolean permission, eventID vs event_id, country mapping and empty overrides after enhancement |
| Snap Pixel / Stape / Snap CAPI | [9a359bc](https://github.com/Snapchat/snapchat-google-tag-manager/blob/9a359bcdb710cf9052e514ee8044e491844676d2/template.tpl) / [053cb6f](https://github.com/stape-io/snapchat-tag/blob/053cb6f84f5e26aa738e2a9aa6bc1482827febea/template.tpl) / [f6038f6](https://github.com/Snapchat/capi-google-tag-manager-serverside-tag/blob/f6038f6061c03eafd35213676be81c1ae1ac0a92/template.tpl) | Direct client_dedup_id, transaction_id → custom_data.order_id, manual ph digits, actual /events/validate endpoint |
| TikTok Pixel / Stape Events API | [4ec12fa](https://github.com/tiktok/gtm-template-pixel/blob/4ec12fa4f950ef1f829255007287ad26d40132a6/template.tpl) / [113d163](https://github.com/stape-io/tiktok-tag/blob/113d163b4b7a0b2a8825c0078befe6e7acc318c5/template.tpl) | Inspect automatic identify. Stape stape_2_1_3 supports enableEventEnhancement and _gtmeec-tt, including recovery of missing fields. Explicitly pin it off unless safe isolation is demonstrated. Check the emitted purchase name |
| Google built-ins | [GA4](https://developers.google.com/tag-platform/learn/sst-fundamentals/5-sst-setup-analytics) / [Ads](https://developers.google.com/tag-platform/tag-manager/server-side/ads-setup) | Managed versions. Record container versions and date. Verify one forwarding route, stream filter, linker, action label and transaction_id. Check encrypted Ads transport using diagnostics |

### Offline checks

At repository root run `python3 scripts/sync-foundation.py --check` and `node --test tests/*.test.js`. Only the full repository contains the test runner. Treat a missing runner in a standalone prompt as unavailable evidence. Reconcile real eligible orders after release even when every offline test passes.

## Shared helper implementations

```js
// Pure GTM-compatible helpers. Inputs are snapshots prepared by the store adapter.
// No automatic reads from cookies, localStorage, a merged dataLayer or the DOM.
function matchCustomer(ctx) {
  if (!ctx || ctx.eventAllowed !== true || ctx.matchAllowed !== true ||
      ctx.withdrawn !== false || ctx.conflict !== false || ctx.verified !== true) return {};
  function clean(v) {
    if (typeof v !== 'string' && typeof v !== 'number') return '';
    var t = String(v).trim();
    return /^(null|undefined|nan|axioserror)$/i.test(t) || /^[a-f0-9]{64}$/i.test(t) ? '' : t;
  }
  function id(v) {
    return typeof v === 'string' && /^[1-9][0-9]{0,15}$/.test(v) ? v : '';
  }
  function personName(v) {
    return clean(v).toLowerCase().replace(/[!"#$%&'()*+,./:;<=>?@[\]^_{}~|،؛؟ـ–-]/g, '').replace(/\s+/g, ' ').trim();
  }
  function date(v) {
    var m = /^(\d{4})-?(\d{2})-?(\d{2})(?:[T ].*)?$/.exec(clean(v && v.date || v));
    if (!m || +m[1] < 1900) return '';
    var d = new Date(Date.UTC(+m[1], +m[2]-1, +m[3]));
    return d.getUTCFullYear() === +m[1] && d.getUTCMonth()+1 === +m[2] &&
      d.getUTCDate() === +m[3] && d.getTime() <= Date.now() ? m[1]+m[2]+m[3] : '';
  }
  function phone(v, country) {
    var x = clean(v).replace(/[٠-٩۰-۹]/g, function(c) { return c.charCodeAt(0) % 16; });
    if (!/^\+?[0-9() .-]+$/.test(x)) return '';
    var d = x.replace(/\D/g, '').replace(/^00/, '');
    if (/^0?5\d{8}$/.test(d)) {
      var prefix = country === 'sa' ? '966' : country === 'ae' ? '971' : '';
      if (!prefix || /^(\+|00)/.test(x)) return '';
      d = prefix + d.slice(-9);
    }
    d = d.replace(/^9660(5\d{8})$/, '966$1');
    if (!/^[1-9]\d{10,14}$/.test(d) || (/^(966|971)/.test(d) && !/^(966|971)5\d{8}$/.test(d))) return '';
    return d;
  }
  var account = id(ctx.signedInId), order = clean(ctx.orderId), subject = id(ctx.confirmedId);
  var orderRow = ctx.order || {}, profile = ctx.profile || {}, saved = ctx.saved || {};
  if ((ctx.signedInId && !account) || (ctx.confirmedId && !subject)) return {};
  if (account && subject && account !== subject) return {};
  if (ctx.kind === 'signed-in') {
    if (!account) return {};
    subject = account;
  } else if (ctx.kind === 'signed-out') {
    if (account || !subject || ctx.samePerson !== true) return {};
  } else if (ctx.kind === 'guest') {
    if (account || subject || !order || orderRow.customerId) return {};
  } else return {};
  if (ctx.purchase === true && !order) return {};
  var rows = [];
  if (order && orderRow.verified === true && orderRow.orderId === order) {
    if (subject && id(orderRow.customerId) !== subject) return {};
    rows.push(orderRow);
  } else if (ctx.purchase === true || order) return {};
  if (subject && profile.verified === true && id(profile.customerId) === subject) rows.push(profile);
  if (subject && ctx.storageAllowed === true && saved.valid === true &&
      id(saved.customerId) === subject && typeof saved.expiresAt === 'number' &&
      saved.expiresAt > Date.now() && saved.store === ctx.store && clean(ctx.store) &&
      saved.destination === ctx.destination && clean(ctx.destination)) rows.push(saved);
  function first(field, format) {
    for (var i = 0; i < rows.length; i++) {
      var value = format(rows[i][field]);
      if (value) return value;
    }
    return '';
  }
  function cc(v) { v = clean(v).toLowerCase(); return /^[a-z]{2}$/.test(v) ? v : ''; }
  var country = first('country', cc), out = {};
  function put(key, v) { if (v) out[key] = v; }
  put('external_id', subject);
  put('em', first('email', function(v) {
    v = clean(v).toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? v : '';
  }));
  put('ph', first('phone', function(v) { return phone(v, country || cc(ctx.home)); }));
  if (out.ph) out.phone_e164 = '+' + out.ph;
  put('fn', first('firstName', personName));
  put('ln', first('lastName', personName));
  put('country', country);
  if (ctx.extraAllowed === true) {
    put('db', first('birthday', date));
    put('ge', first('gender', function(v) {
      v = clean(v).toLowerCase();
      return /^(m|male)$/.test(v) ? 'm' : /^(f|female)$/.test(v) ? 'f' : '';
    }));
    put('ct', first('city', clean));
    put('st', first('region', clean));
    put('zp', first('postalCode', clean));
  }
  return out;
}

function gaUserId(state, verifiedAccount) {
  if (state === 'logout') return null;
  if (state === 'signed-in' && typeof verifiedAccount === 'string' && /^[1-9]\d{0,15}$/.test(verifiedAccount)) return verifiedAccount;
  return undefined;
}

function sourceEvent(cfg, msg, mapping) {
  if (!cfg || !msg || !mapping || msg.source !== cfg.source || !msg.name) return;
  if (cfg.source !== 'stape' && cfg.source !== 'native') return;
  if (cfg.source === 'stape' && typeof cfg.decorated !== 'boolean') return;
  var expected = mapping[cfg.source];
  if (!expected || typeof expected !== 'string') return;
  if (cfg.source === 'stape' && cfg.decorated) expected += '_stape';
  if (msg.name === expected && msg.verified === true) return mapping.action;
}

function orderKey(store, destination, action, order) {
  var parts = [store, destination, action, order];
  for (var i = 0; i < parts.length; i++) {
    if (typeof parts[i] !== 'string' || !/^[a-zA-Z0-9_.-]{1,64}$/.test(parts[i]) ||
        /^(null|undefined|nan)$/i.test(parts[i])) return;
  }
  return parts.join(':');
}

// Purchases only. The store adapter independently reconciles receipt components.
// Use after source verification, on a snapshot of the current ecommerce message.
function stapePurchase(config, msg, receipt) {
  if (sourceEvent(config, msg, {action:'purchase', stape:'purchase'}) !== 'purchase' ||
      !receipt || receipt.eligible !== true || receipt.reconciled !== true) return;
  var ec = msg.ecommerce;
  if (!ec || !orderKey(config.store, 'receipt', 'purchase', ec.transaction_id) ||
      ec.transaction_id !== receipt.id || ec.currency !== receipt.currency ||
      !/^[A-Z]{3}$/.test(ec.currency) || !Array.isArray(ec.items) || !ec.items.length) return;
  var scale = receipt.minorDigits;
  if (scale !== 0 && scale !== 2 && scale !== 3) return;
  var factor = Math.pow(10, scale);
  function minor(v) {
    if (typeof v !== 'number' && typeof v !== 'string') return;
    if (!/^\d+(\.\d+)?$/.test(String(v))) return;
    var n = Number(v) * factor;
    if (n <= 9007199254740991 && Math.abs(n - Math.round(n)) < 0.000001) return Math.round(n);
  }
  var paid = minor(receipt.paidTotal), net = minor(receipt.net), observed = minor(ec.value);
  if (paid === undefined || net === undefined || observed === undefined ||
      (receipt.sourceBasis !== 'net' && receipt.sourceBasis !== 'paid') ||
      observed !== (receipt.sourceBasis === 'paid' ? paid : net) ||
      (config.adsBasis !== 'net' && config.adsBasis !== 'paid')) return;
  var ids = [], items = [], contents = [], tt = [], total = 0, units = 0;
  for (var i = 0; i < ec.items.length; i++) {
    var x = ec.items[i];
    if (!x || typeof x.item_id !== 'string' || !x.item_id.trim() ||
        !/^[1-9]\d*$/.test(String(x.quantity)) ||
        (typeof x.quantity !== 'number' && typeof x.quantity !== 'string')) return;
    var price = minor(x.price), qty = Number(x.quantity);
    if (price === undefined || !isFinite(qty) || units + qty > 9007199254740991) return;
    total += price * qty;
    units += qty;
    ids.push(x.item_id);
    items.push({item_id:x.item_id, price:price/factor, quantity:qty});
    contents.push({id:x.item_id, item_price:price/factor, quantity:qty});
    tt.push({content_id:x.item_id, price:price/factor, quantity:qty});
  }
  if (total !== net) return;
  return {transaction_id:receipt.id, event_id:receipt.id, currency:ec.currency,
    value:net/factor, ads_value:(config.adsBasis === 'paid' ? paid : net)/factor,
    content_ids:ids, num_items:units, items:items, contents:contents, tt_contents:tt};
}
```

---

# REFERENCE — TikTok Pixel via GTM on Salla

Apply Master instructions first. Stape is the default. Examples with `Order Completed`, `Product Added` or `0.*` are native fixtures only. Replace their source, trigger and all ecommerce accessors together for Stape. For Video Shopping Ads verify event-level `content_ids` and `content_type` alongside `contents` in both requests. Use product or product_group according to the feed. Sanitize search_string. [TikTok fields](https://ads.tiktok.com/resources/help/article/about-parameters?lang=en).

## Quantity per successful action

This section governs every add example below. Create `EA - Core - action_quantity` before building dependent variables. Keep raw `salla_product_quantity` available for diagnostics. A Salla push can report the quantity of the whole line after the action.

1. Inspect the raw messages for two separate single-unit adds of the same line. Some themes expose the requested quantity in `cart::before.add.item` under `payload.data` as pairs of key and value. Match the product, options and operation to the corresponding successful `Product Added`. Never fire on the intent alone. Discard on failure or stale/mismatched intent.
2. Alternatively compare two confirmed full snapshots for the same cart, keyed by line ID including options. Calculate `after - before`. Positive means add, negative means remove its absolute value, zero means skip. Keep one owner for each mutation. Suppress mirror events from other pushes. Do not treat an initial snapshot, reload, reset after checkout, missing lines in a partial payload or a failed request as a mutation.
3. On add, return the confirmed **increment** as a positive integer. Only use raw quantity directly when the repeated-add test proves it represents the increment. For product views retain the verified view quantity. If the change cannot be determined, return undefined and block the add tags. Never default an ambiguous add to one.
4. Use the same units for item quantities, counts and monetary value across transports. At 10 per unit, two separate adds of one send 10 and 10 with distinct action IDs. A single add of two sends 20 once. The full cart is worth 20 in both cases. Follow each destination's currency and unit rules.

## Payload and privacy checks

### Salla checkout and revenue decisions

These rules take priority over the sample mappings below. Confirm the store's reporting basis first. For ad platforms, choose either paid total or merchandise after discounts excluding tax and fees as agreed with the merchant. Keep it consistent across web and server. If using net merchandise, replace the sample paid-total mappings and reconcile line prices, units, VAT, shipping, fees and discount rounding. For GA4 use net merchandise. Check whether Salla's nested tax field is a rate. Validate the actual tax amount against the order. Never remove VAT twice.

Verify the checkout signal in Preview. If checkout::started is absent on a hosted checkout, investigate cart::submitted on the cart page. Require a successful transition to checkout and a current cart snapshot. On stores that expose them, check boolean success and data.next_step.to on the same message. Capture the allowed cart fields before navigation. Reject failed submissions, stale state and simple button clicks. Choose one primary signal and test a flow where both are present. Replace the trigger and its dependent value, currency and item variables together. Do not leave both triggers counting the same entry.

Verify the raw push and GTM's merged values separately. Do not assume the raw object contains the same gtm.uniqueEventId as Preview or that they have the same type. If using a normalized event, emit it only from the accepted response and limit it to approved fields. A successful unit test with an invented event ID cannot establish runtime behavior.

- Validate the current push before firing. Reject nulls, booleans, blanks, malformed decimals and non-finite numbers. Preserve genuine zero. Require positive whole unit counts for these products. Confirm the currency against the active checkout and the platform's supported ISO codes. Use the store fallback only for verified single-currency stores. Avoid merged values left by an earlier event.
- Use a tag exception or a validated trigger condition on each new tag to block invalid required fields. Returning undefined from a variable alone does not block a tag. Omit invalid optional fields. Match variant vs parent IDs against the actual feed, preserving leading zeros. Never serialize arrays manually. Confirm the runtime types before transport and check the decoded request separately.
- Only use permitted first-party matching data linked to the same confirmed order. Compare the earlier purchase push's transaction identifier to the current order before using customer fields. Omit them if that link is missing. Check guest and signed-in flows separately. Invalidate the authenticated session on logout. Continue permitted advertising matching only for the same independently confirmed person. Discard stale data on account change, expiry or withdrawal. Use synthetic fixtures to verify normalization and exactly one SHA-256 pass. Hash format alone cannot prove the input was correct.
- Exclude raw and hashed identifiers from ordinary parameters, search terms, URLs, page titles, logs and screenshots. Sanitize or omit free text and check automatic collection too. Never read payment tokens. Keep server credentials in approved server storage. Inspect denied, granted and revoked states in both transports.
- If a server route already exists, check the pair below for **each** overlapping event. Generate the ID once per action, persist it across retries and share it between routes. Use an opaque, stable order ID for purchase and separate IDs for two independent adds. Prevent replay on refresh at source. Do not enable an additional integration without authorization.

| Field | Expected at runtime |
|---|---|
| value, currency | Number in major units for the whole event, supported uppercase currency string. Two units at 19.5 give 39 SAR. |
| contents | Array such as `[{"content_id":"0012","content_type":"product","price":19.5,"quantity":2}]`. Unit price is numeric and quantity is an integer. |
| content_ids | For shopping ads verify the top-level plural key, preferably an array of catalog strings. Check the installed template output separately from nested content_id. Map missing required fields or mark shopping coverage incomplete. |
| content_type, order_id, search_string | product for SKU or product_group for group ID, opaque order string and sanitized search text respectively. |

Matching is on by default for each eligible event: on each event tag set hash mode non-hashed, email = `{{EA - Core - customer_em}}`, phone = `{{EA - Core - customer_phone_e164}}` (E.164 with the `+`) and external_id = `{{EA - Core - customer_external_id}}`, from the shared identity accessors (`server-side-core/foundation.md` section 3), through a verified auto-hashing template. A field the identity variable does not know stays undefined. Check the actual outbound hashes. Turn matching off only when the store owner or the consent policy forbids sending customer data. For direct Events API normalize email by trimming and lowercasing and phone to international E.164 including + before hashing once. Hash an authorized stable external_id per TikTok's matching rules. Keep permitted ttclid, ttp, IP and user agent unhashed in their designated fields. Review Automatic Advanced Matching independently.

Use the same pixel, event name and string event_id on browser and server. Do not send both Purchase and CompletePayment. Verify the actual emitted name, especially for legacy templates. Check Test Events and Diagnostics for overlap and catalog matches.

[Parameters](https://ads.tiktok.com/resources/help/article/about-parameters?lang=en) · [Matching](https://ads.tiktok.com/resources/help/article/how-to-set-up-matching-events-with-events-api?lang=en) · [Deduplication](https://ads.tiktok.com/resources/help/article/event-deduplication?lang=en)

Enable the built-in Event variable for currency selection. Map consent placeholders to existing verified variables or keep the tag blocked. For multi-currency stores replace the fixed fallback with a current, verified currency source.

Create or reuse this Custom JavaScript variable in EA - Core, `EA - Core - parse_number`. It returns a local parser. The second argument requests a unit count.

```js
function() {
  return function(raw, units) {
    if (typeof raw !== 'string' && typeof raw !== 'number') { return undefined; }
    if (!/^\d+(?:\.\d+)?$/.test(String(raw))) { return undefined; }
    var n = Number(raw);
    if (!isFinite(n) || n > 9007199254740991) { return undefined; }
    if (units && (n < 1 || n % 1 !== 0)) { return undefined; }
    return n;
  };
}
```

For direct numeric mappings to raw price or checkout DLVs, use a Custom JavaScript wrapper like this one. Substitute the relevant raw variable in each wrapper. Map the wrapper to the tag field wherever the tables show that raw source.

```js
function() {
  var parse = {{EA - Core - parse_number}};
  return parse({{EA - Core - salla_checkout_value}});
}
```

Salla dataLayer shapes were captured from live Salla stores in 2026; every ID and customer value below is fictional. Template IDs (`cvt_…`) are the values seen when this was written — each build reads the real one from the installed template.

## WHAT YOU ARE BUILDING (fixed spec)

**1 base tag + 6 event tags** (+1 conditional, Step 8c). Event tags use the installed TikTok gallery template (`tiktok/gtm-template-pixel`).

| Tag name | TikTok event | Fires on (Salla dataLayer event) | Data coverage |
|---|---|---|---|
| `EA - TikTok Pixel - Base Code` | *(loads `ttq`, fires Pageview)* | All Pages (`2147479553`), **priority 100** | ✅ |
| `EA - TikTok Pixel - ViewContent` | ViewContent | `Product Viewed` | ✅ full |
| `EA - TikTok Pixel - Search` | Search | `Products Searched` | ✅ search term |
| `EA - TikTok Pixel - AddToWishlist` | AddToWishlist | `Product Added to Wishlist` (success = true) | ⚠️ event only — no product data |
| `EA - TikTok Pixel - AddToCart` | AddToCart | `Product Added` | ✅ full |
| `EA - TikTok Pixel - InitiateCheckout` | InitiateCheckout | `checkout::started` | ⚠️ value + currency only |
| `EA - TikTok Pixel - Purchase` | **Purchase** (or CompletePayment — see below) | `Order Completed` | ✅ full |
| *(conditional)* `EA - TikTok Pixel - AddToCart - Bought Together` | AddToCart | `salla-bought-together::product.added` | only if the bought-together check fails |

> ⚠️ **TikTok's template does NOT load the pixel.** Its `validate()` fails with `"ttq not found"` unless `ttq` already exists. The Custom HTML base tag is mandatory.

Defaults for the sample store
- **Purchase event name.** Prefer `Purchase` for new setups. Keep `CompletePayment` only for a compatible legacy pair. Never send both. Inspect campaign dependencies before replacing PlaceAnOrder.
- **Search term is sent twice:** in the template's `query` field (what the template natively forwards) **and** as an Additional Property `search_string` (the name TikTok's current docs use). Same value, so either naming is covered.
- Matching data goes on every event, not only Purchase, once the store's consent policy allows it: email, phone, first name, last name and `external_id` from the shared identity variable in `server-side-core/foundation.md`. Follow the reference checks.
- **Manual contents**: `enhance_ecomm: false`. `single_multi_product: "multiple"` on ViewContent / AddToCart / Purchase; `"empty"` on Search / AddToWishlist / InitiateCheckout.
- Purchase value = `0.prices.total` (amount paid incl. shipping). `order_id` and `event_id` = `0.order_id`.
- AddToWishlist is sent **without** product data — never borrowed from `0.id` (fact #14).

---

## EVENT COVERAGE — why exactly these

Checked against TikTok's standard events & parameters article and its May-2025 updated standard events.

| TikTok standard event | Salla source | Verdict |
|---|---|---|
| Pageview | base code `ttq.page()` | ✅ Build |
| ViewContent | `Product Viewed` | ✅ Build |
| Search | `Products Searched` | ✅ Build — `query` + `search_string` |
| AddToWishlist | `Product Added to Wishlist` | ⚠️ Build — no product data in Salla's push |
| AddToCart | `Product Added` | ✅ Build |
| InitiateCheckout | `checkout::started` | ⚠️ Build — value/currency only |
| AddPaymentInfo | `payments::apple-pay.start-transaction` | ❌ Not built — Salla only pushes it for Apple Pay's "Pay now"; card and mada payments send nothing, so the event would count a fraction of payments and mislead optimisation |
| Purchase (formerly CompletePayment) | `Order Completed` | ✅ Build |
| CompleteRegistration | — | ❌ `auth::logged.in` is a login; signup vs login can't be told apart |
| Lead / SubmitForm | — | ❌ No lead event. `gtm.formSubmit` is generic GTM form noise |
| Contact | not in dataLayer | ➖ Optional extra via a `wa.me` link-click trigger — not built by default |
| PlaceAnOrder | — | ➖ Legacy, retiring 2027. Not built (a COD split on `0.payment_method` is possible later) |
| ClickButton | — | ➖ Legacy, retiring 2027 |
| Download, Schedule, StartTrial, Subscribe, SubmitApplication, CustomizeProduct, FindLocation, ApplicationApproval | — | ❌ Not applicable |

Salla events with **no** TikTok standard event — do not build: `Product Removed`, `Cart Viewed`, `salla-search::product.clicked`, `search::open`, `impressions`.

---

## SALLA dataLayer REFERENCE

The shape every Salla store pushes (IDs and values below are fictional). Build against it.

```js
// Product Viewed — ONE product, stored under the key "0"
dataLayer.push({
  0: { id: 100000001, name: "...", category: "Sample category",
       categories: [{ id: 500001, name: "..." }], price: 296, quantity: 1,
       variant: "", brand: "", currency: "SAR", sku: "", value: 296, url: "...", image_url: "..." },
  event: "Product Viewed"
});

// Product Added — NO currency; quantity is a STRING
dataLayer.push({
  0: { id: 100000001, name: "...", category: "...", price: 296, quantity: "1",
       cart_id: "<cart_id>", cart_item_id: "...", coupon: "", sku: "", url: "..." },
  event: "Product Added"
});

// Products Searched — the search itself. `total` = number of results
dataLayer.push({ event: "Products Searched", query: "عطر", total: 6 });

// search::open — the search box was opened. NOT a search
dataLayer.push({ event: "search::open" });

// salla-search::product.clicked — a click on a search result. Product sits under 0.product
dataLayer.push({
  0: { product: { id: "100000003", name: "...", price: 17, currency: "SAR",
                  category: { name: "Sample category" }, type: "service", /* ...60+ fields */ },
       position: 0 },
  event: "salla-search::product.clicked"
});

// Product Added to Wishlist — NO product data at all
dataLayer.push({ event: "Product Added to Wishlist", status: 201, success: true });

// salla-bought-together::product.added — "frequently bought together" widget.
// Product sits under 0.product (NOT 0.id). cartItem / cartId are undefined.
dataLayer.push({
  0: { product: { id: "100000004", name: "...", price: 9, currency: "SAR",
                  category: { name: "Sample category" }, sku: "", type: "product" /* ... */ },
       position: 3, cartItem: undefined, cartId: undefined, request_id: "<uuid>" },
  event: "salla-bought-together::product.added"
});

// removedFromCart — legacy UA-style duplicate of Product Removed (note quantity: 0). Never build on it
dataLayer.push({ event: "removedFromCart",
  ecommerce: { currencyCode: "SAR", remove: { products: [{ id: 100000005, price: 16, quantity: 0 /* ... */ }] } } });

// checkout::started — NO product data at all
dataLayer.push({ event: "checkout::started", checkout_type: "mini_checkout",
  checkout_id: "...", cart_id: "...", requires_shipping: true,
  value: 303, currency: "SAR", payment_methods: ["credit_card", "mada", "apple_pay"] });

// payments::apple-pay.start-transaction — Salla's Apple Pay "Pay now" button
dataLayer.push({ event: "payments::apple-pay.start-transaction",
  amount: 296, currency: "SAR", checkout_type: "buy_now", /* merchant config + callbacks */ });

// auth::logged.in
dataLayer.push({ event: "auth::logged.in", status: 200, success: true });

// purchase — Salla's legacy UA-style push. Fires FIRST on the thank-you page.
// Carries the full customer object. Fact 7 lists the other identity sources.
dataLayer.push({ event: "purchase",
  ecommerce: { currencyCode: "SAR",
    purchase: { actionField: { id: 200000001, total: 203, revenue: 203 }, products: [ /* ... */ ] } },
  store: { store: "sample-store", facebook_pixel_id: null, google_analytics_id: null, snapchat_pixel_id: null },
  customer: { isGuest: false, name: "<plain full name>",
    first_name: "<sha256>", last_name: "<sha256>",
    email: "customer@example.com", phone: "9665XXXXXXXX", phone_with_plus: "+9665XXXXXXXX",
    email_hashed: "<sha256>", phone_hashed: "<sha256>", phone_with_plus_hashed: "<sha256>",
    currency: "SAR" } });

// Order Completed — fires AFTER purchase. Native-only purchase source. For Stape use its selected purchase event instead.
dataLayer.push({
  0: { order_id: "1000000001", reference_id: "200000001", cart_id: "...",
       total: 196, subtotal: 203, revenue: 196, shipping: 7, tax: 0, discount: 0, coupon: "",
       currency: "SAR", payment_method: "credit_card", event_id: "<uuid>",
       products: [{ product_id: 100000002, sku: null, name: "...", price: 196, quantity: 1, category: "..." }],
       prices: { total: "203.00", amount: "196", shipping_cost: "7", tax: "0.00", cod_cost: "0", currency: "SAR" } },
  event: "Order Completed"
});
```

`impressions` (product list pages) is described in the store's Tag Assistant inventory as `ecommerce.impressions[]` with `id, name, category, brand, price, position` — no raw sample exists. Confirm its shape in GTM Preview before relying on it.

**Facts that drive every Salla build:**
1. **Product and order data sit under the key `"0"`.** DLV paths are `0.id`, `0.price`, `0.order_id`, `0.prices.total`.
2. **Salla never clears `"0"` between pushes.** GTM merges each push into its data model, so a field from an earlier push survives into a later one unless overwritten. Example: `0.value` from `Product Viewed` is still there when `Product Added` fires. **Always compute from fields present in the current push** — add-to-cart value is `unit price × action quantity`, never `0.value`.
3. `Product Added` has **no currency** and sends **quantity as a string** (`"1"`). Cast with `Number()`.
4. `checkout::started` carries **no product IDs or items**.
5. `payments::apple-pay.start-transaction` fires only for Apple Pay's "Pay now" (often `checkout_type: "buy_now"`). Card and mada payments produce **no payment-info event**. Skip this partial native signal. Verify Stape add_payment_info separately.
6. **Native example only. Select one purchase source:** `Order Completed`. Never also `purchase` (legacy push) or `mobile::order.placed` (fired 27× in one test session).
7. **Customer identity has four sources, and the dataLayer is the weakest.** (a) The first push on every page carries `customer`; for a guest it is `{isGuest: true}`. The full `customer` object (plain email and phone, hashed names) arrives in the `purchase` push, before `Order Completed`. (b) `twilight::init` carries `user` (`id`, `type`, `email`, `mobile`, `first_name`, `last_name`, `country_code`, `gender`, `birthday`). On one live store in December 2026 it reported `type: "guest"` with empty fields while (c) `salla.config.get('user')` and `localStorage.user` held the last signed-in customer: `type: "user"`, numeric `id`, `email`, `mobile` with `+` and country code, separate `first_name` and `last_name`. (d) The Stape Salla app exposes the same customer as `window.stapeGtm.customerId`, `customerEmail`, `customerMobile`, `firstName`, `lastName`, and as `user_data` on its own dataLayer events when those are switched on. Use the Master verified-context adapter. Never merge unbound records across sources.
8. Salla sends email/phone **plain and hashed**. The original sample used the following conventions. Recheck with synthetic values before use. `email_hashed` = SHA-256 of the lowercased email; `phone_hashed` = SHA-256 of the digits with country code and no `+` (`966…`); `phone_with_plus_hashed` = SHA-256 of `+966…`. `first_name`/`last_name` are **already SHA-256** with unverified normalisation (no plain version). `customer.name` is the plain full name — **never send it anywhere.**
9. Order **value** is `0.prices.total` — a **string** (`"203.00"`). `0.total` (196) excludes shipping; verify `0.subtotal` independently before any fallback. `0.order_id` is a numeric string.
10. For advertising use the customer ID resolved under the Master instructions. Never accept a guest token or a localStorage ID as proof. Recheck ownership before any post-logout match.
11. `store.facebook_pixel_id` / `snapchat_pixel_id` / `google_analytics_id` reveal **Salla's native integrations**. Non-null = already tracked natively = double counting if GTM tags are added.
12. **Privacy — mandatory:** never create variables or tags reading `payments::apple-pay.authorized.init` (shipping contact, address, Apple Pay **payment token**). Never send `customer.name`, `shippingContact`, `shippingAddress` or card data.
13. **Search:** `Products Searched` is the search (`query` = term, `total` = result count). `search::open` only opens the box; `salla-search::product.clicked` is a click on a result. Salla's search is a live search box — `Products Searched` may fire more than once per visit as the shopper refines the term. Check the firing frequency in Preview (Step 2).
14. **Wishlist:** `Product Added to Wishlist` carries **no product ID, price or name**. Do **not** fill the gap from `0.id`: on a category page the heart icon would attach whichever product was pushed last — a wrong product is worse than none.
15. **Bought-together:** `salla-bought-together::product.added` stores the product under **`0.product`**. While it is in the data model, `0.id` still holds the *main* product from the page — never read `0.id` on this event. Whether Salla *also* pushes `Product Added` for these adds is unknown; see the **Bought-together check** below.
16. **Legacy duplicates** — `detail` (= Product Viewed), `addToCart` / `cart::item.added` (= Product Added), `removedFromCart` / `cart::item.deleted` (= Product Removed). Never build on them; they double count.
17. `salla-search::product.clicked` and the bought-together event also merge `0.product` and `0.position` into the data model — you'll see those extra keys in Preview on later events. Harmless to the `0.id` variables.

---

## SALLA FOUNDATION — shared by every skill in this repo (Meta, TikTok, Snap, ChatGPT)

All Salla skills in this repo use these **exact names**. Whichever runs first creates them in the folder **`EA - Core`**; the others **reuse** them. Create only what's missing — and only the items the skill you're running uses (see the "Used by" columns).

**Reuse by path, not by name.** Before creating a variable, look for any Data Layer Variable already reading the same path (older builds named them `ES - salla_*`, others may use `DLV - …`). If one exists, use its real name everywhere this document says `EA - Core - …`. Same for triggers: reuse any Custom Event trigger whose event name matches, whatever it is called.

### Data Layer Variables (`type: "v"`, `dataLayerVersion: 2`, `setDefaultValue: false`)

| Name | Path | Used by |
|---|---|---|
| `EA - Core - salla_product_id` | `0.id` | all |
| `EA - Core - salla_product_name` | `0.name` | all |
| `EA - Core - salla_product_category` | `0.category` | Meta, TikTok, Snap |
| `EA - Core - salla_product_price` | `0.price` | all |
| `EA - Core - salla_product_quantity` | `0.quantity` | all |
| `EA - Core - salla_item_currency` | `0.currency` | all |
| `EA - Core - salla_event_currency` | `currency` | all |
| `EA - Core - salla_checkout_value` | `value` | all |
| `EA - Core - salla_order_id` | `0.order_id` | all |
| `EA - Core - salla_order_prices_total` | `0.prices.total` | all |
| `EA - Core - salla_order_subtotal` | `0.subtotal` | all |
| `EA - Core - salla_order_products` | `0.products` | all |
| `EA - Core - salla_customer_email` | `customer.email` | Meta, TikTok, Snap |
| `EA - Core - salla_customer_phone` | `customer.phone` | Meta, Snap |
| `EA - Core - salla_customer_phone_plus` | `customer.phone_with_plus` | TikTok |
| `EA - Core - salla_customer_email_hashed` | `customer.email_hashed` | ChatGPT |
| `EA - Core - salla_customer_phone_hashed` | `customer.phone_hashed` | ChatGPT |
| `EA - Core - salla_search_query` | `query` | Meta, TikTok, Snap |
| `EA - Core - salla_success` | `success` | wishlist + login trigger filters |
| `EA - Core - salla_impressions` | `ecommerce.impressions` | Snap |
| *CONDITIONAL* `EA - Core - salla_bt_product_id` | `0.product.id` | bought-together only |
| *CONDITIONAL* `EA - Core - salla_bt_product_name` | `0.product.name` | bought-together only |
| *CONDITIONAL* `EA - Core - salla_bt_product_price` | `0.product.price` | bought-together only |
| *CONDITIONAL* `EA - Core - salla_bt_product_category` | `0.product.category.name` | bought-together only |

DLV JSON shape (`«COREFOLDER»` = the ID of the `EA - Core` folder; with `bulkUpdate` use its temporary ID such as `new_1`):
```json
{"name": "EA - Core - salla_product_id", "type": "v", "parentFolderId": "«COREFOLDER»",
 "notes": "Salla product ID from Product Viewed / Product Added (key 0).",
 "parameter": [
   {"type": "integer",  "key": "dataLayerVersion", "value": "2"},
   {"type": "boolean",  "key": "setDefaultValue",  "value": "false"},
   {"type": "template", "key": "name",             "value": "0.id"}]}
```

### Constant

```json
{"name": "EA - Core - store_currency", "type": "c", "parentFolderId": "«COREFOLDER»",
 "notes": "Store currency fallback. Salla's Product Added push carries no currency. Change only if this store does not sell in SAR.",
 "parameter": [{"type": "template", "key": "value", "value": "SAR"}]}
```

### Custom JavaScript Variables (`type: "jsm"`, key `javascript`, **ES5 only**)

`EA - Core - salla_currency`
```js
function() {
  var e = {{Event}};
  var c = e === 'checkout::started' ? {{EA - Core - salla_event_currency}} :
    (e === 'Product Viewed' || e === 'Order Completed') ? {{EA - Core - salla_item_currency}} :
    {{EA - Core - store_currency}};
  return typeof c === 'string' && /^[A-Za-z]{3}$/.test(c) ? c.toUpperCase() : undefined;
}
```

`EA - Core - salla_product_ids`
```js
function() {
  var id = {{EA - Core - salla_product_id}};
  return id ? [String(id)] : undefined;
}
```

`EA - Core - salla_add_to_cart_value` — unit price × action quantity, never the stale `0.value`
```js
function() {
  var parse = {{EA - Core - parse_number}};
  var price = parse({{EA - Core - salla_product_price}});
  var qty = parse({{EA - Core - action_quantity}}, true);
  if (price === undefined || qty === undefined) { return undefined; }
  return Number((price * qty).toFixed(2)); // SAR only. Adapt precision to currency.
}
```

`EA - Core - salla_order_value` — amount paid incl. shipping
```js
function() {
  var parse = {{EA - Core - parse_number}};
  return parse({{EA - Core - salla_order_prices_total}});
}
```

`EA - Core - salla_order_item_ids`
```js
function() {
  var p = {{EA - Core - salla_order_products}};
  if (!p || !p.length) { return undefined; }
  var ids = [];
  for (var i = 0; i < p.length; i++) {
    var id = p[i] && (p[i].product_id || p[i].id);
    if (id) { ids.push(String(id)); }
  }
  return ids.length ? ids : undefined;
}
```

`EA - Core - salla_order_num_items`
```js
function() {
  var parse = {{EA - Core - parse_number}};
  var p = {{EA - Core - salla_order_products}};
  if (!p || !p.length) { return undefined; }
  var n = 0;
  for (var i = 0; i < p.length; i++) { var q = parse(p[i] && p[i].quantity, true); if (!q) { return undefined; } n += q; }
  return n;
}
```

*CONDITIONAL* `EA - Core - salla_bt_product_ids`
```js
function() {
  var id = {{EA - Core - salla_bt_product_id}};
  return id ? [String(id)] : undefined;
}
```

### Triggers (Custom Event, **exact and case-sensitive** event names, folder `EA - Core`)

Name a new trigger `EA - Trigger - <dataLayer event name>`. Write `::` in the event name as a space, because GTM rejects a colon in a name: `checkout::started` becomes `EA - Trigger - checkout started`. The event name inside the trigger's condition keeps its colons. Reuse an existing one with the same event name instead of creating it.

| Trigger name | Event name | Extra condition | Used by |
|---|---|---|---|
| `EA - Trigger - Product Viewed` | `Product Viewed` | — | all |
| `EA - Trigger - Product Added` | `Product Added` | — | all |
| `EA - Trigger - checkout started` | `checkout::started` | — | all |
| `EA - Trigger - Order Completed` | `Order Completed` | `{{EA - Core - salla_order_id}}` matches RegEx `^\d+$` | all |
| `EA - Trigger - Products Searched` | `Products Searched` | — | Meta, TikTok, Snap |
| `EA - Trigger - Product Added to Wishlist` | `Product Added to Wishlist` | `{{EA - Core - salla_success}}` equals `true` | Meta, TikTok, Snap |
| `EA - Trigger - auth logged.in` | `auth::logged.in` | `{{EA - Core - salla_success}}` equals `true` | Snap |
| `EA - Trigger - impressions` | `impressions` | — | Snap |
| *CONDITIONAL* `EA - Trigger - salla-bought-together product.added` | `salla-bought-together::product.added` | — | only if the bought-together check fails |

Two filter patterns:

```json
{"name": "EA - Trigger - Order Completed", "type": "customEvent", "parentFolderId": "«COREFOLDER»",
 "notes": "Native adapter only. Never add triggers on 'purchase' or 'mobile::order.placed' - they duplicate the same order. Digits-only regex because an undefined variable becomes the string 'undefined', which would pass a '.+' check.",
 "customEventFilter": [{"type": "equals", "parameter": [
   {"type": "template", "key": "arg0", "value": "{{_event}}"},
   {"type": "template", "key": "arg1", "value": "Order Completed"}]}],
 "filter": [{"type": "matchRegex", "parameter": [
   {"type": "template", "key": "arg0", "value": "{{EA - Core - salla_order_id}}"},
   {"type": "template", "key": "arg1", "value": "^\\d+$"}]}]}
```

```json
{"name": "EA - Trigger - Product Added to Wishlist", "type": "customEvent", "parentFolderId": "«COREFOLDER»",
 "notes": "Salla wishlist add. Filtered to success=true so failed attempts don't count. The push carries no product data.",
 "customEventFilter": [{"type": "equals", "parameter": [
   {"type": "template", "key": "arg0", "value": "{{_event}}"},
   {"type": "template", "key": "arg1", "value": "Product Added to Wishlist"}]}],
 "filter": [{"type": "equals", "parameter": [
   {"type": "template", "key": "arg0", "value": "{{EA - Core - salla_success}}"},
   {"type": "template", "key": "arg1", "value": "true"}]}]}
```
`auth::logged.in` uses the same `success = true` filter.

### Bought-together check (run once per store, in Step 2)

Salla's "frequently bought together" widget pushes `salla-bought-together::product.added`. It is not known whether Salla *also* pushes `Product Added` for that same add — it may differ by theme.

**Test:** open a product page that shows the widget, add a product from the widget, then read the GTM dataLayer array.
- **`Product Added` follows** with the widget product's ID → **build nothing extra.** The normal AddToCart already catches it; adding the widget event would double count.
- **No `Product Added` follows** → create the CONDITIONAL variables, CJS and trigger above, plus the platform's conditional tag (Step 8c).
- **The store has no widget** → skip.

Empty the test cart afterwards. If you can't run the browser test, say so in the report and leave the conditional items unbuilt.

---

## HARD RULES

1. **Never publish. Never create a container version.** Build, verify, report, stop.
2. **Never create a trigger or variable that already exists.** List first, reuse.
3. **Never rename a pre-existing tag, trigger or variable.**
4. **Naming:** tags `EA - TikTok Pixel - <TikTokEventName>`; platform variables `EA - TikTok Pixel - <snake_case>`; shared Salla variables `EA - Core - salla_<snake_case>`; new triggers `EA - Trigger - <dataLayer event name>` (`::` written as a space); folders `EA - TikTok Pixel` and `EA - Core`.
5. **Pixel ID lives only in the constant `EA - TikTok Pixel - pixel_id`** — including inside the base Custom HTML.
6. **Set `parentFolderId` at creation time** on every entity. TikTok items → `EA - TikTok Pixel`; Salla foundation → `EA - Core`.
7. Every entity gets a `notes` value.
8. Respect fact #12 (privacy). No exceptions.

---

## PROCEDURE

### Step 1 — Locate the container
`gtm_account list` → `gtm_container list` → `gtm_workspace list`. People give approximate names ("acme website under agency new" → account `Agency - new`, container `Acme - website`): one clear match → state it and continue; none or several → ask. Confirm the container's `publicId` (`GTM-XXXX`).

Create a dedicated workspace `EA - TikTok Pixel` and build there — never in the Default Workspace. If a write returns **"Workspace is already submitted"**, the client published meanwhile: re-run `gtm_workspace list` and continue in the new workspace.

### Step 2 — Live-site checks
In the browser tool, on the live store (skip this step if no browser tool is available, and list every unchecked item in the report):
1. **dataLayer name** — read `gtm.js?id=…&l=<name>`; confirm `Product Viewed` lands in the array GTM listens to. Mismatch → stop and tell the user.
2. **Existing TikTok install** — does `window.ttq` exist before GTM fires, or is there an `analytics.tiktok.com` script not loaded by GTM (Salla app / theme)? Yes → stop and warn the user: double counting.
3. **Search frequency** — type a two-word search slowly and count `Products Searched` pushes. Per-keystroke firing → report it.
4. **Bought-together check** (see the foundation section).

### Step 3 — Template tag type and Purchase event name
`gtm_template list` (huge — parse the saved file with a script). Find **TikTok Pixel** (owner `tiktok`, repo `gtm-template-pixel`). From `___INFO___` read `"id"` — currently **`cvt_MRQN8`**. From `___TEMPLATE_PARAMETERS___` read the `event` field's `selectItems`: **contains `Purchase` → use `Purchase`; otherwise `CompletePayment`.** Report which. Template missing → stop and tell the user.

### Step 4 — Audit
`gtm_trigger list`, `gtm_variable list`, `gtm_tag list` — **every page** (20 per page; read `totalPages`).

### Step 5 — Folders
`EA - TikTok Pixel`; `EA - Core` if missing.

### Step 6 — Salla foundation
Create what TikTok uses and is missing: DLVs marked *all* / *TikTok*, `EA - Core - salla_success`, the constant, the non-conditional Custom JS, and the triggers `Product Viewed`, `Product Added`, `checkout::started`, `Order Completed`, `Products Searched`, `Product Added to Wishlist`. Conditional items only per the bought-together check.

### Step 7 — TikTok variables (folder `EA - TikTok Pixel`)

`EA - TikTok Pixel - pixel_id` — Constant = pixel ID.

`EA - TikTok Pixel - product_contents`
```js
function() {
  var parse = {{EA - Core - parse_number}};
  var id = {{EA - Core - salla_product_id}};
  if (!id) { return undefined; }
  var c = {
    content_id: String(id),
    content_type: 'product',
    price: parse({{EA - Core - salla_product_price}}),
    quantity: parse({{EA - Core - action_quantity}}, true)
  };
  var n = {{EA - Core - salla_product_name}};
  if (n) { c.content_name = n; }
  var cat = {{EA - Core - salla_product_category}};
  if (cat) { c.content_category = cat; }
  return [c];
}
```

`EA - TikTok Pixel - order_contents`
```js
function() {
  var parse = {{EA - Core - parse_number}};
  var p = {{EA - Core - salla_order_products}};
  if (!p || !p.length) { return undefined; }
  var out = [];
  for (var i = 0; i < p.length; i++) {
    var it = p[i];
    var id = it && (it.product_id || it.id);
    if (!id) { continue; }
    var c = { content_id: String(id), content_type: 'product',
              price: parse(it.price), quantity: parse(it.quantity, true) };
    if (it.name) { c.content_name = it.name; }
    if (it.category) { c.content_category = it.category; }
    out.push(c);
  }
  return out.length ? out : undefined;
}
```

Both return `undefined` rather than `[]` when empty — an empty array tells TikTok "the cart is empty".

### Step 8 — Tags

In the tables below, *Trigger* names the Salla dataLayer event: use the trigger found or created for it in Step 4/6 (reused, or `EA - Trigger - <event>` (`::` written as a space)), referenced by its trigger ID. Create everything in Steps 5–8 with one `gtm_workspace` `bulkUpdate` where the server supports it — temporary IDs (`new_1`, `new_2`, …) let new tags reference new triggers and folders in the same call.

**8a. Base tag** — `type: "html"`, `priority: {"type": "integer", "value": "100"}`, trigger `2147479553`, `supportDocumentWrite: false`, folder TikTok:

```html
<script>
!function (w, d, t) {
  w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{},n=document.createElement("script"),n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t,e=document.getElementsByTagName("script")[0],e.parentNode.insertBefore(n,e)};

  ttq.load('{{EA - TikTok Pixel - pixel_id}}');
  ttq.page();
}(window, document, 'ttq');
</script>
```
Tell the user to diff this against TikTok Events Manager → Install Pixel → Install Code Manually; it's the standard published snippet, not pulled from the client's account.

**8b. Event tags** — `type` from Step 3, folder TikTok. Base block:

```text
{"type": "template", "key": "pixel_code",           "value": "{{EA - TikTok Pixel - pixel_id}}"},
{"type": "template", "key": "event",                "value": "<TikTokEvent>"},
{"type": "boolean",  "key": "enhance_ecomm",        "value": "false"},
{"type": "template", "key": "single_multi_product", "value": "<multiple | empty>"},
{"type": "template", "key": "value",                "value": "<per tag>"},
{"type": "template", "key": "currency",             "value": "{{EA - Core - salla_currency}}"}
```
On **Search** and **AddToWishlist** omit the `value` and `currency` rows — there is no monetary value to send.

Every event tag also carries the matching fields, read under their real keys from the installed template (Step 3): `hash` = `non-hashed`, `email` = `{{EA - Core - customer_em}}`, `phone` = `{{EA - Core - customer_phone_e164}}`, `external_id` = `{{EA - Core - customer_external_id}}`. Build the identity variable from `server-side-core/foundation.md` section 3 first.

| Tag | `event` | Trigger | `single_multi_product` | `contents` | `value` | Extra |
|---|---|---|---|---|---|---|
| ViewContent | `ViewContent` | `Product Viewed` | `multiple` | `{{EA - TikTok Pixel - product_contents}}` | `{{EA - Core - salla_product_price}}` | — |
| Search | `Search` | `Products Searched` | `empty` | *(omit)* | *(omit)* | `query` = `{{EA - Core - salla_search_query}}` + Additional Property `search_string` (below) |
| AddToWishlist | `AddToWishlist` | `Product Added to Wishlist` | `empty` | *(omit)* | *(omit)* | — |
| AddToCart | `AddToCart` | `Product Added` | `multiple` | `{{EA - TikTok Pixel - product_contents}}` | `{{EA - Core - salla_add_to_cart_value}}` | — |
| InitiateCheckout | `InitiateCheckout` | `checkout::started` | `empty` | *(omit)* | `{{EA - Core - salla_checkout_value}}` | — |
| Purchase | from Step 3 | `Order Completed` | `multiple` | `{{EA - TikTok Pixel - order_contents}}` | `{{EA - Core - salla_order_value}}` | `order_id` = `{{EA - Core - salla_order_id}}`, `event_id` = `{{EA - Core - salla_order_id}}` |

Search's extra parameters:
```text
{"type": "template", "key": "query", "value": "{{EA - Core - salla_search_query}}"},
{"type": "list", "key": "custom_properties", "list": [
  {"type": "map", "map": [
    {"type": "template", "key": "key",   "value": "search_string"},
    {"type": "template", "key": "value", "value": "{{EA - Core - salla_search_query}}"}]}]}
```
The template forwards the `query` field as the `query` parameter, and every Additional Property row verbatim — so TikTok receives both `query` and `search_string`.

`event_id` is TikTok's dedup key against a future Events API integration; guard against reloads at the source.

### Step 8c — CONDITIONAL: bought-together AddToCart
Only if the bought-together check showed **no** `Product Added`. Create `EA - TikTok Pixel - bt_contents` (folder TikTok):
```js
function() {
  var parse = {{EA - Core - parse_number}};
  var id = {{EA - Core - salla_bt_product_id}};
  if (!id) { return undefined; }
  var c = { content_id: String(id), content_type: 'product', quantity: 1,
            price: parse({{EA - Core - salla_bt_product_price}}) };
  var n = {{EA - Core - salla_bt_product_name}};
  if (n) { c.content_name = n; }
  var cat = {{EA - Core - salla_bt_product_category}};
  if (cat) { c.content_category = cat; }
  return [c];
}
```
Tag `EA - TikTok Pixel - AddToCart - Bought Together`: event `AddToCart`, trigger `salla-bought-together::product.added`, `single_multi_product` `multiple`, contents `{{EA - TikTok Pixel - bt_contents}}`, value `{{EA - Core - salla_bt_product_price}}`. Quantity assumed 1 — the widget push carries no added-quantity field.

### Step 9 — Verify
`gtm_folder action=entities` on both folders; 7 tags (8 with the conditional); every variable/trigger foldered; every `{{...}}` matches an existing variable. Paginate. Then run `gtm_workspace` `quickPreview` and search the (large) result for `compilerError`.

### Step 10 — Report and stop
IDs, template ID, which Purchase name you used and why, created vs reused, live-site check results (dataLayer name, existing install, search frequency, bought-together outcome), the partial events, the optional Contact extra, that the base snippet needs diffing, and whether tags were left paused for a missing pixel ID. **Do not publish.**

---

## CRITICAL GOTCHAS

1. **The template does not load the pixel.** Base Custom HTML at priority 100 is mandatory.
2. **Don't use the GA4 auto-ecommerce toggle.** `enhance_ecomm: true` reads `ecommerce.items`. Salla doesn't use GA4 ecommerce — product data sits under `"0"` — so the toggle would silently send empty events. It also disables the `query` and `single_multi_product` fields.
3. **Stale `"0"` data.** Compute values from fields in the current push (fact #2). On the bought-together event `0.id` is the main product, not the added one.
4. **One source per action** — `Order Completed` for purchase; never the legacy `addToCart` / `removedFromCart` / `detail` duplicates.
5. **Plain vs hashed is a per-store decision, not a house style.** Verify the installed template and input format.
6. **Placeholder pixel IDs go live if published.** Pause tags until the real ID exists.
7. **Custom-named dataLayer** — check `l=` in Step 2.
8. **`update` replaces the whole entity** — send complete object + current `fingerprint`.
9. **Rate limit** — `429 Quota exceeded` is transient.
10. **Template list / workspace status overflow the token limit** — parse the saved file with a script.

---

## POST-PUBLISH CHECKLIST (for the person who publishes)

- GTM Preview: base tag fires before event tags; each event fires once.
- TikTok Pixel Helper: `contents` is a real array on product pages and the thank-you page.
- Search a word: Search carries both `query` and `search_string`, Arabic text intact.
- Heart a product on a category page: AddToWishlist fires with no product attached.
- Events Manager → Test Events: Purchase value = amount paid incl. shipping; `order_id` populated.
- Events Manager → event detail: check matching diagnostics on every event, and record email and phone coverage per event.
- No `[TikTok Pixel] Invalid pixel ID` in the console.
- Salla dashboard: no separate TikTok integration also enabled.

---

## Sources
- TikTok — Standard events & parameters — https://ads.tiktok.com/resources/help/article/standard-events-parameters?lang=en
- TikTok — How to adopt TikTok's updated standard events (CompletePayment → Purchase) — https://ads.tiktok.com/resources/help/article/how-to-adopt-tiktoks-updated-standard-events
- TikTok official GTM template — https://github.com/tiktok/gtm-template-pixel
