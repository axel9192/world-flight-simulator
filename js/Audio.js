S.Audio=function(){
 const a=new AudioContext(),gain=(v,to)=>{const g=a.createGain();g.gain.value=v;g.connect(to||a.destination);return g;};
 const eg=gain(0),lp=a.createBiquadFilter();lp.frequency.value=600;lp.connect(eg);
 const osc=[1,1.51].map(()=>{const o=a.createOscillator();o.type='sawtooth';o.connect(lp);o.start();return o;});
 const buf=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 function noise(f){const s=a.createBufferSource(),b=a.createBiquadFilter(),g=gain(0);s.buffer=buf;s.loop=true;b.frequency.value=f;s.connect(b);b.connect(g);s.start();return g;}
 const wind=noise(900),rain=noise(4000),horn=a.createOscillator(),hg=gain(0);horn.frequency.value=520;horn.connect(hg);horn.start();
 return{update(s,cockpit,storm){const t=a.currentTime,set=(p,v)=>p.setTargetAtTime(v,t,.1),V=Math.hypot(...s.v),on=s.crash?0:1;
  osc.forEach((o,i)=>set(o.frequency,(38+s.thr*70)*(i?1.51:1)));set(eg.gain,on*(.04+s.thr*.09)*(cockpit?.6:1));set(lp.frequency,cockpit?350:900);
  set(wind.gain,on*Math.min(.25,V*V/25000));set(rain.gain,storm?.08:0);set(hg.gain,s.stall&&on?.08:0);}};
};
