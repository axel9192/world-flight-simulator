// Oclusión ambiental en espacio de pantalla (profundidad logarítmica)
S.AO=function(cam){
 const T=THREE,pass=new T.ShaderPass({uniforms:{tDiffuse:{value:null},tDepth:{value:null},res:{value:new T.Vector2()},lf:{value:1},proj:{value:1}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tDiffuse,tDepth;uniform vec2 res;uniform float lf,proj;varying vec2 v;
  float z(vec2 p){return exp2(texture2D(tDepth,p).x*lf)-1.;}
  void main(){vec4 c=texture2D(tDiffuse,v);float d=z(v),o=0.;
   if(d<1500.){float px=clamp(1.5*proj*res.y/d,3.,40.),a0=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.0058))))*.39;
    for(int i=0;i<8;i++){float a=a0+float(i)*.3927;vec2 s=vec2(cos(a),sin(a))*px*(.3+.1*float(i))/res;
     float m=2./(1./z(v+s)+1./z(v-s)),k=d-m;o+=smoothstep(d*.002,.3+d*.004,k)*(1.-smoothstep(2.,5.,k));}}
   gl_FragColor=vec4(c.rgb*(1.-.09*o*(1.-smoothstep(800.,1500.,d))),c.a);}`});
 const draw=pass.render.bind(pass);
 pass.render=(r,w,read,...a)=>{const u=pass.uniforms;u.tDepth.value=read.depthTexture;u.res.value.set(read.width,read.height);
  u.lf.value=Math.log2(cam.far+1);u.proj.value=cam.projectionMatrix.elements[5]*.5;draw(r,w,read,...a);};
 return pass;
};
