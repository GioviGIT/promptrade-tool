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
