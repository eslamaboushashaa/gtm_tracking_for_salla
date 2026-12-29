# Meta Conversions API via server GTM — Salla stores

Read `master.md` first (embedded in a pasted prompt). Its Stape-first matrix and identity rules govern this workflow. Select only observed actions. Tables using native Salla names describe the alternative adapter. Never build both for one action.

## Before building or auditing

Read `foundation.md` (the SERVER-SIDE FOUNDATION section below if this is a pasted prompt) completely, then `reference.md`. The foundation defines the transport, the identity variable, customer-data persistence, the event ID and the single-source rule. This skill adds only what is specific to Meta.

For an audit, open Preview on the named workspaces and skip all write steps. For a build, verify the store's actual pushes, consent rules, dataset ID and installed template versions first. Treat the examples as fixtures. Never publish. Mark missing evidence unverified.

## Step 0 — Inputs gate

```
GTM account .................. <name or ID>
Web container ................ <GTM-XXXXXXX>
Server container ............. <GTM-XXXXXXX>
Tagging server URL ........... <https://sst.example.com>
Meta dataset (Pixel) ID ...... <15–16 digits>
Access token ................. the owner pastes it into the Constant in GTM. Never ask for it in chat.
Purchase value basis ......... <net merchandise | paid total>
```

If any is missing: ask for it and **stop**. No GTM reads, no browsing.

## What gets built

One server tag per event on the Stape **Facebook Conversion API** template, each fed by the web Data Tag that fires on the same trigger as the matching `EA - Meta Pixel - <Event>` tag.

| Server tag | Meta event | Web Data Tag event name | Browser twin |
|---|---|---|---|
| `EA - Meta CAPI - PageView` | PageView | `PageView` | `EA - Meta Pixel - PageView` |
| `EA - Meta CAPI - ViewContent` | ViewContent | `ViewContent` | `EA - Meta Pixel - ViewContent` |
| `EA - Meta CAPI - Search` | Search | `Search` | `EA - Meta Pixel - Search` |
| `EA - Meta CAPI - AddToWishlist` | AddToWishlist | `AddToWishlist` | `EA - Meta Pixel - AddToWishlist` |
| `EA - Meta CAPI - AddToCart` | AddToCart | `AddToCart` | `EA - Meta Pixel - AddToCart` |
| `EA - Meta CAPI - InitiateCheckout` | InitiateCheckout | `InitiateCheckout` | `EA - Meta Pixel - InitiateCheckout` |
| `EA - Meta CAPI - Purchase` | Purchase | `Purchase` | `EA - Meta Pixel - Purchase` |

The client-side Meta skill must be built first. This skill then changes it as the foundation's section 11 says.

## Workflow

1. Locate both containers. Create a workspace named `EA - Meta CAPI` in each.
2. Single-source check (foundation section 12). A native Salla Meta integration, a theme `fbq`, a second GTM load or a Meta-enabled Conversions API on the dataset means double counting: stop and report.
3. Read the installed templates' real tag types: Data Tag and Meta Pixel (web), Facebook Conversion API and Data Client (server). Ask the owner to install any that is missing.
4. Audit existing triggers, variables, tags, clients and transformations in both containers. Reuse by path and by purpose.
5. Web: use verified identity, event IDs and shared triggers. Build the Data Tags only for observed actions. Bind permitted matching fields to the same current snapshot.
6. Server: Data Client, Event Data variables, location variables, triggers, then the seven tags (`reference.md`).
7. Verify: compile both workspaces, run the foundation's section 14 and this reference's Meta checks. Report and stop.

## Hard rules

1. **Never publish and never create a container version.**
2. **Same event name and same event ID** on the Pixel tag and the Conversions API tag of each event. Purchase uses the order ID.
3. **Matching is on by default** for verified, eligible actions. Automatic cookie recovery needs its own isolation check (foundation section 4).
4. **No row in the tag's user-data table may resolve to an empty value.** In this template an empty row erases the value the tag found or restored by itself.
5. **No `fbc` or `fbp` rows.** The tag reads and builds them.
6. **Never fabricate `fbc`, never send a guest token as `external_id`, never send a hash of an empty string.**
7. The access token lives only in the server Constant `EA - Meta CAPI - access_token`, typed by the owner. Never print, log or commit it.
8. Reuse before creating; never rename, edit or delete anything that already existed without saying so in the report.
9. Every entity gets a folder and a `notes` value.

## Report

Containers, workspaces, template versions · created versus reused · single-source findings · which identity sources exist on this store · which location option is in use · the decisions still open (consent, plain or hashed storage, age rule, webhook route, value basis) · test results per check, with unverified items named · "nothing is published". Then stop.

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

# REFERENCE — Meta Conversions API via server GTM on Salla

Apply Master instructions first. Stape is the default. Examples with `Order Completed`, `Product Added` or `0.*` are native fixtures only. Replace their source, trigger and all ecommerce accessors together for Stape.

Read the SERVER-SIDE FOUNDATION first. Labels **[seen]**, **[design]** and **[decide]** mean the same here. Parameter keys below were read from a working build on the Stape Facebook Conversion API template (`stape-io/facebook-tag`, partner agent `stape-gtmss-2.1.7`, Graph API v26.0) in December 2026. Read the installed template before relying on a key.

## How Meta scores the result

EMQ measures usable match fields, data quality and actual matching per event. Track these separately from coverage, deduplication and delay. Past store observations do not predict a score. [Meta Dataset Quality API](https://developers.facebook.com/documentation/ads-commerce/conversions-api/dataset-quality-api).

- Never chase the number with invented data. A fabricated `fbc` or a guest token as `external_id` raises coverage and lowers real matching.

## Web container

Build the foundation's sections 3, 4, 7 and 9 first. Meta-specific points:

**Data Tag rows used by the Meta tags.** Per event, in addition to the common rows:

| Event | `custom_data` rows |
|---|---|
| PageView | — |
| ViewContent | `content_type`=`product`, `content_ids`, `contents`, `content_name`, `content_category`, `currency`, `value` |
| Search | `search_string` |
| AddToWishlist | — (Salla's push has no product) |
| AddToCart | `content_type`, `content_ids`, `contents`, `content_name`, `currency`, `value` |
| InitiateCheckout | `content_type`, `content_ids`, `contents`, `num_items`, `currency`, `value` when the cart snapshot is available; otherwise `currency`, `value` |
| Purchase | `content_type`, `content_ids`, `contents`, `num_items`, `currency`, `value`, `transaction_id` = order ID; and `event_id` = order ID |

`content_ids` is a real array of strings matching the catalog's retailer IDs. `contents` is an array of `{id, quantity, item_price}`. `value` is a number on the store's agreed basis, identical to the Pixel tag's.

**Meta Pixel tags** (template `meta/GoogleTagManager-WebTemplate-For-FacebookPixel`). Every one of the seven carries [seen]:

```json
{
  "eventId": "{{EA - Core - event_id}}",
  "advancedMatching": true,
  "advancedMatchingList": [
    {"name": "em", "value": "{{EA - Core - customer_em}}"},
    {"name": "ph", "value": "{{EA - Core - customer_ph}}"},
    {"name": "fn", "value": "{{EA - Core - customer_fn}}"},
    {"name": "ln", "value": "{{EA - Core - customer_ln}}"},
    {"name": "ge", "value": "{{EA - Core - customer_ge}}"},
    {"name": "db", "value": "{{EA - Core - customer_db}}"},
    {"name": "external_id", "value": "{{EA - Core - customer_external_id}}"},
    {"name": "ct", "value": "{{EA - Core - customer_ct}}"},
    {"name": "st", "value": "{{EA - Core - customer_st}}"},
    {"name": "zp", "value": "{{EA - Core - customer_zp}}"},
    {"name": "cn", "value": "{{EA - Core - customer_country}}"}
  ],
  "optInMetaCAPI": false
}
```

- Purchase: `"eventId": "{{EA - Core - salla_order_id}}"`.
- The template's country option is `cn`; the Conversions API key is `country`. Confirm in the Pixel request that the country is accepted.
- `fbq('init')` takes matching data once per page load in some template versions. A customer who becomes known after the first Meta tag fired may be ignored by later browser events on that page. This is one more reason the first tag waits for identity (foundation 3.4). Check in the browser's network panel that a later event carries the `ud[...]` parameters.

## Server container

### Constants

| Variable | Value |
|---|---|
| `EA - Meta CAPI - pixel_id` | the dataset ID |
| `EA - Meta CAPI - access_token` | created with a placeholder; the owner replaces it in the GTM interface |

### Tag parameters

Tag type: read from the installed Facebook Conversion API template (seen as `cvt_5TP8W`). Every tag:

```json
{
  "inheritEventName": "override",
  "eventName": "standard",
  "eventNameStandard": "<MetaEventName>",
  "actionSource": "website",
  "pixelId": "{{EA - Meta CAPI - pixel_id}}",
  "accessToken": "{{EA - Meta CAPI - access_token}}",
  "enableMultipixelSetup": false,
  "generateFbp": true,
  "useHttpOnlyCookie": false,
  "overrideCookieDomain": "false",
  "enableEventEnhancement": false,
  "useOptimisticScenario": false,
  "autoMapServerEventData": true,
  "serverEventDataList": [
    {"name": "event_id",         "value": "{{EA - ED - event_id}}"},
    {"name": "event_time",       "value": "{{EA - ED - event_time}}"},
    {"name": "event_source_url", "value": "{{EA - ED - page_location}}"},
    {"name": "referrer_url",     "value": "{{EA - ED - page_referrer}}"}
  ],
  "autoMapUserData": true,
  "userDataList": [],
  "autoMapCustomData": false,
  "customDataList": [],
  "adStorageConsent": "required",
  "useAppSecretProof": false
}
```

| Tag | Trigger | `customDataList` |
|---|---|---|
| PageView | `EA - Trigger - Data - PageView` | omit |
| ViewContent | `… - ViewContent` | `content_type`, `content_ids`, `contents`, `content_name`, `content_category`, `currency`, `value` |
| Search | `… - Search` | `search_string` |
| AddToWishlist | `… - AddToWishlist` | omit |
| AddToCart | `… - AddToCart` | `content_type`, `content_ids`, `contents`, `content_name`, `currency`, `value` |
| InitiateCheckout | `… - InitiateCheckout` | `content_type`, `content_ids`, `contents`, `num_items`, `currency`, `value` |
| Purchase | `… - Purchase` | `content_type`, `content_ids`, `contents`, `num_items`, `currency`, `value`, `order_id` = `{{EA - ED - transaction_id}}` |

Each row is `{"name": "<key>", "value": "{{EA - ED - <key>}}"}`.

Settings explained:

- `useHttpOnlyCookie: false` — the Pixel must still read `_fbp` and `_fbc`. Setting it true hides them from the browser pixel.
- `event_time` uses the original occurrence time in Unix seconds. Preserve it across retries.
- Verify boolean permission separately. Check actual client and server handling before any identity read or forwarding.
- `testId` — set a test event code only while testing and remove it before handing over. Meta counts test events.

### What the template does by itself [template code]

| Topic | Behaviour |
|---|---|
| `_fbc` | Read from the `_fbc` cookie, else Event Data. If `page_location` holds an `fbclid` different from the stored one, a new `fb.<index>.<ms>.<fbclid>` is built. No field controls this. |
| `_fbp` | Read from the cookie, else generated when `generateFbp` is true. |
| Cookies | `_fbc` and `_fbp` are re-written on every event: 90 days, path `/`, SameSite Lax, Secure, domain auto. |
| Hashing | `em`, `ph`, `ge`, `db`, `ln`, `fn`, `ct`, `st`, `zp`, `country`, `external_id` are SHA-256 hashed by the tag. A value already 64 hex characters is kept. Pass plain values; use only verified identity from the Master contract. The phone is reduced to digits by the tag before hashing (`9665XXXXXXXX`, foundation 3.2.1). |
| IP and user agent | Automapped from Event Data `ip_override` and `user_agent`. |
| Event ID | Automapped from `event_id`, else `transaction_id`. |
| Event Enhancement | Stores the hashed user data in `_gtmeec` (HttpOnly, 90 days) and reuses it on later events. |
| Priority | Rows in `userDataList`, `customDataList` and `serverEventDataList` override automapped values. |

### User data — the part that decides the score

Apply these rules to current identity and to any separately authorized recovery.

1. **Customer matching is enabled by default.** Keep unscoped Event Enhancement off. Enable recovery only when the template cannot restore a different person and server-side invalidation has been tested.
2. **The user-data table has no row that can be empty.** In this template version the enhancement step runs first and the table is applied after it; a row whose variable is empty writes an empty value over what enhancement restored, and the cookie is then re-written without it. A table of `em`, `ph`, `fn`, `ln` bound to Event Data variables defeats enhancement on every anonymous page view. The same applies to `fbc` and `fbp` rows.
3. **No transformation strips the fields automapping reads.** With automapping on and no table rows, the tag takes identity from the `user_data` object the Data Client builds (`email_address`, `phone_number`, names, city, region, postal code, country) and `external_id` from `user_id`. An "Exclude parameters" transformation removing `user_data` from these tags leaves nothing to map.

So:

- Leave `userDataList` empty of identity rows and let automapping work, **or** bind each row to a variable that always returns a value.
- For fields automapping does not pick up in the installed version (check `ge`, `db`, `external_id`, `country`, `ct`, `st`, `zp` in server Preview's outgoing request), add a row only with a variable that returns the Event Data value and, when that is empty, the verified same-person value. If it can still be empty, test what the tag does with an empty row for that field before leaving it in.
- Use verified customer address fields only. Normalize non-US state names per [Meta](https://developers.facebook.com/documentation/ads-commerce/conversions-api/parameters/customer-information-parameters). Omit missing optional fields.
- After logout require renewed same-customer evidence independently of cookies. Check Pixel automatic matching too.

### Purchase by webhook

Use the same order ID and Purchase event name. For website events require the real sanitized event_source_url and shopper client_user_agent. Quarantine incomplete mappings. Use genuine shopper IP when available and permitted. Preserve sale time. Never reuse the webhook sender identity or invent fbc. [Meta requirements](https://developers.facebook.com/documentation/ads-commerce/conversions-api/best-practices).

## Meta checks (in addition to foundation section 14)

| Check | Where | Pass |
|---|---|---|
| Browser and server events pair | Events Manager → Test events, one action at a time | Each action shows one browser and one server event, marked deduplicated, same event ID |
| Deduplication rate | Events Manager → dataset → event → deduplication | Near 100% of server events have a matching key |
| Signed-out advertising | Compare confirmed same-person vs unknown browser | Only the former may carry authorized customer fields |
| `_gtmeec` | Inspect server Set-Cookie and subsequent requests | No unauthorized cookie or cross-account recovery, including on withdrawal |
| `fbc` on a fresh ad click | Load a URL with a test `fbclid` in a clean browser | First server event carries `fbc`; `_fbc` cookie set for 90 days |
| IP address | Outgoing request | Visitor's address. Check Events Manager diagnostics for IPv4/IPv6 mismatch or relay warnings |
| One server source | Events Manager → dataset settings; event counts | Server event count ≈ browser event count per event. Every server Purchase carries `order_id` |
| No test code left | Tag parameters | `testId` empty |
| Score | Dataset quality per event, three or more days after the change | Record em and ph coverage per event next to the score. Change one thing at a time |

## Common mistakes

| Mistake | What actually happens |
|---|---|
| Event Enhancement on, identity rows left in the table | Nothing improves. Empty rows erase the restored data and the cookie. |
| A transformation excludes `user_data` from the Meta tags | Automapping finds no email or phone. |
| Identity read only from dataLayer `user.*` | Signed-in customers are sent as anonymous whenever `twilight::init` reports a guest. |
| `external_id` = `user.id` without checking `user.type` | Guests get a session token as ID; the real ID is never restored. |
| PageView on Container Loaded | Fires before identity exists. |
| Meta-enabled Conversions API left on for the dataset | A second, weaker server source dilutes the score and can double count. |
| Hashing in a server variable, then passing to the tag | Wrong hash if the value was not normalised first; the tag skips 64-hex values and cannot fix it. Pass plain values. |
| `useHttpOnlyCookie: true` | The Pixel no longer sees `_fbp` and `_fbc`. |
| `fbc` or `fbp` row in the table | An empty value deletes the tag's own. |

[Customer information parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/customer-information-parameters) · [Deduplication](https://developers.facebook.com/docs/marketing-api/conversions-api/deduplicate-pixel-and-server-events) · [Stape Facebook tag](https://github.com/stape-io/facebook-tag)

---

# SERVER-SIDE FOUNDATION — Salla, web GTM + server GTM on Stape

Every server-side skill in this repo (Meta, TikTok, Snapchat, GA4, Google Ads) depends on this file. Build what it describes once per store, in the folder `EA - Core`, and reuse it for every platform. Read it fully before any platform reference.

**How to read the labels**

- **[seen]** — observed on a live Salla store or read from a live GTM container or template source in December 2026. Confirm it on the current store; Salla, Stape and the templates change.
- **[design]** — the build this repo prescribes. It follows from the template code and the observations, and has not yet been run end to end in Preview. Run the tests in section 14 before publishing.
- **[decide]** — needs the store owner's decision. Ask, record the answer in the tag notes, and do not guess.

All IDs, domains and customer values are fictional.

---

## 1. What a server-side build is

For paired Meta, Snapchat and TikTok actions, dispatch an eligible pixel event and a matching server event. Browser-blocked Data Tags cannot guarantee server delivery. A verified webhook may provide an independent source for purchases.

```
Salla storefront (browser)
 ├─ platform pixel tag ───────────────────────────────► platform (browser event, event ID = X)
 └─ Stape Data Tag ──► https://sst.example.com/data
                         └─ server GTM: Data Client ──► platform server tag ──► platform (server event, event ID = X)

Salla servers ──► Stape Salla app ──► server GTM (purchase and refund webhooks, optional second purchase route)
```

Rules that hold for every platform:

1. **One web trigger fires the pixel tag and the Data Tag of an event.** Both read the same event ID variable in the same GTM event. Never give the two tags different triggers.
2. **One Data Tag per event feeds every platform.** The server container fans the event out to Meta, TikTok and Snapchat tags. Do not create one Data Tag per platform.
3. **The server never invents data.** It forwards what the browser or the webhook sent, plus request headers and cookies. Click IDs and customer fields are never fabricated.
4. **A server event without its browser twin's event ID must not be sent** when a browser event for the same action exists. It would be counted twice.
5. **One source per platform.** Section 12.

GA4 and Google Ads use a different transport: the Google tag sends GA4 hits to the server container (`server_container_url`), the GA4 client claims them, and server Google tags forward them. They share the identity variable and the purchase rules of this file but not the Data Tag.

---

## 2. Two dataLayers on a Salla store

A store with the Stape app installed has two independent sources of dataLayer pushes. Say which one a value comes from in every variable note.

### 2.1 Salla's own dataLayer [seen]

Described in each platform's client-side `reference.md` (**SALLA dataLayer REFERENCE**): `Product Viewed`, `Product Added`, `Products Searched`, `cart::submitted`, `checkout::started`, `purchase`, `Order Completed`, `twilight::init` and many more. Product and order data sit under the key `"0"`.

Identity in Salla's own pushes:

| Push | Carries | Limits |
|---|---|---|
| First push of every page | `customer` | `{isGuest: true}` for a guest. Rich fields only at `purchase`. |
| `twilight::init`, `twilight::before.ready`, `twilight::initiated` | `user`: `id`, `type`, `email`, `mobile`, `first_name`, `last_name`, `gender`, `birthday`, `country_code`, `default_geo_location` (`lat`, `lng`) | Can report `type: "guest"`, a 40-character `id` and empty contact fields on a page where the customer is signed in. See 2.3. A guest's `country_code` is the country of the IP address. |
| `purchase` (thank-you page) | `customer`: plain `email`, `phone`, `phone_with_plus`, hashed `first_name`, `last_name`, plain `name` | Fires before `Order Completed`. |

No Salla push observed carries city, region or postal code.

### 2.2 The Stape Salla app [seen]

The app loads `https://salla.stapecdn.com/snippet.js` and exposes its settings and the signed-in customer on `window.stapeGtm`:

| Key | Meaning |
|---|---|
| `insert_gtm_snippet`, `specify_web_container_id` | The app injects the web GTM snippet itself. If the store also pastes the snippet, GTM loads twice. |
| `add_custom_domain`, `gtm_server_container_url` | The tagging server URL, e.g. `https://sst.example.com`. |
| `add_custom_loader`, `cookie_keeper` | Custom Loader and Cookie Keeper are on. |
| `add_ecommerce_data_layer_events` | When true the app pushes its own ecommerce events (below). When false it pushes none. |
| `add_user_data_to_data_layer_events` / `sendUserData` | When true those events carry `user_data`. |
| `add_suffix_stape_in_event_names` | When true the events are named `view_item_stape`, `purchase_stape` and so on. |
| `send_webhooks_to_server_gtm_container`, `purchase_webhook`, `refund_webhook` | The app forwards Salla order webhooks to the server container. |
| `customerId`, `customerEmail`, `customerMobile`, `firstName`, `lastName` | The signed-in customer. Empty for a guest. |

Events the app pushes when `add_ecommerce_data_layer_events` is true: `view_collection`, `view_item`, `view_cart`, `add_to_cart`, `remove_from_cart`, `begin_checkout`, `add_payment_info`, `purchase` (each with `_stape` appended when the suffix setting is on). Each has a GA4-style `ecommerce` object (`currency`, `value`, `items[]` with `item_id`, `item_name`, `price`, `quantity`), `ecomm_pagetype`, `cart_state`, and:

```js
user_data: {
  email_address: "customer@example.com",
  customer_id: "1500000001",      // signed-in customers only; never a guest token
  first_name: "…", last_name: "…", // separate fields
  phone_number: "+9665XXXXXXXX",   // "+" and country code
  country: "SA"                     // purchase only, from Salla's order traits
}
```

Facts read from the snippet source:

- `user_data` has **no city, region or postal code**. The country of the Salla config user is deliberately left out because it is the IP country.
- A guest's ID is treated as a session token and never used as `customer_id`.
- Values Salla supplies already hashed are discarded, not mixed with plain values.
- The app's `purchase` event waits for two sources (Salla's legacy push and the analytics tracker), merges them, pushes once, and remembers the order in `localStorage`, `sessionStorage` and a cookie so a reload does not push it again.
- `transaction_id` on the app's `purchase` can be Salla's internal order ID or the order number, depending on the theme. Check which one the store produces before using it as an event ID (section 10).
- Before checkout the app reports the shopper's tracking cookies (`_fbp`, `_fbc`, `ttclid`, `_ttp`, `_scid`, `_scclid`, Google click cookies and others) to its backend with the cart ID, and attaches them to the order webhook it later forwards.

**Default source: Stape ecommerce.** Follow Master instructions first. Native Salla examples are a separate adapter. Confirm every exception independently and never listen to both producers for the same action.

### 2.3 The dataLayer is the weakest identity source [seen]

On one live store, on a page where `salla.config.get('user')`, `localStorage.user` and `window.stapeGtm.customer*` all held a signed-in customer (`type: "user"`, numeric `id`, email, mobile, separate first and last name), all three `twilight::*` pushes in `window.dataLayer` reported `type: "guest"`, a 40-character `id`, and null email, mobile and names. A container that reads identity only from dataLayer paths sends such a visit with no customer data. On that store only 8–15% of upper-funnel Meta events carried an email.

Therefore identity is read through one variable that checks every source (section 3), never through a single dataLayer path.

### 2.4 Salla can remove keys from a dataLayer push [seen on one demo store — check on every store]

On Salla's demo store, with Twilight SDK 3.0.132, `window.dataLayer` was wrapped so that the top-level keys `data`, `form_data`, `gateway`, `config`, `request` and `headers` were deleted from every pushed object before GTM saw it. Where that wrapper is active:

- A Data Layer Variable on `data.…` (for example `data.cart.items`) is always undefined, even though the same payload is visible in the network response.
- A custom push that nests its payload under one of those six keys arrives empty. Name custom objects otherwise (`ecommerce`, `user_data`, a prefixed key).

Check before building: in web Preview, open the Data Layer tab of real Salla pushes that the client-side references read under `data` (the cart events). If no push on the store ever shows one of the six keys, the wrapper is active: read the value from the key `"0"` of the push, from the Stape app's events, or through the tracker API in 2.5. Do not test by pushing a fake event on the live store.

### 2.5 Salla's analytics tracker API [not run in this repo — verify before use]

Twilight exposes `Salla.analytics.registerTracker({name, track: function(event, payload) {…}, page: function() {…}})`. A registered tracker receives Salla's ecommerce events (`Product Viewed`, `Product Added`, `Order Completed` and the rest) with their payload, and is reported to also receive events that fired before it registered. It is a third event source beside 2.1 and 2.2, and the one to use when 2.4 strips what the dataLayer pushes carry.

- If used, a Custom HTML tag registers one tracker inside `Salla.onReady` and re-pushes each event to the dataLayer under a prefixed event name with the payload under a key that is not one of the six in 2.4.
- Never copy the customer into that push. Identity still comes from the identity variable (section 3).
- The rule of 2.2 holds: one event source per platform event. Do not wire the tracker and Salla's own pushes to the same tag.
- Confirm the signature, the event names and the payload shape on the current store before building on it.

---

## 3. The shared identity variable

Build `EA - Core - verified_context` from the selected action as specified in Master instructions. Use its bundled `matchCustomer` function for `EA - Core - customer`. Each `EA - Core - customer_<field>` accessor returns its field or undefined. Never evaluate unauthorized storage variables as unconditional GTM dependencies.

### 3.1 Resolve the subject first

Use the Stape event snapshot by default. Only enrich from a profile whose ID matches the confirmed person. Guest purchases are confined to their verified order. For native builds reject the earlier purchase push unless the order ID matches. A guest flag can be stale. Only independent current proof can override it. Read the stored record after checking purpose, destination and owner. Do not treat an old config or localStorage object as that proof.


### 3.2 Cleaning rules

| Field | Rule |
|---|---|
| `em` | Trim, lowercase, must look like an email. |
| `ph` | Digits only with country code and no `+`. Convert Arabic and Persian digits. Drop a leading `00`. A number that already has its country code is kept. A local form `05XXXXXXXX` or `5XXXXXXXX` carries no country code and the same shape is a Saudi or an Emirati mobile, so it takes the dialing code of the signed-in customer's country (`sa` → `966`, `ae` → `971`); the store's home country when the customer's country is unknown [decide, default `sa`]; and is dropped when the customer's country is known and uses neither. `9660 5XXXXXXXX` becomes `9665XXXXXXXX`. Reject anything shorter than 11 or longer than 15 digits, and any `966…` number that is not `9665` + 8 digits. |
| `phone_e164` | `+` followed by `ph`. Section 3.2.1 says which platform takes which form. One hash cannot serve all four, so the phone is sent to the authorized tagging server in its validated plain form and each platform's tag formats and hashes it. |
| `fn`, `ln` | From the separate first-name and last-name fields. Lowercase, punctuation removed. **Never split a full name.** Plain names win. Only an independently verified platform-specific fallback may carry an already hashed name. |
| `ge` | `m` or `f`. |
| `db` | `YYYYMMDD`, year 1900 or later and not in the future, from the signed-in customer's `birthday`. Only for eligible purposes and a valid calendar date. |
| `country` | Two lowercase letters. Use the verified country code. Never a guest's `country_code`. |
| `external_id` | Section 5. |
| `ct`, `st`, `zp` | Plain trimmed text from the Stape app's `user_data.city`, `.region`, `.postal_code` when the app supplies them, or a verified customer record. Leave absent otherwise. Each platform's format is applied in the server variables of section 6.3. |

Never read payment data, the Apple Pay token, or the shipping contact. Never output the full name.

#### 3.2.1 Phone, per platform

The phone is the field most often sent in the wrong shape. Store and transport **one** cleaned number (`ph`, digits with country code) and give each platform the form it hashes. A phone hashed in the wrong form is a valid-looking hash that matches nobody.

| Platform | Form before hashing | Saudi example | Give the browser tag | Give the server tag |
|---|---|---|---|---|
| Meta (Pixel `ph`, Conversions API `ph`) | Digits only, country code included, no `+`, no leading zero | `9665XXXXXXXX` | `{{EA - Core - customer_ph}}` | The `phone_number` Event Data value. The Stape Facebook tag removes every non-digit before hashing [template code]. |
| Snapchat (`ph`) | Digits only, country code included, no `+`, no leading zero | `9665XXXXXXXX` | `{{EA - Core - customer_ph}}` | The `phone_number` Event Data value on the tag's automatic path (it removes the `+`). A table row `ph` must be given the digits form. |
| TikTok (`phone`) | E.164 with the `+` | `+9665XXXXXXXX` | `{{EA - Core - customer_phone_e164}}` | The `phone_number` Event Data value, unchanged. |
| Google Ads user-provided data (`phone_number`) | E.164 with the `+` | `+9665XXXXXXXX` | `{{EA - Core - customer_phone_e164}}` | The same value; Google normalises and hashes it. |
| GA4 | Never sent | — | — | — |

- The local form `05XXXXXXXX` is never sent to any platform.
- Check each platform's request in Preview against this table before publishing (section 14).

### 3.3 Reference implementation [design]

Use the same helper bundled with every skill and prompt. The authoritative implementation is `core/rules.js`. Use the adapter in Master instructions and the source table in section 2. The helper never reads storage automatically. Test it with `node --test tests/*.test.js` in the repository.

Use the approved market for ambiguous local numbers. An unverified digest, a digest of an empty value and a full name are ineligible. Preserve any existing pre-hashed fallback only for the same verified buyer, exact order and proven destination normalization. Gate age-restricted and optional fields before constructing the context.

### 3.4 Timing

`twilight::init`, `salla.config` and `window.stapeGtm` can become available after GTM starts.

- PageView: fire the pixel tag and the Data Tag on one trigger that waits for identity with a bounded fallback — the first of `twilight::init` (when it arrives after the container loads) or DOM Ready, once per page. A PageView fired at Container Loaded usually has no customer.
- ViewContent and Purchase: wait for the selected current action plus verified identity readiness, with a bounded fallback. Recheck permission on dispatch. Never release a stale queued identity after an account change. A permitted purchase can proceed without optional identifiers. Preserve its original occurrence time and ID, with no second purchase when identity becomes ready.
- The pixel tag and the Data Tag always share that trigger, so they share the event ID.

### 3.5 Store settings that decide coverage [decide]

Measure source availability separately for email and phone. Optional registration fields and guest checkout affect coverage. Do not require extra personal data just to raise a score. No match score is guaranteed.

---

## 4. Customer continuity

### 4.1 Current event

Include matching data by default for authorized, verified customers. A signed-out advertising match continues only when **the same customer is independently confirmed** for the current event. On logout invalidate authenticated context and set GA4 user_id to actual null. Keep advertising permission and ownership checks separate.

### 4.2 Verified saved record

Use the Master instructions saved-record contract. Prefer a short-lived server-side record with an opaque reference. Never treat a device cookie as proof. Check current permission and expiry on every lookup. Do not persist raw contact fields or birthdays in shared browser storage. If a trusted lookup is unavailable, use verified current fields only. Set Data Tag rows to `store: none`. Review any existing legacy `stape` identity keys and stop consuming unbound values.

### 4.3 Server-side Event Enhancement

Both Stape Facebook CAPI (`_gtmeec`) and Stape TikTok Events API (`_gtmeec-tt`) have version-specific recovery. See Template compatibility in Master instructions. Explicitly disable automatic restoration unless eligibility, same-customer binding, destination scope and invalidation are proven for each request. Normal matched events still carry approved current fields. Recovered hashes remain personal data. An HttpOnly cookie requires server-side expiry.

### 4.4 Invalidation

Test logout with and without proof, a switch to a new account, anonymous checkout, permission withdrawal and stale browser tabs. Old identities must not reappear through templates, default cookies, profile state or a delayed event. Remove affected records on revocation, conflict, swap or expiry. Keep evidence to pass/fail and presence flags only.

## 5. `external_id`

Use the verified Salla customer ID only. Never send a guest session token or silently substitute another identifier. Check platform-specific hashing. Snap manual rows may pass through as supplied. Keep the authenticated GA4 user ID independent. Missing identity on an unverified guest is expected.


## 6. City, state, postal code and country

Use verified customer fields when available. Keep network geolocation separate from customer address data.

### 6.1 Option 1 — from the dataLayer or the order

Use this whenever the value exists. Check in Preview, per store, every one of these:

| Where to look | Field | Status |
|---|---|---|
| Stape app `user_data` on its events | `city`, `region`, `postal_code`, `country` | [seen] only `country`, on `purchase`. Re-check: the app changes. |
| Salla `purchase` push, `customer` object | city, address fields | [seen] none. |
| `salla.config.get('user')`, `twilight::init` `user` | `country_code`; `default_geo_location` (`lat`, `lng`) | [seen] no city or region. `country_code` is reliable only for a signed-in customer. |
| Purchase webhook | Verified customer fields on the same order | Exclude shipping recipient data. |

Add authorized, verified fields to the context before normalizing. Omit unavailable fields. Do not copy network location into customer profiles.

### 6.2 Request headers for diagnostics

Stape adds location headers to every request reaching the server container once the **GEO Headers** power-up is on: `X-GEO-City`, `X-GEO-Region`, `X-GEO-PostalCode`, `X-GEO-Country`. A hand-built container used `x-geo-city` with the Google load balancer headers `x-gclb-region` and `x-gclb-country`. Read the actual header names in server Preview (Request tab) before creating variables.

Inspect proxy behavior separately. These headers do not prove a customer address and must not supply missing identity fields.

### 6.3 Format per platform

| Platform | City | State / region | Postal code | Country | Hashing |
|---|---|---|---|---|---|
| Meta (`ct`, `st`, `zp`, `country`) | lowercase, no spaces or punctuation | US two-letter code, elsewhere lowercase with no spaces or punctuation for CAPI | lowercase, no spaces or hyphens | lowercase ISO alpha-2 | Check the installed tag's normalization. |
| Snapchat (`ct`, `st`, `zp`, `country`) | lowercase, no spaces or punctuation | verify Snap country-specific requirements | normalize per Snap | lowercase ISO code | Verify hashing against Snap parameters. |
| TikTok (`city`, `state`, `country`, `zip_code`) | plain | plain | hashed by the tag | plain | The Stape tag sends `city`, `state` and `country` **as given**. Send plain text, never a hash. |
| Google user-provided data (address) | plain | plain | plain | plain | Never hash address fields other than names. |

- Normalise in a variable before the tag: trim, lowercase, strip spaces and punctuation where the table says so. A header value such as `Riyadh` or `SA` hashed as it arrives matches nothing.
- IP location is the visitor's network location, not the customer's address. Customer or order data always wins.
- Never map a location row to a variable that can be empty in a template where an empty row erases the automatic value (Meta, section on overrides in the Meta reference).

---

## 7. Event ID — one value per action, shared by browser and server

For paired social actions, share the same event name and event ID per destination. GA4 and Google Ads follow the separate routes below.

### 7.1 Generator

`EA - Core - event_id` (Custom JavaScript, web):

```js
function() {
  var w = window;
  if (!w.__eaPageEventId) { w.__eaPageEventId = new Date().getTime().toString(36) + Math.random().toString(36).substr(2, 8); }
  return w.__eaPageEventId + '.' + {{EA - Core - gtm_unique_event_id}};
}
```

`EA - Core - gtm_unique_event_id` is a Data Layer Variable on `gtm.uniqueEventId`. Every tag that fires on the same GTM event reads the same value; a different dataLayer push gets a different value. [seen: Meta reports 98–100% of browser and server events paired with this generator]

**Purchase uses the verified order string** (`EA - Core - salla_order_id`). Read `ecommerce.transaction_id` from Stape or `0.order_id` from native. Reconcile the webhook key before enabling it.

### 7.2 Where the ID goes

| Platform | Browser tag field | Web → server | Server tag field |
|---|---|---|---|
| Meta | Meta Pixel template `eventId` | Data Tag `custom_data` row `event_id` | Facebook Conversion API `serverEventDataList` row `event_id` (or automap from Event Data `event_id`) |
| TikTok | TikTok Pixel template `event_id` (De-duplication) | same row | TikTok Events API `eventId` |
| Snapchat | Snap Pixel template `client_dedup_id` — the direct field, never `additional_init_data` | same row | Snap Conversions API `serverParameters` row `event_id` |
| GA4 | not applicable: one hit, forwarded by the server | — | — |
| Google Ads | `transaction_id` on purchase | GA4 hit | taken from the hit |

All three ad platforms receive the **same** ID for one action. One Data Tag row serves them all.

### 7.3 Rules

- Browser event name and server event name must be the platform's same event. Example: a TikTok pixel template that offers `CompletePayment` and no `Purchase` requires `CompletePayment` on the server tag too.
- An ID is created once per action and reused on retries. Never regenerate it in the server container.
- If a browser tag cannot carry an ID (a base-code page view such as `ttq.page()`), either replace it with a call that can, or do not send that event from the server.
- Check the pair in the platform's own tool, per event (section 14). Equal variables in GTM do not prove the platform received equal values.

---

## 8. Click IDs and browser IDs

| Platform | Click ID in the landing URL | Cookie holding it | Browser ID cookie | Who writes the cookies |
|---|---|---|---|---|
| Meta | `fbclid` | `_fbc` = `fb.1.<ms>.<fbclid>` | `_fbp` | The pixel, and the Stape Facebook tag on every server event: `_fbc` and `_fbp` for 90 days. The tag builds `_fbc` from an `fbclid` found in `page_location` when it differs from the stored one. No field switches this off. `generateFbp` creates `_fbp` when missing. |
| TikTok | `ttclid` | `ttclid` (30 days) | `_ttp` (about 13 months) | The pixel, and the Stape TikTok tag. `generateTtp` creates `_ttp` when missing. |
| Snapchat | `ScCid` | `_scclid` (1 year) | `_scid` (1 year) | The pixel, and the Snap server tag. |
| Google | `gclid`, `gbraid`, `wbraid` | `_gcl_aw`, `FPGCLAW` and related | `_ga`, `FPID` | The Google tag and the server Conversion Linker. |

- **The page URL sent to the server must keep the click ID.** If the build cleans URLs of personal data, the allow-list must keep `fbclid`, `ttclid`, `sccid` (match without regard to case), `gclid`, `gbraid`, `wbraid`, `dclid`, `msclkid` and the `utm_*` parameters.
- Check permitted cookies on the incoming request and resolve domain and path issues before enabling any fallback. Prefer a narrow allowlist. `add_common_cookie` can include unrelated platform values and cannot read HttpOnly cookies.
- **Never write a click ID or browser ID into a tag's user-data table from a variable that can be empty.** In the Stape Facebook tag an empty `fbc` or `fbp` row removes the value the tag built itself. Let the tags read them.
- **Never fabricate a click ID.** A visitor who did not come from an ad has none. Coverage below 100% is correct.
- **Snapchat:** `sc_click_id` is the click ID (`ScCid` / `_scclid`). `sc_cookie1` is `_scid`. They are different values; do not map one to the other.
- A server-set cookie lives its full lifetime in Safari only when the tagging server shares the store's IP range or the store uses Stape's Custom Loader with Cookie Keeper. Check `window.stapeGtm.cookie_keeper`.

### Why a 90-day click cookie is kept

The cookie lifetime is how long the store remembers the click. It is not the attribution window. Each platform credits a conversion only inside its own window whatever the cookie says. A longer cookie therefore does not make a platform claim older conversions; a shorter one only loses matches for customers who return after a week on browsers that cap script cookies. Two platforms claiming the same order is a reporting question, answered by comparing against orders and GA4, not by shortening cookies.

---

## 9. The transport

### 9.1 Web: Stape Data Tag (one per event)

Template: Stape **Data Tag** from the Community Template Gallery (`stape-io/data-tag`). Read the real tag type from the installed template. One tag per event, named `EA - Data Tag - <Event>`, on the same trigger as the event's pixel tags.

Parameters [seen on a working build]:

```json
{
  "event_type": "custom",
  "event_name_custom": "ViewContent",
  "gtm_server_domain": "{{EA - Core - server_url}}",
  "request_path": "/data",
  "request_type": "post",
  "protocol_version": "2",
  "add_data_layer": false,
  "add_common": true,
  "add_common_cookie": false,
  "add_consent_state": true,
  "useFetchInsteadOfXHR": true,
  "user_data": [
    {"name": "email_address", "value": "{{EA - Core - customer_em}}",          "transformation": "none", "store": "none"},
    {"name": "phone_number",  "value": "{{EA - Core - customer_phone_e164}}",  "transformation": "none", "store": "none"},
    {"name": "first_name",    "value": "{{EA - Core - customer_fn}}",          "transformation": "none", "store": "none"},
    {"name": "last_name",     "value": "{{EA - Core - customer_ln}}",          "transformation": "none", "store": "none"},
    {"name": "gender",        "value": "{{EA - Core - customer_ge}}",          "transformation": "none", "store": "none"},
    {"name": "db",            "value": "{{EA - Core - customer_db}}",          "transformation": "none", "store": "none"},
    {"name": "city",          "value": "{{EA - Core - customer_ct}}",          "transformation": "none", "store": "none"},
    {"name": "region",        "value": "{{EA - Core - customer_st}}",          "transformation": "none", "store": "none"},
    {"name": "postal_code",   "value": "{{EA - Core - customer_zp}}",          "transformation": "none", "store": "none"},
    {"name": "country",       "value": "{{EA - Core - customer_country}}",     "transformation": "none", "store": "none"},
    {"name": "user_id",       "value": "{{EA - Core - customer_external_id}}", "transformation": "none", "store": "none"}
  ],
  "custom_data": [
    {"name": "event_id",      "value": "{{EA - Core - event_id}}",       "transformation": "none", "store": "none"},
    {"name": "event_time",    "value": "{{EA - Core - event_time}}",     "transformation": "none", "store": "none"},
    {"name": "page_location", "value": "{{EA - Core - clean_page_url}}", "transformation": "none", "store": "none"},
    {"name": "page_referrer", "value": "{{EA - Core - clean_referrer}}", "transformation": "none", "store": "none"}
  ]
}
```

- `phone_number` carries the `+` form (E.164), always plain. TikTok and Google need it as it is. The Stape Facebook tag removes non-digits before hashing and the Snap tag's automatic path removes the `+`, so the same row serves all four (section 3.2.1). This works on anonymous visits too, because the stored phone is plain (section 4.2).
- **`add_data_layer` stays false.** Salla's dataLayer holds payment and address data. Send named rows only.
- The event name set here is what the server triggers match. Use one naming scheme for all platforms (`PageView`, `ViewContent`, `Search`, `AddToWishlist`, `AddToCart`, `InitiateCheckout`, `Purchase`) and map to each platform's own name in its server tag.
- Commerce rows per event: `content_type`, `content_ids`, `contents`, `content_name`, `content_category`, `num_items`, `currency`, `value`, `search_string`, and for Purchase `transaction_id` = the order ID. Platforms that want other shapes (TikTok `contents` with `content_id`, GA4-style `items`) get their own rows built by their own variables.
- `event_time` is the original occurrence in Unix seconds. Preserve it across delays and retries.

### 9.2 Server: Data Client

Template: Stape **Data Client** (`stape-io/data-client`). Client name exactly `Data Client`: every server trigger filters on it.

```json
{
  "path": [{"path": "/data"}],
  "generateClientId": true,
  "prolongCookies": false,
  "httpOnlyCookie": false,
  "acceptMultipleEvents": false,
  "exposeFPIDCookie": false,
  "responseStatusCode": "200",
  "returnResponseEarly": false
}
```

What it does [template code]: claims `/data`; writes `_dcid` (client ID, two years); **re-sets the `stape` cookie for two years** when `prolongCookies` is enabled separately; fills `ip_override` from the request's remote address, `user_agent`, `language`, the page fields, `timestamp` and `unique_event_id`; and builds a `user_data` object from the top-level email, phone, name, city, region and country keys when the request has none.

### 9.3 Server variables and triggers

- Event Data variables named `EA - ED - <key>` for every row the Data Tag sends: `event_id`, `event_time`, `page_location`, `page_referrer`, `email_address`, `phone_number`, `first_name`, `last_name`, `gender`, `db`, `city`, `region`, `postal_code`, `country`, `user_id`, `transaction_id`, `value`, `currency` and the commerce keys.
- Use one Data Client trigger per normalized action. Require verified destination permission before fan-out. For Purchase require a validated nonempty order string with the store-approved format, nonnegative finite value and confirmed three-letter currency. Restrict each route to the intended store and purpose.
- IP address and user agent: server tags read `ip_override` and `user_agent` from Event Data. Confirm in server Preview that `ip_override` is the visitor's address and not a proxy's. When the store sits behind a CDN, the real address may be in a forwarding header.

Define `EA - ED - phone_digits` as the validated international phone without the leading plus. Define `EA - Loc - city`, `region`, `postal_code` and `country` from verified fields only. Resolve formats separately per platform.

### 9.4 Transformations

An "Exclude parameters" transformation that removes customer keys from Event Data before a tag reads them is a privacy guard for tags that must not receive them (GA4). **Do not apply one to an ad-platform tag in a way that removes the fields that tag is supposed to send.** A transformation that strips `user_data`, `city`, `state`, `region`, `zip` or `postal_code` from the Meta tags leaves automapping and Event Enhancement with nothing to work on.

---

## 10. Purchase: browser route and webhook route

The browser purchase (thank-you page) carries cookies, click IDs and the visitor's IP. It is lost when the thank-you page never loads: closed tab, payment-gateway redirect, in-app browser. The Salla order webhook, forwarded by the Stape app, arrives for every order but comes from Salla's servers.

Build the browser route first. Add the webhook route only after the checks below.

| Check | Why |
|---|---|
| Inspect the real webhook request in server Preview | Its shape is not documented here. Do not map fields from memory. |
| Same order on every route | Compare the selected purchase transaction string to the webhook's internal ID and reference number. Preserve leading zeros. Resolve disagreements before enabling the webhook. |
| Same event name per platform | As section 7.3. |
| Phone | Salla sends the mobile number and its country code as separate fields in webhooks: `mobile` (for example `501806978`, no code and no leading zero) and `mobile_code` (for example `+966`). Join them into one number (`966501806978`) before any formatting or hashing. A hash of `mobile` alone matches nobody. |
| IP address and user agent | The request's own address is Salla's server, and the Data Client puts it in `ip_override` when the payload has no `ip` key. Salla's order payload carries the shopper's values under `source_details.ip` and `source_details.user-agent`: map those to the tags' IP and user-agent fields. When they are absent send none. Never send the server's. |
| Field formats | The order payload carries values in Salla's own form: the country as a name that can be Arabic (`السعودية`), the gender as a word (`female`), the birthday as a full date and time. The server tags hash what they are given, so map each first: country → two lowercase letters (`sa`), gender → `m` / `f`, birthday → `YYYYMMDD`. An unmapped value is dropped, not sent as it is. |
| Cookies and click IDs | The Stape app attaches the cookies it collected before checkout. Confirm `_fbp`, `_fbc`, `ttclid`, `_ttp`, `_scid`, `_scclid` in the request. |
| Retries | Authenticate the request or verify the trusted forwarder. Persist an atomic claim per store, destination, action and order before acknowledging durable work. Keep separate pending, accepted, uncertain and retryable states. Serialize concurrent sends. Retain claims across the retry and reconciliation period. Do not mark a failed send as delivered. |
| Order status | Send only orders the store counts as sales. Decide unpaid bank transfers, cash on delivery and cancellations with the owner. [decide] |
| Value | The same revenue basis as the browser route (net of tax and shipping, or paid total). [decide] |
| Event time | Use the original time of the qualifying sale, including later payment confirmation where applicable. |

Do not rely on destination deduplication for two server senders. Meta can favor the browser when both arrive within five minutes. A stable ID and local claim are still required. Verify real platform processing.

Browser-side reload protection stays: the purchase tags are blocked when the order ID is already in the browser's order memory.

---

## 11. What a server build changes in the client-side build

For paired social destinations only, apply the following after the Master source and permission checks. GA4 and Ads use their own routes.

1. **Every pixel tag carries an event ID** (section 7.2), not only Purchase.
2. **Every pixel tag carries matching data** from the identity accessors: email, phone, first name, last name, `external_id`, and gender, birth date, country, city, state and postal code where the template has fields for them. Meta Pixel: `advancedMatching: true` with an `advancedMatchingList` of `em`, `ph`, `fn`, `ln`, `ge`, `db`, `external_id`, `ct`, `st`, `zp`, and the template's country key.
3. **Identity comes from `EA - Core - customer`**, never from one dataLayer path.
4. **Pixel tag and Data Tag share one trigger** per event, including the identity-ready triggers of section 3.4.
5. **A Meta-enabled Conversions API integration stays off** (`optInMetaCAPI: false`); the server container is the only server source.
6. Consent settings on the pixel tag and its Data Tag are identical.

---

## 12. One source per platform

Inventory every route per destination. Follow the Master delivery table. One source per role. Treat missing order IDs or source ratios as clues only.

| Possible extra source | How to detect it | Action |
|---|---|---|
| Salla's native integration (Meta, Snapchat, TikTok, Google Analytics, Google Ads) | First dataLayer push: `store.facebook_pixel_id`, `store.snapchat_pixel_id`, `store.google_analytics_id` non-null. Pushes named `services::tiktok_pixel.init`, `services::adwords.init`, `services::google_analytics.init`. Network requests to the platform before GTM loads. | Stop and tell the owner. The native integration and GTM on the same ID double count. One of them goes. |
| A Salla app that installs a pixel or Conversions API | The store's installed apps; unknown scripts calling the pixel | Same. |
| Gateway / OpenBridge | Inspect partners and corroborate by request evidence for the same dataset and order. | Report confirmed overlap. No automatic deactivation. |
| GTM loaded twice | Two `gtm.js` entries in the dataLayer; `window.stapeGtm.insert_gtm_snippet` true and a pasted snippet in the store | Keep one. |
| Theme code calling `fbq`, `ttq`, `snaptr`, `gtag` | Page source and actual requests | Document the owner and propose a tested cutover. |
| The Stape app's ecommerce events and Salla's own events both wired to tags | Two tags of one platform on one action | Section 2.2: choose one. |

---

## 13. Consent, privacy and secrets

- Apply Master permission checks before all reads, cookie writes and dispatch. Propagate actual granted states to the server, check recipient scope separately and require authorized social routes. Do not coerce a nonempty denial string to true.
- Customer fields go only to the platforms the owner approved, and never to GA4 parameters, URLs, page titles, logs or screenshots.
- **Access tokens** (Meta, TikTok, Snapchat) are secrets. A Constant variable is readable by everyone with read access to the container and is returned by the GTM API. Keep read access to the server container narrow, never paste a token into a chat, a note, a commit or a report, and rotate a token that was exposed. This repository never contains one.
- Never store or send payment data, the Apple Pay token, shipping contact, or the full name.

---

## 14. Verification before anything is published

Nothing in this file is done until these pass. Use GTM Preview on the web workspace and server Preview together, with one approved test order. Preview sends real events.

**Identity**

1. Verify identity on the same confirmed action. Check permission and account binding separately at both hops.
2. A guest without a confirmed order has no matching identity. A guest order can use only its own fields.
3. After sign-out, verified same-customer advertising continues when authorized. With no proof, no previous identity leaves. GA4 user_id becomes null at logout in both cases.
4. Switch users, withdraw permission, expire a record and reload a tab. Verify no old values return, including from automatic template storage.
5. Verify normalization and hashing exactly once on synthetic values for each destination. Test local Saudi and UAE mobiles, plain and pre-hashed inputs, invalid birthdays and a missing country.

**Event ID**

7. Compare event ID and event name on each paired social route. Check Google routes independently.
8. Two add-to-carts in one page get two IDs. A thank-you page reload does not send a second Purchase.
9. Each platform's own tool reports the pair as deduplicated: Meta Events Manager (test events, and the dataset's deduplication rate), TikTok Events Manager, Snap Events Manager.

**Transport and data**

10. Server Preview, incoming request: the platform cookies of section 8 are present; `ip_override` is the visitor's address.
11. A landing URL with `fbclid` produces an `fbc` on the first server event. A landing with `ttclid` and with `ScCid` likewise.
12. Use verified customer location only. Missing location stays absent.
13. No customer field appears in a GA4 request.

**Single source**

14. Verify one copy per intended route. Check native apps, duplicate loaders and integrations outside GTM.

**Browsers**

15. Safari on iOS: after a landing with a click ID, the click cookie and the browser ID cookie still exist a week later (or have the lifetime the server set). This proves the server-set cookies, or Cookie Keeper, work under Safari's limits on script cookies.
16. In-app browsers, where most paid social traffic lands: open the store from a link inside Instagram, TikTok and Snapchat. The click ID is captured, the pixel event and the server event both arrive with one event ID, and a test order reaches the thank-you page and fires one Purchase.
17. With an ad blocker, record which requests actually survive. Browser-dependent server routes can be blocked too.

Then run the repo's pre-publication audit (`audit/README.md`) and stop. Publishing is the owner's.

---

## 15. After publishing: monitoring

A build that passed section 14 can break the day Salla, a theme, an app or a template changes. Agree with the owner who checks what, and how often. [decide]

| Check | Where | How often | Act when |
|---|---|---|---|
| Match quality per event, with email and phone coverage next to it | Meta dataset quality (Events Manager, or the Dataset Quality API); TikTok and Snap Events Manager | Weekly, and three days after any change | A score or a coverage figure drops against the last record |
| Deduplication rate per event | The same tools | Weekly | Server events without a matching browser event rise, or the rate leaves its usual range |
| Event volume per event: browser against server, and against the day before | The same tools; Stape logs | Daily for the first two weeks, then weekly | A count falls to zero, halves, or doubles |
| Purchases against orders | Each platform's purchase count and value against Salla's orders for the same days, matched by order ID | Weekly | The gap leaves the range agreed with the owner |
| Failed requests from server tags | Stape logs, or server-container logging | Weekly | A platform returns errors, or a token expired |
| Platform diagnostics | Events Manager diagnostics on each platform | Weekly | Any new warning: IP mismatch, missing parameter, duplicate source |

- Record each reading with its date and reported measurement window. Avoid assuming one fixed window across platforms.
- Re-run section 14 after any change to the theme, the Salla apps, the Stape app settings, a template version or the consent setup.
- An alert on "zero Purchase events in 24 hours" catches most silent failures. Set it where the store's tools allow it.
