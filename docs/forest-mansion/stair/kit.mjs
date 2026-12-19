// Read the project's own assembled foyer. No FBX, texture or geometry files to redistribute.
import fs from 'node:fs';
export function foyerKit(){
  const root='assets/maps/ref-foyer/geometry';
  const header=JSON.parse(fs.readFileSync(root+'.json')),bin=fs.readFileSync(root+'.bin');
  const cache=new Map();
  return (index,expected)=>{
    if(!header.items[index]?.name.endsWith(expected))throw Error('Check the foyer kit index for '+expected);
    if(cache.has(index))return cache.get(index);
    const points=[];
    for(const g of header.groups)for(let j=0;j<g.indices/3;j++){
      if(bin.readUInt16LE(g.items+2*j)!==index)continue;
      for(let k=0;k<3;k++){
        const i=bin.readUInt32LE(g.index+(3*j+k)*4);
        points.push([0,1,2].map(a=>bin.readFloatLE(g.pos+12*i+4*a)));
      }
    }
    if(!points.length)throw Error('Empty '+expected);
    const min=[0,1,2].map(a=>Math.min(...points.map(p=>p[a])));
    const size=min.map((v,a)=>Math.max(...points.map(p=>p[a]))-v);
    const normalized=points.map(p=>p.map((v,a)=>(v-min[a])/size[a]));
    cache.set(index,normalized);
    return normalized;
  };
}
