// Keep the same items on the same pieces of furniture as the table moves.
// One baseline file per van pairing, one JSON line per crew size.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const [from,before,after]=process.argv.slice(2);
const src=fs.readFileSync(from,'utf8').trim().split('\n').map(JSON.parse);
const read=n=>JSON.parse(fs.readFileSync('assets/maps/'+n+'/map.json','utf8'));
const a=read(before),b=read(after);
assert.deepEqual(a.lickVans,b.lickVans);
assert.deepEqual(a.safes,b.safes);
assert.equal(a.lootSpots.length,b.lootSpots.length);
const moved=a.lootSpots.filter((s,i)=>JSON.stringify(s)!==JSON.stringify(b.lootSpots[i]));
assert.equal(moved.length,2);
for(const sample of src){
  assert.equal(sample.map,before);
  assert.deepEqual(sample.vans,a.lickVans);
  for(const row of sample.rows) for(const item of row.stock){
    const matches=a.lootSpots.flatMap((s,i)=>s.x===item[2]&&s.y===item[3]&&s.z===item[4]?[i]:[]);
    assert.equal(matches.length,1);
    const s=b.lootSpots[matches[0]];
    item.splice(2,3,s.x,s.y,s.z);
  }
}
console.log(JSON.stringify(src));
