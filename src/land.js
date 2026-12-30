/* ───────── посадка: гасит скорость крыльями, вытягивает лапы, встаёт сперва на задние ───────── */
function wash(x,y,z,k,w){const n=LITE?5:11;for(let i=0;i<n;i++){const a=(i+R())/n*6.283,c=Math.cos(a),s=Math.sin(a),r=R(1.5,3.5);T1.set(x+c*r,y+.35,z+s*r);if(w)smoke.add(T1,c*R(7,13)*k,R(1.2,3.4)*k,s*R(7,13)*k,R(.5,1.0),.35,R(1.6,3.0),.26);else smoke.add(T1,c*R(6,12)*k,R(.5,1.8)*k,s*R(6,12)*k,R(.9,1.8),.6*k,R(2.4,4.6)*k,.24)}}
// заход: планирует по дуге носом по ходу, выравнивается у земли, тормозит крыльями и бежит
// ровное чистое место прямо по курсу: садится сюда, а не кружит
// бок скалы: выталкивает в сторону, а не на вершину
function wallOut(lg){const p=D.p,dp=lg-(p.y-CH_());if(dp<3||SUPE)return false;const nx=H(p.x-6,p.z)-H(p.x+6,p.z),nz=H(p.x,p.z-6)-H(p.x,p.z+6),l=Math.hypot(nx,nz)||1,m=Math.min(2.2,.4+dp*.2);p.x+=nx/l*m;p.z+=nz/l*m;const k=(D.vel.x*nx+D.vel.z*nz)/l;if(k<0){D.vel.x-=nx/l*k;D.vel.z-=nz/l*k}return true}
// под лапами не гребень и не край обрыва
function noEdge(g){if(SUPE)return true;const p=D.p,a=Math.sin(D.yaw),b=Math.cos(D.yaw);for(const[u,v]of[[6,0],[12,0],[4,5],[4,-5],[-5,0]])if(Math.abs(H(p.x+a*u+b*v,p.z+b*u-a*v)-g)>(u>9?5.5:3.6))return false;return true}
function clearAt(x,z,py){const ch=CH_(),g=surf(x,z,py-ch*.25),sup=SUPE,h=H(x,z);if(g<.7||!sup&&NOV(x,z)&&g<h+.1&&Math.abs(x)<120&&z>-170&&z<222)return-1;SFY=g+2.7;SFN(x,z,hN,sup?.6:2.6);if(hN.y<(sup?.72:.86))return-1;let bad=0;T2.set(x,g+ch,z);hitC(T2,2.6,(n,e,c)=>{if(n.y<.5&&!onRoof(c,T2)&&c.y+c.h>g+1.2)bad=1});if(!bad)solids(x,z,3.4,(t,k)=>{if(!k&&t.y>g-9||k&&t.r>1.2)bad=1});return bad?-1:g}
function ahead(t,lo){const p=D.p,f1=Math.sin(D.yaw),f2=Math.cos(D.yaw),q=(x,k)=>clearAt(p.x+f1*k,p.z+f2*k,p.y);for(const m of[8,15,24]){const k=lo*1.05+m,a=q(0,k);if(a<0||p.y-CH_()-a>lo+7)continue;const b=q(0,k-7),c=q(0,k+9);if(b<0||c<0||Math.abs(a-b)>1.2||Math.abs(a-c)>1.2)continue;t.x=p.x+f1*k;t.z=p.z+f2*k;t.y=a;LS_=0;return}}
function glideIn(dt,t,d,ux,uz,alt,la,lo,lg){const p=D.p,v=D.vel,S=D.DS,ch=CH_(),f1=Math.sin(D.yaw),f2=Math.cos(D.yaw);
  if((t.ck=(t.ck||0)-dt)<0&&la<26&&ldT>.4){t.ck=.25;if(d>la*1.05+30||d>9&&Math.abs(wr(Math.atan2(ux,uz)-D.yaw))>.45||d<la*.7){ahead(t,Math.max(la,0));nsUp(p)}}
  const need=Math.max(0,alt-1)/.95,e0=wr(Math.atan2(ux,uz)-D.yaw),fin_=alt<d*.95+5||alt<6&&d<30,over=d<13&&alt<7;
  // лишняя высота: круг вокруг места; хватает разгона: прямая
  let dir=Math.atan2(ux,uz);if(over)dir=D.yaw;else if(!fin_){const sg=LS_||(LS_=f1*uz-f2*ux>0?1:-1),rc=cl(need*.42,17,30);dir+=sg*(1.5*ss(rc*2.1,rc*1.05,d)+.6*ss(rc,rc*.4,d))}
  let up=0;if(d>12)for(const k of[12,24,36]){const y=p.y-ch-1,h=a=>H(p.x+Math.sin(D.yaw+a)*k,p.z+Math.cos(D.yaw+a)*k);if(h(0)>y&&d>k*.8){const L=h(.8),R_=h(-.8);dir=D.yaw+(Math.abs(L-R_)<2?LS_||1:L<R_?1:-1)*1.3;up=1;break}}
  const e=wr(dir-D.yaw),spd=Math.hypot(v.x,v.z),fl_=ss(13,1.5,lo),want=Math.max(4.6,Math.min(fin_&&!over&&Math.abs(e0)>.6&&d<46?10.5:99,!fin_&&d<60&&alt<45?16:99,mix(alt>30||d>45?25:18,4.6,ss(11,.8,lo)*ss(34,9,d)),Math.sqrt(22+11*Math.max(0,d-1))));
  D.turn=mix(D.turn,cl(e*1.7,-1,1),1-Math.exp(-dt*3.2));const rate=cl(19/Math.max(spd,6),.8,1.7);D.yaw+=D.turn*rate*dt;
  const dv=cl((want-spd)*2,-10.5,5),g1=Math.sin(D.yaw),g2=Math.cos(D.yaw),k=1-Math.exp(-dt*5),ns=Math.max(3,spd+dv*dt);v.x=mix(v.x,g1*ns,k);v.z=mix(v.z,g2*ns,k);{const h=ns/Math.max(Math.hypot(v.x,v.z),.1);v.x*=h;v.z*=h}
  let sk=fin_?alt*Math.max(spd,5)/Math.max(d-1.5,3)*1.05:Math.min(spd*mix(.72,1.45,ss(40,90,alt)),alt*.7);sk=cl(sk,.6,Math.min(spd*mix(.9,1.5,ss(40,90,alt))+1,Math.sqrt(10*Math.max(lo,0)+1.3)));let vy_=-sk;if(d>11&&la<5)vy_=Math.max(vy_,(5-la)*2.2);
  if(up)vy_=Math.max(vy_,2);const ay=cl((vy_-v.y)*mix(3.4,6.5,fl_),-17,26)-Math.cos(D.ph)*fl_*D.flap*7;v.y+=ay*dt;{const ox=p.x,oz=p.z;p.addScaledVector(v,dt);if(noCliff(p,ox,oz,p.y-ch)){v.x=(p.x-ox)/dt;v.z=(p.z-oz)/dt;t.hits=(t.hits||0)+1}}D.sp=Math.hypot(v.x,v.z);
  hitC(p,2.2,(n,q,c)=>{if(Math.abs(n.y)>.5||onRoof(c,p))return;p.addScaledVector(n,q);const w=v.dot(n);if(w<0)v.addScaledVector(n,-w);t.hits=(t.hits||0)+1;if(t.hits>25)t.old=1});
  D.pitch=mix(D.pitch,mix(cl(Math.atan2(v.y,Math.max(D.sp,9))*.85,mix(-.55,-.85,ss(45,100,alt)),.1),.17+cl(-dv*.034,0,.30),fl_),1-Math.exp(-dt*3));D.roll=mix(D.roll,cl(-Math.atan(D.turn*rate*spd/12),-.85,.85),1-Math.exp(-dt*3.6));
  D.flap=mix(D.flap,mix(.14,1.25,fl_),1-Math.exp(-dt*3.5));D.fold=mix(D.fold,alt>70?.5:alt>30&&fl_<.1?.18:0,1-Math.exp(-dt*3));D.ph+=dt*mix(2.4,8,fl_);D.g=mix(D.g,.16*ss(5,.6,lo),1-Math.exp(-dt*6));D.wo=1;Gd.re=mix(Gd.re,ss(12,3,lo),1-Math.exp(-dt*4));
  const w=Math.cos(D.ph);if(w<0&&wingP>=0&&D.flap>.35){thump(0,0,.46,.34*D.flap,1,400);if(la<13)wash(p.x,lg,p.z,mix(1.15,.5,la/13),0)}wingP=w;
  if(inp.run&&lbR&&ldT>.5){liftOff(4);return}
  if(d>70&&ldT>3&&Math.abs(e0)>1.6&&alt<6)t.old=1;
  const bx=p.x-g1*4.8*S,bz=p.z-g2*4.8*S,hg=cl(surf(bx,bz,p.y-ch*.25),lg-2,lg+2),hc=p.y-Math.sin(Math.max(0,D.pitch))*4.8*S-ch-hg;
  if((hc<.12||la<.30)&&d<(ldT>7?24:16)&&lg>.4&&(d<5||noEdge(lg)))touchDown(Math.min(D.sp,14),cl(v.y,-9,-1.2),1);else if(la<0&&!wallOut(lg))p.y=mix(p.y,lg+ch,1-Math.exp(-dt*12))}
function landing(dt){
  // место не приближается (мешает холм или скала): бросает его и берёт другое, поближе
  if(!inp.run)lbR=1;lbA+=dt;if(!LT.w){const q=Math.hypot(LT.x-D.p.x,LT.z-D.p.z)+Math.max(0,D.p.y-CH_()-LT.y)*.8;if(q<lbB-3){lbB=q;lbT=0}else if((lbT+=dt)>(lbA<8?2.6:1.8)&&lbA<34){LBN.push(LT);const n=findSpot(D.p);nsUp(D.p);lbB=1e9;lbT=0;if(n){n.re=LT.re||0;LT=n;LS_=0;ldT=Math.min(ldT,4)}else LBN=[]}}
  if(lbA>40){liftOff(4);return}
  // упёрся в скалу: цель за ней, ищет место с этой стороны
  if(LT&&(LT.hits||0)>35&&(LT.re||0)<4){const r=(LT.re||0)+1,n=findSpot(D.p);nsUp(D.p);if(n){n.re=r;LT=n;LS_=0;ldT=Math.min(ldT,4)}else{LT.hits=0;LT.re=r}}const p=D.p,S=D.DS,ch=CH_(),t=LT;ldT+=dt;nsUp(p);const dx=t.x-p.x,dz=t.z-p.z,d=Math.hypot(dx,dz),ux=dx/Math.max(d,.01),uz=dz/Math.max(d,.01),f1=Math.sin(D.yaw),f2=Math.cos(D.yaw),lg=Math.max(surf(p.x,p.z,p.y-ch*.25),t.w?WD_:-1e9),alt=p.y-ch-t.y,la=p.y-ch-lg,lo=Math.min(alt,la),fr=ss(24,3,lo),v=D.vel;
  if(!t.w&&ldT<17&&!t.old){glideIn(dt,t,d,ux,uz,alt,la,lo,lg);return}
  // путь: издалека пикирует, над местом снижается по спирали, скорость гасит равномерно и приходит с пробегом
  const ve=t.w?11:4.4,vH=Math.min(alt>40?38:25,Math.sqrt(ve*ve+15*Math.max(0,d-2))),r0=cl((alt-16)*.55,0,42),be=1.45*ss(r0*1.5+.1,r0*.55,d)*ss(16,30,alt),sg=LS_||(LS_=Math.sign(f1*uz-f2*ux)||1),cb=Math.cos(be),sb=Math.sin(be)*sg,wx=ux*cb-uz*sb,wz=uz*cb+ux*sb,s0=cl(Math.sqrt(6.6*Math.max(d<16?lo:alt,0)+1.0),1.0,alt>70?36:22),hs=be>.2?Math.max(15,vH*.8):t.w?vH:Math.min(vH,Math.max(d>2.5?ve:ve*.55,d/Math.max(.5,alt/s0*1.5)));
  let sink=-s0;if(d>6&&be<.2)sink=Math.max(sink,-(alt+1)*vH/Math.max(d,1)*1.2);if(d>4&&la<5)sink=Math.max(sink,(5-la)*2.4);
  // взмах вниз толкает вверх, поэтому перед землёй тело покачивается
  const a1=cl((wx*hs-v.x)*2.8,-15,15),a2=cl((wz*hs-v.z)*2.8,-15,15),ay=cl((sink-v.y)*mix(4.6,7,ss(9,2,lo)),-20,34)-Math.cos(D.ph)*fr*D.flap*12;v.x+=a1*dt;v.z+=a2*dt;v.y+=ay*dt;{const ox=p.x,oz=p.z;p.addScaledVector(v,dt);if(noCliff(p,ox,oz,p.y-ch)){v.x=(p.x-ox)/dt;v.z=(p.z-oz)/dt;t.hits=(t.hits||0)+1}}const sp=D.sp=Math.hypot(v.x,v.z),dc=-(a1*f1+a2*f2);
  const er=sp>2.5&&(d>3||sp>5)?wr(Math.atan2(v.x,v.z)-D.yaw):0;D.turn=mix(D.turn,cl(er*2.2,-1,1),1-Math.exp(-dt*4.5));D.yaw+=D.turn*1.8*dt;
  hitC(p,2.2,(n,q,c)=>{if(Math.abs(n.y)>.5||onRoof(c,p))return;p.addScaledVector(n,q);const k=v.dot(n);if(k<0)v.addScaledVector(n,-k)});
  const pt=mix(mix(.16,cl(Math.atan2(v.y,Math.max(sp,8))*.62,-.5,.1),ss(6,14,sp)),.20+cl(dc*.050,0,.42),fr);D.pitch=mix(D.pitch,pt,1-Math.exp(-dt*3.4));D.roll=mix(D.roll,cl(-Math.atan(D.turn*1.8*sp/11),-.80,.80),1-Math.exp(-dt*4));
  D.flap=mix(D.flap,mix(alt>45?.06:.32,1.35,fr),1-Math.exp(-dt*4));D.fold=mix(D.fold,alt>45?.45:0,1-Math.exp(-dt*3));D.ph+=dt*mix(3,8.6,fr);D.g=mix(D.g,.16*ss(5,.6,lo),1-Math.exp(-dt*6));D.wo=1;Gd.re=mix(Gd.re,ss(20,5,lo),1-Math.exp(-dt*5));
  const wv=t.w&&lg<=WD_+.01,w=Math.cos(D.ph);if(w<0&&wingP>=0&&D.flap>.35){thump(0,0,.46,.34*D.flap,1,400);if(la<13)wash(p.x,wv?0:lg,p.z,mix(1.15,.5,la/13),wv)}wingP=w;
  if(inp.run&&lbR&&ldT>.5||ldT>36){liftOff(4);return}
  // касание: задние лапы ниже груди, потому что корпус задран
  const sn=Math.sin(Math.max(0,D.pitch)),bx=p.x-f1*4.8*S,bz=p.z-f2*4.8*S,hg=Math.max(cl(surf(bx,bz,p.y-ch*.25),lg-2,lg+2),t.w?WD_:-1e9),hc=p.y-sn*4.8*S-ch-hg;
  if((hc<.12||la<.30)&&(d<8||ldT>4&&d<30&&lg>.4&&noEdge(lg)||t.w))touchDown(Math.min(sp,14),cl(v.y,-9,-1.2),1);else if(la<.0&&!wallOut(lg))p.y=mix(p.y,lg+ch,1-Math.exp(-dt*12))}
function touchDown(sp,v,soft=0){const p=D.p,o=Gd;nsUp(p);const g=surf(p.x,p.z,p.y),ch=CH_(),im=cl(-v/11);ST='ground';GY=Math.max(g,WD_);vf=sp;vy=v;CY=D.yaw;LS_=0;if(!lnd1&&!inp.tc&&mode==='play'&&!bot){lnd1=1;$('hint').textContent=LL('WASD: дракон идёт, мышь вертит камеру','WASD: the dragon walks, the mouse turns the camera');$('hint').style.opacity=1;play_t=7}
  const w=g<-1.2,rise=p.y-GY-ch;gV.set(Math.sin(D.yaw)*sp,0,Math.cos(D.yaw)*sp);Object.assign(o,{crT:-1,air:0,pv:0,rv:0,brk:0,id:0,a:'',rs:0,v0:sp,ac:0,spP:inp.up<-.5,wet:0,td:!w&&rise>.25&&rise<4.6?1:0,hold:w?.7:1.15,ro:1.3,sqv:o.sqv+mix(1.2,3.4,im),re:o.re||.4});if(!o.td)o.pv=v*.05;
  if(g<-.4)splash(p,mix(1.3,2.6,cl(sp/20+im*.5)));D.leg.on=false;D.wo=1;shake=Math.max(shake,mix(.10,.55,im)*(soft?.75:1));thump(72,26,.45,mix(.35,.8,im),.8,520);const bx=p.x-D.F.x*3.8*D.DS,bz=p.z-D.F.z*3.8*D.DS;if(g>-.4){dustAt(bx,g,bz,1.2,fl(8+14*im));if(!SUPE)pebs(bx,g,bz,fl(3+10*im),.6+.6*im,D.F.x*sp*.3,D.F.z*sp*.3);if(sp>17)growl(.12,.7,1.1)}SFY=GY+2.7}
