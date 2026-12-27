// Nombres de lugares cercanos sobre el paisaje
S.Labels=function(cam){
 const v=new THREE.Vector3(),els=S.places.map(p=>{const e=document.createElement('div');e.className='place';e.hidden=true;document.getElementById('hud').append(e);return e;});
 return(terrain,s)=>S.places.forEach((p,i)=>{const e=els[i],[x,z]=terrain.local(p.lat,p.lon),d=Math.hypot(x-s.p[0],z-s.p[2]);
  if(d>40000||d<300){e.hidden=true;return;}v.set(x,terrain.base+250,z).project(cam);
  e.hidden=v.z>1||Math.abs(v.x)>1||Math.abs(v.y)>1;if(e.hidden)return;
  e.style.left=(v.x+1)*50+'%';e.style.top=(1-v.y)*50+'%';e.textContent=`${p.n} · ${(d/1000).toFixed(0)} km`;});
};
