S.Controls=function(on){
 const keys={},touch={x:0,y:0},range=document.querySelector('#thr input'),st=document.getElementById('stick'),nub=st.firstElementChild;
 let thr=0,drag=null,prev=[],tb=false;
 const map={KeyV:'flaps',KeyC:'cam',KeyM:'wx',Enter:'reset'};
 addEventListener('keydown',e=>{keys[e.code]=1;if(!e.repeat&&map[e.code])on(map[e.code]);if(e.code.startsWith('Arrow'))e.preventDefault();});
 addEventListener('keyup',e=>keys[e.code]=0);
 range.oninput=()=>thr=range.value/100;
 const hide=()=>document.body.classList.toggle('clean');document.getElementById('tools').onclick=()=>document.getElementById('bar').classList.toggle('open');
 document.getElementById('clean').onclick=hide;addEventListener('keydown',e=>{if(e.code==='KeyH'&&e.target.tagName!=='INPUT')hide();});
 document.querySelectorAll('#bar button[data-a]').forEach(b=>{const a=b.dataset.a;
  if(a==='brake'){b.onpointerdown=()=>tb=true;b.onpointerup=b.onpointercancel=b.onpointerleave=()=>tb=false;}else b.onclick=()=>{b.blur();on(a);};});
 const move=e=>{const r=st.getBoundingClientRect();touch.x=S.Physics.clamp((e.clientX-r.left-63)/50,-1,1);touch.y=S.Physics.clamp((e.clientY-r.top-63)/50,-1,1);nub.style.transform=`translate(${touch.x*40}px,${touch.y*40}px)`;};
 st.onpointerdown=e=>{st.setPointerCapture(e.pointerId);move(e);};
 st.onpointermove=e=>{if(st.hasPointerCapture(e.pointerId))move(e);};
 st.onpointerup=st.onpointercancel=()=>{touch.x=touch.y=0;nub.style.transform='';};
 addEventListener('pointerdown',e=>{if(e.target.tagName==='CANVAS')drag=[e.clientX,e.clientY,e.pointerId];});
 addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag[2]){on('look',(e.clientX-drag[0])*.005,(e.clientY-drag[1])*.005);drag=[e.clientX,e.clientY,drag[2]];}});
 addEventListener('pointerup',()=>drag=null);
 const k=(a,b)=>(keys[a]?1:0)-(keys[b]?1:0),dz=v=>Math.abs(v)<.12?0:v;
 return{reset(v){thr=v||0;range.value=thr*100;},read(dt,free){
  const c={pitch:touch.y,roll:touch.x,yaw:k('KeyE','KeyQ'),brake:tb||!!keys.KeyB,move:[0,0]};
  c.pitch+=k('KeyS','KeyW');c.roll+=k('KeyD','KeyA');
  if(free)c.move=[k('ArrowRight','ArrowLeft'),k('ArrowUp','ArrowDown')];else{c.pitch+=k('ArrowDown','ArrowUp');c.roll+=k('ArrowRight','ArrowLeft');}
  let dthr=k('KeyR','KeyF');
  const g=[...(navigator.getGamepads?navigator.getGamepads():[])].find(x=>x);
  if(g){const b=i=>g.buttons[i]?g.buttons[i].value:0,ax=i=>dz(g.axes[i]||0);
   c.roll+=ax(0);c.pitch+=ax(1);c.yaw+=b(5)-b(4);dthr+=b(7)-b(6);c.brake=c.brake||b(0)>.5;
   for(const[i,a]of[[2,'flaps'],[3,'cam'],[1,'wx'],[9,'reset']]){if(b(i)>.5&&!prev[i])on(a);prev[i]=b(i)>.5;}
   if(free){c.move[0]+=ax(0);c.move[1]-=ax(1);c.roll=c.pitch=0;}
   on('look',ax(2)*2*dt,ax(3)*1.5*dt);}
  if(dthr){thr=S.Physics.clamp(thr+dthr*.6*dt,0,1);range.value=thr*100;}
  c.roll=S.Physics.clamp(c.roll,-1,1);c.pitch=S.Physics.clamp(c.pitch,-1,1);c.thr=thr;return c;}};
};
