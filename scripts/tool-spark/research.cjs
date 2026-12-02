'use strict';
// Run in a clean exported repository: only public seed and findings are included.
const fs=require('node:fs/promises'),path=require('node:path');
async function main(){const root=path.resolve(__dirname,'../..'),desk=path.join(root,'standalone-prop-desk'),seed=require(path.join(desk,'seed-v02.json'));if(seed.accounts?.length)throw Error('Il ricercatore pubblico non accetta conti privati');await require(path.join(desk,'network.cjs')).update();await require(path.join(desk,'research.cjs')).update();await require(path.join(desk,'discovery.cjs')).update();const W=require(path.join(desk,'wide-research.cjs'));await W.start(seed.firms,{aiCalls:0,maxSources:15,maxQueries:6});while(W.status().running)await new Promise(r=>setTimeout(r,500));if(W.status().error)throw Error(W.status().error);console.log('Ricerca pubblica completata; nessun accounting elaborato.');}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
