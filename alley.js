// ---------- 이야기 골목: 집을 골목마다 묶고, 개울과 쉼터를 사이에 놓습니다 ----------
// 마을은 칸으로 되어 있습니다. 칸 [x,z]는 한 채의 자리이고, z줄 앞(z+.5)이 그 줄의 골목길입니다. 가운데 3x3칸은 장르 건물이 있는 광장,
// x=2 줄은 위에서 아래로 흐르는 개울입니다. warp()가 칸 좌표를 살짝 굽은 실제 자리로 바꿉니다.
// 집을 옮긴 자리는 책의 al에 남습니다. 예전 둥근 마을에서 옮긴 자리(lot)는 지우지 않고 두며, 친구의 초대 글에서만 씁니다.
// 이 파일은 index.html보다 먼저 읽히고, index.html의 함수는 불릴 때 찾아 씁니다.
const AK=.98,AX=2; // 칸의 가로 너비 비율(집과 집 사이에 작은 정원만큼 틈이 남습니다), 개울이 있는 줄
const BEND={};
const bendOf=g=>BEND[g]||(BEND[g]=(h=>({p:(h%628)/100,q:((h>>>9)%628)/100,s:h}))(hash(g+' 골목')));
function warp(g,x,z){const b=bendOf(g);return[x*AK+.75*(Math.sin(z*.17+b.p)-Math.sin(b.p)),z+.7*(Math.sin(x*.2+b.q)-Math.sin(b.q))]}
function unwarp(g,X,Z){const b=bendOf(g);let x=X/AK,z=Z;for(let i=0;i<9;i++){z=Z-.7*(Math.sin(x*.2+b.q)-Math.sin(b.q));x=(X-.75*(Math.sin(z*.17+b.p)-Math.sin(b.p)))/AK}return[x,z]}
const lotAt=(g,p)=>warp(g,p[0]*S,p[1]*S),reachOf=(g,r)=>r*1.08;
// 집이 골목길을 바라보게 하는 각도
const lotTurn=(g,p)=>{const a=warp(g,p[0]*S-1,p[1]*S+.9),b=warp(g,p[0]*S+1,p[1]*S+.9);return-Math.atan2(b[1]-a[1],b[0]-a[0])};
// 개울 가운데 줄의 x (칸 좌표). 마을 밖으로 나가면 크게 굽이칩니다
const creekX=(g,z)=>{const b=bendOf(g);return AX*S+.24*Math.sin(z*.55+b.q)+Math.max(0,Math.abs(z)-16)*.35*Math.sin(z*.11+b.p)};
// ---------- 칸 나누기 ----------
// 한 줄에 쉼터가 하나씩 있습니다. 골목이 열려야 그 쉼터도 생깁니다
const RESTK=['공터','놀이터','낚시터','분수터','나무 그늘','텃밭'];
function rowsOf(g,w){const h=bendOf(g).s,R=[],xs=[];for(let x=-w-2;x<=w+2;x++)if(x!==AX)xs.push(x);const full=(z,i)=>{// 광장 바로 뒤에는 늘 낚시터를, 바로 앞에는 큰 건물이 보이도록 가운데를 비워 다른 쉼터를 둡니다
const K1=RESTK.filter(q=>q!=='낚시터'),k=z===-2||i&&i%6===5?'낚시터':K1[(h+i*(1+h%2*2))%5],near=[AX-1,AX+1][(h>>>i)&1],inner=z===2?0:[-1,0,-2][(h>>>(i+3))%3],rx=k==='낚시터'?near:inner;R.push({z,xs:xs.filter(x=>x!==rx),rest:{k,x:rx,z,s:k==='낚시터'?(rx<AX?1:-1):0}})},side=z=>{R.push({z,xs:xs.filter(x=>x<-1),side:1},{z,xs:xs.filter(x=>x>AX),side:1})};
full(2,1);side(1);side(0);full(-2,0);side(-1);for(let i=3;i<=Math.max(w+2,3);i++){full(-i,i*2-4);full(i,i*2-3)}return R}
// ---------- 골목 이름: 같은 시리즈, 같은 작가, 비슷한 이야기, 만난 계절, 두께 순서로 묶습니다 ----------
const ALLEYH={마법학교:'마법',돌문방:'마법',바위감옥:'마법',마법시합장:'마법',비밀본부:'마법',마법약공방:'마법',마법은행:'마법',마법탑:'마법',등대:'바다',바닷가오두막:'바다',배집:'바다',천문대:'별빛',우주기지:'별빛',온실:'숲속',풍차:'숲속',농장:'숲속',산장:'숲속',언덕집:'숲속',12:'숲속',탐정사무소:'수수께끼',대저택:'수수께끼',흉가:'으스스한',편의점:'동네 가게',서점:'책방',빵집:'맛있는',식당:'맛있는',학교:'학교',11:'옛이야기',초가집:'옛이야기',신전:'옛이야기',13:'왕국',요새:'왕국',기차역:'기차',호텔:'불빛',회사:'일하는 사람들'};
const SEASON=['겨울','겨울','봄','봄','봄','여름','여름','여름','가을','가을','가을','겨울'];
const auOf=b=>String(b.author||'').replace(/\([^)]*\)|\[[^\]]*\]/g,' ').split(/[,;·/|&]|\s외\s?\d*|\s(지음|글|저|옮김|그림)\b/)[0].replace(/\s*(지은이|지음|글쓴이|글|저|외)\s*:?\s*$/,'').replace(/^(지은이|글|저)\s*:\s*/,'').trim();
const headOf=t=>String(t||'').replace(/[(\[（【].*$/,'').split(/\s*[:：]\s*|\s+[-–—]\s*/)[0].trim(),baseOf=t=>headOf(t).replace(/\s*(제?\s*\d{1,3}\s*(권|부|편)?|상|중|하)$/,'').trim();
function sameHead(a){const p=a.map(b=>headOf(b.title));let k=0;while(p.every(s=>s[k]&&s[k]===p[0][k]))k++;return p[0].slice(0,k).replace(/\s*(와|과|의|시리즈|제?\d*권?)?[\s,.:·~!?-]*$/,'').trim()}
function alleyGroups(bs,idx){const out=[],left=new Set(idx),by=(f,min,name)=>{const m=new Map();for(const i of left){const k=f(bs[i]);if(!k)continue;m.has(k)?m.get(k).push(i):m.set(k,[i])}for(const [k,a] of m)if(a.length>=min){a.forEach(i=>left.delete(i));out.push({n:name(k,a.map(i=>bs[i])),a})}};
const real=b=>!b.anon&&b.title;
by(b=>real(b)&&/\d|상$|하$/.test(headOf(b.title).slice(-3))&&norm(baseOf(b.title)).length>1&&norm(baseOf(b.title)),2,(k,a)=>baseOf(a[0].title));
by(b=>real(b)&&norm(auOf(b)),2,(k,a)=>{const s=sameHead(a);return s.length>2?s:auOf(a[0])});
const tie=b=>{if(!real(b))return'';const w=STORY_W.find(x=>x[0].test(b.title)),s=storyOf(b);return ALLEYH[s.sure&&s.h!==null?s.h:w&&w[1]!==null?w[1]:'']||''};by(tie,2,k=>k);
const day=b=>{const m=String(b.start||b.end||b.date||'').match(/^(\d{4})-(\d\d)/);return m?[+m[1],+m[2]]:null},thick=b=>{const n=pagesOf(b);return!n?'이웃':n<=200?'얇은 책':n<=350?'도톰한 책':'두꺼운 책'};
const rest=[...left].filter(i=>real(bs[i])),days=new Set(rest.map(i=>{const d=day(bs[i]);return d?d.join():''}));
// 만난 날이 여러 달에 걸쳐 있을 때만 계절로 묶습니다. 한꺼번에 등록한 책은 날짜가 뜻이 없어 두께로 묶습니다
if(days.size>2)by(b=>{const d=real(b)&&day(b);return d?`${d[1]===12?d[0]+1:d[0]}${SEASON[d[1]-1]}`:''},2,(k,a)=>{const d=day(a[0]);return`${d[0]}년 ${SEASON[d[1]-1]}`});
by(b=>real(b)&&thick(b),2,k=>k);if(left.size)out.push({n:left.size>1&&real(bs[[...left][0]])?'이웃':'',a:[...left]});
return out}
// ---------- 배치 ----------
const alleyLot=(L,p)=>Array.isArray(p)&&L.cells.has(p[0]+','+p[1]);
let LAYC=null;
// 이 배치로 바뀌기 전에 꾸며 둔 빈 자리(cfg.yard)는 되도록 비워 둡니다. 처음 한 번만 적고, 뒤에 놓는 물건 때문에 집이 움직이지는 않습니다
function yards(){if(cfg.yard)return;const Y={},put=(g,x,z)=>{const k=Math.round(x/S)+','+Math.round(z/S);(Y[g]=Y[g]||new Set()).add(k)};for(const g in cfg.deco||{})for(const d of cfg.deco[g])put(g,d[1]*Q,d[2]*Q);for(const g in cfg.way||{})for(const k in cfg.way[g]){const a=cfg.way[g][k];for(let i=0;i+1<a.length;i+=2)put(g,a[i]*WC,a[i+1]*WC)}cfg.yard={};for(const g in Y)cfg.yard[g]=[...Y[g]];keep()}
function layout(bs,g){g=g||bs[0]?.genre||pick;const yard=new Set(!visit&&cfg.yard&&cfg.yard[g]||[]),key=g+'\n'+[...yard].join(';')+'\n'+bs.map(b=>[b.title,b.author,b.start,b.end,b.pages,b.anon?1:0,visit?b.lot:b.al,storyOf(b).h].join('|')).join('\n');LAYC=LAYC||new Map();const old=LAYC.get(key);if(old)return old;
let w=1,rows;for(;;w++){rows=rowsOf(g,w);if(w>=2&&rows.reduce((n,r)=>n+r.xs.length,0)>=bs.length*1.3||w===1&&bs.length<=14)break}
const out=[],cells=new Map(),// 골목마다 네 자리에 하나쯤은 정원으로 남겨 둡니다. 자리가 모자랄 때만 씁니다
free=rows.map(r=>[-1,1].flatMap(s=>{const a=r.xs.filter(x=>(x-AX)*s>0&&!yard.has(x+','+r.z));return a.slice(0,a.length-(a.length>>2))}));let spare=true;rows.forEach((r,i)=>r.xs.forEach(x=>cells.set(x+','+r.z,i)));out.cells=cells;out.w=w;out.g=g;
const at=(i,p)=>{out[i]=p;const r=cells.get(p[0]+','+p[1]);free[r]=free[r].filter(x=>x!==p[0])};
bs.forEach((b,i)=>{const p=visit?b.lot:b.al;if(alleyLot(out,p)&&!out.some(q=>String(q)===String(p)))at(i,p.slice())});
const signs1=[],groups=alleyGroups(bs,bs.map((_,i)=>i)),runs=l=>l.reduce((a,x)=>{const r=a[a.length-1];r&&x-r[r.length-1]<=2?r.push(x):a.push([x]);return a},[]);
const cap=2*w+1;for(const G of groups){const name=G.n&&G.n+(/ 골목$/.test(G.n)?'':' 골목'),todo=G.a.filter(i=>!out[i]);let part=0;const pin=G.a.find(i=>out[i]);
while(todo.length){let best=null;const need=Math.min(cap,todo.length);
// 이미 자리를 정한 이웃의 골목을 먼저, 다음은 한 번에 들어가는 첫 골목(빈 골목은 모자라도 건너뛰지 않습니다), 없으면 가장 긴 빈자리
if(pin!==undefined&&!part){const r=cells.get(String(out[pin]));if(free[r].length)best=[r,free[r]]}
if(!best)for(let r=0;r<rows.length&&!best;r++){if(rows[r].side&&need<rows[r].xs.length&&w<3&&r>4)continue;const f=runs(free[r]).find(a=>a.length>=need)||!rows[r].side&&!out.some(p=>p&&p[1]===rows[r].z)&&runs(free[r]).sort((a,b)=>b.length-a.length)[0];if(f)best=[r,f]}
if(!best){let m=0;for(let r=0;r<rows.length;r++)for(const f of runs(free[r]))if(f.length>m){m=f.length;best=[r,f]}}
if(!best&&spare){spare=false;rows.forEach((r,j)=>free[j]=r.xs.filter(x=>!out.some(p=>p&&p[0]===x&&p[1]===r.z)));continue}
if(!best)break;const got=best[1].slice(0,Math.min(need,best[1].length)),z=rows[best[0]].z,m0=todo[0];part++;got.forEach(x=>at(todo.shift(),[x,z]));if(name)signs1.push({n:name,x:got[0],z,k:got.length,m0})}}
// 남는 자리를 골목 안에 고르게 나눕니다. 순서는 그대로여서 같은 골목의 책은 계속 나란히 섭니다. 직접 옮긴 집은 움직이지 않습니다
const set1=new Set();bs.forEach((b,i)=>{const p=visit?b.lot:b.al;if(out[i]&&Array.isArray(p)&&String(p)===String(out[i]))set1.add(i)});
rows.forEach((r,j)=>{for(const s of[-1,1]){const side=x=>(x-AX)*s>0,own=[],held=new Set();out.forEach((p,i)=>{if(p&&p[1]===r.z&&side(p[0])&&cells.get(String(p))===j)set1.has(i)?held.add(p[0]):own.push(i)});let xs=r.xs.filter(x=>side(x)&&!held.has(x)&&!yard.has(x+','+r.z));if(xs.length<own.length)xs=r.xs.filter(x=>side(x)&&!held.has(x));own.sort((a,b)=>out[a][0]-out[b][0]);own.forEach((i,k)=>out[i]=[xs[Math.floor((k+.5)*xs.length/own.length)],r.z])}free[j]=r.xs.filter(x=>!out.some(p=>p&&p[0]===x&&p[1]===r.z))});
for(const s of signs1)s.x=out[s.m0][0];
// 자리가 모자라면(있을 수 없지만) 바깥 줄에 놓습니다
let far=1;bs.forEach((b,i)=>{if(!out[i]){out[i]=[-w-2+(far%(2*w+3)),w+3+(far/(2*w+3)|0)];far++}});
out.signs=signs1.filter(s=>s.k>1||signs1.filter(t=>t.n===s.n).length===1);
const zs=out.map(p=>p[1]),z0=Math.min(-2,...zs),z1=Math.max(1,...zs);out.rests=rows.filter(r=>r.rest&&(zs.includes(r.z)||Math.abs(r.z)===2)).map(r=>r.rest);const zz=[...zs,...out.rests.map(r=>r.z)];
out.j0=Math.min(-2,...zz);out.j1=Math.max(1,...zz);out.i0=-w-3;out.i1=w+2;
// 다리는 마을마다 둘입니다. 광장 바로 앞 골목과, 거기서 떨어진 뒤쪽 골목에 놓습니다. 다른 골목은 개울가 길로 이어집니다
out.br=[1,Math.max(-4,out.j0)];
out.free=[];rows.forEach((r,i)=>{if(r.z>=out.j0&&r.z<=out.j1)for(const x of free[i])out.free.push([x,r.z])});
if(LAYC.size>60)LAYC.clear();LAYC.set(key,out);return out}
// 마을 둘레: 모서리가 둥근 모양을 m만큼 넓혀 그립니다
function outline(g,L,m=0,n=96){const x0=(L.i0+.22)*S,x1=(L.i1+.78)*S,z0=(L.j0-.52)*S,z1=(L.j1+1)*S,cx=(x0+x1)/2,cz=(z0+z1)/2,a=(x1-x0)/2+m/AK,b=(z1-z0)/2+m;return Array.from({length:n},(_,i)=>{const t=i/n*6.28319,s=Math.sin(t),c=Math.cos(t),q=Math.pow(Math.pow(Math.abs(s),5)+Math.pow(Math.abs(c),5),-.2);return warp(g,cx+s*q*a,cz+c*q*b)})}
// 물건 밑에 까는 둥근 바닥
const ringPts=(g,r,n)=>Array.from({length:n},(_,i)=>{const t=i/n*6.28319,q=1+.05*Math.sin(t*3+1);return[Math.sin(t)*r*q,Math.cos(t)*r*q]});
const midOf=(g,L)=>warp(g,((L.i0+L.i1+1)/2)*S,((L.j0+L.j1)/2+.2)*S);
const wideOf=p=>p.reduce((m,q)=>Math.max(m,Math.hypot(q[0],q[1])),0);
const inPoly=(P,x,z)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if(P[i][1]>z!==P[j][1]>z&&x<(P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0])r=!r;return r};
const offLine=(P,x,z)=>{let m=1e9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));m=Math.min(m,Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z))}return m};
const roadLine=(g,L)=>L.road||(L.road=outline(g,L,1.75,96));
// 땅의 쓰임. x, z는 unwarp한 칸 좌표, pad는 물건의 반지름
function landUse(g,L,x,z,pad=.3){const cx=creekX(g,z);if(Math.abs(x-cx)*AK<.72+pad*.8)return'개울';const u=x/S,v=z/S;
for(const r of L.rests)if(Math.abs(x-restX(r)*S)*AK<.85+pad*.6&&Math.abs(z-r.z*S)<.8+pad*.6)return'쉼터';
for(let j=L.j0;j<=L.j1;j++)if(Math.abs(z-(j+.5)*S)<.4+pad*.7&&u>L.i0+.4&&u<L.i1+.6&&!((j===-1||j===0)&&u>-1.6&&u<1.5))return'골목길';
if(v>L.j0+.4&&v<L.j1+.6)for(const i of[L.i0,1,2,L.i1])if(Math.abs(x-(i+.5)*S)*AK<.24+pad*.6)return'골목길';
if(hasRoad()&&offLine(roadLine(g,L),...warp(g,x,z))<.75+pad*.8)return'찻길';return''}
// ---------- 다니는 길 ----------
// 사람은 칸 모서리(i+.5, j+.5)를 이은 골목길과 개울가 길로만 다닙니다
function nodeIn(L,i,j){return i>=L.i0&&i<=L.i1&&j>=L.j0&&j<=L.j1&&!((i===-1||i===0)&&(j===-1||j===0))}
function linkOK(L,a,b){if(!nodeIn(L,...a)||!nodeIn(L,...b))return false;if(a[1]===b[1]){const j=a[1],i=Math.min(a[0],b[0]);return i!==1||L.br.includes(j)}const i=a[0],j=Math.min(a[1],b[1]);return i===L.i0||i===L.i1||i===1||i===2||i===-2&&j>=-2&&j<=0}
const stepsOf=(L,n)=>[[1,0],[-1,0],[0,1],[0,-1]].map(d=>[n[0]+d[0],n[1]+d[1]]).filter(m=>linkOK(L,n,m));
// ---------- 그리기 ----------
// 돌을 깐 길: 가장자리를 두르고 돌무늬를 입힙니다
function pave(pts,w,c,y,o={}){if(o.edge!==0)strip(pts,w+.16,blend(c,0x4a4030,.2),y-.004,o.loop);const m=strip(pts,w,c,y,o.loop);if(view!=='all'){const p=m.geometry.attributes.position.array,U=new Float32Array(p.length/3*2);for(let i=0;i<p.length/3;i++){U[i*2]=p[i*3]*.55;U[i*2+1]=p[i*3+2]*.55}m.geometry.setAttribute('uv',new THREE.BufferAttribute(U,2));m.material.map=tex('stone')}return m}
const line=(g,a,b,n=24)=>Array.from({length:n+1},(_,i)=>warp(g,(a[0]+(b[0]-a[0])*i/n)*S,(a[1]+(b[1]-a[1])*i/n)*S));
function creek(g,L,all){const z0=(L.j0-.52)*S,z1=(L.j1+.92)*S,a=all?z0-.62/CS:z0-62,b=all?z1+.62/CS:z1+46,n=Math.round((b-a)/.55),P=Array.from({length:n+1},(_,i)=>{const z=a+(b-a)*i/n;return warp(g,creekX(g,z),z)}),far=env.snow,W=far?0xbfdcea:0x58b4dc;
strip(P,1.72,snowy(blend(0xd9cba2,groundColor(),.25),.5),.004);strip(P,1.3,blend(W,0x1f6f9a,.18),.011);strip(P,1.02,W,.017);if(all||th()?.dark&&!n)return;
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
function roadbridge(g,L){const P=roadLine(g,L),n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],f=p=>{const u=unwarp(g,...p);return u[0]-creekX(g,u[1])};const A=f(a),B=f(b);if(A*B>0||Math.abs(A-B)>4)continue;const t=A/(A-B),x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l];strip([-1.25,-.6,0,.6,1.25].map(k=>[x+u[0]*k,z+u[1]*k]),1.5,0x9aa0a6,.026);at3(x,0,z,()=>{world.rotation.y=-Math.atan2(u[1],u[0]);for(const s of[-1,1])box(2.3,.05,.1,snowy(0xb9b2a4),0,0,s*.76,'stone')})}}
// 골목 이름을 적은 나무 팻말
function alleySigns(g,L){for(const s of L.signs){const u=s.x-.5,[x,z]=warp(g,u*S,(s.z+.36)*S),n=[...s.n].length,w=Math.min(2.6,.45+n*.19),q=new THREE.Group();if(feClear(x,z))continue;q.position.set(x,0,z);q.add(bake(()=>{cyl(.035,.045,1.0,0x6b4a2f,0,0,-.03,8);ball(.05,0xf0c23c,0,1.24,-.03);box(w+.08,.4,.05,0x5a3d28,0,.8,-.005);if(!env.snow)for(let i=0;i<5;i++)HOME.leaf(.05,HOME.green({snow:0},i),Math.sin(i*1.3)*.1,.04,Math.cos(i*1.3)*.09)}));const t=textPlane([s.n],w,.33,{bg:'#7a5233',ink:'#fff3d6'});t.position.set(0,1,.026);q.add(t);world.add(q);signs.push(q)}}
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
const restOf=(g,r)=>[...lotAt(g,[restX(r),r.z]),lotTurn(g,[r.x,r.z])];
function restMeshes(g,L){for(const r of L.rests){const [x,z,t]=restOf(g,r);if(feClear(x,z))continue;at3(x,0,z,()=>{world.rotation.y=t;REST[r.k](hash(g+r.z),r)})}}
// 쉼터에 사람을 보냅니다. 한 마을에 몇 명만 가고 나머지는 골목을 거닙니다
function restPeople(g,L){const free=actors.filter(a=>!a.fix&&!a.sit&&MAN(a.x.k)&&a.b);let left=Math.floor(free.length*.4);for(const r of L.rests){const [X,Z,t]=restOf(g,r),c=Math.cos(t),n=Math.sin(t),put=(x,z)=>[X+x*c+z*n,Z-x*n+z*c];
if(r.k==='낚시터'&&left-->0){const a=free.shift(),s=r.s,p=put(s*1.42,.12);if(!a)return;const P=a.g.parent;P.remove(a.g);a.g=person({...a.x,t:'낚싯대'},dye(a.b,a.i,a.x));P.add(a.g);a.fix=[...p,t+s*1.571];a.job='fish';a.jy=.14;place(a)}
for(const q of RESTACT[r.k]){if(left--<=0)return;const a=free.shift();if(!a)return;a.fix=[...put(q[0],q[1]),t+q[2]];a.act=q.slice(3);a.g.userData.book.visible=false;a.read=false;if(a.x.t&&a.x.t!=='없음'&&a.act[1])a.act[1]=null;lend(a,a.act[1]);place(a)}}}
// ---------- 놓아 둔 물건 지키기 ----------
// 새 길이나 개울, 집과 겹치게 된 물건은 가장 가까운 빈 땅으로 옮깁니다. 하나도 지우지 않고, 처음 자리는 cfg.deco0에 남깁니다
const TIDY={};
// 다리처럼 물 위에 놓는 물건(wet)은 개울 위에도 놓입니다
const useFor=(g,L,D,x,z,pad)=>{const u=landUse(g,L,x,z,pad);return D.wet&&u==='개울'?'':u};
// 가운데 큰 건물이 선 자리 (halls.js의 크기와 맞춥니다)
const inHall=(x,z,pad=0)=>Math.abs(x)*AK<2.55+pad&&z>-3.3-pad&&z<2.15+pad;
function roomFor(g,L,a,d,x,z){const D=DECO[d[0]]||{},b=D.big||.3;if(useFor(g,L,D,x,z,b*.6)||inHall(x,z,b*.7))return false;if(L.some(p=>Math.abs(x-p[0]*S)*AK<.85+b*.5&&z-p[1]*S>-.85-b*.5&&z-p[1]*S<.95+b*.5))return false;const w=warp(g,x,z);return!a.some(o=>{if(o===d||!DECO[o[0]]||DECO[o[0]].flat)return false;const q=warp(g,o[1]*Q,o[2]*Q);return Math.hypot(q[0]-w[0],q[1]-w[1])<(b+(DECO[o[0]].big||.3))*.62})}
function tidy(g){const a=cfg.deco&&cfg.deco[g],bs=inG(g);if(!a||!a.length||!bs.length)return;const L=layout(bs,g),key=[bs.length,a.length,L.w,L.j0,L.j1,String(L)].join();if(TIDY[g]===key)return;let ch=false;const was=a.map(d=>d.slice());
for(const d of a){const D=DECO[d[0]];if(!D||D.flat||roomFor(g,L,a,d,d[1]*Q,d[2]*Q)||!useFor(g,L,D,d[1]*Q,d[2]*Q,(D.big||.3)*.6)&&!inHall(d[1]*Q,d[2]*Q,(D.big||.3)*.5)&&!L.some(p=>Math.abs(d[1]*Q-p[0]*S)*AK<.85+(D.big||.3)*.5&&d[2]*Q-p[1]*S>-.85-(D.big||.3)*.5&&d[2]*Q-p[1]*S<.95+(D.big||.3)*.5))continue;
let hit=null;for(let r=1;r<64&&!hit;r++)for(let k=0;k<r*8&&!hit;k++){const e=k/(r*8)*6.2832,m=1/Math.max(Math.abs(Math.sin(e)),Math.abs(Math.cos(e))),i=d[1]+Math.round(Math.sin(e)*m*r),j=d[2]+Math.round(Math.cos(e)*m*r);if(Math.abs(i)<79&&Math.abs(j)<79&&roomFor(g,L,a,d,i*Q,j*Q))hit=[i,j]}if(hit){d[1]=hit[0];d[2]=hit[1];ch=true}}
TIDY[g]=key;if(ch){cfg.deco0=cfg.deco0||{};if(!cfg.deco0[g])cfg.deco0[g]=was;keep()}}
// 개울에 빠지지 않게: 다리가 있는 곳만 건넙니다. 직접 놓은 다리로도 건널 수 있습니다
function dry(g,L,p){const [x,z]=unwarp(g,p[0],p[1]),cx=creekX(g,z),d=(x-cx)*AK;if(Math.abs(d)>.78)return p;const v=z/S-.5,j=Math.round(v);if(L.br.includes(j)&&Math.abs(v-j)*S<.42)return p;if(decoOf(g).some(e=>/^vw?brg?$/.test(e[0])&&Math.abs(e[2]*Q-z)<.42&&Math.abs(e[1]*Q-cx)*AK<.6))return p;if(offLine(roadLine(g,L),...p)<.75)return p;return warp(g,cx+(d<0?-.79:.79)/AK,z)}
