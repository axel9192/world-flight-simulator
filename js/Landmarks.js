// Monumentos y estadios modelados de forma simplificada (medidas aproximadas)
(function(){
const T=THREE,mats={};
const M=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));
function add(g,geo,c,x=0,y=0,z=0){const m=new T.Mesh(geo,c.isMaterial?c:M(c));m.position.set(x,y,z);g.add(m);return m;}
const box=(g,w,h,d,c,x=0,y=0,z=0)=>add(g,new T.BoxGeometry(w,h,d),c,x,y+h/2,z);
const cyl=(g,a,b,h,c,x=0,y=0,z=0,n=16)=>add(g,new T.CylinderGeometry(a,b,h,n),c,x,y+h/2,z);
function bar(g,a,b,r,c){const va=new T.Vector3(...a),d=new T.Vector3(...b).sub(va),m=add(g,new T.CylinderGeometry(r,r,d.length(),5),c);m.position.copy(va).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());}
const steps=(g,base,h,n,c,top=0)=>{for(let i=0;i<n;i++){const w=base-(base-top)*i/n;box(g,w,h/n,w,i%2?c:c-0x0a0a08,0,i*h/n);}};
const make={
 eiffel(g){const L=[[0,62],[30,45],[57,34],[115,19],[200,9],[276,5],[310,2]],c=0x7a5c45,K=[[1,1],[1,-1],[-1,-1],[-1,1]];
  for(let i=1;i<L.length;i++){const[y0,a]=L[i-1],[y1,b]=L[i];K.forEach(([x,z],k)=>{const[u,v]=K[(k+1)%4];bar(g,[x*a,y0,z*a],[x*b,y1,z*b],i<4?3:1.4,c);bar(g,[x*a,y0,z*a],[u*b,y1,v*b],.7,c);bar(g,[u*a,y0,v*a],[x*b,y1,z*b],.7,c);bar(g,[x*b,y1,z*b],[u*b,y1,v*b],.9,c);});}
  for(const[y,w]of[[55,74],[113,42],[274,14]])box(g,w,4,w,c,0,y);cyl(g,.3,1,22,c,0,308);},
 angel(g){const s=0xcfc6b4,au=0xe8b923;cyl(g,20,22,2,s);box(g,11,8,11,s,0,2);cyl(g,2,2.4,30,s,0,10);box(g,5,2,5,s,0,40);
  cyl(g,.5,1.6,5,au,0,42);add(g,new T.SphereGeometry(.8,10,8),au,0,47.8);for(const e of[-1,1]){const w=add(g,new T.ConeGeometry(1.4,6,3),au,e*2.4,46.5,.5);w.rotation.z=-e*1.1;w.scale.z=.2;}bar(g,[.5,45,0],[2,49,-1],.25,au);},
 libertad(g){const v=0x78b8a0,s=0xb5a891;cyl(g,45,45,8,s,0,0,0,11);box(g,28,12,28,s,0,8);box(g,18,27,18,s,0,20);
  add(g,new T.LatheGeometry([[7,0],[5.5,8],[4,18],[3.2,27],[1.6,31],[0,32]].map(p=>new T.Vector2(...p)),14),v,0,47);add(g,new T.SphereGeometry(2.6,14,10),v,0,81);
  for(let i=0;i<7;i++){const a=(i-3)*.4;bar(g,[Math.sin(a)*2,82+Math.cos(a)*2,0],[Math.sin(a)*5,82+Math.cos(a)*5,0],.3,v);}bar(g,[2.5,74,0],[6,91,0],1,v);cyl(g,1.6,.6,2,v,6,91);add(g,new T.ConeGeometry(1.2,3.5,8),0xffc640,6,94.5);box(g,3,4,1,v,-4,68,-2);},
 giza(g,p){steps(g,p.a,p.b,36,0xd2b272);},
 maya(g){steps(g,55,24,9,0xc4bba6,20);box(g,13,6,13,0xb8ae98,0,24);box(g,8,24,22,0xaaa08c,0,0,22).rotation.x=-.75;},
 sol(g){steps(g,223,65,5,0xa08a6a,40);},
 bigben(g){const s=0xbfa46a;box(g,12,62,12,s);box(g,14,12,14,0xa88f58,0,62);for(let i=0;i<4;i++){const a=i*Math.PI/2,c=add(g,new T.CircleGeometry(3.6,24),0xf4f0dc,Math.sin(a)*7.1,68,Math.cos(a)*7.1);c.rotation.y=a;}add(g,new T.ConeGeometry(9,22,4).rotateY(Math.PI/4),0x3d4a48,0,85);},
 cristo(g){const s=0xe4e2da;box(g,9,8,9,0x6b6660);cyl(g,2.2,3.6,21,s,0,8);box(g,28,2.6,2.2,s,0,24);add(g,new T.SphereGeometry(2,12,10),s,0,31);},
 burj(g){let y=0;for(let i=0;i<14;i++){const h=i<11?52:70,r=34*(1-i/15);for(let k=0;k<3;k++){const a=k*2.094+i*.7,d=r*(k===i%3?.35:.6);cyl(g,r*.45,r*.45,h,0x9fb6c8,Math.cos(a)*d,y,Math.sin(a)*d,8);}y+=h*.85;}cyl(g,.5,4,180,0xc8d4de,0,y);},
 coliseo(g){const c=document.createElement('canvas');c.width=1024;c.height=128;const x=c.getContext('2d');x.fillStyle='#c9ab82';x.fillRect(0,0,1024,128);x.fillStyle='#4a3b2c';for(let j=0;j<3;j++)for(let i=0;i<64;i++){x.beginPath();x.arc(i*16+8,j*36+28,5,Math.PI,0);x.rect(i*16+3,j*36+28,10,14);x.fill();}
  const m=new T.MeshLambertMaterial({map:new T.CanvasTexture(c),side:T.DoubleSide});for(const[r,h]of[[94,48],[72,30],[50,14]])add(g,new T.CylinderGeometry(r,r,h,48,1,true,0,r>90?4.6:6.29),m,0,h/2);g.scale.z=.82;},
 opera(g){box(g,120,9,185,0xb89c80);for(const[x,z,r]of[[-22,-40,38],[-22,0,30],[-22,32,22],[22,-25,32],[22,10,25],[22,38,18]]){const m=add(g,new T.SphereGeometry(r,16,12,0,Math.PI,0,Math.PI/2),0xf6f4ec,x,9,z);m.scale.set(.55,1.35,.8);m.rotation.x=-.45;}},
 latino(g){box(g,34,45,34,0x8fa9bd);box(g,26,75,26,0x9db8cc,0,45);box(g,18,45,18,0xa9c2d4,0,120);cyl(g,.3,1.2,24,0x777777,0,165);},
 bellas(g){box(g,80,24,100,0xe9e6df);cyl(g,20,22,10,0xe9e6df,0,24);add(g,new T.SphereGeometry(19,24,12,0,6.29,0,Math.PI/2),0xe09a2c,0,34);cyl(g,3,3,8,0xd9b450,0,52);},
 estadio(g,p){const R=p.a,H=p.b,V=(x,y)=>new T.Vector2(x,y),ring=(pts,c)=>add(g,new T.LatheGeometry(pts.map(q=>V(...q)),48),c);
  ring([[R*.56,1],[R*.76,H*.45],[R*.78,H*.55],[R*.95,H]],p.col);ring([[R*.95,H],[R,H*.9],[R,0]],0xd8dade);ring([[R*.68,H*1.12],[R*1.03,H*1.02]],0xf2f4f6);
  for(let i=0;i<48;i+=3){const a=i*Math.PI/24;bar(g,[Math.sin(a)*R*1.02,0,Math.cos(a)*R*1.02],[Math.sin(a)*R*.95,H*1.08,Math.cos(a)*R*.95],.9,0x9aa0a8);}
  for(let i=0;i<9;i++)box(g,68,.3,11.7,i%2?0x2f8f3f:0x38a24a,0,.8,(i-4)*11.7);for(const[w,d,z]of[[68,.6,0],[68,.6,-52],[68,.6,52]])box(g,w,.2,d,0xffffff,0,1.2,z);
  g.children.forEach(m=>{if(m.geometry.type==='LatheGeometry')m.scale.z=1.18;});}
};
// nombre, lat, lon, tipo, radio a despejar, a, b, color de gradas
const list=`Torre Eiffel,48.85837,2.29448,eiffel,90|Ángel de la Independencia,19.42702,-99.16766,angel,30|Estatua de la Libertad,40.68925,-74.04450,libertad,60|Pirámide de Keops,29.97923,31.13420,giza,140,230,146|Pirámide de Kefrén,29.97605,31.13078,giza,130,215,136|Pirámide de Micerino,29.97253,31.12822,giza,70,104,65|Chichén Itzá (Castillo),20.68295,-88.56865,maya,40|Pirámide del Sol,19.69250,-98.84380,sol,120|Big Ben,51.50073,-0.12463,bigben,20|Cristo Redentor,-22.95192,-43.21049,cristo,20|Burj Khalifa,25.19720,55.27438,burj,70|Coliseo de Roma,41.89021,12.49223,coliseo,100|Ópera de Sídney,-33.85678,151.21530,opera,100|Torre Latinoamericana,19.43390,-99.14060,latino,30|Palacio de Bellas Artes,19.43520,-99.14120,bellas,60
|Estadio Azteca,19.30290,-99.15050,estadio,140,120,40,#b8323a|Estadio BBVA,25.66900,-100.24440,estadio,120,100,36,#24508c|Estadio Akron,20.68180,-103.46250,estadio,120,100,30,#b8323a|Santiago Bernabéu,40.45306,-3.68835,estadio,130,105,45,#3a5f9e|Camp Nou,41.38090,2.12280,estadio,140,120,44,#8c1d40|Wembley,51.55600,-0.27960,estadio,150,125,45,#c0272d|Stade de France,48.92440,2.36010,estadio,140,118,38,#c0462d|Allianz Arena,48.21880,11.62470,estadio,130,105,46,#c0272d|San Siro,45.47810,9.12400,estadio,140,110,46,#b8323a|Maracaná,-22.91210,-43.23020,estadio,150,128,34,#e0b32c|Monumental de Buenos Aires,-34.54530,-58.44980,estadio,140,115,34,#c0272d|MetLife Stadium,40.81350,-74.07450,estadio,140,115,42,#5a6068|Estadio de Lusail,25.42090,51.49060,estadio,150,125,48,#9c7a3c|Estadio Nacional de Tokio,35.67780,139.71450,estadio,130,110,40,#4f7a5a`
.split('|').map(r=>{const[n,la,lo,k,rad,a,b,col]=r.trim().split(',');return{n,lat:+la,lon:+lo,k,r:+rad,a:+a,b:+b,col:col&&parseInt(col.slice(1),16)};});
for(const m of list){const c=m.k==='estadio'?'Estadios':'Monumentos',i=S.places.findIndex(p=>Math.hypot(p.lat-m.lat,p.lon-m.lon)<.004);if(i>=0)S.places.splice(i,1);S.places.push({n:m.n,lat:m.lat,lon:m.lon,c,g:c+' en 3D'});}
S.Landmarks={
 covers:(la,lo)=>list.some(m=>Math.hypot((la-m.lat)*111320,(lo-m.lon)*111320*Math.cos(la*Math.PI/180))<m.r),
 update(terrain,s){for(const m of list){if(m.done)continue;const[x,z]=terrain.local(m.lat,m.lon);if(Math.hypot(x-s.p[0],z-s.p[2])>12000)continue;
  const g=new T.Group();make[m.k](g,m);g.position.set(x,terrain.height(x,z)-1,z);terrain.anchor(g);m.done=true;break;}}};
})();
