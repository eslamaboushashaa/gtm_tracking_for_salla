# Meta Pixel via GTM — Salla Stores

Read `master.md` first (embedded in a pasted prompt). Its Stape-first matrix and identity rules govern this workflow. Select only observed actions. Tables using native Salla names describe the alternative adapter. Never build both for one action.

## Before building or auditing

For an audit, open Preview on the named workspace and skip all write steps. For a build, verify the actual store pushes, consent rules, destination ID and installed template version first. Treat the examples as fixtures. Never publish. After compilation test one action at a time, wait at least two seconds, then compare the current push, resolved types, fired and blocked tags, Network, server Preview where used and platform diagnostics. Mark missing evidence unverified.

Apply the **Payload and privacy checks** in the reference before using any example. Advertising matching is ON by default for eligible actions. Check ownership and destination permission before reading any identity. Gate base and event tags on the store's approved consent state, including withdrawal. If permissions are unknown, keep the affected tags blocked. A missing banner gives no evidence of permission.

## Overview

Verify this sample workflow against the current store: eligible Meta Pixel tags on the facebook "Meta Pixel" gallery template, each fed by exactly one Salla event. Confirm the mappings from Preview.

The Salla dataLayer, the shared `EA - Core` foundation, every GTM payload and the post-publish checklist live in `reference.md` (the REFERENCE section below if this is a pasted prompt). Read it before Step 1.

## Step 0 — Inputs gate

```
GTM account ............ <name or ID>
GTM container .......... <name or GTM-XXXXXXX>
Meta Pixel ID .......... <15–16 digits, from Events Manager>
```

If any is missing: ask for it and **stop**. No GTM reads, no browsing.

## What gets built

| Tag | Meta event | Native adapter event | Data |
|---|---|---|---|
| `EA - Meta Pixel - PageView` | PageView | All Pages (`2147479553`) | — |
| `EA - Meta Pixel - ViewContent` | ViewContent | `Product Viewed` | full |
| `EA - Meta Pixel - Search` | Search | `Products Searched` | search term only |
| `EA - Meta Pixel - AddToWishlist` | AddToWishlist | `Product Added to Wishlist` (success = true) | event only — Salla sends no product |
| `EA - Meta Pixel - AddToCart` | AddToCart | `Product Added` | full |
| `EA - Meta Pixel - InitiateCheckout` | InitiateCheckout | `checkout::started` | value + currency only |
| `EA - Meta Pixel - Purchase` | Purchase | `Order Completed` | full, `eventId` = order ID |

Plus, only if the store needs it: `EA - Meta Pixel - AddToCart - Bought Together` (reference: bought-together check).

Defaults for the sample store
- `content_ids` / `contents[].id` = Salla's numeric product ID (`0.id`, `product_id` on orders). Flag that it must match the catalog's retailer IDs.
- Purchase value = `0.prices.total`, the amount paid including shipping. Never `0.total` (products only).
- Matching data goes on every event, not only Purchase, once the store's consent policy allows it: email, phone, first name, last name and `external_id` from the shared identity variable in `server-side-core/foundation.md`. Follow the reference checks.
- Keep `optInMetaCAPI` false and bind consent to the approved store policy.
- AddToWishlist carries no product data. Never fill it from `0.id`.
- **Native sample without a verified payment-info event.** Salla pushes `payments::apple-pay.start-transaction` only for Apple Pay's "Pay now"; card and mada payments send nothing. AddPaymentInfo built on it would count a fraction of payments, so it is deliberately not built.

## Workflow

Follow `reference.md` → **PROCEDURE**, Steps 1–10, in order:

1. Locate the container and create the workspace `EA - Meta Pixel` (Step 1).
2. Live-site checks when a browser tool exists: dataLayer name, native Salla Meta integration (`store.facebook_pixel_id`), theme-injected `fbq`, search frequency, bought-together check (Step 2). A native integration or existing `fbq` means double counting — stop and warn.
3. Read the Meta Pixel template's real tag type from `___INFO___` (Step 3).
4. Audit triggers, variables and tags — every page (Step 4).
5. Folders → `EA - Core` foundation (create only what is missing) → Meta variables → tags (Steps 5–8).
6. Verify, compile with `quickPreview`, report, stop (Steps 9–10).

## Hard rules

1. **Never publish and never create a container version.** Build, verify, report, stop.
2. **Reuse before creating.** A Custom Event trigger for the same Salla event, or a Data Layer Variable on the same path, is reused whatever it is called (older builds use `ES - salla_*`).
3. **Never rename, edit or delete anything that already existed.** GTM resolves variables by name; a rename silently breaks every `{{...}}`.
4. **Naming:** tags `EA - Meta Pixel - <MetaEventName>`; Meta variables `EA - Meta Pixel - <snake_case>`; shared variables `EA - Core - salla_<snake_case>`; new triggers `EA - Trigger - <Salla event>` (`::` written as a space).
5. **The Pixel ID lives only in `EA - Meta Pixel - pixel_id`.**
6. Every entity gets a folder and a `notes` value at creation time.
7. Never read `payments::apple-pay.authorized.init` or send `customer.name`. First and last name come from the separate `first_name` and `last_name` fields, never from splitting the full name.

## Common mistakes

| Mistake | What actually happens |
|---|---|
| Tag `type` guessed as `cvt_<containerId>_<templateId>` | `400 Unknown entity type`. The type is the template's own ID from `___INFO___` (currently `cvt_5RM3Q`). |
| Purchase also on `purchase` or `mobile::order.placed` | Every order counted two or more times. On native builds select Order Completed alone. On Stape select the verified purchase push alone. |
| AddToCart value from `0.value` | It is left over from `Product Viewed`. Use `EA - Core - salla_add_to_cart_value` (price × quantity). |
| AddToCart currency from the push | `Product Added` has none. `EA - Core - salla_currency` falls back to the store currency. |
| Leaving `optInMetaCAPI` at its default | It defaults to `true` and authorises Meta to set up a Conversions API integration for the client. |
| Sending `customer.email_hashed` to `em` | Send the plain value; `fbq` normalises and hashes it. |
| `update` with a partial object | `update` replaces the entity; omitted fields are deleted. Send the full object plus the current `fingerprint`. |
| Reading `gtm_template list` or `quickPreview` into context | Both are 100k+ characters. Save and search the file. |
| Treating `429 Quota exceeded` as a bad payload | Per-minute API limit. Wait and retry. |

## Report

Container, workspace and folder IDs · template ID used · created versus reused · live-site check results (or which checks could not run) · the partial events and why · the optional WhatsApp `Contact` extra · that `content_ids` must be checked against the catalog · "nothing is published". Then stop.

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

# REFERENCE — Meta Pixel via GTM on Salla

Apply Master instructions first. Stape is the default. Examples with `Order Completed`, `Product Added` or `0.*` are native fixtures only. Replace their source, trigger and all ecommerce accessors together for Stape.

## Quantity per successful action

This section governs every add example below. Create `EA - Core - action_quantity` before building dependent variables. Keep raw `salla_product_quantity` available for diagnostics. A Salla push can report the quantity of the whole line after the action.

1. Inspect the raw messages for two separate single-unit adds of the same line. Some themes expose the requested quantity in `cart::before.add.item` under `payload.data` as pairs of key and value. Match the product, options and operation to the corresponding successful `Product Added`. Never fire on the intent alone. Discard on failure or stale/mismatched intent.
2. Alternatively compare two confirmed full snapshots for the same cart, keyed by line ID including options. Calculate `after - before`. Positive means add, negative means remove its absolute value, zero means skip. Keep one owner for each mutation. Suppress mirror events from other pushes. Do not treat an initial snapshot, reload, reset after checkout, missing lines in a partial payload or a failed request as a mutation.
3. On add, return the confirmed **increment** as a positive integer. Only use raw quantity directly when the repeated-add test proves it represents the increment. For product views retain the verified view quantity. If the change cannot be determined, return undefined and block the add tags. Never default an ambiguous add to one.
4. Use the same units for item quantities, counts and monetary value across transports. At 10 per unit, two separate adds of one send 10 and 10 with distinct action IDs. A single add of two sends 20 once. The full cart is worth 20 in both cases. Follow each destination's currency and unit rules.

## Matching, timing and checkout delivery

- Treat `ph` as a string of digits including country calling code. In a verified Saudi mobile context, 05XXXXXXXX, +9665XXXXXXXX and 009665XXXXXXXX should resolve to 9665XXXXXXXX. Normalize Arabic numerals and remove formatting. Reject invalid or ambiguous numbers. Keep Google's E.164 form separate. Normalize before SHA-256 exactly once, accounting for template auto-hashing. An empty input or the hash of empty text must be omitted.
- Send integer Unix seconds in `event_time` from the original action through the Data Tag to the CAPI Server Event Data list. Verify the outgoing JSON field separately from a client's internal timestamp. Preserve it on retries. Use the real business event time for delayed webhooks.
- Confirm browser and server event_name and event_id. A successful tag or a matching order_id in a truncated body does not prove Pixel delivery or deduplication. Preserve Network through checkout and look for the actual InitiateCheckout request. Check content_ids as an array of strings and item prices, quantities, num_items and value as numbers before serialization.
- If the customer loads after the order, hold the eligible purchase for a verified ready event with a bounded fallback. Apply consent and age rules before mapping. Test both orderings and duplicate receipt pushes.

[Meta user data](https://github.com/facebook/facebook-ruby-business-sdk/blob/main/lib/facebook_ads/ad_objects/server_side/user_data.rb) · [Conversions API parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/)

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
| Purchase value and currency | Required number in major units and uppercase string. For this paid-total policy, 196 plus 7 shipping gives 203 SAR. |
| content_ids | Real array, even for one ID, e.g. `["0012"]`. Pixel accepts integer or string elements. Prefer exact catalog strings. |
| contents | Array of objects, e.g. `[{"id":"0012","quantity":2,"item_price":19.5}]`. Include ID and quantity. Use unit price. Check agreement with content_ids when both are used. |
| content_type, num_items | String product or product_group matching the feed, integer unit sum. Check the Pixel reference for catalog requirements per event. |
| search_string, content_name, content_category | Optional sanitized strings. Do not invent IDs for checkout or wishlist. |

Pixel matching is on by default for each eligible event. Set advancedMatching true and map em, ph, fn, ln, ge, db, external_id, ct, st, zp and the template's country key from the shared identity accessors (`EA - Core - customer_*`, `server-side-core/foundation.md` section 3) through the verified browser template's auto-hashing inputs. Pass plain cleaned values: trimmed lowercase email and country-code phone digits. A field the identity variable does not know stays undefined; never fill it with a placeholder. Turn matching off only when the store owner or the consent policy forbids sending customer data. The consent placeholder requires an actual CMP mapping of the expected type. Check automatic matching separately.

For website CAPI send event_name, integer Unix event_time in seconds, action_source website, a sanitized event_source_url, user_data with the actual client_user_agent and permitted match keys, and custom_data for commerce. Hash normalized em and ph once on the server if needed. Keep genuine fbp, fbc, client_ip_address and client_user_agent unhashed. Never manufacture click IDs. Pixel fourth-argument eventID (template eventId) must equal server event_id for the same event name and dataset. Meta checks the pair within 48 hours. Test deduplication in Events Manager. A browser refresh alone does not prove deduplication.

[Pixel events](https://developers.facebook.com/documentation/meta-pixel/reference) · [CAPI fields](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/v25.0) · [Custom data](https://developers.facebook.com/documentation/ads-commerce/conversions-api/parameters/custom-data) · [Deduplication](https://developers.facebook.com/documentation/ads-commerce/conversions-api/deduplicate-pixel-and-server-events)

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

**7 tags** on the installed facebook "Meta Pixel" gallery template (+1 conditional, see Step 8c):

| Tag name | Meta event | Fires on (Salla dataLayer event) | Data coverage |
|---|---|---|---|
| `EA - Meta Pixel - PageView` | PageView | All Pages (built-in `2147479553`) | ✅ |
| `EA - Meta Pixel - ViewContent` | ViewContent | `Product Viewed` | ✅ full |
| `EA - Meta Pixel - Search` | Search | `Products Searched` | ✅ search term (no result IDs) |
| `EA - Meta Pixel - AddToWishlist` | AddToWishlist | `Product Added to Wishlist` (success = true) | ⚠️ event only — **Salla sends no product data** |
| `EA - Meta Pixel - AddToCart` | AddToCart | `Product Added` | ✅ full |
| `EA - Meta Pixel - InitiateCheckout` | InitiateCheckout | `checkout::started` | ⚠️ value + currency only — no product IDs in this push |
| `EA - Meta Pixel - Purchase` | Purchase | `Order Completed` | ✅ full |
| *(conditional)* `EA - Meta Pixel - AddToCart - Bought Together` | AddToCart | `salla-bought-together::product.added` | only if the bought-together check fails |

Defaults for the sample store
- `content_ids` / `contents[].id` = Salla's numeric **product ID** (`0.id` on product events, `product_id` on orders). Flag that it must match the Meta catalog's retailer IDs.
- Purchase **value = `0.prices.total`** — the amount the customer paid, incl. shipping (203 in the sample, not the 196 in `0.total`).
- Matching data goes on every event, not only Purchase, once the store's consent policy allows it: email, phone, first name, last name and `external_id` from the shared identity variable in `server-side-core/foundation.md`. Follow the reference checks.
- Keep `optInMetaCAPI` false and bind consent to the approved store policy.
- Purchase `eventId` = `0.order_id` — stable across thank-you page reloads and identical to the order ID every other platform gets.
- AddToWishlist is sent **without** product data. Never borrow `0.id` from the data model for it (fact #14).

---

## EVENT COVERAGE — why exactly these

Checked against Meta's official standard events reference. For each standard event: *does Salla's dataLayer carry a real user action for it?*

| Meta standard event | Salla source | Verdict |
|---|---|---|
| PageView | All Pages | ✅ Build |
| ViewContent | `Product Viewed` | ✅ Build — id, name, category, price, currency |
| Search | `Products Searched` | ✅ Build — `search_string` = `query`. Salla doesn't push the result product IDs, so Advantage+ catalog ads can't use Search |
| AddToWishlist | `Product Added to Wishlist` | ⚠️ Build — the push is only `{status: 201, success: true}`; all Meta properties are optional for this event, so it is valid without them |
| AddToCart | `Product Added` | ✅ Build — no currency in the push (fallback handles it), quantity is a string |
| InitiateCheckout | `checkout::started` | ⚠️ Build — value/currency only |
| AddPaymentInfo | `payments::apple-pay.start-transaction` | ❌ Not built — Salla only pushes it for Apple Pay's "Pay now"; card and mada payments send nothing, so the event would count a fraction of payments and mislead optimisation |
| Purchase | `Order Completed` | ✅ Build |
| CompleteRegistration | — | ❌ `auth::logged.in` is a **login**; Salla's OTP flow doesn't distinguish new signups |
| Lead | — | ❌ No lead-capture event |
| Contact | not in dataLayer | ➖ Optional extra: Just Links trigger on `wa.me` clicks. Not built by default — mention it |
| CustomizeProduct, Donate, FindLocation, Schedule, StartTrial, SubmitApplication, Subscribe | — | ❌ Not applicable to a Salla store |

Salla events with **no** Meta standard event — do not build: `Product Removed`, `Cart Viewed`, `salla-search::product.clicked` (click on a search result), `search::open` (search box opened), `impressions`.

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
4. **Naming:** tags `EA - Meta Pixel - <MetaEventName>`; platform variables `EA - Meta Pixel - <snake_case>`; shared Salla variables `EA - Core - salla_<snake_case>`; new triggers `EA - Trigger - <dataLayer event name>` (`::` written as a space); folders `EA - Meta Pixel` and `EA - Core`.
5. **Pixel ID lives only in the constant `EA - Meta Pixel - pixel_id`.**
6. **Set `parentFolderId` at creation time** on every tag, variable and trigger. Meta-specific → `EA - Meta Pixel`; Salla foundation → `EA - Core`.
7. Every entity gets a `notes` value.
8. Respect fact #12 (privacy). No exceptions.

---

## PROCEDURE

### Step 1 — Locate the container
`gtm_account list` → `gtm_container list` → `gtm_workspace list`. People give approximate names ("acme website under agency new" → account `Agency - new`, container `Acme - website`): one clear match → state it and continue; none or several → ask. Confirm the container's `publicId` (`GTM-XXXX`).

Create a dedicated workspace `EA - Meta Pixel` and build there — never in the Default Workspace. If a write returns **"Workspace is already submitted"**, the client published meanwhile: re-run `gtm_workspace list` and continue in the new workspace.

### Step 2 — Live-site checks
In the browser tool, on the live store (skip this step if no browser tool is available, and list every unchecked item in the report):
1. **dataLayer name.** Read the GTM script `src`: `gtm.js?id=GTM-XXXX&l=<name>`. If `l=` is present, GTM listens to `window[<name>]`. Confirm Salla's `Product Viewed` lands in that same array. Different array → **stop and tell the user** — no trigger would fire.
2. **Native Salla pixel.** Read `store.facebook_pixel_id` (thank-you page sample, or ask the user). **Not null → stop and warn the user**: Salla's own Meta integration is on and GTM tags would double-count.
3. **Theme-injected pixel.** Does `fbq` exist before GTM fires?
4. **Search frequency.** Type a two-word search slowly and count `Products Searched` pushes. If it fires on every keystroke, report it — it inflates Search counts.
5. **Bought-together check** (see the foundation section).

### Step 3 — Template tag type
`gtm_template list` (≈100k+ chars, lands in a file — **parse with a script, never read into context**). Find **Meta Pixel** (owner `facebook`), read `___INFO___` → `"id"`. Currently **`cvt_5RM3Q`**. Never guess `cvt_<containerId>_<templateId>`. Not installed → stop and tell the user.

### Step 4 — Audit
`gtm_trigger list`, `gtm_variable list`, `gtm_tag list` — **paginate**: 20 per page; read `totalPages` and fetch every page.

### Step 5 — Folders
`EA - Meta Pixel`; `EA - Core` if missing.

### Step 6 — Salla foundation
Create what Meta uses from the foundation and is missing: all DLVs marked *all* / *Meta*, `EA - Core - salla_success`, the constant, the non-conditional Custom JS, and the triggers `Product Viewed`, `Product Added`, `checkout::started`, `Order Completed`, `Products Searched`, `Product Added to Wishlist`. Conditional items only per the bought-together check.

### Step 7 — Meta variables (folder `EA - Meta Pixel`)

`EA - Meta Pixel - pixel_id` — Constant = pixel ID.

`EA - Meta Pixel - product_contents`
```js
function() {
  var parse = {{EA - Core - parse_number}};
  var id = {{EA - Core - salla_product_id}};
  if (!id) { return undefined; }
  return [{
    id: String(id),
    quantity: parse({{EA - Core - action_quantity}}, true),
    item_price: parse({{EA - Core - salla_product_price}})
  }];
}
```

`EA - Meta Pixel - order_contents`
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
    out.push({ id: String(id), quantity: parse(it.quantity, true), item_price: parse(it.price) });
  }
  return out.length ? out : undefined;
}
```

### Step 8 — Tags

In the tables below, *Trigger* names the Salla dataLayer event: use the trigger found or created for it in Step 4/6 (reused, or `EA - Trigger - <event>` (`::` written as a space)), referenced by its trigger ID. Create everything in Steps 5–8 with one `gtm_workspace` `bulkUpdate` where the server supports it — temporary IDs (`new_1`, `new_2`, …) let new tags reference new triggers and folders in the same call.

Every tag: `type` = template ID from Step 3, `parentFolderId` = Meta folder. Base parameter block:

```text
{"type": "template", "key": "pixelId",           "value": "{{EA - Meta Pixel - pixel_id}}"},
{"type": "boolean",  "key": "enhancedEcommerce", "value": "false"},
{"type": "boolean",  "key": "useGA4Ecommerce",   "value": "false"},
{"type": "template", "key": "eventName",         "value": "standard"},
{"type": "template", "key": "standardEventName", "value": "<MetaEventName>"},
{"type": "template", "key": "consent",           "value": "{{Approved Meta consent}}"},
{"type": "boolean",  "key": "advancedMatching",  "value": "true"},
{"type": "list", "key": "advancedMatchingList", "list": [ /* same on every tag, see below */ ]},
{"type": "template", "key": "objectPropertiesFromVariable", "value": "false"},
{"type": "list", "key": "objectPropertyList", "list": [ /* per tag */ ]},
{"type": "boolean", "key": "optInMetaCAPI",     "value": "false"},
{"type": "boolean", "key": "dpoLDU",            "value": "false"},
{"type": "boolean", "key": "disableAutoConfig", "value": "false"},
{"type": "boolean", "key": "disablePushState",  "value": "false"}
```

`advancedMatchingList` is identical on all seven tags. One row per field, in the same `map` shape as an `objectPropertyList` row: `em`=`{{EA - Core - customer_em}}`, `ph`=`{{EA - Core - customer_ph}}` (digits with country code, no `+`), `fn`=`{{EA - Core - customer_fn}}`, `ln`=`{{EA - Core - customer_ln}}`, `ge`=`{{EA - Core - customer_ge}}`, `db`=`{{EA - Core - customer_db}}`, `external_id`=`{{EA - Core - customer_external_id}}`, `ct`=`{{EA - Core - customer_ct}}`, `st`=`{{EA - Core - customer_st}}`, `zp`=`{{EA - Core - customer_zp}}`, `cn`=`{{EA - Core - customer_country}}`. Read the option names from the installed template (Step 3); its country option is `cn`. The values are plain and the template hashes them. Build the identity variable and its accessors from `server-side-core/foundation.md` section 3 first; this applies to a client-side-only build too.

Each `objectPropertyList` row:
```json
{"type": "map", "map": [
  {"type": "template", "key": "name",  "value": "content_ids"},
  {"type": "template", "key": "value", "value": "{{EA - Core - salla_product_ids}}"}]}
```

| Tag | `standardEventName` | Trigger | Object properties |
|---|---|---|---|
| PageView | `PageView` | `2147479553` | *(omit `objectPropertyList`)* |
| ViewContent | `ViewContent` | `Product Viewed` | content_type=`product`, content_ids=`{{EA - Core - salla_product_ids}}`, contents=`{{EA - Meta Pixel - product_contents}}`, content_name=`{{EA - Core - salla_product_name}}`, content_category=`{{EA - Core - salla_product_category}}`, currency=`{{EA - Core - salla_currency}}`, value=`{{EA - Core - salla_product_price}}` |
| Search | `Search` | `Products Searched` | search_string=`{{EA - Core - salla_search_query}}` |
| AddToWishlist | `AddToWishlist` | `Product Added to Wishlist` | *(omit `objectPropertyList` — no product data exists)* |
| AddToCart | `AddToCart` | `Product Added` | content_type=`product`, content_ids=`{{EA - Core - salla_product_ids}}`, contents=`{{EA - Meta Pixel - product_contents}}`, content_name=`{{EA - Core - salla_product_name}}`, currency=`{{EA - Core - salla_currency}}`, value=`{{EA - Core - salla_add_to_cart_value}}` |
| InitiateCheckout | `InitiateCheckout` | `checkout::started` | currency=`{{EA - Core - salla_currency}}`, value=`{{EA - Core - salla_checkout_value}}` |
| Purchase | `Purchase` | `Order Completed` | content_type=`product`, content_ids=`{{EA - Core - salla_order_item_ids}}`, contents=`{{EA - Meta Pixel - order_contents}}`, num_items=`{{EA - Core - salla_order_num_items}}`, currency=`{{EA - Core - salla_currency}}`, value=`{{EA - Core - salla_order_value}}` |

Purchase only — extra top-level parameter:
```json
{"type": "template", "key": "eventId", "value": "{{EA - Core - salla_order_id}}"}
```

Notes to put on the partial tags:
- Search: *"search_string only. Salla doesn't push the result product IDs, so Advantage+ catalog ads can't use this event."*
- AddToWishlist: *"Salla's wishlist push has no product data. Deliberately NOT enriched from 0.id - on category pages that would attach the wrong product."*
- InitiateCheckout: *"checkout::started carries no product IDs; content_ids/contents deliberately absent."*

### Step 8c — CONDITIONAL: bought-together AddToCart
Only if the bought-together check showed **no** `Product Added`. Create `EA - Meta Pixel - bt_contents` (folder Meta):
```js
function() {
  var parse = {{EA - Core - parse_number}};
  var id = {{EA - Core - salla_bt_product_id}};
  if (!id) { return undefined; }
  return [{ id: String(id), quantity: 1, item_price: parse({{EA - Core - salla_bt_product_price}}) }];
}
```
Tag `EA - Meta Pixel - AddToCart - Bought Together`, `standardEventName` `AddToCart`, trigger `salla-bought-together::product.added`, properties: content_type=`product`, content_ids=`{{EA - Core - salla_bt_product_ids}}`, contents=`{{EA - Meta Pixel - bt_contents}}`, content_name=`{{EA - Core - salla_bt_product_name}}`, currency=`{{EA - Core - salla_currency}}`, value=`{{EA - Core - salla_bt_product_price}}`. Quantity is assumed 1 — the widget push has no added-quantity field (`0.product.quantity` is stock, not cart quantity).

### Step 9 — Verify
`gtm_folder action=entities` on both folders. Confirm 7 tags (8 with the conditional) and every variable/trigger is foldered. Check **every `{{...}}` string in every tag matches a variable that exists** (GTM resolves by name and fails silently). Paginate. Then run `gtm_workspace` `quickPreview` and search the (large) result for `compilerError`.

### Step 10 — Report and stop
State: IDs used, template ID, created vs reused, live-site check results (dataLayer name, native pixel, search frequency, bought-together outcome), the partial events and why, the optional `Contact` (WhatsApp click) extra, and that `content_ids` must be verified against the catalog. **Do not publish.**

---

## CRITICAL GOTCHAS

1. **Stale `"0"` data (fact #2).** Values not in the current push survive from the previous one. Compute; don't trust leftovers. On the bought-together event, `0.id` is the wrong product.
2. **One source per action.** `Order Completed` for purchase; `Product Viewed` / `Product Added` — never the legacy `detail` / `addToCart` / `removedFromCart` duplicates.
3. **Custom-named dataLayer.** Check the `l=` parameter in Step 2. A mismatch means zero events and no error anywhere.
4. **Native Salla pixel (fact #11).** Non-null `store.facebook_pixel_id` = double counting.
5. **Investigate duplicate Pixel ID warnings.** The Meta template re-runs `fbq('init')` on each tag to refresh advanced matching. Confirm with `fbq.getState().pixels` — also count actual event requests.
6. **`optInMetaCAPI` defaults to `true`** — it authorises Meta to set up a CAPI integration on the client's behalf. Always `false`.
7. **`update` replaces the whole entity** — send the complete object plus current `fingerprint`.
8. **GTM resolves variables by name.** Renaming doesn't update `{{...}}` references.
9. **Rate limit:** ~5+ writes/minute returns `429 Quota exceeded`. Transient — wait and retry.
10. **Browser verification:** tracking requests are often POST/`fetch`; Resource Timing doesn't show their bodies. Inspect Network payloads and the Pixel Helper.

---

## POST-PUBLISH CHECKLIST (for the person who publishes)

- GTM Preview: each event fires once; `content_ids` is a real array on product pages and the thank-you page.
- Add a product with quantity 3: AddToCart value = 3 × price.
- Search a word: one Search event with the right `search_string` (Arabic text intact).
- Heart a product on a category page: AddToWishlist fires with **no** product attached.
- Meta Pixel Helper: no warnings beyond the expected duplicate-init notice.
- Events Manager → Test Events: Purchase value = amount paid incl. shipping; currency SAR.
- Reload the thank-you page: verify the source suppresses repeat sends. Check Pixel/CAPI dedup separately.
- Events Manager → Purchase → if authorized, check matching diagnostics separately from event receipt.
- Commerce Manager → Catalog: one `content_ids` value resolves to a product.
- Salla dashboard → Integrations: Meta Pixel field empty.

---

## Sources
- Meta Pixel standard events reference — https://developers.facebook.com/docs/meta-pixel/reference
- Meta Business Help: standard events specifications — https://www.facebook.com/business/help/402791146561655
