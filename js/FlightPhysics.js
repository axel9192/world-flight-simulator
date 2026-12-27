(function(S){
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// cuaterniones [x,y,z,w]
const mul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const rot=(q,v)=>mul(mul(q,[...v,0]),[-q[0],-q[1],-q[2],q[3]]).slice(0,3);
const inv=q=>[-q[0],-q[1],-q[2],q[3]];
function height(x,z){
 const n=260*Math.sin(x/1900)*Math.cos(z/2300)+120*Math.sin((x+z)/900)+45*Math.sin(x/330+2)*Math.sin(z/410)+60;
 const d=Math.max(Math.abs(x)-250,Math.abs(z)-1300,0);
 return n*clamp(d/1500,0,1);
}
function create(){return{p:[0,1.4,700],v:[0,0,0],q:[0,0,0,1],w:[0,0,0],thr:0,flaps:0,ground:true,crash:false,alpha:0,stall:false}}
function attitude(q){const f=rot(q,[0,0,-1]),r=rot(q,[1,0,0]),u=rot(q,[0,1,0]);
 return{pitch:Math.asin(clamp(f[1],-1,1)),roll:Math.atan2(-r[1],u[1]),hdg:Math.atan2(f[0],-f[2])}}
function step(s,c,wind,dt){
 if(s.crash)return;
 const P=s.a||{m:1100,S:16.2,T:3400,vm:110,ar:7.4,vr:35,pr:.9,rr:1.5,yr:.4,h:1.4,cd0:.03,stall:.28,sink:4};
 if(P.heli){const at=attitude(s.q),k=Math.min(1,dt*3),g=9.81;
  s.hp=(s.hp||0)+((s.ground?0:c.pitch*.35)-(s.hp||0))*k;s.hr=(s.hr||0)+((s.ground?0:c.roll*.4)-(s.hr||0))*k;
  const h=at.hdg+c.yaw*1.3*dt,fa=-g*Math.tan(s.hp),ra=g*Math.tan(s.hr),sh=Math.sin(h),ch=Math.cos(h),d=3.6/P.vm;
  if(!s.ground){s.v[0]+=(sh*fa+ch*ra-d*(s.v[0]-wind[0]*.3))*dt;s.v[2]+=(-ch*fa+sh*ra-d*(s.v[2]-wind[2]*.3))*dt;}
  s.v[1]+=((s.thr-.5)*16-s.v[1])*Math.min(1,dt*1.5);for(let i=0;i<3;i++)s.p[i]+=s.v[i]*dt;
  s.q=mul(mul([0,Math.sin(-h/2),0,Math.cos(h/2)],[Math.sin(s.hp/2),0,0,Math.cos(s.hp/2)]),[0,0,Math.sin(-s.hr/2),Math.cos(s.hr/2)]);
  const gh=S.Physics.height(s.p[0],s.p[2]),y=Math.max(gh,-2)+P.h;
  if(s.p[1]<=y){if(!s.ground&&(s.v[1]<-P.sink||gh<-2)){s.crash=true;s.v=[0,0,0];return;}s.ground=true;s.p[1]=y;s.v=[0,Math.max(0,s.v[1]),0];}else if(s.p[1]>y+.2)s.ground=false;
  return;}
 const air=rot(inv(s.q),s.v.map((v,i)=>v-wind[i])),V=Math.hypot(...air);
 const a=V>3?Math.atan2(-air[1],-air[2]):0,beta=V>3?Math.atan2(air[0],-air[2]):0;
 s.alpha=a;s.stall=!s.ground&&Math.abs(a)>P.stall;
 let cl=0.3+5*a+s.flaps*0.5; const over=Math.max(0,Math.abs(a)-P.stall);
 if(over)cl=Math.sign(a)*Math.max(0.3,0.3+5*P.stall+s.flaps*0.5-over*5);
 const cd=P.cd0+cl*cl/(2.5*P.ar)+s.flaps*0.05+over*1.5;
 const Q=0.5*1.225*Math.exp(-s.p[1]/8500)*V*V*P.S,m=P.m;
 let F=[0,0,-P.T*s.thr*Math.max(0,1-V/P.vm)];
 if(V>0.1){const L=Q*cl,D=Q*cd;
  F[0]+=-D*air[0]/V-Q*0.6*beta; F[1]+=-D*air[1]/V+L*Math.cos(a); F[2]+=-D*air[2]/V-L*Math.sin(a);}
 const W=rot(s.q,F);W[1]-=m*9.81;
 for(let i=0;i<3;i++){s.v[i]+=W[i]/m*dt;s.p[i]+=s.v[i]*dt;}
 const e=clamp(V/P.vr,0,1.3),a0=P.trim&&!s.ground?clamp((m*9.81/Math.max(Q,1)-0.3)/5,-0.05,0.15):0.04,pr=Math.min(P.pr,70/Math.max(V,1));
 const t=[c.pitch*pr*e-(a-a0)*1.8*e-(s.stall?0.5:0), -c.yaw*P.yr*e-beta*2*e, -c.roll*P.rr*e];
 for(let i=0;i<3;i++)s.w[i]+=(t[i]-s.w[i])*Math.min(1,dt*7);
 const h=s.w.map(w=>w*dt/2);s.q=mul(s.q,[h[0],h[1],h[2],1]);
 const n=Math.hypot(...s.q);s.q=s.q.map(x=>x/n);
 const g=Math.max(S.Physics.height(s.p[0],s.p[2]),-2);
 if(s.p[1]<=g+P.h){
  const at=attitude(s.q),sp=Math.hypot(s.v[0],s.v[2]);
  const flat=S.Physics.flat?S.Physics.flat(s.p[0],s.p[2]):Math.abs(s.p[0])<250&&Math.abs(s.p[2])<1300;
  if(S.Physics.height(s.p[0],s.p[2])<-2||(!s.ground&&(s.v[1]<-P.sink||Math.abs(at.roll)>0.25||at.pitch<-0.12))||(!flat&&sp>8)){s.crash=true;s.v=[0,0,0];return;}
  s.ground=true;s.p[1]=g+P.h;s.v[1]=Math.max(0,s.v[1]);
  const pitch=clamp(at.pitch,0,0.25),hdg=at.hdg+c.yaw*clamp(sp/15,0,1)*0.5*dt;
  const cy=Math.cos(-hdg/2),sy=Math.sin(-hdg/2),cx=Math.cos(pitch/2),sx=Math.sin(pitch/2);
  s.q=mul([0,sy,0,cy],[sx,0,0,cx]);s.w[1]=s.w[2]=0;if(pitch<=0||pitch>=0.25)s.w[0]=Math.max(0,s.w[0]*(pitch<=0));
  const ns=Math.max(0,sp-(c.brake?4:0.2)*dt),fx=Math.sin(hdg),fz=-Math.cos(hdg);
  s.v[0]=fx*ns;s.v[2]=fz*ns;
 } else if(s.p[1]>g+P.h+0.3)s.ground=false;
}
S.Physics={create,step,height,attitude,rot,clamp};
})(typeof window!=='undefined'?(window.S=window.S||{}):global);
