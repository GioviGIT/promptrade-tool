const {test}=require('node:test'),a=require('node:assert/strict'),R=require('./reference-pricing.js'),F=require('./wide-facts.cjs'),fs=require('node:fs'),vm=require('node:vm');
const p={id:'iqcapital',firm:'IQ Capital',plan:'Flex Futures',accountSize:50000,fee:927,evidence:{fee:{excerpt:'Flex Futures 50K: list 927 USD; advertised 139 USD limited offer. Checkout applicability not verified.',sourceId:'iq',verifiedAt:'2026-11-28T16:13:21Z'}},sources:[{id:'iq',url:'https://www.iqcapital.io/'}]};
test('Reference card shows the advertised discount ahead of the historical list, without editing site data',()=>{
 const q=R.quote(p);a.equal(q.price,139);a.equal(q.listPrice,927);a.equal(q.status,'pending');
 const ctx=vm.createContext({DESK_PUBLIC_REFERENCE:{plans:[p]},DeskReferencePricing:R,s:{wideResearch:{}},location:{protocol:'file:'},E:x=>String(x??''),money:x=>x+' USD',dateOr:x=>x||'Non registrata',PlanFacts:{render:()=>''},publicLink:(url,label)=>label+' '+url});
 vm.runInContext(fs.readFileSync(__dirname+'/site-reference.js','utf8'),ctx);const html=vm.runInContext('referenceCard(DESK_PUBLIC_REFERENCE.plans[0])',ctx);
 a.match(html,/Prezzo scontato \/ offerta pubblicizzata<\/th><td>139 USD/);a.match(html,/Listino documentale[^<]*<\/th><td>927 USD/);a.equal(p.fee,927);
});
test('Official program summaries retain the discounted fee for the exact plan and size',()=>{
 const doc={url:'https://www.iqcapital.io/pricing',sourceType:'official',readAt:new Date().toISOString(),html:'<h3>Core – Futures</h3><ul><li>50K · $135 · Profit Target: $3,000</li></ul><h3>Flex – Futures</h3><ul><li>25K · $95 · Profit Target: $1,500</li><li>50K · $139 · Profit Target: $3,000 · Max Drawdown: $2,000</li><li>100K · $225 · Profit Target: $6,000</li></ul>'};
 const plans=F.plansFrom(doc,{id:'iqcapital',companyKey:'iqcapital',name:'IQ Capital',plan:'Flex Futures 50K'}),q=R.quote(p,{plans});a.equal(q.price,139);a.equal(q.source,doc.url);a.equal(plans.find(x=>x.plan==='Core Futures 50K').observations[0].value,135);a.ok(plans.every(x=>x.observations[0].value!==95&&x.observations[0].value!==225));
});

test('Price reference retains its direct evidence URL even when the source registry entry is missing',()=>{
 const plan=structuredClone(p);plan.sources=[];plan.evidence.fee.url='https://www.iqcapital.io/pricing';a.equal(R.quote(plan).source,plan.evidence.fee.url);
});
