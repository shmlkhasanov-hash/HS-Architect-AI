"use strict";
const geom=(()=>{
 const esc=s=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[k]);
 function layouts(w,d,e,t,c,min,rooms){
  if(![w,d,e,t,c,min].every(x=>Number.isFinite(x)&&x>0&&x<=200)||rooms.length<2||rooms.length>12||rooms.some(r=>!(r.area>0&&r.area<40000)))return [];
  const W=w-2*e,H=d-2*e-2*t-c;if(W<=0||H<=0)return [];
  let all=[];
  for(let m=1;m<(1<<rooms.length)-1;m+=2){
   const groups=[[],[]];rooms.forEach((r,i)=>groups[(m>>i)&1].push(r));
   let best=null;
   for(let i=10;i<=90;i++){
    const heights=[H*i/100,H*(100-i)/100],out=[];let penalty=0,valid=true;
    for(let j=0;j<2;j++){
     let g=groups[j],h=heights[j],u=W-(g.length-1)*t;
     let ws=g.map(r=>Math.max(min,r.area/h)),spare=u-ws.reduce((a,b)=>a+b,0);
     if(spare<0||h<min){valid=false;break}
     let x=e;
     g.forEach((r,k)=>{let width=ws[k]+spare/g.length;out.push({x,y:e+(j?heights[0]+c+2*t:0),w:width,h,name:r.name,area:width*h,min:r.area});
      penalty+=Math.abs(Math.log(width/h))+(width*h-r.area)/r.area*.25;x+=width+t})
    }
    if(valid&&(!best||penalty<best.penalty))best={w,d,rooms:out,pass:{x:e,y:e+heights[0]+t,w:W,h:c},penalty}
   }
   if(best)all.push(best)
  }
  return all.sort((a,b)=>a.penalty-b.penalty).slice(0,3)
 }
 function banquet(w,d,l,b,s,p,aisle,seat){
  if(![w,d,l,b,s,p,aisle,seat].every(x=>Number.isFinite(x)&&x>0&&x<500)||s<.25||seat<.3)return null;
  const side=Math.floor(l/seat);if(!side)return null;
  let best=null;
  for(const flip of [false,true]){
   const dx=flip?b+2*s:l,dy=flip?l:b+2*s;
   let nx=Math.max(0,Math.floor((w-2*p+aisle)/(dx+aisle))),ny=Math.max(0,Math.floor((d-2*p+aisle)/(dy+aisle)));
   if(nx*ny>500||nx*ny*side>2000)return null;
   if(best&&best.items.length>=nx*ny)continue;
   let items=[];
   for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
    let x=(w-nx*dx-(nx-1)*aisle)/2+i*(dx+aisle),y=(d-ny*dy-(ny-1)*aisle)/2+j*(dy+aisle);
    items.push({x,y,w:dx,h:dy,flip})
   }
   best={w,d,items,side,seat,s,l,b,count:items.length*side*2}
  }
  return best
 }
 function drawing(plan){
  let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+plan.w+' '+plan.d+'">';
  const rect=(r,color)=>{svg+='<rect x="'+r.x+'" y="'+r.y+'" width="'+r.w+'" height="'+r.h+'" fill="'+color+'"/>'};
  rect({x:0,y:0,w:plan.w,h:plan.d},plan.rooms?'#213f36':'#e6eee9');
  if(plan.rooms){
   rect(plan.pass,'#d1e7d8');
   plan.rooms.forEach(r=>{
    rect(r,'#fafbf8');let fs=Math.min(.42,r.w/(r.name.length*.67+1),r.h/4);
    const label=(s,y)=>{svg+='<text text-anchor="middle" fill="#1d4034" font-family="Arial" font-size="'+fs+'" x="'+(r.x+r.w/2)+'" y="'+y+'">'+esc(s)+'</text>'};
    label(r.name,r.y+r.h/2-fs*.15);label(r.area.toFixed(1)+' m²',r.y+r.h/2+fs*1.1);
   })
  }else{
   const {s,b,l,side}=plan;
   plan.items.forEach(v=>{
    const box=(x,y,w,h,col)=>rect(v.flip?{x:v.x+y,y:v.y+x,w:h,h:w}:{x:v.x+x,y:v.y+y,w,h},col);
    box(0,s,l,b,'#235942');
    for(let k=0;k<side;k++)for(let y of [0,s+b])box((k+.1)*l/side,y,.8*l/side,.95*s,'#88ad97')
   })
  }
  return svg+'</svg>'
 }
 function overlap(a,b){return ['x','y','z'].every(k=>Math.min(a[k+'Max'],b[k+'Max'])-Math.max(a[k+'Min'],b[k+'Min'])>1e-6)}
 function mask(a,b){
  let removed=0,added=0,union=0;
  const white=(buf,i)=>buf[i+3]>=128&&(buf[i]+buf[i+1]+buf[i+2])>=384;
  for(let i=0;i<a.length;i+=4){let x=white(a,i),y=white(b,i);if(x||y)union++;if(x&&!y)removed++;if(y&&!x)added++;
   let rgb=x==y?(x?[150,164,157]:[24,33,30]):(x?[248,91,63]:[68,226,154]);a[i]=rgb[0];a[i+1]=rgb[1];a[i+2]=rgb[2];a[i+3]=255
  }return {added,removed,union}
 }
 function polygon(points){
  if(points.length<3||points.length>300||points.some(v=>v.length!==2||v.some(x=>!Number.isFinite(x)||Math.abs(x)>1e6)))throw Error("XY · 3–300");
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const edges=points.map((p,i)=>[p,points[(i+1)%points.length]]);
  let signed=0,perimeter=0,lengths=[];
  for(let i=0;i<edges.length;i++){
   let [a,b]=edges[i],len=Math.hypot(a[0]-b[0],a[1]-b[1]);if(len<1e-6)throw Error("Duplicate point");
   let c=edges[(i+1)%edges.length][1];
   if(Math.abs(cross(a,b,c))<1e-10&&(a[0]-b[0])*(c[0]-b[0])+(a[1]-b[1])*(c[1]-b[1])>0)throw Error("Overlap");
   perimeter+=len;lengths.push(len);signed+=cross(points[0],a,b);
   for(let j=i+2;j<edges.length;j++){
    if(!i&&j===edges.length-1)continue;
    let [u,v]=edges[j];
    if([0,1].some(k=>Math.max(a[k],b[k])<Math.min(u[k],v[k])||Math.max(u[k],v[k])<Math.min(a[k],b[k])))continue;
    if(cross(a,b,u)*cross(a,b,v)<=0&&cross(u,v,a)*cross(u,v,b)<=0)throw Error("Self-intersection");
   }
  }
  if(Math.abs(signed)<1e-8)throw Error("Area = 0");
  return {points,area:Math.abs(signed)/2,perimeter,lengths}
 }
 return {layouts,banquet,drawing,overlap,mask,polygon}
})();
if(typeof module!=="undefined")module.exports=geom;
