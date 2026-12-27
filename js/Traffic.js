// Coches sobre calles reales de OpenStreetMap
S.Traffic=function(scene){
 const T=THREE,N=90,mesh=new T.InstancedMesh(new T.BoxGeometry(1.9,1.4,4.3),new T.MeshLambertMaterial(),N),o=new T.Object3D(),col=new T.Color();
 for(let i=0;i<N;i++)mesh.setColorAt(i,col.set(['#e8e8e8','#222831','#b32b2b','#2456a8','#d9a514','#8a9096'][i%6]));
 mesh.frustumCulled=false;mesh.count=0;scene.add(mesh);
 let ways=[],cars=[],center=null,busy=false,next=0,origin='';
 function project(t){ways.forEach(w=>{w.pts=w.geo.map(q=>{const[x,z]=t.local(q.lat,q.lon);return[x,t.height(x,z),z];});});}
 return{update(t,s,dt){
  if(s.p[1]-t.height(s.p[0],s.p[2])>900){mesh.count=0;return;}
  const[la,lo]=t.geo(s.p[0],s.p[2]);
  if(!busy&&performance.now()>next&&(!center||Math.hypot(la-center[0],lo-center[1])>.006)){busy=true;next=performance.now()+8000;
   const q=`[out:json][timeout:20];way(around:900,${la},${lo})[highway~"^(motorway|trunk|primary|secondary|tertiary)$"];out tags geom 150;`;
   fetch(S.config.buildings,{method:'POST',body:new URLSearchParams({data:q})}).then(r=>r.json()).then(d=>{center=[la,lo];origin='';
    ways=d.elements.filter(e=>e.geometry.length>1).map(e=>({geo:e.geometry,one:e.tags.oneway==='yes'}));
    cars=ways.length?Array.from({length:Math.floor(N*(.4+Math.random()*.6))},(_,i)=>{const w=ways[i%ways.length];return{w,i:Math.floor(Math.random()*(w.geo.length-1)),f:Math.random(),dir:w.one||i%2?1:-1,v:8+Math.random()*10};}):[];
   }).catch(()=>next=performance.now()+30000).finally(()=>busy=false);}
  const key=t.geo(0,0).join();if(key!==origin){origin=key;project(t);}
  cars.forEach((c,n)=>{const p=c.w.pts,a=p[c.i],b=p[c.i+1],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1;
   c.f+=c.dir*c.v*dt/l;if(c.f>1||c.f<0){const step=c.f>1?1:-1;c.i+=step;c.f=step>0?0:1;if(c.i<0||c.i>p.length-2){c.i=c.dir>0?0:p.length-2;}}
   const side=c.w.one?0:c.dir*2.5;
   o.position.set(a[0]+dx*c.f-dz/l*side,a[1]+(b[1]-a[1])*c.f+1,a[2]+dz*c.f+dx/l*side);o.rotation.y=Math.atan2(dx,dz);o.updateMatrix();mesh.setMatrixAt(n,o.matrix);});
  mesh.count=cars.length;mesh.instanceMatrix.needsUpdate=true;}};
};
