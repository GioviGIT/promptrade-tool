'use strict';
const N=require('./network.cjs');
function extract(html,source,checkedAt=new Date().toISOString()){
 const text=N.plain(html),constraints=[],add=(kind,m,extra={})=>{if(m)constraints.push({kind,evidence:m[0],...extra});};
 add('prohibited',text.match(/scalping (?:is |strategies are )(?:strictly )?(?:prohibited|not allowed|forbidden)/i));
 add('none',text.match(/(?:no|without (?:a |any )?)\s*minimum holding (?:time|period|duration)/i),{minSeconds:0});
 for(const m of text.matchAll(/(?:minimum holding (?:time|period|duration)(?:\s+(?:is|of|required|:))?\s*(?:of\s*)?|(?:all\s+)?trades must (?:be held|remain open) for (?:at least|a minimum of)\s*)(\d+)\s*(seconds?|secs?|minutes?|mins?)/gi))add('minimum',m,{minSeconds:+m[1]*(/^min/i.test(m[2])?60:1)});
 for(const m of text.matchAll(/Less than\s+(\d+(?:\.\d+)?)%\s+of your total profits.{0,100}?under\s+(\d+)\s*seconds/gi))add('profit_share',m,{maxShortProfitPct:+m[1],thresholdSeconds:+m[2],strictLess:true});
 for(const m of text.matchAll(/(?:minimum of|at least)\s+(\d+(?:\.\d+)?)%\s+of (?:all |your |total )*profits.{0,150}?(?:no less than|at least|minimum of)\s+(\d+)\s*seconds/gi))add('profit_share',m,{maxShortProfitPct:100-(+m[1]),thresholdSeconds:+m[2],strictLess:false});
 if(!constraints.length)return null;const chosen=constraints.find(r=>r.kind==='prohibited')||constraints.filter(r=>r.kind==='minimum').sort((a,b)=>b.minSeconds-a.minSeconds)[0]||constraints.find(r=>r.kind==='profit_share')||constraints[0];
 return {...chosen,constraints,conflict:constraints.some(r=>r.kind==='none')&&constraints.some(r=>r.kind==='minimum'),source,checkedAt,evidence:constraints.map(r=>r.evidence).join(' | '),note:constraints.map(r=>r.evidence).join(' · '),origin:'catalog-agent'};
}
function combine(rules){if(!rules.length)return null;const constraints=rules.flatMap(r=>(r.constraints||[r]).map(c=>({...c,source:r.source,checkedAt:r.checkedAt}))),chosen=constraints.find(r=>r.kind==='prohibited')||constraints.filter(r=>r.kind==='minimum').sort((a,b)=>b.minSeconds-a.minSeconds)[0]||constraints.find(r=>r.kind==='profit_share')||constraints[0];return {...chosen,constraints,conflict:constraints.some(r=>r.kind==='none')&&constraints.some(r=>r.kind==='minimum'),origin:'catalog-agent',note:constraints.map(r=>r.evidence).join(' · '),evidence:constraints.map(r=>r.evidence).join(' | ')};}
module.exports={extract,combine};
