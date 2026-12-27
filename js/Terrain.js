S.Terrain=async function(scene,lat,lon,maxZ,axis={h:0,len:1800},dest){
 const T=THREE,cfg=S.config,clamp=S.Physics.clamp,C=40075016,latOf=y=>Math.atan(Math.sinh(Math.PI*(1-2*y)))*180/Math.PI;
 const merc=(la,lo)=>[(lo+180)/360,(1-Math.asinh(Math.tan(la*Math.PI/180))/Math.PI)/2],[Xi,Yi]=merc(lat,lon),Wi=C*Math.cos(lat*Math.PI/180),anchored=new Set();
 let X0=Xi,Y0=Yi,W=Wi;const wrap=d=>d-Math.round(d);
 const place=o=>{const f=o.userData.f,k=W/f[2];o.scale.set(k,1,k);o.position.x=wrap(f[0]-X0)*W+o.userData.p[0]*k;o.position.z=(f[1]-Y0)*W+o.userData.p[1]*k;};
 const anchor=o=>{o.userData.f=[X0,Y0,W];o.userData.p=[o.position.x,o.position.z];anchored.add(o);place(o);scene.add(o);};
 const tiles=new Map(),cache=new Map(),queue=[],camXZ={value:new T.Vector2()};let busy=0,frame=0,base=0,last=performance.now(),dt=0;
 const url=(u,z,x,y)=>u.replace('{z}',z).replace('{x}',((x%2**z)+2**z)%2**z).replace('{y}',y);
 function img(src){let p=cache.get(src);if(p)return p;
  p=new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=no;i.src=src;setTimeout(no,15000);});
  cache.set(src,p);p.catch(()=>cache.delete(src));if(cache.size>(matchMedia('(pointer:coarse)').matches?60:150))cache.delete(cache.keys().next().value);return p;}
 async function dem(z,x,y){const i=await img(url(cfg.elevation,z,x,y)),c=document.createElement('canvas');c.width=c.height=256;
  const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);const d=g.getImageData(0,0,256,256).data,h=new Float32Array(65536);c.width=c.height=0;
  for(let k=0;k<65536;k++)h[k]=Math.max(0,d[k*4]*256+d[k*4+1]+d[k*4+2]/256-32768);return h;}
 const sample=(h,u,v)=>{const x=clamp(u,0,1)*255,y=clamp(v,0,1)*255,i=x|0,j=y|0,a=x-i,b=y-j,i1=Math.min(255,i+1),j1=Math.min(255,j+1);
  return (h[j*256+i]*(1-a)+h[j*256+i1]*a)*(1-b)+(h[j1*256+i]*(1-a)+h[j1*256+i1]*a)*b;};
 const small=h=>{const o=new Float32Array(1089);for(let j=0;j<33;j++)for(let i=0;i<33;i++)o[j*33+i]=sample(h,i/32,j/32);return o;};
 const at=(o,u,v)=>{const x=clamp(u,0,1)*32,y=clamp(v,0,1)*32,i=Math.min(31,x|0),j=Math.min(31,y|0),a=x-i,b=y-j,k=j*33+i;return (o[k]*(1-a)+o[k+1]*a)*(1-b)+(o[k+33]*(1-a)+o[k+34]*a)*b;};
 const sh=Math.sin(axis.h),ch=Math.cos(axis.h),zone0=(x,z)=>clamp(Math.max(Math.abs(x*ch+z*sh)-900,Math.abs(x*sh-z*ch)-axis.len/2-300,0)/600,0,1),zone=(x,z)=>zone0(wrap(X0+x/W-Xi)*Wi,(Y0+z/W-Yi)*Wi),extra=[],flat=(h,x,z)=>{h=base+(h-base)*zone(x,z);for(const e of extra){const k=e.k(x,z);if(k<1)h=e.base+(h-e.base)*k;}return h;},isF=(x,z)=>zone(x,z)===0||extra.some(e=>e.k(x,z)===0);
 let destBase;
 {const n=2**13,fx=X0*n,fy=Y0*n;base=sample(await dem(13,fx|0,fy|0),fx%1,fy%1);await img(url(cfg.imagery,13,fx|0,fy|0));}
 if(dest){const[X,Y]=merc(dest.lat,dest.lon),n=2**13,Wd=C*Math.cos(dest.lat*Math.PI/180),h=dest.h||0,len=dest.len||600;
  destBase=sample(await dem(13,X*n|0,Y*n|0),X*n%1,Y*n%1);
  extra.push({base:destBase,k:(x,z)=>{const a=wrap(X0+x/W-X)*Wd,b=(Y0+z/W-Y)*Wd;return clamp(Math.max(Math.abs(a*Math.cos(h)+b*Math.sin(h))-300,Math.abs(a*Math.sin(h)-b*Math.cos(h))-len/2-300,0)/600,0,1);}});}
 function material(t){const tex=new T.Texture(t.img);tex.anisotropy=8;tex.needsUpdate=true;
  const par=t.par&&t.par.mesh,u={camXZ,fade:{value:par?0:1},pmap:{value:par?t.par.mesh.material.map:tex},off:{value:new T.Vector2((t.x&1)*.5,(1-(t.y&1))*.5)}};
  const m=new T.MeshLambertMaterial({map:tex});m.userData=u;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
   s.vertexShader='uniform vec2 camXZ;\n'+s.vertexShader.replace('#include <project_vertex>','vec4 wp=modelMatrix*vec4(transformed,1.);vec2 dd=wp.xz-camXZ;wp.y-=dot(dd,dd)/12742000.;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;');
   s.fragmentShader='uniform sampler2D pmap;uniform vec2 off;uniform float fade;\n'+s.fragmentShader.replace('#include <map_fragment>','vec4 tc=texture2D(map,vUv);vec2 e=vec2(1./256.,0.);vec3 blur=(texture2D(map,vUv+e.xy).rgb+texture2D(map,vUv-e.xy).rgb+texture2D(map,vUv+e.yx).rgb+texture2D(map,vUv-e.yx).rgb)*.25;tc.rgb=clamp((tc.rgb+(tc.rgb-blur)*.6-.5)*1.08+.5,0.,1.);diffuseColor*=mix(texture2D(pmap,vUv*.5+off),tc,fade);');};
  return m;}
 const source=t=>{if(t.z<13)return cfg.imagery;const n=2**t.z,r=cfg.regionFor(latOf((t.y+.5)/n),(t.x+.5)/n*360-180);return r&&t.z<=r.max?r.url:cfg.hd||cfg.imagery;};
 async function load(t){busy++;try{
   const [h,i]=await Promise.all([dem(Math.min(t.z,15),t.x>>Math.max(0,t.z-15),t.y>>Math.max(0,t.z-15)).then(h=>{const k=2**Math.max(0,t.z-15);if(k===1)return h;const o=new Float32Array(65536);for(let j=0;j<65536;j++)o[j]=sample(h,(t.x%k+(j%256)/255)/k,(t.y%k+(j>>8)/255)/k);return o;}),img(url(source(t),t.z,t.x,t.y)).catch(()=>img(url(cfg.imagery,Math.min(t.z,14),t.x>>Math.max(0,t.z-14),t.y>>Math.max(0,t.z-14))))]);
   const n=2**t.z,s=W/n,x0=(t.x/n-X0)*W,z0=(t.y/n-Y0)*W,g=new T.PlaneGeometry(1,1,34,34),p=g.attributes.position,uv=g.attributes.uv,edge=[];
   for(let k=0;k<p.count;k++){const c=k%35,r=k/35|0,u=clamp((c-1)/32,0,1),v=clamp((r-1)/32,0,1),x=x0+u*s,z=z0+v*s;
    p.setXYZ(k,x,flat(sample(h,u,v),x,z)-(isF(x,z)?.6:0),z);uv.setXY(k,u,1-v);if(c%34===0||r%34===0)edge.push([k,clamp(r,1,33)*35+clamp(c,1,33)]);}
   g.computeVertexNormals();const nr=g.attributes.normal;
   for(const[k,j]of edge){nr.setXYZ(k,nr.getX(j),nr.getY(j),nr.getZ(j));p.setY(k,p.getY(k)-s*.02);}
   t.img=i;t.h=small(h);t.lo=Math.min(...t.h,base);t.hi=Math.max(...t.h,base);t.mesh=new T.Mesh(g,material(t));t.mesh.visible=false;t.mesh.frustumCulled=t.z>10;anchor(t.mesh);
  }catch(e){t.tries=(t.tries||0)+1;t.retry=performance.now()+2000*2**Math.min(t.tries,5);t.queued=false;}busy--;}
 function get(z,x,y,d,par){const k=z+'/'+x+'/'+y;let t=tiles.get(k);if(!t)tiles.set(k,t={z,x,y,par});t.used=frame;t.d=d+z*10;
  if(!t.mesh&&!t.queued&&!(t.retry>performance.now())){t.queued=true;queue.push(t);}return t;}
 const dist=(z,x,y,p)=>{const n=2**z,s=W/n,x0=(x/n-X0)*W,z0=(y/n-Y0)*W;return Math.hypot(Math.max(x0-p[0],0,p[0]-x0-s),Math.max(z0-p[2],0,p[2]-z0-s),Math.max(0,p[1]-base));};
 const phone=matchMedia('(pointer:coarse)').matches,eye=new T.PerspectiveCamera(),frustum=new T.Frustum(),vp=new T.Matrix4(),box=new T.Box3();
 function seen(t,p){const n=2**t.z,s=W/n,x=(t.x/n-X0)*W,z=(t.y/n-Y0)*W,dx=Math.max(x-p[0],0,p[0]-x-s),dz=Math.max(z-p[2],0,p[2]-z-s),d=Math.hypot(dx,dz);
  if(d<500)return true;const far=Math.hypot(Math.abs(x+s/2-p[0])+s/2,Math.abs(z+s/2-p[2])+s/2),lo=t.lo??t.par?.lo??base-500,hi=t.hi??t.par?.hi??base+3000;
  box.min.set(x,lo-far*far/12742000-s*.03-50,z);box.max.set(x+s,hi-d*d/12742000+100,z+s);return frustum.intersectsBox(box);}
 function visit(t,p){const s=W/2**t.z,view=seen(t,p);
  if(view&&t.z<maxZ&&dist(t.z,t.x,t.y,p)<Math.max(s*(t.split?2.1:1.7),Math.min(s*3.5,3500))){const kids=[0,1,2,3].map(i=>{const x=t.x*2+i%2,y=t.y*2+(i>>1);return get(t.z+1,x,y,dist(t.z+1,x,y,p),t);});
   if(kids.every(k=>k.mesh)){t.split=true;kids.forEach(k=>visit(k,p));return;}}
  t.split=false;if(t.mesh){t.mesh.visible=view;const f=t.mesh.material.userData.fade;f.value=Math.min(1,f.value+dt);if(f.value===1&&t.par){const m=t.mesh.material;m.userData.pmap.value=m.map;t.par=null;}}}
 // nunca se suelta un mosaico visible; los ocultos, del más antiguo al más nuevo
 const MAX=matchMedia('(pointer:coarse)').matches?220:450,drop=(k,t)=>{tiles.forEach(c=>{if(c.par===t){if(c.mesh){const u=c.mesh.material.userData;u.pmap.value=c.mesh.material.map;u.fade.value=1;}c.par=null;}});scene.remove(t.mesh);anchored.delete(t.mesh);t.mesh.geometry.dispose();t.mesh.material.map.dispose();t.mesh.material.dispose();t.mesh=null;t.img=t.h=null;tiles.delete(k);};
 const move=(x,y)=>{X0=((x%1)+1)%1;Y0=y;W=C*Math.cos(latOf(y)*Math.PI/180);anchored.forEach(place);};
 const api={base,anchor,release(o){anchored.delete(o);scene.remove(o);},
  geo:(x,z)=>[latOf(Y0+z/W),((X0+x/W)%1+1)%1*360-180],
  rebase(x,z){move(X0+x/W,Y0+z/W);},restart(){move(Xi,Yi);},isFlat:isF,destBase,pending:()=>queue.length+busy,
  local(la,lo){const[x,y]=merc(la,lo);return[wrap(x-X0)*W,(y-Y0)*W];},
  update(p,v,cam){frame++;cam.updateMatrixWorld();eye.copy(cam);eye.fov=Math.min(120,cam.fov+25);eye.aspect=cam.aspect*1.15;eye.updateProjectionMatrix();eye.updateMatrixWorld();frustum.setFromProjectionMatrix(vp.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));const now=performance.now();dt=Math.min(.1,(now-last)/1000);last=now;camXZ.value.set(p[0],p[2]);
   tiles.forEach(t=>t.mesh&&(t.mesh.visible=false));
   const a=[p[0]+v[0]*8,p[1],p[2]+v[2]*8],n=128,cx=Math.floor((X0+p[0]/W)*n),cy=Math.floor((Y0+p[2]/W)*n);
   for(let i=-2;i<3;i++)for(let j=-2;j<3;j++){const t=get(7,cx+i,cy+j,dist(7,cx+i,cy+j,p));if(t.mesh)visit(t,a);}
   for(let i=queue.length-1;i>=0;i--)if(frame-queue[i].used>60){queue[i].queued=false;queue.splice(i,1);}
   queue.sort((a,b)=>a.d-b.d);while(busy<(phone?4:8)&&queue.length)load(queue.shift());
   if(frame%30===0){const old=[];tiles.forEach((t,k)=>{if(t.mesh&&frame-t.used>2)old.push([k,t]);});old.sort((a,b)=>a[1].used-b[1].used);
    let total=0;tiles.forEach(t=>t.mesh&&total++);
    for(const[k,t]of old){if(total<=MAX&&frame-t.used<=240)break;drop(k,t);total--;}}},
  height(x,z){for(let l=maxZ;l>=7;l--){const n=2**l,fx=(X0+x/W)*n,fy=(Y0+z/W)*n,t=tiles.get(l+'/'+(fx|0)+'/'+(fy|0));if(t&&t.h)return flat(at(t.h,fx%1,fy%1),x,z);}return base;}};
 return api;
};
