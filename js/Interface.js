S.Interface=function(){
 const $=id=>document.getElementById(id),D=180/Math.PI,cell=(v,u)=>`<span><b>${v}</b>${u}</span>`;
 let t=0;return{update(s,cam,wx){if(performance.now()-t<100)return;t=performance.now();const a=S.Physics.attitude(s.q);
  $('data').innerHTML=cell(Math.round(Math.hypot(...s.v)*3.6),'km/h')+cell(Math.round(s.p[1]),'m')+cell(Math.round((a.hdg*D+360)%360)+'°','rumbo');
  $('info').textContent=`Vertical ${s.v[1].toFixed(1)} m/s\nMotor ${Math.round(s.thr*100)} %\nFlaps ${s.flaps?'abajo':'arriba'}\nÁngulo de ataque ${Math.round(s.alpha*D)}°\nClima: ${wx}\nCámara: ${cam}`;
  $('hz').style.transform=`rotate(${-a.roll*D}deg) translateY(${a.pitch*D*1.2}px)`;
  $('msg').textContent=s.crash?'Accidente. Pulsa Reiniciar.':s.stall?'Pérdida: baja el morro':'';}};
};
