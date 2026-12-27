// Edificios de OpenStreetMap (ODbL) por celdas: fachada, color y tejado según tipo y tamaño
S.Buildings=function(){
 const T=THREE,SIZE=.012,cells=new Map();let busy=false,next=0,mats;
 function tex(bg,glass,cols,rows,ww,wh){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,128,128);
  const dx=128/cols,dy=128/rows;for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){x.fillStyle=glass[(i*3+j*5)%glass.length];x.fillRect(i*dx+dx*(1-ww)/2,j*dy+dy*.2,dx*ww,dy*wh);x.fillStyle='#0003';x.fillRect(i*dx,j*dy,dx,2);}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/12,1/12.8);t.anisotropy=8;return t;}
 const hex=['#d9c9b0','#c98f6b','#e6e0d4','#b7a68f','#d8b48a','#a9aeb2','#cdbfae'],roofs=['#9c4a32','#8a3f2c','#6f6a64','#a85a3c'];
 function tint(g,c){const col=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)col.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g;}
 const slice=(g,r)=>{const o=new T.BufferGeometry();for(const[n,a]of Object.entries(g.attributes))o.setAttribute(n,new T.BufferAttribute(a.array.slice(r.start*a.itemSize,(r.start+r.count)*a.itemSize),a.itemSize));return o;};
 function pitched(pts,y,h){const c=pts.reduce((s,p)=>s.add(p),new T.Vector2()).divideScalar(pts.length),v=[];
  for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];v.push(a.x,y,-a.y,b.x,y,-b.y,c.x,y+h,-c.y);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(v.length/3*2).fill(0),2));g.computeVertexNormals();return g;}
 async function load(terrain,cell){
  const s=cell.i*SIZE,w=cell.j*SIZE,q=`[out:json][timeout:20];way(${s},${w},${s+SIZE},${w+SIZE})[~"^building(:part)?$"~"."];out geom 2000;`;
  const res=await fetch(S.config.buildings,{method:'POST',body:new URLSearchParams({data:q}),signal:AbortSignal.timeout(25000)});if(!res.ok)throw res.status;
  const parts=[[],[],[],[]];// azoteas y tejados, viviendas, oficinas, cristal
  for(const b of(await res.json()).elements){const t=b.tags,kind=t.building||'',id=b.id;if(!b.geometry||b.geometry.length<4)continue;
   const pts=b.geometry.slice(0,-1).map(p=>{const[x,z]=terrain.local(p.lat,p.lon);return new T.Vector2(x,-z);});
   if(S.Landmarks.covers(b.geometry[0].lat,b.geometry[0].lon))continue;
   if(T.ShapeUtils.isClockWise(pts))pts.reverse();
   const area=Math.abs(T.ShapeUtils.area(pts)),typical={house:6,detached:6,apartments:16,church:16,cathedral:28,industrial:8,warehouse:8,hotel:22,office:24,retail:5,garage:3}[kind]||(area<120?5:area<600?9:12)+id%3*1.5;
   const h=parseFloat(t.height)||parseFloat(t['building:levels'])*3.2||typical,min=parseFloat(t.min_height)||0;if(h<=min)continue;
   const y=terrain.height(pts[0].x,-pts[0].y),type=h>45||t['building:material']==='glass'?3:/office|commercial|retail|industrial|warehouse/.test(kind)||area>900?2:1;
   const wall=t['building:colour']||(type===3?'#bcd0e0':hex[id%hex.length]),slope=t['roof:shape']?t['roof:shape']!=='flat':h<10&&area<350&&pts.length<8;
   const g=new T.ExtrudeGeometry(new T.Shape(pts),{depth:h-min,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,y+min,0);
   for(const r of g.groups)parts[r.materialIndex?type:0].push(tint(slice(g,r),r.materialIndex?wall:t['roof:colour']||'#8d8a85'));g.dispose();
   if(slope)parts[0].push(tint(pitched(pts,y+h,Math.min(4,Math.sqrt(area)*.25)),t['roof:colour']||roofs[id%roofs.length]));
   else if(area>250&&h>9){const c=pts[0].clone().lerp(pts[pts.length>>1],.5),u=new T.BoxGeometry(4,2.2,3).toNonIndexed();u.translate(c.x,y+h+1.1,-c.y);parts[0].push(tint(u,'#b4b6b8'));}}
  parts.forEach((list,i)=>{if(!list.length)return;const m=new T.Mesh(T.BufferGeometryUtils.mergeBufferGeometries(list),mats[i]);terrain.anchor(m);cell.meshes.push(m);list.forEach(g=>g.dispose());});}
 return{update(terrain,p,v,cam){
  if(busy||performance.now()<next||p[1]-terrain.height(p[0],p[2])>2500)return;
  const M=map=>new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide});
  mats=mats||[M(null),M(tex('#f2efe8',['#34495c','#4b6275','#2c3a48'],4,4,.45,.5)),M(tex('#d9d9d6',['#3e5a72','#56748c'],6,4,.8,.55)),M(tex('#8fa3b5',['#5b86a8','#77a0bf','#46708f'],6,4,.94,.78))];
  const[la,lo]=terrain.geo(p[0]+v[0]*12,p[2]+v[2]*12),ci=Math.floor(la/SIZE),cj=Math.floor(lo/SIZE);
  const near=[[0,0],[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,-1],[1,-1],[-1,1]].map(([a,b])=>[ci+a,cj+b]).find(([i,j])=>{if(cells.has(i+','+j))return false;if(i===ci&&j===cj)return true;
   const[x,z]=terrain.local((i+.5)*SIZE,(j+.5)*SIZE),f=cam.getWorldDirection(new T.Vector3()),dx=x-cam.position.x,dz=z-cam.position.z;return dx*f.x+dz*f.z>0;});
  if(!near)return;const cell={i:near[0],j:near[1],meshes:[]},key=near.join(',');cells.set(key,cell);busy=true;
  load(terrain,cell).then(()=>next=performance.now()+1500,()=>{cells.delete(key);next=performance.now()+20000;}).finally(()=>busy=false);
  for(const[k,c]of cells){if(cells.size<=14)break;if(Math.abs(c.i-ci)>2||Math.abs(c.j-cj)>2){c.meshes.forEach(m=>{terrain.release(m);m.geometry.dispose();});cells.delete(k);}}}};
};
