// Aeropuertos con pistas, rodajes y plataformas reales de OpenStreetMap
S.Airport={
 // Pista más larga a menos de `radius` metros, de la base incluida en el juego (no depende de internet)
 local(lat,lon,radius=8000){
  const k=111320,c=Math.cos(lat*Math.PI/180),near=[];let best=null;
  for(const[a,b,d,e,w,ref]of S.runways){const la=(a+d)/2,lo=(b+e)/2,dist=Math.hypot((la-lat)*k,(lo-lon)*k*c);if(dist>radius)continue;
   let p={lat:a,lon:b},q={lat:d,lon:e};if(q.lat<p.lat)[p,q]=[q,p];
   const x=(q.lon-p.lon)*k*c,n=(q.lat-p.lat)*k,len=Math.hypot(x,n);if(len<400)continue;
   near.push({tags:{aeroway:'runway',width:String(w),ref},geometry:[p,q]});
   if(!best||len>best.len)best={len,h:Math.atan2(x,n),w,ref,lat:la,lon:lo};}
  if(best)best.ways=near;return best;},
 // Destino sin pista cerca: el aeropuerto con pista larga más próximo
 nearest(lat,lon){for(const r of[8000,25000,60000,150000]){const a=this.local(lat,lon,r);if(a&&a.len>1200)return a;}return null;},
 // Primero la base incluida; OpenStreetMap solo para sitios que no estén en ella
 async find(lat,lon){
  const own=this.local(lat,lon);if(own)return own;
  try{
  const q=`[out:json][timeout:10];way(around:5000,${lat},${lon})[aeroway~"^(runway|taxiway|apron)$"];out tags geom;`;
  const d=await(await fetch(S.config.buildings,{method:'POST',body:new URLSearchParams({data:q}),signal:AbortSignal.timeout(10000)})).json();
  const refs={};d.elements.forEach((w,i)=>{if(w.tags.aeroway==='runway'){const r=refs[w.tags.ref||i]||(refs[w.tags.ref||i]={pts:[],w:parseFloat(w.tags.width)||45,ref:w.tags.ref||''});r.pts.push(...w.geometry);}});
  let best=null;for(const r of Object.values(refs))for(const a of r.pts)for(const b of r.pts){
   const e=(b.lon-a.lon)*111320*Math.cos(a.lat*Math.PI/180),n=(b.lat-a.lat)*111320,len=Math.hypot(e,n);
   if(n>=0&&len>400&&(!best||len>best.len))best={len,h:Math.atan2(e,n),w:r.w,ref:r.ref,lat:(a.lat+b.lat)/2,lon:(a.lon+b.lon)/2};}
  if(best)best.ways=d.elements;return best;}catch(e){return null;}},
 draw(terrain,ap){const T=THREE,g=new T.Group(),buf={},lights=[];
  const tri=(c,...v)=>(buf[c]||(buf[c]=[])).push(...v.flat());
  const at=(x,z,h)=>[x,terrain.height(x,z)+h,z];
  function ribbon(c,a,b,w,h,off=0){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(!l)return;const nx=-dz/l,nz=dx/l,n=Math.ceil(l/80);
   const pt=(t,s)=>at(a[0]+dx*t+nx*(off+s*w/2),a[1]+dz*t+nz*(off+s*w/2),h);
   for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n;tri(c,pt(t,-1),pt(t,1),pt(u,-1),pt(u,-1),pt(t,1),pt(u,1));}}
  for(const way of ap.ways){const k=way.tags.aeroway,p=way.geometry.map(q=>terrain.local(q.lat,q.lon));
   if(k==='apron'){const v=p.map(q=>new T.Vector2(...q));for(const f of T.ShapeUtils.triangulateShape(v,[]))tri(0x6b6e72,...f.map(i=>at(v[i].x,v[i].y,.2)));continue;}
   const run=k==='runway',w=parseFloat(way.tags.width)||(run?45:18);
   for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
    ribbon(run?0x2f3236:0x55585c,a,b,w,run?.4:.3);if(!run){ribbon(0xe8b923,a,b,.5,.45);continue;}
    const P=m=>[a[0]+(b[0]-a[0])*m/l,a[1]+(b[1]-a[1])*m/l];
    for(let m=0;m<l-30;m+=60)ribbon(0xeeeeee,P(m),P(m+30),1,.5);
    for(const s of[-1,1]){ribbon(0xeeeeee,a,b,.9,.5,s*(w/2-1.5));
     for(let m=0;m<l;m+=60){const q=P(m),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;lights.push(...at(q[0]+nx*s*w/2,q[1]+nz*s*w/2,1));}}}}
  // umbrales y números de pista
  const d=[Math.sin(ap.h),-Math.cos(ap.h)],o=terrain.local(ap.lat,ap.lon),E=m=>[o[0]+d[0]*m,o[1]+d[1]*m],names=ap.ref.split('/');
  for(const e of[-1,1]){const end=e*ap.len/2;for(let x=-ap.w/2+4;x<ap.w/2-3;x+=4)ribbon(0xeeeeee,E(end-e*8),E(end-e*38),1.8,.55,x);
   const deg=((ap.h*180/Math.PI+(e<0?0:180))%360+360)%360,num=String(Math.round(deg/10)||36).padStart(2,'0');
   const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');c.fillStyle='#fff';c.font='bold 80px sans-serif';c.textAlign='center';c.fillText(names.find(n=>n.startsWith(num))||num,64,92);
   const m=new T.Mesh(new T.PlaneGeometry(24,30).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true}));
   m.position.set(...at(...E(end-e*62),.6));m.rotation.y=-ap.h+(e>0?Math.PI:0);g.add(m);}
  for(const[c,v]of Object.entries(buf)){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals();
   g.add(new T.Mesh(geo,new T.MeshLambertMaterial({color:+c,side:T.DoubleSide})));}
  const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(lights,3));g.add(new T.Points(lg,new T.PointsMaterial({color:0xffe9a0,size:3,sizeAttenuation:false})));
  terrain.anchor(g);}
};
