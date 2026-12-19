import { foyerKit } from './kit.mjs';
export function stairHall(boxes,L){
  const kit=foyerKit(), h=L/26, top=L+4;
  const colors={walnut:'543025',oak:'925335',shade:'352127',gold:'c49650',brass:'aa7037',
    chalk:'dfc6a0',ivory:'ead8bc',stone:'a98664',wine:'872132',trim:'e2b567',wood:'774534',
    green:'335052',paint:'435554',steel:'252a32',light:'fff3bd',moon:'b6e1ef',carpet:'872839',service:'b19872'};
  const tint=c=>[0,2,4].map(a=>parseInt((colors[c]||c).slice(a,a+2),16)/255);
  function box(name,x0,y0,z0,x1,y1,z1,c,mode='solid',cover='WOOD'){
    if(!(x1>x0 && y1>y0 && z1>z0))throw Error('Invalid '+name);
    const b={name,x0,x1,y0,y1,z0,z1,tint:tint(c),cover,noCollide:mode==='detail',noDraw:mode==='walk'};
    boxes.push(b);return b;
  }
  function detail(name,x,y,z,X,Y,Z,c,cover='WOOD'){return box(name,x,y,z,X,Y,Z,c,'detail',cover)}
  function mesh(name,points,c,cover='WOOD'){
    const axis=[0,1,2].map(i=>points.map(p=>p[i]));
    const rgb=tint(c).map(v=>Math.round(v*255));
    boxes.push({name,noCollide:true,cover,tint:tint(c),x0:Math.min(...axis[0]),x1:Math.max(...axis[0]),
      y0:Math.min(...axis[1]),y1:Math.max(...axis[1]),z0:Math.min(...axis[2]),z1:Math.max(...axis[2]),
      mesh:{pos:points.flat(),col:Array.from({length:points.length/3},()=>rgb).flat()}});
  }
  function asset(index,code,name,x,y,z,w,H,d,c,angle=0){
    const a=angle*Math.PI/180;
    mesh(name,kit(index,code).map(([u,v,t])=>{
      const dx=(u-.5)*w,dz=(t-.5)*d;
      return [x+dx*Math.cos(a)+dz*Math.sin(a),y+v*H,z-dx*Math.sin(a)+dz*Math.cos(a)];
    }),c);
  }
  // Preserve the original stable indices, including the eight door leaves.
  for(const b of boxes){
    const x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2;
    const drop=()=>{b.noDraw=true;b.noCollide=true};
    if(b.name==='stair'||b.name==='rail'||b.name==='rail-kerb') drop();
    if(b.name==='floor' && b.y1===L && x>25&&x<45&&z>25&&z<35)drop();
    if(b.name==='cover-tall'&&x===31.25&&z===31.25)drop();
    if(b.name==='floor'&&b.y1===0&&x>23.7&&x<46.3&&z>26.25&&z<36.25)b.tint=tint('stone');
    if(b.name.startsWith('wall')&&x>=23.6&&x<46.3&&z>=26.15&&z<=36.35)b.tint=tint('paint');
    if(b.name==='roof'&&x>23.7&&x<46.3&&z>26.25&&z<36.25)b.tint=tint('green');
  }
  // Gallery. The north edge is cut back to the wall above the half landing.
  function floor(x,z,X,Z){box('gallery-slab',x,4,z,X,L,Z,'walnut','solid','SOLID')}
  floor(25,25,27.5,35);
  floor(27.5,25,32.5,26.35);
  floor(32.5,25,42.5,28.5);
  floor(42.5,25,45,30);
  floor(27.5,32.5,32.5,35);
  floor(32.5,33.75,37.5,35);
  floor(37.5,32.5,45,35);
  // A single post centre controls the shaft, square shoulders, band and cap.
  // Allow the uphill rail to meet a taller shoulder on the flights.
  const posts=new Set(),shoulder=.105;
  function post(x,y,z,big=false,raked=false){
    const key=[x,y,z].map(n=>n.toFixed(3)).join();
    if(posts.has(key))return;
    posts.add(key);
    const H=big?1.48:raked?1.25:1.18;
    const tier=(name,half,lo,hi,c)=>detail(name,x-half,y+lo,z-half,x+half,y+hi,z+half,c);
    if(big)asset(141,'StairsRail_Post_01','Town-newel',x,y,z,.31,H-.10,.31,'walnut');
    else{
      tier('post-foot',shoulder,y===L ? .165 : 0,.247,'walnut');
      tier('post-base',.096,.247,.285,'wood');
      tier('post-shaft',.071,.285,.826,'walnut');
      tier('post-neck',.092,.826,.864,'wood');
    }
    tier('post-shoulder',big?.174:shoulder,.864,H-.10,'walnut');
    tier('post-ring',big?.182:.114,H-.10,H-.066,'gold');
    tier('post-cap',big?.195:.128,H-.066,H,'oak');
    if(big){
      box('newel-base',x-.18,y,z-.18,x+.18,y+.38,z+.18,'shade');
      detail('newel-foot',x-.19,y+.34,z-.19,x+.19,y+.39,z+.19,'brass');
      detail('lamp-seat',x-.115,y+H,z-.115,x+.115,y+H+.055,z+.115,'brass');
      asset(172,'CeilingLight_05','newel-lamp',x,y+H+.05,z,.18,.27,.18,'light');
    }
  }
  // Trim each run back to its post faces. The rail on the first step
  // starts at a wider lamp post whose centre is 30 mm up the flight.
  function rail(x,y,z,X,Y,Z,fascia=false,ends=true,start=shoulder){
    const dx=X-x,dz=Z-z,len=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(len/2.62));
    const at=(t,up=0,side=0)=>[x+t*dx-side*dz/len,y+t*(Y-y)+up,z+t*dz+side*dx/len];
    const along=Math.abs(dx)>0;
    function strip(a,b,low,high,half,name,c,mode='detail'){
      const [px,py,pz]=at(a),[qx,qy,qz]=at(b);
      const o=box(name,Math.min(px,qx)-(along?0:half),Math.min(py,qy)+low,Math.min(pz,qz)-(along?half:0),
        Math.max(px,qx)+(along?0:half),Math.max(py,qy)+high,Math.max(pz,qz)+(along?half:0),c,mode);
      if(py!==qy && mode!=='walk'){
        // packBoxes supports sloped tops only. A rail needs a sloped underside too.
        boxes.pop();
        const pt=i=>at(i&1?b:a,i&2?high:low,i&4?half:-half);
        const faces=[[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3],[0,2,3,1],[4,5,7,6]];
        mesh(name,faces.flatMap(([i,j,k,l])=>[i,j,k,i,k,l].map(pt)),c);
      }
    }
    const level=y===Y,bay=len/n;
    for(let i=0;i<n;i++){
      if(i>0 || ends)post(...at(i/n),false,!level);
      const left=i===0?start:shoulder;
      const a=i/n+left/len,b=(i+1)/n-shoulder/len;
      // Use the same gap at each end. On a slope the strip cuts both
      // ends to the rail angle while keeping the spindle sides vertical.
      const clear=bay-left-shoulder,w=.046;
      const count=clear<.2?0:Math.max(1,Math.round(clear/.23));
      const gap=(clear-count*w)/(count+1);
      for(let j=0;j<count;j++){
        const t=a+(gap+j*(w+gap))/len;
        strip(t,t+w/len,.165,.954,w/2,level?'gallery-spindle':'flight-spindle','walnut');
      }
      strip(a,b,1.016,1.06,.079,'handrail','oak');
      strip(a,b,.972,1.016,.092,'handrail-base','wood');
      strip(a,b,.954,.972,.085,'rail-inlay','gold');
    }
    if(ends)post(X,Y,Z);
    if(!fascia)strip(0,1,y===Y?-.055:-.47,.165,.094,'stringer','walnut');
    if(y!==Y)strip(0,1,-.29,-.253,.1,'gilt-band','gold');
    const count=Math.max(1,Math.round(Math.abs(Y-y)/h));
    for(let i=0;i<count;i++)strip(i/count,(i+1)/count,-.08,1.06,.072,'rail-walk','wood','walk');
  }
  // Each gallery run is a sweep of the same stepped section. At a turn
  // both runs share the exact diagonal cut, with no end faces on the seam.
  const gallery=[[27.5,26.35,27.5,32.5],[27.5,32.5,29.74,32.5],[32.14,32.5,32.5,32.5],
    [32.5,32.5,32.5,33.75],[32.5,33.75,37.5,33.75],[37.5,32.5,37.5,33.75],[37.5,32.5,45,32.5],
    [32.5,26.35,32.5,28.5],[32.5,28.5,42.5,28.5],[42.5,28.5,42.5,30],[42.5,30,45,30],
    [45,30,45,32.5]];
  function galleryTrim(run){
    const [x,z,X,Z]=run,dx=Math.sign(X-x),dz=Math.sign(Z-z);
    const ends=[[x,z],[X,Z]].map(([u,v],end)=>{
      const next=gallery.find(r=>r!==run&&((r[0]===u&&r[1]===v)||(r[2]===u&&r[3]===v)));
      // Project each side offset along the run by the same amount at a
      // right angle. The sign reverses for a re-entrant corner.
      const turn=next?(end?-1:1)*(dx*Math.sign(next[1]+next[3]-2*v)-dz*Math.sign(next[0]+next[2]-2*u)):0;
      if(next&&Math.abs(turn)!==1)throw Error('Expected square gallery turn');
      // Carry the top timber under the full foot of each terminal post.
      return {cut:!!next,point:(side,y,support)=>{
        const along=next ? turn*side : (end ? support : -support);
        return [u+along*dx-side*dz,L+y,v+along*dz+side*dx];
      }};
    });
    // From top down. Only draw exposed ledges between adjoining layers.
    const layers=[
      ['stringer','walnut',.165,-.025,shoulder],
      ['upper-cornice','oak',-.025,-.12,.102],
      ['gallery-edge','wood',-.12,-.39,.06],
      ['edge-gilt','gold',-.39,-.42,.086],
      ['gallery-edge','wood',-.42,-.48,.06],
      ['lower-cornice','oak',-.48,-.57,.108]
    ];
    for(const [i,[name,color,top,bottom,w]] of layers.entries()){
      const points=[];
      const quad=(a,b,c,d)=>points.push(a,b,c,a,c,d);
      const [a,b]=ends.map(e=>(s,h)=>e.point(s,h,i===0 ? shoulder : 0));
      const band=(s,h,t,k)=>quad(a(s,h),a(t,k),b(t,k),b(s,h));
      band(w,top,w,bottom);
      band(-w,bottom,-w,top);
      const above=layers[i-1]?.[4],below=layers[i+1]?.[4];
      if(!above)band(-w,top,w,top);
      else if(above<w){band(-w,top,-above,top);band(above,top,w,top)}
      if(!below)band(w,bottom,-w,bottom);
      else if(below<w){band(w,bottom,below,bottom);band(-below,bottom,-w,bottom)}
      // Close the underside where the timber overhangs the cornice.
      if(i===0)for(const [end,e] of ends.entries()){
        if(e.cut)continue;
        const p=(s,d)=>e.point(s,bottom,d);
        const [l,r]=end ? [0,shoulder] : [shoulder,0];
        quad(p(below,l),p(-below,l),p(-below,r),p(below,r));
      }
      if(!ends[0].cut)quad(a(-w,bottom),a(w,bottom),a(w,top),a(-w,top));
      if(!ends[1].cut)quad(b(-w,bottom),b(-w,top),b(w,top),b(w,bottom));
      mesh(name,points,color);
    }
  }
  for(const run of gallery){
    const [x,z,X,Z]=run;
    rail(x,L,z,X,L,Z,true);
    galleryTrim(run);
  }
  // Solid oak lower flight. The three opening treads widen into the hall.
  const turn=12*h,run=3.7/14;
  function tread(axis,x,z,w,d,y,base){
    const f=(a,b,l,r,lo,hi,c,id,mode='detail')=>axis==='x'
      ?box(id,x+a,lo,z+l,x+b,hi,z+r,c,mode)
      :box(id,x+l,lo,z+a,x+r,hi,z+b,c,mode);
    // Widen the outer wood apron only. The runner follows the approach axis.
    const center=1.2,half=.79;
    f(0,d,0,w,base,y,'wood','grand-step','solid');
    f(-.021,d-.001,-.004,w+.004,y-.05,y+.003,'oak','tread-edge');
    f(-.029,d-.026,center-half,center+half,y+.003,y+.015,'wine','runner');
    f(-.029,-.021,center-half,center+half,y-h+.014,y+.003,'wine','runner-riser');
    for(const side of [-1,1]){
      const c=center+side*(half-.065);
      f(-.031,d-.029,c-.018,c+.018,y+.015,y+.018,'trim','runner-border');
      f(-.032,-.029,c-.018,c+.018,y-h+.014,y+.015,'trim','runner-binding');
    }
    // Carpet rods sit on the lower tread immediately in front of the riser.
    f(-.066,-.029,center-half-.043,center+half+.043,y-h+.018,y-h+.043,'brass','carpet-rod');
  }
  for(let i=0;i<12;i++)tread('x',26.5+.27*i,26.4,2.4+([.24,.084,.043][i]||0),.27,h*(i+1),-.04);
  box('half-landing',29.74,0,26.4,32.14,turn,28.8,'walnut');
  // Fold the carpet round the turn. Both runs share a bound outside corner.
  detail('landing-rug',29.711,turn+.003,26.81,31.73,turn+.015,28.39,'wine');
  detail('landing-return',30.15,turn+.003,28.39,31.73,turn+.015,28.771,'wine');
  const hem=(x,z,X,Z)=>detail('landing-hem',x,turn+.015,z,X,turn+.018,Z,'trim');
  hem(29.711,26.857,31.683,26.893);
  hem(31.647,26.893,31.683,28.771);
  hem(29.711,28.307,30.233,28.343);
  hem(30.197,28.343,30.233,28.771);
  detail('threshold-rug',30.15,L+.003,32.471,31.73,L+.015,33.31,'wine');
  for(const x of [30.197,31.647])detail('binding',x,L+.015,32.471,x+.036,L+.018,33.26,'trim');
  detail('binding',30.233,L+.015,33.224,31.647,L+.018,33.26,'trim');
  for(let i=0;i<14;i++)tread('z',29.74,28.8+i*run,2.4,run,turn+h*(i+1),turn+h*i-.28);
  // Roof over the passage follows the second flight. Solid pier at the
  // inside turn prevents the player entering the low end of the soffit.
  box('turn-pier',29.74,0,28.8,32.14,turn,29.33,'walnut','solid','SOLID');
  rail(26.5,h,28.8,29.74,turn,28.8,false,false,.03+.174);
  rail(29.74,turn,28.8,29.74,L,32.5,false,false);
  rail(32.14,turn,28.8,32.14,L,32.5,false,false);
  rail(32.14,turn,26.4,32.14,turn,28.8,false,false);
  post(26.53,0,28.88,true);post(26.53,0,26.6,true);
  post(29.74,turn,28.8,false,true);post(32.14,turn,28.8,false,true);post(32.14,turn,26.4);
  // Plain service stair. Run starts earlier under the existing slab.
  for(let i=0;i<26;i++)box('service-step',34.52-.27*(i+1),-.04,20.45,34.52-.27*i,h*(i+1),22.05,'service');
  for(const z of [20.4,22.1]){
    box('stair-enclosure',27.5,0,z-.05,34.52,4,z+.05,'paint','solid','WALL');
    box('service-guard',27.5,4,z-.05,32.5,L+1,z+.05,'wood');
  }
  for(const z of [20,22.15])box('well-infill',27.5,4,z,32.5,L,z+.35,'walnut','solid','SOLID');
  box('service-guard',32.42,L,20,32.52,L+1.05,22.5,'wood');
  box('stair-end',27.35,0,19.92,27.5,4,22.7,'paint','solid','WALL');
  // Rake the soffit under the visible flight. Below the tread corners
  // the trim is a visual skin only, clear of standing players.
  const a=[29.76,turn-.46,28.8],b=[32.12,turn-.46,28.8],e=[29.76,L-.46,32.5],f=[32.12,L-.46,32.5];
  mesh('soffit',[a,b,e,b,f,e],'wood');
  // The passage under the stair introduced an east-yard angle through
  // Keys. Set a tall display between the opening and the window there.
  box('key-cabinet',43.28,0,37.59,44.65,2.1,38.16,'walnut');
  detail('cabinet-top',43.23,2.08,37.54,44.7,2.18,38.21,'wood');
  detail('cabinet-gilt',43.26,2.04,37.57,44.67,2.07,38.18,'gold');
  for(const x of [43.35,44])detail('panel-field',x,.18,38.16,x+.57,1.94,38.19,'wood');
  // Recess thin frames within the actual wall panels. The separate glass
  // retains its GLASS classification. No false opening, sealed collider or projecting sash.
  for(const pane of boxes.filter(b=>b.name==='glass')){
    const along=pane.x1-pane.x0>1,base=along?pane.x0:pane.z0;
    const mid=along?(pane.z0+pane.z1)/2:(pane.x0+pane.x1)/2;
    const w=(along?pane.x1:pane.z1)-base,H=pane.y1-pane.y0;
    const frame=(a,b,h,H,r)=>along
      ?detail('sash',base+a,pane.y0+h,mid-r,base+b,pane.y0+H,mid+r,'walnut')
      :detail('sash',mid-r,pane.y0+h,base+a,mid+r,pane.y0+H,base+b,'walnut');
    frame(0,.085,0,H,.09);frame(w-.085,w,0,H,.09);
    frame(.085,w-.085,0,.085,.09);frame(.085,w-.085,H-.085,H,.09);
    frame(w/2-.0325,w/2+.0325,.085,H-.085,.046);
  }
  accents();
  // Finish only after any route study has placed its cabinet and table.
  // Full-height solid backs retain cover. Tops match the actual pickup plane.
  return function finishHall(){
    for(const b of boxes.slice()){
      if(b.noDraw||!['cover-tall','cover-low','cover-display'].includes(b.name))continue;
      const {x0:x,x1:X,y0:y,y1:Y,z0:z,z1:Z}=b;
      if(x<24||X>46||z<26.35||Z>36.15)continue;
      const high=b.name==='cover-tall';
      b.noDraw=true;
      const block=(name,a,low,hi,c)=>detail(name,x+a,low,z+a,X-a,hi,Z-a,c);
      block('case-foot',.023,y,y+.115,'shade');
      block('case-base',0,y+.115,y+.167,'oak');
      block('case-back',.038,y+.167,Y-.114,'walnut');
      block('case-band',.016,Y-.114,Y-.085,'brass');
      block('case-top',0,Y-.085,Y,high?'oak':'stone');
      for(const along of [true,false])for(const side of [-1,1]){
        const length=along?X-x:Z-z;
        const panel=(a,A,lo,hi,i,o,c)=>{
          const wall=along?(side>0?Z:z):(side>0?X:x);
          const r=wall-side*(side>0?i:o),R=wall-side*(side>0?o:i);
          if(along)detail('case-panel',x+a,lo,r,x+A,hi,R,c);
          else detail('case-panel',r,lo,z+a,R,hi,z+A,c);
        };
        const n=length>1?2:1;
        for(let j=0;j<n;j++){
          const start=.073+j*(length-.146)/n,stop=.073+(j+1)*(length-.146)/n;
          panel(start+.014,stop-.014,y+.222,Y-.184,.038,.023,'wood');
          panel(start+.056,stop-.056,y+.266,Y-.228,.023,.015,high?'green':'walnut');
          if(along){
            const u=j===0?stop-.10:start+.10,v=Y-(high?.83:.27);
            panel(u-.024,u+.024,v-.028,v+.028,.015,.001,'gold');
          }
        }
      }
    }
  };
  function accents(){
    const circle=(x,y,z,r,t)=>[x+Math.cos(t)*r,y,z+Math.sin(t)*r];
    function rod(a,b,r,c='gold',name='brass'){
      const unit=v=>v.map(q=>q/Math.hypot(...v));
      const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
      const d=unit(b.map((v,i)=>v-a[i])),u=unit(cross(d,Math.abs(d[1])>.9?[0,0,1]:[0,1,0])),v=cross(d,u);
      const edge=(p,t)=>p.map((q,i)=>q+r*(Math.cos(t)*u[i]+Math.sin(t)*v[i]));
      const pts=[];
      for(let i=0;i<8;i++){
        const t=i*Math.PI/4,T=t+Math.PI/4;
        const A=edge(a,t),B=edge(a,T),C=edge(b,T),D=edge(b,t);
        pts.push(A,B,C,C,D,A,a,B,A,b,D,C);
      }
      mesh(name,pts,c);
    }
    // Cap the corner above the vestibule and frame the reveals on the gallery.
    // Both west corners sit above lower roofs in the grid. Give them
    // the same ceiling finish as the rest of the room, at the same height.
    for(const [z,a,b] of [[25,26.15,27.5],[35,35,36.35]]){
      if(!boxes.some(o=>o.name==='roof'&&o.x0===22.5&&o.z0===z&&o.y0===top))
        box('corner-lid',23.65,top,a,25,top+.55,b,'green','solid','SOLID').roof=true;
    }
    for(const [offset,depth,height,c] of [[.09,.164,.09,'wood'],[.15,.1,.06,'walnut'],[.174,.082,.024,'gold']]){
      const lo=top-offset,hi=lo+height;
      for(const z of [26.35,36.15-depth])
        detail('cove',23.85,lo,z,46.15,hi,z+depth,c);
      for(const x of [23.85,46.15-depth])
        detail('cove',x,lo,26.35+depth,x+depth,hi,36.15-depth,c);
    }
    // Return the gallery fascia to the pilaster, hiding the exposed slab seam.
    {
      const x=27.56,X=29.58;
      detail('frieze',x,4,26.35,X,4.55,26.384,'walnut');
      detail('fillet',x,4.08,26.384,X,4.11,26.411,'gold');
      detail('ledge',x,4.46,26.384,X,4.55,26.445,'oak');
    }
    for(const [x,z,axis,y] of [[26.25,26.36,'x',L],[33.75,26.36,'x',L],[33.75,26.36,'x',0],
      [23.86,28.75,'z',L],[23.86,33.75,'z',L],[26.25,36.14,'x',L],[41.25,36.14,'x',L]]){
      const casing=(a,b,h,H,r,c)=>axis==='x'
        ?detail('casing',x+a,y+h,z-r,x+b,y+H,z+r,c)
        :detail('casing',x-r,y+h,z+a,x+r,y+H,z+b,c);
      casing(-.69,-.55,0,2.2,.066,'walnut');casing(.55,.69,0,2.2,.066,'walnut');
      casing(-.73,.73,2.2,2.39,.085,'wood');casing(-.76,.76,2.38,2.43,.095,'brass');
    }
    // Diagonal limestone inlay. Only a surface, no steps or extra walk boxes.
    const tiles=[[],[]];
    for(let i=0;i<21;i++)for(let j=0;j<9;j++){
      const x=24.5+i,z=27.25+j,y=.006;
      const a=[x-.5,y,z],b=[x,y,z+.5],c=[x+.5,y,z],d=[x,y,z-.5];
      tiles[0].push(a,b,c,a,c,d);
      if(i<20&&j<8)tiles[1].push(b,[x+.5,y,z+1],[x+1,y,z+.5],b,[x+1,y,z+.5],c);
    }
    mesh('limestone',tiles[0],'dac7a8','SOLID');
    mesh('slate',tiles[1],'555555','SOLID');
    for(const z of [26.69,35.76])detail('border',23.98,.003,z,45.01,.009,z+.05,'shade');
    // Complete the stone perimeter. The grid straddles two different room tints.
    detail('stone-margin',23.86,.001,26.36,46.14,.003,36.14,'stone','SOLID');
    detail('skirting',24,.004,26.4,26.49,.175,26.517,'shade');
    detail('skirting-cap',24,.175,26.4,26.49,.212,26.538,'oak');
    detail('approach',24.36,.009,26.81,26.471,.015,28.39,'wine');
    for(const z of [26.857,28.307])detail('binding',24.38,.015,z,26.471,.018,z+.036,'trim');
    for(const x of [24.41,24.5])detail('binding',x,.015,26.893,x+.03,.018,28.307,'trim');
    // Lift the wheel out of the eye line between the gallery and the sculpture.
    const hub=(y,r=0,t=0)=>circle(35,y,31.15,r,t);
    rod(hub(6.65),hub(top),.035,'brass','chain');
    rod(hub(top-.12),hub(top),.32,'gold');
    asset(171,'CeilingLight_06','pendant',35,6.47,31.15,.76,.7,.79,'brass');
    for(let i=0;i<10;i++){
      const t=i*Math.PI/5,T=t+Math.PI/5;
      rod(hub(6.88,1.02,t),hub(6.88,1.02,T),.048);
      rod(hub(6.73,1.02,t),hub(6.73,1.02,T),.021);
      rod(hub(6.71,1.02,t),hub(6.96,1.02,t),.038,'brass');
      rod(hub(6.94,1.02,t),hub(6.99,1.02,t),.092,'brass','socket');
      if(i%2===0){
        rod(hub(7.93),hub(6.88,1.02,t),.019);
        rod(hub(6.74),hub(6.88,1.02,t),.026);
      }
      asset(172,'CeilingLight_05','candle',...hub(6.985,1.02,t),.138,.254,.138,'light');
    }
    // The source bracket's back plate is perpendicular to Z. Rotate both
    // parts together on the pier to avoid a lamp embedded in the support.
    function light(x,y,z,yaw=0,scale=1){
      const at=r=>x+r*Math.sin(yaw*Math.PI/180),depth=r=>z+r*Math.cos(yaw*Math.PI/180);
      asset(158,'Prop_WallLight_01','pendant',at(.14*scale),y,depth(.14*scale),.4*scale,.252*scale,.292*scale,'brass',yaw);
      asset(172,'CeilingLight_05','sconce',at(.225*scale),y+.23*scale,depth(.225*scale),.172*scale,.265*scale,.172*scale,'light',yaw);
    }
    // The half landing is a small sculpture gallery against the stair wall.
    const cx=30.94;
    // Keep the complete assembly inside the right gallery's projecting trim.
    detail('panelling',29.58,2.1,26.35,32.30,6.9,26.412,'walnut');
    // Actual arched field, inset wood reveal, brass moulding and keystone.
    const r=.835,spring=5.985-r,segments=20;
    detail('niche',cx-r,2.46,26.412,cx+r,spring,26.44,'green');
    const arc=(i,R,z)=>[cx+R*Math.cos(i*Math.PI/segments),spring+R*Math.sin(i*Math.PI/segments),z];
    const fan=[],trim=[];
    for(let i=0;i<segments;i++){
      const a=arc(i,r,26.44),b=arc(i+1,r,26.44);
      fan.push([cx,spring,26.44],a,b);
      const A=arc(i,r,26.51),B=arc(i+1,r,26.51),C=arc(i+1,r+.143,26.51),D=arc(i,r+.143,26.51);
      const E=arc(i,r+.143,26.412),F=arc(i+1,r+.143,26.412);
      trim.push(A,D,C,A,C,B,a,A,B,a,B,b,D,E,F,D,F,C);
      for(const R of [r,r+.143])rod(arc(i,R,26.521),arc(i+1,R,26.521),.023);
    }
    mesh('niche-arch',fan,'green');
    mesh('arch-surround',trim,'oak');
    detail('keystone',cx-.084,5.95,26.49,cx+.084,6.205,26.57,'gold');
    for(const k of [-1,1]){
      const u=cx+k*(r+.0715);
      detail('reveal',u-.0715,2.46,26.412,u+.0715,spring,26.51,'oak');
      for(const R of [r,r+.143])rod([cx+k*R,2.46,26.521],[cx+k*R,spring,26.521],.023);
      detail('impost',u-.126,spring-.075,26.5,u+.126,spring+.035,26.575,'gold');
    }
    detail('sill',cx-1.05,2.34,26.412,cx+1.05,2.46,26.543,'oak');
    for(const x of [cx-1.18,cx+1.18]){
      detail('pilaster',x-.117,2.1,26.37,x+.117,6.6,26.55,'wood');
      detail('capital',x-.158,6.59,26.37,x+.158,6.72,26.6,'gold');
      detail('fluting',x-.062,2.61,26.55,x+.062,6.48,26.57,'oak');
      light(x,4.30,26.57,0,.8);
    }
    detail('crown',29.50,6.72,26.38,32.38,6.935,26.63,'oak');
    detail('crown-gilt',29.46,6.917,26.37,32.42,6.963,26.66,'gold');
    // The foyer bust faces -Z in the source. Turn toward the upper
    // flight and west approach. Scale uniformly in the original aspect ratio.
    const scale=2.02,base=turn+1.28;
    box('plinth',30.52,turn,26.465,31.36,base,27.265,'shade','walk');
    asset(151,'Prop_Pillar_02','marble',cx,turn,26.865,.84,1.235,.8,'stone');
    detail('plinth-cap',cx-.425,base-.045,26.461,cx+.425,base,27.269,'ivory');
    asset(152,'Prop_Statue_01','statue',cx,base,26.955,.542*scale,.74*scale,.334*scale,'ivory',144);
    detail('plaque',cx-.2,2.875,27.205,cx+.2,3.026,27.251,'brass');
    detail('plaque-field',cx-.177,2.898,27.251,cx+.177,3.003,27.259,'shade');
    // A solid load-bearing pier interrupts the long view to the east yard.
    box('bridge-pier',30.46,0,31.13,31.42,3.3,32.21,'walnut','solid','SOLID');
    for(const [a,b,r,c] of [[0,.28,.1,'shade'],[.28,.36,.08,'gold'],[.36,.5,.03,'oak'],[3.13,3.21,.05,'gold'],[3.21,3.31,.09,'oak']])
      detail('pier-band',30.46-r,a,31.13-r,31.42+r,b,32.21+r,c);
    // Recessed panels on the turn and a cap meeting the sloping support.
    for(let i=0;i<3;i++){
      const x=29.75+.79*i;
      detail('turn-panel',x+.045,.22,29.33,x+.745,1.91,29.36,'wood');
      detail('turn-field',x+.097,.29,29.36,x+.693,1.84,29.38,'walnut');
    }
    for(const x of [32.14,29.74]){
      detail('frame',x-.04,.12,26.46,x+.04,1.93,29.27,'wood');
      for(let j=0;j<3;j++)detail('turn-panel',x-.05,.21,26.51+.92*j,x+.05,1.84,27.35+.92*j,'walnut');
    }
    for(let i=0;i<4;i++)box('support',30.46,3.28,31.13+i*.27,31.42,3.46+i*.175,31.4+i*.27,'walnut');
    for(const x of [30.44,31.44]){
      detail('flute',x-.028,.51,31.25,x+.028,3.13,32.09,'wood');
      for(const z of [31.29,32.05])detail('pier-gilt',x-.031,.53,z,x+.031,3.11,z+.026,'brass');
      light(x+(x<31?-.028:.028),2.1,31.64,x<31?-90:90);
    }
    for(let i=0;i<5;i++){
      const x=24+i*1.06,y=i<2?0:(i-2)*.67;
      detail('panelling',x,y,26.35,x+1.05,y+1.52,26.416,'walnut');
      detail('panel-field',x+.09,y+.11,26.416,x+.96,y+1.37,26.436,'wood');
      detail('dado',x,y+1.49,26.35,x+1.06,y+1.57,26.48,'oak');
      detail('gold-line',x,y+1.46,26.4,x+1.06,y+1.49,26.46,'gold');
    }
    light(25.21,2.34,26.35);
    light(27.18,2.94,26.35);
    // Raised panels across the upstairs wall opposite the arch.
    for(const x of [28.22,30.94,33.66,36.38,39.1]){
      const w=1.12;
      detail('gallery-field',x-w,L+.44,36.125,x+w,L+3.24,36.15,'green');
      for(const u of [x-w,x+w])detail('panel-stile',u-.034,L+.39,36.088,u+.034,L+3.29,36.125,'wood');
      for(const y of [L+.39,L+3.22])detail('panel-rail',x-w+.034,y,36.088,x+w-.034,y+.07,36.125,'wood');
      light(x,L+2.14,36.125,180);
    }
    for(const x of [27.5,32.5,37.5,42.5])detail('beam',x-.12,top-.14,28.5,x+.12,top,32.5,'walnut');
    for(const z of [28.5,32.5])detail('beam',27.5,top-.135,z-.11,42.5,top,z+.11,'wood');
  }
}
