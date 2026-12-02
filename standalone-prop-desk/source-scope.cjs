'use strict';
const N=require('./network.cjs'),V=require('./evidence.js');
const clean=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,'');
function optionMatches(option,text){const o=clean(option),t=clean(text);if(o==='dllon')return !/dlloff|withoutdll|nodll/.test(t)&&/dllon|dlladdon|withdll|withdailyloss/.test(t);if(o==='ondemandon')return /ondemand/.test(t)&&!/ondemandoff/.test(t);return t.includes(o);}
function association(f,observation,document){
 const text=document.text||'',evidence=observation.evidence||'',at=text.toLowerCase().indexOf(evidence.toLowerCase()),paragraph=at<0?evidence:text.slice(Math.max(0,text.lastIndexOf('\n',at)),text.indexOf('\n',at)<0?text.length:text.indexOf('\n',at));
 if(!f){if(/other plan|another plan/i.test(evidence)&&!/other plan/i.test(observation.options||''))return {ok:false,reason:'Citazione attribuita ad altro piano'};return {ok:true};}
 const expected=V.scope(f,observation.field),planToken=(f.planKey||f.plan.split(/50\s?k|50,?000|·/i)[0]).trim(),context=document.context||paragraph;
 if(/"market"\s*:\s*"(?:cfd|forex)"|\bCFD\b/i.test(evidence))return {ok:false,reason:'Altro mercato'};
 if(/other plan|another plan/i.test(evidence))return {ok:false,reason:'Altro piano'};
 const pattern=planToken.split(/[^a-z0-9]+/i).filter(Boolean).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('[\\s._-]*');if(!new RegExp('(?:^|[^a-z0-9])'+pattern+'(?=$|[^a-z0-9])','i').test(context))return {ok:false,reason:'Piano non associato alla sezione citata'};
 const planMatch=new RegExp('(?:^|[^a-z0-9])'+pattern+'(?=$|[^a-z0-9])','i').exec(context);const after=context.slice((planMatch?.index||0)+(planMatch?.[0]?.length||0));if(/^\s+(?:Plus|Prime|Elite|Rapid|Instant|Flex|Advanced|Daily|Pro)\b/i.test(after))return {ok:false,reason:'Variante diversa dal nome del piano richiesto'};
 if(!/50\s?k|50,?000/i.test(context))return {ok:false,reason:'Size 50K non associata alla sezione'};
 const sizes=[...context.matchAll(/\b(25|50|100|150|200|250|300)\s?[kK]\b/g)].map(x=>x[1]);if(new Set(sizes).size>1&&!document.columnMapped)return {ok:false,reason:'Tabella multi-size: colonna non associata'};
 if(expected.platform&&!clean(context).includes(clean(expected.platform)))return {ok:false,reason:'Piattaforma non associata'};
 if(!expected.addons.every(a=>optionMatches(a,context)))return {ok:false,reason:'Add-on non associato'};
 if(expected.customer==='returning'&&!/recurring purchase|subsequent|existing customer|returning/i.test(context)&&observation.field==='price')return {ok:false,reason:'Prezzo per acquisti successivi non documentato'};
 if(observation.field==='price'&&/(?:activation fee|reset fee)\s*[:=]?\s*\$/i.test(evidence)&&!/evaluation|challenge|\bprice\b/i.test(evidence))return {ok:false,reason:'Costo di attivazione/reset, non challenge'};
 if(expected.phase==='evaluation'&&/^funded_/i.test(observation.field)||expected.phase==='funded'&&/^eval_/i.test(observation.field))return {ok:false,reason:'Fase incoerente'};
 if(expected.phase!=='both'&&!new RegExp(expected.phase==='evaluation'?'evaluation|challenge|eval|coupon':'funded|payout|activation fee','i').test(context))return {ok:false,reason:'Fase non documentata nella sezione'};
 return {ok:true,scope:expected,context};
}
function fragments(html){
 const out=[],stack=[];const blocks=String(html||'').replace(/<(script|style|noscript|template)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi,(_,level,body)=>'\n@@H'+level+'@@'+N.plain(body)+'\n').replace(/<\/(?:p|section|article|div|table|tr)>/gi,'\n');
 for(const line of blocks.split(/\n/)){const heading=line.match(/^@@H([1-6])@@(.*)/);if(heading){stack.length=Number(heading[1]);stack[Number(heading[1])-1]=heading[2];continue;}const text=N.plain(line);if(!text)continue;const context=stack.filter(Boolean).join(' / ');for(let i=0;i<text.length;i+=850)out.push({text:context+'\n'+text.slice(i,Math.min(text.length,i+1100)),context,offset:i});}
 return out;
}
function relevant(fragments,fields){const keys=fields.join(' '),re=/50\s?k|50,?000|holding|scalp|drawdown|consisten|payout|on demand|activation|minimum|profit|price|coupon|billing|subscription|funded|platform|household/i;return fragments.filter(x=>re.test(x.text)).map((x,index)=>({...x,fragmentId:index,focus:keys}));}
module.exports={association,fragments,relevant};
