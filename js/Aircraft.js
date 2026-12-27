// Monoplano de ala alta modelado por secciones (estilo avioneta de turismo)
S.Aircraft=function(scene,ren){
 const T=THREE,g=new T.Group();
 const sky=new T.SphereGeometry(10,24,16),c=[],p=sky.attributes.position,col=new T.Color();
 for(let i=0;i<p.count;i++){const y=p.getY(i)/10;col.set(y<0?0x4a4f3c:0xdcebff).lerp(new T.Color(0x3d74b8),Math.max(0,y));c.push(col.r,col.g,col.b);}
 sky.setAttribute('color',new T.Float32BufferAttribute(c,3));const es=new T.Scene();es.add(new T.Mesh(sky,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
 const env=new T.PMREMGenerator(ren).fromScene(es).texture;
 const M=(color,o)=>new T.MeshPhysicalMaterial(Object.assign({color,roughness:.28,metalness:.15,clearcoat:.8,envMap:env,envMapIntensity:.8,side:T.DoubleSide},o));
 const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const x=cv.getContext('2d');
 x.fillStyle='#f4f5f7';x.fillRect(0,0,1024,512);
 for(const v of[0,256]){x.fillStyle='#14386b';x.fillRect(0,v+236,1024,v?0:40);x.fillRect(0,v?236:-20,1024,30);x.fillStyle='#c0272d';x.fillRect(0,v?270:14,1024,12);}
 x.strokeStyle='#0002';for(let i=80;i<1024;i+=90){x.beginPath();x.moveTo(i,0);x.lineTo(i,512);x.stroke();}
 const paint=M(0xffffff,{map:new T.CanvasTexture(cv)}),white=M(0xf4f5f7),blue=M(0x14386b),dark=M(0x15181d,{roughness:.6}),metal=M(0xc9ced6,{metalness:1,roughness:.2}),glass=M(0x16232e,{metalness:.6,roughness:.04,transparent:true,opacity:.82});
 function loft(rings,mat,par){const n=rings[0].length,pos=[],uv=[],ix=[];
  rings.forEach((r,i)=>r.forEach((q,j)=>{pos.push(...q);uv.push(i/(rings.length-1),j/(n-1));}));
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+n;ix.push(a,b,a+1,b,b+1,a+1);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  const m=new T.Mesh(geo,mat);m.castShadow=true;(par||g).add(m);return m;}
 // [z, semiancho, semialto, centro]
 const F=[[-2.45,.3,.3,0],[-2.2,.47,.49,0],[-1.45,.58,.6,0],[-.9,.62,.86,.2],[-.3,.63,.9,.2],[.35,.6,.86,.2],[1.1,.48,.6,.12],[2.5,.27,.33,.12],[4.6,.04,.1,.2]];
 const ring=(s,a0,a1,k)=>Array.from({length:33},(_,j)=>{const a=a0+(a1-a0)*j/32,cs=Math.cos(a),sn=Math.sin(a),e=v=>Math.sign(v)*Math.pow(Math.abs(v),.8);return[e(cs)*s[1]*k,s[3]+e(sn)*s[2]*k,s[0]];});
 loft(F.map(s=>ring(s,0,Math.PI*2,1)),paint);
 for(const[a,b]of[[2,3],[3,4],[4,5]]){const mix=t=>F[a].map((v,i)=>v+(F[b][i]-v)*t);loft([mix(.06),mix(.92)].map(s=>ring(s,.13*Math.PI,.87*Math.PI,1.012)),glass);}
 // perfil alar: c = cuerda, t = espesor
 const foil=[[0,0],[.08,.6],[.3,1],[.65,.6],[1,.05],[.65,-.2],[.3,-.35],[.08,-.35],[0,0]];
 const wing=(st,mat,par,vert)=>loft(st.map(([s,y,z,ch,th])=>foil.map(([u,v])=>vert?[v*th,y,z+u*ch]:[s,y+v*th,z+u*ch])),mat,par);
 wing([[-5.6,1.14,-.62,.82,.07],[-5.3,1.13,-.75,.95,.11],[-2.8,1.07,-.85,1.08,.15],[0,1.03,-.85,1.08,.17],[2.8,1.07,-.85,1.08,.15],[5.3,1.13,-.75,.95,.11],[5.6,1.14,-.62,.82,.07]],white);
 wing([[-1.9,.22,4.1,.5,.05],[-.2,.22,3.7,.85,.08],[.2,.22,3.7,.85,.08],[1.9,.22,4.1,.5,.05]],white);
 wing([[0,.25,3.4,1.2,.09],[0,.7,3.9,.75,.08],[0,1.75,4.3,.45,.05]],blue,g,true);
 function hinge(x0,y,z,fn){const h=new T.Group();h.position.set(x0,y,z);g.add(h);fn(h);return h;}
 const surf=(x0,w,y,z,ch)=>hinge(x0,y,z,h=>wing([[-w/2,0,0,ch,.06],[w/2,0,0,ch,.06]],white,h));
 const flL=surf(-1.6,2,1.04,.21,.36),flR=surf(1.6,2,1.04,.21,.36),ailL=surf(-3.95,2.6,1.08,.21,.3),ailR=surf(3.95,2.6,1.08,.21,.3),elev=surf(0,3.4,.22,4.55,.34);
 const rud=hinge(0,0,4.6,h=>wing([[0,.3,0,.45,.05],[0,1.7,.1,.28,.04]],blue,h,true));
 function bar(a,b,r,mat){const va=new T.Vector3(...a),d=new T.Vector3(...b).sub(va),m=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),8),mat);m.position.copy(va).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());m.castShadow=true;g.add(m);}
 function part(geo,mat,x0,y,z,par){const m=new T.Mesh(geo,mat);m.position.set(x0,y,z);m.castShadow=true;(par||g).add(m);return m;}
 for(const s of[-1,1]){bar([s*.55,-.45,-.4],[s*2.6,1,-.4],.045,white);bar([s*.4,-.5,0],[s*1.25,-1.1,0],.06,white);}
 bar([0,-.45,-1.75],[0,-1.15,-1.9],.05,metal);
 for(const[x0,z]of[[-1.3,0],[1.3,0],[0,-1.9]]){part(new T.TorusGeometry(.19,.09,10,20).rotateY(Math.PI/2),dark,x0,-1.12,z);part(new T.CylinderGeometry(.11,.11,.14,12).rotateZ(Math.PI/2),metal,x0,-1.12,z);part(new T.SphereGeometry(.3,16,10).scale(.45,.65,1.25),blue,x0,-.98,z+.05);}
 part(new T.ConeGeometry(.24,.5,24).rotateX(-Math.PI/2),metal,0,0,-2.68);
 const prop=new T.Group();prop.position.z=-2.55;g.add(prop);
 for(let i=0;i<3;i++){const h=new T.Group();h.rotation.z=i*2.094;prop.add(h);part(new T.SphereGeometry(1,8,8).scale(.075,.55,.02),dark,0,.55,0,h);}
 const disc=part(new T.CircleGeometry(1.1,40),new T.MeshBasicMaterial({color:0x222222,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide}),0,0,-2.56);disc.castShadow=false;
 const lamp=(x0,y,z,col)=>part(new T.SphereGeometry(.055,8,6),new T.MeshBasicMaterial({color:col}),x0,y,z);
 lamp(-5.62,1.14,-.3,0xff2020);lamp(5.62,1.14,-.3,0x20ff60);const beacon=lamp(0,1.82,4.5,0xff3020);
 scene.add(g);let t=0;
 return{group:g,update(s,c,dt){t+=dt;g.position.set(...s.p);g.quaternion.set(...s.q);
  prop.rotation.z+=(8+s.thr*60)*dt*(s.crash?0:1);disc.visible=s.thr>.15;beacon.visible=t%1.2<.12;
  ailL.rotation.x=c.roll*.35;ailR.rotation.x=-c.roll*.35;elev.rotation.x=-c.pitch*.4;rud.rotation.y=c.yaw*.4;flL.rotation.x=flR.rotation.x=s.flaps*.55;}};
};
