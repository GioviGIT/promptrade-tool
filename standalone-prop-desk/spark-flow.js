(function(root){
 function signature(s){const x=JSON.stringify({player:s.activePlayer,live:s.livePrefs?.[s.activePlayer],liveVersion:typeof LiveRisk==='undefined'?null:LiveRisk.checked,criteria:s.criteria,accounts:s.accounts,status:s.purchaseStatus,choices:s.weeklyChoices,firms:s.firms,wide:s.wideResearch?.checkedAt});let h=2166136261;for(let i=0;i<x.length;i++)h=Math.imul(h^x.charCodeAt(i),16777619);return (h>>>0).toString(16);}
 function prepare(s,M,OO,Pre){if(!M.playerAccounts(s).length)throw Error('Importa prima l’accounting del Player selezionato');const r=OO.build(s,M,Pre),rows=r.rows.filter(x=>x.qty>0),keys=rows.map(x=>x.companyKey);if(new Set(keys).size!==keys.length)throw Error('Proposta non valida: società duplicate');if(rows.reduce((n,x)=>n+x.qty,0)>s.criteria.target)throw Error('Proposta oltre obiettivo');return r;}
 function stage(s,M){if(!M.playerAccounts(s).length)return 1;return s.sparkProposals?.[s.activePlayer]?.signature===signature(s)?3:2;}
 const api={signature,prepare,stage};if(typeof module==='object')module.exports=api;else root.SparkFlow=api;
})(typeof window==='object'?window:globalThis);
