// Study only. Use the same four physical safes throughout a match, including side swaps.
// Mark the east seating bay beyond the three display cases separately for callouts.
export function arrange(data){
  const hall=data.rooms.find(r=>r.name==='HALL');
  const east=hall.boxes.find(b=>b[1][0]===45);
  if(!east||east[0][0]!==32.5)throw Error('Check the east end of Hall');
  east[1][0]=40;
  hall.box[1][0]=40;
  data.rooms.push({name:'SALON',box:[[40,27.5],[45,35]],level:0,floor:0,tint:hall.tint});
  const [van]=data.lickVans;
  const set=van==='motor' ? [
    ['VESTIBULE',19.875,30.125,-1,0],
    ['HALL',32.625,29.375,1,0],
    ['SALON',42.375,29.125,0,1],
    ['GUEST',20.125,44.625,1,0]
  ] : [
    ['LIBRARY',27.625,40.125,0,-1],
    van==='garden'?['SILVER',33.875,19.875,0,-1]:['SILVER',29.625,22.625,0,1],
    ['HALL',29.375,32.625,0,-1],
    ['BRIDGE',26.875,27.625,-1,0]
  ];
  data.safes=set.map(([room,x,z,dx,dz],i)=>({
    id:'J'+(i+1),room,x,y:data.rooms.find(r=>r.name===room).floor,z,
    yaw:Math.atan2(dx,dz),stand:[x+dx,z+dz]
  }));
  data.bagRooms=data.safes.map(s=>s.room);
}

// Double-sided wardrobe returning off the solid wall between the Guest doors.
// Leave the thresholds and both existing pickup surfaces clear.
export function wardrobe(data,boxes){
  const y=data.rooms.find(r=>r.name==='GUEST').floor;
  boxes.push({name:'guest-wardrobe',x0:21.25,x1:23.65,y0:y,y1:y+2.15,z0:40.925,z1:41.575,
    tint:[.38,.22,.16],cover:'WOOD'});
}

// The cell importer counts only orthogonal room neighbours for roof tiles.
// A wall intersection may touch a room diagonally and lose its entire slab.
// Complete only the tiles over actual wall posts. Keep both stair wells open.
export function closeCorners(boxes){
  const roof=boxes.find(b=>b.name==='roof');
  for(const post of boxes.filter(b=>b.name==='wall-post')){
    const x=(post.x0+post.x1)/2,z=(post.z0+post.z1)/2,y=post.y1;
    const low=x-1.25,high=x+1.25,front=z-1.25,back=z+1.25;
    let gaps=[[low,front,high,back]];
    for(const b of boxes){
      if(b.noDraw||b.noCollide||Math.abs(b.y0-y)>.001||
        !(b.floor||b.roof||b.name==='gallery-slab'))continue;
      // Subtract existing rectangles, including the two partial Hall lids.
      gaps=gaps.flatMap(([a,c,A,C])=>{
        const l=Math.max(a,b.x0),r=Math.min(A,b.x1),f=Math.max(c,b.z0),t=Math.min(C,b.z1);
        if(l>=r||f>=t)return [[a,c,A,C]];
        return [[a,c,l,C],[r,c,A,C],[l,c,r,f],[l,t,r,C]].filter(([u,v,U,V])=>U-u>.001&&V-v>.001);
      });
      if(!gaps.length)break;
    }
    const upstairs=boxes.some(b=>b.name==='wall-post'&&Math.abs(b.y0-y-.55)<.001&&b.x0===post.x0&&b.z0===post.z0);
    for(const [x0,z0,x1,z1] of gaps)boxes.push({name:'post-slab',x0,z0,x1,z1,y0:y,y1:y+.55,
      tint:upstairs?[.78,.76,.73]:roof.tint,sides:roof.sides,roof:true,cover:'SOLID'});
  }
}

// Slide the inner opening 1.15 m toward the stairs without moving the front door.
// The importer split the continuous wall at z 30. Absorb the short northern jamb
// into its neighbour, leaving the threshold and the lintel the original size.
export function shiftOpening(boxes){
  const walls=boxes.filter(b=>b.name==='wall'&&b.x0===23.65&&b.x1===23.85&&b.y0<4);
  const run=walls.find(b=>b.z0===27.5&&b.z1===30);
  const jamb=walls.find(b=>b.z0===30&&b.z1===30.7);
  const lintel=walls.find(b=>b.z0===30.7&&b.z1===31.8&&b.y0===2.2);
  const south=walls.find(b=>b.z0===31.8&&b.z1===32.5);
  if(!run||!jamb||!lintel||!south)throw Error('Check vestibule wall divisions');
  run.z1=lintel.z0=29.55;
  // Retain the original item indices for the interactive exterior leaves.
  jamb.z0=lintel.z1=30.65;
  jamb.z1=south.z0;
}

// Paired high windows on the west entry wall. Preserve the two 1.5 x 1.2 m
// openings, including their GLASS surfaces and all five recessed sash pieces.
export function raiseWindows(boxes){
  for(const z of [28,33]){
    const bay=boxes.filter(b=>b.x0>=16.14&&b.x1<=16.36&&b.z0>=z&&b.z1<=z+1.5&&b.y1<=4);
    const frames=bay.filter(b=>b.name==='sash'||b.name==='glass');
    const sill=bay.find(b=>b.name==='outer-wall'&&b.y0===0);
    const head=bay.find(b=>b.name==='outer-wall'&&b.y1===4);
    if(frames.length!==6||!sill||!head)throw Error('Check west entry window at '+z);
    for(const b of frames){b.y0+=1.1;b.y1+=1.1}
    sill.y1=2;head.y0=3.2;
  }
}
