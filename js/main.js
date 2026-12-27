(function(){
 const T=THREE,$=id=>document.getElementById(id);
 const ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',logarithmicDepthBuffer:true});
 ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.15;document.body.prepend(ren.domElement);
 ren.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();ren.setAnimationLoop(null);$('radio').textContent='La tarjeta gráfica se quedó sin memoria. Recarga la página y cierra otras pestañas o baja la calidad.';});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.5,500000),dir=new T.Vector3(.5,.55,-.65).normalize();
 const hemi=new T.HemisphereLight(0xcfe6ff,0x40502f,.7);scene.add(hemi);
 const sun=new T.DirectionalLight(0xfff1d6,1.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;
 Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,far:400});scene.add(sun,sun.target);
 const world=new T.Group();scene.add(world);S.World(world);
 let spec=S.fleet[0],plane=S.Aircraft(scene,ren),clouds=S.Clouds(scene,ren),wx=S.Weather(scene,clouds,sun),sky=S.Sky(scene,dir),view=S.Camera(cam),ui=S.Interface();
 plane.group.traverse(o=>o.renderOrder=2);
 S.fleet.forEach((a,i)=>$('plane').append(new Option(a.n,i)));$('home').onclick=()=>location.reload();
 const traffic=S.Traffic(scene);let nav=null,autop=false;
 let career=null,flight=null;let time=0;function setTime(i){time=i;const t=S.times[i];dir.set(...t.d).normalize();sun.color.set(t.c);hemi.intensity=t.h;sky.u.dusk.value=t.dusk;sky.u.night.value=t.night;clouds.u.sun.value.copy(dir);clouds.u.tint.value.set(t.t);}
 S.times.forEach((t,i)=>$('time').append(new Option(t.n,i)));
 const labels=S.Labels(cam),sel=S.Map(),city=S.Buildings();S.Career.menu(sel);
 try{$('key').value=localStorage.getItem('mt')||'';}catch(e){}let built=false,rw=null;
 const comp=new T.EffectComposer(ren,new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture()}));
 comp.renderTarget1.samples=0;comp.renderTarget1.depthBuffer=false;comp.renderTarget1.depthTexture=null;
 comp.addPass(new T.RenderPass(scene,cam));const ao=S.AO(cam);comp.addPass(ao);const bloom=new T.UnrealBloomPass(new T.Vector2(256,256),.35,.4,.92);comp.addPass(bloom);const rays=S.Rays(dir);comp.addPass(rays);
 let ratio=1.5,quality=0,scale=1,frames=0,mark=performance.now();const resize=()=>{ren.setPixelRatio(Math.min(devicePixelRatio,ratio)*scale);ren.setSize(innerWidth,innerHeight);comp.setPixelRatio(ren.getPixelRatio());comp.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();};
 addEventListener('resize',resize);resize();
 let s=S.Physics.create(),running=false,terrain=null,audio=null,air=0,last=performance.now();
 const fogFar=()=>{if(terrain)scene.fog.far*=5;};
 function reset(){autop=false;if(terrain)terrain.restart();s=S.Physics.create();const b=terrain?terrain.base:0;s.a=spec;s.p[1]=b+spec.h;
  if(!air&&rw){const a=60-rw.len/2;s.p[0]=Math.sin(rw.h)*a;s.p[2]=-Math.cos(rw.h)*a;s.q=[0,Math.sin(-rw.h/2),0,Math.cos(rw.h/2)];}
  if(air){s.p=[0,b+1500,4000];s.v=[0,0,-spec.vr*1.5];s.ground=false;s.thr=.7;}ctl.reset(s.thr);}
 const ctl=S.Controls((a,x,y)=>{if(a==='flaps')s.flaps=1-s.flaps;else if(a==='clouds')clouds.on=!clouds.on;else if(a==='time')setTime((time+1)%S.times.length);else if(a==='radio'){if(nav)nav.radio();}else if(a==='ap'){if(!nav&&terrain&&rw&&!sel.to&&!spec.heli)nav=S.Nav(scene,terrain,Object.assign({},rw,{n:sel.from.n,ways:null}),spec);const why=spec.heli?'El piloto automático es solo para aviones':!nav?'Elige un destino para usar el piloto automático':!nav.lands?'El destino no tiene pista: no puedo aterrizar ahí':'';
  autop=!why&&!autop;s.ap=null;if(!autop)ctl.reset(s.thr);$('radio').textContent=why||'Piloto automático '+(autop?'activado':'desactivado');}else if(a==='cam')view.next(s.p);else if(a==='wx'){wx.next();fogFar();}else if(a==='look')view.look(x,y);else if(a==='reset')reset();});
 $('glb').onchange=async e=>{const f=e.target.files[0];if(!f)return;
  new T.GLTFLoader().parse(await f.arrayBuffer(),'',g=>{const m=g.scene,box=new T.Box3().setFromObject(m),sz=box.getSize(new T.Vector3()),k=11/Math.max(sz.x,sz.z);
   m.scale.setScalar(k);m.position.copy(box.getCenter(new T.Vector3())).multiplyScalar(-k);m.traverse(o=>{o.castShadow=true;o.renderOrder=2;});
   plane.group.clear();plane.group.add(m);$('note').textContent='Modelo cargado';},()=>$('note').textContent='No se pudo leer el GLB');};
 $('go').onclick=async e=>{e.target.disabled=true;
  const type=+$('plane').value;spec=Object.assign({},S.fleet[type],type===5?{color:S.Career.color}:{});S.camDist=spec.dist;if(type){scene.remove(plane.group);plane=S.build(scene,spec);}audio=audio||S.Audio();
  const q=+$('quality').value,alt=+$('start').value;let{lat,lon}=sel.from;
  const key=$('key').value.trim()||S.config.maptilerKey;S.config.hd=key?'https://api.maptiler.com/tiles/satellite-v2/{z}/{x}/{y}.jpg?key='+encodeURIComponent(key):'';try{localStorage.setItem('mt',key);}catch(e){}
  $('note').textContent='Buscando pista…';rw=await S.Airport.find(lat,lon);if(rw){lat=rw.lat;lon=rw.lon;}quality=q;ratio=[1.5,1.75,2][q];sun.castShadow=q>0;clouds.mat.defines.STEPS=[14,22,32][q];clouds.res=[.28,.38,.5][q];clouds.mat.needsUpdate=true;resize();
  $('note').textContent='Preparando destino…';let to=null;if(sel.to){const r=await S.Airport.find(sel.to.lat,sel.to.lon)||S.Airport.nearest(sel.to.lat,sel.to.lon);to=Object.assign({},sel.to,r||{},{n:sel.to.n});}
  $('note').textContent='Precargando terreno…';
  try{terrain=await S.Terrain(scene,lat,lon,S.config.regionFor(lat,lon)?[16,16,17][q]:S.config.hd?[15,16,17][q]:14,rw||undefined,to);scene.remove(world);
   S.Physics.flat=terrain.isFlat;
   S.Physics.height=terrain.height;clouds.ground=terrain.base;air=alt||(rw?0:terrain.base+1500);air=air||spec.air?1:0;$('credit').textContent=S.config.credit+(S.config.regionFor(lat,lon)?' '+S.config.regionFor(lat,lon).cr+'.':'')+(key?' © MapTiler y sus proveedores.':'')+' Edificios y búsqueda © OpenStreetMap. Clima: Open-Meteo (CC BY 4.0). Tráfico: airplanes.live.';
   const at=[0,terrain.base+(alt?1500:20),alt?4000:700],t0=performance.now();
   do{cam.position.set(...at);cam.lookAt(at[0],terrain.base,at[2]-1500);terrain.update(at,[0,0,0],cam);await new Promise(r=>setTimeout(r,100));}while(terrain.pending()&&performance.now()-t0<12000);
   if(rw)S.Airport.draw(terrain,rw);fogFar();
  }catch(err){$('credit').textContent='Sin acceso al satélite: terreno de práctica. Usa la versión descargada.';}
  if(spec.air&&!terrain)air=1500;if(terrain&&to)nav=S.Nav(scene,terrain,to,spec);wx.set($('weather').value==='live'?'Despejado':$('weather').value);fogFar();setTime(+$('time').value||0);reset();running=true;$('menu').style.display='none';
  if(!rw&&!alt)$('radio').textContent='No se encontró pista aquí: empiezas en vuelo.';
  if(terrain){const ctx={sel,scene,terrain,auto:()=>autop,radio:t=>{const r=$('radio');r.textContent=t;setTimeout(()=>{if(r.textContent===t)r.textContent='';},7000);},
    setSky:(w,t)=>{if(w){wx.set(w);fogFar();}if(t!==null)setTime(t);}};
   flight=S.Career.flight(ctx);if(rw&&!alt&&!spec.heli&&!spec.air)S.Career.preflight(ctx,()=>ctx.radio('Listo para despegar. Sube el gas o usa el piloto automático.'));}};
 ren.setAnimationLoop(now=>{const dt=Math.min(.05,(now-last)/1000);last=now;
  const c=ctl.read(dt,view.mode===2),storm=wx.name==='Tormenta';
  if(running&&!S.paused){const att=S.Physics.attitude(s.q);if(autop)for(let k=flight?flight.warp:1;k>0;k--)nav.auto(S.Physics.attitude(s.q),s,c,dt);
   else if(!s.ground&&!spec.heli&&Math.abs(c.roll)<.05)c.roll=S.Physics.clamp(-att.roll*1.5,-.5,.5);s.thr=c.thr;wx.update(dt,s.p);{const t=S.times[time];sun.intensity*=t.k;scene.fog.color.copy(scene.background).multiply(new T.Color(t.t));}for(let i=0;i<4;i++)if(!autop)S.Physics.step(s,c,s.ground?[0,0,0]:wx.wind,dt/4);audio.update(s,view.mode===1,storm);}
  if(terrain&&view.mode!==2&&Math.hypot(s.p[0],s.p[2])>20000){const[x,,z]=s.p;terrain.rebase(x,z);s.p[0]=s.p[2]=0;clouds.update([-x,0,-z],1);}
  plane.update(s,c,dt);view.update(plane.group,c.move,dt);if(flight&&running&&!S.paused)flight.update(s,dt,cam);if(flight&&flight.map){if(nav)nav.update(s,S.Physics.attitude(s.q),false);return;}if(terrain){terrain.update(s.p,s.v,cam);if(running&&!(flight&&flight.warp>1))city.update(terrain,s.p,s.v,cam);labels(terrain,s);traffic.update(terrain,s,dt);if(nav)nav.update(s,S.Physics.attitude(s.q),view.mode===1);S.Landmarks.update(terrain,s);}
  sun.position.set(...s.p).addScaledVector(dir,150);sun.target.position.set(...s.p);
  sky.update(cam,scene.fog,storm);clouds.frame(cam,wx.name);rays.frame(cam,storm);ui.update(s,view.name,wx.name);
  if(!nav&&terrain&&sel.to){const R=Math.PI/180,[la,lo]=terrain.geo(s.p[0],s.p[2]),p1=la*R,p2=sel.to.lat*R,dl=(sel.to.lon-lo)*R;
   const d=6371000*Math.acos(S.Physics.clamp(Math.sin(p1)*Math.sin(p2)+Math.cos(p1)*Math.cos(p2)*Math.cos(dl),-1,1));
   const brg=Math.atan2(Math.sin(dl)*Math.cos(p2),Math.cos(p1)*Math.sin(p2)-Math.sin(p1)*Math.cos(p2)*Math.cos(dl))/R;
   $('dest').textContent=`Destino ${(d/1000).toFixed(0)} km, ${Math.round((brg+360)%360)}°`;
  }
  if(quality===2)comp.render();else ren.render(scene,cam);
  frames++;if(now-mark>2000){const fps=frames*1000/(now-mark);frames=0;mark=now;const k=fps<30?Math.max(.7,scale-.1):fps>55?Math.min(1,scale+.1):scale;if(k!==scale){scale=k;resize();}}});
})();
