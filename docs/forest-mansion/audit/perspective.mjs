import { PNG } from 'pngjs';
const colors = {
  'stair-screen':'886244','pale-pier':'f4e8d0','pier-0':'c98e51','pier-1':'ca9055',C1:'d2dce4',C2:'7d3040',
  'rail':'744d39','rail-kerb':'a48366','cover-low':'52857e','cover-display':'346467',
  'cover-tall':'3c6466',stair:'dc8550',floor:'d9d4c8',wall:'cec2ac','wall-post':'c0b499',
  'outer-wall':'b6c1c5',roof:'e9e4d9','door-leaf':'87604c',glass:'98deef',ground:'c9d3be'
};
export function render(world, eye, aim, W, H) {
  const img = new PNG({width:W,height:H});
  const angle = Math.atan2(aim[2]-eye.z,aim[0]-eye.x);
  const pitch = Math.atan2(aim[1]-eye.y,Math.hypot(aim[0]-eye.x,aim[2]-eye.z));
  const c = Math.cos(angle),s = Math.sin(angle),cp = Math.cos(pitch),sp = Math.sin(pitch);
  const f = W/2/Math.tan(42*Math.PI/180);
  const range = new Float32Array(W*H);
  for (let j=0;j<H;j++) for (let i=0;i<W;i++) {
    const u=(i+0.5-W/2)/f,v=(H/2-j-0.5)/f,len=Math.hypot(u,v,1);
    const dir={x:(c*(cp-v*sp)-s*u)/len,y:(sp+v*cp)/len,z:(s*(cp-v*sp)+c*u)/len};
    const h = world.shots.first(eye,dir,65);
    const name = h ? world.header.items[h.item]?.name : 'sky';
    const col = parseInt(colors[name] || (h?'586472':'a6d8ef'),16);
    const k = j*W+i;
    range[k]=h?.t??65;
    const edge = (i && Math.abs(range[k-1]-range[k])>0.35) || (j && Math.abs(range[k-W]-range[k])>0.35);
    let light = h ? 0.8+0.19*h.ny-0.08*h.nx+0.07*h.nz : 1;
    if (name==='glass') light=1.04;
    if (name==='floor' && h.ny>0 && (Math.abs(h.x/2.5-Math.round(h.x/2.5))<0.006 ||
      Math.abs(h.z/2.5-Math.round(h.z/2.5))<0.006)) light*=0.91;
    if (edge) light*=0.68;
    const fog=Math.min(0.55,range[k]/55);
    for (let a=0;a<3;a++) img.data[k*4+a]=Math.min(255,Math.round(((col>>(16-a*8))&255)*light*(1-fog)+[197,211,224][a]*fog));
    img.data[4*k+3]=255;
  }
  return img;
}

