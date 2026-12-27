S.World=function(scene){
 const T=THREE,H=S.Physics.height;
 const g=new T.PlaneGeometry(30000,30000,240,240);g.rotateX(-Math.PI/2);
 const p=g.attributes.position,col=[],c=new T.Color();
 for(let i=0;i<p.count;i++){const h=H(p.getX(i),p.getZ(i));p.setY(i,h-0.15);
  c.set(h<4?0xc9b98a:h<150?0x4f8a45:h<300?0x6d6a4c:0xe8edf0);if(h===0)c.set(0x5c9a4a);col.push(c.r,c.g,c.b);}
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
 const land=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));land.receiveShadow=true;scene.add(land);
 const sea=new T.Mesh(new T.PlaneGeometry(90000,90000),new T.MeshStandardMaterial({color:0x1d5f8a,roughness:.25,metalness:.3}));
 sea.rotation.x=-Math.PI/2;sea.position.y=-2;scene.add(sea);
 function box(w,h,d,color,x,y,z,glow){const m=new T.Mesh(new T.BoxGeometry(w,h,d),glow?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color}));m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);return m;}
 box(40,.1,1800,0x33373c,0,-.05,0);box(14,.1,600,0x44484d,70,-.05,200);box(70,.1,14,0x44484d,35,-.04,450);
 for(let z=-840;z<=840;z+=60)box(1,.04,28,0xffffff,0,.02,z);
 for(let z=-900;z<=900;z+=75)for(const x of[-21,21])box(.8,.8,.8,Math.abs(z)===900?0xff3030:0xfff2a0,x,.4,z,true);
 box(30,14,90,0xb9c2cc,115,7,200);box(8,35,8,0xd8d8d8,110,17,330);box(14,6,14,0x274c66,110,38,330);
};
