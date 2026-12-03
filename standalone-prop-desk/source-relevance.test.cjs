const {test}=require('node:test'),a=require('node:assert/strict'),R=require('./source-relevance.js'),S=require('./secondary-research.cjs');
const apex={name:'Apex Trader Funding',companyKey:'apex'},lucid={name:'Lucid Trading',companyKey:'lucid'};
test('Namesakes cannot become Apex or Lucid sources; official subdomains and independent reviews remain usable',()=>{
 for(const r of [{url:'https://www.apex.it/',title:'Home - Apex'},{url:'https://www.ea.com/games/apex-legends',title:'Apex Legends'},{url:'https://www.oracle.com/apex/',title:'Oracle APEX'},{url:'https://art.example/apex',title:'Apex Art Gallery'}])a.equal(R.relevant(r,apex),false);
 for(const r of [{url:'https://lucidmotors.com/',title:'Lucid Motors'},{url:'https://lucid.co/lucidchart',title:'Lucidchart'}])a.equal(R.relevant(r,lucid),false);
 a.equal(R.relevant({url:'https://apextraderfunding.com/',title:'Home'},apex),true);
 a.equal(R.relevant({url:'https://support.lucidtrading.com/en/articles/123',title:'LucidPro payouts'},lucid),true);
 a.equal(R.relevant({url:'https://reviews.example/apex-trader-funding',title:'Apex Trader Funding 50K EOD evaluation price'},apex),true);
 a.equal(R.relevant({url:'https://reviews.example/lucid-pro',title:'LucidPro Futures rules'},lucid),true);
 a.equal(R.relevant({url:'https://propdesknews.com/firms/lucid-trading/promo-code/',title:'Lucid promo code'},lucid),true);
 a.equal(R.relevant({url:'https://apextraderfunding.com.fake.example/',title:'Home'},apex),false);
 a.equal(R.relevant({url:'https://dash.lucidtrading.com/login',title:'Dashboard'},lucid),false);
});
test('Irrelevant RSS hits do not suppress the fallback provider',async()=>{
 const calls=[],out=await S.search(apex,async url=>{calls.push(url);return url.includes('bing.com')?'<rss><channel>'+['apex.it','oracle.com','art.example'].map(h=>'<item><title>Apex</title><link>https://'+h+'/apex</link></item>').join('')+'</channel></rss>':'<a href="https://reviews.example/apex-trader-funding">Apex Trader Funding futures evaluation review</a>';},[],{maxQueries:1});
 a.equal(calls.length,2);a.equal(out.results.length,1);a.equal(out.results[0].url,'https://reviews.example/apex-trader-funding');
});
test('Cleaning historical data removes namesake sources and observations without altering verified source dates',()=>{
 const good={url:'https://apextraderfunding.com/',title:'Apex Trader Funding',readAt:'2026-11-30T12:00:00Z'},bad={url:'https://www.apex.it/',title:'Home - Apex'};
 const w={sources:[good,bad],plans:[{company:'Apex',companyKey:'apex',plan:'EOD 50K',observations:[{field:'price',value:100,source:good.url},{field:'price',value:9,source:bad.url}]}],signals:[{source:bad.url,note:'Read'}]};
 const clean=R.clean(w,[apex]);a.deepEqual(clean.sources,[good]);a.deepEqual(clean.plans[0].observations.map(x=>x.value),[100]);a.equal(clean.signals.length,0);a.equal(clean.sourceValidation.removedSources,1);a.equal(w.sources.length,2);
});
test('Named company sections in a comparative directory survive cleaning as preliminary evidence',()=>{
 const p={company:'Apex',companyKey:'found-apex',plan:'EOD 50K',observations:[{company:'Apex',plan:'EOD 50K',field:'activation',value:0,source:'https://tradedeskhq.io/prop-firms/no-activation-fee/',sourceName:'Futures prop firms with no activation fee',status:'pending'}]};
 const clean=R.clean({plans:[p]},[apex]);a.equal(clean.plans.length,1);a.equal(clean.plans[0].observations[0].status,'pending');
});

test('Manual verification links keep official company identity separate from third-party price evidence',()=>{
 const row={companyKey:'apex',company:'Apex Trader Funding',quote:{source:'https://reviews.example/apex-trader-funding'},f:{sources:[{url:'https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-evaluations/'}]},observations:[{source:'https://reviews.example/apex-trader-funding',sourceType:'secondary',sourceName:'Independent coupon page',consultedAt:'2026-12-03T10:00:00Z'},{source:'javascript:alert(1)',sourceType:'official'}]},links=R.links(row);
 a.equal(links.officialURL,'https://apextraderfunding.com/');a.equal(links.priceURL,row.quote.source);a.equal(links.documents.length,2);a.equal(links.documents.find(d=>d.url===row.quote.source).kind,'secondary');
 const none=R.links({companyKey:'unknown',company:'Unknown',quote:{source:'https://user:secret@example.com/'},observations:[{source:'https://art.example/',sourceType:'official'}]});a.equal(none.officialURL,null);a.equal(none.priceURL,null);a.equal(none.documents[0].kind,'unclassified');
});
test('Official home remains available without inventing a missing specific source or its date',()=>{
 const links=R.links({companyKey:'aqua',company:'Aqua Futures',observations:[]});a.equal(links.officialURL,'https://aquafunded.com/futures');a.equal(links.priceURL,null);a.equal(links.documents.length,0);
 const docs=R.links({companyKey:'aqua',observations:[{source:'https://intercom.help/aquafutures-help-center/en/articles/16941660-payout-policy',sourceType:'official'}]}).documents;a.equal(docs[0].kind,'official');a.equal(docs[0].date,undefined);
});
