(function(root){'use strict';
const known={fxify:['futureify.com','fxifyfutures.com'],aqua:['aquafunded.com'],bulenox:['bulenox.com'],fff:['fundedfuturesfamily.com','fundedfamilyone.com'],futureselite:['futureselite.com'],alpha:['alpha-futures.com'],e8:['e8futures.com','e8markets.com'],halcyon:['halcyontraderfunding.com','halcyontraderfunding.kb.help'],blueguardian:['blueguardian.com'],iqcapital:['iqcapital.io'],apex:['apextraderfunding.com'],lucid:['lucidtrading.com'],mff:['myfundedfutures.com'],tradeify:['tradeify.co']};
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
function host(url){try{return new URL(url).hostname.toLowerCase();}catch{return '';}}
const inside=(h,d)=>h===d||h.endsWith('.'+d);
function key(f){const n=norm(f.companyKey||f.id||f.name||f.company).replace(/^found/,'');return ({aquafunded:'aqua',aquafutures:'aqua',fxifyfutures:'fxify',futureify:'fxify',apextraderfunding:'apex',lucidtrading:'lucid',myfundedfutures:'mff',mffbuilder:'mff'})[n]||n.replace(/^found/,'');}
function domains(f){return known[key(f)]||[...(f.officialDomains||[]),...(f.sources||[]).filter(s=>s.sourceType!=='secondary').map(s=>host(s.url))].filter(Boolean);}
function tradableURL(url){try{const u=new URL(url);if(/\/checkout(?:\/|$)/i.test(u.pathname)&&u.hostname!=='thetrustedprop.com')return false;return u.protocol==='https:'&&!/\.(?:png|jpe?g|gif|webp|svg|zip|woff2?)(?:$|\?)/i.test(u.pathname)&&!/\/(?:auth|login|signin|sign-in|signup|cart|dashboard)(?:\/|$)|\/buy\/?$/i.test(u.pathname)&&!/^dash\.|^dashboard\.|^dxfeed\./i.test(u.hostname);}catch{return false;}}
const sector=s=>/futures|prop[\s_-]*(?:firm|trad)|funded[\s_-]*(?:trading|trader|account|futures)|evaluation|drawdown|payout|profit[\s_-]*target/i.test(String(s));
function relevant(result,f,official=[]){const url=result.url||result.source;if(!tradableURL(url))return false;const h=host(url);if([...domains(f),...official.map(host)].some(d=>inside(h,d)))return true;
 if(key(f)==='aqua'&&h==='intercom.help'&&new URL(url).pathname.startsWith('/aquafutures-help-center/'))return true;
 const text=[url,result.title,result.sourceName,result.description].join(' '),n=norm(text),k=key(f);
 const names={fxify:['fxify','futureify'],aqua:['aquafunded','aquafutures'],fff:['fundedfuturesfamily','fundedfamilyone','fff','ffone'],halcyon:['halcyon'],bulenox:['bulenox'],futureselite:['futureselite'],iqcapital:['iqcapital'],apex:['apextraderfunding'],lucid:['lucidtrading','lucidpro','lucidflex','luciddaily'],mff:['myfundedfutures','mffu'],tradeify:['tradeify']}[k];
 const words=String(f.name||f.company||f.companyKey||'').toLowerCase().split(/\W+/).filter(x=>x.length>2&&!['futures','trading','funding','trader','markets'].includes(x));
 const context=[result.title,result.sourceName,result.description,new URL(url).pathname].join(' ');
 return (names?names.some(x=>n.includes(x)):words.length>0&&words.every(x=>n.includes(norm(x))))&&(sector(context)||!!names&&/promo[ -]?code|discount[ -]?code|coupon/i.test(context));
}
function candidate(result){return tradableURL(result.url||result.source)&&(Object.values(known).flat().some(d=>inside(host(result.url||result.source),d))||sector([result.url,result.title,result.sourceName,result.description].join(' ')));}
function namedSection(o,p){return ['tradedeskhq.io','pickmyfuturesprop.com'].some(d=>inside(host(o.source),d))&&tradableURL(o.source)&&norm(o.company)===norm(p.company)&&norm(o.plan)===norm(p.plan)&&sector(o.sourceName);}
function clean(wide={},firms=[]){const matches=r=>{const f=firms.find(f=>key(f)===key(r));return f||{name:r.company||r.name||'',companyKey:r.companyKey};};
 const sources=(wide.sources||[]).filter(r=>firms.some(f=>relevant(r,f))||candidate(r));
 const byURL=new Map(sources.map(r=>[r.url,r]));
 const plans=(wide.plans||[]).map(p=>({...p,observations:(p.observations||[]).filter(o=>relevant({...o,...byURL.get(o.source),url:o.source},matches(p))||namedSection(o,p))})).filter(p=>p.observations.length);
 const signals=(wide.signals||[]).filter(r=>r.company?relevant(r,matches(r)):byURL.has(r.url||r.source)||candidate(r));
 return {...wide,plans,sources,signals,sourceValidation:{removedSources:(wide.sources||[]).length-sources.length,policy:'Identità della società e settore prop trading; domini ufficiali distinti dagli omonimi'}};
}
// Home pages identify the company; they never substitute for evidence of a price or rule.
const home={apex:'https://apextraderfunding.com/',lucid:'https://lucidtrading.com/',tradeify:'https://tradeify.co/',fundednext:'https://fundednext.com/futures',fff:'https://fundedfamilyone.com/',bulenox:'https://bulenox.com/',alpha:'https://alpha-futures.com/',alphafutures:'https://alpha-futures.com/',mff:'https://myfundedfutures.com/',aqua:'https://aquafunded.com/futures',futureselite:'https://futureselite.com/',blueguardian:'https://blueguardian.com/home?market=futures',e8:'https://e8futures.com/',halcyon:'https://halcyontraderfunding.com/',iqcapital:'https://www.iqcapital.io/pricing',fxify:'https://futureify.com/',tradeday:'https://tradeday.com/',the5ers:'https://the5ers.com/futures/',ftmo:'https://ftmo.com/en/futures/',uprofit:'https://uprofit.com/',topone:'https://toponefutures.com/',phidias:'https://phidiaspropfirm.com/accounts',topstep:'https://www.topstep.com/'};
function safeLink(url){try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password&&tradableURL(url);}catch{return false;}}
function links(row){
 const k=key(row),official=url=>safeLink(url)&&((known[k]||[]).some(d=>inside(host(url),d))||home[k]&&host(url)===host(home[k])||k==='aqua'&&host(url)==='intercom.help'&&new URL(url).pathname.startsWith('/aquafutures-help-center/'));
 const entries=[...(row.f?.sources||row.sources||[]).map(x=>({url:x.url,label:x.label||x.scope||'Pagina configurata',kind:official(x.url)?'official':'configured'})),...Object.values(row.f?.verifications||{}).map(v=>({url:v.source,label:'Fonte del dato configurato',kind:official(v.source)?'official':'configured',date:v.verifiedAt})),...(row.observations||[]).map(o=>({url:o.source,label:o.sourceName||'Pagina consultata',kind:official(o.source)?'official':o.sourceType==='secondary'?'secondary':'unclassified',date:o.consultedAt||o.observedAt}))];
 const documents=new Map();for(const e of entries.filter(e=>safeLink(e.url))){const old=documents.get(e.url);if(!old||Date.parse(e.date)>Date.parse(old.date||0))documents.set(e.url,e);}
 return {officialURL:home[k]||[...documents.values()].find(e=>e.kind==='official')?.url||null,priceURL:safeLink(row.quote?.source)?row.quote.source:null,documents:[...documents.values()]};
}
const api={key,domains,tradableURL,sector,relevant,candidate,clean,links};if(typeof module==='object')module.exports=api;else root.DeskSourceRelevance=api;
})(typeof window==='object'?window:globalThis);
