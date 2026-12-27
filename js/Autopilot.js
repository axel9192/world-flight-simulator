// Piloto automático guiado: mueve el avión por la trayectoria (no usa los mandos aerodinámicos)
(function(S){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),wr=a=>Math.atan2(Math.sin(a),Math.cos(a));
S.autopilot=function(att,s,c,rw,a,ground,dt,under=ground){
 const dx=s.p[0]-rw.x,dz=s.p[2]-rw.z;
 if(!s.ap){let h=rw.h;if(Math.cos(h-Math.atan2(-dx,dz))<0)h+=Math.PI;
  s.ap={h,psi:att.hdg,v:Math.hypot(s.v[0],s.v[2]),vy:s.v[1],bank:att.roll,st:s.ground?'despegue':'ruta'};}
 const m=s.ap,h=m.h,ux=Math.sin(h),uz=-Math.cos(h),along=dx*ux+dz*uz,cross=-dx*uz+dz*ux,y=s.p[1]-a.h;
 const R=Math.max(600,m.v*m.v/4.5),Lf=Math.max(5000,R*2.5),aim=-rw.len/2+250,togo=aim-along;
 let hdg=h,vt=a.vr*1.7,vy=0;s.flaps=0;
 const far=Math.hypot(dx,dz);if(!m.cruise)m.cruise=Math.max(800,Math.min(a.vm>150?10500:3000,far*.04));
 if(m.st==='despegue'){hdg=m.psi;vt=a.vr*1.6;vy=m.v>a.vr?8:0;if(y-ground>150)m.st='ruta';}
 if(m.st==='ruta'){const k=aim-Lf-along,tx=ux*k+uz*cross,tz=uz*k-ux*cross,d=Math.hypot(tx,tz);hdg=Math.atan2(tx,-tz);
  const climb=a.vm>150?18:9,alt=Math.max(Math.min(rw.elev+m.cruise,rw.elev+Lf*.052+d*.05),ground+250);vy=cl((alt-y)*.15,-climb,climb);
  if(d>60000&&y-ground>600)vt=Math.max(vt,a.vm*.75);
  if(d<R*1.3)m.st='final';}
 if(m.st==='final'){hdg=h-Math.atan(cross/(R*.5));vt=a.vr*1.2;s.flaps=1;
  const lined=Math.abs(cross)<60&&Math.cos(m.psi-h)>.98,alt=rw.elev+cl(togo*.052,lined?0:150,Lf*.052);
  vy=cl((alt-y)*.3-(lined&&togo>0?m.v*.052:0),-12,8);
  if(togo<-rw.len*.3&&y-rw.elev>15)m.st='ruta';else if(lined&&y-rw.elev<12&&togo<500)m.st='flare';}
 if(m.st==='flare'){hdg=h-cl(cross*.01,-.05,.05);vt=a.vr;vy=-1.5;s.flaps=1;}
 if(m.st==='frenado'){hdg=h-cl(cross*.01,-.1,.1);vt=0;s.flaps=1;}
 const w=s.ground?.25:Math.min(.2,4.5/Math.max(m.v,1)),turn=cl(wr(hdg-m.psi)*.8,-w,w);
 m.psi=wr(m.psi+turn*dt);m.v+=cl(vt-m.v,-(s.ground?4:3)*dt,4*dt);m.vy+=cl(vy-m.vy,-5*dt,5*dt);
 s.v=[Math.sin(m.psi)*m.v,m.vy,-Math.cos(m.psi)*m.v];for(let i=0;i<3;i++)s.p[i]+=s.v[i]*dt;
 const floor=(m.st==='flare'||m.st==='frenado'?rw.elev:m.st==='final'?Math.min(under,rw.elev):under)+a.h;
 if(s.p[1]<=floor+.05){s.p[1]=floor;s.v[1]=m.vy=Math.max(0,m.vy);s.ground=true;if(m.st==='flare')m.st='frenado';}else s.ground=false;
 m.bank+=cl((s.ground?0:Math.atan(m.v*turn/9.81))-m.bank,-.5*dt,.5*dt);
 const pitch=s.ground?0:cl(Math.atan2(m.vy,Math.max(m.v,20))+.04,-.15,.2),cy=Math.cos(-m.psi/2),sy=Math.sin(-m.psi/2),cx=Math.cos(pitch/2),sx=Math.sin(pitch/2),cz=Math.cos(-m.bank/2),sz=Math.sin(-m.bank/2);
 s.q=[cy*sx*cz+sy*cx*sz,sy*cx*cz-cy*sx*sz,cy*cx*sz-sy*sx*cz,cy*cx*cz+sy*sx*sz];
 s.w=[0,0,0];s.stall=false;s.alpha=.04;c.roll=cl(turn*6,-1,1);c.pitch=cl(vy*.05,-.5,.5);c.yaw=0;
 c.thr=m.st==='frenado'?0:cl(vt/a.vm+.25+m.vy*.04,.2,1);
};
})(typeof window!=='undefined'?(window.S=window.S||{}):global);
