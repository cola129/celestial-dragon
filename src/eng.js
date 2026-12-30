import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
function mergeGeometries(L){const g=new THREE.BufferGeometry(),ix=L[0].index?[]:null;let off=0;if(ix)for(const x of L){const a=x.index.array;for(let i=0;i<a.length;i++)ix.push(a[i]+off);off+=x.attributes.position.count}
  for(const k in L[0].attributes){const n=L[0].attributes[k].itemSize;let t=0;for(const x of L)t+=x.attributes[k].array.length;const o=new Float32Array(t);t=0;for(const x of L){o.set(x.attributes[k].array,t);t+=x.attributes[k].array.length}g.setAttribute(k,new THREE.BufferAttribute(o,n))}if(ix)g.setIndex(ix);return g}
const $=i=>document.getElementById(i), V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,k)=>a+(b-a)*k, ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)}, damp=(k,dt)=>1-Math.exp(-k*dt);
let seed=7; const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}; // для мира: всегда одинаковый
const R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const TOUCH=matchMedia('(pointer:coarse)').matches, CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const PR=p=>p[LG==='en'?1:0];
const LITE=TOUCH,LK=LITE?.45:1;
const tick=t=>{$('load').textContent=t;return new Promise(r=>setTimeout(r,20))};
/* ───────── рендер ───────── */
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'})}
catch(e){$('load').textContent=LL('Для игры нужен WebGL 2. Включи аппаратное ускорение в браузере или открой игру в другом.','The game needs WebGL 2. Turn on hardware acceleration or try another browser.');throw e}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.autoClear=false;renderer.info.autoReset=true;
const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(60,1,.3,6500);
const QUAL=[{n:['высокая','high'],pr:1.5,mn:1,cs:2,st:60,aa:4,sh:2048,vs:20,sr:1,nr:230,fr:1250,gr:66,ao:.92},{n:['средняя','medium'],pr:1,mn:1,cs:2.5,st:44,aa:4,sh:2048,vs:12,sr:0,nr:170,fr:950,gr:48,ao:.92},{n:['низкая','low'],pr:.8,mn:0,cs:3,st:28,aa:0,sh:1024,vs:0,sr:0,nr:110,fr:620,gr:32,ao:0},{n:['ультра','ultra'],pr:2,mn:1.25,cs:1.5,st:90,aa:4,sh:4096,vs:36,sr:2,nr:300,fr:1700,gr:96,ao:1}];
if(TOUCH){QUAL[2].pr=1.1;QUAL[2].st=22;QUAL[2].cs=3.5;for(const x of QUAL){x.nr=Math.min(x.nr,130);x.fr=Math.min(x.fr,700);x.gr=Math.min(x.gr,40);x.mn=0}}
let q=TOUCH?2:0; try{const s=localStorage.getItem('jade-gfx');if(s!==null)q=+s||0}catch{}

/* ───────── шум и текстуры ───────── */
const PM_=new Uint8Array(512);{const a=[...Array(256).keys()];for(let i=255;i>0;i--){const j=rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)PM_[i]=a[i&255]}
const fl=Math.floor, sm=t=>t*t*(3-2*t);
function n2(x,y,w){ // значение 0..1, период w
  const m=(a)=>((a%w)+w)%w, xi=fl(x),yi=fl(y),u=sm(x-xi),v=sm(y-yi),x0=m(xi),x1=m(xi+1),y0=m(yi),y1=m(yi+1);
  const h=(a,b)=>PM_[PM_[a&255]+(b&255)]/255;return mix(mix(h(x0,y0),h(x1,y0),u),mix(h(x0,y1),h(x1,y1),u),v)}
function n3(x,y,z,w=256){const m=a=>((a%w)+w)%w,xi=fl(x),yi=fl(y),zi=fl(z),u=sm(x-xi),v=sm(y-yi),s=sm(z-zi),x0=m(xi),x1=m(xi+1),y0=m(yi),y1=m(yi+1),z0=m(zi),z1=m(zi+1);
  const h=(a,b,c)=>PM_[PM_[PM_[a&255]+(b&255)]+(c&255)]/255;
  return mix(mix(mix(h(x0,y0,z0),h(x1,y0,z0),u),mix(h(x0,y1,z0),h(x1,y1,z0),u),v),mix(mix(h(x0,y0,z1),h(x1,y0,z1),u),mix(h(x0,y1,z1),h(x1,y1,z1),u),v),s)}
const fbm=(x,y,w,o=5)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*n2(x+i*17,y+i*31,w);t+=a;a*=.5;x*=2;y*=2;w*=2}return s/t};
const fbm3=(x,y,z,o=4)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*n3(x+i*7,y+i*3,z+i*11);t+=a;a*=.5;x*=2;y*=2;z*=2}return s/t};
function tex(N,data,srgb){const t=new THREE.DataTexture(data,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t}
function bake(N,bump,fn){ // fn → [высота,r,g,b,шероховатость]
  const H=new Float32Array(N*N),C=new Uint8Array(N*N*4),M=new Uint8Array(N*N*4),K=new Uint8Array(N*N*4);
  for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){const o=fn(x/N,y/N);H[i]=o[0];C.set([cl(o[1])*255,cl(o[2])*255,cl(o[3])*255,255],i*4);K.set([255,cl(o[4])*255,0,255],i*4)}
  for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){const dx=(H[y*N+(x+N-1)%N]-H[y*N+(x+1)%N])*bump,dy=(H[(y+N-1)%N*N+x]-H[(y+1)%N*N+x])*bump,l=1/Math.hypot(dx,dy,1);M.set([(dx*l*.5+.5)*255,(dy*l*.5+.5)*255,(l*.5+.5)*255,255],i*4)}
  return{map:tex(N,C,1),normalMap:tex(N,M),roughnessMap:tex(N,K)}}

await tick(LL('Замешиваю землю и камень…','Mixing earth and stone…'));
await tick(LL('Поднимаю скалы…','Raising cliffs…'));
const cell2=(x,y,F)=>{x*=F;y*=F;const X=fl(x),Y=fl(y);let a=9,b=9,I=0,dx=0,dy=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const u=((X+i)%F+F)%F,v=((Y+j)%F+F)%F,h=PM_[PM_[u&255]+(v&255)],ex=X+i+PM_[h]/255-x,ey=Y+j+PM_[h+1]/255-y,d=Math.hypot(ex,ey);if(d<a){b=a;a=d;I=h;dx=ex;dy=ey}else if(d<b)b=d}return[a,b,I,dx,dy]};
const rockT=bake(LITE?256:512,8,(x,y)=>{const wx=x+(fbm(x*6,y*6,6,4)-.5)*.09,wy=y+(fbm(x*6+3,y*6+7,6,4)-.5)*.09,c=cell2(wx,wy*1,7),e=cell2(wx+.3,wy+.1,19),fc=(q,k)=>((q[2]%16)/15-.5)*q[3]*k+((q[2]>>4)/15-.5)*q[4]*k;
  const cr=1-ss(0,.075,c[1]-c[0]),c2=1-ss(0,.10,e[1]-e[0]),rg=1-Math.abs(fbm(x*5,y*5,5,6)*2-1),f=fbm(x*24,y*24,24,4),h=fc(c,1.5)+fc(e,.6)+rg*.5+f*.22-cr*.42-c2*.13,id=(c[2]%31)/30;
  const L=.205+(h-.35)*.17+id*.05+(f-.5)*.13-cr*.10-c2*.035;return[h,L*(1.09+id*.06),L*.965,L*(.90-id*.05),.92-id*.1]});
const AK=LITE?1:q===0||q===3?4:2,folT=(()=>{const Z=1024*AK,C=document.createElement('canvas');C.width=C.height=Z;const g=C.getContext('2d',{willReadFrequently:true}),Q=(a,b)=>a+rnd()*(b-a),ln=(x,y,X,Y,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()},cell=(n,f)=>{g.save();const s=AK/2;g.scale(s,s);g.beginPath();g.rect((n&3)*512,(n>>2)*512,512,512);g.clip();g.translate((n&3)*512,(n>>2)*512);f();g.restore()};g.lineCap='round';
 // 0 — хвоя: густые пучки на веточках
 cell(0,()=>{ln(4,256,490,256,8,'#4a3524');for(let i=0;i<34;i++){const x=8+i*14,sd=i%2?1:-1,L=(1-Math.pow(i/35,1.6))*222*Q(.66,1.06)+20,a=Q(.66,1.02),ex=x+Math.cos(a)*L*.8,ey=256+sd*Math.sin(a)*L;ln(x,256,ex,ey,3,'#4b3a22');const n=L/3.6|0;for(let k=0;k<n;k++){const t=k/n,px=mix(x,ex,t),py=mix(256,ey,t);for(const q of[-1,1]){const b=Math.atan2(ey-256,ex-x)+q*Q(.30,.92),l=Q(14,27)*(1-t*.35);ln(px,py,px+Math.cos(b)*l,py+Math.sin(b)*l,Q(1.4,2.2),`hsl(${Q(82,124)},${Q(16,30)}%,${Q(16,46)}%)`)}}}
   for(let k=0;k<170;k++){const x=Q(6,500),b=Q(.35,1.05)*(k%2?1:-1);ln(x,256,x+Math.cos(b)*28,256+Math.sin(b)*28,2.1,`hsl(${Q(80,115)},24%,${Q(18,44)}%)`)}});
 // 1 — трава
 cell(1,()=>{for(let i=0;i<120;i++){const y=Q(110,402),L=Q(120,505),b=(y-256)*Q(.1,.75),w=Q(4,8);g.fillStyle=`hsl(${Q(46,88)},${Q(18,34)}%,${Q(20,48)}%)`;g.beginPath();g.moveTo(0,y-w/2);g.quadraticCurveTo(L*.55,y+b*.25-w*.4,L,y+b);g.quadraticCurveTo(L*.55,y+b*.25+w*.6,0,y+w/2);g.fill()}});
 const at=(x,y,a,f)=>{g.save();g.translate(x,y);g.rotate(a);f();g.restore()},sh=(L,l)=>{const q=g.createLinearGradient(0,-L*.3,0,L*.3);q.addColorStop(0,`hsl(75,16%,${l+9}%)`);q.addColorStop(.49,`hsl(75,14%,${l}%)`);q.addColorStop(.51,`hsl(75,14%,${l-9}%)`);q.addColorStop(1,`hsl(75,12%,${l-3}%)`);return q};
 const leaf=(x,y,a,L,w,l)=>at(x,y,a,()=>{g.fillStyle=sh(w*3,l);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(L*.22,-w*1.15,L*.62,-w,L,0);g.bezierCurveTo(L*.62,w,L*.22,w*1.15,0,0);g.fill();ln(0,0,L*.92,0,1.3,`hsl(70,18%,${l+14}%)`);for(let k=1;k<5;k++){ln(L*k*.18,0,L*(k*.18+.13),-w*.62,.7,`hsl(70,16%,${l+9}%)`);ln(L*k*.18,0,L*(k*.18+.13),w*.62,.7,`hsl(70,14%,${l-12}%)`)}});
 // кленовый лист: пять острых долей
 const maple=(x,y,a,L,w,l)=>at(x,y,a,()=>{const S=L*.62;ln(0,0,S*.35,0,1.6,`hsl(60,14%,${l-10}%)`);g.translate(S*.35,0);g.fillStyle=sh(S,l);g.beginPath();g.moveTo(-S*.08,0);const lo=[[-2.15,.52],[-1.12,.86],[0,1.12],[1.12,.86],[2.15,.52]];lo.forEach(([b,r],i)=>{const n0=b-.42,n1=b+.42;g.lineTo(Math.cos(n0)*S*.34,Math.sin(n0)*S*.34);g.lineTo(Math.cos(b-.20)*S*r*.66,Math.sin(b-.20)*S*r*.66);g.lineTo(Math.cos(b)*S*r,Math.sin(b)*S*r);g.lineTo(Math.cos(b+.20)*S*r*.66,Math.sin(b+.20)*S*r*.66);g.lineTo(Math.cos(n1)*S*.34,Math.sin(n1)*S*.34)});g.closePath();g.fill();for(const[b,r]of lo)ln(0,0,Math.cos(b)*S*r*.9,Math.sin(b)*S*r*.9,1.1,`hsl(60,16%,${l+13}%)`)});
 const fan=(x,y,a,L,w,l)=>at(x,y,a,()=>{const S=L*.72;ln(0,0,S*.42,0,1.6,`hsl(60,14%,${l-8}%)`);g.translate(S*.40,0);g.fillStyle=sh(S*1.2,l);g.beginPath();g.moveTo(0,0);for(let k=0;k<=12;k++){const b=mix(-1.12,1.12,k/12),r=S*(.78+.05*Math.sin(k*2.6)-(k===6?.22:0));g.lineTo(Math.cos(b)*r,Math.sin(b)*r)}g.closePath();g.fill();for(let k=0;k<9;k++){const b=mix(-1,1,k/8);ln(0,0,Math.cos(b)*S*.72,Math.sin(b)*S*.72,.8,`hsl(60,14%,${l+(k%2?9:-7)}%)`)}});
 const flower=(x,y,r,l)=>{const a0=Q(0,6.28);for(let k=0;k<5;k++)at(x,y,a0+k*1.2566,()=>{const q=g.createRadialGradient(0,0,0,r*.6,0,r);q.addColorStop(0,`hsl(345,46%,${l-22}%)`);q.addColorStop(.45,`hsl(345,20%,${l-3}%)`);q.addColorStop(1,`hsl(345,12%,${l+5}%)`);g.fillStyle=q;g.beginPath();g.ellipse(r*.56,0,r*.52,r*.40,0,0,7);g.fill()});g.fillStyle='hsl(350,45%,48%)';for(let k=0;k<5;k++){const a=a0+k*1.2566+.6;g.beginPath();g.arc(x+Math.cos(a)*r*.2,y+Math.sin(a)*r*.2,1.2,0,7);g.fill()}};
 const twig=(fn,o)=>{const tw=(x,y,a,len,d)=>{const n=Math.max(3,len/o.st|0);let X=x,Y=y;for(let i=0;i<n;i++){const nx=X+Math.cos(a)*len/n,ny=Y+Math.sin(a)*len/n;ln(X,Y,nx,ny,d?2.2:4.5*(1-i/n)+1.4,o.wood);X=nx;Y=ny;a+=Q(-.13,.13);for(const q of[-1,1])if(rnd()<o.p)fn(X,Y,a+q*Q(.45,1.15),Q(o.l0,o.l1),Q(8,14),Q(50,82));if(!d&&i%2===1&&i<n-2)tw(X,Y,a+(i%4===1?1:-1)*Q(.5,.95),len*Q(.30,.46),1)}fn(X,Y,a,Q(o.l0,o.l1),Q(9,14),Q(60,84))};tw(6,256,Q(-.05,.05),440,0);tw(10,190,-.42,300,1);tw(10,320,.42,300,1);tw(60,250,-.2,300,1);tw(60,262,.24,300,1)};
 cell(2,()=>twig(leaf,{st:17,p:.93,l0:30,l1:52,wood:'#5a4a38'}));
 // 3 — кора: продольные гребни и трещины
 cell(3,()=>{g.fillStyle='#4a3e34';g.fillRect(0,0,512,512);for(let i=0;i<26;i++){const y0=i*20+Q(-6,6),w=Q(9,17),l=Q(24,40);let x=-20,y=y0;while(x<530){const L=Q(50,150);g.fillStyle=`hsl(${Q(22,36)},${Q(12,22)}%,${l+Q(-5,6)}%)`;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+L*.2,y-w,x+L*.8,y-w,x+L,y+Q(-4,4));g.bezierCurveTo(x+L*.8,y+w,x+L*.2,y+w,x,y);g.fill();ln(x+8,y-w*.45,x+L-10,y-w*.4,1.6,`hsla(34,20%,${l+20}%,.7)`);ln(x+4,y+w*.72,x+L-6,y+w*.7,3,'#17110d');x+=L-6;y=y0+Q(-6,6)}}for(let i=0;i<500;i++){const x=Q(0,512),y=Q(0,512);ln(x,y,x+Q(6,30),y+Q(-2,2),Q(.6,1.8),`hsla(28,14%,${Q(12,52)}%,.6)`)}});
 cell(4,()=>twig(maple,{st:25,p:.92,l0:50,l1:80,wood:'#4a2c22'}));
 cell(5,()=>{const br=(x,y,a,len,d)=>{const n=len/22|0;let X=x,Y=y;for(let i=0;i<n;i++){const nx=X+Math.cos(a)*22,ny=Y+Math.sin(a)*22;ln(X,Y,nx,ny,d?2.4:5*(1-i/n)+1.6,'#3a2622');X=nx;Y=ny;a+=Q(-.16,.16);const m=d?2:1+(i&1);for(let k=0;k<m;k++)flower(X+Q(-26,26),Y+Q(-26,26),Q(12,18),Q(62,94));if(!d&&i%2)br(X,Y,a+(i%4===1?1:-1)*Q(.55,1),len*Q(.28,.44),1)}};br(4,256,0,470,0);br(8,180,-.4,280,1);br(8,330,.4,280,1);for(let i=0;i<26;i++){const x=Q(50,470),k=1-Math.abs(x-250)/330;flower(x,256+Q(-180,180)*k,Q(10,16),Q(60,92))}});
 cell(6,()=>twig(fan,{st:21,p:.93,l0:42,l1:66,wood:'#6a5a44'}));
 // 7 — узкие листья: бамбук, ива
 cell(7,()=>{ln(2,256,500,256,3.4,'#7a7a50');for(let i=0;i<78;i++){const x=6+i*6.2,sd=i%2?1:-1,a=sd*Q(.28,.72),L=Q(70,128),w=Q(5.5,9),l=Q(46,82);at(x,256,a,()=>{g.fillStyle=sh(w*3,l);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(L*.35,-w,L,0);g.quadraticCurveTo(L*.35,w,0,0);g.fill();ln(2,0,L*.9,0,1,`hsl(70,16%,${l+12}%)`)})}});
 // 8 — стебель бамбука с узлами
 cell(8,()=>{const q=g.createLinearGradient(0,0,0,512);for(let i=0;i<=8;i++)q.addColorStop(i/8,`hsl(74,${26+i%2*6}%,${56+(i%3)*7}%)`);g.fillStyle=q;g.fillRect(0,0,512,512);for(let i=0;i<120;i++){const y=Q(0,512),x=Q(0,512);ln(x,y,x+Q(40,200),y,Q(.6,2),`hsla(70,20%,${Q(34,80)}%,.35)`)}for(const x of[90,346]){g.fillStyle='hsla(60,14%,24%,.85)';g.fillRect(x,0,7,512);g.fillStyle='hsla(60,20%,86%,.8)';g.fillRect(x+7,0,10,512)}});
 // 15 — сплошная: тень от коры
 cell(15,()=>{g.fillStyle='#888';g.fillRect(-4,-4,520,520)});
 const im=g.getImageData(0,0,Z,Z),d=im.data,CW=Z/4,AV=[[62,68,44],[122,112,72],[150,152,128],[70,60,50],[150,148,130],[226,206,208],[158,154,130],[150,152,122],[140,146,98]];for(let y=0;y<Z;y++)for(let x=0;x<Z;x++){const i=(y*Z+x)*4;if(d[i+3]<24){const c=AV[(y/CW|0)*4+(x/CW|0)]||AV[2];d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=0}}
 const t=new THREE.DataTexture(new Uint8Array(d.buffer),Z,Z,THREE.RGBAFormat);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=LITE?4:16;t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t})();
/* кора: пластины с глубокими трещинами и волокном. r высота, g оттенок, ba наклон. Бесшовная */
const barkT=(()=>{const N=LITE?256:1024,nx=9,ny=4,h=new Float32Array(N*N),o=new Float32Array(N*N),lat=(w,l)=>{const a=new Float32Array(w*l).map(()=>rnd());return(u,v)=>{const x=u*w,y=v*l,i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const A=(p,q)=>a[((q%l+l)%l)*w+(p%w+w)%w];return mix(mix(A(i,j),A(i+1,j),f),mix(A(i,j+1),A(i+1,j+1),f),g)}},w1=lat(5,4),w2=lat(4,5),f1=lat(40,5),f2=lat(110,14),f3=lat(24,20),P=[...Array(nx*ny)].map(()=>[rnd()*.8+.1,rnd()*.8+.1,rnd()]);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,gx=u*nx+(w1(u,v)-.5)*.9+(f3(u,v)-.5)*.22,gy=v*ny+(w2(u,v)-.5)*.9+(f1(u,v)-.5)*.30,ci=Math.floor(gx),cj=Math.floor(gy);let a=9,b=9,c=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=P[(((cj+j)%ny+ny)%ny)*nx+((ci+i)%nx+nx)%nx],dx=ci+i+q[0]-gx,dy=(cj+j+q[1]-gy)*.8,d=Math.sqrt(dx*dx+dy*dy);if(d<a){b=a;a=d;c=q[2]}else if(d<b)b=d}
  const e=Math.pow(ss(-.03,.40,b-a),.8),fb=f1(u,v)*.55+f2(u,v)*.45,k=y*N+x;h[k]=e*(.46+.14*c)+(fb-.5)*(.34+.30*e)+.24;o[k]=c*.45+fb*.35+f3(u,v)*.2}
 const D=new Uint8Array(N*N*4),W=(x,y)=>h[((y+N)%N)*N+(x+N)%N],g=N/1024*2.4*8;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=y*N+x,i=k*4;D[i]=cl(h[k])*255;D[i+1]=cl(o[k])*255;D[i+2]=cl(.5+(W(x+1,y)-W(x-1,y))*g*.25)*255;D[i+3]=cl(.5+(W(x,y+1)-W(x,y-1))*g*.25)*255}
 const t=new THREE.DataTexture(D,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=LITE?4:16;t.needsUpdate=true;return t})();
const nT=(()=>{const N=256,a=new Float32Array(N*N),D=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++)a[y*N+x]=fbm(x/N*8,y/N*8,8,5);
  for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){D[i*4]=cl((a[i]-.5)*1.7+.5)*255;D[i*4+1]=cl((a[y*N+(x+1)%N]-a[y*N+(x+N-1)%N])*5+.5)*255;D[i*4+2]=cl((a[(y+1)%N*N+x]-a[(y+N-1)%N*N+x])*5+.5)*255;D[i*4+3]=cl((fbm(x/N*24+5,y/N*24+9,24,3)-.5)*1.8+.5)*255}return tex(N,D)})();

await tick(LL('Взбиваю облака…','Whipping up clouds…'));
const CN=64,cloudD=new Uint8Array(CN**3*2);
{const cell=(F)=>{const p=new Float32Array(F**3*3);for(let i=0;i<p.length;i++)p[i]=rnd();return(x,y,z)=>{x*=F;y*=F;z*=F;const X=fl(x),Y=fl(y),Z=fl(z);let m=9;for(let k=-1;k<2;k++)for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const a=X+i,b=Y+j,c=Z+k,o=(((c+F)%F*F+(b+F)%F)*F+(a+F)%F)*3,dx=a+p[o]-x,dy=b+p[o+1]-y,dz=c+p[o+2]-z,d=dx*dx+dy*dy+dz*dz;if(d<m)m=d}return 1-Math.min(1,Math.sqrt(m))}};
 const w4=cell(4),w8=cell(8),w16=cell(16),A=new Float32Array(CN**3);let lo=9,hi=-9;
 for(let z=0,i=0;z<CN;z++)for(let y=0;y<CN;y++)for(let x=0;x<CN;x++,i++){const u=x/CN,v=y/CN,w=z/CN,a=w4(u,v,w),b=w8(u,v,w),c=w16(u,v,w),p=n3(u*4,v*4,w*4,4)*.6+n3(u*8+4,v*8,w*8,8)*.28+n3(u*16,v*16+3,w*16,16)*.12;
  A[i]=p*.6+(a*.65+b*.35)*.55;lo=Math.min(lo,A[i]);hi=Math.max(hi,A[i]);cloudD[i*2+1]=cl(b*.62+c*.38)*255}
 for(let i=0;i<A.length;i++)cloudD[i*2]=(A[i]-lo)/(hi-lo)*255}
const cloudT=new THREE.Data3DTexture(cloudD,CN,CN,CN);cloudT.format=THREE.RGFormat;cloudT.wrapS=cloudT.wrapT=cloudT.wrapR=THREE.RepeatWrapping;cloudT.minFilter=cloudT.magFilter=THREE.LinearFilter;cloudT.unpackAlignment=1;cloudT.needsUpdate=true;
function cs(x,y,z,c){x=x*CN-.5;y=y*CN-.5;z=z*CN-.5;const X=fl(x),Y=fl(y),Z=fl(z),u=x-X,v=y-Y,w=z-Z,g=(a,b,d)=>cloudD[(((d&63)*CN+(b&63))*CN+(a&63))*2+c]/255;
  return mix(mix(mix(g(X,Y,Z),g(X+1,Y,Z),u),mix(g(X,Y+1,Z),g(X+1,Y+1,Z),u),v),mix(mix(g(X,Y,Z+1),g(X+1,Y,Z+1),u),mix(g(X,Y+1,Z+1),g(X+1,Y+1,Z+1),u),v),w)}
const CB0=46,CB1=176;
function cloudAt(p,t){ // та же формула, что в шейдере: игра знает, где облако
  const h=(p.y-CB0)/(CB1-CB0);if(h<0||h>1)return 0;const x=p.x+t*3.2,z=p.z+t*1.1;
  const cov=cs(x*.00085,.37,z*.00085,0),b=cs(x*.0034,p.y*.0046,z*.0034,0),pr=ss(0,.16,h)*(1-ss(.35,1,h));
  let d=(b*.75+cov*.65)*(.55+.45*pr)-(.725+.19*(1-pr))-.11+U.uCov.value;if(d<=0)return 0;d-=(1-cs(x*.017,p.y*.017,z*.017,1))*.13;return cl(d*4.5)}
/* ───────── общие шейдерные куски ───────── */
const U={uTime:{value:0},uGust:{value:1},uSun:{value:V()},uDusk:{value:0},uSunCol:{value:new THREE.Color()},uCam:{value:V()},uFire:{value:new THREE.Vector4()},uFC:{value:V(1,.3,.06)},uNight:{value:0},uSnow:{value:0},uFlash:{value:0},uStorm:{value:0},uLava:{value:0},uIce:{value:0},uSkyB:{value:0},uAur:{value:0},uWave:{value:1},uHT:{value:V(1,1,1)},uZT:{value:V(1,1,1)},uCov:{value:0},uDay:{value:0},uMist:{value:1},uUW:{value:0},uFd:{value:1},uGR:{value:60},uTg:{value:new THREE.Vector4(0,-999,0,1)},uNr:{value:1},hT:{value:null},mT:{value:null},bT:{value:null},nT:{value:nT}};
const SKY=`uniform vec3 uSun,uSunCol,uHT,uZT;uniform float uDusk,uTime,uNight,uFlash,uStorm,uDay;uniform sampler2D nT;
vec3 sky(vec3 d){float h=max(d.y,0.),s=max(dot(d,uSun),0.),az=pow(clamp(.5+.5*dot(normalize(d.xz+1e-5),normalize(uSun.xz)),0.,1.),2.2);
 vec3 zen=mix(vec3(.085,.16,.33),vec3(.012,.02,.07),uDusk),mid=mix(vec3(.50,.31,.36),vec3(.13,.07,.17),uDusk);
 vec3 hor=mix(mix(vec3(.34,.25,.38),vec3(.10,.07,.17),uDusk),mix(vec3(.98,.345,.128),vec3(.85,.20,.07),uDusk),az);
 zen=mix(zen,vec3(.065,.19,.52),uDay);mid=mix(mid,vec3(.20,.42,.78),uDay);hor=mix(hor,vec3(.56,.72,.90)+az*vec3(.10,.07,.02),uDay);zen*=uZT;mid*=uZT;hor*=mix(uZT,uHT,az);zen=mix(zen,vec3(.010,.020,.055),uNight);mid=mix(mid,vec3(.030,.055,.125),uNight);hor=mix(hor,vec3(.050,.085,.165)+az*vec3(.085,.125,.20),uNight);{vec3 g=vec3(.30,.35,.44);zen=mix(zen,g*dot(zen,vec3(1.)),uStorm*.8)*(1.-uStorm*.25);mid=mix(mid,g*dot(mid,vec3(1.)),uStorm*.8)*(1.-uStorm*.45);hor=mix(hor,g*dot(hor,vec3(1.)),uStorm*.72)*(1.-uStorm*.5);}zen+=uFlash*vec3(.16,.20,.34);mid+=uFlash*vec3(.30,.36,.55);hor+=uFlash*vec3(.34,.40,.56);vec3 c=mix(mid,zen,smoothstep(.02,.6,h));c=mix(c,hor,exp(-h*6.5));
 return c+mix(mix(mix(vec3(1.,.36,.11),vec3(1.,.86,.62)*.55,uDay),vec3(.8,.18,.05),uDusk)*uHT,vec3(.20,.30,.52),uNight)*(1.-uStorm*.82)*(pow(s,7.)*mix(.20,.20,uDay)+pow(s,60.)*mix(.75,.45,uDay))*smoothstep(-.12,.02,uSun.y);}`;

/* ───────── небо, море ───────── */
const FULLV=`varying vec3 vP;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
const skyMat=(disk)=>new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,depthTest:false,vertexShader:FULLV,fragmentShader:SKY+`varying vec3 vP;uniform vec3 uCam;uniform float uAur,uRb;
void main(){vec3 d=normalize(vP${disk?'-uCam':''});vec3 c=sky(d);${disk?`
 if(d.y>.015){vec2 q=d.xz/(d.y+.12);float a=texture2D(nT,q*.055+uTime*.0004).r,b=texture2D(nT,q*vec2(.16,.4)+a*.12).r;float k=smoothstep(.5,.95,a*.65+b*.5)*smoothstep(.015,.2,d.y);
  float s=max(dot(d,uSun),0.);c=mix(c,mix(mix(mix(vec3(.62,.30,.30),vec3(.80,.84,.90),uDay),vec3(.22,.08,.14),uDusk),vec3(.05,.08,.15),uNight)+uSunCol*(.10+.35*pow(s,5.)),k*.6);
  vec2 g=floor(q*150.);float r=fract(sin(dot(g,vec2(12.98,78.23)))*43758.5);vec2 f=fract(q*150.)-.5;c+=step(.988,r)*smoothstep(.3,.0,length(f))*smoothstep(.45,1.,uDusk)*(1.-k)*smoothstep(.08,.5,d.y)*(.6+.4*sin(uTime*2.+r*900.));}
 if(uAur>0.&&d.y>.04){vec2 q=d.xz/(d.y+.22);float t=uTime*.012;for(int i=0;i<2;i++){float k=float(i),x=q.x*(.55+k*.25)+k*3.1,b=(texture2D(nT,vec2(x*.10+t,.2+k*.37)).r-.5)*3.6+1.1+k*1.3,e=q.y*(uSun.z>0.?1.:-1.)-b,ry=texture2D(nT,vec2(x*.75+t*2.,.6+t)).a*.7+texture2D(nT,vec2(x*2.6,.1-t)).a*.5,g=smoothstep(-.06,.10,e)*exp(-max(e,0.)*1.5);c+=uAur*mix(vec3(.08,1.,.46),vec3(.42,.16,.95),clamp(e*1.1,0.,1.))*g*ry*ry*1.25*smoothstep(.04,.22,d.y);}}
 float sd=dot(d,uSun);if(uStorm>.01){vec2 q=d.xz/(abs(d.y)+.16);float n=texture2D(nT,q*.085+uTime*vec2(.0030,.0012)).r*.62+texture2D(nT,q*.23-uTime*vec2(.0016,.0040)).r*.38,li=mix(mix(.62,1.,uDay),.34,uDusk)*(1.-uNight*.88);vec3 g=mix(vec3(.225,.245,.285),vec3(.40,.43,.475),smoothstep(.34,.68,n))*li+uFlash*vec3(.30,.36,.52)*smoothstep(.40,.62,n);g+=uSunCol*.05*pow(max(sd,0.),6.);c=mix(c,g,clamp(uStorm*1.22,0.,1.)*smoothstep(-.02,.16,d.y));}c+=mix(vec3(34.,17.,6.),vec3(24.,6.,1.6),uDusk)*smoothstep(.99935,.9997,sd)*(1.-uNight)*(1.-smoothstep(.05,.6,uStorm));if(uNight>0.){vec3 mr=normalize(cross(vec3(0.,1.,0.),uSun)),mu=cross(uSun,mr);vec2 mp=vec2(dot(d,mr),dot(d,mu))/.040;float mm=smoothstep(1.,.93,length(mp))*step(0.,sd);c=mix(c,vec3(3.4,3.7,4.3)*(.45+.75*smoothstep(.3,.68,texture2D(nT,mp*.16+.31).r))*(1.-.35*dot(mp,mp)),mm*uNight);}`:'if(d.y<0.)c*=vec3(.42,.42,.5);'}
 if(uRb>.01){float ra=degrees(acos(clamp(dot(d,-uSun),-1.,1.))),x=(ra-41.5)/1.9;vec3 rn=vec3(exp(-pow((x-.62)*2.4,2.)),exp(-pow(x*2.4,2.)),exp(-pow((x+.62)*2.4,2.)));c+=rn*uRb*.34*dot(uSunCol,vec3(.3))*smoothstep(-.03,.06,d.y)*smoothstep(.75,.15,d.y);}gl_FragColor=vec4(c,1.);}`});
const skyM=new THREE.Mesh(new THREE.SphereGeometry(4000,48,24),skyMat(true));skyM.renderOrder=-10;skyM.frustumCulled=false;scene.add(skyM);
const envScene=new THREE.Scene();envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),skyMat(false)));
const pmrem=new THREE.PMREMGenerator(renderer);let envRT;
function bakeEnv(){const n=pmrem.fromScene(envScene,.02);scene.environment=n.texture;envRT?.dispose();envRT=n}

function seaGrid(){const N=LITE?80:170,M=LITE?90:180,p=[],ix=[];for(let i=0;i<=N;i++){const r=i?3*(Math.exp(i/N*7.35)-1):0;for(let j=0;j<=M;j++){const a=j/M*6.28318;p.push(Math.cos(a)*r,0,Math.sin(a)*r)}}for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+1,c=a+M+1,d=c+1;ix.push(a,b,c,b,d,c)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);return g}
const WS=8192,HS_=4096;
U.uWk={value:Array.from({length:14},()=>new THREE.Vector4(0,0,9,0))};U.uDr={value:new THREE.Vector4()};U.uDf={value:new THREE.Vector2(0,1)};
U.uWet={value:0};U.uRn={value:0};U.uRb={value:0};
const seaMat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:U,vertexShader:`varying vec3 vP;varying vec2 vSl;varying float vCr;uniform float uTime,uWave;uniform sampler2D hT;void main(){vec3 w=(modelMatrix*vec4(position,1.)).xyz;float dp=-texture2D(hT,(w.xz+4096.)/8192.).r;float inl=smoothstep(1300.,1550.,length(w.xz));float A=uWave*mix(.30,1.,inl)*exp(-length(position.xz)*.0022)*(.05+.95*smoothstep(3.,22.,dp));vec2 s=vec2(0.),h=vec2(0.);float y=0.;
#define W(dx,dz,L,a,sp) {vec2 d=normalize(vec2(dx,dz));float k=6.2832/L,f=dot(d,w.xz)*k+uTime*sp*sqrt(k)*3.1,S=sin(f),C=cos(f);y+=a*S;s+=d*k*a*C;h-=d*a*C*.7;}
W(.35,1.,74.,.95,1.) W(-.6,.8,43.,.55,1.) W(.9,.4,27.,.32,1.) W(-.2,-1.,17.,.19,1.) W(1.,-.7,11.,.11,1.)
w.xz+=h*A;w.y+=y*A;vSl=s*A;vCr=y*A/2.1;vP=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:SKY+`varying vec3 vP;varying vec2 vSl;varying float vCr;uniform float uWave,uRn;uniform vec3 uCam;uniform vec4 uFire;uniform vec3 uFC;uniform sampler2D hT,mT;
float hh(vec2 p){return texture2D(hT,(p+4096.)/8192.).r;}
uniform vec4 uWk[14],uDr;uniform vec2 uDf;
vec3 wake(vec2 p){vec2 z=p-uDr.xy;if(uDr.z+uDr.w<.01||dot(z,z)>2700.)return vec3(0.);float bd=1e9,ag=0.,st=0.;vec2 pd=vec2(0.);for(int i=0;i<13;i++){vec4 A=uWk[i],B=uWk[i+1];vec2 ab=B.xy-A.xy;float l=dot(ab,ab);if(B.z>8.||l<.01)continue;float h=clamp(dot(p-A.xy,ab)/l,0.,1.);vec2 q=p-A.xy-ab*h;float d=length(q);if(d<bd){bd=d;ag=mix(A.z,B.z,h);st=mix(A.w,B.w,h);pd=q/max(d,.01);}}
 float n=texture2D(nT,p*.23).a,n2=texture2D(nT,p*.61+.3).a,w=.75+ag*1.35,wd=.40+ag*.22,x=(bd-w)/wd,e=exp(-x*x)*st*exp(-ag*.45),c=smoothstep(w,0.,bd)*st*exp(-ag*.95);
 float fo=e*(.25+1.3*smoothstep(.36,.66,n))*1.1+c*smoothstep(.32,.68,n2*.6+n*.4)*1.25;vec2 g=pd*(-x*e*.9);
 vec2 a=z+uDf*3.4,ab=uDf*5.6;float h=clamp(dot(a,ab)/dot(ab,ab),0.,1.);vec2 q=a-ab*h;float d=length(q);fo+=exp(-pow((d-1.05)/.34,2.))*uDr.z*(.15+1.1*smoothstep(.42,.62,n2));g+=q/max(d,.01)*sin(d*3.6-uTime*4.6)*exp(-d*.34)*.17*uDr.z*smoothstep(.6,1.6,d);return vec3(fo,g);}
void main(){vec3 v=vP-uCam;float D=length(v);v/=D;vec2 p=vP.xz;vec3 wk=wake(p);float t=uTime,f=1./(1.+D*.0035);float dp=max(vP.y-hh(p),0.);float open=smoothstep(4.,20.,dp);
 vec2 g=(texture2D(nT,p*.0045+t*vec2(.004,.002)).gb-.5)*1.1+(texture2D(nT,p*.017-t*vec2(.006,.009)).gb-.5)*.9*f+(texture2D(nT,p*.07+t*vec2(.02,-.015)).gb-.5)*.6*f*f+(texture2D(nT,p*.33+t*vec2(-.03,.04)).gb-.5)*.35*smoothstep(60.,8.,D);
 g*=mix(.42,1.,open)*mix(.40,1.,smoothstep(1300.,1550.,length(p)));if(uRn>.01&&D<75.){for(int k=0;k<3;k++){vec2 q=p*(k==0?.85:k==1?1.25:.62)+float(k)*7.3,id=floor(q),fr=fract(q)-.5;vec3 h=fract(sin(vec3(dot(id,vec2(41.3,289.1)),dot(id,vec2(97.7,53.3)),dot(id,vec2(13.1,171.7))))*4375.5);float ph=fract(uTime*(1.1+h.z*.6)+h.x*9.);vec2 e=fr-(h.xy-.5)*.5;float d=length(e),x=(d-ph*.42)*26.;g+=e/max(d,.01)*sin(x)*exp(-x*x*.16)*(1.-ph)*1.5*uRn*smoothstep(75.,18.,D)*step(h.y,.25+uRn*.75);}}vec3 n=normalize(vec3(g.x*.62-vSl.x-wk.y,1.,g.y*.62-vSl.y-wk.z));if(uCam.y<0.)n=-n;vec3 r=reflect(v,n);r.y=abs(r.y)+.01;r=normalize(r);
 float fr=.025+.975*pow(1.-max(dot(-v,n),0.),5.);
 vec3 rc=sky(r);
 {float s=6.;for(int i=0;i<9;i++){vec3 q=vP+r*s;float h=hh(q.xz);if(h>q.y&&q.y<760.){vec4 m=texture2D(mT,(q.xz+4096.)/8192.);vec3 c=mix(vec3(.10,.095,.05),vec3(.030,.045,.018),m.a);c=mix(c,vec3(.12,.11,.10),smoothstep(.75,.55,1.-dot(m.rg,m.rg)*.5));rc=mix(rc,c*(uSunCol*.30+sky(vec3(0.,1.,0.))*.8),.88*exp(-s*.0006));break;}s*=1.75;}}
 vec3 sk=sky(vec3(0.,1.,0.));vec3 deep=mix(mix(vec3(.018,.055,.075),vec3(.010,.085,.13),uDay),vec3(.006,.014,.03),uDusk);
 vec3 bed=mix(vec3(.30,.25,.16),vec3(.13,.12,.07),smoothstep(.5,3.,dp))*(.7+.6*texture2D(nT,p*.12).r);float ca=pow(max(0.,1.-abs(texture2D(nT,p*.15+t*vec2(.02,.013)).r+texture2D(nT,p*.125-t*vec2(.017,.02)).r-1.)*4.2),4.)*smoothstep(5.,.6,dp);bed*=(uSunCol*max(uSun.y,0.)*.55*(1.+ca*1.4)+sk*.9);
 vec3 ab=exp(-vec3(.75,.20,.17)*dp*1.35/max(-v.y+.25,.3)*.55);vec3 col=mix(deep*(.4+uSunCol*.35+sk),bed,ab*step(0.,uCam.y));col=mix(deep,col,.9);
 col=mix(col,rc,fr);
 float sp=max(dot(r,uSun),0.);col+=uSunCol*(pow(sp,900.)*20.+pow(sp,120.)*.7)*smoothstep(-.03,.03,uSun.y);
 float wh=smoothstep(.62,1.0,texture2D(nT,p*.011+t*vec2(.003,.005)).r*.6+texture2D(nT,p*.09).a*.45)*f*open;
 col+=vec3(.035,.26,.21)*dot(uSunCol,vec3(.4))*clamp(vCr*.6+.28,0.,1.)*pow(max(dot(v,uSun)*.5+.5,0.),5.)*(1.-fr)*.6*open;
 float cf=smoothstep(.42,.95,vCr+(texture2D(nT,p*.05+t*.01).r-.5)*.9)*exp(-D*.0035)*min(uWave,1.6)*.55*(.3+.7*texture2D(nT,p*.21).a);
 float w=texture2D(nT,p*.03+t*.01).r,sh=smoothstep(1.5,.0,dp+(w-.5)*1.1+sin(t*.8+w*11.-dp*2.2)*.28)*(.25+.75*texture2D(nT,p*.16-t*.02).a);
 col=mix(col,(uSunCol*.24+sk*.7+vec3(.03)),clamp(sh*.75+wh*.18+cf+wk.x*.85,0.,1.));
 vec3 L=uFire.xyz-vP;float l2=dot(L,L);col+=uFC*1.1*uFire.w*(.3+fr*2.)*max(dot(normalize(L),n),0.)/(1.+l2*.012)*.5;
 if(uCam.y<0.){vec3 up=normalize(vec3(v.x,abs(v.y),v.z));col=mix(vec3(.02,.12,.14)*(sk+uSunCol*.1),sky(up)*vec3(.5,.9,.95)+uSunCol*pow(max(dot(up,uSun),0.),30.),smoothstep(.55,.8,up.y));}
 gl_FragColor=vec4(col,2.+fr);}`});
const sea=new THREE.Mesh(seaGrid(),seaMat);sea.frustumCulled=false;scene.add(sea);

/* ───────── свет ───────── */
const sun=new THREE.DirectionalLight(0xffffff,4);sun.castShadow=true;sun.shadow.bias=-.0006;sun.shadow.normalBias=.35;{const c=sun.shadow.camera;c.left=c.bottom=-170;c.right=c.top=170;c.near=10;c.far=900}scene.add(sun,sun.target);
const hemi=new THREE.HemisphereLight(0xa9b4e0,0x6a4638,.55);scene.add(hemi);
const fireL=new THREE.PointLight(0xff7a2a,0,120,1.7);scene.add(fireL);
const bl=[0,1,2].map(()=>{const l=new THREE.PointLight(0xff8a3a,0,75,1.7);scene.add(l);return l});
/* ───────── рельеф: карта высот 4×4 км, реки, вулкан ───────── */
await tick(LL('Леплю остров…','Shaping the island…'));
const GN=2048,GS=WS/GN,HG=new Float32Array((GN+1)*(GN+1)),MO=new Float32Array((GN+1)*(GN+1));
/* ───────── рельеф: каменные столпы над облаками, гора дворца, хребет со стеной, река ───────── */
const VOL=V(99999,0,99999),LAKE=V(0,0,760),SWP=V(99999,0,-99999),PEAK=V(-620,0,-380);
const segD=(L,x,z)=>{let m=1e9;for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],dx=b[0]-a[0],dz=b[1]-a[1],t=cl(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)),X=x-a[0]-dx*t,Z=z-a[1]-dz*t;m=Math.min(m,X*X+Z*Z)}return Math.sqrt(m)};
const RIV=[[[-2040,560],[-1300,800],[-620,690],[-160,770],[260,735],[640,850],[1150,760],[2040,980]],[[-260,-2040],[-420,-1400],[-1050,-300],[-980,240],[-620,690]],[[1250,-2040],[1180,-1300],[800,-520],[860,140],[640,850]]];
const RID=[[-1800,-560],[-1300,-830],[-760,-1010],[-200,-900],[330,-1040],[860,-900],[1380,-1100],[1820,-880]];
// площадки построек: x, z, полуширина, полуглубина, высота
const FORT=[-690,40,108,160,70],TT=z=>214-18.5*ss(-4,14,z)-18.5*ss(116,132,z);
const ZONE=[[0,-78,112,84,216],[0,64,92,60,197],[0,171,74,48,179]],STA=[232,628,176,5.5],stY=z=>mix(STA[2],STA[3],cl((z-STA[0])/(STA[1]-STA[0])));
// вершины под пагоды: x, z, радиус, высота, площадка
const PK=[[338,-66,62,212,26],[-352,128,58,236,24],[-600,-372,78,292,30],[610,318,60,196,24],[430,-560,74,262,28],[-800,470,58,184,22],[1010,-150,70,246,26]];
const PIL=[...PK,FORT].map(p=>({x:p[0],z:p[1],r:p[2],h:p[3],k:rnd()*90,f:p[4]}));
{let n=0;for(let i=0;i<2600&&n<(LITE?92:128);i++){const a=rnd()*6.283,d=290+Math.sqrt(rnd())*1560,x=Math.cos(a)*d,z=Math.sin(a)*d,big=rnd(),r=24+big*big*62,h=95+Math.pow(rnd(),1.25)*235*(.62+big*.5)+(d>1100?40:0);
  if(Math.abs(x)<100+r&&z>-190-r&&z<700)continue;if(RIV.some(L=>segD(L,x,z)<r*1.35+38)||segD(RID,x,z)<r+95)continue;if(PIL.some(p=>Math.hypot(p.x-x,p.z-z)<(p.r+r)*(rnd()<.35?.95:1.45)+(p.f?22:4)))continue;if(Math.hypot(x-390,z-820)<150)continue;PIL.push({x,z,r,h,k:rnd()*90,f:0});n++}}
/* внешнее кольцо: острова-горы за краем долины. Свой генератор, чтобы середина мира осталась прежней */
const XR=(()=>{let s=7712345;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return(s>>>8)/16777216}})(),ISL=[],PKX=[];
{const N=LITE?30:44;for(let i=0;i<6000&&ISL.length<N;i++){const a=XR()*6.283,d=Math.sqrt(mix(2440*2440,3560*3560,XR())),x=Math.cos(a)*d,z=Math.sin(a)*d,big=XR(),R0=58+big*big*74,h=215+Math.pow(XR(),1.35)*400*(.62+big*.38);if(ISL.some(p=>Math.hypot(p.x-x,p.z-z)<(p.r+R0)*1.9+80))continue;ISL.push({x,z,r:R0,h,a,k:XR()*90,R:R0*(2.7+XR()*.9),b:14+XR()*30,f:0})}
 // на некоторых ровная вершина под пагоду
 for(let q=0;q<(LITE?3:6);q++){const w0=q/(LITE?3:6)*6.283,c=ISL.filter(p=>!p.f&&p.r>66&&PKX.every(o=>Math.hypot(o.x-p.x,o.z-p.z)>900)).sort((a,b)=>Math.abs(Math.cos(a.a-w0)-1)-Math.abs(Math.cos(b.a-w0)-1))[0];if(c){c.f=22;c.h=cl(c.h,240,390);PKX.push(c)}}}
const gD=(x,z)=>Math.hypot(x/138,(z-34)/232);
{const fb=(x,z,o)=>fbm(x+300,z+300,512,o),W=GN+1;
 for(let j=0,i=0;j<=GN;j++){if(j%160===0)await tick(LL('Поднимаю горы… ','Raising mountains… ')+Math.round(j/GN*50)+'%');for(let k=0;k<=GN;k++,i++){const x=k*GS-HS_,z=j*GS-HS_;if(x*x+z*z>5290000){HG[i]=-30;MO[i]=.45;continue}const wx=x+(fb(x*.0045,z*.0045,3)-.5)*90,wz=z+(fb(x*.0045+40,z*.0045,3)-.5)*90,r=Math.hypot(x,z)/2000,land=1-ss(.93,1.02,r+(fb(x*.002+9,z*.002,3)-.5)*.2),lo=fb(x*.0050,z*.0050,4);
   let h=1.5+lo*lo*46+fb(x*.022,z*.022,2)*3.5;const rd=segD(RID,wx,wz);if(rd<330)h+=(112+90*fb(x*.0021+20,z*.0021,3))*Math.exp(-Math.pow(rd/98,1.5))*(.86+.3*fb(x*.012,z*.012,3));
   let d=1e9;for(const L of RIV)d=Math.min(d,segD(L,wx,wz));{const w=24+fb(x*.004+70,z*.004,2)*26,b=ss(w,w+34+Math.max(h,0)*.9,d);h=mix(-7-ss(w,0,d)*5,h,b)}
   HG[i]=mix(-30,h,land);MO[i]=cl(.40+fb(x*.0024+77,z*.0024+31,4)*.62+ss(200,30,d)*.18-.08)}}
 // столпы: отвесные стены, круглая макушка, осыпь внизу
 let OUT=0;const pil=(px,pz,r,T,k,nf,ell)=>{const R0=r*2.5*(ell||1),i0=Math.max(0,fl((px-R0+HS_)/GS)),i1=Math.min(GN,Math.ceil((px+R0+HS_)/GS)),j0=Math.max(0,fl((pz-R0+HS_)/GS)),j1=Math.min(GN,Math.ceil((pz+R0+HS_)/GS));for(let j=j0;j<=j1;j++)for(let q=i0;q<=i1;q++){const x=q*GS-HS_,z=j*GS-HS_,dx=x-px,dz=z-pz,a=Math.atan2(dz,dx),e=ell?gD(x,z):Math.hypot(dx,dz)/r;if(e>2.4)continue;const c=Math.cos(a),s=Math.sin(a),n=fbm(c*2.2+k+20,s*2.2+k+20,256,3)-.5,g=fbm(c*7+k+60,s*7+k+60,256,2)-.5,d=e/(1+n*(nf?.34:.62)+g*.20)+(fb(x*.03,z*.03,3)-.5)*.10,cf=1-ss(.90,1.20,d),dome=(ell?TT(z):T)*(1-(nf?.02:.15)*d*d)+(nf?0:(fb(x*.035+k,z*.035,3)-.5)*22),led=cf+.045*Math.sin(cf*22+k)*ss(0,.2,cf)*ss(1,.8,cf),tal=T*(ell?.30:.24)*Math.pow(1-ss(.95,2.2,d),1.4),y=Math.max(dome*led,tal)-(OUT?9*ss(1.25,2.15,d):0),I=j*W+q;if(y>HG[I])HG[I]=y}};
 // дальние горы: уступы один над другим, у каждого свой изгиб, расщелины, острый гребень
 const pil2=(px,pz,r,T,k,nf)=>{if(r<30)return pil(px,pz,r,T,k,nf);const R0=r*2.7,i0=Math.max(0,fl((px-R0+HS_)/GS)),i1=Math.min(GN,Math.ceil((px+R0+HS_)/GS)),j0=Math.max(0,fl((pz-R0+HS_)/GS)),j1=Math.min(GN,Math.ceil((pz+R0+HS_)/GS)),K=q=>{const v=Math.sin(k*12.9+q*78.2)*43758.5;return v-fl(v)},E0=nf?Math.max(.52,(nf+18)/r):.34+K(1)*.22,EE=[E0,Math.max(E0+.18,.66+K(2)*.16),.92+K(3)*.12,1.16+K(4)*.14],w0=nf?.16:.13+K(5)*.14,WW=[w0,.20+K(6)*.14,.22+K(7)*.12];WW.push(1-WW[0]-WW[1]-WW[2]);const pk=nf?0:K(8),sx=1+K(9)*.45,ra=K(10)*3.14,cr=Math.cos(ra),sr=Math.sin(ra);
  for(let j=j0;j<=j1;j++)for(let q=i0;q<=i1;q++){const x=q*GS-HS_,z=j*GS-HS_,ux=x-px,uz=z-pz,dx=(ux*cr+uz*sr)*(nf?1:sx),dz=(uz*cr-ux*sr)/(nf?1:Math.sqrt(sx)),e=Math.hypot(dx,dz)/r;if(e>2.5)continue;const a=Math.atan2(dz,dx),c=Math.cos(a),s=Math.sin(a),n=fbm(c*1.7+k+20,s*1.7+k+20,256,3)-.5,g=fbm(c*6.5+k+60,s*6.5+k+60,256,2)-.5,m=fb(x*.028,z*.028,3)-.5,m2=fb(x*.085,z*.085,2)-.5,d=e/(1+n*(nf?.42:.72)+g*.26)+m*.15+m2*.075;let y=0;for(let i=0;i<4;i++){const u=EE[i]+(fbm(c*2.6+k+i*17,s*2.6+k+i*23,256,3)-.5)*(i||!nf?.44:0);y+=WW[i]*(1-ss(u-.055,u+.055,d))}
   const top=1-ss(0,E0,d),rg=1-Math.abs(fb(x*.021+k,z*.021,3)*2-1),Y=T*y*(1-.07*Math.min(d,1.2)**2)+(nf?0:T*pk*.20*top*Math.max(0,1-d/E0*.8)+(rg-.55)*T*.13*top+m2*26*ss(0,.3,y))+(nf?m2*16*ss(E0,E0+.12,d)*ss(0,.2,y):0),tal=T*.22*Math.pow(1-ss(.95,2.3,d),1.5)*(1+m*.7),v=Math.max(Y,tal)-9*ss(1.35,2.25,d),I=j*W+q;if(v>HG[I])HG[I]=v}};
 await tick(LL('Поднимаю горы… 60%','Raising mountains… 60%'));for(const p of PIL)pil(p.x,p.z,p.r,p.h,p.k,p.f);pil(0,34,138,214,33,1,2.2);
 await tick(LL('Поднимаю дальние острова…','Raising the far islands…'));OUT=1;for(const p of ISL){const i0=Math.max(0,fl((p.x-p.R*1.35+HS_)/GS)),i1=Math.min(GN,Math.ceil((p.x+p.R*1.35+HS_)/GS)),j0=Math.max(0,fl((p.z-p.R*1.35+HS_)/GS)),j1=Math.min(GN,Math.ceil((p.z+p.R*1.35+HS_)/GS));
  for(let j=j0;j<=j1;j++)for(let q=i0;q<=i1;q++){const x=q*GS-HS_,z=j*GS-HS_,I=j*W+q,e=Math.hypot(x-p.x,z-p.z)/p.R+(fb(x*.0062,z*.0062,3)-.5)*.75+(fb(x*.024,z*.024,2)-.5)*.16,ld=1-ss(.50,1.02,e);MO[I]=cl(.44+fb(x*.0024+77,z*.0024+31,4)*.60-.06);if(ld<=0)continue;const lo=fb(x*.0068,z*.0068,4),h=1.2+lo*lo*70+p.b*(1-ss(.1,.8,e))+fb(x*.022,z*.022,2)*4,y=mix(-30,h,ld);if(y>HG[I])HG[I]=y}
  pil2(p.x,p.z,p.r,p.h,p.k,p.f);const n=2+fl(XR()*5);for(let s=0;s<n;s++){const a=XR()*6.283,rr=p.r*(.24+XR()*.44),d=p.r*(p.f?1.15:.85)+rr*(p.f?1:.4)+XR()*p.r*.8;pil2(p.x+Math.cos(a)*d,p.z+Math.sin(a)*d,rr,p.h*(.26+XR()*(p.f?.42:.66)),XR()*90,0)}
  for(let s=0;s<2;s++)if(XR()<.6){const a=XR()*6.283,d=p.R*(1.0+XR()*.35);pil(p.x+Math.cos(a)*d,p.z+Math.sin(a)*d,13+XR()*17,58+XR()*120,XR()*90,0)}}
 // хребет под лестницей
 for(let j=Math.ceil((200+HS_)/GS);j<=(690+HS_)/GS;j++)for(let q=(HS_-120)/GS;q<=(HS_+120)/GS;q++){const x=q*GS-HS_,z=j*GS-HS_,y=stY(z),n=(fb(x*.02,z*.02,3)-.5)*22,h=y*(1-ss(16,96,Math.abs(x)+n*.6));HG[j*W+q]=Math.max(HG[j*W+q],h)}
 // дождь точит склоны
 const GI=(GN-1024)/2,DR=LITE?26000:52000,DX=LITE?9000:26000;for(let n=0;n<DR+DX;n++){if(n%13000===0)await tick(LL('Дожди точат скалы… ','Rain carves the cliffs… ')+Math.round(60+n/(DR+DX)*40)+'%');let x=GI+2+rnd()*1019,y=GI+2+rnd()*1019,dx=0,dy=0,sp=1,wa=1,se=0;if(n>=DR){const p=ISL[n%ISL.length],a=XR()*6.283,d=Math.sqrt(XR())*p.R*.8;x=(p.x+Math.cos(a)*d+HS_)/GS;y=(p.z+Math.sin(a)*d+HS_)/GS}
  for(let l=0;l<30;l++){const X=x|0,Y=y|0,u=x-X,v=y-Y,i=Y*W+X,a=HG[i],b=HG[i+1],c=HG[i+W],d=HG[i+W+1],gx=(b-a)*(1-v)+(d-c)*v,gy=(c-a)*(1-u)+(d-b)*u,h0=a*(1-u)*(1-v)+b*u*(1-v)+c*(1-u)*v+d*u*v;dx=dx*.35-gx*.65;dy=dy*.35-gy*.65;const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;x+=dx;y+=dy;if(x<2||y<2||x>GN-3||y>GN-3)break;const X2=x|0,Y2=y|0,p=x-X2,q=y-Y2,J=Y2*W+X2,h1=HG[J]*(1-p)*(1-q)+HG[J+1]*p*(1-q)+HG[J+W]*(1-p)*q+HG[J+W+1]*p*q,dh=h1-h0,cp=Math.max(-dh,.02)*sp*wa*2.2;let am;if(dh>0||se>cp){am=dh>0?Math.min(dh,se):(se-cp)*.28;se-=am}else{am=-Math.min((cp-se)*.22,-dh*.5,1.6);se-=am}if(h0>1){HG[i]+=am*(1-u)*(1-v);HG[i+1]+=am*u*(1-v);HG[i+W]+=am*(1-u)*v;HG[i+W+1]+=am*u*v}sp=Math.sqrt(Math.max(.1,sp*sp-dh*.8));wa*=.96;if(h1<.5)break}}
 // ровные площадки под постройками
 const box=(x0,x1,z0,z1,fn)=>{for(let j=Math.ceil((z0+HS_)/GS);j<=(z1+HS_)/GS;j++)for(let q=Math.ceil((x0+HS_)/GS);q<=(x1+HS_)/GS;q++)fn(q*GS-HS_,j*GS-HS_,j*W+q)};
 box(-150,150,-200,250,(x,z,i)=>{for(const[a,b,w,d,y]of ZONE){const e=Math.max(Math.abs(x-a)-w,Math.abs(z-b)-d);if(e<7)HG[i]=mix(y-1.6,HG[i],ss(0,7,e))}});
 box(-33,33,214,676,(x,z,i)=>{const y=z>STA[1]?STA[3]-.9:stY(z)-1.5;HG[i]=mix(y,HG[i],ss(13,30,Math.abs(x))*(z>STA[1]?.9:1))});
 for(const[a,b,,y,f]of[...PK,FORT])box(a-f-14,a+f+14,b-f-14,b+f+14,(x,z,i)=>{const e=Math.hypot(x-a,z-b);if(e<f+14)HG[i]=mix(y-.9,HG[i],ss(f,f+14,e))});
 // лужи внутри дальних островов засыпаны
 for(const p of ISL)box(p.x-p.R*1.2,p.x+p.R*1.2,p.z-p.R*1.2,p.z+p.R*1.2,(x,z,i)=>{if(HG[i]>1||HG[i]<-3)return;let m=9;for(const[u,v]of[[9,0],[-9,0],[0,9],[0,-9],[6,6],[-6,6],[6,-6],[-6,-6]])m=Math.min(m,HG[i+u+v*W]);if(m>-.4)HG[i]=1.05});
 for(const p of PKX)for(let j=fl((p.z-40+HS_)/GS);j<(p.z+44+HS_)/GS;j++)for(let q=fl((p.x-40+HS_)/GS);q<(p.x+44+HS_)/GS;q++){const e=Math.hypot(q*GS-HS_-p.x,j*GS-HS_-p.z);if(e<p.f+14)HG[j*W+q]=mix(p.h-.9,HG[j*W+q],ss(p.f,p.f+14,e))}
 // гребень хребта выравнивается под стену
 box(-1840,1860,-1150,-520,(x,z,i)=>{const d=segD(RID,x,z);if(d<26){const f=fb(x*.0045+4,z*.0045,2)*62+128;HG[i]=mix(f,HG[i],ss(9,26,d))}})}
// деревня у воды: ищем ровный берег
const VIL=[];
// где стоят дома и камень: деревьям и траве сюда нельзя
const NOV=(x,z)=>{if(Math.abs(x)<128&&z>-172&&z<224)for(const[a,b,w,d]of ZONE)if(Math.abs(x-a)<w+3&&Math.abs(z-b)<d+3)return true;if(Math.abs(x)<17&&z>210&&z<680)return true;for(const[a,b,,,f]of[...PK,FORT])if(Math.hypot(x-a,z-b)<f-3)return true;if(z<-520&&z>-1150&&Math.abs(x)<1900&&segD(RID,x,z)<9)return true;if(x*x+z*z>5e6)for(const p of PKX)if(Math.hypot(x-p.x,z-p.z)<p.f-3)return true;if(VIL.some(v=>Math.hypot(x-v[0],z-v[1])<v[3]+3))return true;return false};
const hAt=(i,j)=>HG[(j<0?0:j>GN?GN:j)*(GN+1)+(i<0?0:i>GN?GN:i)];
const cr4=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
function H(x,z){const u=(x+HS_)/GS,v=(z+HS_)/GS,i=fl(u),j=fl(v),p=u-i,q=v-j;if(i<1||j<1||i>GN-3||j>GN-3)return hAt(i,j);const W=GN+1,o=(j-1)*W+i-1,A=HG;
  const h=cr4(cr4(A[o],A[o+1],A[o+2],A[o+3],p),cr4(A[o+W],A[o+W+1],A[o+W+2],A[o+W+3],p),cr4(A[o+2*W],A[o+2*W+1],A[o+2*W+2],A[o+2*W+3],p),cr4(A[o+3*W],A[o+3*W+1],A[o+3*W+2],A[o+3*W+3],p),q);
  return h+(n2(x*.17+900,z*.17+900,1024)-.5)*.42}
const HN=(x,z,o,e=.8)=>o.set(H(x-e,z)-H(x+e,z),2*e,H(x,z-e)-H(x,z+e)).normalize();
const moAt=(x,z)=>MO[cl(Math.round((z+HS_)/GS),0,GN)*(GN+1)+cl(Math.round((x+HS_)/GS),0,GN)];
// лес: густота зависит от влаги, высоты и уклона
const fDen=(x,z)=>{const h=H(x,z);if(h<1.4||h>720||NOV(x,z))return 0;const s=Math.hypot(H(x+3,z)-H(x-3,z),H(x,z+3)-H(x,z-3))/6;if(s>.80)return 0;const c=fbm(x*.011+200,z*.011+200,512,3),m=moAt(x,z);return cl(ss(.40,.62,m*.65+c*.5)*ss(.80,.45,s)*ss(1.4,5,h)*1*ss(170,330,Math.hypot(x-VOL.x,z-VOL.z)))};
{const F=new THREE.DataTexture(new Uint16Array(GN*GN),GN,GN,THREE.RedFormat,THREE.HalfFloatType),M=new THREE.DataTexture(new Uint16Array(GN*GN*4),GN,GN,THREE.RGBAFormat,THREE.HalfFloatType),hf=THREE.DataUtils.toHalfFloat,hfS=hf(-30),hf1=hf(1),hfM=hf(.45);for(let j=0,i=0;j<GN;j++)for(let k=0;k<GN;k++,i++){if(HG[j*(GN+1)+k]===-30&&hAt(k+4,j)===-30&&hAt(k-3,j)===-30&&hAt(k,j-3)===-30&&hAt(k,j+4)===-30&&hAt(k+1,j+1)===-30){F.image.data[i]=hfS;M.image.data[i*4+2]=hf1;M.image.data[i*4+3]=hfM;continue}const x=(k+.5)*GS-HS_,z=(j+.5)*GS-HS_,a=hAt(k,j),b=hAt(k+1,j),c=hAt(k,j+1),d=hAt(k+1,j+1),h=(a+b+c+d)/4,gx=(a+c-b-d)/2/GS,gz=(a+b-c-d)/2/GS,l=Math.hypot(gx,1,gz);F.image.data[i]=hf(h);const cv=(hAt(k-3,j)+hAt(k+4,j)+hAt(k,j-3)+hAt(k,j+4))/4-h;M.image.data[i*4]=hf(gx/l);M.image.data[i*4+1]=hf(gz/l);M.image.data[i*4+2]=hf(cl(1-cv*.055,.45,1.12));M.image.data[i*4+3]=hf(MO[j*(GN+1)+k])}
 for(const t of[F,M]){t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearFilter;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true}U.hT.value=F;U.mT.value=M}
const BN=512,BS=WS/BN,burn=new Uint8Array(BN*BN*4),burnT=new THREE.DataTexture(burn,BN,BN,THREE.RGBAFormat);burnT.magFilter=burnT.minFilter=THREE.LinearFilter;for(let j=0;j<BN;j++)for(let i=0;i<BN;i++)burn[(j*BN+i)*4+2]=fDen((i+.5)*BS-HS_,(j+.5)*BS-HS_)*255;burnT.needsUpdate=true;U.bT.value=burnT;

const TRI=`vec3 tc(vec3 q){q.y*=.42;return texture2D(tA,q.zy).rgb*tw.x+texture2D(tA,q.xz).rgb*tw.y+texture2D(tA,q.xy).rgb*tw.z;}
 vec3 tb(vec3 q){q.y*=.42;vec3 a=texture2D(tN,q.zy).xyz*2.-1.,b=texture2D(tN,q.xz).xyz*2.-1.,c=texture2D(tN,q.xy).xyz*2.-1.;return vec3(0.,a.y,a.x)*tw.x+vec3(b.x,0.,b.y)*tw.y+vec3(c.x,c.y,0.)*tw.z;}
`;
const rockMk=ter=>{const m=new THREE.MeshStandardMaterial({roughness:.95});m.customProgramCacheKey=()=>ter?'ter':'rock';m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tA:{value:rockT.map},tN:{value:rockT.normalMap},nT:U.nT,mT:U.mT,bT:U.bT,uTime:U.uTime,uCam:U.uCam,uSun:U.uSun,uWet:U.uWet});
 s.vertexShader=IWD+(ter?'':'attribute float aO;')+'varying float vO;varying vec3 vWp,vWn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=IW(transformed);'+(ter?'vO=1.;vWn=vec3(0.,1.,0.);':'vO=aO;vWn=objectNormal;\n#ifdef USE_INSTANCING\nvWn=mat3(instanceMatrix)*vWn;\n#endif\nvWn=normalize(vWn);'));
 s.fragmentShader=`varying float vO;varying vec3 vWp,vWn;uniform sampler2D tA,tN,nT,mT,bT;uniform float uTime,uWet;uniform vec3 uCam,uSun;float wet,rk,ao,hot,fd,fe;vec3 tw,tg,hG;
 // грань с нулевым весом не читается: дешевле вдвое
 vec3 tc(vec3 q){q.y*=.42;vec3 c=vec3(0.);if(tw.x>0.)c+=texture2D(tA,q.zy).rgb*tw.x;if(tw.y>0.)c+=texture2D(tA,q.xz).rgb*tw.y;if(tw.z>0.)c+=texture2D(tA,q.xy).rgb*tw.z;return c;}
 vec3 tb(vec3 q){q.y*=.42;vec3 r=vec3(0.),a;if(tw.x>0.){a=texture2D(tN,q.zy).xyz*2.-1.;r+=vec3(0.,a.y,a.x)*tw.x;}if(tw.y>0.){a=texture2D(tN,q.xz).xyz*2.-1.;r+=vec3(a.x,0.,a.y)*tw.y;}if(tw.z>0.){a=texture2D(tN,q.xy).xyz*2.-1.;r+=vec3(a.x,a.y,0.)*tw.z;}return r;}
 // шум с трёх сторон; tg: наклон рельефа из той же карты, гладкий, без квадратов
 vec4 t3(float f,float g,float o){vec4 c=vec4(0.),a;tg=vec3(0.);vec2 e;if(tw.x>0.){a=texture2D(nT,vWp.zy*vec2(f,g)+o);c+=a*tw.x;e=(a.gb-.5)*vec2(f,g)*tw.x;tg+=vec3(0.,e.y,e.x);}if(tw.y>0.){a=texture2D(nT,vWp.xz*f+o);c+=a*tw.y;e=(a.gb-.5)*f*tw.y;tg+=vec3(e.x,0.,e.y);}if(tw.z>0.){a=texture2D(nT,vWp.xy*vec2(f,g)+o);c+=a*tw.z;e=(a.gb-.5)*vec2(f,g)*tw.z;tg+=vec3(e.x,e.y,0.);}tg*=43.;return c;}
 `+s.fragmentShader.replace('#include <map_fragment>',`float D0=length(vWp-uCam),nr=smoothstep(130.,30.,D0),n3=smoothstep(28.,6.,D0);vec2 uw=(vWp.xz+4096.)/8192.;vec4 mm=texture2D(mT,uw);
  vec3 N0=${ter?'normalize(vec3(mm.r,sqrt(max(.01,1.-mm.r*mm.r-mm.g*mm.g)),mm.g))':'normalize(vWn)'};ao=${ter?'mm.b':'vO'};tw=pow(abs(N0),vec3(6.));tw/=tw.x+tw.y+tw.z;tw=max(tw-.07,0.);tw/=tw.x+tw.y+tw.z;
  float n0=texture2D(nT,vWp.xz*.011+vWp.y*.007).r,n1=texture2D(nT,vWp.xz*.05).a,n2=texture2D(nT,vWp.zx*.021+.3).r;vec3 c1=tc(vWp*.11+.37),ca=vec3(.2),gc=vec3(.1);hG=vec3(0.);
  float up=N0.y+(c1.g-.2)*.55+(n1-.5)*.16,mo=clamp(mm.a+(n0-.5)*.35,0.,1.);rk=1.-smoothstep(${ter?'.66,.82':'.60,.95'},up);
  fd=texture2D(nT,vWp.xz*.33).a;fe=.5;float ff=.5;if(nr>0.)fe=texture2D(nT,vWp.xz*1.3).a;if(n3>0.)ff=texture2D(nT,vWp.xz*4.7).a;
  // скала: пласты, трещины, потёки, плющ
  if(rk>.002){vec4 k1=t3(.013,.011,.1),k2=t3(.060,.0075,.4);hG+=tg*2.;vec4 k3=t3(.024,.026,.7);hG+=tg*3.2;vec4 k5=t3(.33,.30,.5),k6=vec4(.5);vec3 g5=tg,g6=vec3(0.);if(nr>0.){k6=t3(1.05,.98,.2);g6=tg*nr;}float yw=vWp.y+(k1.r-.5)*11.+(k3.r-.5)*2.5,b1=texture2D(nT,vec2(.31,yw*.0085)).r,b2=texture2D(nT,vec2(.77,yw*.034)).a,b3=.5;if(nr>0.)b3=texture2D(nT,vec2(.13,(vWp.y+(k1.r-.5)*8.)*.13)).a;float ck=smoothstep(.075,.0,abs(k2.a-.5))*smoothstep(.40,.60,k1.a);hG.y+=(texture2D(nT,vec2(.77,(yw+.7)*.034)).a-b2)*3.7;hG+=g5*.35+g6*.10;
   ca=mix(vec3(.265,.245,.215),vec3(.385,.315,.235),smoothstep(.36,.64,b1))*mix(.62,1.20,smoothstep(.30,.68,b2))*mix(1.,.80+.4*b3,nr)*(.74+1.6*c1.g);ca=mix(ca,vec3(dot(ca,vec3(.33)))*vec3(1.02,1.,.95),.35*smoothstep(.4,.6,k3.r));ca*=1.-.62*ck;ca*=mix(1.,.52,smoothstep(.52,.72,k2.r)*smoothstep(.40,.62,k1.r));if(nr>0.)ca*=mix(1.,.45+2.8*tc(vWp*.43+.1).g,nr*.55);
   float hg=smoothstep(.565,.635,k3.r*.60+k1.a*.22+b2*.12+N0.y*.34+(k5.a-.5)*.16);vec3 hc=mix(vec3(.036,.056,.020),vec3(.088,.108,.036),k5.a*.7+n2*.3)*(.35+.95*k5.a+.45*k5.r)*mix(1.,.45+1.1*k6.a,nr);ca=mix(ca,hc,hg*rk*mix(.88,.66,smoothstep(120.,420.,D0)));hG=mix(hG,g5*1.1+g6*.55,hg*.8);}
  // земля: трава, почва, песок
  if(rk<.998){float nm=texture2D(nT,vWp.xz*.0031).r;vec3 dry=mix(vec3(.20,.155,.062),vec3(.26,.21,.095),n2),lush=mix(vec3(.050,.085,.022),vec3(.13,.17,.045),n2*.7+nm*.4);gc=mix(dry,lush,smoothstep(.28,.62,mo))*(.42+.75*fd+.45*fe*nr+.35*ff*n3);
   float so=smoothstep(.56,.74,n1*.5+n2*.35+fe*.2);vec3 soil=mix(vec3(.17,.115,.065),vec3(.085,.060,.035),mo)*(.5+.6*fd+.5*c1.g*2.+.3*ff*n3);gc=mix(gc,soil,so*.75);
   float lit=smoothstep(.40,.62,mo*.65+texture2D(nT,vWp.xz*.011*.5+.2).r*.5);gc=mix(gc,soil*vec3(1.15,.95,.7),lit*.42);
   float be=smoothstep(3.6,1.6,vWp.y+(n1-.5)*2.2);vec3 sa=mix(mix(vec3(.30,.235,.145),vec3(.37,.30,.20),n2),vec3(.16,.13,.075),smoothstep(.45,.8,mo))*(.78+.25*fe+.2*ff*n3+.12*fd);gc=mix(gc,sa,be);
   ${ter?'':'float ms=smoothstep(.35,.8,N0.y+(n1-.5)*.8)*smoothstep(.3,.6,mo);gc=mix(mix(vec3(.265,.245,.215),vec3(.385,.315,.235),n2)*(.6+1.6*c1.g)*.8,vec3(.10,.125,.035)*(.4+1.1*fe+.4*ff),ms*.8);'}}
  ca=mix(gc,ca,rk);
  wet=max(smoothstep(1.1,.1,vWp.y+n1*.5),uWet*(.42+.48*smoothstep(.44,.60,n1)*smoothstep(.75,.97,N0.y)));ca*=mix(1.,.42,wet*(1.-rk*.3));
  vec4 bb=texture2D(bT,uw);float bk=smoothstep(.25,.75,bb.r+(n1-.5)*.5)*(1.-rk*.7);ca=mix(ca,vec3(.022,.019,.017)*(.6+fe),bk*.93);hot=bb.g*smoothstep(.45,.75,fd+(fe-.5)*.4);
  ca*=1.-.52*smoothstep(.15,.8,bb.b)*smoothstep(70.,190.,D0)*(1.-rk*.5);ca*=mix(ao,ao*ao,.5);diffuseColor.rgb=ca;`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.96,.30,wet*.75);')
 .replace('#include <normal_fragment_maps>',`{vec3 dn=tb(vWp*.11+.37)*1.05;if(nr>0.)dn+=tb(vWp*.43+.1)*.6*nr;vec2 gn=vec2(0.);if(rk<.998){if(nr>0.)gn=(texture2D(nT,vWp.xz*.33).gb-.5)*.9*nr;if(n3>0.)gn+=(texture2D(nT,vWp.xz*1.1).gb-.5)*.7*n3;}dn=mix(vec3(gn.x,0.,gn.y)*-1.+dn*.18,dn*1.1,rk)*(1.-wet*.6);normal=normalize((viewMatrix*vec4(normalize(N0+dn),0.)).xyz);
  hG-=N0*dot(hG,N0);{float l=length(hG);hG*=min(1.,1.15/max(l,1e-3));}normal=normalize(normal-(viewMatrix*vec4(hG,0.)).xyz*.62*rk);
  vec3 sv=(viewMatrix*vec4(uSun,0.)).xyz;normal=normalize(normal-sv*max(0.,dot(normal,sv)-max(0.,dot(N0,uSun)*2.6+.03)));}`)
 .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=vec3(4.2,.8,.07)*hot*(.6+.4*sin(uTime*5.+fd*40.));`)
 .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao*mix(.35,1.,wet);')};return m};

const rockMat=rockMk(false),terMat=rockMk(true);
/* сетка рельефа: дерево квадратов, чем ближе, тем мельче */
const TN=32,terIx=(()=>{const W=TN+3,ix=[];for(let j=0;j<TN+2;j++)for(let i=0;i<TN+2;i++){const a=j*W+i;if((i+j)&1)ix.push(a,a+W,a+1,a+1,a+W,a+W+1);else ix.push(a,a+W,a+W+1,a,a+W+1,a+1)}return new THREE.Uint16BufferAttribute(ix,1)})(),terQ=new Map(),TSP=LITE?1.25:1.9;
function terTile(k,x,z,s){const W=TN+3,p=new Float32Array(W*W*3),c=s/TN;let lo=1e9,hi=-1e9;for(let j=0,o=0;j<W;j++)for(let i=0;i<W;i++,o+=3){const u=cl(i-1,0,TN),v=cl(j-1,0,TN),X=x+u*c,Z=z+v*c;let y=c<=4?H(X,Z):hAt(Math.round((X+HS_)/GS),Math.round((Z+HS_)/GS));if(i===0||j===0||i===W-1||j===W-1)y-=c*1.6+1;else{lo=Math.min(lo,y);hi=Math.max(hi,y)}p[o]=X;p[o+1]=y;p[o+2]=Z}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',terN);g.setIndex(terIx);g.boundingSphere=new THREE.Sphere(V(x+s/2,(lo+hi)/2,z+s/2),Math.hypot(s*.71,(hi-lo)/2)+4);const m=new THREE.Mesh(g,terMat);m.receiveShadow=true;m.castShadow=s<=128;scene.add(m);const t={m,f:0};terQ.set(k,t);return t}
const terN=(()=>{const a=new Float32Array((TN+3)**2*3);for(let i=1;i<a.length;i+=3)a[i]=1;return new THREE.BufferAttribute(a,3)})();
const TTOP={};for(let s=128,n=WS/128;s<=1024;s*=2,n/=2){const a=TTOP[s]=new Float32Array(n*n).fill(-99);if(s===128){for(let j=0;j<=GN;j++)for(let k=0;k<=GN;k++){const h=HG[j*(GN+1)+k];if(h===-30)continue;const J=Math.min(n-1,j>>5),K=Math.min(n-1,k>>5);if(h>a[J*n+K])a[J*n+K]=h;if(!(k&31)&&K&&h>a[J*n+K-1])a[J*n+K-1]=h;if(!(j&31)&&J&&h>a[J*n-n+K])a[J*n-n+K]=h}}else{const b=TTOP[s/2],m=n*2;for(let j=0;j<m;j++)for(let k=0;k<m;k++){const i=(j>>1)*n+(k>>1);a[i]=Math.max(a[i],b[j*m+k])}}}
const tTop=(x,z,s)=>s<128?99:TTOP[s][fl((z+HS_)/s)*(WS/s)+fl((x+HS_)/s)],TFQ=()=>LITE||q===2?{1024:1.7,512:1.5,256:1.1}:{1024:2.6,512:2.3,256:1.5};
let terF=0,terB=0;function terrain(cx,cy,cz,bud=2){terF++;terB=bud;const fq=TFQ();const go=(x,z,s)=>{const tt=tTop(x,z,s);if(tt<-3)return;const k=s*1e8+(x+HS_)*1e4+(z+HS_),dx=Math.max(Math.abs(cx-x-s/2)-s/2,0),dz=Math.max(Math.abs(cz-z-s/2)-s/2,0),gy=Math.max(0,cy-H(cx,cz)-60),d=Math.hypot(dx,dz,gy*.8);
   if(s>64&&d<s*TSP*.62*(tt>55?fq[s]||1:1)){const h=s/2,ks=[[x,z],[x+h,z],[x,z+h],[x+h,z+h]];let ok=true;for(const[a,b]of ks){const kk=h*1e8+(a+HS_)*1e4+(b+HS_);if(!terQ.has(kk)){if(terB-->0)terTile(kk,a,b,h);else ok=false}}if(ok){for(const[a,b]of ks)go(a,b,h);return}}
   const t=terQ.get(k)||terTile(k,x,z,s);t.f=terF};for(let j=0;j<8;j++)for(let i=0;i<8;i++)go(-HS_+i*1024,-HS_+j*1024,1024);
  for(const[k,t]of terQ){t.m.visible=t.f===terF;if(terQ.size>(LITE?380:1100)&&terF-t.f>240){scene.remove(t.m);t.m.geometry.dispose();terQ.delete(k)}}}
function boulder(x,y,z,r){const g=new THREE.SphereGeometry(1,LITE?8:14,LITE?6:10),p=g.attributes.position,k=rnd()*90,ao=[];g.deleteAttribute('uv');const sx=1+rnd()*.5,sy=.6+rnd()*.5;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),f=r*(.62+.75*fbm3(X*1.3+k,Y*1.3,Z*1.3,3)+(n3(X*3+k,Y*3,Z*3)>.5?.09:0));p.setXYZ(i,x+X*f*sx,y+Y*f*sy,z+Z*f);ao.push(cl(.75+Y*.4,.4,1.05))}g.setAttribute('aO',new THREE.Float32BufferAttribute(ao,1));g.computeVertexNormals();return g}
/* ───────── зелень: ветки, трава и плющ из карточек с прозрачностью ───────── */
class Fol{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.w=[]}
 strip(P,S,N,cell,c0,c1,w0,w1,uv=1){const n=P.length-1,cx=(cell&3)*.25,cy=(cell>>2)*.25;for(let i=0;i<n;i++){const v=[];for(const j of[i,i+1])for(const e of[-1,1]){const t=j/n;v.push([P[j].x+S[j].x*e,P[j].y+S[j].y*e,P[j].z+S[j].z*e,N[j],cx+.002+.246*Math.min(1,t*uv),cy+.002+.246*(e*.5+.5),mix(c0,c1,t),mix(w0,w1,t)])}
   for(const k of[0,1,2,1,3,2]){const q=v[k];this.p.push(q[0],q[1],q[2]);this.n.push(q[3].x,q[3].y,q[3].z);this.u.push(q[4],q[5]);this.c.push(q[6]*this.T.r,q[6]*this.T.g,q[6]*this.T.b);this.w.push(q[7])}}}
 trunk(P,R0,seg=7){for(let i=0;i<P.length-1;i++)for(let m=0;m<seg;m++){const v=[];for(const j of[i,i+1])for(const e of[m,m+1]){const a=e/seg*6.283,x=Math.cos(a),z=Math.sin(a);v.push([P[j].x+x*R0[j],P[j].y,P[j].z+z*R0[j],x,z,.752+.244*(j/P.length*3%1*.9),.003+.244*(e/seg),j/P.length])}for(const k of[0,1,2,1,3,2]){const q=v[k];this.p.push(q[0],q[1],q[2]);this.n.push(q[3],.1,q[4]);this.u.push(q[5],q[6]);this.c.push(.9,.9,.9);this.w.push(q[7]*.12)}}}
 tint(a,b){const k=rnd(),l=.75+rnd()*.5;this.T=RGB_(mix(a[0],b[0],k)*l,mix(a[1],b[1],k)*l,mix(a[2],b[2],k)*l)}
 pine(x,y,z,H){this.tint([.72,.92,.78],[1.15,1.05,.62]);const lx=(rnd()-.5)*H*.12,lz=(rnd()-.5)*H*.12,at=t=>V(x+lx*t*t,y+H*t,z+lz*t*t),r=H*.022+.05;this.trunk([0,.3,.65,1].map(at),[r*1.5,r,r*.6,.02]);const n=Math.round((9+H*.62)*(LITE?.62:1));
  for(let i=0;i<n;i++){const t=.13+.83*Math.pow(i/n,.92),L=(H*.27*Math.pow(1-i/n,.78)+.35)*(.86+rnd()*.28),m=i>n-3?5:LITE?6:8;for(let k=0;k<m;k++){if(rnd()<.08)continue;const a=k/m*6.283+i*1.9+rnd()*.35,l=L*(.78+rnd()*.38),d=V(Math.cos(a),0,Math.sin(a)),c=at(t+(rnd()-.5)*.03),dr=.12+.34*(1-t),W=l*.36,tl=(rnd()-.5)*1.1,sd=V(-d.z*Math.cos(tl),Math.sin(tl),d.x*Math.cos(tl)),P=[c,c.clone().addScaledVector(d,l*.52).add(V(0,l*.05,0)),c.clone().addScaledVector(d,l).add(V(0,-l*dr,0))],nn=V(d.x*.75,.65,d.z*.75).normalize();
    this.strip(P,[W,W,W*.9].map(w=>sd.clone().multiplyScalar(w)),[V(d.x*.3,.95,d.z*.3).normalize(),nn,nn],0,.24+.12*t,.85+.45*t,.15*t,.35+.5*t)}}
  for(let k=0;k<3;k++){const a=k*1.05,s=V(Math.cos(a),0,Math.sin(a)),h=H*.17;this.strip([at(.9),at(.9).add(V(0,h,0))],[s.clone().multiplyScalar(h*.32),s.clone().multiplyScalar(h*.24)],[V(s.z,.5,-s.x).normalize(),V(0,1,0)],0,.8,1.25,.6,1)}}
 wind(x,y,z,H){ // сосна, согнутая ветром
  this.tint([.8,.95,.7],[1.1,1.0,.6]);const a=.4+rnd()*.7,b=H*(.35+rnd()*.3),at=t=>V(x+Math.cos(a)*b*t*t,y+H*(t-.12*t*t),z+Math.sin(a)*b*t*t),r=H*.03+.06;this.trunk([0,.25,.5,.75,1].map(at),[r*1.5,r,r*.8,r*.6,r*.25]);
  for(let q=0;q<6;q++){const t=q<2?.62+rnd()*.12:.85+rnd()*.17,c0=at(t),o=q?H*(.10+rnd()*.17):0,oa=a+(rnd()-.5)*2.6,c=c0.clone().add(V(Math.cos(oa)*o,H*.04+rnd()*H*.05,Math.sin(oa)*o));this.trunk([c0,c],[r*.4,r*.2],4);const l=H*(.17+rnd()*.09);for(let k=0;k<9;k++){const g=k/9*6.283+rnd()*.5,d=V(Math.cos(g),0,Math.sin(g)),up=.12+rnd()*.35,tl=(rnd()-.5)*.8,s=V(-d.z*Math.cos(tl),Math.sin(tl),d.x*Math.cos(tl)).multiplyScalar(l*.46);this.strip([c,c.clone().addScaledVector(d,l*.55).add(V(0,l*up,0)),c.clone().addScaledVector(d,l).add(V(0,l*up*.7,0))],[s,s,s],[V(0,1,0),V(d.x*.5,.86,d.z*.5),V(d.x*.7,.7,d.z*.7)],0,.4,1.25,.4,.8)}}}
 dead(x,y,z,H){this.T=RGB_(1.3,1.2,1.1);const at=t=>V(x+t*t*H*.1,y+H*t,z);this.trunk([0,.4,.8,1].map(at),[H*.045,H*.03,H*.016,.02]);for(let i=0;i<7;i++){const t=.35+rnd()*.55,a=rnd()*6.283,l=H*.2*(1.2-t),c=at(t);this.trunk([c,c.clone().add(V(Math.cos(a)*l,l*.35,Math.sin(a)*l))],[H*.012,.01],4)}}
 grass(x,y,z,h){this.tint([.70,.80,.55],[1.2,1.02,.72]);const a=rnd()*3;for(const q of[0,1.6]){const s=V(Math.cos(a+q),0,Math.sin(a+q)).multiplyScalar(h*.85),l=V((rnd()-.5)*h*.5,h,(rnd()-.5)*h*.5),c=V(x,y-.12,z);this.strip([c,c.clone().add(l)],[s,s],[V(0,1,0),V(0,1,0)],1,.45,1.2,0,.75)}}
 bush(x,y,z,h){this.tint([.12,.21,.05],[.30,.36,.09]);for(let k=0;k<7;k++){const a=k/7*6.283+rnd(),d=V(Math.cos(a),0,Math.sin(a)),s=V(-d.z,.25,d.x).multiplyScalar(h*.62),c=V(x,y-.2,z);this.strip([c,c.clone().addScaledVector(d,h*.55).add(V(0,h*.75,0)),c.clone().addScaledVector(d,h*1.15).add(V(0,h*.55,0))],[s,s,s],[V(0,1,0),V(d.x*.5,.8,d.z*.5),V(d.x,.4,d.z).normalize()],2,.35,1.15,0,.4)}}
 vine(s,th,L,w){this.tint([.72,.82,.68],[1.2,.88,.58]);const n=6,P=[],S=[],N=[],d=V(Math.cos(th),.15,Math.sin(th));for(let i=0;i<=n;i++){const y=s.h+.25-L*i/n,a=th+Math.sin(i*1.3+th*9)*.012,q=Math.max(rockR(s,a,Math.min(y,s.h-.5))+.45,0)*(i?1:.97);P.push(V(s.x+Math.cos(a)*q,y,s.z+Math.sin(a)*q));S.push(V(-Math.sin(th),0,Math.cos(th)).multiplyScalar(w*(1-.35*i/n)));N.push(d)}this.strip(P,S,N,2,1.05,.8,.02,.12)}
 geo(){const g=new THREE.BufferGeometry();for(const[k,a,n]of[['position',this.p,3],['normal',this.n,3],['uv',this.u,2],['color',this.c,3],['aW',this.w,1]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));return g}}
const RGB_=(...a)=>new THREE.Color(...a);
const IWD=`
#ifdef USE_INSTANCING
#define IW(p) (modelMatrix*(instanceMatrix*vec4(p,1.))).xyz
#else
#define IW(p) (modelMatrix*vec4(p,1.)).xyz
#endif
`;
const SWAY=`{vec3 w0=IW(position);
#if defined(USE_INSTANCING)&&!defined(GRASS)
 vec3 o0=instanceMatrix[3].xyz;vec2 wd=vec2(.93,.37);float gp=dot(o0.xz,vec2(.021,.013)),gu=max(.1,.45+.38*sin(uTime*.42-gp*2.1)+.30*sin(uTime*.97-gp*4.3+1.3))*uGust,y2=max(position.y,0.);y2*=y2;
 vec2 ds=wd*(gu*.0020+sin(uTime*1.1+gp*20.)*.0004)*y2+iBd*y2*.0046;float br=sin(uTime*1.7+w0.x*.30+w0.z*.27+gp*9.)*.17+sin(uTime*2.9+w0.y*.9+w0.x*.6)*.07,fl=sin(uTime*(6.5+uGust)+dot(w0,vec3(2.3,1.9,2.7)))*.045+sin(uTime*11.+dot(w0,vec3(4.1,3.3,3.9)))*.020;
 vec3 dw=vec3(ds.x,-dot(ds,ds)*.04,ds.y)+vec3(wd.x,.25,wd.y)*aW*br*(.5+gu)+vec3(fl,fl*.8,-fl)*aW*(1.+length(iBd)*2.5);
 transformed+=vec3(dot(dw,instanceMatrix[0].xyz),dot(dw,instanceMatrix[1].xyz),dot(dw,instanceMatrix[2].xyz))/dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz);
#else
 float g=sin(uTime*1.3+w0.x*.05+w0.z*.04)*.6+sin(uTime*3.1+w0.x*.23+w0.z*.31)*.3+sin(uTime*7.+w0.x*1.7+w0.y*1.3)*.10;transformed+=vec3(.42,-.08,.22)*g*aW*uGust;
#endif
#if defined(USE_INSTANCING)&&defined(GRASS)
vec2 pu=w0.xz-uTg.xz;float pl=length(pu),pk=1.-smoothstep(uTg.w*.10,uTg.w*.34,pl);pk*=step(w0.y,uTg.y+uTg.w*.1)*step(.05,uTg.w);if(pk>0.){vec3 pp=vec3(pu.x,0.,pu.y)/max(pl,.05)*pk*.7;transformed+=vec3(dot(pp,instanceMatrix[0].xyz),0.,dot(pp,instanceMatrix[2].xyz))/dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz)*aW;transformed.y*=1.-pk*.55*min(aW*2.,1.);}
transformed*=1.-smoothstep(uGR*.70,uGR,length(w0.xz-uCam.xz));
#endif
}`;
const folMk=gr=>{const u={uNight:U.uNight,uTime:U.uTime,uSun:U.uSun,uSunCol:U.uSunCol,uFire:U.uFire,uFC:U.uFC,uDay:U.uDay,uSnow:U.uSnow,nT:U.nT,bkT:{value:barkT},uFd:U.uFd,uTg:U.uTg},m=new THREE.MeshStandardMaterial({map:folT,vertexColors:true,roughness:.70,side:THREE.DoubleSide,alphaTest:.42,envMapIntensity:.9}),d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide,map:folT,alphaTest:.35});m.alphaToCoverage=true;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.uniforms.uGust=U.uGust;s.uniforms.uGR=U.uGR;s.uniforms.uCam=U.uCam;s.vertexShader=IWD+'attribute float aW,iCh;attribute vec2 iBd;varying float vHs;uniform float uTime,uGust,uGR;uniform vec4 uTg;uniform vec3 uCam;varying vec3 vWp;varying float vCh;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+SWAY+'vWp=IW(transformed);vCh=iCh;\n#ifdef USE_INSTANCING\nvHs=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453);\n#else\nvHs=.5;\n#endif\n');
   s.fragmentShader='uniform vec3 uSun,uSunCol;uniform vec4 uFire;uniform vec3 uFC;uniform float uNight,uTime,uSnow,uDay,uFd;uniform vec4 uTg;uniform sampler2D nT,bkT;varying vec3 vWp;varying float vCh,vHs;float bkL;vec4 bkS;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    {vec2 dt=fwidth(vMapUv)*float(${1024*AK});bkL=0.;bkS=vec4(.5);if(vMapUv.x>1.5){bkS=texture2D(bkT,vMapUv);bkL=.05+bkS.r;diffuseColor=vec4(mix(vec3(.052,.038,.028),mix(vec3(.150,.112,.082),vec3(.255,.205,.160),bkS.g),smoothstep(.16,.82,bkS.r)),1.);}else if(vMapUv.x<-.5)diffuseColor=vec4(1.);diffuseColor.a*=1.+max(0.,log2(max(dt.x,dt.y)))*.17;float cd=length(vWp-cameraPosition);diffuseColor.a*=smoothstep(uFd*.35,uFd,cd+(texture2D(nT,vWp.xz*.33+vWp.y*.29).a-.5)*uFd*.7);{vec3 ax=uTg.xyz-cameraPosition,rl=vWp-cameraPosition;float L=length(ax),t=dot(rl,ax)/L,ra=length(rl-ax*t/L),RR=uTg.w*(.30+.70*clamp(t/L,0.,1.));float k=step(0.,t)*(1.-smoothstep(L*.86,L*.98,t))*(1.-smoothstep(RR*.45,RR,ra));float hn=texture2D(nT,vWp.xz*.33+vWp.y*.29).a;diffuseColor.a*=1.-smoothstep(hn-.10,hn+.10,k*1.25-.08);}}`).replace('#include <color_fragment>',`#include <color_fragment>
    if(bkL<=0.)diffuseColor.rgb*=mix(vec3(.80,.88,.78),vec3(1.16,1.06,1.10),vHs)*(.84+.32*texture2D(nT,vWp.xz*.045+vWp.y*.03).r);else{float ms=smoothstep(.52,.70,texture2D(nT,vWp.xz*.22+vWp.y*.17).a);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.050,.066,.022),ms*.55);}float cn=texture2D(nT,vWp.xz*.05+vWp.y*.06).r,ch=smoothstep(cn-.2,cn+.2,vCh*1.15);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.014,.012),ch);diffuseColor.a*=1.-ch*.38*step(.02,vCh);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.58,.64,.74),max(uSnow,smoothstep(900.,990.,vWp.y))*(1.-ch)*smoothstep(.45,.85,dot(normalize(vNormal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz))*smoothstep(.30,.55,cn+.12));`)
    .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
    .replace('#include <normal_fragment_maps>','{vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vMapUv),s1=dFdy(vMapUv);if(bkL>0.){vec3 a=cross(q1,normal),b=cross(normal,q0),Tn=a*s0.x+b*s1.x,Bn=a*s0.y+b*s1.y;float dm=max(dot(Tn,Tn),dot(Bn,Bn)),k=dm>0.?inversesqrt(dm):0.;vec2 g=(bkS.ba-.5)*mix(1.,.35,smoothstep(20.,70.,vViewPosition.z));normal=normalize(normal-(Tn*g.x+Bn*g.y)*k*2.6);}}')
    .replace('#include <emissivemap_fragment>',`{vec3 vd=normalize(vWp-cameraPosition);float tr=pow(max(dot(vd,uSun),0.),4.);totalEmissiveRadiance+=diffuseColor.rgb*mix(vec3(1.25,1.15,.5),vec3(1.0,1.05,.42)*.8,uDay)*uSunCol*(tr*.85+.05+uDay*.07)*(1.-ch);if(bkL<=0.)totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.20,.21,.27)+uSunCol*.035)*(1.-uNight*.75)*(1.-ch);vec3 L=uFire.xyz-vWp;totalEmissiveRadiance+=diffuseColor.rgb*uFC*3.2*uFire.w/(1.+dot(L,L)*.01);
    totalEmissiveRadiance+=vec3(4.,.75,.07)*smoothstep(.09,0.,abs(cn-vCh*1.05))*step(.03,vCh)*(.6+.4*sin(uTime*6.+cn*50.))*(1.-smoothstep(.9,1.,vCh)*.8);}`)};
  d.onBeforeCompile=s=>{s.uniforms.uTime=U.uTime;s.uniforms.uGust=U.uGust;s.uniforms.uTg=U.uTg;s.uniforms.uGR=U.uGR;s.uniforms.uCam=U.uCam;s.vertexShader=IWD+'attribute float aW;attribute vec2 iBd;uniform float uTime,uGust,uGR;uniform vec4 uTg;uniform vec3 uCam;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+SWAY)};if(gr)m.defines={...m.defines,GRASS:1};m.customProgramCacheKey=()=>'fol'+(gr?1:0);d.customProgramCacheKey=()=>'fold';return[m,d]};
/* ───────── дракон: одна сетка в позе покоя, шейдер гнёт её по позвоночнику ───────── */
await tick(LL('Надеваю чешую…','Putting on scales…'));
const NB=32,Z0=9.9,SP=.9,CH=11,DS=.72; // костей, нос, шаг, грудь, масштаб
class Build{constructor(){this.p=[];this.n=[];this.c=[];this.j=[];this.s=[];this.jaw=0}
  tri(a,b,c,na,nb,nc,col,su){let sa,sb,sc;if(su)[sa,sb,sc]=su;else sa=sb=sc=[0,0,-1];const e=V().subVectors(b,a).cross(V().subVectors(c,a));if(e.dot(V().addVectors(na,nb).add(nc))<0){[b,c]=[c,b];[nb,nc]=[nc,nb];[sb,sc]=[sc,sb];if(Array.isArray(col))col=[col[0],col[2],col[1]]}this.s.push(...sa,...sb,...sc);let ci=0;for(const[v,n]of[[a,na],[b,nb],[c,nc]]){const co=Array.isArray(col)?col[ci++]:col;this.p.push(v.x,v.y,v.z);this.n.push(n.x,n.y,n.z);this.c.push(co.r,co.g,co.b);this.j.push(this.jaw)}}
  loft(rs,col){const K=rs.length,M=rs[0].length,cen=rs.map(r=>r.reduce((s,v)=>s.add(v),V()).multiplyScalar(1/M)),N=rs.map((r,k)=>r.map((v,m)=>{const a=V().subVectors(r[(m+1)%M],r[(m+M-1)%M]),b=V().subVectors(rs[Math.min(K-1,k+1)][m],rs[Math.max(0,k-1)][m]),n=a.cross(b);if(n.lengthSq()<1e-12)n.subVectors(v,cen[k]);if(n.lengthSq()<1e-12)n.set(0,1,0);n.normalize();if(n.dot(V().subVectors(v,cen[k]))<0)n.negate();return n}));
    if(this.sm&&typeof col==='function'){const Q=rs.map((r,k)=>r.map((v,m)=>col(v,N[k][m])));for(let k=0;k<K-1;k++)for(let m=0;m<M;m++){const o=(m+1)%M;this.tri(rs[k][m],rs[k][o],rs[k+1][m],N[k][m],N[k][o],N[k+1][m],[Q[k][m],Q[k][o],Q[k+1][m]]);this.tri(rs[k][o],rs[k+1][o],rs[k+1][m],N[k][o],N[k+1][o],N[k+1][m],[Q[k][o],Q[k+1][o],Q[k+1][m]])}return}for(let k=0;k<K-1;k++)for(let m=0;m<M;m++){const o=(m+1)%M,c=typeof col==='function'?col(rs[k][m],N[k][m]):col;this.tri(rs[k][m],rs[k][o],rs[k+1][m],N[k][m],N[k][o],N[k+1][m],c);this.tri(rs[k][o],rs[k+1][o],rs[k+1][m],N[k][o],N[k+1][o],N[k+1][m],c)}}
  tube(pts,rad,col,M=8){const rs=pts.map((p,i)=>{const t=V().subVectors(pts[Math.min(pts.length-1,i+1)],pts[Math.max(0,i-1)]).normalize(),a=V().crossVectors(t,Math.abs(t.y)<.9?V(0,1,0):V(1,0,0)).normalize(),b=V().crossVectors(t,a);return[...Array(M)].map((_,m)=>{const g=m/M*6.283;return p.clone().addScaledVector(a,Math.cos(g)*rad[i]).addScaledVector(b,Math.sin(g)*rad[i])})});this.loft(rs,col)}
  geo(){const g=new THREE.BufferGeometry();for(const[k,a,n]of[['position',this.p,3],['normal',this.n,3],['color',this.c,3],['aJaw',this.j,1],['aS',this.s,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));return g}}
const tab=(T,x)=>{for(let i=0;i<T.length-1;i++)if(x<=T[i][0]&&x>=T[i+1][0]){const k=sm((T[i][0]-x)/(T[i][0]-T[i+1][0]));return T[i].slice(1).map((v,j)=>mix(v,T[i+1][j+1],k))}return x>T[0][0]?T[0].slice(1):T[T.length-1].slice(1)};
/* ───────── тело дракона ───────── */
const gs=(x,s)=>Math.exp(-x*x/(2*s*s));
const BR=[[6.6,.60],[5,.62],[3.3,.80],[1.7,1.22],[0,1.55],[-2,1.45],[-4,1.12],[-5.6,.98],[-7.2,.70],[-10,.44],[-14,.22],[-17.6,.05]],bodyR=z=>tab(BR,z)[0],bodyT=bodyR,bodyB=bodyR;
const RGB=(...a)=>new THREE.Color(...a);
function body(dn,Cb,Cs,Cg,Cd,Ch,Cbone){
const skin=(y,h=0)=>{const c=Cb.clone().lerp(Cs,ss(.95,.1,y));c.lerp(Cg,ss(-.25,-.62,y));c.multiplyScalar(.75+h*.6);return c};
const S1=new Build(),S2=new Build();
{const rs=[];for(let k=0;k<=110;k++){const z=6.7-k*.2209,r=bodyR(z);rs.push([...Array(22)].map((_,m)=>{const a=m/22*6.283;return V(Math.cos(a)*r*.96,Math.sin(a)*r*1.06,z)}))}S1.loft(rs,(v,n)=>Cd.clone().lerp(Cg,ss(-.2,-.6,n.y)*.62));
 // чешуйки: настоящая геометрия, внахлёст
 const scale=(z,a,W,L,lift,col)=>{const r=bodyR(z),n=V(Math.cos(a),Math.sin(a)*1.06,0).normalize(),t=V(-Math.sin(a),Math.cos(a),0),r2=bodyR(z-L*.5),r3=bodyR(z-L),at=(rr,x,zz,o)=>V(Math.cos(a)*rr*.97,Math.sin(a)*rr*1.06*.99,zz).addScaledVector(t,x).addScaledVector(n,o);
   const A=at(r,0,z,.0),B=at(r2,-W,z-L*.42,.012),C=at(r2,W,z-L*.42,.012),D=at(r3,0,z-L,lift),E=at(r2,0,z-L*.45,lift*1.15+.02);
   const id=rnd(),ua=[0,0,id],ub=[-1,.42,id],uc=[1,.42,id],ud=[0,1,id],ue=[0,.45,id];for(const[i,j,ui,uj]of[[A,B,ua,ub],[B,D,ub,ud],[D,C,ud,uc],[C,A,uc,ua]]){const f=V().subVectors(j,i).cross(V().subVectors(E,i)).normalize();if(f.dot(n)<0)f.negate();f.lerp(n,.35).normalize();S1.tri(i,j,E,f,f,f,col,[ui,uj,ue])}};
 let z=6.55,row=0;while(z>-17){const r=bodyR(z),w=(.10+.13*r)*dn*(LITE?1.45:1),L=w*3.1,n=Math.max(6,Math.round(6.283*r/(w*1.75)));for(let i=0;i<n;i++){const a=(i+(row%2)*.5)/n*6.283,y=Math.sin(a);if(y<-.62)continue;scale(z,a,w*1.08,L,.05+.05*r,skin(y,rnd()))}
   if(row%2===0)scale(z,-Math.PI/2,r*.72,L*1.5,.06,Cg.clone().multiplyScalar(.7+rnd()*.35));z-=L*.36;row++}
 // гребень
 for(let k=0;k<44;k++){const z=6.3-k*.52,r=bodyR(z),h=(.28+.75*Math.pow(Math.sin(cl((6.8-z)/24)*3.0),.7))*(k%2?.72:1),L=.6;const a=V(0,r*1.02,z+L*.4),b=V(0,r*1.02,z-L*.5),c=V(0,r+h,z-L*1.2),q=V(.09,r+h*.25,z-.1),q2=V(-.09,r+h*.25,z-.1);for(const e of[q,q2]){const n=V(Math.sign(e.x),.2,0).normalize();S2.tri(a,c,e,n,n,n,Ch);S2.tri(c,b,e,n,n,n,Ch)}}
 // хвостовое лезвие
 for(const e of[-1,1]){const a=V(0,0,-16.4),b=V(e*.5,.05,-17.3),c=V(0,0,-18.9),m=V(0,.13,-17.4),m2=V(0,-.13,-17.4),u=V(e*.2,1,0).normalize(),d=V(e*.2,-1,0).normalize();S2.tri(a,b,m,u,u,u,Ch);S2.tri(b,c,m,u,u,u,Ch);S2.tri(a,b,m2,d,d,d,Ch);S2.tri(b,c,m2,d,d,d,Ch)}
 // голова
 const HU=[[6.3,.62,.62,.60],[7.0,.86,.80,.50],[7.7,1.0,.98,.30],[8.15,.92,.86,.24],[8.9,.62,.52,.22],[9.8,.50,.44,.22],[10.35,.47,.47,.2],[10.7,.34,.36,.18],[10.95,.08,.1,.06]],HJ=[[7.2,.72,-.18,.78],[8.2,.62,-.22,.70],[9.2,.46,-.24,.55],[10.1,.36,-.24,.46],[10.5,.24,-.24,.42],[10.65,.05,-.26,.32]];
 const up=[],lo=[];for(let k=0;k<=30;k++){const z=6.3+k/30*4.65,T=[...HU].reverse(),[w,t,b]=tab(T,z);up.push([...Array(20)].map((_,m)=>{const a=m/20*6.283,c=Math.cos(a),s=Math.sin(a);return V(Math.sign(c)*Math.pow(Math.abs(c),.75)*w,s>0?Math.pow(s,.85)*t:s*b,z)}))}
 S1.loft(up,(v,n)=>skin(n.y*.9+.1,n3(v.x*6,v.y*6,v.z*6)));
 S1.jaw=S2.jaw=1;for(let k=0;k<=20;k++){const z=7.2+k/20*3.45,[w,t,b]=tab([...HJ].reverse(),z);lo.push([...Array(16)].map((_,m)=>{const a=m/16*6.283,c=Math.cos(a),s=Math.sin(a);return V(c*w,s>0?t+s*.05:t+s*(b+t),z)}))}S1.loft(lo,(v,n)=>skin(n.y<-.3?-.7:.2,n3(v.x*6,v.y*6,v.z*6)));
 for(let i=0;i<9;i++)for(const e of[-1,1]){const z=8.5+i*.22,w=tab([...HJ].reverse(),z)[0]*.9;S2.tube([V(e*w,-.22,z),V(e*w*.96,-.22+.2+(i%3===2?.14:0),z-.04)],[.055,.004],Cbone,5)}
 S1.jaw=S2.jaw=0;for(let i=0;i<10;i++)for(const e of[-1,1]){const z=8.5+i*.22,[w,,b]=tab([...HU].reverse(),z);S2.tube([V(e*w*.86,-b*.6,z),V(e*w*.86,-b-.18-(i%4===3?.16:0),z-.05)],[.06,.004],Cbone,5)}
 for(const e of[-1,1]){ // рога, шипы, надбровья, глаза
  S2.tube([V(e*.55,.75,7.3),V(e*.85,1.25,6.7),V(e*1.1,1.6,5.8),V(e*1.15,1.75,4.8),V(e*1.0,2.05,3.9)],[.26,.23,.17,.10,.01],Ch,9);
  S2.tube([V(e*.9,.35,7.1),V(e*1.35,.5,6.5),V(e*1.6,.65,5.7)],[.15,.10,.008],Ch,7);S2.tube([V(e*.85,-.1,7.0),V(e*1.25,-.15,6.5),V(e*1.45,-.1,5.9)],[.12,.08,.008],Ch,7);
  S1.tube([V(e*.95,.42,7.5),V(e*.95,.66,7.95),V(e*.78,.66,8.5),V(e*.5,.5,9.0)],[.05,.17,.13,.03],Cs,8);S1.tube([V(e*.2,.38,10.1),V(e*.27,.5,10.42),V(e*.25,.4,10.7)],[.05,.13,.04],Cs,7);
  if(0){
  S1.tube([V(e*1.1,-.5,.6),V(e*1.6,-1.15,.1),V(e*1.45,-1.75,-1.1)],[.55,.42,.24],Cs,10);S1.tube([V(e*1.45,-1.7,-1.0),V(e*1.35,-1.6,-1.9),V(e*1.3,-1.5,-2.5)],[.25,.22,.2],Cs,8);
  S1.tube([V(e*.75,-.2,-4.6),V(e*1.35,-.65,-4.6),V(e*1.35,-1.1,-6)],[.7,.6,.3],Cs,10);S1.tube([V(e*1.35,-1.05,-5.9),V(e*1.2,-.95,-7.2),V(e*1.1,-1.05,-7.9)],[.3,.21,.2],Cs,8);
  }if(0)for(const[x,y,z]of[[1.3,-1.5,-2.5],[1.1,-1.05,-7.9]])for(let k=-1;k<2;k++)S2.tube([V(e*x+k*.15,y,z),V(e*x+k*.26,y-.1,z-.5),V(e*x+k*.3,y-.32,z-.85)],[.1,.08,.005],Ch,5)}}
 S1.leg=[Cs.clone().lerp(Cb,.35),Ch.clone(),Cg.clone()];return[S1,S2]}
const BEND=`uniform vec3 uBP[${NB}],uBX[${NB}],uBY[${NB}];uniform float uJaw,uDS,uHS;attribute float aJaw;
void bend(inout vec3 p,inout vec3 n){float a=uJaw*aJaw,c=cos(a),s=sin(a);vec3 q=p-vec3(0.,-.2,7.4);p=vec3(q.x,q.y*c-q.z*s,q.y*s+q.z*c)+vec3(0.,-.2,7.4);n=vec3(n.x,n.y*c-n.z*s,n.y*s+n.z*c);
 p.xy*=mix(1.,uHS,smoothstep(4.6,7.,p.z));if(p.z>6.4)p.z=6.4+(p.z-6.4)*uHS;
 float f=(${Z0}-p.z)/${SP},g=clamp(f,0.,${NB-1}.-.001);int i=int(g);float k=g-float(i);vec3 X=normalize(mix(uBX[i],uBX[i+1],k)),Y=normalize(mix(uBY[i],uBY[i+1],k)),Z=cross(X,Y),o=mix(uBP[i],uBP[i+1],k);
 p=o+(X*p.x+Y*p.y-Z*(f-g)*${SP})*uDS;n=X*n.x+Y*n.y+Z*n.z;}
`;
const bendy=(m,bone,extra)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,bone,U);s.vertexShader=BEND+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 bp=position,objectNormal=normal;bend(bp,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=bp;');extra?.(s)};m.customProgramCacheKey=()=>(extra?'scale':'bend')+(m.iridescence||0);return m};
const flat=(m,bone)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,bone);s.vertexShader=BEND+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position,bn=vec3(0.,1.,0.);bend(transformed,bn);')};return m};
const FXG=`uniform float uFx;uniform vec3 uFA,uFB;
float fh(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.5);return fract(p.x*p.y);}
vec3 fxE(vec2 q,float cr,inout vec3 col){float t=uTime;
 if(uFx<.5)return vec3(0.);
 if(uFx<1.5){float n=texture2D(nT,q*.045).r,s=sin(q.x*3.3+(n-.5)*9.+abs(q.y)*.9),w=smoothstep(.25,.55,s)*smoothstep(-1.7,-.6,q.y);col=mix(col,uFB,w*.95);return vec3(0.);}
 if(uFx<2.5){float n=texture2D(nT,q*.055).r,m=texture2D(nT,q*.13+3.1).r,l=smoothstep(.045,.0,abs(n-.5))+smoothstep(.03,0.,abs(m-.5))*.55,p=.55+.45*sin(q.x*.9+t*2.2+n*9.);col*=.8;return mix(uFA,uFB,clamp(l*p,0.,1.))*l*(.5+1.1*p);}
 if(uFx<3.5){float n=texture2D(nT,q*.03+vec2(t*.012,0.)).r,a=pow(.5+.5*sin(q.x*.75+t*1.1+n*11.),3.),b=pow(.5+.5*sin(q.x*.5-t*.8+q.y*.6+n*8.),4.);return (uFA*a+uFB*b)*(.24+.8*cr);}
 if(uFx<4.5){float n=texture2D(nT,q*.028+vec2(t*.006,.3)).r,m=texture2D(nT,q*.06+vec2(.4,t*.008)).r;vec3 e=uFA*.5*pow(smoothstep(.50,.86,n),2.)+uFB*.42*pow(smoothstep(.50,.80,m),1.8);
  for(int i=0;i<2;i++){vec2 g=q*(i==0?2.1:4.3)+float(i)*7.3,c=floor(g);float h=fh(c),d=length(fract(g)-.5-.3*(vec2(fh(c+3.),fh(c+9.))-.5));e+=mix(vec3(1.,.8,.65),vec3(.6,.8,1.),fh(c+5.))*smoothstep(i==0?.17:.2,0.,d)*step(.66,h)*(.35+.65*pow(.5+.5*sin(t*(1.+h*3.)+h*60.),2.))*(i==0?5.:2.6);}return e;}
 float n=texture2D(nT,vec2(q.x*.05+t*.16,q.y*.07)).r,m=texture2D(nT,vec2(q.x*.11+t*.33,q.y*.16+.4)).r,f=smoothstep(.38,.78,n*.6+m*.5);return mix(uFA,uFB,f*f)*f*f*(.34+.7*cr);}
`;
// рисунок каждой чешуйки: кольца роста, киль, истёртый край; горло светится перед выдохом
// черепица чешуи: каждая лежит поверх следующей, с килем и тёмной щелью под краем
const SCL=`const float SN=34.;vec4 scl(vec2 q){for(int i=0;i<3;i++){float r=floor(q.y)-2.+float(i),o=.5*mod(r,2.),cx=floor(q.x-o)+.5+o;vec2 d=q-vec2(cx,r);float f=d.y/2.15;if(f>1.)continue;float w=.56*sqrt(max(0.,1.-f*f*f))+.001,a=abs(d.x)/w;if(a>1.)continue;float e=1.-max(a,f),id=fract(sin(dot(vec2(cx,r),vec2(12.9898,78.233)))*43758.5453),h=.35+.75*f-pow(a,3.)*.35+smoothstep(.16,0.,abs(d.x))*.22;float cv=(1.-smoothstep(.30,.62,f))*.75+smoothstep(.13,0.,e)*.55;return vec4(h,clamp(cv,0.,1.),smoothstep(.22,.07,e)*smoothstep(.0,.05,e)*smoothstep(.5,.9,f),id);}return vec4(0.,1.,0.,.5);}
`;
const scaleFx=s=>{s.vertexShader='attribute vec3 aS;varying vec3 vS,vR;\n'+s.vertexShader.replace('vec3 transformed=bp;','vec3 transformed=bp;vS=aS;vR=position;');
 s.fragmentShader='varying vec3 vS,vR;uniform vec3 uRim,uGlowC;uniform float uGlow,uAll,uFe,uTime,uDS;uniform sampler2D nT;float hS,rim,crev;vec3 fxO;\n'+FXG+s.fragmentShader
 .replace('#include <color_fragment>',`#include <color_fragment>
  {float n=texture2D(nT,vR.zx*.31+vR.y*.13).a;if(vS.z>=0.){float v=vS.y,u=abs(vS.x),e=(v<.42?v/.42:(1.-v)/.58)-u;rim=smoothstep(.30,.02,e)*smoothstep(.30,.62,v);crev=smoothstep(.45,.05,v);
   hS=smoothstep(0.,.3,e)*.5+sin(e*24.+n*5.)*.10+sin(vS.x*17.)*.07*v+smoothstep(.22,0.,u)*.35;
   diffuseColor.rgb*=mix(1.15,.28,crev)*(.72+.5*vS.z)*(.75+.5*n);diffuseColor.rgb=mix(diffuseColor.rgb,uRim,rim*(.16+.26*n));}
  else if(uFe>.5&&uFe<1.5){diffuseColor.rgb*=.75+.5*n;hS=n*.3;}else{float bs=step(1.5,uFe);vec2 q=vec2(vR.z*5.2,atan(vR.y,abs(vR.x))*4.6)*(1.+bs*1.9);q.y+=.5*mod(floor(q.x),2.);vec2 f=fract(q)-.5;float d=length(f*vec2(1.,.95)+vec2(.12,0.));hS=smoothstep(.62,.16,d);rim=smoothstep(.34,.5,d)*.35;crev=1.-hS;diffuseColor.rgb*=mix(.42+.85*hS,(.66+.42*hS)*(.75+.5*n),bs);diffuseColor.rgb=mix(diffuseColor.rgb,uRim,smoothstep(.2,.42,f.x)*hS*mix(.16,.05,bs));rim*=1.-bs*.7;hS*=1.-bs*.68;}fxO=fxE(vec2(vR.z,atan(vR.y,abs(vR.x))*1.6),crev,diffuseColor.rgb);}`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness+(.5-max(vS.z,0.))*.22+crev*.3-rim*.10,.12,.95);')
 .replace('#include <normal_fragment_maps>',`{float fd=smoothstep(75.*uDS,16.*uDS,vViewPosition.z),h=hS*.036*uDS*fd;vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);normal=normalize(abs(det)*normal-g);}`)
 .replace('#include <emissivemap_fragment>',`{float z=vR.z,k=smoothstep(-3.,2.5,z)*smoothstep(9.6,6.8,z)*smoothstep(1.1,-.5,vR.y);k=mix(k,smoothstep(.56,.74,texture2D(nT,vR.zx*.09+vR.y*.07).r),uAll);totalEmissiveRadiance+=uGlowC*uGlow*k*(.12+1.5*crev)*(.65+.35*sin(z*2.2-uTime*13.));totalEmissiveRadiance+=fxO;}`)};
const idx=[];for(let w=0,i=0;w<2;w++)for(let p=0;p<6;p++)for(let v=0;v<9;v++)for(let u=0;u<9;u++,i++)if(u<8&&v<8){const q=[i,i+9,i+1,i+1,i+9,i+10];idx.push(...(w?q:q.reverse()))}
/* крылья: каркас и перепонка считаются каждый кадр */
const PN=6,GU=9,GV=9,VC=PN*GU*GV*2,TB=7,TR=LITE?8:11,TS=LITE?6:9,BC=TB*TR*(TS+1)*2,TRV=[...Array(TR)].map((_,r)=>r===0?0:r===TR-1?1:mix(.025,.975,(r-1)/(TR-3))),buv=new Float32Array(BC*2),bi=[],mu=new Float32Array(VC*2);
for(let i=0;i<VC;i++){const a=i%(PN*81);mu[i*2]=(a/81|0)+(a%9)/8;mu[i*2+1]=((a%81)/9|0)/8}
for(let t=0;t<TB*2;t++)for(let r=0;r<TR-1;r++)for(let s=0;s<TS;s++){const b=t*TR*(TS+1),a=b+r*(TS+1)+s,c=a+1,d=a+TS+1;bi.push(a,d,c,c,d,d+1)}
for(let t=0,i=0;t<TB*2;t++)for(let r=0;r<TR;r++)for(let s=0;s<=TS;s++,i++){const q=t%TB,w=q<2?1:.5;buv[i*2]=s/TS*w;buv[i*2+1]=q===6?-1:TRV[r]*(q<2?13:22)}
const memMk=(col,uMem,fe,fx)=>{const m=new THREE.MeshPhysicalMaterial({color:col,roughness:.46,metalness:.05,side:THREE.DoubleSide,sheen:.6,sheenColor:uMem.clone().lerp(RGB(1,1,1),.25),sheenRoughness:.4});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{uMem:{value:uMem},uFx:{value:fx?fx[0]:0},uFA:{value:fx?fx[1]:uMem},uFB:{value:fx?fx[2]:uMem}});s.vertexShader='varying vec2 vMu;varying vec3 vMw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMu=uv;vMw=position;');
 s.fragmentShader='varying vec2 vMu;varying vec3 vMw;uniform sampler2D nT;uniform vec3 uSun,uSunCol,uCam,uMem;uniform vec4 uFire;uniform vec3 uFC;uniform float uTime;float vein;vec3 fxO;\n'+FXG+s.fragmentShader.replace('#include <map_fragment>',`float pu=fract(vMu.x*.9999),n1=texture2D(nT,vMu*vec2(.35,.22)).r,n4=texture2D(nT,vMu*vec2(1.1,.7)).a;
  vein=smoothstep(.055,.0,abs(fract(pu*3.+(n1-.5)*1.4+vMu.y*.5)-.5)*(.4+vMu.y))*.8+smoothstep(.05,0.,abs(n1-.5+(n4-.5)*.25))*.7;float edge=smoothstep(.12,0.,min(pu,1.-pu))+smoothstep(.93,1.,vMu.y)*.7;
  diffuseColor.rgb*=mix(.7,1.35,n1)*(1.-.5*clamp(vein+edge*.5,0.,1.))*(.8+.4*n4);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.18,smoothstep(.35,0.,vMu.y)*.75);${fe?`{float k=pu*5.,ft=abs(fract(k)-.5)*2.,rw=fract(vMu.y*3.2+floor(k)*.13);if(vMu.y>.78+.22*sqrt(max(0.,1.-ft*ft)))discard;vein=0.;diffuseColor.rgb=mix(vec3(.50,.40,.27),vec3(.14,.085,.045),smoothstep(.45,1.,vMu.y))*(.55+.6*smoothstep(1.,.55,ft))*(.65+.5*smoothstep(0.,.25,rw))*(.8+.4*n4);}`  :''}fxO=fxE(vec2(-vMu.y*7.,vMu.x*1.5+.2),clamp(vein,0.,1.)*.5,diffuseColor.rgb)*smoothstep(.02,.3,vMu.y);`)
 .replace('#include <emissivemap_fragment>',`{totalEmissiveRadiance+=fxO;vec3 wn=normalize(cross(dFdx(vMw),dFdy(vMw)));vec3 vd=normalize(vMw-uCam);if(dot(wn,vd)>0.)wn=-wn;float th=mix(1.,.3,clamp(vein,0.,1.))*mix(.35,1.,smoothstep(.1,.7,vMu.y))*(.75+.5*n4);
  float tr=max(dot(-wn,uSun),0.)*.7+pow(max(dot(vd,uSun),0.),6.)*.6;totalEmissiveRadiance+=dot(uSunCol,vec3(.45,.35,.2))*uMem*tr*th*1.05*smoothstep(-.03,.05,uSun.y);
  vec3 L=uFire.xyz-vMw;totalEmissiveRadiance+=uMem*uFire.w*th*.5/(1.+dot(L,L)*.03);}`)};m.customProgramCacheKey=()=>'mem'+(fe?1:0);return m};
const eyeMk=(col,bone,slit)=>{const mx=Math.max(col.r,col.g,col.b,.001),m=bendy(new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.16,metalness:0,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.2}),bone,s=>{s.uniforms.uEy={value:col.clone().multiplyScalar(1/mx)};s.uniforms.uEp={value:Math.min(1,mx*.12)};s.vertexShader='attribute vec3 aS;varying vec3 vS;\n'+s.vertexShader.replace('vec3 transformed=bp;','vec3 transformed=bp;vS=aS;');
 s.fragmentShader='varying vec3 vS;uniform vec3 uEy;uniform float uEp,uNight,uTime;uniform sampler2D nT;vec3 eI;\n'+s.fragmentShader.replace('#include <color_fragment>',`{vec2 q=vS.xy;float d=length(q),an=atan(q.y,q.x),f=texture2D(nT,vec2(an*.9,d*.22)).r*.6+texture2D(nT,vec2(an*2.6,d*.1+.3)).a*.5,ir=step(0.,vS.z)*smoothstep(.80,.74,d);vec3 c=mix(uEy*vec3(1.15,.95,.8),uEy*vec3(.75,.38,.20),smoothstep(.15,.75,d))*(.35+f*1.1);c*=smoothstep(.80,.62,d)*.85+.15;float pu=${slit?'smoothstep(1.0,.82,abs(q.x)*6.4*(1.+q.y*q.y*1.6)+abs(q.y)*1.05)':'smoothstep(.40,.34,d)'};eI=c*ir*(1.-pu);diffuseColor.rgb=mix(vec3(.05,.03,.02),c*(1.-pu*.97),ir);}`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=eI*uEp*(.55+2.2*uNight);')});m.customProgramCacheKey=()=>'eye'+(slit?1:0);return m};
class Wyrm{constructor(o){this.o=o;Object.assign(this,{p:V(),yaw:0,pitch:0,roll:0,sp:30,F:V(0,0,1),X:V(1,0,0),Y:V(0,1,0),ph:0,flap:1,fold:0,ly:0,lp:0,jaw:0,glow:0,mouth:V(),mdir:V(0,0,1),up:[...Array(NB)].map(()=>V(0,1,0)),vel:V(),init:false,fv:0,turn:0,HS:1},o);
  const bone=this.bone={uBP:{value:[...Array(NB)].map(()=>V())},uBX:{value:[...Array(NB)].map(()=>V(1,0,0))},uBY:{value:[...Array(NB)].map(()=>V(0,1,0))},uJaw:{value:0},uDS:{value:this.DS},uHS:{value:this.HS},uGlow:{value:0},uGlowC:{value:o.glowC},uRim:{value:o.rim},uAll:{value:o.stone||o.crack?1:0},uFe:{value:o.fe?1:0},uFx:{value:o.fx?o.fx[0]:0},uFA:{value:o.fx?o.fx[1]:o.glowC},uFB:{value:o.fx?o.fx[2]:o.glowC}};
  const dm=flat(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide}),bone);this.ms=[];
  const add=(g,m,d)=>{const x=new THREE.Mesh(g,m);x.frustumCulled=false;x.castShadow=x.receiveShadow=true;if(d)x.customDepthMaterial=dm;scene.add(x);this.ms.push(x);return x};
  add(o.geo[0],bendy(o.fe?new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.72,sheen:.5,envMapIntensity:1}):o.stone?new THREE.MeshPhysicalMaterial({vertexColors:true,metalness:.05,roughness:.86,envMapIntensity:1.15}):new THREE.MeshPhysicalMaterial({vertexColors:true,metalness:.42,roughness:.38,iridescence:.30,iridescenceIOR:1.7,iridescenceThicknessRange:[180,420],clearcoat:.3,clearcoatRoughness:.3,envMapIntensity:.95}),bone,scaleFx),1);
  add(o.geo[1],bendy(new THREE.MeshStandardMaterial({vertexColors:true,roughness:o.fe?.30:.42,metalness:o.fe?.85:.1,side:THREE.DoubleSide,envMapIntensity:1.2}),bone),1);
  add(eyeG,flat(new THREE.MeshBasicMaterial({color:o.eye}),bone)).castShadow=false;
  this.mp=new Float32Array(VC*3);this.bp=new Float32Array(BC*3);this.bn=new Float32Array(BC*3);const mg=this.mg=new THREE.BufferGeometry(),bg=this.bg=new THREE.BufferGeometry(),dy=a=>new THREE.BufferAttribute(a,3).setUsage(THREE.DynamicDrawUsage);
  mg.setAttribute('position',dy(this.mp));mg.setAttribute('uv',new THREE.BufferAttribute(mu,2));mg.setIndex(idx);bg.setAttribute('position',dy(this.bp));bg.setAttribute('normal',dy(this.bn));bg.setAttribute('uv',new THREE.BufferAttribute(buv,2));{const C=new Float32Array(BC*3),L=o.geo.leg,c0=RGB(1,1,1).setHex(o.bone),c1=L?L[0].clone().lerp(c0,.45):c0,c2=L?L[1]:c0,q=TR*(TS+1);for(let i=0;i<BC;i++){const t=fl(i/q)%TB,v=TRV[fl((i%q)/(TS+1))],c=t===6?c2:c1,k=t<2?1:t<6?mix(.95,.45,v):1;C.set([c.r*k,c.g*k,c.b*k],i*3)}bg.setAttribute('color',new THREE.BufferAttribute(C,3))}bg.setIndex(bi);
  add(mg,memMk(o.mem,o.memC,o.fe,o.fx));add(bg,new THREE.MeshPhysicalMaterial({color:o.bone,metalness:.25,roughness:.5,iridescence:.2,iridescenceIOR:1.6}))}
 show(v){this.ms.forEach((m,i)=>m.visible=v&&!(this.nw&&i>2))}}
const eyeG=(()=>{const E=new Build();for(const e of[-1,1])E.tube([V(e*.80,.40,7.95),V(e*.88,.43,8.12),V(e*.80,.41,8.38),V(e*.7,.38,8.55)],[.02,.14,.12,.01],RGB(1,1,1),8);return E.geo()})();
const mkGeo=(...a)=>{const b=body(...a),g=b.map(x=>x.geo());g.leg=b[0].leg;return g};
const D=new Wyrm({DS:.80,geo:mkGeo(.95,RGB(.16,.05,.02),RGB(.62,.24,.09),RGB(.95,.58,.32),RGB(.05,.016,.008),RGB(.30,.18,.12),RGB(.8,.7,.6)),rim:RGB(1,.66,.40),glowC:RGB(5,1.1,.12),eye:RGB(8,4,.8),mem:0x7c3414,memC:RGB(1,.30,.08),bone:0x5a2610,hp:100,heat:1,yaw:.1});
const T1=V(),T2=V(),T3=V(),T4=V(),W0=V(0,1,0);
/* ───────── лапы: обратная кинематика, мышцы, когти; ступня стоит на земле и не скользит ───────── */
const LR=LITE?13:18,LS=LITE?9:14,TOE=4,TK=5,TM=LITE?5:7,LV_=(LR*(LS+1)+TOE*TK*(TM+1));
const legIx=n=>{const ix=[],q=(b,R_,M)=>{for(let r=0;r<R_-1;r++)for(let s=0;s<M;s++){const a=b+r*(M+1)+s,c=a+1,d=a+M+1;ix.push(a,c,d,c,d+1,d)}};for(let l=0;l<n;l++){const b=l*LV_;q(b,LR,LS);for(let k=0;k<TOE;k++)q(b+LR*(LS+1)+k*TK*(TM+1),TK,TM)}return ix};
function legMat(o){const be=!o||o===1,m=new THREE.MeshPhysicalMaterial(be?{vertexColors:true,roughness:.78,metalness:0,envMapIntensity:1}:o.stone?{vertexColors:true,metalness:.05,roughness:.86,envMapIntensity:1.15}:{vertexColors:true,metalness:.42,roughness:.40,iridescence:.30,iridescenceIOR:1.7,iridescenceThicknessRange:[180,420],clearcoat:.3,clearcoatRoughness:.3,envMapIntensity:.95});const uR={value:o&&o.rim?o.rim:RGB(.5,.45,.35)};m.onBeforeCompile=s=>{s.uniforms.uRim=uR;s.uniforms.nT=U.nT;const F=o&&o.fx;if(F)Object.assign(s.uniforms,{uTime:U.uTime,uFx:{value:F[0]},uFA:{value:F[1]},uFB:{value:F[2]}});s.vertexShader='varying vec2 vLu;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLu=uv;');s.fragmentShader='varying vec2 vLu;uniform vec3 uRim;uniform sampler2D nT;float lh,lc;\n'+(F?'uniform float uTime;vec3 fxL;\n'+FXG:'')+SCL+s.fragmentShader.replace('#include <emissivemap_fragment>',F?'totalEmissiveRadiance+=fxL;':'').replace('#include <color_fragment>',`#include <color_fragment>
 {vec4 k=vec4(.5,0.,0.,.5);float n=texture2D(nT,vLu*vec2(.7,.23)).a;if(vLu.y>=0.){vec2 q=vec2(vLu.x*${be?'20.':'16.'},vLu.y*${be?'2.6':'2.0'});vec2 w=fwidth(q);float aa=1.-smoothstep(.35,1.,max(w.x,w.y));k=scl(q);k=mix(vec4(.5,.35,0.,.5),k,aa);}lh=k.x*${be?'.55':'1.'}+(n-.5)*.3;lc=k.y*${be?'.6':'1.'};diffuseColor.rgb*=mix(1.12,.28,lc)*(.80+.42*k.w)*(.75+.5*n);diffuseColor.rgb=mix(diffuseColor.rgb,uRim,k.z*${be?'.05':'.18'});${o&&o.fx?'fxL=vLu.y<0.?vec3(0.):fxE(vec2(vLu.y*.62+3.,abs(vLu.x-.5)*7.-1.2),lc,diffuseColor.rgb);':''}}`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness+lc*.3-(vLu.y<0.?.25:0.),.1,1.);')
 .replace('#include <normal_fragment_maps>',`{float S=length(fwidth(vViewPosition))/max(length(fwidth(vLu)),1e-5)*.10,h=lh*S*.12;vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);normal=normalize(abs(det)*normal-g*smoothstep(60.,14.,vViewPosition.z/max(S*4.,.1)));}`)};m.customProgramCacheKey=()=>'leg'+(o&&o.fx?'F':'')+(be?1:0)+(m.iridescence||0);return m}
const L1=V(),L2=V(),L3=V(),L4=V(),L5=V(),L6=V(),LP=[...Array(6)].map(()=>V());
class Legs{ // sp: [{x,y,z,a,b,c,r:[бедро,колено,лодыжка,ступня],front,toe}]
 constructor(sp,cols,look){this.sp=sp;const n=sp.length,N=n*LV_;this.P=new Float32Array(N*3);this.N=new Float32Array(N*3);const C=new Float32Array(N*3),UV=new Float32Array(N*2);let i=0;const[c0,c1,c2,c3]=cols,cd=c3||c0.clone().multiplyScalar(.45);
  for(const l of sp){let len=0;for(let r=0;r<LR;r++){const k=r/(LR-1);len+=(l.a+l.b+l.c)*1.25/(LR-1)/mix(l.r[0],l.r[2],Math.min(1,k*1.3));for(let s=0;s<=LS;s++,i++){const a=s/LS*6.283,c=c0.clone().lerp(cd,ss(.35,1,k)*.55*(.75+.25*Math.sin(r*2.3+a*2)));C.set([c.r,c.g,c.b],i*3);UV[i*2]=s/LS;UV[i*2+1]=len}}
   const dk=c1.clone().multiplyScalar(.55);for(let k=0;k<TOE;k++)for(let r=0;r<TK;r++)for(let s=0;s<=TM;s++,i++){const c=r<3?c0.clone().lerp(cd,.55):r<4?dk:c1;C.set([c.r,c.g,c.b],i*3);UV[i*2]=s/TM*.5;UV[i*2+1]=r<3?len+r*.8:-1}}
  const g=this.g=new THREE.BufferGeometry(),dy=a=>new THREE.BufferAttribute(a,3).setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',dy(this.P));g.setAttribute('normal',dy(this.N));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('uv',new THREE.BufferAttribute(UV,2));g.setIndex(legIx(n));this.m=new THREE.Mesh(g,legMat(look));this.m.frustumCulled=false;this.m.castShadow=this.m.receiveShadow=true;scene.add(this.m);
  this.f=sp.map(()=>({P:V(),p:V(),o:V(),n:V(0,1,0),d:V(0,0,1),sw:-1,hip:V(),du:.3,air:0}));this.cyc=0;this.vi=0;this.on=false}
 // кольцо с разными радиусами вбок и вперёд; sl — наклон поверхности вдоль лапы
 ring(i,c,t,rx,rz,seg,X,sl=0){L4.copy(X).addScaledVector(t,-X.dot(t)).normalize();L5.crossVectors(t,L4);for(let s=0;s<=seg;s++,i++){const a=s/seg*6.28318,u=Math.cos(a),v=Math.sin(a),o=i*3,px=u*rx,pz=v*rz,nx=u*rz,nz=v*rx,l=1/Math.sqrt(nx*nx+nz*nz+1e-9);const x=(L4.x*nx+L5.x*nz)*l-t.x*sl,y=(L4.y*nx+L5.y*nz)*l-t.y*sl,z=(L4.z*nx+L5.z*nz)*l-t.z*sl;this.N[o]=x;this.N[o+1]=y;this.N[o+2]=z;this.P[o]=c.x+L4.x*px+L5.x*pz;this.P[o+1]=c.y+L4.y*px+L5.y*pz;this.P[o+2]=c.z+L4.z*px+L5.z*pz}return i}
 build(k,S,X,Y,F){const l=this.sp[k],f=this.f[k],h=f.hip,q=LP,fd=f.d;let i=k*LV_; // цель: ступня f.p
  const c=l.c*S,up=f.n,ft=f.air,rr=l.r;q[4].copy(f.p).addScaledVector(up,.42*S*rr[3]);q[3].copy(q[4]).addScaledVector(up,c*mix(.9,.55,ft)).addScaledVector(fd,-c*mix(l.front?.18:.42,.8,ft));
  L1.subVectors(q[3],h);let d=L1.length(),a=l.a*S,b=l.b*S,mx=(a+b)*.992;if(d>mx){const e=d-mx;q[3].addScaledVector(L1,-e/d);q[4].addScaledVector(L1,-e/d*.9);d=mx}d=Math.max(d,Math.abs(a-b)*1.05+1e-3);L1.normalize();const x=(a*a-b*b+d*d)/(2*d),hh=Math.sqrt(Math.max(0,a*a-x*x));L2.copy(F).multiplyScalar(l.front?-1:1).addScaledVector(X,l.x>0?.20:-.20);L2.addScaledVector(L1,-L2.dot(L1)).normalize();
  q[1].copy(h);q[2].copy(h).addScaledVector(L1,x).addScaledVector(L2,hh);q[0].copy(h).addScaledVector(Y,l.a*S*.30).addScaledVector(X,-l.x*S*.30).addScaledVector(F,(l.front?.10:-.12)*l.a*S);q[5].copy(q[4]).addScaledVector(fd,l.toe*S*.42).addScaledVector(up,-.10*S*rr[3]);
  // мышцы: толстое бедро, икра, тонкая лодыжка
  const RX=[rr[0]*.80,rr[0]*.98,rr[1],rr[2],rr[3]*.95,rr[3]*.62],RZ=[rr[0]*1.05,rr[0]*1.34,rr[1]*1.08,rr[2]*1.12,rr[3]*1.0,rr[3]*.5];let px=RX[0];
  for(let r=0;r<LR;r++){const t=r/(LR-1)*4.999,j=Math.min(4,t|0),u=t-j,A=q[Math.max(0,j-1)],B=q[j],C=q[j+1],E=q[Math.min(5,j+2)];L3.set(cr4(A.x,B.x,C.x,E.x,u),cr4(A.y,B.y,C.y,E.y,u),cr4(A.z,B.z,C.z,E.z,u));const v=Math.min(1,u+.06),w=Math.max(0,u-.06);L6.set(cr4(A.x,B.x,C.x,E.x,v)-cr4(A.x,B.x,C.x,E.x,w),cr4(A.y,B.y,C.y,E.y,v)-cr4(A.y,B.y,C.y,E.y,w),cr4(A.z,B.z,C.z,E.z,v)-cr4(A.z,B.z,C.z,E.z,w)).normalize();
   const m=Math.sin(u*3.1416),e=sm(u),ex=j===1?.06*rr[0]*m:j===2?.10*rr[1]*Math.sin(Math.min(1,u*1.5)*3.1416):0,ez=j===1?.10*rr[0]*m:j===2?.24*rr[1]*Math.sin(Math.min(1,u*1.5)*3.1416):0,rx=mix(RX[j],RX[j+1],e)+ex,rz=mix(RZ[j],RZ[j+1],e)+ez,cap=r===LR-1?.35:1;i=this.ring(i,L3,L6,rx*S*cap,rz*S*cap,LS,X,cl((rx-px)*3,-.5,.5)*(r?1:0));px=rx}
  for(let e=0;e<TOE;e++){const bk=e===3,an=bk?Math.PI*(l.x>0?.86:-.86):(e-1)*.52,sz=bk?.55:e===1?1.08:.94;L6.copy(fd).multiplyScalar(Math.cos(an)).addScaledVector(X,Math.sin(an)).addScaledVector(up,-fd.dot(up)*.9).normalize();const T=l.toe*S*sz,R3=rr[3]*S;for(let r=0;r<TK;r++){L3.copy(q[4]).addScaledVector(L6,T*[.02,.52,.92,.90,1.42][r]).addScaledVector(up,R3*[.05,.26,-.02,.10,-.40][r]-ft*T*.30*r);L2.copy(L6).addScaledVector(up,[.3,0,-.5,-.35,-.9][r]).normalize();const w=R3*[.60,.52,.36,.25,.015][r]*(bk?.8:1);i=this.ring(i,L3,L2,w,w*[1,.9,.85,1.1,1][r],TM,X,[0,-.1,-.25,-.2,-.3][r])}}}
 // o: {vx,vz,sp,F,X,Y,S,run,rest} ; hips уже записаны; g — насколько стоим на земле
 step(o,dt,g_){let hy_=0;const SFc=(x,z)=>cl(SF(x,z),hy_-(this.sp[0].a+this.sp[0].b)*o.S*1.75,hy_);const S=o.S,n=this.sp.length,ll=(this.sp[n-1].a+this.sp[n-1].b)*S,k=cl(o.sp/(o.run||1)),stride=ll*mix(1.15,2.95,k),per=stride/Math.max(o.sp,.01),duty=k<.45?mix(.70,.62,k/.45):mix(.62,.34,sm(cl((k-.45)/.4))),mov=o.sp>ll*.10,re=o.rest||0;if(mov)this.cyc+=dt/per*(1-(o.skid||0));let sw=0;for(const f of this.f)if(f.sw>=0)sw++;
  const OF=n===2?[0,.5]:k<.45?[.25,.75,0,.5]:k<.8?[0,.5,.5,0]:[.45,.6,0,.12];
  for(let i=0;i<n;i++){const l=this.sp[i],f=this.f[i],_h=hy_=f.hip.y,side=l.x>0?1:-1;L1.copy(f.hip).addScaledVector(o.X,side*ll*((n===2?.02:.10)+re*(l.front?.02:.16))).addScaledVector(o.F,((l.front?.10:-.02)+re*(l.front?.42:.20))*ll);
   if(o.skid>0&&f.sw<0){f.P.x+=o.vx*dt*o.skid;f.P.z+=o.vz*dt*o.skid;f.P.y=SFc(f.P.x,f.P.z)}L1.addScaledVector(o.F,(l.front?.42:.30)*ll*(o.brace||0));const g=l.front&&o.fair!==undefined?Math.min(g_,o.fair):g_,rc=o.reach||0;if(g<.02||!this.on||o.air||l.front&&o.fair!==undefined){f.P.set(L1.x,SFc(L1.x,L1.z),L1.z);f.p.copy(f.P);f.sw=-1;f.d.copy(o.F)}
   const lead=mov?duty*per*.5:0,w_=o.w||0,tx=L1.x+(o.vx+(w_?w_*(f.hip.z-o.cz):0))*lead,tz=L1.z+(o.vz-(w_?w_*(f.hip.x-o.cx):0))*lead;f.of=f.of===undefined?OF[i]:f.of+(((OF[i]-f.of+1.5)%1)-.5)*(1-Math.exp(-dt*3.5));
   if(f.sw<0){const ph=(this.cyc+f.of+2)%1,dx=f.P.x-L1.x,dz=f.P.z-L1.z,off=Math.hypot(dx,dz),tw=f.d.dot(o.F)<.80;if(mov?(ph>duty&&off>stride*.12)||off>stride*duty*.66&&sw<(k<.6?2:3)&&dx*o.vx+dz*o.vz<0||off>ll*1.05:(off>ll*.24||tw)&&(sw<n/2||off>ll*1.2)){f.sw=0;sw++;f.o.copy(f.P);f.du=mov?Math.min(.5,Math.max(.09,(1-duty)*per)):.32}}
   if(f.sw>=0){f.sw+=dt/f.du;const t=Math.min(1,f.sw),e=sm(t);f.d.lerp(o.F,1-Math.exp(-dt*10/Math.max(f.du,.1)*.35)).normalize();f.p.x=mix(f.o.x,tx,e);f.p.z=mix(f.o.z,tz,e);const h0=SFc(f.p.x,f.p.z);f.p.y=mix(f.o.y,h0,e)+Math.sin(t*3.14)*ll*mix(.14,.30,k);f.p.y=Math.max(f.p.y,h0);f.lift=Math.sin(t*3.14);if(f.sw>=1){f.sw=-1;f.lift=0;f.d.copy(o.F);f.P.set(f.p.x,h0,f.p.z);f.p.copy(f.P);o.hit?.(i,f.P,k)}}else f.p.copy(f.P);
   SFN(f.p.x,f.p.z,f.n,.3*S+.2);f.n.lerp(W0,.35).normalize();f.air=f.sw>=0?.55*f.lift*mix(.5,1,k):0;
   if(g<1){const e=sm(1-g),sk=o.swim?Math.sin((o.sw||0)*1.5+(i===0||i===3?0:3.14)+(i>1?.6:0))*(.16+.22*Math.min(1,o.sp/8))*o.swim:0;L2.copy(f.hip).addScaledVector(o.F,(mix(l.front?-.35:-.95,l.front?.62:.50,rc)+sk)*ll).addScaledVector(o.Y,-mix(l.front?.30:.18,l.front?.78:.90,rc)*ll+sk*.5*ll).addScaledVector(o.X,side*.05*ll);f.p.lerp(L2,e);f.d.lerp(o.F,e).normalize();f.n.lerp(L3.copy(o.F).multiplyScalar(-.6).addScaledVector(o.Y,.8).lerp(W0,rc*.85),e).normalize();f.air=mix(f.air,1-rc*.45,e)}}
  this.on=true}
 up_(){this.g.attributes.position.needsUpdate=this.g.attributes.normal.needsUpdate=true}}
const DLEG=[1,-1,1,-1].map((s,i)=>i<2?{x:s*1.04,y:-.50,z:.55,a:2.15,b:2.05,c:.80,r:[.70,.40,.26,.30],front:1,toe:.74}:{x:s*.86,y:-.28,z:-4.8,a:2.5,b:2.35,c:1.15,r:[.92,.46,.26,.31],front:0,toe:.84}),DCH=4.55;
// точка на теле по покоящимся координатам
function onBody(bone,S,x,y,z,o){const f=(Z0-z)/SP,i=cl(fl(f),0,NB-2),k=cl(f-i,0,1),a=bone.uBP.value,X=bone.uBX.value,Y=bone.uBY.value;return o.lerpVectors(a[i],a[i+1],k).addScaledVector(X[i],x*S).addScaledVector(Y[i],y*S)}
/* ───────── хвост: цепочка с массой. Догоняет тело, раскачивается, лежит на земле, не проходит сквозь неё ───────── */
const TR0=V(),TG=V(),TD=V(),TA=V();
// каждое звено тянется за предыдущим с задержкой: без раскачки, изгиб ограничен
function tailSim(o,BP,i0,L,dt,S,X,q){let A=o.tA;const N=NB-i0;if(!A||A.N!==N)A=o.tA={N,ok:0,p:[...Array(N)].map(()=>V()),r:V()};
 const r0=BP[i0-1];TR0.subVectors(BP[i0-1],BP[i0-2]).normalize();if(!o.init||!A.ok||A.r.distanceTo(r0)>S*40+20)for(let i=0;i<N;i++)A.p[i].copy(i?A.p[i-1]:r0).addScaledVector(TR0,L);A.r.copy(r0);A.ok=1;
 const h=Math.min(dt,.05),g=q.g,mn=q.mn||.982,sn=Math.sqrt(1-mn*mn);TD.copy(TR0);let pr=r0;for(let i=0;i<N;i++){const m=i/(N-1),p=A.p[i],b=1-Math.exp(-h*mix(q.r0||16,q.r1||7,m));
  TG.copy(TD).addScaledVector(TR0,q.st).addScaledVector(X,q.sw*Math.sin(q.ph-i*(q.wl||.36))*ss(0,.35,m)+q.curl*(.4+m)).addScaledVector(W0,q.up*(m<.35?-.55:1.0)+q.vs*Math.sin(q.pv-i*.33)*ss(0,.3,m)-q.w*.12).normalize();
  L1.subVectors(p,pr);if(L1.lengthSq()<1e-8)L1.copy(TG);L1.normalize().lerp(TG,h>0?b:0).normalize();
  const ca=L1.dot(TD);if(ca<mn){L1.addScaledVector(TD,-ca);const l=L1.length();if(l<1e-4)L1.copy(X);else L1.multiplyScalar(1/l);L1.multiplyScalar(sn).addScaledVector(TD,mn)}p.copy(pr).addScaledVector(L1,L);
  if(g>.05){const r=(q.rad?q.rad(i0+i):.2)*S,hy=Math.min(SF(p.x,p.z)+r,p.y+.5*S);if(p.y<hy){p.y=mix(p.y,hy,g);L1.subVectors(p,pr).normalize();p.copy(pr).addScaledVector(L1,L);if(p.y<hy)p.y=mix(p.y,hy,g)}}
  if(o===window.__pl&&offTrunk(p,(q.rad?q.rad(i0+i):.2)*S)){L1.subVectors(p,pr).normalize();p.copy(pr).addScaledVector(L1,L)}
  TD.subVectors(p,pr).normalize();pr=p}
 for(let i=0;i<N;i++)BP[i0+i].copy(A.p[i])}
const TQ={st:.18,g:0,sw:0,ph:0,curl:0,up:0,vs:0,pv:0,w:.1,rad:i=>bodyB(Z0-i*SP)*.92};
function pose(D,dt,t){const bone=D.bone,DS=D.DS,{mp,bp,bn,mg,bg}=D,G_=D.g||0;bone.uDS.value=DS;bone.uHS.value=D.HS;
  const cp=Math.cos(D.pitch);D.F.set(Math.sin(D.yaw)*cp,Math.sin(D.pitch),Math.cos(D.yaw)*cp);T1.crossVectors(W0,D.F).normalize();T2.crossVectors(D.F,T1);
  const c=Math.cos(D.roll),s=Math.sin(D.roll);D.Y.copy(T2).multiplyScalar(c).addScaledVector(T1,-s);D.X.copy(T1).multiplyScalar(c).addScaledVector(T2,s);
  const BP=bone.uBP.value,BX=bone.uBX.value,BY=bone.uBY.value,L=SP*DS,bob=-Math.sin(D.ph-.5)*.58*DS*D.flap*(1-D.fold)*(1-G_),re=D.rs||0;
  if(D.rag){D.rag.fill(D);if(D.tA)D.tA.ok=0}else{BP[CH].copy(D.p).addScaledVector(D.Y,bob);BX[CH].copy(D.X);BY[CH].copy(D.Y);const nk=D.nk||0;
  for(let k=1;k<=CH;k++){const j=Math.min(k,8),fL=.62*Math.sin(cl(j/6.5)*Math.PI)*(1-.75*D.fold)-.06*j/8-bob*.05,gL=1.02*Math.sin(cl(j/7.4)*Math.PI)*(1-ss(0,1,-nk))+nk*ss(0,4,j)*.95,lift=mix(fL,gL,G_)-D.pitch*G_*ss(5,8,j)*.7+D.lp*j/8,yw=D.ly*j/8,cx=Math.sin(yw)*Math.cos(lift),cy=Math.sin(lift),cz=Math.cos(yw)*Math.cos(lift),i=CH-k;
    T1.copy(D.X).multiplyScalar(cx).addScaledVector(D.Y,cy).addScaledVector(D.F,cz).normalize();BP[i].copy(BP[i+1]).addScaledVector(T1,L);
    if(G_>.3&&k>3){const w=Math.min(SF(BP[i].x,BP[i].z),BP[i].y+.8),h=(k>7?w+.62*D.HS*DS*(1+D.jaw*.5):w+bodyB(Z0-i*SP)*DS*.92);if(BP[i].y<h){BP[i].y=mix(BP[i].y,h,G_);T1.subVectors(BP[i],BP[i+1]).normalize();BP[i].copy(BP[i+1]).addScaledVector(T1,L)}}
    if(D===window.__pl&&k>2&&offTrunk(BP[i],bodyB(Z0-i*SP)*DS*.9)){T1.subVectors(BP[i],BP[i+1]).normalize();BP[i].copy(BP[i+1]).addScaledVector(T1,L)}
    T2.copy(D.Y).lerp(W0,.05*j);BX[i].crossVectors(T2,T1).normalize();BY[i].crossVectors(T1,BX[i])}
  D.mdir.copy(T1);D.mouth.copy(BP[0]).addScaledVector(T1,(4.25*D.HS-3.5)*DS).addScaledVector(BY[0],-.25*DS);
  // гибкая спина: таз отстаёт на повороте, в галопе спина сгибается и разгибается
  const sx=D.sx||0,sy=D.sy||0;for(let i=CH+1;i<=CH+5;i++){const m=i-CH;T1.copy(D.F).negate().addScaledVector(D.X,sx*m/5).addScaledVector(D.Y,sy*(m-1.5)/3.5).normalize();BP[i].copy(BP[i-1]).addScaledVector(T1,L);T3.copy(T1).negate();BX[i].crossVectors(D.Y,T3).normalize();BY[i].crossVectors(T3,BX[i]);D.up[i].copy(BY[i])}
  {const sw=D.wf||0,run=D.rn||0,cy=D.leg?D.leg.cyc*6.283:0;TQ.g=Math.max(G_,sw>.3?.6:0);TQ.sw=mix(mix(.012+.014*run,.045,1-G_),.17,sw);TQ.ph=sw>.3?t*4.6:G_>.5&&run>.05?cy+t*.4:t*1.25;TQ.wl=sw>.3?.42:.36;TQ.st=mix(.30,.62,G_)*(1-re);TQ.r0=mix(16,42,G_);TQ.r1=mix(7,30,G_);TQ.curl=re*.11;TQ.up=G_*(1-re)*.030*(1-sw);TQ.vs=(1-G_)*(1-sw)*(.040+.035*D.flap);TQ.pv=D.ph;TQ.w=mix(mix(.035,.13,G_),.75,re)*(1-sw);tailSim(D,BP,CH+6,L,dt,DS,D.X,TQ);
   for(let i=CH+6;i<NB;i++){const m=i-CH;T3.subVectors(BP[i-1],BP[i]).normalize();D.up[i].lerp(D.up[i-1],1-Math.exp(-dt*mix(14,5,(m-5)/15))).normalize();BX[i].crossVectors(D.up[i],T3).normalize();BY[i].crossVectors(T3,BX[i])}}}
  if(D.snap){const q=D.snap,e=1-sm(cl(q.t/=1)),k=1-e;q.t=Math.min(1,q.t+dt/q.d);for(let i=0;i<NB;i++){T1.copy(q.p[i]).add(D.p);BP[i].lerp(T1,e);BX[i].lerp(q.x[i],e).normalize();BY[i].lerp(q.y[i],e).normalize()}if(q.t>=1)D.snap=null}
  D.init=true;bone.uJaw.value=D.jaw*.62;bone.uGlow.value=D.glow;
  if(D.leg)DLEG.forEach((l,i)=>onBody(bone,DS,l.x,l.y,l.z,D.leg.f[i].hip));
  // крылья: в полёте раскрыты, на земле сложены вдоль боков
  const WG=D.wg===undefined?1:D.wg,A=D.flap*(1-(D.gf??G_)),f=D.fold,ph=D.ph,e1=.16+.62*A*Math.sin(ph)-.12*f,e2=e1*.75+.42*A*Math.sin(ph-.75)-.10,e3=e2*.7+.55*A*Math.sin(ph-1.35)-.05,upst=Math.max(0,Math.cos(ph))*A*.35+f;D.fv=Math.cos(ph)*A;
  const gw0=Math.max(sm(cl((D.gk??G_)*(1-(D.wo||0)))),D.wf||0);let gw=gw0;const ga=(a,b)=>mix(a,b,gw);
  let vi=0,ti=0;const o=BP[CH],WS_=DS*WG,pt=(x,y,z)=>V().copy(o).addScaledVector(D.X,x*DS).addScaledVector(D.Y,y*DS).addScaledVector(D.F,z*DS);
  for(let w=0;w<2;w++){gw=Math.max(gw0,D.wt?sm(D.wt[w]):0);const s=w?-1:1,wd=D.wd?D.wd[w]:0,dir=(e,sw)=>V().addScaledVector(D.X,s*Math.cos(sw)*Math.cos(e)).addScaledVector(D.Y,Math.cos(sw)*Math.sin(e)).addScaledVector(D.F,Math.sin(sw)),dg=(x,y,z)=>V().addScaledVector(D.X,s*x).addScaledVector(D.Y,y).addScaledVector(D.F,z).normalize(),bd=(a,b)=>a.lerp(b,gw).normalize(),turn=D.roll*s*.12*(1-G_)+wd;
    const sh=pt(s*mix(.95,1.12,gw),mix(.95,.98,gw),.5),hip=w0h(D,s,gw,DS,bone),el=sh.clone().addScaledVector(bd(dir(e1+turn,-.28-.45*upst),dg(.30,.55,-.78)),ga(4.3,3.7)*WS_),wr=el.clone().addScaledVector(bd(dir(e2+turn,.42+.35*upst-.5*f),dg(.10,-.13,.98)),ga(5.4,4.3)*WS_);
    const tips=[[.10,9.6],[-.42,10.2],[-.90,9.2],[-1.32,7.6]].map(([sw,l],i)=>({d:bd(dir(e3+turn-.05*i,sw-upst*(.45-.08*i)-f*.35),dg(-.075-.012*i,-.045-.050*i,-.99)),l:l*WS_*ga(1,[.94,.86,.88,.92][i])})),nrm=bd(dir(e3+Math.PI/2,0),dg(.96,.28,0));
    const droop=ga(-(.10*A*Math.cos(ph-1.2)+.05),-.035),spoke=(q,v,O)=>O.copy(wr).addScaledVector(q.d,q.l*v).addScaledVector(nrm,droop*q.l*v*v);
    const E=el.clone().addScaledVector(bd(dir(e2*.6-.08,-1.42),dg(-.10,-.26,-.96)),ga(6.2,4.9)*WS_),line=(a,b)=>(v,O)=>O.lerpVectors(a,b,v),S=tips.map(q=>(v,O)=>spoke(q,v,O));
    const pan=[[S[0],S[1]],[S[1],S[2]],[S[2],S[3]],[S[3],line(el,E)],[line(el,E),line(sh,hip)],[line(sh,wr),line(sh,el)]];
    const bel=(.07+.10*D.fv)*DS*(1-gw*.4);pan.forEach(([a,b],pi)=>{for(let v=0;v<GV;v++)for(let u=0;u<GU;u++,vi++){const U0=u/(GU-1),V0=v/(GV-1),b0=Math.sin(U0*Math.PI),vv=V0*(1-(pi<5?.20:0)*b0*V0);a(vv,T1);b(vv,T2);const wd=T1.distanceTo(T2);T1.lerp(T2,U0).addScaledVector(nrm,b0*wd*bel*1.1*(gw>.5?((pi&1)?-1:1):1)-gw*b0*DS*.10*V0*(pi<4?1:0)+Math.sin(t*17+V0*5+pi*2+U0*4)*.03*V0*b0*DS*(1-gw));mp[vi*3]=T1.x;mp[vi*3+1]=T1.y;mp[vi*3+2]=T1.z}});
    const tb=[[line(sh,el),.48,.31,.05],[line(el,wr),.33,.22,.03],...S.map(q=>[q,.19,.02,0]),[line(wr,wr.clone().addScaledVector(bd(D.F.clone(),dg(.35,.10,.93)),1.35*WS_).addScaledVector(nrm,ga(.35,.10)*WS_)),.15,.004,0]];
    for(const[fn,r0,r1,mu_]of tb){for(let r=0;r<TR;r++){const v=TRV[r];fn(Math.max(0,v-.05),T1);fn(Math.min(1,v+.05),T2);T3.subVectors(T2,T1).normalize();T4.crossVectors(T3,nrm).normalize();T2.crossVectors(T4,T3);fn(v,T1);const end=r===0||r===TR-1,rr=(end?.45:1)*(mix(r0,r1,v)+mu_*Math.sin(Math.min(1,v*1.35)*3.14)+(mu_?.05*gs(v-.96,.05):.05*gs(v-.02,.05)))*WS_*mix(1,.9,gw);for(let k=0;k<=TS;k++,ti++){const g=k/TS*6.28318,cx=Math.cos(g),cy=Math.sin(g),nx=T4.x*cx+T2.x*cy,ny=T4.y*cx+T2.y*cy,nz=T4.z*cx+T2.z*cy,ex=r===0?-.8:r===TR-1?.8:0;bn[ti*3]=nx+T3.x*ex;bn[ti*3+1]=ny+T3.y*ex;bn[ti*3+2]=nz+T3.z*ex;bp[ti*3]=T1.x+nx*rr;bp[ti*3+1]=T1.y+ny*rr;bp[ti*3+2]=T1.z+nz*rr}}}
    D['tip'+w]=spoke(tips[1],1,V())}
  mg.attributes.position.needsUpdate=bg.attributes.position.needsUpdate=bg.attributes.normal.needsUpdate=true;mg.computeVertexNormals()}
// крепление перепонки у бедра идёт за тазом
const w0h=(D,s,gw,DS,bone)=>onBody(bone,DS,s*mix(.62,1.02,gw),mix(.45,.78,gw),-5.0,V());
const snapD=(D,d=.8)=>{const b=D.bone;D.snap={t:0,d,p:b.uBP.value.map(p=>p.clone().sub(D.p)),x:b.uBX.value.map(p=>p.clone()),y:b.uBY.value.map(p=>p.clone())}};
function pushOut(p,r){const h=H(p.x,p.z)+r;if(p.y>=h)return null;p.y=h;return HN(p.x,p.z,V(),.6)}

/* ───────── частицы ───────── */
const PV=`attribute vec4 iA,iB;attribute vec3 iC;varying float vT;varying vec2 vU;varying float vA,vS,vH,vD,vZ;varying vec3 vPw;uniform float uW;
void main(){vU=position.xy;vA=iB.w;vS=iC.x;vH=iC.y;vT=iC.z;vPw=iA.xyz;vec4 m=viewMatrix*vec4(iA.xyz,1.);
#ifdef SPARK
 vec3 v=(viewMatrix*vec4(iB.xyz,0.)).xyz;vec2 d=v.xy;float l=length(d);d=l>.01?d/l:vec2(0.,1.);float s=iA.w*max(1.,-m.z*.012);m.xy+=d*position.y*(s+l*.022)+vec2(-d.y,d.x)*position.x*s;
#else
 #ifdef SMOKE
 float a=vS*6.28+vA*(vS-.5)*2.4,c=cos(a),s=sin(a);m.xy+=mat2(c,s,-s,c)*position.xy*iA.w;
 #else
 vec2 d=(viewMatrix*vec4(iB.xyz,0.)).xy+(viewMatrix*vec4(0.,2.2,0.,0.)).xy;float l=length(d);d=l>.01?d/l:vec2(0.,1.);float an=(vS-.5)*.9,c=cos(an),s=sin(an);d=mat2(c,s,-s,c)*d;float st=1.25+min(l*.018,.55);m.xy+=d*position.y*iA.w*st+vec2(d.y,-d.x)*position.x*iA.w*.70;
 #endif
#endif
 vD=iA.w;vZ=-m.z;gl_Position=projectionMatrix*m;}`;
const PF=SKY+`uniform sampler2D tDepth;uniform vec2 uRes,uNF;uniform float uCamFog,uNr;uniform vec4 uFire;uniform vec3 uFC;varying vec2 vU;varying float vA,vS,vH,vD,vZ,vT;varying vec3 vPw;vec3 tn(vec3 c){return vT<.5?c:vT<1.5?c.zyx*vec3(1.0,.72,.95):vT<2.5?vec3(c.y*.62,c.x*.70,c.z+c.y*.42):vT<3.5?vec3(c.x*1.05,c.y*.40,c.x*.15+c.z):vec3(c.x*.42+c.y*.35,c.y*.30,c.x*.95+c.z*.4);}
void main(){float z=texture2D(tDepth,gl_FragCoord.xy/uRes).x;float sz=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));float r=length(vU),fd=exp(-uCamFog*vZ);if(r>1.)discard;
#ifdef SPARK
 if(sz<vZ)discard;float k=smoothstep(1.,0.,abs(vU.x))*smoothstep(1.,.2,abs(vU.y));float f=pow(1.-vA,1.4)*(.65+.35*sin(uTime*40.+vS*90.));gl_FragColor=vec4(tn(mix(vec3(1.,.16,.02),vec3(1.,.55,.18),1.-vA))*k*f*vH*fd,0.);
#else
 float soft=clamp((sz-vZ)/(vD*.6),0.,1.)*clamp(vZ/(15.*uNr)-.25,0.,1.)*smoothstep(1.,.55,r);vec2 u=vU*.17+vec2(vS*7.13,vS*3.7);
 #ifdef SMOKE
 float n=texture2D(nT,u+uTime*.012).r*.7+texture2D(nT,u*2.4-uTime*.02).a*.3;float e=smoothstep(.05,.75,(1.-r)*1.25+(n-.55)*1.5-vA*.35);
 float a=e*vH*smoothstep(0.,.08,vA)*(1.-vA)*soft;vec3 c=mix(vec3(.045,.036,.04),vec3(.15,.12,.14),vA)*(1.-uDusk*.5)+uSunCol*.05*(1.2-r)+tn(vec3(1.,.27,.05))*exp(-vA*13.)*1.3;vec3 L=uFire.xyz-vPw;c+=uFC*uFire.w*.16/(1.+dot(L,L)*.02);if(vH<.3)c=uSunCol*.16+vec3(.25,.2,.27)*(1.-uDusk*.6);a*=fd;gl_FragColor=vec4(c*a,a);
 #else
 vec2 q=vec2(vU.x*(1.+.45*vU.y),vU.y+.12);float rr=length(q*vec2(1.12,1.));float n=texture2D(nT,vec2(vU.x*.20,vU.y*.13-uTime*.42)+vec2(vS*7.13,vS*3.7)).r*.55+texture2D(nT,vec2(vU.x*.46,vU.y*.27-uTime*.75)+vS*5.1).a*.45;float b=(1.-rr)*1.25+(n-.52)*2.3-vA*.55;float e=smoothstep(0.,.55,b)*soft*smoothstep(0.,.05,vA)*smoothstep(1.,.62,vA);
 float h=clamp((1.-vA)*.80+b*.42-.16,0.,1.);vec3 c=mix(vec3(.75,.040,.004),vec3(1.,.17,.012)*1.9,smoothstep(.12,.5,h));c=mix(c,vec3(1.,.44,.085)*3.9,smoothstep(.55,1.05,h));c=tn(c);gl_FragColor=vec4(c*e*vH*fd*.50,e*.50*fd);
 #endif
#endif
}`;
const PU={...U,tDepth:{value:null},uRes:{value:new THREE.Vector2()},uNF:{value:new THREE.Vector2(cam.near,cam.far)},uCamFog:{value:0}};
const pScene=new THREE.Scene();
class Pool{constructor(n,def,o){Object.assign(this,o);this.n=n;this.a=[...Array(n)].map(()=>({t:1,l:0}));this.i=0;const g=this.g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
   for(const[k,s]of[['iA',4],['iB',4],['iC',3]])g.setAttribute(k,this[k]=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s).setUsage(THREE.DynamicDrawUsage));
   const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:PU,defines:def,vertexShader:PV,fragmentShader:PF,side:THREE.DoubleSide,transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}));m.frustumCulled=false;m.renderOrder=this.ord;pScene.add(m)}
  add(p,vx,vy,vz,life,s0,s1,h,sm=0,tn=0){const q=this.a[this.i=(this.i+1)%this.n];q.x=p.x;q.y=p.y;q.z=p.z;q.vx=vx;q.vy=vy;q.vz=vz;q.t=0;q.l=life;q.s0=s0;q.s1=s1;q.h=h;q.sd=Math.random();q.sm=sm;q.tn=tn;q.col=false}
  step(dt){let c=0;const A=this.iA.array,B=this.iB.array,C=this.iC.array,dr=Math.exp(-this.drag*dt);
    for(const q of this.a){if(q.t>=q.l)continue;q.t+=dt;if(q.t>=q.l){if(q.sm&&Math.random()<q.sm)smoke.add(q,q.vx*.3,q.vy*.3+2.5,q.vz*.3,R(2,3.8),q.s1*.7,q.s1*2.1,.36,0,q.tn);continue}
      q.vx=q.vx*dr+dt*1.5;q.vz=q.vz*dr;q.vy=q.vy*dr+this.lift*dt;if(this.wob){q.vx+=Math.sin(q.t*7+q.sd*50)*this.wob*dt;q.vz+=Math.cos(q.t*6+q.sd*80)*this.wob*dt}q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;
      if(q.col&&(q.k=(q.k|0)+1)%3===0){T4.set(q.x,q.y,q.z);const h=pushOut(T4,.4);if(h&&!h.sea){q.x=T4.x;q.y=T4.y;q.z=T4.z;const d=q.vx*h.x+q.vy*h.y+q.vz*h.z;if(d<0){q.vx-=d*1.2*h.x;q.vy-=d*1.2*h.y;q.vz-=d*1.2*h.z;q.vx*=.6;q.vy=q.vy*.6+4;q.vz*=.6}}}
      const k=q.t/q.l;A[c*4]=q.x;A[c*4+1]=q.y;A[c*4+2]=q.z;A[c*4+3]=mix(q.s0,q.s1,this.ease?Math.sqrt(k):k);B[c*4]=q.vx;B[c*4+1]=q.vy;B[c*4+2]=q.vz;B[c*4+3]=k;C[c*3]=q.sd;C[c*3+1]=this.ease&&A[c*4+3]>1.2?q.h*(.10+.90*ss(12,40,Math.hypot(q.x-U.uCam.value.x,q.y-U.uCam.value.y,q.z-U.uCam.value.z)-A[c*4+3]*.5)):q.h;C[c*3+2]=q.tn;c++}
    this.g.instanceCount=c;for(const b of[this.iA,this.iB,this.iC]){b.clearUpdateRanges();b.addUpdateRange(0,c*b.itemSize);b.needsUpdate=true}}
  clear(){for(const q of this.a)q.t=q.l=1}}
const smoke=new Pool(LITE?600:1500,{SMOKE:1},{drag:.7,lift:1.2,wob:1.5,ease:1,ord:1}),flame=new Pool(LITE?1300:4200,{},{drag:1.15,lift:5,wob:8,ord:2}),spark=new Pool(LITE?900:3600,{SPARK:1},{drag:.9,lift:1.5,wob:34,ord:3});
// пепел и тлеющие хлопья вокруг камеры
{const n=TOUCH?350:900,g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const a=new Float32Array(n*4);for(let i=0;i<a.length;i++)a[i]=Math.random();g.setAttribute('iS',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=n;
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:PU,transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,vertexShader:`attribute vec4 iS;uniform vec3 uCam;uniform float uTime;varying vec2 vU;varying vec2 vK;varying float vZ;
 void main(){float t=uTime;vec3 b=vec3(110.,70.,110.),p=iS.xyz*b+vec3(t*3.+sin(t*.8+iS.w*40.)*2.,-t*(1.+iS.w*1.6)+sin(t*1.1+iS.x*30.),t*1.2+cos(t*.7+iS.y*50.)*2.);p=mod(p-uCam+b*.5,b)-b*.5+uCam;vec4 m=viewMatrix*vec4(p,1.);vZ=-m.z;float a=t*(1.+iS.w*3.)+iS.x*9.,s=.018+.03*iS.y;vec2 q=position.xy*vec2(1.,.35+.5*abs(sin(a*1.3)));m.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*q*s;vU=position.xy;vK=vec2(iS.w,smoothstep(55.,20.,vZ)*smoothstep(1.5,5.,vZ));gl_Position=projectionMatrix*m;}`,
 fragmentShader:SKY+`uniform sampler2D tDepth;uniform vec2 uRes,uNF;varying vec2 vU,vK;varying float vZ;void main(){float z=texture2D(tDepth,gl_FragCoord.xy/uRes).x;if(uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x))<vZ)discard;float a=smoothstep(1.,.6,length(vU))*vK.y;bool hot=vK.x>.8;vec3 c=hot?(uNight>.4?vec3(.55,1.5,.18)*max(0.,sin(uTime*2.+vK.x*200.))*uNight:uSunCol*.35):uSunCol*.10+.04;a*=hot?1.:.35;gl_FragColor=vec4(c*a,hot?0.:a*.6);}`}));m.frustumCulled=false;pScene.add(m)}

/* ───────── кинопайплайн: сцена → облака → частицы → свечение → цвет ───────── */
const hf={type:THREE.HalfFloatType,depthBuffer:false};let rtV,rtA,rtB,rtC,rtR,rtO,rtL,rtF,BM=[],W=1,Hr=1;
const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));const fsM=new THREE.Mesh(tri),fsS=new THREE.Scene(),fsC=new THREE.Camera();fsM.frustumCulled=false;fsS.add(fsM);
const pass=(u,f)=>new THREE.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 vUv;\n'+f});
const run=(m,t)=>{fsM.material=m;renderer.setRenderTarget(t);renderer.render(fsS,fsC)};
const RU={...U,tDepth:PU.tDepth,uIV:{value:new THREE.Matrix4()},uCP:{value:V()}};
const RAY=`uniform sampler2D tDepth;uniform mat4 uIV;uniform vec3 uCP;vec3 wp(vec2 u,float z){vec4 p=uIV*vec4(vec3(u,z)*2.-1.,1.);return p.xyz/p.w;}`;
const cloudM=pass({...RU,uN:{value:cloudT},uSteps:{value:60}},SKY+RAY+`precision highp sampler3D;uniform sampler3D uN;uniform float uCov;uniform int uSteps;uniform vec4 uFire;uniform vec3 uFC;
const float B0=${CB0}.,B1=${CB1}.;
float den(vec3 p,bool det){float h=(p.y-B0)/(B1-B0);if(h<0.||h>1.)return 0.;p.xz+=uTime*vec2(3.2,1.1);
 float cov=texture(uN,vec3(p.x*.00085,.37,p.z*.00085)).r;if(cov<.16)return 0.;float b=texture(uN,p*vec3(.0034,.0046,.0034)).r,pr=smoothstep(0.,.16,h)*(1.-smoothstep(.35,1.,h));
 float d=(b*.75+cov*.65)*(.55+.45*pr)-(.725+.19*(1.-pr))-.11+uCov;if(d<=0.)return 0.;if(det)d-=(1.-texture(uN,p*.017).g)*.13;else d-=.05;return clamp(d*4.5,0.,1.);}
void main(){float z=texture2D(tDepth,vUv).x;vec3 e=wp(vUv,z)-uCP;float mx=z>=1.?4300.:min(length(e),4300.);vec3 d=normalize(e);
 float t0=0.,t1=mx;if(abs(d.y)>1e-4){float a=(B0-uCP.y)/d.y,b=(B1-uCP.y)/d.y;t0=max(0.,min(a,b));t1=min(t1,max(a,b));}else if(uCP.y<B0||uCP.y>B1)t1=-1.;
 if(t1<=t0){gl_FragColor=vec4(0.,0.,0.,1.);return;}
 float N=float(uSteps),g=1.+4.4/N,st=(t1-t0)*(g-1.)/(pow(g,N)-1.);st=clamp(st,2.2,9.);
 float dt=st,ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),t=t0+dt*ig,T=1.,wt=0.,ws=0.;vec3 C=vec3(0.);
 float mu=dot(d,uSun),ph=mix(.55,1.,.5+.5*mu)*.5+.75*pow(max(mu,0.),5.)+.9*pow(max(mu,0.),40.);
 vec3 amb0=mix(mix(vec3(.20,.15,.22),vec3(.30,.38,.50),uDay),vec3(.045,.035,.075),uDusk),amb1=mix(mix(vec3(.36,.31,.42),vec3(.55,.66,.80),uDay),vec3(.07,.07,.14),uDusk);amb0*=uZT;amb1*=uZT;amb0=mix(amb0,vec3(.022,.034,.070),uNight)+uFlash*vec3(.35,.42,.62);amb1=mix(amb1,vec3(.055,.08,.15),uNight)+uFlash*vec3(.6,.7,1.);
 for(int i=0;i<90;i++){if(i>=uSteps||t>t1||T<.03)break;vec3 p=uCP+d*t;float s=den(p,true);
  if(s>.004){s*=smoothstep(4200.,2300.,t)*smoothstep(2.,16.,t);float l=0.,ls=7.;vec3 q=p;for(int k=0;k<4;k++){q+=uSun*ls;l+=den(q,k<1)*ls;ls*=1.7;}
   float hh=(p.y-B0)/(B1-B0),li=exp(-l*.055)*.8+exp(-l*.013)*.2,pw=1.-exp(-s*9.);vec3 S=uSunCol*li*ph*(.45+.55*pw)*.34+mix(amb0,amb1,hh)*(.7+.3*(1.-s));
   vec3 L=uFire.xyz-p;S+=uFC*uFire.w*2.2/(1.+dot(L,L)*.007);
   float a=1.-exp(-s*dt*.075);C+=S*a*T;wt+=a*T*t;ws+=a*T;T*=1.-a;}
  t+=dt;dt*=g;}
 if(ws>0.){float f=1.-exp(-wt/ws*.00085);C=mix(C,sky(normalize(vec3(d.x,max(d.y,.03),d.z)))*(1.-T),f);}
 gl_FragColor=vec4(C,T);}`);
const aoM=pass({...RU,uNF:PU.uNF,uA:{value:1},uPj:{value:1}},RAY+`uniform vec2 uNF;uniform float uA,uPj;float lin(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
void main(){float z=texture2D(tDepth,vUv).x;vec3 p=wp(vUv,z);if(z>=1.||p.y<.4){gl_FragColor=vec4(1.);return;}float l=lin(z);vec3 n=normalize(cross(dFdx(p),dFdy(p)));if(dot(n,p-uCP)>0.)n=-n;
 float R=mix(1.1,5.,smoothstep(20.,120.,l)),r=clamp(R*uPj/l*.5,.004,.12),a=6.283*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),o=0.;
 for(int i=0;i<12;i++){float k=(float(i)+.5)/12.;a+=2.39996;vec2 u=vUv+vec2(cos(a)/uA,sin(a))*r*sqrt(k);vec3 v=wp(u,texture2D(tDepth,u).x)-p;float d=dot(v,v);o+=max(dot(v,n)-.0025*l,0.)/(d+.05*R)*smoothstep(R*R*4.,R*R,d);}
 gl_FragColor=vec4(vec3(clamp(1.-o*R*.17,0.,1.)),1.);}`);
const lensM=pass({...RU,uNF:PU.uNF,tS:{value:null},uPV:{value:new THREE.Matrix4()},uMB:{value:0},uNear:{value:0},uDof:{value:0},uFoc:{value:25},uA:{value:1}},RAY+`uniform sampler2D tS;uniform mat4 uPV;uniform vec2 uNF;uniform float uMB,uNear,uDof,uFoc,uA;float lin(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
float coc(float l){return clamp(abs(1.-uFoc/l)-.18,0.,1.)*uDof;}
void main(){float z=texture2D(tDepth,vUv).x,l=lin(z);vec4 q=uPV*vec4(wp(vUv,z),1.);vec2 v=(vUv-(q.xy/q.w*.5+.5))*uMB*smoothstep(uNear,uNear*1.6+1.,l);v*=min(1.,.035/(length(v)+1e-5));float c=coc(l);
 vec3 s=texture2D(tS,vUv).rgb;if(length(v)<.0007&&c<.0007){gl_FragColor=vec4(s,1.);return;}
 float w=1.,a=6.283*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),j=fract(a*3.7);
 for(int i=0;i<20;i++){float k=(float(i)+j)/20.;a+=2.39996;vec2 u=vUv+v*(k-.5)+vec2(cos(a)/uA,sin(a))*c*sqrt(k);float m=lin(texture2D(tDepth,u).x);float g=m<l*.75?clamp(coc(m)/(c+1e-4),0.,1.)*step(uNear,m)+.001:1.;vec3 t=min(texture2D(tS,u).rgb,vec3(14.));g*=1.+c*40.*smoothstep(1.,4.,t.r);s+=t*g;w+=g;}
 gl_FragColor=vec4(s/w,1.);}`);
const flrM=pass({t:{value:null}},`uniform sampler2D t;void main(){vec3 c=vec3(0.);for(int i=-22;i<23;i++){float k=float(i);vec3 q=texture2D(t,vUv+vec2(k*.0125,0.)).rgb;c+=max(q-vec3(4.2,3.4,3.),0.)*exp(-abs(k)*.13);}gl_FragColor=vec4(min(c*.07,vec3(2.)),1.);}`);
const airM=pass({...RU,tSh:{value:null},uSM:{value:new THREE.Matrix4()},uSR_:{value:60},uSteps:{value:20}},SKY+RAY+`\n#include <packing>
uniform sampler2D tSh,hT,bT;uniform mat4 uSM;uniform float uSR_,uMist,uUW;uniform int uSteps;uniform vec4 uFire;uniform vec3 uFC;
void main(){float z=texture2D(tDepth,vUv).x;vec3 e=wp(vUv,z)-uCP;float L=z>=1.?1e4:length(e);vec3 d=normalize(e);float R=min(L,clamp(uSR_*3.2,50.,360.));if(uUW>.5)R=min(R,40.);
 float N=float(uSteps),ig=fract(52.9829189*fract(dot(gl_FragCoord.xy+fract(uTime*7.3)*61.,vec2(.06711056,.00583715)))),mu=dot(d,uSun),ph=.13+.42*pow(max(mu*.5+.5,0.),4.)+.42*pow(max(mu,0.),14.);
 vec3 C=vec3(0.),am=sky(vec3(d.x*.4,.75,d.z*.4))*.08;float T=1.,pt=0.;
 for(int i=0;i<40;i++){if(i>=uSteps)break;float k=(float(i)+ig)/N,t=R*k*k,dt=R*(2.*k+1./N)/N;vec3 p=uCP+d*t;float g=texture2D(hT,(p.xz+4096.)/8192.).r,h=max(p.y-max(g,0.),0.);
  float n=texture2D(nT,p.xz*.006+uTime*vec2(.0021,.0010)+p.y*.004).r*.65+texture2D(nT,p.xz*.021-uTime*.0016+p.y*.011).r*.35;
  float fo=texture2D(bT,(p.xz+4096.)/8192.).b;float s=.00035+uMist*.0040*exp(-h*.085)*smoothstep(.30,.68,n)+uMist*.0007*exp(-h*.018)+fo*.0030*exp(-h*.045);if(uUW>.5)s=.022;
  vec4 q=uSM*vec4(p,1.);float li=1.-.85*fo*exp(-h*.03);if(q.x>.002&&q.x<.998&&q.y>.002&&q.y<.998&&q.z<1.)li=step(q.z-.0012,unpackRGBAToDepth(texture2D(tSh,q.xy)));
  vec3 S=uSunCol*ph*.80*li*(uUW>.5?vec3(.25,.7,.65):vec3(1.))+am;vec3 f=uFire.xyz-p;S+=uFC*uFire.w*1.5/(1.+dot(f,f)*.012);
  float a=1.-exp(-s*dt);C+=S*a*T;T*=1.-a;}
 gl_FragColor=vec4(C,T);}`);
const compM=pass({...RU,tV:{value:null},uVol:{value:0},uSR:{value:0},uVP:{value:new THREE.Matrix4()},uN:{value:cloudT},tO:{value:null},uOR:{value:new THREE.Vector2()},uAO:{value:1},tS:{value:null},tC:{value:null},uCR:{value:new THREE.Vector2()},uNF:PU.uNF},SKY+RAY+`precision highp sampler3D;uniform sampler3D uN;uniform float uCov,uMist,uUW,uVol,uSR;uniform mat4 uVP;uniform sampler2D tS,tC,tO,tV;uniform float uAO;uniform vec2 uCR,uNF,uOR;float lin(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
void main(){vec4 c4=texture2D(tS,vUv);vec3 c=c4.rgb;float z=texture2D(tDepth,vUv).x;if(uSR>.5&&c4.a>1.9&&z<1.&&uUW<.5){ // отражение деревьев, гор и драконов в воде
 vec3 p=wp(vUv,z),v=p-uCP;float D=length(v);v/=D;vec2 g=(texture2D(nT,p.xz*.017-uTime*vec2(.006,.009)).gb-.5)*.55/(1.+D*.0035)+(texture2D(nT,p.xz*.07+uTime*vec2(.02,-.015)).gb-.5)*.40/(1.+D*.012);g*=mix(.36,1.,smoothstep(1300.,1550.,length(p.xz)));vec3 r=reflect(v,normalize(vec3(g.x*.42,1.,g.y*.42)));r.y=abs(r.y)+.004;r=normalize(r);
 float s=.35+D*.012,ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),gr=uSR>1.5?1.16:1.30,ls=0.;int M=uSR>1.5?48:26;s*=.7+ig*.6;
 for(int i=0;i<48;i++){if(i>=M)break;vec4 q=uVP*vec4(p+r*s,1.);if(q.w<.1)break;vec2 u=q.xy/q.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float dz=texture2D(tDepth,u).x,ld=lin(dz);
  if(dz<1.&&ld<q.w&&q.w-ld<(s-ls)*1.6+.6+q.w*.012){float a=ls,b=s;for(int k=0;k<5;k++){float m=(a+b)*.5;vec4 w=uVP*vec4(p+r*m,1.);vec2 uu=w.xy/w.w*.5+.5;if(lin(texture2D(tDepth,uu).x)<w.w){b=m;u=uu;}else a=m;}vec4 hc=texture2D(tS,u);vec2 ed=smoothstep(vec2(0.),vec2(.09),u)*smoothstep(vec2(0.),vec2(.09),1.-u);if(hc.a<1.9)c=mix(c,mix(c,hc.rgb*.92,clamp((c4.a-2.)*1.25+.06,0.,.94)),ed.x*ed.y);break;}
  ls=s;s=s*gr+.12;}}
 if(z<1.){float lq=lin(z);if(uAO>0.){float o=0.,ow=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 u=vUv+vec2(i,j)*uOR*1.4;float k=1./(.02+abs(lin(texture2D(tDepth,u).x)-lq)/lq);o+=texture2D(tO,u).r*k;ow+=k;}c*=mix(vec3(1.),mix(vec3(.10,.07,.12),vec3(1.),o/ow),uAO);}vec3 p=wp(vUv,z),e=p-uCP;float D=length(e);if(p.y<${CB0+70}.){vec3 q=p+uSun*min((${CB0+70}.-p.y)/max(uSun.y,.06),2600.);q.xz+=uTime*vec2(3.2,1.1);float cs=clamp((texture(uN,q*vec3(.0034,.0046,.0034)).r*.75+texture(uN,vec3(q.x*.00085,.37,q.z*.00085)).r*.65-.80+uCov)*3.2,0.,1.);c*=1.-cs*.46*exp(-D*.0011);}e/=D;float f=1.-exp(-D*.00021-pow(D*.00030,2.)),y0=min(p.y,uCP.y);float m=(1.-exp(-D*.0035))*exp(-max(p.y,0.)*.03)*.62*uMist*(1.-uVol*.45);f=clamp(f+m*(1.-f),0.,1.);c=mix(c,sky(normalize(vec3(e.x,max(e.y,.015),e.z)))*.76,f);}
 float l0=lin(z),w=0.;vec4 s=vec4(0.),vv=vec4(0.);for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 u=vUv+vec2(i,j)*uCR;float k=1./(.03+abs(lin(texture2D(tDepth,u).x)-l0)/l0);s+=texture2D(tC,u)*k;if(uVol>.5)vv+=texture2D(tV,u)*k;w+=k;}s/=w;vv/=w;
 c=c*s.a+s.rgb;if(uVol>.5)c=c*vv.a+vv.rgb;if(uUW>0.){float D=z<1.?lin(z):400.;vec3 w=(sky(vec3(0.,1.,0.))*.5+uSunCol*.05)*vec3(.10,.42,.44);c=mix(c*vec3(.55,.95,.95),w,1.-exp(-D*.045));}gl_FragColor=vec4(min(c,vec3(60.)),1.);}`);
const dnM=pass({t:{value:null},p:{value:new THREE.Vector2()},f:{value:0}},`uniform sampler2D t;uniform vec2 p;uniform float f;vec3 s(float x,float y){return min(texture2D(t,vUv+vec2(x,y)*p).rgb,vec3(30.));}
void main(){vec3 c=s(0.,0.)*.125+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125+(s(-2.,0.)+s(2.,0.)+s(0.,-2.)+s(0.,2.))*.0625+(s(-2.,-2.)+s(2.,-2.)+s(-2.,2.)+s(2.,2.))*.03125;if(f>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.9,2.2,l);}gl_FragColor=vec4(c,1.);}`);
const upM=pass({t:{value:null},p:{value:new THREE.Vector2()},k:{value:1}},`uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 c=vec3(0.);for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){float w=(i==0?2.:1.)*(j==0?2.:1.);c+=texture2D(t,vUv+vec2(i,j)*p).rgb*w;}gl_FragColor=vec4(c/16.*k,1.);}`);upM.blending=THREE.AdditiveBlending;upM.transparent=true;upM.blending=THREE.CustomBlending;upM.blendSrc=upM.blendDst=THREE.OneFactor;
const rayM=pass({t:{value:null},s:{value:V()}},`uniform sampler2D t;uniform vec3 s;void main(){vec2 d=(s.xy-vUv)/36.;vec2 u=vUv+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583))));vec3 c=vec3(0.);float w=1.;for(int i=0;i<34;i++){vec3 q=texture2D(t,u).rgb;c+=min(max(q-vec3(1.5,1.,.7),0.),vec3(3.))*w;w*=.95;u+=d;}gl_FragColor=vec4(c/34.*s.z,1.);}`);
const expM=pass({t:{value:null},p:{value:null},k:{value:1}},`uniform sampler2D t,p;uniform float k;void main(){float l=0.;for(int j=0;j<6;j++)for(int i=0;i<8;i++){vec3 c=min(texture2D(t,(vec2(i,j)+.5)/vec2(8.,6.)).rgb,vec3(7.));l+=log(dot(c,vec3(.25,.6,.15))+.02);}gl_FragColor=vec4(mix(texture2D(p,vec2(.5)).r,exp(l/48.),k),0.,0.,1.);}`);let rtE=[0,1].map(()=>new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,depthBuffer:false})),expT=0;
const finM=pass({t:{value:null},b:{value:null},r:{value:null},f:{value:null},s:{value:V()},uTime:U.uTime,uDusk:U.uDusk,uNight:U.uNight,nT:U.nT,uHurt:{value:0},uAs:{value:1},uSpd:{value:0},uBars:{value:0},uE:{value:null},uWet:{value:0},uPx:{value:new THREE.Vector2()},uFlt:{value:0}},`uniform sampler2D t,b,r,f,nT;uniform vec3 s;uniform sampler2D uE;uniform vec2 uPx;uniform float uWet,uFlt;uniform float uTime,uDusk,uNight,uHurt,uAs,uSpd,uBars;
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 u=vUv,q=u-.5;vec3 B=texture2D(b,u).rgb;float ht=clamp(B.r*.5-.25,0.,1.);u+=(texture2D(nT,u*vec2(uAs,1.)*1.6-vec2(0.,uTime*.55)).gb-.5)*.011*ht; // марево
 float dl=0.;if(uWet>.01){for(int k=0;k<2;k++){vec2 g=vUv*vec2(uAs,1.)*(k==0?7.:13.),id=floor(g+vec2(0.,k==0?uTime*.10:0.)),fr=fract(g+vec2(0.,k==0?uTime*.10:0.))-.5;vec2 h=fract(sin(vec2(dot(id,vec2(41.3,289.1)),dot(id,vec2(97.7,53.3))))*4375.5);float lf=fract(uTime*.13+h.x*7.),R=(.10+.16*h.y)*step(.62,h.x)*smoothstep(1.,.7,lf)*smoothstep(0.,.05,lf);vec2 d=fr-(h-.5)*.5;float m=R<.005?0.:1.-smoothstep(R*.55,R,length(d));u-=d*m*.16*uWet/(k==0?7.:13.)*4.;dl+=m;}}
 float ca=dot(q,q)*.0035*(1.+uSpd*2.);vec3 c0=texture2D(t,u).rgb,c=vec3(texture2D(t,u+q*ca).r,c0.g,texture2D(t,u-q*ca).b);{vec3 a=texture2D(t,u+vec2(uPx.x,0.)).rgb,b2=texture2D(t,u-vec2(uPx.x,0.)).rgb,d2=texture2D(t,u+vec2(0.,uPx.y)).rgb,e2=texture2D(t,u-vec2(0.,uPx.y)).rgb;vec3 mn=min(min(a,b2),min(d2,e2)),mx=max(max(a,b2),max(d2,e2));c=clamp(c+(c0-(a+b2+d2+e2)*.25)*.55,min(mn,c0)*.92,max(mx,c0)*1.06);}
 {float dt=smoothstep(.52,.86,texture2D(nT,vUv*vec2(uAs,1.)*.9+.17).a)*.6+smoothstep(.62,.9,texture2D(nT,vUv*vec2(uAs,1.)*2.7).r)*.5;c+=B*dt*.06;c+=dl*.02*uWet;}c+=B*vec3(.085,.055,.045)+texture2D(r,u).rgb*vec3(1.,.50,.24)*.24+texture2D(f,u).rgb*vec3(.62,.62,.95)*.42;
 if(s.z>0.){float oc=smoothstep(1.,6.,texture2D(b,clamp(s.xy,0.,1.)).r)*s.z*step(abs(s.x-.5),.5)*step(abs(s.y-.5),.5);vec2 ax=vec2(uAs,1.),sv=s.xy-.5;
  for(int i=0;i<5;i++){float k=float(i),m=-.35-k*.33+step(2.5,k)*2.1,R=.03+.028*mod(k*1.7,3.);float d=length((u-.5-sv*m)*ax);vec3 gc=i==0?vec3(1.,.5,.2):i==1?vec3(.3,.8,.7):i==2?vec3(.9,.35,.5):vec3(.45,.6,1.);c+=gc*oc*.030*smoothstep(R,R*.86,d)*(.35+.65*smoothstep(R*.5,R,d));}}c*=.90+uDusk*.66+uNight*.32;c*=mix(1.,clamp(.20/(texture2D(uE,vec2(.5)).r+.02),.30,1.62),.80);
 c=aces(c*.86);float l=dot(c,vec3(.2126,.7152,.0722));
 c+=mix(vec3(-.012,.010,.034),vec3(.030,-.004,-.018),smoothstep(.05,.72,l))*smoothstep(0.,.10,l)*1.15; // бирюза в тенях, янтарь в свете
 c=mix(vec3(l),c,1.24);c=mix(c,c*c*(3.-2.*c),.66);
 c*=1.-smoothstep(.32,1.02,length(q*vec2(1.12,1.25))*1.25)*.62;c=mix(c,vec3(.45,.02,.0)*l*2.,uHurt*.45*dot(q,q)*3.);
 if(uFlt>.5){float y=dot(c,vec3(.3,.59,.11));if(uFlt<1.5)c=mix(vec3(y),c,.85)*vec3(1.14,1.0,.82);else if(uFlt<2.5)c=mix(vec3(y),c,.8)*vec3(.84,1.0,1.18);else if(uFlt<3.5)c=vec3(smoothstep(.0,.92,y))*vec3(1.,.985,.96);else if(uFlt<4.5)c=mix(vec3(y),c,1.45);else c=mix(vec3(y),c,.6)*vec3(1.1,1.02,.86)+vec3(.035,.022,.03);}
 c=pow(max(c,0.),vec3(1./2.2));float g=fract(sin(dot(gl_FragCoord.xy+fract(uTime)*91.7,vec2(12.9898,78.233)))*43758.5453);c+=(g-.5)*.030*(1.-l*.6);
 c*=step(uBars,min(vUv.y,1.-vUv.y));gl_FragColor=vec4(c,1.);}`);
function qUi(){NRq();$('gfx').innerHTML=`<span>${LL('Графика','Graphics')}</span>`+[2,1,0,3].map(i=>`<button data-q="${i}" aria-pressed="${q===i}">${PR(QUAL[i].n)}</button>`).join('');$('gfx').querySelectorAll('button').forEach(b=>b.onclick=()=>setQ(+b.dataset.q))}
function resize(){const Q=QUAL[q],pr=Math.min(Math.max(devicePixelRatio||1,Q.mn),Q.pr);renderer.setPixelRatio(pr);renderer.setSize(innerWidth,innerHeight,false);W=Math.max(2,innerWidth*pr|0);Hr=Math.max(2,innerHeight*pr|0);
  for(const r of[rtV,rtA,rtB,rtC,rtR,rtO,rtL,rtF,...BM])r?.dispose();rtA=new THREE.WebGLRenderTarget(W,Hr,{type:THREE.HalfFloatType,samples:Q.aa});rtA.depthTexture=new THREE.DepthTexture(W,Hr,THREE.UnsignedIntType);rtB=new THREE.WebGLRenderTarget(W,Hr,hf);const cw=W/Q.cs|0,ch=Hr/Q.cs|0;rtC=new THREE.WebGLRenderTarget(cw,ch,hf);rtV=new THREE.WebGLRenderTarget(cw,ch,hf);airM.uniforms.uSteps.value=Math.max(1,Q.vs);compM.uniforms.uVol.value=Q.vs?1:0;compM.uniforms.uSR.value=Q.sr;rtR=new THREE.WebGLRenderTarget(W>>2,Hr>>2,hf);
  rtO=new THREE.WebGLRenderTarget(W>>1,Hr>>1,hf);rtL=new THREE.WebGLRenderTarget(W,Hr,hf);rtF=new THREE.WebGLRenderTarget(W>>3,Hr>>3,hf);aoM.uniforms.uA.value=W/Hr;lensM.uniforms.uA.value=W/Hr;compM.uniforms.uOR.value.set(2/W,2/Hr);
  BM=[];for(let i=1;i<7;i++)BM.push(new THREE.WebGLRenderTarget(Math.max(2,W>>i),Math.max(2,Hr>>i),hf));
  PU.tDepth.value=rtA.depthTexture;PU.uRes.value.set(W,Hr);compM.uniforms.uCR.value.set(1/cw,1/ch);cloudM.uniforms.uSteps.value=Q.st;finM.uniforms.uAs.value=W/Hr;cam.aspect=W/Hr;cam.updateProjectionMatrix();
  if(sun.shadow.mapSize.x!==Q.sh){sun.shadow.mapSize.set(Q.sh,Q.sh);sun.shadow.map?.dispose();sun.shadow.map=null}qUi()}
addEventListener('resize',resize);renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();mode='pause';$('menu').hidden=false;$('hud').hidden=true;$('mt').textContent=LL('Не хватило памяти','Out of memory');$('mp').textContent=LL('Телефон остановил графику. Закрой другие вкладки и обнови страницу.','The device stopped the graphics. Close other tabs and refresh the page.');$('btns').hidden=true});
const sp=V(),VP=new THREE.Matrix4(),prevVP=new THREE.Matrix4(),prevC=V(1e6,0,0),lens={dof:0,foc:25,near:40,mb:0};let cut=true;
function draw(){cam.updateMatrixWorld();U.uCam.value.copy(cam.position);skyM.position.copy(cam.position);RU.uCP.value.copy(cam.position);RU.uIV.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);sea.position.set(cam.position.x,0,cam.position.z);
  renderer.setRenderTarget(rtA);renderer.clear();renderer.render(scene,cam);run(cloudM,rtC);if(QUAL[q].vs&&sun.shadow.map){const v=airM.uniforms;v.tSh.value=sun.shadow.map.texture;v.uSM.value.copy(sun.shadow.matrix);v.uSR_.value=sun.shadow.camera.right;run(airM,rtV);compM.uniforms.tV.value=rtV.texture}compM.uniforms.uVP.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);if(QUAL[q].aa){aoM.uniforms.uPj.value=cam.projectionMatrix.elements[5];run(aoM,rtO);compM.uniforms.tO.value=rtO.texture}compM.uniforms.uAO.value=QUAL[q].ao;compM.uniforms.tS.value=rtA.texture;compM.uniforms.tC.value=rtC.texture;run(compM,rtB);
  renderer.setRenderTarget(rtB);renderer.render(pScene,cam);
  let src=rtB;BM.forEach((m,i)=>{dnM.uniforms.t.value=src.texture;dnM.uniforms.p.value.set(1/src.width,1/src.height);dnM.uniforms.f.value=i?0:1;run(dnM,m);src=m});for(let i=BM.length-1;i>0;i--){upM.uniforms.t.value=BM[i].texture;upM.uniforms.p.value.set(1/BM[i].width,1/BM[i].height);upM.uniforms.k.value=1;run(upM,BM[i-1])}
  sp.copy(U.uSun.value).multiplyScalar(3000).add(cam.position).project(cam);const vis=U.uSun.value.dot(cam.getWorldDirection(T1))>0?ss(1.9,.8,Math.max(Math.abs(sp.x),Math.abs(sp.y)))*ss(-.05,.02,U.uSun.value.y):0;rayM.uniforms.t.value=rtB.texture;rayM.uniforms.s.value.set(sp.x*.5+.5,sp.y*.5+.5,vis);run(rayM,rtR);
  flrM.uniforms.t.value=BM[2].texture;run(flrM,rtF);const LU=lensM.uniforms;VP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);if(cut||prevC.distanceTo(cam.position)>9)LU.uPV.value.copy(VP);else LU.uPV.value.copy(prevVP);prevVP.copy(VP);prevC.copy(cam.position);cut=false;LU.uDof.value=lens.dof;LU.uFoc.value=lens.foc;LU.uNear.value=lens.near;LU.uMB.value=CALM?0:lens.mb;
  let out=rtB;if(q!==2||lens.dof>.004){LU.tS.value=rtB.texture;run(lensM,rtL);out=rtL}{expM.uniforms.t.value=rtB.texture;expM.uniforms.p.value=rtE[expT].texture;expM.uniforms.k.value=cut?1:.035;expT^=1;run(expM,rtE[expT]);finM.uniforms.uE.value=rtE[expT].texture;finM.uniforms.uPx.value.set(1/W,1/Hr)}finM.uniforms.f.value=rtF.texture;finM.uniforms.s.value.set(sp.x*.5+.5,sp.y*.5+.5,vis);finM.uniforms.t.value=out.texture;finM.uniforms.b.value=BM[0].texture;finM.uniforms.r.value=rtR.texture;run(finM,null)}
/* ───────── звук: всё синтезируется ───────── */
let volS=.7,volM=.7,mute=false;try{const q=k=>localStorage.getItem(k),n=(v,d)=>v===null||!(+v>=0&&+v<=1)?d:+v;volS=n(q('dragon-vs'),.7);volM=n(q('dragon-vm'),q('dragon-mus')==='0'?0:.7)}catch{}
const vg=v=>mute||v<=0?0:.7*Math.pow(v/.7,1.6);
let AC,snd=volS>0,mast,wN,wF,fN,fF,pad;
function audio(){if(AC){AC.resume?.();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C();mast=AC.createGain();mast.gain.value=vg(volS);const cp=audio.cp=AC.createDynamicsCompressor();audio.ac=AC;mast.connect(cp).connect(AC.destination);
  const b=AC.createBuffer(1,AC.sampleRate*3,AC.sampleRate),d=b.getChannelData(0);let z=0;for(let i=0;i<d.length;i++){z=z*.97+(Math.random()*2-1)*.12;d[i]=z*1.7+(Math.random()*2-1)*.12}audio.b=b;
  const lp=(t,f,Q=.7)=>{const s=AC.createBufferSource();s.buffer=b;s.loop=true;const l=AC.createBiquadFilter();l.type=t;l.frequency.value=f;l.Q.value=Q;const g=AC.createGain();g.gain.value=0;s.connect(l).connect(g).connect(mast);s.start(0,Math.random()*2);return[g,l]};
  [wN,wF]=lp('bandpass',400,.5);[rnN,rnF]=lp('highpass',2600,.4);[fN,fF]=lp('lowpass',700,.6);
  pad=AC.createGain();pad.gain.value=.022;const pf=AC.createBiquadFilter();pf.type='lowpass';pf.frequency.value=520;pad.connect(pf).connect(mast);audio.o=[73.4,110,146.8,174.6,220].map((f,i)=>{const o=AC.createOscillator();o.type=i<2?'sawtooth':'triangle';o.frequency.value=f;o.detune.value=(i-2)*4;const g=AC.createGain();g.gain.value=.35;o.connect(g).connect(pad);o.start();return o})}
function thump(f0,f1,dur,vol,noise=0,ff=900){if(!AC||!snd)return;const t=AC.currentTime,g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);g.connect(mast);if(f0){const o=AC.createOscillator();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);o.connect(g);o.start();o.stop(t+dur)}if(noise){const s=AC.createBufferSource();s.buffer=audio.b;const l=AC.createBiquadFilter();l.type='lowpass';l.frequency.setValueAtTime(ff,t);l.frequency.exponentialRampToValueAtTime(90,t+dur);const n=AC.createGain();n.gain.value=noise;s.connect(l).connect(n).connect(g);s.start(t,Math.random()*2);s.stop(t+dur)}}
function chime(){if(!AC||!snd)return;[293.7,440,587.3,880].forEach((f,i)=>{const t=AC.currentTime+i*.09,o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+1.6);o.connect(g).connect(mast);o.start(t);o.stop(t+1.7)})}
/* ───────── музыка: партитура играется синтезаторами, темы сменяются на границе такта ───────── */
let MB=null,MV=null,mT=0,mI=0,mS='calm';
const hz=n=>440*Math.pow(2,(n-69)/12);
const TH={ // аккорды: [бас, ноты], мелодия: [доля/16, нота, длина]
 calm:{bpm:82,ch:[[38,[62,65,69]],[34,[58,62,65]],[41,[60,65,69]],[36,[60,64,67]]],me:[[0,74,8],[8,77,4],[12,76,4],[16,74,12],[28,70,4],[32,72,8],[40,69,8],[48,67,6],[54,69,2],[56,64,8]]},
 night:{bpm:70,ch:[[38,[62,65,69]],[43,[58,62,67]],[34,[58,62,65]],[45,[57,61,64]]],me:[[0,69,12],[12,74,4],[16,70,16],[32,65,8],[40,69,8],[48,73,6],[54,76,10]]},
 battle:{bpm:122,ch:[[38,[62,65,69]],[38,[62,65,69]],[34,[58,62,65]],[36,[60,64,67]]],me:[[0,62,6],[6,65,2],[8,69,8],[16,67,4],[20,65,4],[24,64,8],[32,65,6],[38,62,2],[40,70,8],[48,69,4],[52,67,4],[56,64,8]]},
 boss:{bpm:142,ch:[[38,[62,65,69]],[39,[63,67,70]],[43,[62,67,70]],[45,[61,64,69]]],me:[[0,62,4],[4,63,4],[8,62,6],[14,69,2],[16,67,8],[24,63,8],[32,62,4],[36,65,4],[40,70,8],[48,69,12],[60,61,4]]}};
function mInit(){MB=AC.createGain();MB.gain.value=AC===audio.ac?vg(volM):1;MB.connect(AC===audio.ac?audio.cp:mast);MV=AC.createConvolver();const n=AC.sampleRate*2.4|0,b=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)}MV.buffer=b;const w=AC.createGain();w.gain.value=.55;MV.connect(w).connect(MB);mI=0;mT=AC.currentTime+.1}
function voice(t,n,len,v,{type='sawtooth',lp=1400,at=.02,rel=.12,det=7,wet=.5,q=.7,vib=0}={}){const g=AC.createGain(),f=AC.createBiquadFilter();f.type='lowpass';f.Q.value=q;f.frequency.setValueAtTime(lp*.45,t);f.frequency.linearRampToValueAtTime(lp,t+Math.min(at*2,len));f.frequency.linearRampToValueAtTime(lp*.6,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.setValueAtTime(v,t+Math.max(at,len-rel*.3));g.gain.linearRampToValueAtTime(0,t+len+rel);f.connect(g);g.connect(MB);if(wet){const s=AC.createGain();s.gain.value=wet;g.connect(s).connect(MV)}
  for(const d of det?[-det,det]:[0]){const o=AC.createOscillator();o.type=type;o.frequency.value=hz(n);o.detune.value=d;if(vib){const l=AC.createOscillator(),a=AC.createGain();l.frequency.value=5.2;a.gain.value=vib;l.connect(a).connect(o.detune);l.start(t);l.stop(t+len+rel)}o.connect(f);o.start(t);o.stop(t+len+rel+.02)}}
function drum(t,v,f0=96,f1=40,len=.38,nz=.5,ff=700){const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+len);g.connect(MB);const w=AC.createGain();w.gain.value=.35;g.connect(w).connect(MV);if(f0){const o=AC.createOscillator();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len*.6);o.connect(g);o.start(t);o.stop(t+len)}if(nz){const s=AC.createBufferSource(),l=AC.createBiquadFilter(),q=AC.createGain();s.buffer=audio.b;l.type=ff>1500?'highpass':'lowpass';l.frequency.value=ff;q.gain.value=nz;s.connect(l).connect(q).connect(g);s.start(t,Math.random()*2);s.stop(t+len)}}
function mStep(t,i,T,S,s6){const bar=fl(i/16)%4,b=i%16,[ba,ch]=T.ch[bar],hot=S==='battle'||S==='boss',rep=fl(i/64)%4;
  if(b===0)for(const n of ch)voice(t,n-12,s6*15,hot?.016:.024,{lp:hot?700:560,at:s6*(hot?1:4),rel:.5,wet:.9});
  if(!hot){if(b%2===0){const a=[0,1,2,1,3,2,1,2][b/2];voice(t,a===3?ch[0]+12:ch[a],s6*1.6,.030,{type:'triangle',lp:2600,at:.006,rel:.35,det:0,wet:.9})}if(b===0)voice(t,ba,s6*14,.050,{type:'triangle',lp:300,at:.08,det:0,rel:.4});if(b===0&&bar%2===0)drum(t,.12,70,34,.7,.2,240)}
  else{const bo=S==='boss';if([0,3,6,8,11,14].includes(b))voice(t,ba+(b===14?12:0),s6*1.3,.085,{lp:bo?520:420,at:.006,rel:.06,q:3,wet:.15});
    {const p=bo?[0,1,2,1,0,2,1,2]:[0,2,1,2],n=ch[p[b%p.length]]+(b%8===7?12:0);voice(t,n,s6*.75,b%4===0?.030:.019,{lp:bo?2500:1900,at:.004,rel:.05,wet:.35})}
    const D0=bo?{0:1,3:.6,6:.8,8:1,10:.55,12:.85,14:.7}:{0:1,6:.65,8:.85,11:.45,14:.6};if(D0[b])drum(t,.34*D0[b],b===0||b===8?100:140,b===0||b===8?40:62,.4,.5);if(b===4||b===12)drum(t,.13,0,0,.16,1,2200);if(bo||b%2===0)drum(t,b%4===2?.035:.018,0,0,.05,1,6000);
    if(bar===3&&b>11)drum(t,.12+.05*(b-12),180-14*(b-12),80,.2,.5);if(i%64===0)drum(t,.20,60,28,1.8,1,1200);
    if(bo&&b===0)for(const n of ch)voice(t,n+12,s6*14,.010,{lp:1100,at:.12,rel:.4,q:5,wet:1,vib:9})}
  if(rep!==3||!hot)for(const[m,n,l]of T.me)if(m===i%64){if(hot)voice(t,n+(rep===2?12:0),s6*l*.92,.052,{lp:rep===2?2300:1500,at:.03,rel:.14,det:9,wet:.6});else if(rep%2===0||S==='night')voice(t,n,s6*l,.036,{type:'sine',lp:3000,at:.07,rel:.3,det:4,vib:10,wet:1})}}
const CH4=[[73.4,110,146.8,174.6,220],[58.3,116.5,146.8,174.6,233.1],[87.3,130.8,174.6,220,261.6],[65.4,98,130.8,164.8,196]];