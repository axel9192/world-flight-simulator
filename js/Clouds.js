S.Clouds=function(scene,ren){
 const T=THREE,u={off:{value:new T.Vector2()},y0:{value:900},col:{value:new T.Color(1,1,1)},cover:{value:.42},tint:{value:new T.Color(1,1,1)},thick:{value:900},size:{value:new T.Vector3(900,900,900)},dens:{value:1},sun:{value:new T.Vector3(.5,.55,-.65).normalize()}};
 const mat=new T.ShaderMaterial({uniforms:u,defines:{STEPS:24},depthWrite:false,depthTest:false,blending:T.NoBlending,
 vertexShader:`#include <common>
 #include <logdepthbuf_pars_vertex>
 varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
 #include <logdepthbuf_vertex>
 }`,
 fragmentShader:`#include <common>
 #include <logdepthbuf_pars_fragment>
 uniform vec2 off;uniform vec3 tint;uniform float y0,cover,thick,dens;uniform vec3 size;uniform vec3 col,sun;varying vec3 w;
 float h(vec3 p){p=fract(mod(p,289.)*.3183099+.1)*17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1)),f.x),f.y),f.z);}
 float den(vec3 p){float y=(p.y-y0)/thick;if(y<0.||y>1.)return 0.;vec3 q=(p+vec3(off.x,0,off.y))/size;
  float f=n(q)*.6+n(q*2.7)*.27+n(q*7.3)*.13;return clamp((f-1.+cover)*4.,0.,1.)*smoothstep(0.,.15,y)*smoothstep(1.,.4,y);}
 void main(){
 #include <logdepthbuf_fragment>
  vec3 d=normalize(w-cameraPosition);float dy=abs(d.y)<1e-4?1e-4:d.y;
  float a=(y0-cameraPosition.y)/dy,b=(y0+thick-cameraPosition.y)/dy,t=max(min(a,b),0.),end=min(max(a,b),min(t+5000.,22000.));
  if(end<=t)discard;float st=(end-t)/float(STEPS),al=0.;vec3 c=vec3(0);t+=st*.35*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.0058))));
  for(int i=0;i<STEPS;i++){vec3 p=cameraPosition+d*t;float k=den(p);
   if(k>.01){float light=exp(-den(p+sun*180.)*2.2),o=1.-exp(-k*st*.008*dens);c+=(1.-al)*o*col*(.5+.65*light);al+=(1.-al)*o;if(al>.97)break;}t+=st;}
  if(al<.01)discard;float fd=1.-smoothstep(18000.,30000.,t);gl_FragColor=vec4(c*tint*fd,al*fd);}`});
 mat.color=u.col.value;mat.emissive=new T.Color();
 const group=new T.Group(),box=new T.Mesh(new T.BoxGeometry(60000,900,60000),mat);box.position.y=450;box.frustumCulled=false;group.position.y=900;group.add(box);
 const own=new T.Scene();own.add(group);const rt=new T.WebGLRenderTarget(4,4),size=new T.Vector2(),old=new T.Color();
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{map:{value:rt.texture}},depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.999999,1.);}',fragmentShader:'uniform sampler2D map;varying vec2 v;void main(){gl_FragColor=texture2D(map,v);}'}));
 quad.frustumCulled=false;quad.renderOrder=1;scene.add(quad);
 // [altura sobre el suelo, espesor, cobertura, densidad, tamaño x, y, z]
 const types={Niebla:[900,600,.3,.6,900,900,900],Lluvia:[700,1400,.68,1,2000,900,2000],Despejado:[900,900,.42,1,900,900,900],Viento:[1200,1100,.5,1,1300,700,900],Estratos:[600,350,.7,.6,3500,600,3500],Cirros:[6000,300,.45,.08,5000,300,500],Tormenta:[700,4500,.55,1.5,2600,1800,2600]};
 const api={u,mat,mesh:group,ground:0,res:.3,on:true,update(w,dt){u.off.value.x-=w[0]*dt;u.off.value.y-=w[2]*dt;},
  frame(cam,name){const[h,th,cv,dn,x,y,z]=types[name],y0=api.ground+h,inside=cam.position.y>y0-5&&cam.position.y<y0+th+5;
   u.y0.value=y0;u.thick.value=th;u.cover.value=cv;u.dens.value=dn;u.size.value.set(x,y,z);
   box.scale.y=th/900;box.position.y=th/2;group.position.set(cam.position.x,y0,cam.position.z);
   const side=inside?T.BackSide:T.FrontSide;if(mat.side!==side){mat.side=side;mat.needsUpdate=true;}
   quad.visible=api.on;if(!api.on)return;quad.material.depthTest=cam.position.y<y0;
   ren.getDrawingBufferSize(size).multiplyScalar(api.res).floor();if(rt.width!==size.x||rt.height!==size.y)rt.setSize(size.x,size.y);
   ren.getClearColor(old);const al=ren.getClearAlpha();ren.setClearColor(0,0);ren.setRenderTarget(rt);ren.clear();cam.updateMatrixWorld();ren.render(own,cam);ren.setRenderTarget(null);ren.setClearColor(old,al);}};
 return api;
};
