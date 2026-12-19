// Two piers inside the west vestibule. All dimensions in metres.
// Temporary collision/shot geometry for the design review only.
export function withPiers(pieces, trial) {
  // Alternate treatment of the tall cabinet beside the grand stair.
  // Its north end meets the stair stringer and its south end stops at the turn.
  if (trial === 'screen') {
    const b={id:'stair-screen',item:-212,cover:'SOLID',
      x0:30.85,x1:31.65,y0:0,y1:2.15,z0:30,z1:32.65};
    pieces.walk.push(b);
    pieces.shots.push(b);
  }
  if (!['piers','paired'].includes(trial)) return pieces;
  // Aligned pale piers frame a 1.4 m clear lane to both doorways.
  const centers = trial==='paired' ? [[19.5,30.2],[19.5,32.3]] : [[19.2,30.9],[20.8,31.6]];
  for (const [i,[x,z]] of centers.entries()) {
    const b = {id:'pier-'+i,item:-210-i,cover:'SOLID',
      x0:x-0.35,x1:x+0.35,y0:0,y1:3.15,z0:z-0.35,z1:z+0.35};
    pieces.walk.push(b);
    pieces.shots.push(b);
  }
  return pieces;
}
