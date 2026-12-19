import fs from 'node:fs';
import assert from 'node:assert/strict';
import {isDeepStrictEqual as same} from 'node:util';
const read=n=>fs.readFileSync(process.argv[2]+'/'+n,'utf8').trim().split('\n').map(JSON.parse);
const initial=read('initial'),guestBefore=read('drill').find(t=>t.room==='GUEST');
function compare(layout){
  const final=read(layout+'.out'),drills=read(layout+'.drill'),tag=layout[0];
  assert.equal(initial.length,9);assert.equal(final.length,3);assert.equal(drills.length,12);
  const games=[],carry=[];
  for(const a of final){
    assert(a.G5&&a.safes.length===4&&a.safes.every(s=>s.pct<10&&s.views.every(Boolean)));
    const k=a.name.split('-').at(-1),base=read('bots/'+k+'.base');
    const b=read(tag+'-'+k+'.carry')[0];assert.equal(b.commands.length,8);carry.push(b);
    for(const s of a.safes){
      const d=drills.find(d=>d.name===a.name&&d.room===s.room);
      assert(d.exits>=2&&d.partnerSamples>0&&d.ticks.length===2);
    }
    for(const mode of ['1v1','2v2']){
      const group={pair:a.vans,mode};
      const ref=base.find(c=>c.mode===mode);
      for(const [run,file] of [['baseline','base'],['replay',tag+'fixed'],['natural',tag+'live']]){
        const c=read('bots/'+k+'.'+file).find(c=>c.mode===mode);
        assert(c,"Missing "+layout+" "+k+" "+mode+" "+run);
        assert.equal(c.map,run==='baseline'?'fm03-trim-'+k:a.name);
        assert.equal(c.rows.length,12);assert.deepEqual(c.vans,a.vans);
        for(const [i,t] of c.rows.entries()){
          const u=ref.rows[i];
          assert.deepEqual([t.seed,t.round,t.vans,t.loads],[116037+19021*Math.floor(i/2),1+i%2,i%2?[...a.vans].reverse():a.vans,u.loads]);
          assert(t.loads.every(v=>v==='glock'));
          if(run==='replay')assert.deepEqual(t.stock,u.stock);
        }
        const count=f=>c.rows.filter(f).length;
        group[run]={rounds:c.rows.length,wins:c.vans.map(v=>count(t=>t.winningVan===v)),
          draws:count(t=>t.winningVan===null),sameStock:count((t,i)=>same(t.stock,ref.rows[i].stock)),
          noDamage:count(t=>t.hit===null),bankFirst:count(t=>t.bank!==null&&t.bank<(t.hit??Infinity)),
          earlyLong:count(t=>t.hit!==null&&t.hit<=10&&t.metres>=15),
          openings:c.rows.filter(t=>t.hit!==null&&t.hit<=10&&t.metres>=15).map(t=>[t.seed,t.round,t.shooter.xyz,t.target.xyz])};
      }
      games.push(group);
    }
  }
  return {final,drills,carry,games};
}
console.log(JSON.stringify({initial,guestBefore,access:compare('access'),offset:compare('offset'),high:compare('high')},null,2));
