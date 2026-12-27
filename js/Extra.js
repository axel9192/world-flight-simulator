// Horas del día y helicópteros
S.times=[{n:'Mediodía',d:[.4,.8,-.4],c:0xfff1d6,k:1,h:.7,t:0xffffff,dusk:0,night:0},
 {n:'Amanecer',d:[.95,.12,-.2],c:0xffc08a,k:.85,h:.45,t:0xf2c4b4,dusk:.8,night:0},
 {n:'Atardecer',d:[-.9,.09,-.45],c:0xff9248,k:.9,h:.42,t:0xf0a880,dusk:1,night:0},
 {n:'Noche',d:[-.3,.5,.6],c:0x8fa8d8,k:.14,h:.14,t:0x161e30,dusk:0,night:1}];
S.heli=function(scene,a){
 const T=THREE,g=new T.Group(),M=c=>new T.MeshStandardMaterial({color:c,roughness:.3,metalness:.4}),body=M(a.color),dark=M(0x18222e),white=M(0xe8eaee);
 function add(geo,m,x,y,z,p=g){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.renderOrder=2;p.add(o);return o;}
 add(new T.SphereGeometry(1,28,18).scale(1.05,1,2),body,0,0,-.5);add(new T.SphereGeometry(1,24,16,0,6.29,0,1.7).scale(.98,.95,1.5).rotateX(-1.1),dark,0,.12,-1.15);
 add(new T.CylinderGeometry(.14,.38,4.6,14).rotateX(Math.PI/2),body,0,.3,3.6);add(new T.BoxGeometry(.1,1.5,.7),white,0,.8,5.8);add(new T.BoxGeometry(1.8,.08,.5),white,0,.35,5);
 add(new T.CylinderGeometry(.55,.75,.6,16).scale(1,1,1.6),white,0,1,0);add(new T.CylinderGeometry(.09,.09,.6,8),dark,0,1.5,0);
 const rotor=new T.Group();rotor.position.y=1.8;g.add(rotor);for(let i=0;i<4;i++){const h=new T.Group();h.rotation.y=i*Math.PI/2;rotor.add(h);add(new T.BoxGeometry(.28,.04,4.8),dark,0,0,2.5,h);}
 const tail=new T.Group();tail.position.set(.2,.75,5.8);g.add(tail);for(let i=0;i<2;i++)add(new T.BoxGeometry(.05,1.5,.14),dark,0,0,0,tail).rotation.x=i*Math.PI/2;
 for(const x of[-.95,.95]){add(new T.CylinderGeometry(.08,.08,3.4,8).rotateX(Math.PI/2),dark,x,-a.h+.1,-.3);for(const z of[-1.1,.5])add(new T.CylinderGeometry(.06,.06,a.h-.6,8),dark,x*.8,-(a.h+.6)/2,z).rotation.z=x*.3;}
 scene.add(g);return{group:g,update(s,c,dt){g.position.set(...s.p);g.quaternion.set(...s.q);const v=s.crash?0:s.ground&&s.thr<.05?3:28;rotor.rotation.y+=v*dt;tail.rotation.x+=v*1.6*dt;}};
};
