// Ruta, guía de vuelo, piloto automático, radio y panel de cabina
(function(S){
const D=180/Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>((a+540)%360)-180;
S.Nav=function(scene,terrain,to,spec){
 const T=THREE,rings=[],geo=new T.TorusGeometry(45,2.5,8,32),mat=new T.MeshBasicMaterial({color:0x4fe0ff,transparent:true,opacity:.55,fog:false});
 for(let i=0;i<5;i++){const m=new T.Mesh(geo,mat);m.renderOrder=2;scene.add(m);rings.push(m);}
 const $=id=>document.getElementById(id),cv=$('panel'),g=cv.getContext('2d'),t0=Date.now();
 let flown=false,phase='',msg='',drawn=false,last=0,info={d:0,brg:0,alt:0};
 function say(t){msg=t;$('radio').textContent='📻 118.1  '+t;if('speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='es-ES';u.rate=1.1;speechSynthesis.speak(u);}
  setTimeout(()=>{if(msg===t)$('radio').textContent='';},9000);}
 function dial(x,label,val,frac){g.strokeStyle='#ffffff44';g.lineWidth=5;g.beginPath();g.arc(x,52,38,2.36,7.07);g.stroke();g.strokeStyle='#ffb627';g.beginPath();g.arc(x,52,38,2.36,2.36+4.71*clamp(frac,0,1));g.stroke();
  g.fillStyle='#fff';g.font='bold 20px sans-serif';g.fillText(val,x,56);g.font='11px sans-serif';g.fillText(label,x,76);}
 return{lands:to.h!==undefined,radio(){say(msg||'Sin mensajes');},
  auto(att,s,c,dt){const[x,z]=terrain.local(to.lat,to.lon),was=s.ap&&s.ap.st;
   S.autopilot(att,s,c,{x,z,h:to.h||0,len:to.len||1200,elev:terrain.destBase??terrain.height(x,z)},spec,terrain.height(s.p[0]+s.v[0]*12,s.p[2]+s.v[2]*12),dt,terrain.height(s.p[0],s.p[2]));
   if(was&&was!==s.ap.st)say('Piloto automático: '+s.ap.st+'.');},
  update(s,att,cockpit){
   const[x,z]=terrain.local(to.lat,to.lon),dx=x-s.p[0],dz=z-s.p[2],d=Math.hypot(dx,dz),elev=terrain.destBase??terrain.height(x,z);
   const brg=(Math.atan2(dx,-dz)*D+360)%360,cruise=Math.max(terrain.base,elev)+Math.max(800,Math.min(spec.vm>150?10500:3000,d*.04)),agl=s.p[1]-terrain.height(s.p[0],s.p[2]);
   info={d,brg,alt:Math.max(d<9000?elev+spec.h+d*.052:cruise,terrain.height(s.p[0]+s.v[0]*15,s.p[2]+s.v[2]*15)+(d<9000?60:400))};
   if(!drawn&&d<15000&&to.ways){S.Airport.draw(terrain,to);drawn=true;}
   // aros: crucero hacia el destino; cerca, senda de 3° alineada con la pista
   let h=to.h??brg/D;if(Math.cos(h-brg/D)<0)h+=Math.PI;const ux=Math.sin(h),uz=-Math.cos(h),end=(to.len||600)/2;
   rings.forEach((r,i)=>{if(d<9000){const back=end+i*900+200;r.position.set(x-ux*back,elev+spec.h+(back-end+150)*.052,z-uz*back);r.rotation.y=-h;}
    else{const k=700*(i+1);r.position.set(s.p[0]+dx/d*k,info.alt,s.p[2]+dz/d*k);r.rotation.y=-brg/D;}r.visible=!s.ground;});
   if(!s.ground)flown=true;const arrived=flown&&s.ground&&d<end+600&&Math.hypot(...s.v)<3;
   const p=arrived?'fin':s.ground?(phase&&phase!=='rodaje'?'pista':'rodaje'):d<9000&&!(agl<400&&s.v[1]>1)?'aprox':d<18000?'descenso':agl<400?'ascenso':'crucero';
   if(p!==phase){phase=p;say({rodaje:`Torre: autorizado a despegar rumbo ${to.n}. Rota a ${Math.round(spec.vr*3.6*.95)} kilómetros por hora.`,
    ascenso:`Salida: ascienda a ${Math.round(cruise)} metros.`,crucero:`Control: proceda rumbo ${Math.round(brg)} grados.`,descenso:'Control: inicie el descenso.',
    aprox:'Torre: autorizado a aterrizar. Siga los aros, reduzca y baje flaps.',pista:'Torre: en tierra. Frene.',fin:`Bienvenido a ${to.n}. Vuelo completado en ${Math.round((Date.now()-t0)/60000)} minutos.`}[p]);}
   if(performance.now()-last<120)return;last=performance.now();
   const V=Math.hypot(...s.v),eta=V>20?Math.round(d/V/60)+' min':'--';
   $('dest').textContent=`${to.n.split(',')[0]}\n${(d/1000).toFixed(1)} km · ${Math.round(brg)}° · ${eta}\nAltitud sugerida ${Math.round(info.alt)} m`;
   cv.hidden=!cockpit&&!$('bar').classList.contains('open');if(cv.hidden)return;
   g.clearRect(0,0,420,105);g.fillStyle='#0b1622d9';g.fillRect(0,0,420,105);g.textAlign='center';
   dial(52,'km/h',Math.round(V*3.6),V/spec.vm);dial(142,'altitud m',Math.round(s.p[1]),s.p[1]/4000);dial(232,'motor %',Math.round(s.thr*100),s.thr);
   const rel=(brg/D-att.hdg);g.save();g.translate(345,56);g.strokeStyle='#ffffff44';g.lineWidth=2;g.beginPath();g.arc(0,0,40,0,7);g.stroke();
   g.rotate(rel);g.strokeStyle='#ff4fd8';g.lineWidth=4;g.beginPath();g.moveTo(0,8);g.lineTo(0,-36);g.lineTo(-7,-25);g.moveTo(0,-36);g.lineTo(7,-25);g.stroke();g.restore();
   g.fillStyle='#fff';g.fillText(`${(d/1000).toFixed(0)} km · ${eta}`,345,100);}};
};
})(typeof window!=='undefined'?(window.S=window.S||{}):global);
