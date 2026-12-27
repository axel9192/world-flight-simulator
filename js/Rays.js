// Rayos de sol (dispersión radial) y destellos de lente
S.Rays=function(dir){
 const T=THREE,pass=new T.ShaderPass({uniforms:{tDiffuse:{value:null},sun:{value:new T.Vector2()},power:{value:0}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 sun;uniform float power;varying vec2 v;
  void main(){vec4 c=texture2D(tDiffuse,v);vec2 d=(sun-v)/40.,p=v;float w=1.;vec3 r=vec3(0);
   for(int i=0;i<32;i++){p+=d;r+=max(texture2D(tDiffuse,p).rgb-.85,0.)*w;w*=.95;}
   for(int i=1;i<4;i++){vec2 g=mix(sun,vec2(.5),float(i)*.7);r+=vec3(.25,.4,.6)*smoothstep(.04*float(i),0.,distance(v,g))*.6*step(.6,texture2D(tDiffuse,sun).r);}
   gl_FragColor=vec4(c.rgb+r*.12*power,c.a);}`});
 const p=new T.Vector3(),f=new T.Vector3();
 pass.frame=(cam,storm)=>{cam.updateMatrixWorld();p.copy(cam.position).addScaledVector(dir,1000).project(cam);cam.getWorldDirection(f);
  pass.uniforms.sun.value.set(p.x*.5+.5,p.y*.5+.5);pass.uniforms.power.value=storm?0:Math.max(0,f.dot(dir));};
 return pass;
};
