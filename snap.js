// ---------- 마을 사진: 인스타그램 스토리에 꽉 차는 세로 사진(9:16) ----------
// 카메라 단추를 누르면 화면 가득 사진이 뜨고, 두 손가락으로 벌리거나 끌어서 원하는 곳만 크게 담습니다. 보이는 그대로 저장됩니다.
// 이 파일은 index.html의 본문보다 먼저 읽히고, index.html의 함수는 불릴 때 찾아 씁니다.
// 큰 그림을 한 번에 그리면 휴대폰 메모리가 모자랄 수 있어 작은 조각으로 나누어 그린 뒤 이어 붙입니다
const SNAP={w:2160,h:3840,tw:1080,th:960,max:9};
let snapOn=false; // 사진 창이 떠 있는 동안 index.html이 마을을 그리거나 크기를 바꾸지 않습니다
let snapS=null,snapZ={z:1,x:.5,y:.5},snapAt=null,snapF=null,snapU='',snapT=0,snapN=0;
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
const s=(.6/far+.4*sum/P.length)*R0/h*(.45+.55*Math.min(1,c/.62))*(1-Math.abs(ai)*.015)*(1-Math.max(0,sky-.34)*2.2);if(!best||s>best.s)best={s,az,el,d,cx,cz,asp,l:(l+r)/2-h*asp/2,b:b-low,h,hz,sky}}}}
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
if(hero)off(hero.tag);clouds.forEach(c=>off(c.g));signs.forEach(g=>{if(g.position.y<1)off(g)});
const ce=Math.cos(S.el),se=Math.sin(S.el),d=S.d;cam.position.set(S.cx+Math.sin(S.az)*ce*d,se*d,S.cz+Math.cos(S.az)*ce*d);cam.lookAt(S.cx,0,S.cz);cam.updateMatrixWorld(true);S.eye=cam.matrixWorldInverse.clone();
// 마을 이름 팻말은 멀리 있어도 읽히게 키우고, 카메라 쪽으로 눕힙니다
const v=new THREE.Vector3(),vs=signs.filter(g=>g.visible),tw=vs.length>12?.15:vs.length>6?.17:.2;S.poles=vs.map(g=>{v.copy(g.position).applyMatrix4(S.eye);const e=g.children[0],r=e.rotation.x,y=g.position.y;e.rotation.x=-S.el*.75;back.push(()=>{g.scale.setScalar(1);g.position.y=y;e.rotation.x=r});const k=tw*S.h*S.asp*-v.z/3.4,u=v.x/-v.z,e1=S.h*S.asp*(tw/2+.02),m=(Math.max(S.l+e1,Math.min(S.l+S.h*S.asp-e1,u))-u)*-v.z,x0=g.position.x,z0=g.position.z;if(m){g.position.x+=m*Math.cos(S.az);g.position.z-=m*Math.sin(S.az);back.push(()=>{g.position.x=x0;g.position.z=z0})}return{g,y,k}});
// 밤에 불빛이 번질 집들
S.lit=!env.night?[]:(all?spots.flatMap(s=>s.v?s.v.rows.map(q=>{const a=lotAt(s.v.g,q[1]);return[s.x+a[0]*CS,.4,s.z+a[1]*CS,q[0]]}):[]):spots.filter(s=>s.b).map(s=>[s.x,.6,s.z,s.b])).filter(p=>(p[3].status||'완독')==='완독');
snapS=Object.assign(S,{all,back,world})}
function snapOff(){if(snapS)snapS.back.forEach(f=>f());snapS=null;snapOn=false}
// ---------- 한 장 그리기 ----------
// Z는 사진 전체에서 잘라 볼 곳: z 배율, x와 y 가운데(0~1). 확대해도 그 자리를 다시 그리므로 흐려지지 않습니다
function snapDraw(Z,q=1){if(snapS.world!==world)snapSet(snapS.all);const S=snapS,all=S.all,W=Math.round(SNAP.w*q),H=Math.round(SNAP.h*q),z=Z.z,h=S.h/z,w=h*S.asp,l=S.l+S.h*S.asp*(Z.x-.5/z),t=S.b+S.h*(1-Z.y+.5/z),k=H/h,d=S.d,ox=(Z.x-.5/z)*W*z,oy=(Z.y-.5/z)*H*z;
for(const p of S.poles){const s=Math.max(.55,Math.min(4.5,p.k/Math.pow(z,.9)));p.g.scale.setScalar(s);p.g.position.y=p.y+(s-1)*.55}
const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),haze=blend(groundColor(),num(env.sky),env.night?.35:.42),base=()=>x.setTransform(z,0,0,z,-ox,-oy);base();snapSky(x,W,H,(S.b+S.h-S.hz)*H/S.h,haze);x.setTransform(1,0,0,1,0,0);
const fog=scene.fog;try{scene.fog=new THREE.Fog(hex(haze),d*1.25,d*3.2);cam.matrixWorldInverse.copy(S.eye);R.setPixelRatio(1);R.setSize(SNAP.tw,SNAP.th,false);const n=d*.14,f=1200;
for(let Y=0;Y<H;Y+=SNAP.th)for(let X=0;X<W;X+=SNAP.tw){cam.projectionMatrix.makePerspective((l+X/k)*n,(l+(X+SNAP.tw)/k)*n,(t-Y/k)*n,(t-(Y+SNAP.th)/k)*n,n,f);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();R.render(scene,cam);x.drawImage($('c'),X,Y)}}finally{scene.fog=fog}
// 마을 뒤의 땅은 안개에 싸여 하늘로 이어집니다. 하늘은 부드러워 반 크기로 그려 메모리를 아낍니다
{const m=document.createElement('canvas'),w2=m.width=W>>1,h2=m.height=H>>1,y=m.getContext('2d'),Y=v=>(S.b+S.h-v)*h2/S.h;y.setTransform(z,0,0,z,-ox/2,-oy/2);snapSky(y,w2,h2,Y(S.hz),haze);y.globalCompositeOperation='destination-in';const g=y.createLinearGradient(0,Y(S.hz+S.h*.05),0,Y(S.hz-S.h*.05));g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');y.fillStyle=g;y.fillRect(0,0,w2,h2);x.drawImage(m,0,0,W,H);m.width=m.height=0}
// 밤에는 집마다 창가 불빛이 번집니다
if(env.night){x.save();x.globalCompositeOperation='lighter';x.globalAlpha=.1;x.drawImage(c,0,0);x.globalAlpha=1;const v=new THREE.Vector3();for(const p of S.lit){v.set(p[0],p[1],p[2]).applyMatrix4(S.eye);const X=(v.x/-v.z-l)*k,Y=(t-v.y/-v.z)*k,r=k/-v.z*(all?1.1:1.7);if(X<-r||X>W+r||Y<-r||Y>H+r)continue;const G=x.createRadialGradient(X,Y,0,X,Y,r);G.addColorStop(0,'rgba(255,196,96,.42)');G.addColorStop(.4,'rgba(255,160,70,.15)');G.addColorStop(1,'rgba(255,140,50,0)');x.fillStyle=G;x.fillRect(X-r,Y-r,r*2,r*2)}x.restore()}
// 색을 조금 깊게 하고, 가장자리는 살짝 어둡게
x.save();if(env.night)x.globalAlpha=.35;x.globalCompositeOperation='soft-light';let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(255,246,220,.25)');g.addColorStop(.45,'rgba(255,214,150,.22)');g.addColorStop(1,'rgba(20,60,50,.42)');x.fillStyle=g;x.fillRect(0,0,W,H);g=x.createRadialGradient(W/2,H*.5,W*.55,W/2,H*.5,W*1.15);g.addColorStop(0,'rgba(20,45,45,0)');g.addColorStop(1,'rgba(20,45,45,.45)');x.fillStyle=g;x.fillRect(0,0,W,H);x.restore();
// 마을 이름과 책 수와 날짜. 스토리 화면의 위아래 단추에 가리지 않는 높이에 두고, 확대하면 아래로 작게 옮깁니다
const N=all?names.reduce((a,g)=>a+inG(g).length,0):inG(pick).length,nm=(visit?visit.name:cfg.name)||'책마을',D=new Date(),day=`${D.getFullYear()}. ${D.getMonth()+1}. ${D.getDate()}.`,sub=LT(all?`책 ${N}권`:`${pick} 마을 · 책 ${N}권`)+'  ·  '+day,ft='"책마을 제목",sans-serif',big=z<1.15,ink=big&&!env.night?'#1f4a41':'#fff8e4',out=big?env.night?'rgba(10,16,40,.55)':'rgba(255,255,255,.94)':'rgba(15,40,36,.62)';
let fz=W*(big?.125:.07);x.textAlign='center';x.textBaseline='alphabetic';do{x.font=`${fz}px ${ft}`;fz*=.94}while(x.measureText(nm).width>W*.84&&fz>W*.03);const put=(s,Y,w)=>{x.lineJoin='round';x.lineWidth=w;x.strokeStyle=out;x.strokeText(s,W/2,Y);x.fillStyle=ink;x.fillText(s,W/2,Y)};
put(nm,H*(big?.168:.8),W*(big?.017:.012));x.font=`${W*(big?.038:.032)}px ${ft}`;put(sub,H*(big?.198:.825),W*.009);return c}
// ---------- 사진 창 ----------
function snapUI(){if($('snapd'))return;const st=el('style','');st.textContent=`dialog#snapd{position:fixed;inset:0;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;border-radius:0!important;background:#0d1a17;color:#fff;overflow:hidden}#snapd[open]{display:flex;flex-direction:column;align-items:center}#snapd [hidden]{display:none!important}
#snapv{position:relative;flex:none;width:min(100vw,calc((100dvh - 84px - env(safe-area-inset-bottom,0px))*.5625));aspect-ratio:9/16;overflow:hidden;background:#17333a;touch-action:none;cursor:grab;border-radius:0 0 16px 16px}#snapi{position:absolute;inset:0;width:100%;height:100%;display:block;transform-origin:0 0;pointer-events:none;-webkit-user-select:none;user-select:none}
#snapl{position:absolute;inset:0;display:grid;place-items:center;font-family:var(--head);font-size:1.1rem;pointer-events:none}#snapd button{min-height:44px;border:0;border-radius:22px;padding:0 16px;font-size:.95rem;background:rgba(13,30,26,.62);color:#fff;box-shadow:none}
#snaph{position:absolute;left:0;right:0;top:0;padding:calc(10px + env(safe-area-inset-top,0px)) 10px 0;display:flex;gap:8px;align-items:center;pointer-events:none}#snaph button{pointer-events:auto}#snapx{width:44px;padding:0!important;font-size:1.3rem!important;margin-right:auto}#snapn{display:flex;gap:6px}#snapn button[aria-pressed=true]{background:#fff;color:#17332b}
#snapk{position:absolute;right:10px;bottom:14px;display:grid;gap:8px}#snapk button{width:44px;padding:0;font-size:1.25rem}#snapb2{flex:1;display:flex;gap:10px;align-items:center;justify-content:center;width:min(100%,460px);padding:0 16px env(safe-area-inset-bottom,0px)}#snapb2 button{flex:1;min-height:52px;border-radius:26px;font-size:1.05rem;background:rgba(255,255,255,.16)}#snapb2 #snaps{background:#fff;color:#17332b}#snapb2 button:disabled{opacity:.55}
#snapm{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);max-width:70%;margin:0;padding:8px 14px;border-radius:18px;background:rgba(13,30,26,.72);font-size:.9rem;text-align:center;pointer-events:none}#snapm:empty{display:none}`;document.head.append(st);
const d=el('dialog','');d.id='snapd';d.setAttribute('aria-label','마을 사진');d.innerHTML='<div id="snapv"><img id="snapi" alt=""><div id="snapl">찰칵</div><div id="snaph"><button id="snapx" aria-label="닫기">✕</button><nav id="snapn"></nav></div><div id="snapk"><button id="snapin" aria-label="확대">＋</button><button id="snapout" aria-label="축소">－</button></div><p id="snapm" aria-live="polite"></p></div><div id="snapb2"><button id="snaps">저장하기</button><button id="snapw">보내기</button></div>';document.body.append(d);
$('snapx').onclick=()=>d.close();d.addEventListener('close',snapClose);$('snaps').onclick=()=>IOS&&snapCan()?snapSend():snapSave();$('snapw').onclick=snapSend;$('snapin').onclick=()=>snapBy(1.6,.5,.5);$('snapout').onclick=()=>snapBy(1/1.6,.5,.5);
// 벌리기, 끌기, 두 번 누르기, 마우스 바퀴
const V=$('snapv'),F=new Map();let tap=0,moved=false;const at=e=>{const r=V.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]},sum=()=>{const a=[...F.values()],n=a.length,x=a.reduce((s,p)=>s+p[0],0)/n,y=a.reduce((s,p)=>s+p[1],0)/n;return{n,x,y,r:n>1?Math.hypot((a[0][0]-a[1][0])*9,(a[0][1]-a[1][1])*16)/9:0}};
V.onpointerdown=e=>{if(e.target.closest('button')||!snapS)return;try{V.setPointerCapture(e.pointerId)}catch(x){}if(!F.size)moved=false;F.set(e.pointerId,at(e))};
V.onpointermove=e=>{if(!F.has(e.pointerId)||!snapS)return;const a=sum();F.set(e.pointerId,at(e));const b=sum(),Z=snapZ,f=a.r>.02&&b.r>.02?b.r/a.r:1,z=Math.max(1,Math.min(SNAP.max,Z.z*f));const px=Z.x+(a.x-.5)/Z.z,py=Z.y+(a.y-.5)/Z.z;if(Math.hypot(b.x-a.x,b.y-a.y)>.004||f!==1)moved=true;snapTo(z,px-(b.x-.5)/z,py-(b.y-.5)/z)};
const up=e=>{if(!F.delete(e.pointerId))return;if(!F.size&&!moved&&e.type==='pointerup'){const t=Date.now();if(t-tap<320){tap=0;const [x,y]=at(e);snapZ.z>2.4?snapTo(1,.5,.5):snapBy(2.6/snapZ.z,x,y)}else tap=t}};V.onpointerup=up;V.onpointercancel=up;V.addEventListener('wheel',e=>{e.preventDefault();const [x,y]=at(e);snapBy(Math.exp(-e.deltaY*.002),x,y)},{passive:false})}
// 배율과 자리를 바꿉니다. 손을 움직이는 동안은 지금 그림을 늘려 보여 주고, 멈추면 그 자리를 또렷하게 다시 그립니다
function snapTo(z,x,y){if(!snapS||!snapAt)return;const e=.5/z;snapZ={z,x:Math.max(e,Math.min(1-e,x)),y:Math.max(e,Math.min(1-e,y))};const A=snapAt,s=z/A.z,X=((A.x-.5/A.z)-(snapZ.x-e))*z*100,Y=((A.y-.5/A.z)-(snapZ.y-e))*z*100;$('snapi').style.transform=`translate(${X}%,${Y}%) scale(${s})`;$('snapm').textContent='';$('snaps').disabled=$('snapw').disabled=true;clearTimeout(snapT);snapT=setTimeout(snapMake,280)}
function snapBy(f,x,y){const Z=snapZ,z=Math.max(1,Math.min(SNAP.max,Z.z*f)),px=Z.x+(x-.5)/Z.z,py=Z.y+(y-.5)/Z.z;snapTo(z,px-(x-.5)/z,py-(y-.5)/z)}
const snapCan=()=>{try{return!!navigator.canShare?.({files:[snapF]})}catch(e){return false}};
async function snapMake(){if(!snapS)return;const n=++snapN,Z={...snapZ};let c;try{try{c=snapDraw(Z)}catch(e){c=snapDraw(Z,.5)}const b=await new Promise((ok,no)=>c.toBlob(q=>q?ok(q):no(new Error('사진')),'image/jpeg',.9));c.width=c.height=0;if(n!==snapN||!snapS)return;const u=URL.createObjectURL(b),im=new Image();im.src=u;try{await im.decode()}catch(e){}if(n!==snapN||!snapS){URL.revokeObjectURL(u);return}
const now=snapZ.z===Z.z&&snapZ.x===Z.x&&snapZ.y===Z.y,o=snapU;snapF=new File([b],LT(`책마을-사진-${today()}.jpg`),{type:'image/jpeg'});snapU=u;snapAt=Z;const I=$('snapi');I.src=u;I.alt='마을 사진';if(o)setTimeout(()=>URL.revokeObjectURL(o),1000);$('snapl').hidden=true;
if(now){I.style.transform='';$('snaps').disabled=$('snapw').disabled=false;$('snapw').hidden=IOS||!snapCan()}else{snapTo(snapZ.z,snapZ.x,snapZ.y)}}catch(e){if(n===snapN&&snapS){$('snapl').hidden=true;$('snapm').textContent='사진을 만들지 못했어요. 잠시 뒤에 다시 눌러 주세요.'}}}
// 어느 마을을 찍을지: 마을 안에서 열면 그 마을부터, 단추로 전체와 오갑니다
let snapW=null;
async function snapOpen(){if(snapOn||snapW||!R||TR||room)return;snapUI();const here=view==='all'?null:pick;snapW={view,mode,pan,zoom,reach,angle,here,me:me&&[me.x,me.z,me.face],card:$('card').hidden?null:[...$('card').childNodes],sw:false};snapF=null;$('snapi').removeAttribute('src');$('snapl').hidden=false;$('snapm').textContent='';$('snaps').disabled=$('snapw').disabled=true;$('snapw').hidden=true;$('snapk').hidden=false;$('snapd').showModal();
$('snapn').replaceChildren(...!here?[]:[['마을 전체',true],[`${here} 마을만`,false]].map(([n,v])=>{const q=el('button',n);q.dataset.all=v?1:'';q.onclick=()=>{if(snapS&&snapS.all!==v)snapPick(v)};return q}));
try{await Promise.race([document.fonts.load('80px "책마을 제목"',(cfg.name||'')+'책마을 권·0123456789.'+pick),filmWait(2500)])}catch(e){}await filmWait(60);if(snapW)await snapPick(!here)}
async function snapPick(all){$('snapl').hidden=false;$('snaps').disabled=$('snapw').disabled=true;for(const b of $('snapn').children)b.setAttribute('aria-pressed',!!b.dataset.all===all);await filmWait(40);if(!snapW)return;clearTimeout(snapT);
try{const v=all?'all':snapW.here;if(view!==v){snapOff();view=v;mode=null;snapW.sw=true;draw()}snapSet(all)}catch(e){snapOff();$('snapl').hidden=true;$('snapm').textContent='사진을 만들지 못했어요. 잠시 뒤에 다시 눌러 주세요.';return}
snapAt=null;snapZ={z:1,x:.5,y:.5};$('snapi').style.transform='';await snapMake()}
// 보던 자리로 그대로 돌아옵니다
function snapClose(){const w=snapW;clearTimeout(snapT);snapN++;snapW=null;snapOff();if(snapU)URL.revokeObjectURL(snapU);snapU='';$('snapi').removeAttribute('src');if(!w)return;[view,mode,angle]=[w.view,w.mode,w.angle];if(w.sw){draw();if(w.me&&me){[me.x,me.z,me.face]=w.me;putMe()}if(w.card){$('card').replaceChildren(...w.card);$('card').hidden=false}}pan=w.pan;zoom=w.zoom;reach=w.reach;wilds();resize()}
async function snapSend(){if(!snapF)return;try{await navigator.share({files:[snapF]});$('snapm').textContent=''}catch(e){$('snapm').textContent=e.name==='AbortError'?'':'사진을 보내지 못했어요. 다시 눌러 주세요.'}}
function snapSave(){if(!snapF)return;const a=el('a','');a.href=snapU;a.download=snapF.name;document.body.append(a);a.click();a.remove();$('snapm').textContent='사진을 저장했어요. 갤러리나 다운로드 폴더에 있어요.'}
