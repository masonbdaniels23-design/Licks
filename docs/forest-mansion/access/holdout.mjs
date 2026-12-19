import assert from 'node:assert/strict';
import fs from 'node:fs';
const file=(start,key)=>JSON.parse(fs.readFileSync(process.argv[2]+'/'+start+'-'+key,'utf8'));
const samples={};
for(const key of ['base','replay','natural']){
  const cases=[];
  for(const start of [6,8,10]){
    const ref=file(start,'base'),m=file(start,key);
    assert.equal(m.mode,'2v2');assert.equal(m.rows.length,4);
    assert.equal(m.map,key==='base'?'fm03-trim-eastwest':'fm03-high-eastwest');
    for(const [i,r] of m.rows.entries()){
      const seed=116037+19021*(start+Math.floor(i/2));
      const vans=i%2?['gatehouse','orchard']:['orchard','gatehouse'];
      assert.deepEqual([r.seed,r.round,r.vans,r.loads],[seed,i%2+1,vans,ref.rows[i].loads]);
      if(key==='replay')assert.deepEqual(r.stock,ref.rows[i].stock);
      cases.push({seed,round:r.round,winner:r.winningVan,seconds:r.hit,metres:r.metres,bank:r.bank});
    }
  }
  const count=f=>cases.filter(f).length;
  samples[key]={wins:['orchard','gatehouse'].map(v=>count(t=>t.winner===v)),noHit:count(t=>t.seconds===null),
    earlyLong:count(t=>t.seconds!==null&&t.seconds<=10&&t.metres>=15),bankFirst:count(t=>t.bank!==null&&t.bank<(t.seconds??Infinity)),cases};
}
console.log(JSON.stringify(samples,null,2));
