S.Camera=function(cam){
 const T=THREE,names=['Exterior','Cabina','Libre'];let m=0,yaw=0,pitch=.15;const free=new T.Vector3();
 return{get name(){return names[m]},get mode(){return m},next(p){m=(m+1)%3;yaw=0;pitch=m?0:.15;if(m===2)free.set(p[0]+25,p[1]+10,p[2]+25);},
  look(dx,dy){yaw-=dx;pitch=S.Physics.clamp(pitch+dy,-1.3,1.3);},
  update(plane,move,dt){const P=plane.position,f=new T.Vector3(0,0,-1).applyQuaternion(plane.quaternion);
   const h=Math.atan2(-f.x,-f.z);
   if(m===0){const a=h+yaw,d=S.camDist||16;cam.position.set(P.x+Math.sin(a)*d*Math.cos(pitch),P.y+d*Math.sin(pitch)+2,P.z+Math.cos(a)*d*Math.cos(pitch));cam.up.set(0,1,0);cam.lookAt(P.x,P.y+1,P.z);}
   else if(m===1){cam.position.set(0,.95,-1.4).applyQuaternion(plane.quaternion).add(P);cam.quaternion.copy(plane.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(-pitch,yaw,0,'YXZ')));}
   else{cam.rotation.set(-pitch,yaw,0,'YXZ');const v=new T.Vector3(move[0],0,-move[1]).applyQuaternion(cam.quaternion);free.addScaledVector(v,120*dt);free.y=Math.max(free.y,S.Physics.height(free.x,free.z)+2);cam.position.copy(free);}
  }};
};
