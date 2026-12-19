// Compare the same seed, crew, van, loadout and round index across three runs.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {isDeepStrictEqual as equal} from 'node:util';
const dir=process.argv[2];
const pairs=['northsouth','diagonal','eastwest'];
const read=(key,file)=>fs.readFileSync(dir+'/'+key+'-'+file,'utf8').trim();
const groups=[],totals={base:[],fixed:[],live:[]};
const before=(a,b)=>a!=null&&a<(b??Infinity);
const early=r=>r.hit!==null&&r.hit<=10&&r.metres>=15;
function score(rows,vans){
  const times=rows.map(r=>r.hit).filter(Number.isFinite).sort((a,b)=>a-b);
  const i=times.length/2;
  const medianHit=times.length?+((times[Math.floor(i)]+times[Math.ceil(i)-1])/2).toFixed(2):null;
  const count=f=>rows.filter(f).length;
  return {rounds:rows.length,
    wins:vans?.map(v=>count(r=>r.winningVan===v)),draws:count(r=>r.winningVan===null),
    grabFirst:count(r=>before(r.grab,r.hit)),hitFirst:count(r=>before(r.hit,r.grab)),
    bankFirst:count(r=>before(r.bank,r.hit)),noBank:count(r=>r.bank===null),noHit:count(r=>r.hit===null),
    hitBy30:count(r=>r.hit!==null&&r.hit<=30),
    medianHit,longOpening:count(early),
    encounters:vans&&rows.filter(early).map(r=>[r.seed,r.round,r.shooter.xyz,r.target.xyz,r.winningVan])};
}
let seeds;
for(const key of pairs){
  const shared=JSON.parse(read(key,'shared.json'));
  for(const mode of ['1v1','2v2']){
    const pick=a=>{const b=a.filter(s=>s.mode===mode);assert.equal(b.length,1);return b[0]};
    const ref=pick(shared);
    const {vans,rows}=ref;
    seeds??=ref.seeds;
    assert.equal(rows.length,2*seeds);
    const group={key,mode,vans};
    const runs=Object.keys(totals);
    if(key==='eastwest')runs.push('cabinet-fixed','cabinet-live');
    for(const k of runs){
      const fixed=k.endsWith('fixed');
      const variant=k==='base'?'stair':k.startsWith('cabinet')?'cabinet':'gallery';
      const run=pick(read(key,k+'.ndjson').split('\n').map(JSON.parse));
      assert.equal(run.map,'fm03-'+variant+'-'+key);
      assert.deepEqual([run.level,run.tier,run.rows.length,!!run.controlledStock],['regular','broke',rows.length,fixed]);
      let matchingStock=0,matchingSafeDue=0;
      for(const [i,r] of run.rows.entries()){
        const a=rows[i];
        assert.deepEqual([r.seed,r.round,r.vans,r.loads],[116037+19021*Math.floor(i/2),1+i%2,i%2?[...vans].reverse():vans,a.loads]);
        assert(r.loads.every(g=>g==='glock'));
        assert(r.winningVan===null||vans.includes(r.winningVan));
        if(equal(a.stock,r.stock))matchingStock++;
        if(a.safeDue===r.safeDue)matchingSafeDue++;
      }
      if(fixed)assert.equal(matchingStock,rows.length);
      group[k]=score(run.rows,vans);
      if(k!=='base')Object.assign(group[k],{matchingStock,matchingSafeDue});
      totals[k]?.push(...run.rows);
    }
    groups.push(group);
  }
}
for(const [k,rows] of Object.entries(totals))totals[k]=score(rows);
console.log(JSON.stringify({firstSeed:116037,step:19021,seeds,totals,groups},null,2));
