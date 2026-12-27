// Pista real desde OpenStreetMap: eje, longitud y ancho
S.Runway={
 async find(lat,lon){try{
  const q=`[out:json][timeout:20];way(around:4000,${lat},${lon})[aeroway=runway];out tags geom;`;
  const d=await(await fetch(S.config.buildings,{method:'POST',body:new URLSearchParams({data:q}),signal:AbortSignal.timeout(15000)})).json();
  let best=null;for(const w of d.elements){const a=w.geometry[0],b=w.geometry[w.geometry.length-1];
   const e=(b.lon-a.lon)*111320*Math.cos(a.lat*Math.PI/180),n=(b.lat-a.lat)*111320,len=Math.hypot(e,n);
   if(len>400&&(!best||len>best.len))best={len,h:Math.atan2(e,n),w:parseFloat(w.tags.width)||45,lat:(a.lat+b.lat)/2,lon:(a.lon+b.lon)/2,ref:w.tags.ref||''};}
  return best;}catch(e){return null;}},
 draw(scene,r,y){const T=THREE,g=new T.Group();
  const box=(w,l,c,z,h)=>{const m=new T.Mesh(new T.BoxGeometry(w,.1,l),new T.MeshStandardMaterial({color:c,roughness:.9}));m.position.set(0,h,z);m.receiveShadow=true;g.add(m);};
  box(r.w,r.len,0x34383d,0,-.05);for(let z=-r.len/2+60;z<r.len/2-60;z+=60)box(1,30,0xeeeeee,z,.03);
  for(const e of[-1,1])for(let x=-r.w/2+3;x<r.w/2-2;x+=4)box(1.8,30,0xeeeeee,e*(r.len/2-25),.03);
  g.position.y=y;g.rotation.y=-r.h;scene.add(g);}
};
