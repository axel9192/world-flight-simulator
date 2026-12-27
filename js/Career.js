// Carrera de piloto: aerolínea, aeropuertos del mundo, preparación del vuelo, cámara rápida, clima y tráfico reales
(function(){
const $=id=>document.getElementById(id),el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
const rnd=(a,b)=>Math.floor(a+Math.random()*(b-a+1));
// Nombres solo como referencia dentro del juego; no hay afiliación con ninguna aerolínea
const LINES=[['Aeroméxico','#0b2343'],['Volaris','#8a2a82'],['Viva','#2e9e4f'],['American Airlines','#9aa4ae'],['United','#1b3f8f'],['Delta','#98002e'],['Air Canada','#c8102e'],['LATAM','#2a0d6b'],['Avianca','#da291c'],['Iberia','#c4122f'],['Air France','#002157'],['Lufthansa','#05164d'],['KLM','#00a1e4'],['British Airways','#075aaa'],['Emirates','#d71921'],['Qatar Airways','#5c0632'],['ANA','#00467f'],['Qantas','#e0001b']];
let save={line:'Aeroméxico',color:'#0b2343',own:'',flights:0,km:0,money:0,at:'',best:0};
try{Object.assign(save,JSON.parse(localStorage.getItem('carrera'))||{});}catch(e){}
const store=()=>{try{localStorage.setItem('carrera',JSON.stringify(save));}catch(e){}};
const rank=()=>save.flights<5?'Primer oficial':save.flights<20?'Capitán':'Comandante instructor';
const airline=()=>save.own||save.line;
let country;try{country=new Intl.DisplayNames(['es'],{type:'region'});}catch(e){country={of:c=>c};}
const place=a=>({n:`${a[2]||a[1]} (${a[0]})`,lat:a[4],lon:a[5],c:'Aeropuertos',full:a[1]});
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const byCode=c=>S.airports.find(a=>a[0]===c);
const km=(a,b)=>{const R=Math.PI/180,p=a.lat*R,q=b.lat*R,h=Math.sin((q-p)/2)**2+Math.cos(p)*Math.cos(q)*Math.sin((b.lon-a.lon)*R/2)**2;return 12742*Math.asin(Math.sqrt(h));};

function menu(sel){
 const box=el('div','','career'),info=el('p'),pick=el('select'),own=el('input'),color=el('input'),go=$('go');
 pick.setAttribute('aria-label','Aerolínea');LINES.forEach(([n])=>pick.append(new Option(n,n)));pick.append(new Option('Crear mi aerolínea…','*'));
 own.placeholder='Nombre de tu aerolínea';color.type='color';color.setAttribute('aria-label','Color de tu aerolínea');
 const refresh=()=>{info.textContent=`${rank()} de ${airline()} · ${save.flights} vuelos · ${Math.round(save.km)} km · $${save.money}`;own.hidden=color.hidden=pick.value!=='*';};
 pick.value=save.own?'*':save.line;own.value=save.own;color.value=save.color;
 pick.onchange=()=>{if(pick.value!=='*'){save.line=pick.value;save.own='';save.color=LINES.find(l=>l[0]===pick.value)[1];color.value=save.color;}else save.own=own.value||'Mi aerolínea';store();refresh();};
 own.onchange=()=>{save.own=own.value.trim()||'Mi aerolínea';store();refresh();};color.onchange=()=>{save.color=color.value;store();};
 const route=el('p'),show=()=>{const a=sel.from,b=sel.to;route.textContent=`✈ ${a.n} → ${b?b.n+' · '+Math.round(km(a,b))+' km':'elige destino'}`;};
 function finder(label,key){const i=el('input'),r=el('div','','results');i.placeholder=label;i.setAttribute('aria-label',label);
  i.oninput=()=>{const q=norm(i.value.trim());r.replaceChildren();if(q.length<2)return;
   const exact=S.airports.filter(a=>a[0].toLowerCase()===q),rest=S.airports.filter(a=>a[0].toLowerCase()!==q&&norm(`${a[1]} ${a[2]} ${country.of(a[3])}`).includes(q));
   for(const a of exact.concat(rest).slice(0,7)){const b=el('button',`${a[0]} · ${a[2]||a[1]}, ${country.of(a[3])}`);b.type='button';b.onclick=()=>{sel[key]=place(a);i.value=b.textContent;r.replaceChildren();show();};r.append(b);}};
  return[i,r];}
 box.append(el('h2','Mi carrera de piloto'),info,pick,own,color,...finder('Salgo de: ciudad, país o código (MEX, CUN…)','from'),...finder('Vuelo a: cualquier lugar del mundo','to'),route);
 $('plane').before(box);
 $('plane').value='5';
 const last=byCode(save.at)||byCode('MEX');if(last)sel.from=place(last);
 refresh();show();
 for(const[id,v]of[['weather','Real (en vivo)'],['time','Real (en vivo)']]){const o=new Option(v,'live');$(id).prepend(o);$(id).value='live';}
}

// ---------- Preparación y embarque (solo botones: no gasta rendimiento) ----------
function preflight(ctx,done){
 const{sel,radio}=ctx,pane=el('div','','sheet');document.body.append(pane);S.paused=true;
 const dist=sel.to?km(sel.from,sel.to):300,pax=rnd(90,180),bags=Math.round(pax*rnd(12,18)),need=Math.round((2500+dist*3.2)/100)*100;
 const flight=airline().slice(0,2).toUpperCase()+rnd(100,999),end=()=>{pane.remove();S.paused=false;done();};
 function page(title,note,items,next){
  const list=el('div'),ok=el('button','Continuar','main'),skip=el('button','Saltar preparación','skip');let left=items.length,turn=0;ok.disabled=left>0;
  items.forEach(([text,result,fault],i)=>{const b=el('button',text);b.onclick=()=>{
    if(fault&&!b.dataset.seen){b.dataset.seen=1;b.textContent='⚠ '+fault+' · toca para llamar a mantenimiento';b.className='warn';return;}
    if(next.ordered&&i!==turn){radio('Sigue la lista en orden.');return;}turn++;
    b.textContent='✓ '+text+(result?' · '+result:'');b.className='ok';b.disabled=true;if(--left===0)ok.disabled=false;};list.append(b);});
  ok.onclick=next;skip.onclick=end;pane.replaceChildren(el('h2',title),el('p',note),list,ok,skip);pane.scrollTop=0;}
 const fault=t=>Math.random()<.15?t:'';
 function walk(){page('1. Revisión exterior',`Vuelo ${flight} · ${airline()} · ${sel.from.n} → ${sel.to?sel.to.n:'vuelo local'}`,[
  ['Revisar llantas','en buen estado',fault('Llanta con poca presión')],['Buscar fugas de aceite','sin fugas',fault('Gotas de aceite bajo el motor')],
  ['Buscar golpes en alas y fuselaje','sin daños'],['Revisar sensores','destapados',fault('Sensor de velocidad tapado')]],cockpit);}
 function cockpit(){page('2. Cabina: computadora de vuelo',`Distancia ${Math.round(dist)} km. Toca cada dato para cargarlo.`,[
  ['Programar ruta',sel.to?sel.to.n:'circuito local'],['Peso de pasajeros',pax+' personas'],['Peso de maletas',bags+' kg'],['Cargar combustible',need+' kg con reserva']],check);}
 function check(){const n=board;n.ordered=true;page('3. Lista de seguridad','En orden, de arriba hacia abajo.',[
  ['Freno de estacionamiento','puesto'],['Batería y energía','encendidas'],['Instrumentos','verificados'],['Flaps','revisados'],['Radio','en 118.1'],['Oxígeno y alarmas','probados']],n);}
 function board(){page('4. Embarque',`${pax} pasajeros abordando.`,[
  ['Pedir permiso de salida a la torre','autorizado'],['Carga de combustible y equipaje','completa'],['Sobrecargos: cabina lista','confirmado'],['Cerrar puerta principal','cerrada'],['Pedir tractor de remolque','avión fuera de la puerta']],end);}
 walk();
}

// ---------- Durante el vuelo ----------
const WARPS=[1,2,4,8,16,32];
function flight(ctx){
 const{sel,radio,terrain,scene}=ctx;let warp=1,flown=false,prevGround=true,prevVy=0,logged=false,live=0,arrivedWx=false,bumps=0,nextBump=200,zone=0,planes=[],next=0,busy=false;
 const dest=sel.to,hud=$('hud');
 const fast=el('button','⏩ x1','warp');hud.append(fast);
 const cruise=el('div','','cruise');cruise.hidden=true;const bar=el('progress'),line=el('p'),slow=el('button','⏩ Cambiar velocidad','main'),stop=el('button','Ver el avión (x1)');
 cruise.append(el('h2','Crucero'),line,bar,slow,stop);document.body.append(cruise);
 const total=dest?km(sel.from,dest):0;bar.max=total||1;
 const cycle=()=>{if(!ctx.auto()){radio('La cámara rápida funciona con el piloto automático encendido.');return;}warp=WARPS[(WARPS.indexOf(warp)+1)%WARPS.length];};
 fast.onclick=slow.onclick=cycle;stop.onclick=()=>warp=1;
 // clima y hora reales
 async function weather(p){try{
  const d=await(await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=weather_code,cloud_cover,wind_speed_10m,is_day,temperature_2m&timezone=auto`,{signal:AbortSignal.timeout(8000)})).json(),c=d.current;
  const k=c.weather_code,name=k>=95?'Tormenta':k===45||k===48?'Niebla':k>=51?'Lluvia':c.cloud_cover>75?'Estratos':c.wind_speed_10m>30?'Viento':c.cloud_cover>35?'Cirros':'Despejado';
  const hour=new Date(Date.now()+d.utc_offset_seconds*1000).getUTCHours(),time=!c.is_day?3:hour<9?1:hour>=17?2:0;
  ctx.setSky($('weather').value==='live'?name:null,$('time').value==='live'?time:null);
  radio(`Clima real en ${p.n}: ${name.toLowerCase()}, ${Math.round(c.temperature_2m)} °C, ${hour} h locales.`);
 }catch(e){radio('No hay clima en vivo ahora; uso cielo despejado.');ctx.setSky($('weather').value==='live'?'Despejado':null,$('time').value==='live'?0:null);}}
 weather(sel.from);
 // tráfico aéreo real (ADS-B de airplanes.live): máximo 10 aviones muy simples
 const geo=new THREE.ConeGeometry(9,45,5).rotateX(-Math.PI/2),wing=new THREE.BoxGeometry(44,2,7),mat=new THREE.MeshLambertMaterial({color:0xe8edf2});
 const pool=Array.from({length:10},()=>{const m=new THREE.Group();m.add(new THREE.Mesh(geo,mat),new THREE.Mesh(wing,mat));m.visible=false;scene.add(m);return m;});
 function traffic(s,dt){
  if(!busy&&performance.now()>next&&warp===1){busy=true;next=performance.now()+20000;const[la,lo]=terrain.geo(s.p[0],s.p[2]);
   fetch(`https://api.airplanes.live/v2/point/${la.toFixed(3)}/${lo.toFixed(3)}/40`,{signal:AbortSignal.timeout(8000)}).then(r=>r.json())
    .then(d=>planes=(d.ac||[]).filter(a=>a.lat&&typeof a.alt_baro==='number'&&a.gs>60).slice(0,10).map(a=>({lat:a.lat,lon:a.lon,alt:a.alt_baro*.3048,v:a.gs*.514,h:(a.track||0)*Math.PI/180,age:0})))
    .catch(()=>{planes=[];next=performance.now()+90000;}).finally(()=>busy=false);}
  pool.forEach((m,i)=>{const a=planes[i];m.visible=!!a&&warp===1;if(!a)return;a.age+=dt;const[x,z]=terrain.local(a.lat,a.lon);
   m.position.set(x+Math.sin(a.h)*a.v*a.age,a.alt,z-Math.cos(a.h)*a.v*a.age);m.rotation.y=-a.h;});}
 return{
  get warp(){return warp;},get map(){return warp>=16;},
  // se llama una vez por cuadro
  update(s,dt,cam){
   const agl=s.p[1]-terrain.height(s.p[0],s.p[2]),here=terrain.geo(s.p[0],s.p[2]),left=dest?km({lat:here[0],lon:here[1]},dest):0;
   if(!s.ground&&agl>30)flown=true;
   // cerca del suelo o del destino siempre a velocidad normal
   if(warp>1&&(!ctx.auto()||agl<300||(dest&&left<45))){warp=1;radio('Velocidad normal para esta fase del vuelo.');}
   fast.hidden=!ctx.auto();fast.textContent='⏩ x'+warp;
   cruise.hidden=warp<16;if(!cruise.hidden){bar.value=Math.max(0,total-left);const min=left/(Math.max(Math.hypot(s.v[0],s.v[2]),50)*.06);
    line.textContent=`${airline()} · x${warp}\n${dest?Math.round(left)+' km para '+dest.n+'\nVuelo restante: '+Math.floor(min/60)+' h '+Math.round(min%60)+' min (≈'+Math.max(1,Math.round(min/warp))+' min reales)':''}\nAltitud ${Math.round(s.p[1])} m`;}
   // cambios de frecuencia y turbulencia en crucero
   if(flown&&dest&&agl>800){const z=Math.floor((total-left)/400);if(z>zone){zone=z;radio(`Cambie a frecuencia ${rnd(119,135)}.${rnd(1,9)}. Nuevo centro de control.`);}
    nextBump-=dt*warp;if(nextBump<0){nextBump=rnd(150,500);bumps=5;radio('Zona de turbulencia. Cinturones abrochados.');}}
   if(bumps>0){bumps-=dt;cam.position.y+=(Math.random()-.5)*.5;cam.position.x+=(Math.random()-.5)*.3;}
   if(dest&&!arrivedWx&&flown&&left<70){arrivedWx=true;weather(dest);}
   // aterrizaje: calificación, paga y siguiente salida
   if(s.ground&&!prevGround&&flown&&!s.crash){live=Math.max(0,-prevVy);}
   if(!logged&&flown&&s.ground&&!s.crash&&Math.hypot(...s.v)<4&&(!dest||left<6)){logged=true;
    const score=Math.max(10,Math.min(100,Math.round(110-live*22))),pay=Math.round((dest?total:40)*2+score*5);
    save.flights++;save.km+=dest?total:0;save.money+=pay;save.best=Math.max(save.best,score);const code=(dest||sel.from).n.match(/\((\w{3})\)/);if(code)save.at=code[1];store();
    const pane=el('div','','sheet'),ok=el('button','Aceptar','main');ok.onclick=()=>pane.remove();
    pane.append(el('h2','Vuelo completado'),el('p',`Aterrizaje: ${score}/100\nPaga: $${pay}\n${rank()} de ${airline()}\n\nNoche de hotel en ${(dest||sel.from).n}. Tu siguiente vuelo sale desde ahí.`),ok);document.body.append(pane);}
   prevGround=s.ground;prevVy=s.v[1];
   traffic(s,dt);
  }};
}
S.Career={menu,preflight,flight,get color(){return parseInt(save.color.slice(1),16);}};
})();
