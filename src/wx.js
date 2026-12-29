/* ───────── погода: шанс дождя, гроза, мокрый камень, радуга ───────── */
let RN=0,rnT=0,rnL=0,rnC=R(40,60),WET=0,thT=8,thQ=0,thV=0,rbw=0,envS=0,spA=0,rnN=null,rnF=null;U.uRn={value:0};
const rnK=()=>ss(.35,1,RN),rnS=()=>ss(0,.6,RN);
function rainOn(l=R(50,85)){if(rnT)return;rnT=1;rnL=l;thT=R(3,7);if(mode==='play')say(LL('Начинается дождь','It is starting to rain'),FN.length?LL('Он потушит пожары','It will put the fires out'):'',3)}
/* косые струи вокруг камеры */
const rnM=(()=>{const n=LITE?900:5200,g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const a=new Float32Array(n*4);for(let i=0;i<a.length;i++)a[i]=Math.random();g.setAttribute('iS',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=n;
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...PU,uRn:U.uRn},transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,vertexShader:`attribute vec4 iS;uniform vec3 uCam;uniform float uTime,uRn;varying float vZ,vK,vX;void main(){vec3 b=vec3(34.,26.,34.),v=vec3(6.5,-25.-6.*iS.w,2.8),p=iS.xyz*b+v*uTime;p=mod(p-uCam+b*.5,b)-b*.5+uCam;vec4 A=viewMatrix*vec4(p,1.),B=viewMatrix*vec4(p-v*.040,1.);vec4 m=mix(A,B,position.y);vec2 d=normalize(B.xy/max(.1,-B.z)-A.xy/max(.1,-A.z)+1e-5);float w=max(.0075,-m.z*.00075);m.xy+=vec2(-d.y,d.x)*position.x*w;vZ=-m.z;vX=position.x;vK=smoothstep(17.,9.,length(A.xyz))*smoothstep(1.2,3.5,vZ)*step(iS.w*.9,uRn)*(.55+.45*iS.x)*.0075/w;gl_Position=projectionMatrix*m;}`,
 fragmentShader:SKY+`uniform sampler2D tDepth;uniform vec2 uRes,uNF;varying float vZ,vK,vX;void main(){float z=texture2D(tDepth,gl_FragCoord.xy/uRes).x;if(uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x))<vZ)discard;float a=vK*(1.-abs(vX))*.52;vec3 c=sky(vec3(0.,.5,.85))*1.25+uSunCol*.10+vec3(.03)+uFlash*vec3(.8,.9,1.2);gl_FragColor=vec4(c*a,a);}`}));m.frustumCulled=false;m.renderOrder=5;m.visible=false;pScene.add(m);return m})();
/* молния: ломаная лента вдали */
const bltG=new THREE.BufferGeometry(),bltP=new Float32Array(26*2*3);bltG.setAttribute('position',new THREE.BufferAttribute(bltP,3).setUsage(THREE.DynamicDrawUsage));{const ix=[];for(let i=0;i<25;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}bltG.setIndex(ix)}
const blt=new THREE.Mesh(bltG,new THREE.MeshBasicMaterial({color:new THREE.Color(9,11,18),side:THREE.DoubleSide,fog:false}));blt.frustumCulled=false;blt.visible=false;scene.add(blt);
function strike(){const a=Math.atan2(D.F.x,D.F.z)+R(-1.5,1.5),d=R(1100,2300),bx=cam.position.x+Math.sin(a)*d,bz=cam.position.z+Math.cos(a)*d;let x=bx+R(-120,120),z=bz+R(-120,120);const y1=Math.max(H(bx,bz),0),w=d*.0016,rx=Math.cos(a)*w,rz=-Math.sin(a)*w;for(let i=0;i<26;i++){const k=i/25,y=mix(980,y1,k),q=1-.55*k;x=mix(x+R(-34,34),bx,k*k*.5);z=mix(z+R(-34,34),bz,k*k*.5);bltP.set([x-rx*q,y,z-rz*q,x+rx*q,y,z+rz*q],i*6)}bltG.attributes.position.needsUpdate=true;blt.visible=true;blt.t=.20;U.uFlash.value=.55;thQ=d/520;thV=mix(.55,.28,cl((d-1100)/1200))}
function weather(dt){const F=FN.length;
 if(mode==='play'){if(rnT){rnL-=dt;if(rnL<=0&&(F===0||rnL<-40)){rnT=0;rnC=R(70,110)}}else if((rnC-=dt)<0){rnC=30;if(R()<.12+.06*Math.min(5,F))rainOn()}}
 RN=cl(RN+(rnT?dt/9:-dt/8));const st=rnS(),dr=rnK();WET=dr>.05?Math.min(1,WET+dt*dr/7):Math.max(0,WET-dt/80);U.uRn.value=dr;U.uWet.value=WET;U.uStorm.value=.80*st;U.uCov.value=mix(.25,.29,st);U.uMist.value=mix(.75,1.35,st);U.uWave.value=mix(.55,.95,st);U.uGust.value=mix(1,1.9,st);wind.x=mix(2.4,6.5,st);wind.z=mix(1,2.8,st);finM.uniforms.uWet.value=mode==='play'?dr*.55:0;rnM.visible=dr>.01;
 // солнце уходит за тучи
 {const k=1-.80*st;U.uSunCol.value.multiplyScalar(k);sun.intensity*=1-.86*st;hemi.color.lerp(sc2.setRGB(.60,.66,.76),st*.8);hemi.intensity*=mix(1,.92,st);scene.environmentIntensity*=mix(1,.85,st)}
 if(Math.abs(st-envS)>.24||st!==envS&&(st===0||st===1)){envS=st;bakeEnv()}
 // молния и гром
 U.uFlash.value*=Math.exp(-dt*5.5);if(U.uFlash.value<.004)U.uFlash.value=0;if(blt.visible&&(blt.t-=dt)<0)blt.visible=false;if(rnT&&RN>.7&&mode==='play'&&(thT-=dt)<0){thT=R(11,26);strike()}if(thQ>0&&(thQ-=dt)<=0){thump(58,24,2.6,thV,1.1,260);thump(0,0,1.1,thV*.6,1,900)}
 // брызги на земле и крышах рядом
 if(dr>.05&&mode==='play'){spA+=dt*dr*(LITE?24:110);while(spA>1){spA--;const a=R(6.283),r=2+R()*R()*26,x=cam.position.x+Math.sin(CY)*9+Math.cos(a)*r,z=cam.position.z+Math.cos(CY)*9+Math.sin(a)*r,h=Math.max(surf(x,z,D.p.y+3),0);if(h>cam.position.y+4)continue;T1.set(x,h+.06,z);smoke.add(T1,R(-.5,.5),R(.9,2),R(-.5,.5),R(.14,.26),.05,R(.20,.42),.30)}}
 if(rnN){const t=AC.currentTime;rnN.gain.setTargetAtTime(dr*.085,t,.6);rnF.frequency.setTargetAtTime(mix(2600,1500,dr),t,.6)}
 // после дождя, пока солнце низко, стоит радуга
 rbw=mix(rbw,!rnT&&WET>.12&&RN<.45&&U.uNight.value<.05?1:0,1-Math.exp(-dt*.5));U.uRb.value=rbw*ss(0,.25,WET)}

/* ───────── живой огонь: сам не гаснет, тушит его дождь ───────── */
const FMX=LITE?20:54,SL=Array(BNN).fill(null);
function fSlot(f){let i=-1;for(let k=1;k<=BNN;k++){const j=(bnI+k)%BNN;if(!SL[j]){i=j;break}}if(i<0){let b=-1;SL.forEach((o,k)=>{const d=o.p.distanceTo(cam.position);if(d>b){b=d;i=k}});SL[i].i=-1}bnI=i;SL[i]=f;return i}
function fEnd(j){const f=FN[j];if(f.i>=0){uBk.value[f.i]=0;SL[f.i]=null}if(f.gr){burn[fkey(f.p.x,f.p.z)*4+1]=0;burnD=true}FN.splice(j,1)}
function ignite(p,n,c,k=1,own=null){for(const f of FN)if(f.p.distanceToSquared(p)<(f.wood?22:60)){if(!own){f.q=Math.min(1,f.q+.30);f.h=Math.min(1.35,f.h+.12*k);if(f.l<1e8)f.l=Math.max(f.l,f.t+1.5)}return null}
 if(FN.length>=FMX){if(own)return null;let b=-1,q=0;FN.forEach((f,i)=>{const d=f.p.distanceTo(D.p);if(d>b){b=d;q=i}});fEnd(q)}
 const wood=!!(c&&c.wood),stone=!!(c&&!c.wood),f={p:p.clone(),n:n.clone(),c,wood,stone,gr:!c,t:0,l:stone?3.4:1e9,r:wood?R(4.2,6):R(5,7),h:.75*k,k:0,i:-1,s:wood?R(5,9):R(7,13),a:0,q:1,qd:R(9,24),sn:0};if(c){f.i=fSlot(f);uBn.value[f.i].set(p.x,p.y,p.z,.5);uBk.value[f.i]=0}FN.push(f);thump(120,40,.5,.25*near(p),1,1200);return f}
function steam(p,r,n,k=1){for(let i=0;i<n;i++){T1.set(p.x+R(-r,r),p.y+R(0,2),p.z+R(-r,r));smoke.add(T1,wind.x*.5+R(-1,1),R(3,7),wind.z*.5+R(-1,1),R(1.8,3.6),.9*k,R(5,9)*k,.42)}}
const free=(x,y,z,d2)=>FN.every(g=>{const a=g.p.x-x,b=g.p.y-y,c=g.p.z-z;return a*a+b*b+c*c>d2});
function fires(dt){igT-=dt;const wet=rnK(),bud=Math.min(1,(LITE?9:20)/Math.max(1,FN.reduce((s,f)=>s+(f.p.distanceTo(cam.position)<500?1:0),0))),grN=FN.reduce((s,f)=>s+(f.gr?1:0),0);
 for(let i=BF.length-1;i>=0;i--){const b=BF[i];if((b[1]-=dt)<0){BF.splice(i,1);b[0].bf=0;fell(b[0],wind.x+R(-2,2),wind.z+R(-2,2),3);for(let q=0;q<26;q++){T1.set(b[0].x+R(-2,2),b[0].y+b[0].h*R(.2,.9),b[0].z+R(-2,2));spark.add(T1,R(-5,5),R(2,9),R(-5,5),R(1,2.6),.08,.02,10)}}}
 for(let j=FN.length-1;j>=0;j--){const f=FN[j];f.t+=dt;if(!f.stone)f.q=wet>.02?f.q-dt*wet/f.qd:Math.min(1,f.q+dt*.04);
  const d=f.p.distanceTo(cam.position),fu=f.gr?mix(1,.62,ss(35,70,f.t)):1,k=ss(0,2.2,f.t)*f.h*fu*ss(0,.6,f.q)*(f.stone?ss(f.l,f.l-1.2,f.t):1);f.k=k;const L=(LITE?.45:1)*bud*mix(.12,1,ss(640,90,d))*(d<1900?1:0),big=d>640?3:d>220?1.7:1;
  if(f.i>=0){const b=uBn.value[f.i];b.w=Math.max(b.w,Math.min(f.r*1.5,.6+f.t*.9));uBk.value[f.i]=k}
  f.a+=dt*k*(f.wood?84:58)*L;while(f.a>1){f.a--;flameAt(f.p,f.r*Math.min(1,.3+f.t*.2),k,f.n,big)}
  if(R()<dt*k*9*L){T1.set(f.p.x+R(-f.r,f.r),f.p.y+R(2,8),f.p.z+R(-f.r,f.r));smoke.add(T1,wind.x*1.4,R(4,8),wind.z*1.4,R(4.5,8),2.4,R(9,17)*(d>640?1.8:1),.55)}
  if(R()<dt*k*26*L*(1-wet*.8)){T1.set(f.p.x+R(-f.r,f.r),f.p.y+R(0,4),f.p.z+R(-f.r,f.r));spark.add(T1,wind.x*2+R(-4,4),R(5,14),wind.z*2+R(-4,4),R(1.4,3.6),.07,.02,9)}
  // капли шипят на огне
  if(wet>.05&&!f.stone&&R()<dt*wet*7*L){steam(f.p,f.r*.8,1);if(R()<.10)thump(0,0,.5,.10*near(f.p),1,4200)}
  // огонь идёт дальше, пока сухо
  if(wet<.02&&!f.stone&&FN.length<FMX*.72&&(f.s-=dt)<0){if(f.wood&&f.sn<4){f.s=f.sn<2?R(6,11):R(12,24);for(let q=0;q<6;q++){const c=f.c,a=R(6.283),l=R(6,11);if(c.id&&q<3){const x=f.p.x+Math.cos(a)*l,z=f.p.z+Math.sin(a)*l;let by=-1e9;for(const e of SRF)if(e.id===c.id){const y=srfY(e,x,z);if(y>by&&y<f.p.y+7)by=y}if(by>f.p.y-4&&free(x,by+.3,z,26)){T2.set(x,by+.3,z);if(ignite(T2,W0,c,.85,f)){f.sn++;break}}continue}T2.set(f.p.x+Math.cos(a)*l,Math.min(f.p.y+R(-1.5,5),c.y+c.h+1),f.p.z+Math.sin(a)*l);let hit=null,nn=null;hitC(T2,1.2,(n,e,cc)=>{if(cc===c&&!hit){hit=T2.clone().addScaledVector(n,e);nn=n.clone()}});if(hit&&free(hit.x,hit.y,hit.z,26)&&ignite(hit,nn,c,.85,f)){f.sn++;break}}}
   else if(f.gr&&f.sn<3&&grN<FMX*.42){f.s=R(7,15);for(let q=0;q<5;q++){const a=Math.atan2(wind.z,wind.x)+R(-1.5,1.5),l=R(8.5,13),x=f.p.x+Math.cos(a)*l,z=f.p.z+Math.sin(a)*l,h=H(x,z);if(h>.8&&Math.abs(h-f.p.y)<9&&fDen(x,z)>.15&&burn[fkey(x,z)*4]<90&&free(x,h+.6,z,60)){T2.set(x,h+.6,z);if(ignite(T2,W0,null,.8,f)){f.sn++;break}}}}else f.s=9}
  if(f.gr){const i=fkey(f.p.x,f.p.z)*4;burn[i]=Math.max(burn[i],Math.min(255,f.t/20*300));burn[i+1]=k*200;burnD=true;if(f.t%1<dt&&k>.2){const c=cell(cl(fl((f.p.x+HS_)/CS),0,CN_-1),cl(fl((f.p.z+HS_)/CS),0,CN_-1));for(const t of c.T)if(t.ch<1&&Math.hypot(t.x-f.p.x,t.z-f.p.z)<f.r+4&&Math.abs(t.y-f.p.y)<16){t.ch=Math.min(1,t.ch+.09*(1-wet));t.C[t.a]=t.ch;vegDirty=true;if(t.ch>=1&&!t.bf&&t.on&&R()<.7){t.bf=1;BF.push([t,R(1.5,7)])}for(let q=0;q<5*L*(1-wet);q++){T2.set(t.x,t.y+t.h*R(.4,.95),t.z);flameAt(T2,t.h*.2,1,null,1.3)}}}}
  if(f.t>=f.l||f.q<=0){if(!f.stone){if(d<700)steam(f.p,f.r,LITE?4:10,1.2);thump(0,0,.9,.22*near(f.p),1,3600)}fEnd(j)}}
 if(burnD){burnT.needsUpdate=true;burnD=false}
 // чаши и жаровни: под дождём пригибаются, но не гаснут
 for(const b of BRZ){if(!b.on)continue;const d=b.p.distanceTo(cam.position);if(d>520)continue;const w=1-.38*wet,L=(LITE?.5:1)*ss(520,60,d);b.a=(b.a||0)+dt*(b.big?46:20)*L*w;while(b.a>1){b.a--;flameAt(b.p,b.s*.75,(b.big?1.15:.62)*w,null,b.big?1.15:.62*b.s*.7)}if(R()<dt*(b.big?9:3)*L*w)spark.add(b.p,wind.x+R(-2,2),R(4,9),wind.z+R(-2,2),R(1,2.4),.055,.02,8);if(b.big&&R()<dt*(2.4+wet*3)*L)smoke.add(T1.copy(b.p).setY(b.p.y+4),wind.x*1.3,R(4,6),wind.z*1.3,R(4,7),1.4,R(6,10),.35)}}
