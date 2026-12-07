const {test}=require('node:test'),a=require('node:assert/strict'),F=require('./wide-facts.cjs'),O=require('./opportunities.js'),M=require('./selection.js'),P=require('./preliminary.js'),seed=require('./seed-v02.json');
const at='2026-12-02T20:00:00.000Z',firm=id=>seed.firms.find(f=>f.id===id);
function read(id,url,html,sourceType='official'){return F.plansFrom({url,html,sourceType,readAt:at},firm(id));}
const price=p=>p.observations.find(o=>o.field==='price');
const bulBase='<h2>Option 2 (EOD Drawdown / No scaling)</h2><table><tr><th>Account Size</th><th>One-Time Fee</th></tr><tr><td>$50,000</td><td>$143</td></tr></table>';
const bulPromo='FASTWIN Momentum Qualification Option 1: 35–61% OFF · Option 2: 30% OFF. every FASTWIN tier runs through December 31, 2026';
test('Bulenox derives the exact Momentum EOD quote from two attributed sources, never Qualification rates',()=>{
 const bases=read('bulenox','https://bulenox.com/help-center/momentum',bulBase),coupons=read('bulenox','https://bulenox-deals.com/bulenox-coupons-december-2026.html',bulPromo,'secondary');
 a.equal(F.merge(coupons).some(p=>price(p)),false);const p=F.merge([...bases,...coupons]).find(p=>p.id==='bulenox-public-campaign-target');a.equal(price(p).value,100.1);a.equal(price(p).sourceType,'secondary');a.equal(price(p).baseSource,'https://bulenox.com/help-center/momentum');a.equal(price(p).conditions.expiresAt,'2027-01-01T05:59:59.000Z');a.equal(price(p).status,'pending');
 a.equal(read('bulenox','https://bulenox-deals.com/bulenox-coupons-december-2026.html',bulPromo.replace('Option 2: 30% OFF','Option 1: 89% OFF'),'secondary').some(p=>p.id==='bulenox-public-campaign-target'),false);
 const stale=structuredClone(bases);stale[0].observations[0].consultedAt='2026-11-01T12:00:00Z';a.equal(price(F.merge([...stale,...coupons])[0]).observedAt,'2026-11-01T12:00:00.000Z');
});
test('Tradeify Growth applies the Futures banner, not Perps LAUNCH or a list price',()=>{
 const html='<header>Get 30% Off with code &quot;DEC&quot; • ENDS 31 DECEMBER, 11:59PM EST</header><p>40% OFF Tradeify Perps LAUNCH</p><script>var GrowthData={name:"Growth",brokers:[{broker_name:"Tradovate",plans:[{name:"50K",price:145}]}]};</script>';
 const plans=read('tradeify','https://tradeify.co/',html),p=plans.find(p=>p.id==='tradeify-public-campaign-Tradovate');a.equal(price(p).value,101.5);a.equal(p.observations.find(o=>o.field==='coupon').value,'DEC');a.equal(plans.flatMap(p=>p.observations).some(o=>o.field==='price'&&o.value===145),false);
 a.equal(read('tradeify','https://tradeify.co/',html.replace('Get 30% Off','Get % Off')).some(p=>p.id.startsWith('tradeify-public-campaign')),false);
});
test('Builder default uses the public 2K DD tuple and ignores the new-customer headline and 1.5K variant',()=>{
 const rows=[{accountSize:50000,maxDrawdown:1500,couponActive:true,priceCents:12500,priceDiscountedCents:7500,couponCode:'CLUB'},{accountSize:50000,maxDrawdown:2000,couponActive:true,priceCents:15300,priceDiscountedCents:9180,couponCode:'CLUB'}];
 const h='<p>New customers: 50% off first eval</p><script>self.__next_f.push('+JSON.stringify([1,JSON.stringify(rows)])+')</script>',p=read('mff-builder','https://myfundedfutures.com/plans/builder',h).find(p=>p.id==='mff-public-campaign-target');a.equal(price(p).value,91.8);a.equal(price(p).conditions.customer,'unknown');
});
test('A common Growth quote reaches the saved proposal with DEC even if the old source also has a growth coupon',()=>{
 const s=structuredClone(seed);s.activePlayer='GIOVI';s.accounts=[{id:'one',player:'GIOVI',firmKey:'tradeify',phase:'funded'}];s.firms=s.firms.filter(f=>f.id==='tradeify');s.criteria.target=5;
 const html='<header>Get 30% Off with code "DEC" • ENDS 31 DECEMBER, 11:59PM EST</header><script>var GrowthData={name:"Growth",brokers:[{broker_name:"Tradovate",plans:[{name:"50K",price:145}]}]};</script>',url='https://tradeify.co/',old={id:'old',company:'Tradeify',companyKey:'tradeify',plan:'Growth 50K',size:50000,observations:[F.record({company:'Tradeify',plan:'Growth 50K'},{url,readAt:at,sourceType:'official'},'price',145,'Growth 50K price $145'),F.record({company:'Tradeify',plan:'Growth 50K'},{url,readAt:at,sourceType:'official'},'coupon','growth','Growth coupon growth')]};
 s.wideResearch={plans:F.merge([old,...read('tradeify',url,html)])};s.weeklyChoices={GIOVI:{'catalog-tradeify':{qty:5}}};const result=O.build(s,M,P,Date.parse(at)),row=result.rows.find(r=>r.id==='catalog-tradeify');a.equal(row.qty,5);a.equal(row.quote.price,101.5);a.equal(row.quote.coupon,'DEC');a.equal(result.total,507.5);
});
test('Alpha monthly DLL-on quote and rounded E8 Signature advertised fee retain their conditions',()=>{
 const p=read('alpha-zero','https://alpha-futures.com/product/zero','DEC40 40% off all accounts 50K Zero Eval $169 /month Remove Daily Loss Guard +$40').find(p=>p.id==='alpha-public-campaign-target');a.equal(price(p).value,101.4);a.equal(require('./field-quality.js').check(price(p)).ok,true);a.equal(price(p).conditions.billing,'monthly');a.match(price(p).checks[0],/Guard ON/);
 const q=read('e8-signature','https://e8futures.com/','25% OFF $50K $170 $128 25% OFF $100K $280 $210 $100K selected E8 Signature Save with code E8').find(p=>p.id==='e8-public-campaign-target');a.equal(price(q).value,128);a.equal(q.plan,firm('e8-signature').plan);
});
test('FundedNext recurring DLL fee does not use a first-order or reset amount',()=>{
 const table=(n)=>'<table><tr><th>Account Size</th><th>Discounted Price</th><th>Price with DLL Add-On</th></tr><tr><td>$50,000</td><td>$174.99</td><td>$'+n+'</td></tr></table>',h='First Purchase'+table('109.99')+'<h3>Rapid Pro Recurring Purchases (DLL Add-On)</h3>'+table('134.99')+'Reset'+table('132.99');const p=read('fundednext','https://helpfutures.fundednext.com/en/articles/18568699-fundednext-futures-rapid-pro',h).find(p=>p.id==='fundednext-public-campaign-target');a.equal(price(p).value,134.99);a.equal(price(p).conditions.customer,'returning');
});
test('Apex NAF quote excludes normal EOD, 150K and five-packs',()=>{
 const rows=[{id:1,title:'50k Rithmic EOD Trail',price:599,balance:50000},{id:2,title:'50k Rithmic No Activation Fee EOD Trail',price:1190,balance:50000,features:{}},{id:3,title:'150k Rithmic No Activation Fee EOD Trail',price:1990,balance:150000},{id:4,title:'50k Rithmic No Activation Fee EOD Trail - 5 Pack',price:5355,balance:50000}],base=read('apex','https://apextraderfunding.com/','<script>window.productPickerV3Config={products:'+JSON.stringify(rows)+'};</script>'),coupon=read('apex','https://apextraderfunding.com/coupon-code/','90% OFF ALL EVALS! INTRADAY • EOD • LEGACY • ANY SIZE! | Use code: SAVENOW');a.equal(price(F.merge([...base,...coupon]).find(p=>p.id==='apex-public-campaign-target')).value,119);
});
test('Expired coupon and dated secondary verification stay expired even after a fresh download',()=>{
 const s=structuredClone(seed);s.activePlayer='GIOVI';s.accounts=[];s.firms=s.firms.filter(f=>f.id==='bulenox');s.wideResearch={plans:F.merge([...read('bulenox','https://bulenox.com/help-center/momentum',bulBase),...read('bulenox','https://bulenox-deals.com/bulenox-coupons-december-2026.html',bulPromo,'secondary')])};let r=O.build(s,M,P,Date.parse(at));a.equal(r.rows.find(r=>r.f?.id==='bulenox').quote.price,100.1);a.equal(r.rows.find(r=>r.f?.id==='bulenox').quote.expired,false);r=O.build(s,M,P,Date.parse('2027-01-02T00:00:00Z'));a.equal(r.rows.find(r=>r.f?.id==='bulenox').quote,null);a.ok(r.rows.find(r=>r.f?.id==='bulenox').candidates.every(q=>q.expired));a.equal(r.selected,0);
 const secondary=read('futureselite','https://bestprops.com/programs/futureselite/prime/50k/','Checkout showed $179 list, $116.35 after a 35% discount. Claims checked against current official sources on November 14, 2026.','secondary').find(p=>p.id==='futureselite-public-campaign-target');a.equal(price(secondary).observedAt,'2026-11-14T12:00:00.000Z');
});
