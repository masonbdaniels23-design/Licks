// Print paired encounter measures from detailed rounds.mjs output (JSON array)
// or direction-probe.mjs output (one JSON per configuration).
import fs from 'node:fs';
const [control,...cases]=process.argv.slice(2);
if(!control) throw Error('Pass the baseline and candidate files with DETAIL=1');
const read=f=>{
  const raw=fs.readFileSync(f,'utf8').trim();
  return raw.startsWith('[') ? JSON.parse(raw) : raw.split('\n').map(x=>JSON.parse(x));
};
const baseline=read(control);
const median=values=>{
  const a=values.filter(x=>x!==null).sort((a,b)=>a-b);
  return a.length ? +((a[(a.length-1)>>1]+a[a.length>>1])/2).toFixed(2) : null;
};
const summary=[];
for(const file of [control,...cases]){
  for(const c of read(file)){
    const ref=baseline.find(b=>b.mode===c.mode && b.level===c.level && b.tier===c.tier &&
      b.vans.join()===c.vans.join());
    if(!ref?.rows || !c.rows || c.rows.length!==ref.rows.length || c.rows.length!==c.rounds)
      throw Error('Need corresponding complete DETAIL=1 rows');
    let matched=0, schedule=0;
    const keys=new Set();
    for(const r of c.rows){
      const k=r.seed+'/'+r.round;
      const b=ref.rows.find(x=>x.seed===r.seed && x.round===r.round);
      if(!r.stock?.length || !b?.stock?.length || b.vans.join()!==r.vans.join() ||
         JSON.stringify(b.loads)!==JSON.stringify(r.loads) || keys.has(k)) throw Error('Check paired round '+k);
      keys.add(k);
      if(JSON.stringify(b.stock)===JSON.stringify(r.stock)) matched++;
      if(b.safeDue===r.safeDue) schedule++;
    }
    if(c.controlledStock && matched!==c.rounds) throw Error('Stock drift in controlled replay');
    const count=f=>c.rows.filter(f).length;
    const early=r=>r.hit!==null && r.hit<=30;
    summary.push({file,mode:c.mode,n:c.rounds,matched,sameSafeDue:schedule,
      noticed30:c.noticedBy30,hit30:count(early),close30:count(r=>early(r)&&r.metres<15),
      distant30:count(r=>early(r)&&r.metres>=15),distantAny:c.firstHitAtLeast15m,
      bankBeforeHit:c.bankBeforeHit,noHit:c.noHit,medianHitSeconds:median(c.rows.map(r=>r.hit)),
      medianHitMetres:median(c.rows.map(r=>r.metres))});
  }
}
console.log(JSON.stringify(summary,null,2));
