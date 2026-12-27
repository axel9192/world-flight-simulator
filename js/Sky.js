S.Sky=function(scene,dir){
 const T=THREE,u={sun:{value:dir},haze:{value:new T.Color()},alt:{value:0},clear:{value:1},dusk:{value:0},night:{value:0}};
 const m=new T.Mesh(new T.SphereGeometry(100,32,24),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthTest:false,depthWrite:false,
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 sun,haze;uniform float alt,clear,dusk,night;varying vec3 d;
  void main(){vec3 v=normalize(d);float mu=dot(v,sun),h=max(v.y+sqrt(2.*max(alt,0.)/6371000.),0.),air=exp(-alt/9000.);
   vec3 beta=vec3(.058,.135,.331);
   vec3 ray=(1.-exp(-beta*air*2.2/(h+.15)))*.75*(1.+mu*mu)*.8;
   vec3 c=mix(ray,haze,exp(-h*9.)*air);
   c+=vec3(1.,.85,.6)*(pow(max(mu,0.),350.)*.5+smoothstep(.9996,.9998,mu)*8.)*clear;
   c=mix(c,vec3(1.,.4,.13),dusk*exp(-h*6.)*(.35+.65*pow(max(mu,0.),3.)));c=mix(c,vec3(.01,.015,.04),night);
   c+=night*step(.998,fract(sin(dot(floor(v*260.),vec3(12.9,78.2,37.7)))*437.5))*h;
   gl_FragColor=vec4(mix(haze,c,clear),1.);}`}));
 m.renderOrder=-1;m.frustumCulled=false;scene.add(m);
 return{u,update(cam,fog,storm){m.position.copy(cam.position);u.haze.value.copy(fog.color);u.alt.value=cam.position.y;u.clear.value=storm?.1:1;}};
};
