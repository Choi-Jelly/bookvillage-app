// ---------- 마을 사진: 인스타그램 스토리에 꽉 차는 세로 사진(9:16) ----------
// 카메라 단추를 누르면 화면 가득 사진이 뜨고, 한 손가락으로 끌면 돌려 보고 눕혀 보며, 두 손가락으로 벌리거나 옮겨 가까이 담습니다. 보이는 그대로 저장됩니다.
// 이 파일은 index.html의 본문보다 먼저 읽히고, index.html의 함수는 불릴 때 찾아 씁니다.
// 큰 그림을 한 번에 그리면 휴대폰 메모리가 모자랄 수 있어 작은 조각으로 나누어 그린 뒤 이어 붙입니다
const SNAP={w:2160,h:3840,tw:1080,th:960};
let snapOn=false; // 사진 창이 떠 있는 동안 index.html이 마을을 그리거나 크기를 바꾸지 않습니다
let snapS=null,snapZ=null,snapV=0,snapQ=0,snapF=null,snapU='',snapT=0,snapN=0;
// 사진에 꼭 들어가야 하는 자리: 마을 둘레와, 땅을 2칸씩 나눈 곳마다 가장 높은 지붕
function snapPts(all){const P=[],top=new Map(),w=new THREE.Vector3(),L=all?spots.filter(s=>s.v&&(s.v.bs.length||s.v.l)):[];
for(const s of L){P.push([s.x,7,s.z]);for(const p of s.v.O)P.push([s.x+p[0]*1.04,0,s.z+p[1]*1.04])}if(all)for(let i=0;i<16;i++)P.push([LIBP[0]+Math.sin(i*.3927)*(LIBR+1),0,LIBP[1]+Math.cos(i*.3927)*(LIBR+1)]);
// 한 마을은 집이 모인 곳에 가까이 다가갑니다
let q=4.5;if(!all)for(const s of spots)if(s.b){q=Math.max(q,Math.hypot(s.x-mid[0],s.z-mid[1])+1.6);P.push([s.x,0,s.z])}
const near=(x,z)=>all?L.some(s=>inPoly(s.v.O,x-s.x,z-s.z))||Math.hypot(x-LIBP[0],z-LIBP[1])<LIBR:Math.hypot(x-mid[0],z-mid[1])<q;
scene.updateMatrixWorld(true);world.traverseVisible(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.geometry.attributes.position)return;const p=o.geometry.attributes.position,n=p.count,st=n>3000?3:1;for(let i=0;i<n;i+=st){w.set(p.getX(i),p.getY(i),p.getZ(i)).applyMatrix4(o.matrixWorld);if(w.y<.4||w.y>40)continue;const k=Math.round(w.x/2)+','+Math.round(w.z/2),q=top.get(k);if((!q||q[1]<w.y)&&(q||near(w.x,w.z)))top.set(k,[w.x,w.y,w.z])}});P.push(...top.values());return P}
// 카메라 자리 고르기: 집이 되도록 크고 고르게 나오는 자리를 찾습니다. 땅은 굽히지 않고, 지평선이 멀면 마을 바로 뒤를 안개로 하늘과 잇습니다(hz)
function snapSeat(P){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[2]);z1=Math.max(z1,p[2])}const cx=(x0+x1)/2,cz=(z0+z1)/2;let R0=6;for(const p of P)R0=Math.max(R0,Math.hypot(p[0]-cx,p[2]-cz));let best=null;
for(let ai=-8;ai<=8;ai++){const az=.25+ai*.17,ca=Math.cos(az),sa=Math.sin(az),Q=P.map(p=>{const X=p[0]-cx,Z=p[2]-cz;return[X*ca-Z*sa,p[1],X*sa+Z*ca]});
for(const el of[.36,.44,.52,.6,.7,.8,.92])for(const f of[1.5,1.8,2.2,2.8]){const d=R0*f,ce=Math.cos(el),se=Math.sin(el),see=(g,y)=>{const q=d-(g*ce+y*se);return q<d*.16?null:[(y*ce-g*se)/q,q]};
let l=9,r=-9,b=9,t=-9,far=0,bad=false,sum=0;for(const q of Q){const v=see(q[2],q[1]);if(!v){bad=true;break}const a=q[0]/v[1];l=Math.min(l,a);r=Math.max(r,a);b=Math.min(b,v[0]);t=Math.max(t,v[0]);far=Math.max(far,v[1]);sum+=1/v[1]}if(bad)continue;
{const asp=SNAP.w/SNAP.h,h=Math.max((r-l)*1.05/asp,(t-.02-b)*1.42),c=(t-b)/h,low=h*Math.min(.16,Math.max(.05,(.75-c)*.6)),hz=Math.min(se/ce,t+h*.09),sky=(b-low+h-hz)/h;if(h>1.6)continue;
const s=(.6/far+.4*sum/P.length)*R0/h*(.45+.55*Math.min(1,c/.62))*(1-Math.abs(ai)*.015)*(1-Math.max(0,sky-.34)*2.2);if(!best||s>best.s)best={s,az,el,d,cx,cz,asp,R0,h}}}}
return best}
// 하늘: 때와 날씨에 맞춘 색, 해나 달, 구름, 멀리 보이는 언덕
function snapSky(x,W,H,hy,haze){const n=env.night,dusk=env.p==='노을',dull=env.w!=='맑음',hex2=c=>hex(c),sk=num(env.sky),g=x.createLinearGradient(0,0,0,hy);g.addColorStop(0,hex2(blend(sk,n?0x050a22:dusk?0x8a6fc4:0x3f9be0,n?.35:dull?.12:dusk?.5:.38)));g.addColorStop(1,hex2(blend(sk,n?0x3a4a7a:dusk?0xffd9a0:0xffffff,n?.3:.6)));x.fillStyle=g;x.fillRect(0,0,W,H);
let q=7;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
if(n&&!dull)for(let i=0;i<110;i++){x.globalAlpha=.3+rnd()*.7;x.fillStyle='#fff';x.beginPath();x.arc(rnd()*W,rnd()*hy*.9,W*(.0006+rnd()*.0012),0,7);x.fill()}x.globalAlpha=1;
if(!dull){const X=W*.87,Y=Math.min(hy*.3,W*.14),r=W*.045,k=x.createRadialGradient(X,Y,r*.8,X,Y,r*4);k.addColorStop(0,n?'rgba(230,236,255,.5)':'rgba(255,243,190,.85)');k.addColorStop(1,'rgba(255,243,190,0)');x.fillStyle=k;x.fillRect(X-r*4,Y-r*4,r*8,r*8);x.fillStyle=n?'#f3f1de':'#fff6cf';x.beginPath();x.arc(X,Y,r,0,7);x.fill()}
const puff=(X,Y,s)=>{x.beginPath();for(const [a,b,c] of[[-1.3,.1,.55],[-.6,-.2,.75],[.15,-.45,.95],[.95,-.1,.7],[1.55,.15,.45]]){x.moveTo(X+(a+c)*s,Y+b*s);x.arc(X+a*s,Y+b*s,c*s,0,7)}x.rect(X-1.4*s,Y,3*s,.58*s);x.fill()};x.fillStyle=n?'rgba(170,185,225,.16)':'rgba(255,255,255,.82)';for(const [a,b,c] of[[.1,.3,.042],[.68,.16,.03],[.93,.68,.046],[.33,.84,.03]])puff(a*W,b*hy,c*W);
[[.055,.42,2.1,.4],[.032,.7,3.7,2]].forEach(([h,m,k,o])=>{x.fillStyle=hex2(blend(blend(sk,0xffffff,n?0:.25),haze,m));x.beginPath();x.moveTo(0,H);for(let i=0;i<=60;i++){const a=i/60;x.lineTo(a*W,hy-W*h*(.62+.38*Math.sin(a*6.28*k*.5+o)+.16*Math.sin(a*6.28*k*1.3+o*2)))}x.lineTo(W,H);x.fill()})}
// ---------- 찍을 준비와 정리 ----------
// 마을을 사진용으로 바꿔 둡니다: 말풍선과 구름 그림자와 문장 팻말과 놀이 물건은 빼고, 사람은 모두 보이게
function snapSet(all){const S0=snapS,back=[],off=o=>{if(o&&o.visible){o.visible=false;back.push(()=>o.visible=true)}};if(S0)S0.back.forEach(f=>f());snapOn=false;houseWork(true);if(BL.new.length){BL.t=9;blTick(0)}pan=[0,0];zoom=1;if(findG)off(findG.g);off(PL.box?.g);PL.coins.forEach(o=>off(o.m));
const P=snapPts(all),S=snapSeat(P),r0=reach;angle=S.az;reach=Math.max(reach,66);wilds();reach=r0;render();snapOn=true;
for(const a of actors){a.g.visible=true;const q=a.g.userData.kay,sh=a.g.userData.sh;if(q){far1(a,actors.length>16?1:0);if(q.faceOn!==true){q.faceOn=true;for(const n in q.faces)q.faces[n].visible=n===q.fe}}if(sh)sh.visible=true}
if(hero)off(hero.tag);clouds.forEach(c=>off(c.g));const Qs=signs.filter(g=>g.position.y<1&&g.visible);Qs.forEach(off);
S.cut=snapW&&snapW.cut;S.quote=Qs;
S.poles=signs.filter(g=>g.visible).map(g=>{const e=g.children[0],r=e.rotation.x,ry=g.rotation.y,r0=r,{x,y,z}=g.position;back.push(()=>{g.scale.setScalar(1);g.position.set(x,y,z);g.rotation.y=ry;e.rotation.x=r});return{g,e,x,y,z,r0}});
// 밤에 불빛이 번질 집들
S.lit=!env.night?[]:(all?spots.flatMap(s=>s.v?s.v.rows.map(q=>{const a=lotAt(s.v.g,q[1]);return[s.x+a[0]*CS,.4,s.z+a[1]*CS,q[0]]}):[]):spots.filter(s=>s.b).map(s=>[s.x,.6,s.z,s.b])).filter(p=>(p[3].status||'완독')==='완독');
snapS=Object.assign(S,{all,back,world,P})}
function snapOff(){if(snapS)snapS.back.forEach(f=>f());snapS=null;snapOn=false}
// ---------- 보는 각도 ----------
// snapZ: x와 z0은 바라보는 땅, az는 도는 각도, el은 내려다보는 각도, z는 가까운 정도(1이면 마을이 한 장에 꽉 참)
// Z.L이 있으면 '보던 화면': 마을 화면에서 보던 카메라 그대로(h 화면 높이, d 거리, y 바라보는 높이)이고, 팻말과 색과 안개도 화면과 같으며 글자를 적지 않습니다
// 멀리서는 돌리는 대로 마을이 꽉 차게 맞추고, 가까이 가면 산책할 때처럼 앞뒤가 깊은 화면이 됩니다
function snapEye(Z){const S=snapS,ce=Math.cos(Z.el),se=Math.sin(Z.el),ca=Math.cos(Z.az),sa=Math.sin(Z.az),asp=S.asp,mix=(a,b,k)=>a+(b-a)*k;if(Z.L){const {h,y}=Z.L,d=Z.L.d/Z.z;cam.position.set(Z.x+sa*ce*d,y+se*d,Z.y+ca*ce*d);cam.lookAt(Z.x,y,Z.y);cam.updateMatrixWorld(true);return{h,d,k:1,w:h*d,l:-h*asp/2,b:-h/2,hz:se/ce,fog:0,eye:cam.matrixWorldInverse.clone()}}let l=9,r=-9,b=9,t=-9;
for(const p of S.P){const X=p[0]-S.cx,Y=p[1],V=p[2]-S.cz,g=X*sa+V*ca,q=S.d-(g*ce+Y*se);if(q<S.d*.16)continue;const a=(X*ca-V*sa)/q,v=(Y*ce-g*se)/q;l=Math.min(l,a);r=Math.max(r,a);b=Math.min(b,v);t=Math.max(t,v)}
const hf=Math.min(1.7,Math.max((r-l)*1.05/asp,(t-.02-b)*1.42)),c=(t-b)/hf,low=hf*Math.min(.16,Math.max(.05,(.75-c)*.6)),k=Math.max(0,Math.min(1,Math.log(Z.z)/1.1)),h=mix(hf,Math.min(hf,.8),k),w=S.d*hf/Z.z,d=w/h,ty=.95*k,
E={h,d,k,w,l:mix((l+r)/2,0,k)-h*asp/2,b:mix((b-low)/hf,-.4,k)*h};
cam.position.set(Z.x+sa*ce*d,ty+se*d,Z.y+ca*ce*d);cam.lookAt(Z.x,ty,Z.y);cam.updateMatrixWorld(true);E.eye=cam.matrixWorldInverse.clone();
// 마을 뒤로 지평선이 보이지 않는 각도에서는 마을 꼭대기 바로 위를 하늘로 잇습니다
const m=E.eye.elements;let T=-9;for(const p of S.P){const q=-(m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]);if(q>d*.16)T=Math.max(T,(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/q)}E.hz=mix(Math.min(se/ce,T+h*.09),se/ce,Math.min(1,k*1.4));E.fog=Math.max(0,Math.min(1,(se/ce-E.hz)/h*12));return E}
// 바라보는 곳과 배율을 넘치지 않게 다듬습니다
function snapFix(Z){const S=snapS;if(Z.L){const q=Z.L,x=Z.x-S.cx,y=Z.y-S.cz,l=Math.hypot(x,y),R=Math.max(S.R0*1.2,q.r);Z.el=Math.max(.13,Math.min(1.35,Z.el));Z.z=Math.max(Math.min(1,q.d/(S.d*1.3)),Math.min(Math.max(1,q.d/4),Z.z));if(l>R){Z.x=S.cx+x*R/l;Z.y=S.cz+y*R/l}return Z}Z.el=Math.max(.13,Math.min(1.35,Z.el));Z.z=Math.max(1,Math.min(Math.max(2,S.d*S.h/3),Z.z));const R=S.R0*Math.min(1,(Z.z-1)*1.5),x=Z.x-S.cx,y=Z.y-S.cz,l=Math.hypot(x,y);if(l>R){Z.x=S.cx+x*R/l;Z.y=S.cz+y*R/l}return Z}
// 골라 쓰는 각도 넷. '보던 화면'은 카메라 단추를 누르기 바로 전의 화면입니다. 산책 눈높이는 '나'를 따라가고, 앞을 가리는 집이 없는 쪽에서 봅니다
function snapLook(k){const S=snapS,top={z:1,x:S.cx,y:S.cz,az:S.az,el:S.el};if(k==='위')return top;if(k==='화면'){const q=snapW.eye;return{z:1,x:q.x,y:q.z,az:q.az,el:q.el,L:{h:Math.max(q.h,q.h*q.a/S.asp),d:q.d,y:q.y,r:Math.hypot(q.x-S.cx,q.z-S.cz)}}}
if(k==='비스듬'){let best=null;for(let i=0;i<24;i++){const Z={...top,z:1.08,az:S.az+i*.2618,el:.46},w=snapEye(Z).w*(1+.04*Math.min(i,24-i)/12);if(!best||w<best[0])best=[w,Z]}return best[1]}
const a=(me||hero)?.g,p=a?a.position:{x:S.all?LIBP[0]:mid[0],z:S.all?LIBP[1]+LIBR:mid[1]},w=S.all?9:7,Z={z:S.d*S.h/w,x:p.x,y:p.z,az:me&&snapW?snapW.angle:S.az,el:.34},d=w/.8,from=new THREE.Vector3(p.x,.8,p.z),ray=new THREE.Raycaster();ray.camera=cam;
for(const o of[0,.3,-.3,.6,-.6,.95,-.95,1.4,-1.4,2,-2,2.6,-2.6,3.1]){const az=Z.az+o,v=new THREE.Vector3(Math.sin(az)*Math.cos(Z.el),Math.sin(Z.el),Math.cos(az)*Math.cos(Z.el));ray.set(from,v);ray.near=.9;ray.far=d+1;if(!ray.intersectObject(world,true).some(h=>h.object.visible&&!h.object.isSprite)){Z.az=az;break}}return Z}
// ---------- 한 장 그리기 ----------
// 손을 움직이는 동안은 작게(q), 멈추면 크게 다시 그립니다
function snapDraw(Z,q=1){if(snapS.world!==world)snapSet(snapS.all);const S={...snapS,...snapEye(Z)},all=S.all,W=Math.round(SNAP.w*q),H=Math.round(SNAP.h*q),h=S.h,w=h*S.asp,l=S.l,t=S.b+h,k=H/h,d=S.d,near=S.k,L=Z.L;snapS.w=S.w;
// 둘레의 나무와 풀은 보던 화면이면 보던 자리에, 아니면 마을 가운데에 맞춰 심습니다
if(snapS.wl!==!!L){snapS.wl=!!L;const r0=reach,p0=pan;reach=Math.max(reach,66);pan=L?snapW.pan:[0,0];wilds();reach=r0;pan=p0}S.quote.forEach(g=>{g.visible=!!L;g.rotation.y=Z.az});L&&S.cut?CUT.value.copy(S.cut):CUT.value.w=0;
if(L)for(const p of S.poles){p.g.scale.setScalar(1);p.g.position.set(p.x,p.y,p.z);p.g.rotation.y=Z.az;p.e.rotation.x=p.r0}else
// 마을 이름 팻말은 멀리 있어도 읽히게 키우고, 카메라 쪽으로 눕힙니다. 화면 옆으로 잘리지 않게 조금 옮깁니다
{const v=new THREE.Vector3(),n=S.poles.length,tw=n>12?.15:n>6?.17:.2,ca=Math.cos(Z.az),sa=Math.sin(Z.az);for(const p of S.poles){v.set(p.x,p.y,p.z).applyMatrix4(S.eye);const u=v.x/-v.z,e=w*(tw/2+.02),s=Math.max(.55,Math.min(4.5,tw*w*Math.max(.1,-v.z)/3.4)),m=near<.1&&v.z<0?(Math.max(l+e,Math.min(l+w-e,u))-u)*-v.z:0;p.g.scale.setScalar(s);p.g.position.set(p.x+m*ca,p.y+(s-1)*.55,p.z-m*sa);p.g.rotation.y=Z.az;p.e.rotation.x=-Z.el*.75}}
if(q===1){const c=cam.position;actors.map(a=>[a,a.g.position.distanceToSquared(c)]).sort((a,b)=>a[1]-b[1]).forEach(([a],i)=>a.g.userData.kay&&far1(a,i<14?0:1))}if(drops){drops.m.position.x=Z.x;drops.m.position.z=Z.y;drops.m.rotation.y=Z.az}
const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),haze=L?scene.fog.color.getHex():blend(groundColor(),num(env.sky),env.night?.35:.42);snapSky(x,W,H,(t-S.hz)*k,haze);
const fog=scene.fog;try{const far=Math.max(d,S.R0*near);if(!L)scene.fog=new THREE.Fog(hex(haze),far*1.25,far*3.2);const TW=Math.min(W,SNAP.tw),C=$('c');if(C.width!==TW||C.height!==SNAP.th){R.setPixelRatio(1);R.setSize(TW,SNAP.th,false)}const n=L?Math.max(.1,d*.03):d*(.14-.09*near),f=1200;
for(let Y=0;Y<H;Y+=SNAP.th)for(let X=0;X<W;X+=TW){cam.projectionMatrix.makePerspective((l+X/k)*n,(l+(X+TW)/k)*n,(t-Y/k)*n,(t-(Y+SNAP.th)/k)*n,n,f);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();R.render(scene,cam);x.drawImage($('c'),X,Y)}}finally{scene.fog=fog}
// 지평선이 화면 밖인 각도에서는 마을 뒤의 땅이 안개에 싸여 하늘로 이어집니다. 지평선이 보이면 높은 지붕을 가리지 않게 그대로 둡니다. 하늘은 부드러워 반 크기로 그려 메모리를 아낍니다
if(S.fog){const m=document.createElement('canvas'),w2=m.width=W>>1,h2=m.height=H>>1,y=m.getContext('2d'),Y=v=>(t-v)*h2/h;snapSky(y,w2,h2,Y(S.hz),haze);y.globalCompositeOperation='destination-in';const g=y.createLinearGradient(0,Y(S.hz+S.h*.05),0,Y(S.hz-S.h*.05));g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');y.fillStyle=g;y.fillRect(0,0,w2,h2);x.globalAlpha=S.fog;x.drawImage(m,0,0,W,H);x.globalAlpha=1;m.width=m.height=0}
if(L)return c;
// 밤에는 집마다 창가 불빛이 번집니다
if(env.night){x.save();x.globalCompositeOperation='lighter';x.globalAlpha=.1;x.drawImage(c,0,0);x.globalAlpha=1;const v=new THREE.Vector3();for(const p of S.lit){v.set(p[0],p[1],p[2]).applyMatrix4(S.eye);const X=(v.x/-v.z-l)*k,Y=(t-v.y/-v.z)*k,r=k/-v.z*(all?1.1:1.7);if(X<-r||X>W+r||Y<-r||Y>H+r)continue;const G=x.createRadialGradient(X,Y,0,X,Y,r);G.addColorStop(0,'rgba(255,196,96,.42)');G.addColorStop(.4,'rgba(255,160,70,.15)');G.addColorStop(1,'rgba(255,140,50,0)');x.fillStyle=G;x.fillRect(X-r,Y-r,r*2,r*2)}x.restore()}
// 색을 조금 깊게 하고, 가장자리는 살짝 어둡게
x.save();if(env.night)x.globalAlpha=.35;x.globalCompositeOperation='soft-light';let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(255,246,220,.25)');g.addColorStop(.45,'rgba(255,214,150,.22)');g.addColorStop(1,'rgba(20,60,50,.42)');x.fillStyle=g;x.fillRect(0,0,W,H);g=x.createRadialGradient(W/2,H*.5,W*.55,W/2,H*.5,W*1.15);g.addColorStop(0,'rgba(20,45,45,0)');g.addColorStop(1,'rgba(20,45,45,.45)');x.fillStyle=g;x.fillRect(0,0,W,H);x.restore();
// 마을 이름과 책 수와 날짜. 스토리 화면의 위아래 단추에 가리지 않는 높이에 두고, 확대하면 아래로 작게 옮깁니다
const N=all?names.reduce((a,g)=>a+inG(g).length,0):inG(pick).length,nm=(visit?visit.name:cfg.name)||'책마을',D=new Date(),day=`${D.getFullYear()}. ${D.getMonth()+1}. ${D.getDate()}.`,sub=LT(all?`책 ${N}권`:`${pick} 마을 · 책 ${N}권`)+'  ·  '+day,ft='"책마을 제목",sans-serif',big=Z.z<1.3,ink=big&&!env.night?'#1f4a41':'#fff8e4',out=big?env.night?'rgba(10,16,40,.55)':'rgba(255,255,255,.94)':'rgba(15,40,36,.62)';
let fz=W*(big?.125:.07);x.textAlign='center';x.textBaseline='alphabetic';do{x.font=`${fz}px ${ft}`;fz*=.94}while(x.measureText(nm).width>W*.84&&fz>W*.03);const put=(s,Y,w)=>{x.lineJoin='round';x.lineWidth=w;x.strokeStyle=out;x.strokeText(s,W/2,Y);x.fillStyle=ink;x.fillText(s,W/2,Y)};
put(nm,H*(big?.168:.845),W*(big?.017:.012));x.font=`${W*(big?.038:.032)}px ${ft}`;put(sub,H*(big?.198:.87),W*.009);return c}
// ---------- 사진 창 ----------
function snapUI(){if($('snapd'))return;const st=el('style','');st.textContent=`dialog#snapd{position:fixed;inset:0;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;border-radius:0!important;background:#0d1a17;color:#fff;overflow:hidden}#snapd[open]{display:flex;flex-direction:column;align-items:center}#snapd{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#snapi{-webkit-touch-callout:default}#snapd [hidden]{display:none!important}
#snapv{position:relative;flex:none;width:min(100vw,calc((100dvh - 84px - env(safe-area-inset-bottom,0px))*.5625));aspect-ratio:9/16;overflow:hidden;background:#17333a;touch-action:none;cursor:grab;border-radius:0 0 16px 16px}#snapi,#snapc{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;-webkit-user-select:none;user-select:none}
#snapl{position:absolute;inset:0;display:grid;place-items:center;font-family:var(--head);font-size:1.1rem;pointer-events:none}#snapd button{min-height:44px;border:0;border-radius:22px;padding:0 16px;font-size:.95rem;background:rgba(13,30,26,.62);color:#fff;box-shadow:none}
#snaph{position:absolute;left:0;right:0;top:0;padding:calc(10px + env(safe-area-inset-top,0px)) 10px 0;display:flex;gap:8px;align-items:center;pointer-events:none}#snaph button{pointer-events:auto}#snapx{width:44px;padding:0!important;font-size:1.3rem!important;margin-right:auto}#snapn{display:flex;gap:6px}#snapd nav button[aria-pressed=true]{background:#fff;color:#17332b}
#snapa{position:absolute;left:8px;right:8px;bottom:12px;display:flex;gap:6px}#snapa button{flex:1 1 auto;padding:0 6px;font-size:.88rem;line-height:1.1}#snapk{position:absolute;right:10px;bottom:68px;display:grid;gap:8px}#snapk button{width:44px;padding:0;font-size:1.25rem}#snapb2{flex:1;display:flex;gap:10px;align-items:center;justify-content:center;width:min(100%,460px);padding:0 16px env(safe-area-inset-bottom,0px)}#snapb2 button{flex:1;min-height:52px;border-radius:26px;font-size:1.05rem;background:rgba(255,255,255,.16)}#snapb2 #snaps{background:#fff;color:#17332b}#snapb2 button:disabled{opacity:.55}
#snapm{position:absolute;left:50%;bottom:72px;transform:translateX(-50%);max-width:70%;margin:0;padding:8px 14px;border-radius:18px;background:rgba(13,30,26,.72);font-size:.9rem;text-align:center;pointer-events:none}#snapm:empty{display:none}`;document.head.append(st);
const d=el('dialog','');d.id='snapd';d.setAttribute('aria-label','마을 사진');d.innerHTML='<div id="snapv"><img id="snapi" alt=""><canvas id="snapc" hidden></canvas><div id="snapl">찰칵</div><div id="snaph"><button id="snapx" aria-label="닫기">✕</button><nav id="snapn"></nav></div><div id="snapk"><button id="snapin" aria-label="확대">＋</button><button id="snapout" aria-label="축소">－</button></div><nav id="snapa"></nav><p id="snapm" aria-live="polite"></p></div><div id="snapb2"><button id="snaps">저장하기</button><button id="snapw">보내기</button></div>';document.body.append(d);
$('snapx').onclick=()=>d.close();d.addEventListener('close',snapClose);$('snaps').onclick=()=>IOS&&snapCan()?snapSend():snapSave();$('snapw').onclick=snapSend;$('snapin').onclick=()=>snapBy(1.6,.5,.5);$('snapout').onclick=()=>snapBy(1/1.6,.5,.5);
$('snapa').replaceChildren(...[['보던 화면','화면'],['위에서','위'],['비스듬히','비스듬'],['산책하며','산책']].map(([n,k])=>{const q=el('button',n);q.dataset.k=k;q.onclick=()=>{if(!snapS)return;if(k==='화면'&&snapS.all===!!snapW.here)snapPick(!snapW.here,k);else snapTo(snapLook(k),k)};return q}));
// 한 손가락: 돌리고 눕히기. 두 손가락: 벌리고 옮기기. 두 번 누르기, 마우스 바퀴: 가까이
const V=$('snapv'),F=new Map();let tap=0,moved=false;const at=e=>{const r=V.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]},sum=()=>{const a=[...F.values()],n=a.length,x=a.reduce((s,p)=>s+p[0],0)/n,y=a.reduce((s,p)=>s+p[1],0)/n;return{n,x,y,r:n>1?Math.hypot((a[0][0]-a[1][0])*9,(a[0][1]-a[1][1])*16)/9:0}};
V.onpointerdown=e=>{if(e.target.closest('button')||!snapS)return;try{V.setPointerCapture(e.pointerId)}catch(x){}if(!F.size)moved=false;F.set(e.pointerId,at(e))};
V.onpointermove=e=>{if(!F.has(e.pointerId)||!snapS)return;const a=sum();F.set(e.pointerId,at(e));const b=sum(),f=a.r>.02&&b.r>.02?b.r/a.r:1,dx=b.x-a.x,dy=b.y-a.y;if(Math.hypot(dx,dy)>.004||f!==1)moved=true;if(!moved)return;if(a.n>1)snapBy(f,b.x,b.y,dx,dy);else snapTo({...snapZ,az:snapZ.az-dx*2.8,el:snapZ.el+dy*1.9})};
const up=e=>{if(!F.delete(e.pointerId))return;if(!F.size&&!moved&&e.type==='pointerup'){const t=Date.now();if(t-tap<320){tap=0;const [x,y]=at(e);snapZ.z>2.4?snapTo({...snapZ,z:1}):snapBy(2.6/snapZ.z,x,y)}else tap=t}};V.onpointerup=up;V.onpointercancel=up;V.addEventListener('wheel',e=>{e.preventDefault();const [x,y]=at(e);snapBy(Math.exp(-e.deltaY*.002),x,y)},{passive:false})}
// 각도와 자리를 바꿉니다. 손을 움직이는 동안은 작은 그림으로 바로 보여 주고, 멈추면 또렷하게 다시 그립니다
function snapTo(Z,k){if(!snapS||!snapZ)return;snapZ=snapFix({...Z});snapV++;for(const b of $('snapa').children)b.setAttribute('aria-pressed',b.dataset.k===k);$('snapm').textContent='';$('snaps').disabled=$('snapw').disabled=true;clearTimeout(snapT);snapT=setTimeout(snapMake,320);if(!snapQ)snapQ=requestAnimationFrame(()=>{snapQ=0;snapPeek()})}
function snapPeek(){if(!snapS)return;try{const c=snapDraw(snapZ,.25),v=$('snapc');v.width=c.width;v.height=c.height;v.getContext('2d').drawImage(c,0,0);v.hidden=false;$('snapl').hidden=true}catch(e){}}
// 화면의 (x, y)를 그대로 두고 f배 다가가며, 손가락이 움직인 만큼 땅을 끕니다
function snapBy(f,x,y,dx=0,dy=0){const Z=snapZ,z=Math.max(1,Z.z*f),w=snapS.w*(snapZ.z/z),q=snapS.w-w,c=Math.cos(Z.az),s=Math.sin(Z.az),R=((x-.5)*q-dx*w)*snapS.asp,B=((y-.5)*q-dy*w)/Math.max(.35,Math.sin(Z.el));snapTo({...Z,z,x:Z.x+R*c+B*s,y:Z.y-R*s+B*c})}
const snapCan=()=>{try{return!!navigator.canShare?.({files:[snapF]})}catch(e){return false}};
async function snapMake(){if(!snapS)return;const n=++snapN,V=snapV,Z={...snapZ};let c;try{try{c=snapDraw(Z)}catch(e){c=snapDraw(Z,.5)}const b=await new Promise((ok,no)=>c.toBlob(q=>q?ok(q):no(new Error('사진')),'image/jpeg',.9));c.width=c.height=0;if(n!==snapN||!snapS)return;const u=URL.createObjectURL(b),im=new Image();im.src=u;try{await im.decode()}catch(e){}if(n!==snapN||!snapS){URL.revokeObjectURL(u);return}
const now=V===snapV,o=snapU;snapF=new File([b],LT(`책마을-사진-${today()}.jpg`),{type:'image/jpeg'});snapU=u;const I=$('snapi');I.src=u;I.alt='마을 사진';if(o)setTimeout(()=>URL.revokeObjectURL(o),1000);$('snapl').hidden=true;
if(now){$('snapc').hidden=true;$('snaps').disabled=$('snapw').disabled=false;$('snapw').hidden=IOS||!snapCan()}}catch(e){if(n===snapN&&snapS){$('snapl').hidden=true;$('snapm').textContent='사진을 만들지 못했어요. 잠시 뒤에 다시 눌러 주세요.'}}}
// 어느 마을을 찍을지: 마을 안에서 열면 그 마을부터, 단추로 전체와 오갑니다
let snapW=null;
async function snapOpen(){if(snapOn||snapW||!R||TR||room)return;snapUI();const here=view==='all'?null:pick,wk=mode==='walk'&&here,tx=mid[0]+pan[0],tz=mid[1]+pan[1],ty=here?wk?.95:.6:0;render();const cp=cam.position,dx=cp.x-tx,dy=cp.y-ty,dz=cp.z-tz,cv=$('c'),eye={x:tx,z:tz,y:ty,az:angle,el:Math.atan2(dy,Math.hypot(dx,dz)),d:Math.hypot(dx,dy,dz),h:2*Math.tan(cam.fov*Math.PI/360),a:cv.clientWidth/cv.clientHeight};snapW={eye,cut:CUT.value.clone(),view,mode,pan,zoom,reach,angle,here,me:me&&[me.x,me.z,me.face],card:$('card').hidden?null:[...$('card').childNodes],sw:false};snapF=null;snapZ=null;$('snapc').hidden=true;$('snapi').removeAttribute('src');$('snapl').hidden=false;$('snapm').textContent='';$('snaps').disabled=$('snapw').disabled=true;$('snapw').hidden=true;$('snapk').hidden=false;$('snapd').showModal();
$('snapn').replaceChildren(...!here?[]:[['마을 전체',true],[`${here} 마을만`,false]].map(([n,v])=>{const q=el('button',n);q.dataset.all=v?1:'';q.onclick=()=>{if(snapS&&snapS.all!==v)snapPick(v)};return q}));
try{await Promise.race([document.fonts.load('80px "책마을 제목"',(cfg.name||'')+'책마을 권·0123456789.'+pick),filmWait(2500)])}catch(e){}await filmWait(60);if(snapW)await snapPick(!here)}
async function snapPick(all,want){$('snapl').hidden=false;$('snaps').disabled=$('snapw').disabled=true;for(const b of $('snapn').children)b.setAttribute('aria-pressed',!!b.dataset.all===all);await filmWait(40);if(!snapW)return;clearTimeout(snapT);
try{const v=all?'all':snapW.here;if(view!==v){snapOff();view=v;mode=null;snapW.sw=true;draw()}snapSet(all)}catch(e){snapOff();$('snapl').hidden=true;$('snapm').textContent='사진을 만들지 못했어요. 잠시 뒤에 다시 눌러 주세요.';return}
const k=want||(all===!snapW.here?'화면':'위');snapV++;snapZ=snapFix(snapLook(k));for(const b of $('snapa').children)b.setAttribute('aria-pressed',b.dataset.k===k);snapPeek();await filmWait(30);if(snapS)await snapMake()}
// 보던 자리로 그대로 돌아옵니다
function snapClose(){const w=snapW;clearTimeout(snapT);snapN++;snapW=null;snapOff();if(snapU)URL.revokeObjectURL(snapU);snapU='';$('snapi').removeAttribute('src');if(!w)return;[view,mode,angle]=[w.view,w.mode,w.angle];if(w.sw){draw();if(w.me&&me){[me.x,me.z,me.face]=w.me;putMe()}if(w.card){$('card').replaceChildren(...w.card);$('card').hidden=false}}pan=w.pan;zoom=w.zoom;reach=w.reach;wilds();resize()}
async function snapSend(){if(!snapF)return;try{await navigator.share({files:[snapF]});$('snapm').textContent=''}catch(e){$('snapm').textContent=e.name==='AbortError'?'':'사진을 보내지 못했어요. 다시 눌러 주세요.'}}
function snapSave(){if(!snapF)return;const a=el('a','');a.href=snapU;a.download=snapF.name;document.body.append(a);a.click();a.remove();$('snapm').textContent='사진을 저장했어요. 갤러리나 다운로드 폴더에 있어요.'}
