// ---------- 마을의 땅: 굽은 좌표, 개울, 쉼터, 책 묶기 ----------
// 집이 서는 동네와 길은 hood.js에 있습니다. x=2 줄은 위에서 아래로 흐르는 개울입니다. warp()가 칸 좌표를 살짝 굽은 실제 자리로 바꿉니다.
// 집을 옮긴 자리는 책의 al에 남습니다. 예전 둥근 마을에서 옮긴 자리(lot)는 지우지 않고 두며, 친구의 초대 글에서만 씁니다.
// 이 파일은 index.html보다 먼저 읽히고, index.html의 함수는 불릴 때 찾아 씁니다.
const AK=.98,AX=2; // 칸의 가로 너비 비율(집과 집 사이에 작은 정원만큼 틈이 남습니다), 개울이 있는 줄
const BEND={};
const bendOf=g=>BEND[g]||(BEND[g]=(h=>({p:(h%628)/100,q:((h>>>9)%628)/100,s:h}))(hash(g+' 골목')));
function warp(g,x,z){const b=bendOf(g);return[x*AK+.75*(Math.sin(z*.17+b.p)-Math.sin(b.p)),z+.7*(Math.sin(x*.2+b.q)-Math.sin(b.q))]}
function unwarp(g,X,Z){const b=bendOf(g);let x=X/AK,z=Z;for(let i=0;i<9;i++){z=Z-.7*(Math.sin(x*.2+b.q)-Math.sin(b.q));x=(X-.75*(Math.sin(z*.17+b.p)-Math.sin(b.p)))/AK}return[x,z]}
const reachOf=(g,r)=>r*1.08;
// 개울 가운데 줄의 x (칸 좌표). 마을 밖으로 나가면 크게 굽이칩니다
const creekX=(g,z)=>{const b=bendOf(g);return AX*S+.36*Math.sin(z*.42+b.q)+Math.max(0,Math.abs(z)-60)*.35*Math.sin(z*.11+b.p)};
// ---------- 이야기와 작가 이름 읽기: 동네를 묶는 규칙은 hood.js의 neighbors에 있습니다. 작가 이름은 마을에 적지 않습니다 ----------
const ALLEYH={마법학교:'마법',우물집:'마법',감옥:'마법',깃발경기장:'마법',모임회관:'마법',마법약공방:'마법',떠돌이천막:'마법',마법탑:'마법',등대:'바다',바닷가오두막:'바다',배집:'바다',천문대:'별빛',우주기지:'별빛',온실:'숲속',풍차:'숲속',농장:'숲속',산장:'숲속',풀지붕집:'숲속',12:'숲속',탐정사무소:'수수께끼',대저택:'수수께끼',흉가:'으스스한',편의점:'동네 가게',서점:'책방',빵집:'맛있는',식당:'맛있는',학교:'학교',11:'옛이야기',초가집:'옛이야기',신전:'옛이야기',13:'왕국',요새:'왕국',기차역:'기차',호텔:'불빛',회사:'일하는 사람들'};
const SEASON=['겨울','겨울','봄','봄','봄','여름','여름','여름','가을','가을','가을','겨울'];
const auOf=b=>String(b.author||'').replace(/\([^)]*\)|\[[^\]]*\]/g,' ').split(/[,;·/|&]|\s외\s?\d*|\s(지음|글|저|옮김|그림)\b/)[0].replace(/\s*(지은이|지음|글쓴이|글|저|외)\s*:?\s*$/,'').replace(/^(지은이|글|저)\s*:\s*/,'').trim();
const headOf=t=>String(t||'').replace(/[(\[（【].*$/,'').split(/\s*[:：]\s*|\s+[-–—]\s*/)[0].trim(),baseOf=t=>headOf(t).replace(/\s*(제?\s*\d{1,3}\s*(권|부|편)?|상|중|하)$/,'').trim();
// ---------- 마을 둘레: 집과 길이 있는 곳만 따라가는 자유로운 모양(2027-01-02 요청 '빈 부분이 없게') ----------
// 동네와 광장, 길, 개울에서 얼마나 떨어졌는지를 촘촘한 칸에 적어 두고(rimOf), 같은 거리인 곳을 이은 선이 둘레입니다. 책이 늘어 동네가 열리면 둘레도 따라 바뀝니다
// 값은 둘레에서 0, 안쪽이 음수, 바깥이 양수입니다. 단위는 실제 길이(굽히기 전 좌표)
const RIMH=.9,RIMP=15;
function rimOf(g,L){if(L.rim)return L.rim;const A=[],cap=(x,z,X,Z,r)=>A.push([x,z,X,Z,r]);cap(0,-.3,0,.3,5.5);let c0=-4,c1=6;
for(const o of L.hoods){cap(o.x*S,o.z*S,o.x*S,o.z*S,o.park?5.6:6.7);if(o.b===0||o.b===1){c0=Math.min(c0,o.z*S-3);c1=Math.max(c1,o.z*S+4)}}
for(const q of L.ways)if(q.k!=='마당')for(let i=0;i<q.pts.length-1;i+=3){const a=q.pts[i],b=q.pts[Math.min(q.pts.length-1,i+3)];cap(a[0]*S,a[1]*S,b[0]*S,b[1]*S,2.9)}
for(let z=c0;z<c1;z+=3)cap(creekX(g,z),z,creekX(g,z+3),z+3,2.6);
let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const [x,z,X,Z,r] of A){x0=Math.min(x0,x-r,X-r);x1=Math.max(x1,x+r,X+r);z0=Math.min(z0,z-r,Z-r);z1=Math.max(z1,z+r,Z+r)}x0-=RIMP;z0-=RIMP;
const w=Math.ceil((x1+RIMP-x0)/RIMH)+1,h=Math.ceil((z1+RIMP-z0)/RIMH)+1;let F=new Float32Array(w*h).fill(RIMP);
for(const [x,z,X,Z,r] of A){const m=r+RIMP,dx=X-x,dz=Z-z,l=dx*dx+dz*dz||1,i0=Math.max(0,Math.floor((Math.min(x,X)-m-x0)/RIMH)),i1=Math.min(w-1,Math.ceil((Math.max(x,X)+m-x0)/RIMH)),j0=Math.max(0,Math.floor((Math.min(z,Z)-m-z0)/RIMH)),j1=Math.min(h-1,Math.ceil((Math.max(z,Z)+m-z0)/RIMH));
for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const u=x0+i*RIMH-x,v=z0+j*RIMH-z,t=Math.max(0,Math.min(1,(u*dx+v*dz)/l)),d=Math.hypot(u-dx*t,v-dz*t)-r,k=j*w+i;if(d<F[k])F[k]=d}}
// 뾰족한 곳이 없게 고르게 폅니다
for(let n=0;n<3;n++)for(const [sx,sy,N,M] of[[1,w,w,h],[w,1,h,w]]){const G=new Float32Array(w*h);for(let j=0;j<M;j++)for(let i=0;i<N;i++){let q=0;for(let d=-2;d<=2;d++)q+=F[j*sy+Math.max(0,Math.min(N-1,i+d))*sx];G[j*sy+i*sx]=q/5}F=G}
return L.rim={F,w,h,x0,z0,s:RIMH,lines:new Map()}}
// 칸 사이는 이어서 읽습니다. 적어 둔 곳 밖이면 그만큼 더 멉니다
function rimAt(R,x,z){const a=(x-R.x0)/R.s,b=(z-R.z0)/R.s,u=Math.max(0,Math.min(R.w-1.001,a)),v=Math.max(0,Math.min(R.h-1.001,b)),i=u|0,j=v|0,p=u-i,q=v-j,k=j*R.w+i,F=R.F;return(F[k]*(1-p)+F[k+1]*p)*(1-q)+(F[k+R.w]*(1-p)+F[k+R.w+1]*p)*q+Math.hypot(a-u,b-v)*R.s}
// 값이 m인 곳을 이은 닫힌 선 가운데 가장 큰 것
function rimLine(R,m){const old=R.lines.get(m);if(old)return old;const {F,w,h,x0,z0,s}=R,to=new Map(),pt=new Map(),
E=(i,j,d)=>{const k=(j*w+i)*2+d;if(!pt.has(k)){const a=F[j*w+i],b=F[d?(j+1)*w+i:j*w+i+1],t=(m-a)/(b-a);pt.set(k,[x0+(i+(d?0:t))*s,z0+(j+(d?t:0))*s])}return k};
for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){const a=F[j*w+i]<m,b=F[j*w+i+1]<m,c=F[(j+1)*w+i+1]<m,d=F[(j+1)*w+i]<m;if(a===b&&b===c&&c===d)continue;
// 안쪽을 늘 같은 편에 두고 잇습니다
const T=()=>E(i,j,0),B=()=>E(i,j+1,0),Lf=()=>E(i,j,1),Rt=()=>E(i+1,j,1),go=(p,q)=>to.set(p,q);switch(a*8+b*4+c*2+d*1){case 8:go(T(),Lf());break;case 4:go(Rt(),T());break;case 2:go(B(),Rt());break;case 1:go(Lf(),B());break;case 12:go(Rt(),Lf());break;case 6:go(B(),T());break;case 3:go(Lf(),Rt());break;case 9:go(T(),B());break;case 7:go(Lf(),T());break;case 11:go(T(),Rt());break;case 13:go(Rt(),B());break;case 14:go(B(),Lf());break;case 10:go(T(),Lf());go(B(),Rt());break;case 5:go(Rt(),T());go(Lf(),B())}}
let best=[],ba=0;while(to.size){const P=[];let k=to.keys().next().value;while(to.has(k)){P.push(pt.get(k));const n=to.get(k);to.delete(k);k=n}let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}if(Math.abs(a)>Math.abs(ba)){ba=a;best=P}}
if(ba>0)best.reverse();R.lines.set(m,best);return best}
// 둘레에서 m만큼 나간 선을 고르게 나눈 점들. 큰 마을은 점이 n보다 많아집니다(just면 꼭 n개)
function outline(g,L,m=0,n=96,just){const P=rimLine(rimOf(g,L),m),N=P.length,len=[0];for(let i=0;i<N;i++){const a=P[i],b=P[(i+1)%N];len.push(len[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}const T=len[N],k=just?n:Math.max(n,Math.ceil(T/1.5)),out=[];for(let i=0,j=0;i<k;i++){const d=T*i/k;while(len[j+1]<d)j++;const a=P[j],b=P[(j+1)%N],t=(d-len[j])/(len[j+1]-len[j]||1);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}
// 깊이 팬 곳이 꺾이지 않게 한 번 더 폅니다
if(T/k<2.5)for(let n=0;n<4;n++){const q=out.map(p=>p.slice());for(let i=0;i<k;i++)for(const c of[0,1])out[i][c]=(q[(i+k-1)%k][c]+2*q[i][c]+q[(i+1)%k][c])/4}return out.map(p=>warp(g,...p))}
// 오목한 곳도 있는 땅 한 장
function land(pts,c,y){const X=[];for(const [a,b,d] of THREE.ShapeUtils.triangulateShape(pts.map(p=>new THREE.Vector2(...p)),[])){const A=pts[a],B=pts[b],D=pts[d];(B[1]-A[1])*(D[0]-A[0])-(B[0]-A[0])*(D[1]-A[1])>0?X.push(a,b,d):X.push(a,d,b)}return sheetOf(pts.flat(),X,c,y)}
// 도시에서 쓰는 거리표: 마을이 줄어든 크기(CS)와 굽은 자리 그대로. 값은 도시에 그리는 둘레(.7)에서 0입니다
function rimCity(g,L){const R=rimOf(g,L);if(R.city)return R.city;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of outline(g,L,.7,48)){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}const s=.8,b=8;x0=x0*CS-b;z0=z0*CS-b;const w=Math.ceil((x1*CS+b-x0)/s)+1,h=Math.ceil((z1*CS+b-z0)/s)+1,F=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)F[j*w+i]=(rimAt(R,...unwarp(g,(x0+i*s)/CS,(z0+j*s)/CS))-.7)*CS;return R.city={F,w,h,x0,z0,s}}
// 개울이 둘레를 만나는 위와 아래의 z
function creekEnds(g,L,m){const R=rimOf(g,L),f=z=>rimAt(R,creekX(g,z),z)<m;let a=R.z0,b=R.z0+R.h*R.s;while(a<0&&!f(a))a+=.2;while(b>0&&!f(b))b-=.2;return[a,b]}
// 물건 밑에 까는 둥근 바닥
const ringPts=(g,r,n)=>Array.from({length:n},(_,i)=>{const t=i/n*6.28319,q=1+.05*Math.sin(t*3+1);return[Math.sin(t)*r*q,Math.cos(t)*r*q]});
const midOf=(g,L)=>{const P=outline(g,L,0,48),x=P.map(p=>p[0]),z=P.map(p=>p[1]);return[(Math.min(...x)+Math.max(...x))/2,(Math.min(...z)+Math.max(...z))/2]};
const wideOf=p=>p.reduce((m,q)=>Math.max(m,Math.hypot(q[0],q[1])),0);
const inPoly=(P,x,z)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if(P[i][1]>z!==P[j][1]>z&&x<(P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0])r=!r;return r};
const offLine=(P,x,z)=>{let m=1e9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));m=Math.min(m,Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z))}return m};
const roadLine=(g,L)=>L.road||(L.road=outline(g,L,1.75,Math.max(96,Math.round((L.i1-L.i0+L.j1-L.j0)*4))));
// ---------- 그리기 ----------
// 돌을 깐 길: 가장자리를 두르고 돌무늬를 입힙니다
function pave(pts,w,c,y,o={}){if(cozyOn())return trail(pts,w,c,y,o.loop);if(o.edge!==0)strip(pts,w+.16,blend(c,0x4a4030,.2),y-.004,o.loop);const m=strip(pts,w,c,y,o.loop);if(view!=='all'){const p=m.geometry.attributes.position.array,U=new Float32Array(p.length/3*2);for(let i=0;i<p.length/3;i++){U[i*2]=p[i*3]*.55;U[i*2+1]=p[i*3+2]*.55}m.geometry.setAttribute('uv',new THREE.BufferAttribute(U,2));m.material.map=tex('stone')}return m}
const line=(g,a,b,n=24)=>Array.from({length:n+1},(_,i)=>warp(g,(a[0]+(b[0]-a[0])*i/n)*S,(a[1]+(b[1]-a[1])*i/n)*S));
function creek(g,L,all){const [z0,z1]=creekEnds(g,L,0),[a,b]=all?creekEnds(g,L,1.05):[z0-62,z1+46],n=Math.round((b-a)/.55),P=Array.from({length:n+1},(_,i)=>{const z=a+(b-a)*i/n;return warp(g,creekX(g,z),z)}),far=env.snow,W=far?0xbfdcea:cozyOn()?0x62c8e0:0x58b4dc;
strip(P,1.72,snowy(blend(0xd9cba2,groundColor(),.25),.5),.004);strip(P,1.3,blend(W,0x1f6f9a,.18),.011);if(cozyOn()&&!far)strip(P,1.14,0xc9f0f2,.014);strip(P,1.02,W,.017);if(all||th()?.dark&&!n)return;
// 물결: 물길을 따라 흘러갑니다
const seg=far?0:Math.min(150,n);for(let i=2;i<n-3;i++){if(Math.abs(a+(b-a)*i/n)>z1+16||i%2)continue;const p=P[i],q=P[i+3],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz),o=((i*37%9)-4)*.1,nx=-dz/l,nz=dx/l,m=mesh(new THREE.PlaneGeometry(.035+(i%3)*.012,.34+(i%4)*.1),far?0xffffff:0xd4f1fb,p[0]+nx*o,.022,p[1]+nz*o,null);m.rotation.order='YXZ';m.rotation.x=-1.571;m.rotation.y=Math.atan2(dx,dz);if(!far)live(m,'흐름',{a:[dx/l,0,dz/l],m:1.7,s:.24,h:(i*.618)%1})}
// 물가의 돌, 갈대, 연잎
for(let i=1;i<n;i++){const z=a+(b-a)*i/n;if(z>z1+14||z<z0-22)continue;const p=P[i],q=P[i+1]||p,dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,h=hash(g+i),s=h%2?1:-1,X=d=>[p[0]+nx*s*d,p[1]+nz*s*d];const f=((z/S-.5)%1+1)%1;if(Math.min(f,1-f)<.24&&L.br.includes(Math.round(z/S-.5)))continue;
if(h%5<2){const [x,y]=X(.72),r=ball(.07+(h>>>4)%4*.02,snowy([0xa9a59a,0x8f8c84,0xc0bbb0][(h>>>6)%3]),x,.03,y);r.scale.y=.6}
else if(h%5===2&&!far){const [x,y]=X(.66);windy(x,y,.35,()=>{for(let k=0;k<5;k++){const t=cyl(.005,.01,.3+(k%3)*.09,0x6d9a45,x+(k-2)*.035,0,y+(k%2)*.05,4);t.rotation.z=(k-2)*-.08;if(k%2)cyl(.017,.017,.09,0x8a5a34,x+(k-2)*.045,.3,y+(k%2)*.05,6)}})}
else if(h%5===3&&!far&&(h>>>5)%2){const [x,y]=X(.3),o={p:[x,0,y],a:[0,1,0],m:.012,s:1.4,h:(i*.3)%1};for(const [u,v,r] of[[0,0,.1],[.15,.08,.075]])live(cyl(r,r,.012,0x4f9a4a,x+u,.02,y+v,10),'둥실',o);live(ball(.035,0xf7a8c4,x,.05,y),'둥실',o)}}
// 오리 가족
if(!far)for(let k=0;k<3;k++){const z=((L.j0+L.j1)/2+(k%2?-.9:.1))*S+k*.5,[x,y]=warp(g,creekX(g,z),z),o={p:[x,0,y],a:[0,1,0],m:.012,s:2,h:k*.3},c=k?0xf7d44a:0xffffff,r=k?.05:.075;for(const q of[ball(r,c,x,.055,y),ball(r*.62,c,x,.055+r*1.15,y+r*.8),ball(r*.25,0xf08a34,x,.05+r*1.1,y+r*1.42)])live(q,'둥실',o)}}
// 골목길이 개울을 건너는 나무다리. 찻길 밑으로는 난간 없이 개울이 지나갑니다
function footbridge(g,j){const z=(j+.5)*S,cx=creekX(g,z),p=warp(g,cx,z),q=warp(g,cx+1,z),wood=snowy(0xa8743f,.4);at3(p[0],0,p[1],()=>{world.rotation.y=-Math.atan2(q[1]-p[1],q[0]-p[0]);const N=view==='all'?5:9,Y=t=>.05+.17*Math.cos(t*1.45);for(let i=0;i<N;i++){const t=(i/(N-1)-.5)*2,b=box(2.02/N-.015,.045,.78,i%2?wood:blend(wood,0xffffff,.1),t*.93,Y(t),0,view==='all'?null:'brick');b.rotation.z=-t*.24}
for(const s of[-1,1]){for(const t of[-1,-.5,0,.5,1])box(.045,.26,.045,0x7a5233,t*.9,Y(t)+.02,s*.38);for(let i=0;i<4;i++){const a=-1+i*.5,b=box(.47,.035,.035,wood,(a+.25)*.9,(Y(a)+Y(a+.5))/2+.24,s*.38);b.rotation.z=Math.atan2(Y(a+.5)-Y(a),.45)}}
if(view!=='all')for(const [x,y] of[[-.9,.38],[.9,-.38]])ball(.045,0xffe9a8,x,Y(1)+.32,y).material.emissive.setHex(env.night?0xe0a030:0x5a4514)})}
function roadbridge(g,L){const P=roadLine(g,L),n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],f=p=>{const u=unwarp(g,...p);return u[0]-creekX(g,u[1])};const A=f(a),B=f(b);if(A*B>0||Math.abs(A-B)>4)continue;const t=A/(A-B),x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l];strip([-1.25,-.6,0,.6,1.25].map(k=>[x+u[0]*k,z+u[1]*k]),1.5,cozyOn()?snowy(0xd3c3a2,.4):0x9aa0a6,.026);at3(x,0,z,()=>{world.rotation.y=-Math.atan2(u[1],u[0]);for(const s of[-1,1])box(2.3,.05,.1,snowy(0xb9b2a4),0,0,s*.76,'stone')})}}
// ---------- 쉼터 ----------
const REST={
공터(h){const p=Array.from({length:22},(_,i)=>{const a=i*.2856,q=1+.06*Math.sin(a*3+h);return[Math.sin(a)*.98*q,Math.cos(a)*.82*q]});blob(p,snowy(0xcdb98a,.5),.008);const pipe=(x,y,z)=>{const c=snowy(0xb8b6ae,.3);for(const [r,k] of[[.21,1],[.155,-1]]){const g1=new THREE.CylinderGeometry(r,r,.86,18,1,true),m=mesh(g1,k>0?c:blend(c,0,.35),x,y,z);m.rotation.x=1.571;m.material.side=k>0?0:1}for(const s of[-1,1]){const r=mesh(new THREE.RingGeometry(.155,.21,18),c,x,y,z+s*.43);if(s<0)r.rotation.y=3.1416}};pipe(-.5,.22,-.3);pipe(-.07,.22,-.3);pipe(-.285,.58,-.3);
const o={p:[.42,0,.25],a:[0,1,0],m:.13,s:4.4};live(ball(.075,0xffffff,.42,.21,.25),'둥실',o);for(let i=0;i<4;i++)live(ball(.022,0x2b2b30,.42+Math.sin(i*1.57)*.055,.21+(i%2?.045:-.03),.25+Math.cos(i*1.57)*.055),'둥실',o);for(const s of[-1,1])cyl(.018,.022,.4,0xfaf7ee,.62+s*.2,0,-.52,6);box(.44,.03,.03,0xfaf7ee,.62,.4,-.52);for(let i=0;i<5;i++)box(.006,.38,.006,0xdfe6e8,.46+i*.08,.01,-.56)},
놀이터(h){const p=Array.from({length:24},(_,i)=>{const a=i*.2618,q=Math.pow(Math.pow(Math.abs(Math.sin(a)),4)+Math.pow(Math.abs(Math.cos(a)),4),-.25);return[Math.sin(a)*.98*q,Math.cos(a)*.82*q]});blob(p,snowy(0xe6d2a2,.5),.008);
// 그네
{const x=-.52,z=-.42,c=0x3f7fc4;for(const s of[-1,1])for(const q of[-1,1]){const l=cyl(.02,.024,.84,c,x+s*.4,0,z+q*.14,7);l.rotation.x=-q*.17}const b=cyl(.02,.02,.84,c,0,0,0,7);b.rotation.z=1.571;b.position.set(x,.82,z);for(const s of[-1,1]){const o={p:[x+s*.19,.82,z],a:[1,0,0],m:.42,s:1.2,h:s>0?0:.3};for(const q of[-.06,.06])live(cyl(.005,.005,.56,0xd9dee2,x+s*.19+q,.26,z,4),'흔들',o);live(box(.17,.025,.09,s>0?0xe8574a:0xf5c542,x+s*.19,.24,z),'흔들',o)}}
// 미끄럼틀
{const x=.5,z=-.3;for(const a of[-1,1])for(const b of[-1,1])box(.035,.86,.035,0xe8574a,x+a*.15,0,z-.18+b*.15);box(.34,.03,.34,0xf5c542,x,.5,z-.18);cyl(0,.32,.24,0x57b894,x,.86,z-.18,4).rotation.y=.785;const s=box(.25,.025,.82,0xf5c542,x,.25,z+.3);s.rotation.x=.66;for(const q of[-1,1]){const r=box(.02,.075,.82,0xf08a34,x+q*.125,.25,z+.3);r.rotation.x=.66}for(let i=0;i<4;i++)box(.24,.022,.03,0x3f7fc4,x,.1+i*.12,z-.37)}
// 시소
{const x=-.42,z=.36;cyl(.03,.09,.17,0x7a8a94,x,0,z,8);const o={p:[x,.18,z],a:[0,0,1],m:.24,s:1.1};live(box(.86,.03,.1,0x57b894,x,.17,z),'흔들',o);for(const s of[-1,1]){live(box(.02,.09,.02,0xe8574a,x+s*.3,.2,z),'흔들',o);live(box(.02,.02,.12,0xe8574a,x+s*.3,.28,z),'흔들',o)}}
{const o={p:[.3,.05,.52],a:[1,0,0],m:.2,s:1.5};live(ball(.1,0xf48fb1,.3,.24,.52),'흔들',o);live(ball(.065,0xf48fb1,.3,.35,.6),'흔들',o);cyl(.03,.03,.14,0x8a929a,.3,.01,.52,8)}},
낚시터(h,r){const s=r.s||1,wd=snowy(0xa8743f,.4);for(let i=0;i<8;i++)box(.17,.04,.66,i%2?wd:blend(wd,0xffffff,.1),s*(.16+i*.185),.1,.0,'brick');for(const x of[.2,.8,1.4])for(const q of[-1,1])cyl(.03,.035,.24,0x7a5233,s*x,-.06,q*.3,6);
at3(-s*.42,0,-.34,()=>{const c=snowy(0x6b9a8a,.4);box(.6,.42,.5,snowy(0xd9b98a,.3),0,0,0,'brick');const q=gable(.6,.22,.5,c,0,.42,0);box(.3,.05,.12,0x8a5a34,0,.2,.28);box(.36,.18,.02,0x4a3a2a,0,.22,.252)});cyl(.012,.012,.72,0xfaf7ee,-s*.1,0,.5,5);const u=cyl(0,.34,.16,[0xe8574a,0x3f7fc4,0x57b894][h%3],-s*.1,.66,.5,10);thing('bucket',s*.62,.14,-.2,.15);if(thOn())thing('fish',s*.42,.15,-.18,.07,1);for(let i=0;i<2;i++){cyl(.075,.075,.1,0x8a5a34,s*(.95+i*.0),.14,-.18+i*.36,10)}
const o={p:[s*1.75,0,.18],a:[0,1,0],m:.02,s:2.6};live(ball(.03,0xe8574a,s*1.78,.045,.16),'둥실',o);{const w=ring(.09,.008,0xe6f7fd,s*1.78,.026,.16);w.rotation.x=1.571}},
분수터(h){const st=snowy(0xe2d8c4,.4);cyl(.95,.95,.02,st,0,-.005,0,30).scale.z=.86;cyl(.78,.78,.02,snowy(0xcdb99a,.4),0,.002,0,30).scale.z=.86;cyl(.4,.43,.15,0xd5cfc2,0,0,0,24,'stone');cyl(.35,.35,.02,0x6cc3e0,0,.14,0,24);cyl(.05,.08,.34,0xd5cfc2,0,.1,0,12);cyl(.2,.06,.07,0xd5cfc2,0,.42,0,18);cyl(.17,.17,.012,0x8fd6ec,0,.485,0,18);if(view!=='all'&&!env.snow){for(let i=0;i<10;i++){const a=i*.6283;live(ball(.024,0xe6f7fd,0,.5,0),'물줄기',{p:[0,.5,0],a:[Math.sin(a),0,Math.cos(a)],m:.27,s:.8,h:(i*.37)%1})}}
for(const [x,z,r] of[[-.74,0,1.571],[.74,0,-1.571]])at3(x,0,z,()=>{world.rotation.y=r;benchHere()});for(const [x,z] of[[-.62,-.58],[.62,-.58],[-.62,.58],[.62,.58]]){cyl(.13,.1,.12,0xc9a27a,x,0,z,10);for(let i=0;i<5;i++){HOME.leaf(.055,HOME.green({snow:env.snow},i),x+Math.sin(i*1.26)*.07,.15,z+Math.cos(i*1.26)*.07);if(!env.snow)HOME.leaf(.035,HOME.BLOOM[(i+h)%6],x+Math.sin(i*1.26)*.07,.2,z+Math.cos(i*1.26)*.07)}}},
'나무 그늘'(h){const c=env.snow?0xe3edf0:[0x5fa85a,0xf2a9c4,0xe0952f][{봄:1,가을:2}[env.s]??0];cyl(.09,.16,.95,0x7a5233,-.25,0,-.3,9);windy(-.25,-.3,.02,()=>{for(let i=0;i<9;i++){const a=i*2.4,q=.12+.3*((i*.618)%1);mesh(new THREE.IcosahedronGeometry(.3+(i%3)*.05,1),blend(c,i%2?0xffffff:0x2f5a2a,.12),-.25+Math.sin(a)*q,1.05+(i*.37%1)*.42,-.3+Math.cos(a)*q)}});
box(.72,.012,.52,0xe8574a,.35,.004,.32);for(let i=0;i<4;i++)box(.09,.014,.52,0xfdfaf2,.09+i*.18,.004,.32);box(.17,.12,.12,0xb98545,.5,.02,.24,'brick');for(let i=0;i<3;i++)box(.15,.03,.11,ROOFS[(h+i*3)%16],.2,.018+i*.031,.36).rotation.y=i*.3;thing('apple',.4,.02,.42,.06);{const o={p:[-.02,1.0,-.12],a:[1,0,0],m:.3,s:1};for(const q of[-.07,.07])live(cyl(.006,.006,.66,0xd9c08a,-.02+q,.34,-.12,4),'흔들',o);live(box(.21,.025,.1,0x8a5a34,-.02,.32,-.12),'흔들',o)}},
텃밭(h){const so=snowy(0x8a6242,.5);for(let r=0;r<3;r++){box(1.5,.07,.24,so,0,0,-.42+r*.4);for(let i=0;i<7;i++){const x=-.62+i*.207,z=-.42+r*.4,k=(r+h)%3;windy(x,z,.4,()=>{if(env.snow){HOME.leaf(.05,0xe3edf0,x,.09,z);return}if(k===0){for(let q=0;q<3;q++)HOME.leaf(.05,0x6fae4a,x+Math.sin(q*2.1)*.035,.1,z+Math.cos(q*2.1)*.035);}else if(k===1){cyl(.008,.01,.22,0x5a8a3a,x,.05,z,5);HOME.leaf(.045,0x5fa85a,x,.2,z);HOME.leaf(.028,0xe8402f,x+.035,.15,z+.02)}else{HOME.leaf(.065,0x9ccf6a,x,.1,z);HOME.leaf(.045,0xc4e39a,x,.13,z)}})}}
for(let i=0;i<9;i++)box(.035,.2,.02,0xfdfaf2,-.8+i*.2,0,-.72);box(1.66,.02,.02,0xfdfaf2,0,.13,-.72);at3(.0,0,-.62,()=>{if(thOn())return;cyl(.02,.02,.6,0x7a5233,0,0,0,5)});thing('bucket',.86,0,.2,.16)}
};
// 쉼터에서 노는 자리: [x, z, 바라보는 쪽, 하는 일, 손에 든 것, 자세, 몸짓]. 낚시는 물가 쪽을 봅니다
const RESTACT={공터:[[.2,.45,.6,'공놀이를 하고 있어요',null,'Cheer','뛰기'],[.75,.5,-.9,'공을 쫓아다니고 있어요',null,'wave','춤']],놀이터:[[0,.62,3.0,'놀이터에서 뛰어놀고 있어요',null,'Cheer','뛰기'],[.62,.68,.2,'친구를 부르고 있어요',null,'wave','흔들']],낚시터:[],분수터:[[-.1,.68,.1,'분수 앞에서 사진을 찍고 있어요','카메라','hold','둘러보기']],'나무 그늘':[[.75,.55,-.6,'나무 그늘에서 노래하고 있어요','마이크','wave','흔들']],텃밭:[[-.35,.66,3.1,'텃밭에 물을 주고 있어요','물뿌리개','hold']]};
// 낚시터는 칸이 넓어진 만큼 물가로 당겨 놓습니다
const restX=r=>r.x+(r.s||0)*(1-.79/AK);
const restOf=(g,r)=>[...warp(g,restX(r)*S,r.z*S),tiltOf(g,r.x*S,r.z*S)];
function restMeshes(g,L){for(const r of L.rests){const [x,z,t]=restOf(g,r);if(feClear(x,z))continue;at3(x,0,z,()=>{world.rotation.y=t;REST[r.k](hash(g+r.z),r)})}}
// 쉼터에 사람을 보냅니다. 한 마을에 몇 명만 가고 나머지는 골목을 거닙니다
function restPeople(g,L){const free=actors.filter(a=>!a.fix&&!a.sit&&MAN(a.x.k)&&a.b);let left=Math.floor(free.length*.4);for(const r of L.rests){const [X,Z,t]=restOf(g,r),c=Math.cos(t),n=Math.sin(t),put=(x,z)=>[X+x*c+z*n,Z-x*n+z*c];
if(r.k==='낚시터'&&left-->0){const a=free.shift(),s=r.s,p=put(s*1.42,.12);if(!a)return;const P=a.g.parent;P.remove(a.g);a.g=person({...a.x,t:'낚싯대'},dye(a.b,a.i,a.x));P.add(a.g);a.fix=[...p,t+s*1.571];a.job='fish';a.jy=.14;place(a)}
for(const q of RESTACT[r.k]){if(left--<=0)return;const a=free.shift();if(!a)return;a.fix=[...put(q[0],q[1]),t+q[2]];a.act=q.slice(3);a.g.userData.book.visible=false;a.read=false;if(a.x.t&&a.x.t!=='없음'&&a.act[1])a.act[1]=null;lend(a,a.act[1]);place(a)}}}
// ---------- 놓아 둔 물건 지키기 ----------
// 새 길이나 개울, 집과 겹치게 된 물건은 가장 가까운 빈 땅으로 옮깁니다. 하나도 지우지 않고, 처음 자리는 cfg.deco0에 남깁니다
const TIDY={};
// 마을이 네모이던 때 모서리 밖에 놓인 물건을 새 둘레 곁으로 한 번만 옮깁니다. 그 뒤에 직접 멀리 놓는 물건은 그대로 둡니다. 옮기기 전 자리는 cfg.rim0에 남습니다
function pullAll(){if(cfg.rimv)return;cfg.rimv=1;for(const g in cfg.deco||{}){const bs=inG(g),a=cfg.deco[g];if(bs.length&&Array.isArray(a)&&a.length)pullIn(g,layout(bs,g),a)}keep()}
function pullIn(g,L,a){const R=rimOf(g,L),was=a.map(d=>d.slice());let ch=false;a.forEach((d,n)=>{if(rimAt(R,d[1]*Q,d[2]*Q)<7.5)return;const w=warp(g,d[1]*Q,d[2]*Q),P=outline(g,L,3.6+n%3*1.2);let p=P[0],m=1e9;for(const q of P){const e=Math.hypot(q[0]-w[0],q[1]-w[1]);if(e<m){m=e;p=q}}const [x,z]=unwarp(g,...p),i0=Math.round(x/Q),j0=Math.round(z/Q);
for(let r=0;r<40;r++)for(let k=0;k<Math.max(1,r*6);k++){const e=k/Math.max(1,r*6)*6.2832,i=i0+Math.round(Math.sin(e)*r),j=j0+Math.round(Math.cos(e)*r),v=rimAt(R,i*Q,j*Q);if(v<3||v>8||Math.abs(i)>=DMAX||Math.abs(j)>=DMAX||!roomFor(g,L,a,d,i*Q,j*Q))continue;d[1]=i;d[2]=j;ch=true;return}});
if(ch)(cfg.rim0=cfg.rim0||{})[g]=was}
// 다리처럼 물 위에 놓는 물건(wet)은 개울 위에도 놓입니다
const useFor=(g,L,D,x,z,pad)=>{const u=landUse(g,L,x,z,pad);return D.wet&&u==='개울'?'':u};
// 가운데 큰 건물이 선 자리 (halls.js의 크기와 맞춥니다)
const inHall=(x,z,pad=0)=>Math.abs(x)*AK<2.55+pad&&z>-3.3-pad&&z<2.15+pad;
function roomFor(g,L,a,d,x,z){const D=DECO[d[0]]||{},b=D.big||.3;if(useFor(g,L,D,x,z,b*.6)||inHall(x,z,b*.7))return false;if(L.some(p=>onLot(g,p,x,z,.85+b*.5,.85+b*.5,.95+b*.5)))return false;const w=warp(g,x,z);return!a.some(o=>{if(o===d||!DECO[o[0]]||DECO[o[0]].flat)return false;const q=warp(g,o[1]*Q,o[2]*Q);return Math.hypot(q[0]-w[0],q[1]-w[1])<(b+(DECO[o[0]].big||.3))*.62})}
function tidy(g){const a=cfg.deco&&cfg.deco[g],bs=inG(g);if(!a||!a.length||!bs.length)return;const L=layout(bs,g),key=[bs.length,a.length,L.w,L.j0,L.j1,String(L)].join();if(TIDY[g]===key)return;let ch=false;const was=a.map(d=>d.slice());
for(const d of a){const D=DECO[d[0]];if(!D||D.flat||roomFor(g,L,a,d,d[1]*Q,d[2]*Q)||!useFor(g,L,D,d[1]*Q,d[2]*Q,(D.big||.3)*.6)&&!inHall(d[1]*Q,d[2]*Q,(D.big||.3)*.5)&&!L.some(p=>{const e=(D.big||.3)*.5;return onLot(g,p,d[1]*Q,d[2]*Q,.85+e,.85+e,.95+e)}))continue;
let hit=null;for(let r=1;r<64&&!hit;r++)for(let k=0;k<r*8&&!hit;k++){const e=k/(r*8)*6.2832,m=1/Math.max(Math.abs(Math.sin(e)),Math.abs(Math.cos(e))),i=d[1]+Math.round(Math.sin(e)*m*r),j=d[2]+Math.round(Math.cos(e)*m*r);if(Math.abs(i)<DMAX&&Math.abs(j)<DMAX&&roomFor(g,L,a,d,i*Q,j*Q))hit=[i,j]}if(hit){d[1]=hit[0];d[2]=hit[1];ch=true}}
TIDY[g]=key;if(ch){cfg.deco0=cfg.deco0||{};if(!cfg.deco0[g])cfg.deco0[g]=was;keep()}}
// 개울에 빠지지 않게: 다리가 있는 곳만 건넙니다. 직접 놓은 다리로도 건널 수 있습니다
function dry(g,L,p){const [x,z]=unwarp(g,p[0],p[1]),cx=creekX(g,z),d=(x-cx)*AK;if(Math.abs(d)>.78)return p;const v=z/S-.5,j=Math.round(v);if(L.br.includes(j)&&Math.abs(v-j)*S<.42)return p;if(decoOf(g).some(e=>/^vw?brg?$/.test(e[0])&&Math.abs(e[2]*Q-z)<.42&&Math.abs(e[1]*Q-cx)*AK<.6))return p;if(offLine(roadLine(g,L),...p)<.75)return p;return warp(g,cx+(d<0?-.79:.79)/AK,z)}
