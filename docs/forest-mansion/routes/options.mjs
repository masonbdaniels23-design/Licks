import {arrange,wardrobe,closeCorners,shiftOpening,raiseWindows} from '../access/layout.mjs';
// Compare each stage with its predecessor. The access trials share the west kitchen opening.
const cuts={
  west:[[0,11,14]], // library toward the foot of the main stair
  east:[[0,13,14]], // library toward the service stair
  keys:[[0,15,14]], // hall to west end of Keys
  bunk:[[1,8,10]], // Lounge to Bunks, point held on the two Bridge doors
  porter:[[0,7,10]], axis:[[0,7,10]], wardrobe:[[0,7,10]], access:[[0,7,10]], offset:[[0,7,10]], clerestory:[[0,7,10]],
  pantry:[[0,8,10]], gallery:[], inset:[], cabinet:[]
};
export function openings(text,trial){
  if(!Object.hasOwn(cuts,trial))throw Error('Unknown route trial '+trial);
  const lines=text.split('\n');
  for(const [floor,col,row] of cuts[trial]){
    const start=lines.findIndex(l=>l.startsWith('level '+floor+' '));
    const i=start+1+row,s=lines[i];
    if(start<0||s[col]!=='#')throw Error('Check wall at '+[floor,col,row]);
    lines[i]=s.slice(0,col)+'D'+s.slice(col+1);
  }
  return lines.join('\n');
}
export function place(m,boxes,trial){
  m.title+=' · '+trial;
  if(trial==='clerestory'){raiseWindows(boxes);trial='offset'}
  if(trial==='offset'){shiftOpening(boxes);trial='access'}
  if(['axis','wardrobe','access'].includes(trial))arrange(m);
  if(['wardrobe','access'].includes(trial))wardrobe(m,boxes);
  if(trial==='access')closeCorners(boxes);
  if(trial==='inset'){
    // Same named rooms. Compare inward faces without moving their doors.
    const faces={LEDGER:[20,36.88,0,1],DINING:[43.13,16.88,0,1],
      KEYS:[39.32,39.88,0,1],LOUNGE:[23.13,34.88,-1,0]};
    for(const s of m.safes){
      const [x,z,dx,dz]=faces[s.room];
      Object.assign(s,{x,z,yaw:Math.atan2(dx,dz),stand:[x+dx,z+dz]});
    }
  }
  if(trial==='cabinet'){
    // Isolate the diagonal beside the structural pier. Preserve the underpass.
    const c=boxes.find(b=>b.name==='cover-tall'&&b.y0===0&&Math.abs(b.x0-28.15)<.01&&Math.abs(b.z0-33.15)<.01);
    if(!c)throw Error('No hall cabinet');
    c.z0-=.65;
    c.z1-=.65;
  }
  if(['gallery','cabinet','porter','pantry','axis','wardrobe','access'].includes(trial)){
    const table=boxes.find(b=>b.name==='cover-low'&&b.y0===4.55&&Math.abs(b.x0-28.05)<.01&&Math.abs(b.z0-23.05)<.01);
    if(!table)throw Error('No landing table');
    const stock=m.lootSpots.filter(s=>s.room==='LANDING'&&s.on==='table');
    if(stock.length!==2)throw Error('Check landing pickups');
    Object.assign(table,{x0:28.05,x1:29.45,z0:34.30,z1:35.00});
    for(const item of stock)Object.assign(item,{room:'BRIDGE',z:34.65});
  }
}
