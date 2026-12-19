// Preview only. Use the original van ID so the optional cargo panel is
// classified and queried just like the solid rear of that same vehicle.
export function withCargoPanels(pieces, vans) {
  vans.forEach((van,i) => {
    const body = pieces.walk.find(p => p.id === 'van-' + van.id);
    const axis = van.hx > van.hz ? 'x' : 'z';
    const dir = van.back ?? -1;
    const panel = { ...body, cover: 'SOLID', y0: 1, y1: 1.85 };
    // Stop 0.5 m toward the nose from center. The driver sits 1.2 m toward it.
    panel[axis + (dir > 0 ? '0' : '1')] = van[axis] - dir * 0.5;
    pieces.shots.push(panel);
  });
  return pieces;
}

// Score only the van. Neither a wall nor another vehicle earns a blocked ray.
// Perpendicular rays start on the house side at the same height as the target.
export function audit(world, vans, nav, lick, foot) {
  for (const [i,v] of vans.entries()) {
    const [dx,dz] = v.face;
    const at = (side,u) => ({x:v.x+dx*side+Math.abs(dz)*u,z:v.z+dz*side+Math.abs(dx)*u});
    const blocked = (u,y) => !!world.shots.first({...at(3,u),y},
      {x:-dx,y:0,z:-dz},4.6,item => item !== -10-i);
    const strip = Array.from({length:46},(_,j)=>-2.25+j/10);
    const scores = [foot.eye,foot.crouch.eye].map(y=>strip.filter(u=>blocked(u,y)).length);
    const access = strip.map(u=>at(-1.6,u)).map(p=>{
      const s = nav.nearest(p.x,0,p.z,0.25);
      return s>=0 && Math.hypot(nav.X[s]-p.x,nav.Z[s]-p.z)<0.25 ? s : -1;
    });
    const banks = access.filter(s=>lick.zoneSet[i].has(s)).length;
    if (blocked(-v.back*1.2,foot.eye)) throw Error('Driver sightline closed');
    console.log(v.id, 'samples of 46', { standing:scores[0], crouched:scores[1],
      reachable:access.filter(s=>s>=0).length, bankable:banks });
  }
}

// Design markers for two initial player positions on the outer cargo side.
// Keep the four existing respawn candidates. Do not grant a new bank zone.
export function openingPair(nav, v) {
  const [dx,dz] = v.face;
  const points = [-0.28, 2.03].map(u => {
    const x = v.x - 1.6*dx + Math.abs(dz)*v.back*u;
    const z = v.z - 1.6*dz + Math.abs(dx)*v.back*u;
    const s = nav.nearest(x,0,z,0.25);
    if (s<0 || Math.hypot(nav.X[s]-x,nav.Z[s]-z)>0.23) throw Error(v.id+' blocked');
    return nav.pos(s);
  });
  if (Math.hypot(points[0].x-points[1].x,points[0].z-points[1].z)<2.2)
    throw Error(v.id+' spacing');
  return points;
}

export function checkStarts(world, vans, nav, foot, starts = vans.map(v => openingPair(nav,v))) {
  for (const [i,v] of vans.entries()) {
    const [x,z] = v.face;
    for (const p of starts[i]) for (const y of [foot.eye,foot.crouch.eye]) {
      const hit = world.shots.first({x:p.x+4*x,y,z:p.z+4*z},
        {x:-x,y:0,z:-z},4,item => item !== -10-i);
      if (!hit) throw Error(v.id+' panel missed start');
    }
  }
  for (const a of starts[0]) for (const b of starts[1]) {
    const d = Math.hypot(b.x-a.x,b.z-a.z);
    const hit = world.castRound({...a,y:foot.eye},{x:(b.x-a.x)/d,y:0,z:(b.z-a.z)/d},d)
      .find(h=>h.material!=='GLASS' && h.material!=='SEE-THROUGH');
    if (!hit) throw Error('Opening pair exposed');
  }
}
