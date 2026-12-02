(function(root){
 function set(state,key,excluded,reason){if(typeof key!=='string'||!/^[a-z0-9_-]{1,160}$/i.test(key))throw Error('Società non valida');const player=state.activePlayer||'Personale';state.purchaseStatus??={};state.purchaseStatus[player]??={};const old=state.purchaseStatus[player][key]||{enabled:true,reason:''};state.purchaseStatus[player][key]={...old,enabled:!excluded,reason:excluded?(reason||old.reason||'Esclusione manuale'):old.reason||''};return state;}
 const api={set};if(typeof module==='object')module.exports=api;else root.DeskExclusions=api;
})(typeof window==='object'?window:globalThis);
