S.Weather=function(scene,clouds,sun){
 const T=THREE,list=[{n:'Despejado',wind:[1,0,0],turb:0,sky:0x8db8e0,far:14000,cl:0xffffff,sun:1.3},
  {n:'Viento',wind:[7,0,2],turb:1.2,sky:0x9fb4c8,far:10000,cl:0xdfe4ea,sun:1},
  {n:'Estratos',wind:[3,0,1],turb:.3,sky:0xaab4be,far:8000,cl:0xd5dae0,sun:.8},
  {n:'Cirros',wind:[5,0,0],turb:.2,sky:0x8db8e0,far:16000,cl:0xffffff,sun:1.3},
  {n:'Niebla',wind:[1,0,0],turb:.1,sky:0xc4c9cd,far:900,cl:0xdddddd,sun:.6},
  {n:'Lluvia',wind:[5,0,3],turb:1,sky:0x77828e,far:5000,cl:0x9aa2ac,sun:.55},
  {n:'Tormenta',wind:[10,0,4],turb:3,sky:0x49525e,far:3500,cl:0x68707c,sun:.35}];
 const pos=new Float32Array(6000);
 for(let i=0;i<6000;i+=6){const x=Math.random()*200-100,y=Math.random()*100-50,z=Math.random()*200-100;pos.set([x,y,z,x,y-2,z],i);}
 const rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(pos,3));
 const rain=new T.LineSegments(rg,new T.LineBasicMaterial({color:0xaabbd0,transparent:true,opacity:.5}));scene.add(rain);
 let i=0,t=0,flash=0;const w={wind:[0,0,0],next(){i=(i+1)%list.length;apply();},set(n){i=Math.max(0,list.findIndex(c=>c.n===n));apply();},update(dt,p){t+=dt;const c=list[i];
   w.wind=c.wind.map((v,k)=>v+c.turb*(Math.sin(t*(2.1+k))+Math.sin(t*(5.3+k*2)))*.5);
   rain.position.set(p[0],p[1]-(t*40%20),p[2]);
   if(c.n==='Tormenta'&&Math.random()<dt*.15)flash=.18;flash=Math.max(0,flash-dt);
   sun.intensity=flash?4:c.sun;clouds.update(c.wind,dt);}};
 function apply(){const c=list[i];w.name=c.n;scene.background=new T.Color(c.sky);scene.fog=new T.Fog(c.sky,500,c.far);clouds.mat.color.set(c.cl);clouds.mat.emissive.set(c.cl).multiplyScalar(.35);rain.visible=c.n==='Tormenta'||c.n==='Lluvia';}
 apply();return w;
};
