const liveModes={off:'Solo consultazione',rank:'Priorità ai punteggi più bassi',strict:'Solo piani con punteggio',contract:'Solo permanenza Sim contrattuale'};
function liveBanner(){
 const p=LiveRisk.prefs(s);
 return '<p class="lr-banner"><a href="live.html">Rischio Live ↗</a> · '+liveModes[p.mode]+(p.mode==='off'?'':' · max '+p.max+'/100 · '+(p.ids.length?p.ids.length+' gruppi scelti':'tutte le prop'))+'</p>';
}
const liveTitles={tradeify:['Contratto §5','Elite Live'],e8:['Signature','Live o Demo','Modello E8'],fff:['Accesso Pro','Rientro e chiusure','Fase Live'],daily:['Regole Daily','Regole generali'],alpha:['Percorso Live','Cooldown'],blueguardian:['Live e buyout','Limiti conti'],zero:['Live Zero','Limiti conti'],halcyon:['Passaggio','Prime','Lite'],mff:['Builder 50K','FAQ Live'],fxify:['Percorso Flex','Cambio nome'],rapidpro:['Rapid Pro','Rapid e Flex'],bulenox:['Momentum','Passaggio Live'],'found-tradeday':['Soglia Quick Pay','Altri conti','Rientro','Saldo Live'],'found-ftmo':['Trasferimento','Growth e Pro'],'found-topone':['Percorso Live','Elite Daily'],aqua:['Ritiro Standard','Percorso attuale']};
function liveSources(d){
 return d.sources.map((link,i)=>'<a target="_blank" rel="noopener noreferrer" href="'+E(link)+'">'+E(liveTitles[d.id]?.[i]||new URL(link).hostname.replace(/^(www|help|support)\./,'')+' · '+(i+1))+' ↗</a>').join('<br>');
}
function liveMark(d){
 if(d.retired)return 'Ritirato';
 if(d.score==null)return '<span>Fuori classifica</span><small>'+d.cells.filter(Boolean).length+' / 8 criteri</small>';
 return '<strong class="lr-score" style="--tone:'+(d.score<=20?'#05684e':d.score<=40?'#387226':d.score<=60?'#865b00':d.score<=80?'#a94300':'#aa302a')+'">'+d.score+' / 100</strong>';
}
function liveMatrix(items){
 if(!items.length)return '<p>Spunta una o più righe per confrontare le condizioni.</p>';
 return '<div class="lr-scroll"><table><thead><tr><th>Parametro</th>'+items.map(d=>'<th>'+E(d.company)+'<small>'+E(d.plans)+'</small>'+liveMark(d)+'</th>').join('')+'</tr></thead><tbody>'+LiveRisk.criteria.map(([name,max],i)=>'<tr><th>'+name+'<small>Max '+max+' punti</small></th>'+items.map(d=>{const cell=d.cells[i];return '<td>'+(cell?E(cell.detail)+'<small>+'+cell.pts+' punti</small>':'<em>Serve una clausola specifica</em>')+'</td>';}).join('')+'</tr>').join('')+'<tr><th>Fonti ufficiali</th>'+items.map(d=>'<td>'+liveSources(d)+'</td>').join('')+'</tr></tbody></table></div>';
}
function liveLine(d,selectable,p){
 const gaps=LiveRisk.criteria.filter((_,i)=>!d.cells[i]).map(c=>c[0]);
 const lines=d.simOnly?'':d.cells.map((c,i)=>c?'<p><b>'+LiveRisk.criteria[i][0]+' · +'+c.pts+'</b> '+E(c.detail)+'</p>':'').join('');
 return '<tr data-lr-row="'+d.id+'"><th>'+(selectable&&!d.retired?'<label><input type="checkbox" class="lr-pick" value="'+d.id+'" '+(p.ids.includes(d.id)?'checked':'')+'> '+E(d.company)+'</label>':E(d.company))+'<small>'+E(d.plans)+'</small></th><td>'+liveMark(d)+'</td><td>'+E(d.summary)+(d.cells[6]&&!d.simOnly?'<p><b>Rifiuto</b> · '+E(d.cells[6].detail)+'</p>':'')+(!d.retired&&!d.simOnly?'<details><summary>Regole e copertura · '+(8-gaps.length)+'/8</summary>'+lines+(gaps.length?'<p><b>Da chiarire con la prop</b> · '+gaps.join(', ')+'.</p>':'')+'</details>':'')+'</td><td>'+liveSources(d)+'</td></tr>';
}
function livePage(){
 const p=LiveRisk.prefs(s),rows=OO.build(s,M,DeskPreliminary).rows,used=new Set(),other=new Set();
 for(const x of rows){const d=LiveRisk.lookup(x);if(d)used.add(d.id);else other.add(x.company+' · '+x.plan);}
 const profiles=Object.values(LiveRisk.profiles),items=profiles.filter(x=>used.has(x.id)&&!x.retired).sort((a,b)=>(a.score??101)-(b.score??101)||a.company.localeCompare(b.company,'it'));
 const rest=profiles.filter(x=>!used.has(x.id)||x.retired),count=items.filter(d=>d.score!=null).length;
 const table=(arr,pick)=>'<div class="lr-scroll"><table><thead><tr><th>Prop / piano</th><th>Rischio Live</th><th>Condizioni di passaggio</th><th>Fonti ufficiali</th></tr></thead><tbody>'+arr.map(d=>liveLine(d,pick,p)).join('')+'</tbody></table></div>';
 return '<section class="wrap lr"><h1>Rischio Live</h1><p>Player <b>'+E(s.activePlayer)+'</b> · Regole esaminate il '+LiveRisk.checked.split('-').reverse().join('/')+', separatamente dalla ricerca giornaliera dei prezzi.</p><p class="lr-banner"><b>'+new Set(items.map(x=>x.company)).size+' prop · '+count+' gruppi di piani con punteggio su '+items.length+'</b> · '+(items.length-count)+' fuori classifica · '+items.filter(d=>d.contract).length+' con permanenza Sim contrattuale</p>'+
 '<p>Un valore più basso indica meno ostacoli a restare in Sim. È un indice di impatto, non una probabilità. Un percorso interamente simulato documentato nelle FAQ vale 0 e non equivale a una garanzia contrattuale.</p>'+
 '<details><summary>Come leggere il Live Risk Score</summary>'+LiveRisk.criteria.map(([name,max,rule])=>'<p><b>'+name+' · '+max+' punti</b> '+rule+'</p>').join('')+'<p>La somma richiede tutte le otto condizioni. I profili senza passaggio Live hanno tutti gli otto parametri non applicabili. La tutela contrattuale ha precedenza. Le quantità impostate manualmente hanno priorità tra i piani ammessi.</p></details>'+
 '<div class="lr-controls"><label>Uso nella pianificazione<select id="lr-mode">'+Object.entries(liveModes).map(([v,n])=>'<option value="'+v+'" '+(p.mode===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>Rischio massimo<input id="lr-max" type="number" min="0" max="100" step="1" value="'+p.max+'"></label><button id="lr-save" class="primary">Salva per '+E(s.activePlayer)+'</button></div>'+
 '<p id="lr-help"></p><p>Spunta i gruppi da confrontare. Con un filtro attivo, salvare limita gli acquisti ai gruppi spuntati. Senza spunte il filtro vale per tutti. <a href="index.html">Torna alla pianificazione ↗</a></p>'+
 '<div class="lr-controls"><input type="search" id="lr-query" placeholder="Cerca prop o piano" aria-label="Cerca prop o piano"><select id="lr-show" aria-label="Mostra piani"><option value="all">Tutti i gruppi</option><option value="ranked">Entro il punteggio massimo</option><option value="cash">Uscita con pagamento</option><option value="contract">Permanenza contrattuale</option><option value="gaps">Fuori classifica</option></select><button id="lr-clear">Togli tutte le spunte</button><a href="#lr-compare">Confronto ↓</a></div>'+
 '<p id="lr-count" aria-live="polite"></p><div id="lr-catalog">'+table(items,true)+'</div><h2 id="lr-compare">Confronto delle condizioni</h2><div id="lr-matrix"></div>'+
 (other.size?'<details><summary>Nuovi piani senza profilo Live · '+other.size+'</summary>'+[...other].map(n=>'<p>'+E(n)+'</p>').join('')+'</details>':'')+
 '<details><summary>Registro di riferimento e piani non selezionabili · '+rest.length+'</summary><p>Queste schede non aggiungono offerte al catalogo operativo.</p>'+table(rest,false)+'</details></section>';
}
function liveUpdate(){
 if(!$('#lr-mode'))return;
 const mode=$('#lr-mode').value,max=Number($('#lr-max').value),q=$('#lr-query').value.toLowerCase(),show=$('#lr-show').value,chosen=[];
 let shown=0,eligible=0;
 for(const row of document.querySelectorAll('#lr-catalog [data-lr-row]')){
 const d=LiveRisk.profiles[row.dataset.lrRow],checked=row.querySelector('input').checked;
 if(checked)chosen.push(d);
 const ranked=d.score!=null&&d.score<=max;
 row.hidden=!((d.company+' '+d.plans).toLowerCase().includes(q)&&(show==='all'||show==='ranked'&&ranked||show==='cash'&&d.cells[6]?.pts===10||show==='contract'&&d.contract||show==='gaps'&&d.score==null));
 if(!row.hidden)shown++;
 }
 const allowed=d=>mode==='off'||(mode!=='contract'||d.contract)&&(d.score==null?mode==='rank':d.score<=max);
 for(const row of document.querySelectorAll('#lr-catalog [data-lr-row]')){
 const d=LiveRisk.profiles[row.dataset.lrRow];
 if(allowed(d)&&(mode==='off'||!chosen.length||chosen.includes(d)))eligible++;
 }
 $('#lr-help').textContent=({off:'Solo confronto. Spunte e soglia non modificano la proposta.',rank:'Prima i piani entro soglia, poi quelli senza punteggio. Il rischio di questi ultimi potrebbe superare la soglia.',strict:'Esclude chi non ha un punteggio completo o supera il massimo.',contract:'Esclude ogni piano senza clausola esplicita di permanenza. La selezione può restare vuota.'})[mode];
 $('#lr-count').textContent=shown+' gruppi visibili · '+chosen.length+' spuntati · '+eligible+' ammessi dal solo filtro Live. Restano validi gli altri criteri.';
 $('#lr-matrix').innerHTML=liveMatrix(chosen);
}
document.addEventListener('input',e=>{if(e.target.closest('.lr'))liveUpdate();});
document.addEventListener('click',e=>{
 if(e.target.id==='lr-clear'){for(const c of document.querySelectorAll('.lr-pick'))c.checked=false;liveUpdate();}
 if(e.target.id!=='lr-save')return;
 const input=$('#lr-max');if(!input.value||!input.checkValidity())return notice('Inserisci un intero da 0 a 100.');
 s.livePrefs={...s.livePrefs,[s.activePlayer]:{mode:$('#lr-mode').value,max:Number(input.value),ids:[...document.querySelectorAll('.lr-pick:checked')].map(c=>c.value)}};
 if(s.sparkProposals)delete s.sparkProposals[s.activePlayer];
 save('Preferenze Live salvate. Ricalcola la proposta in Pianificazione acquisti.');render();
});
