import { fileURLToPath } from 'node:url';
import { eachPair, run } from './pairs.mjs';

if (process.env.LICK_VANS) throw Error('Unset LICK_VANS. The package selects both vans.');
const probe = fileURLToPath(new URL('direction-probe.mjs',import.meta.url));
const sample = [];
await eachPair((name,pair)=>{
  if(process.env.PAIR && pair.key!==process.env.PAIR) return;
  const rows = run([probe,name,process.argv[2] || '10','--cars']).trim().split('\n').map(line=>JSON.parse(line));
  for (const row of rows) {
    if (row.vans.slice().sort().join()!==pair.lickVans.slice().sort().join()) throw Error('Wrong van override');
    sample.push({...row,map:pair.key});
  }
  console.error('Completed',pair.key);
});
if (!sample.length) throw Error("No matching PAIR");
console.log(JSON.stringify(sample,null,2));
