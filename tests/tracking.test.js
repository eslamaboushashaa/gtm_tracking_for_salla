// No credentials, accounts or live endpoints. Run with node --test tests/*.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const read = path => readFileSync(join(__dirname, '..', path), 'utf8');
const ctx = vm.createContext({});
vm.runInContext(read('core/rules.js'), ctx);
const {matchCustomer, gaUserId, sourceEvent, orderKey, stapePurchase} = ctx;
const policy = {verified:true, conflict:false, withdrawn:false, eventAllowed:true,
  matchAllowed:true, store:'demo', destination:'meta', home:'sa', storageAllowed:true};
const saved = {valid:true, store:'demo', destination:'meta', customerId:'111',
  expiresAt:Date.now()+600000, phone:'0500000000', email:'a@example.invalid'};
const out = {...policy, kind:'signed-out', samePerson:true, confirmedId:'111', saved};
const login = {...policy, kind:'signed-in', signedInId:'222',
  profile:{verified:true, customerId:'222', email:' B@example.invalid '}};
const guest = {...policy, kind:'guest', purchase:true, orderId:'0042', saved,
  order:{verified:true,orderId:'0042',email:'guest@example.invalid'}};
const plain = x => JSON.parse(JSON.stringify(x));
function empty(c) { assert.deepEqual(plain(matchCustomer(c)), {}); }

test('matching with an independently verified account', () => {
  assert.deepEqual(plain(matchCustomer(login)), {external_id:'222', em:'b@example.invalid'});
});
test('post-logout advertising continuity is independent of GA4', () => {
  assert.equal(matchCustomer(out).ph,'966500000000');
  assert.equal(gaUserId('logout','111'),null);
  assert.equal(gaUserId('guest','111'),undefined);
  assert.equal(gaUserId('signed-in','222'),'222');
});
test('cookie alone, ambiguous accounts, unverified or withdrawn state cannot authorize matching', () => {
  for (const flag of ['samePerson','eventAllowed','matchAllowed','verified']) {
    for (const value of [undefined, false, 'denied', 'false', 'true', 1]) empty({...out,[flag]:value});
  }
  for (const flag of ['withdrawn','conflict']) {
    for (const value of [undefined, true, 'false']) empty({...out,[flag]:value});
  }
  empty({...out, confirmedId:undefined});
  empty({...out, signedInId:'222'});
});
test('reject stale, wrong-store, wrong-recipient and wrong-owner storage', () => {
  for (const patch of [{valid:false},{expiresAt:0},{customerId:'222'},{customerId:''},
    {store:'other'},{destination:'snap'}]) {
    assert.equal(matchCustomer({...out, saved:{...saved,...patch}}).ph,undefined);
  }
  assert.equal(matchCustomer({...out,storageAllowed:false}).em,undefined);
});
test('A to B does not fill missing fields across people', () => {
  assert.deepEqual(plain(matchCustomer({...login,saved})),{external_id:'222',em:'b@example.invalid'});
  assert.equal(matchCustomer({...login,profile:{...login.profile,customerId:'111'}}).em,undefined);
  empty({...login, confirmedId:'111'});
});
test('guests use only current order fields', () => {
  assert.deepEqual(plain(matchCustomer(guest)),{em:'guest@example.invalid'});
  empty({...guest,orderId:'wrong'});
  empty({...guest,orderId:undefined});
  empty({...guest,order:{...guest.order,customerId:'111'}});
  empty({...guest,signedInId:'g'.repeat(40)});
  empty({...login,purchase:true});
  empty({...login,purchase:true,orderId:'0042',order:guest.order});
});
test('eligible fields, date validation, Arabic digits, explicit account and phone formats', () => {
  const c = {...login,profile:{...login.profile,firstName:'Test',birthday:'2000-02-29',
    phone:'٠٥٠٠٠٠٠٠٠٠',lastName:'Example',country:'sa'}};
  const a = matchCustomer(c);
  assert.equal(a.fn,'test');
  assert.equal(a.ln,'example');
  assert.equal(a.db,undefined);
  assert.equal(a.phone_e164,'+966500000000');
  assert.equal(matchCustomer({...c,extraAllowed:true}).db,'20000229');
  c.profile.birthday='1999-02-31';
  c.profile.country='ae';
  c.profile.lastName='a'.repeat(64);
  const b=matchCustomer({...c,extraAllowed:true});
  assert.equal(b.db,undefined);
  assert.equal(b.ln,undefined);
  assert.equal(b.ph,'971500000000');
});
const map={action:'purchase',stape:'purchase',native:'Order Completed'};
const cfg={source:'stape',decorated:true,store:'demo',adsBasis:'paid'};
const msg={source:'stape',name:'purchase_stape',verified:true,ecommerce:{
  transaction_id:'TEST-0042',currency:'SAR',value:'203.00',
  items:[{item_id:'0012',price:'98',quantity:2}]}};
const receipt={id:'TEST-0042',eligible:true,reconciled:true,net:196,paidTotal:203,
  currency:'SAR',minorDigits:2,sourceBasis:'paid'};
test('every observed Stape matrix action supports either decoration mode without native duplication', () => {
  const rows = read('MASTER.md').split('\n').filter(x=>x.startsWith('| ')).map(x=>x.split('|').map(y=>y.trim()));
  const actions=rows.filter(x=>/^(view_collection|view_item|view_cart|add_to_cart|remove_from_cart|begin_checkout|purchase)$/.test(x[2]));
  assert.equal(actions.length,7);
  for (const [,action,stape,native] of actions) {
    for(const decorated of [true,false]) {
      const m={action,stape,native};
      const input={...msg,name:stape+(decorated?'_stape':'')};
      assert.equal(sourceEvent({...cfg,decorated},input,m),action);
      assert.equal(sourceEvent({...cfg,decorated:!decorated},input,m),undefined);
      assert.equal(sourceEvent({...cfg,decorated},{...input,source:'native'},m),undefined);
    }
  }
});
test('native trigger filter preserves punctuation and success gate', () => {
  const n={source:'native',name:'checkout::started',verified:true};
  const mapping={native:'checkout::started',action:'checkout'};
  assert.equal(sourceEvent({source:'native'},n,mapping),'checkout');
  assert.equal(sourceEvent({source:'native'},{...n,name:'checkout started'},mapping),undefined);
  assert.equal(sourceEvent(cfg,{...msg,verified:false},map),undefined);
  assert.equal(sourceEvent({...cfg,decorated:undefined},msg,map),undefined);
});
test('Stape receipt to all five destinations preserves ID, quantities and split revenue', () => {
  const d=stapePurchase(cfg,msg,receipt);
  assert.equal(d.value,196);
  assert.equal(d.ads_value,203);
  assert.equal(d.event_id,receipt.id);
  assert.equal(d.transaction_id,receipt.id);
  assert.equal(d.items[0].item_id,'0012');
  assert.equal(d.contents[0].id,'0012');
  assert.equal(d.tt_contents[0].content_id,'0012');
  assert.equal(d.num_items,2);
  const ads=read('google-ads/server-side/skill/google-ads-sgtm-salla/reference.md');
  const row=ads.split('\n').find(l=>l.startsWith('| `EA - Trigger - GA4 - purchase`'));
  const patterns=[...row.matchAll(/`(\^[^`]+\$)`/g)].map(m=>new RegExp(m[1]));
  assert.equal(patterns.length,3);
  for (const [i,v] of [d.transaction_id,d.ads_value,d.currency].entries()) assert.ok(patterns[i].test(v));
});
test('order claims separate store, destination and action but stay stable across attempts', () => {
  const key=orderKey('demo','meta','purchase','0042');
  assert.equal(key,'demo:meta:purchase:0042');
  const claims=new Set([key,orderKey('demo','meta','purchase','0042'),
    orderKey('demo','snap','purchase','0042'),orderKey('other','meta','purchase','0042'),
    orderKey('demo','meta','refund','0042')]);
  assert.equal(claims.size,4);
  for (const v of [null,0,'','undefined','null','test:bad','a'.repeat(65)]) {
    assert.equal(orderKey('demo','meta','purchase',v),undefined);
  }
});
test('unknown totals, failed payments, mismatched receipts and competing producers blocked', () => {
  for (const bad of [{net:195},{eligible:false},{reconciled:false},{currency:'USD'},{id:'0042'},{paidTotal:''}])
    assert.equal(stapePurchase(cfg,msg,{...receipt,...bad}),undefined);
  for (const bad of [null,undefined,false,'',-1,'1,2',Infinity])
    assert.equal(stapePurchase(cfg,{...msg,ecommerce:{...msg.ecommerce,value:bad}},receipt),undefined);
  assert.equal(stapePurchase(cfg,{...msg,source:'native'},receipt),undefined);
});
test('a real zero stays zero even with items', () => {
  const free={...msg,ecommerce:{...msg.ecommerce,value:0,items:[{item_id:'01',quantity:1,price:0}]}};
  const d=stapePurchase(cfg,free,{...receipt,net:0,paidTotal:0});
  assert.equal(d.value,0);
  assert.equal(d.ads_value,0);
});
test('no tag is specified for a step inside the checkout page, and coupons go to GA4', () => {
  const rows = read('MASTER.md').split('\n').filter(x=>x.startsWith('| '));
  assert.equal(rows.filter(x=>/shipping_info|payment_info|AddPaymentInfo|ADD_BILLING/.test(x)).length,0);
  assert.equal(rows.filter(x=>/^\| Receipt product click \|.*Product Clicked\*.*click_on_upselling_product/.test(x)).length,1);
  assert.equal(rows.filter(x=>/^\| Coupon \|.*Coupon Applied\*.*apply_coupon/.test(x)).length,1);
});
test('the Data Client is asked before the GA4 client', () => {
  assert.match(read('server-side-core/foundation.md'),/"priority": 10,/);
  assert.match(read('ga4/server-side/skill/ga4-sgtm-salla/reference.md'),/Priority 0/);
});
test('all ten prompts carry one current contract with no legacy defaults', () => {
  for (const [platform,name] of Object.entries({meta:['meta-pixel','meta-capi'],
    tiktok:['tiktok-pixel','tiktok-events-api'],snapchat:['snap-pixel','snap-capi'],
    ga4:['ga4','ga4'],'google-ads':['google-ads','google-ads']})) {
    for (const [i,side] of ['client','server'].entries()) {
      const text=read(platform+'/'+side+'-side/'+name[i]+'-'+(i?'s':'')+'gtm-salla-prompt.md');
      assert.equal(text.split('# Master instructions for Salla tracking').length,2);
      assert.match(text,/Advertising matching is ON by default/);
      assert.match(text,/purchase_stape/);
      assert.doesNotMatch(text,/Omit matching fields by default|Persistence \| None\. Returning|EA - Trigger - \w+::/i);
    }
  }
});
