// Flota: datos aerodinámicos y modelos propios
(function(S){
// m kg, S m², T empuje N, vm vel. límite m/s, ar alargamiento, vr vel. de control, pr/rr/yr mandos, h altura del tren
const F=(n,o)=>Object.assign({n,m:1100,S:16.2,T:3400,vm:110,ar:7.4,vr:35,pr:.9,rr:1.5,yr:.4,h:1.4,cd0:.03,stall:.28,sink:4,trim:true},o);
S.fleet=[
 F('Avioneta escuela · 250 km/h',{trim:false}),
 F('Acrobático · muy ágil',{m:800,S:11,T:4800,vm:135,ar:6,pr:1.6,rr:3.5,yr:.7,cd0:.028,span:8,len:6.5,r:.55,wy:-.25,sweep:.5,chord:1.5,prop:[0],color:0xd6262b,dist:14}),
 F('Planeador · sin motor',{m:550,S:17,T:0,vm:90,ar:22,vr:28,rr:.9,cd0:.012,span:18,len:7,r:.45,wy:.35,sweep:.6,chord:1.1,color:0xf2f2f2,tt:true,dist:20,air:true}),
 F('Turbohélice bimotor · 550 km/h',{m:5500,S:28,T:24000,vm:200,ar:9.8,vr:55,h:2,cd0:.027,span:16,len:14,r:1,wy:-.4,sweep:1,chord:2.2,prop:[-3,3],color:0x1d5fa8,tt:true,retract:true,dist:26,sink:5}),
 F('Jet privado · 850 km/h',{m:9000,S:32,T:55000,vm:330,ar:8,vr:70,pr:.8,h:2,cd0:.022,span:16,len:17,r:1,wy:-.45,sweep:4,chord:2.8,rear:1.7,color:0x222b3a,tt:true,retract:true,dist:30,sink:5}),
 F('Avión de línea · 900 km/h',{m:62000,S:122,T:250000,vm:320,ar:9.5,vr:75,pr:.55,rr:.7,yr:.2,h:3.6,cd0:.022,span:34,len:37,r:2,wy:-.9,sweep:8,chord:6,pods:[-6,6],color:0x0f7c8c,retract:true,dist:60,sink:5}),
 F('Caza supersónico · 1500 km/h',{m:12000,S:38,T:150000,vm:700,ar:3,vr:80,pr:1.4,rr:3,yr:.5,h:2,cd0:.02,stall:.42,span:11,len:15,r:.95,wy:-.1,sweep:5.5,chord:7,jet:true,color:0x6f7882,retract:true,dist:26,sink:6})
];
S.fleet.forEach(a=>{a.pr*=1.35;a.rr=Math.max(1.4,a.rr*1.4);a.yr*=1.3;});
S.fleet.push(F('Helicóptero ligero · 220 km/h',{heli:true,vm:62,h:1.6,color:0xc62f2f,dist:16,sink:5}),F('Helicóptero de rescate · 280 km/h',{heli:true,vm:78,h:1.8,color:0xf0a316,dist:19,sink:5}));
S.build=function(scene,a){if(a.heli)return S.heli(scene,a);
 const T=THREE,g=new T.Group(),gear=new T.Group(),spin=[];g.add(gear);
 const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.35,metalness:.3},o));
 const white=M(0xeef0f3),paint=M(a.color),dark=M(0x141b24,{roughness:.15,metalness:.7}),metal=M(0xb8bec8,{metalness:.9});
 function add(geo,mat,x=0,y=0,z=0,p=g){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.renderOrder=2;p.add(m);return m;}
 const L=a.len,R=a.r,nose=-L*.45;
 const body=add(new T.LatheGeometry([[0,0],[.45,.03],[.8,.09],[1,.2],[1,.65],[.7,.82],[.25,.97],[0,1]].map(([r,t])=>new T.Vector2(r*R,t*L)),28).rotateX(Math.PI/2),a.jet?paint:white,0,0,nose);
 add(new T.CylinderGeometry(R*1.012,R*1.012,L*.45,28,1,true,a.jet?0:1.25,a.jet?0:.22).rotateX(Math.PI/2),paint,0,0,nose+L*.42);
 add(new T.CylinderGeometry(R*1.012,R*1.012,L*.45,28,1,true,4.8,a.jet?0:.22).rotateX(Math.PI/2),paint,0,0,nose+L*.42);
 add(new T.SphereGeometry(R*.72,20,12).scale(1,.75,a.len>20?1.3:2),dark,0,R*.45,nose+L*(a.jet?.27:.14));
 if(L>12&&!a.jet)for(let z=nose+L*.24;z<nose+L*.68;z+=.75)for(const x of[-1,1])add(new T.SphereGeometry(.14,8,6).scale(.35,1.3,1),dark,x*R*.98,R*.18,z);
 function plane(span,chord,sweep,y,z,th,mat,tip=.35){const s=new T.Shape(),h=span/2;
  s.moveTo(0,0);s.lineTo(h,sweep);s.lineTo(h,sweep+chord*tip);s.lineTo(0,chord);s.lineTo(-h,sweep+chord*tip);s.lineTo(-h,sweep);
  return add(new T.ExtrudeGeometry(s,{depth:th,bevelThickness:th*.5,bevelSize:th*.4,bevelSegments:3}).rotateX(Math.PI/2),mat,0,y,z);}
 const wz=-a.chord*.45,tz=nose+L*.83,tc=a.chord*.5,fh=L*(a.jet?.2:.17);
 plane(a.span,a.chord,a.sweep,a.wy,wz,Math.min(.25,R*.14),a.jet?paint:white,a.jet?.15:.35);
 plane(a.span*.36,tc,a.sweep*.4,a.tt?fh+R*.5:0,tz+(a.tt?tc*.7:0),.08,a.jet?paint:white);
 const fs=new T.Shape();fs.moveTo(0,0);fs.lineTo(tc*.9,fh);fs.lineTo(tc*1.5,fh);fs.lineTo(tc*1.3,0);
 add(new T.ExtrudeGeometry(fs,{depth:.1,bevelThickness:.05,bevelSize:.04}).rotateY(-Math.PI/2),paint,.05,R*.5,tz-tc*.2);
 function surf(w,c,x,y,z){const h=new T.Group();h.position.set(x,y,z);g.add(h);add(new T.BoxGeometry(w,.08,c),paint,0,0,c/2,h);return h;}
 const k=a.chord*.16,ez=x=>wz+a.chord+(a.sweep+a.chord*(a.jet?.15:.35)-a.chord)*Math.abs(x)/(a.span/2),yaw=Math.atan((a.sweep-a.chord*.6)/(a.span/2));
 const S4=[-.36,-.18,.18,.36].map(f=>{const x=a.span*f,s=surf(a.span*.15,k,x,a.wy-.05,ez(x)-.05);s.rotation.order='YXZ';s.rotation.y=-Math.sign(x)*yaw;return s;});
 const elev=surf(a.span*.28,k*.8,0,a.tt?fh+R*.5:0,tz+tc+(a.tt?tc*.7:0));
 function engine(x,y,z,r,l){add(new T.CylinderGeometry(r,r*.8,l,24,1,true).rotateX(Math.PI/2),M(a.color,{side:T.DoubleSide}),x,y,z);add(new T.TorusGeometry(r,r*.1,8,24),metal,x,y,z-l/2);
  const f=new T.Group();f.position.set(x,y,z-l*.4);g.add(f);for(let i=0;i<10;i++){const b=add(new T.BoxGeometry(r*.14,r*1.7,.04),metal,0,0,0,f);b.rotation.z=i*.314;}spin.push(f);add(new T.ConeGeometry(r*.3,r*.7,16).rotateX(-Math.PI/2),dark,x,y,z-l*.45);}
 function prop(x,y,z){add(new T.ConeGeometry(R>.8?.3:.22,.6,18).rotateX(-Math.PI/2),metal,x,y,z);const p=new T.Group();p.position.set(x,y,z+.15);g.add(p);for(let i=0;i<3;i++){const h=new T.Group();h.rotation.z=i*2.094;p.add(h);add(new T.SphereGeometry(1,8,8).scale(.09,1.1,.025),dark,0,1.1,0,h);}spin.push(p);}
 for(const x of a.prop||[]){if(x){add(new T.SphereGeometry(.55,16,12).scale(.8,.9,3),white,x,a.wy,wz+.4);prop(x,a.wy,wz-1.4);}else prop(0,0,nose-.25);}
 for(const x of a.pods||[])engine(x,a.wy-1.15,wz+a.sweep*.35,1.05,3.8);
 if(a.rear)for(const x of[-a.rear,a.rear]){engine(x,.35,nose+L*.7,.55,3);add(new T.BoxGeometry(.8,.12,1.2),white,x*.7,.35,nose+L*.7);}
 let flame;if(a.jet){add(new T.CylinderGeometry(R*.5,R*.62,1,24,1,true),M(0x333333,{metalness:1,side:T.DoubleSide}),0,0,nose+L*.99).rotation.x=Math.PI/2;
  flame=add(new T.ConeGeometry(R*.45,4,20,1,true).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:0x6fb8ff,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false}),0,0,nose+L+2);
  for(const x of[-1,1])engine(x*R*.95,-R*.2,nose+L*.42,R*.38,3);}
 const wr=a.h*.2;for(const[x,z]of[[0,nose+L*.14],[-R*1.6,a.chord*.2],[R*1.6,a.chord*.2]]){add(new T.CylinderGeometry(.07,.07,a.h-wr,8),metal,x,-(a.h-wr)/2-.0,z,gear);add(new T.TorusGeometry(wr*.65,wr*.35,10,20).rotateY(Math.PI/2),dark,x,-a.h+wr,z,gear);}
 for(const[x,c]of[[-1,0xff2020],[1,0x20ff60]])add(new T.SphereGeometry(.1),new T.MeshBasicMaterial({color:c}),x*a.span/2,a.wy,wz+a.sweep+.2);
 scene.add(g);let down=1;
 return{group:g,update(s,c,dt){g.position.set(...s.p);g.quaternion.set(...s.q);
  spin.forEach(p=>p.rotation.z+=(4+s.thr*55)*dt);S4[0].rotation.x=c.roll*.35;S4[3].rotation.x=-c.roll*.35;S4[1].rotation.x=S4[2].rotation.x=s.flaps*.55;elev.rotation.x=-c.pitch*.4;
  if(a.retract){const up=!s.ground&&s.p[1]-S.Physics.height(s.p[0],s.p[2])>40;down=S.Physics.clamp(down+(up?-dt:dt)*.6,0,1);gear.scale.y=down;gear.visible=down>.02;}
  if(flame){flame.visible=s.thr>.6;flame.scale.z=.5+s.thr*(.8+Math.random()*.15);}}};
};
})(typeof window!=='undefined'?(window.S=window.S||{}):global);
