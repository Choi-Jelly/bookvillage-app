// ---------- 작은 동네들: 집 다섯 채쯤이 둥근 마당을 둘러싸고, 굽은 길이 동네와 동네를 잇습니다 ----------
// 마을은 여전히 칸으로 되어 있습니다. 칸 [x,z]는 한 채의 자리 이름이고, 가로세로 세 칸이 한 동네입니다. 한가운데 칸은 마당, 그 앞 칸은 어귀(들머리)라 집을 짓지 않습니다.
// 가운데 세 칸 네모는 장르 건물이 선 광장, x=2 줄은 개울입니다. 세로줄마다 한 칸씩 어긋나 있어 길이 바둑판처럼 곧지 않습니다.
// 칸 이름은 예전 골목 마을과 같아서, 옮긴 집(al)과 놓아 둔 물건의 자리가 그대로 이어집니다. 실제로 서는 자리는 lotP()가 마당 쪽으로 살짝 옮기고 돌립니다.
const colOf=x=>x<AX?Math.round(x/3):Math.round((x-1)/3),colX=b=>b>0?3*b+1:3*b;
const colS=(g,b)=>[0,1,-1][(b%3+3)%3]*(bendOf(g).s&1?1:-1);
// 칸이 속한 동네 [가로, 세로, 동네 가운데에서의 칸 수 x, z]
function hoodOf(g,x,z){const b=colOf(x),s=colS(g,b),c=Math.round((z-s)/3);return[b,c,x-colX(b),z-(3*c+s)]}
const midZ=(g,b,c)=>3*c+colS(g,b);
// 마당을 둘러싼 자리: [가로로 옮김, 세로로 옮김, 도는 각도]
const HOFF={'-1,-1':[.03,.1,.4],'0,-1':[0,.0,0],'1,-1':[-.03,.1,-.4],'-1,0':[.05,.14,.6],'1,0':[-.05,.14,-.6],'-1,1':[.03,.02,.24],'1,1':[-.03,.02,-.24]};
function hoff(g,p){if(p[0]===AX||!Number.isInteger(p[0])||!Number.isInteger(p[1]))return[0,0,0];const h=hoodOf(g,p[0],p[1]);return!h[0]&&!h[1]?[0,0,0]:HOFF[h[2]+','+h[3]]||[0,0,0]}
// 집 한가운데의 칸 좌표
const lotP=(g,p)=>{const o=hoff(g,p);return[(p[0]+o[0])*S,(p[1]+o[1])*S]};
const lotAt=(g,p)=>warp(g,...lotP(g,p));
const tiltOf=(g,x,z)=>{const a=warp(g,x-1,z+.9),b=warp(g,x+1,z+.9);return-Math.atan2(b[1]-a[1],b[0]-a[0])};
const lotTurn=(g,p)=>tiltOf(g,...lotP(g,p))+hoff(g,p)[2];
// 그 점이 집터 안인지. a 옆 여유, b 뒤 여유, c 앞 여유
const onLot=(g,p,x,z,a,b=a,c=b)=>{const q=lotP(g,p),dz=z-q[1];return Math.abs(x-q[0])*AK<a&&dz>-b&&dz<c};
// ---------- 배치 ----------
const YARDK=['분수터','꽃밭','나무 그늘','연못','놀이터','모닥불','텃밭','찻자리','공터'],PARKK=['큰 연못','과수원','꽃 들판'];
const b0=o=>o.b+'앞집'+o.c;
const SLOTS=[[0,-1],[-1,-1],[1,-1],[-1,0],[1,0]],SPARE=[[-1,1],[1,1]];
const alleyLot=(L,p)=>Array.isArray(p)&&L.cells.has(p[0]+','+p[1]);
let LAYC=null;
// 꾸며 둔 빈 자리(cfg.yard)는 되도록 비워 둡니다. 배치가 바뀐 뒤 처음 한 번만 적습니다. 뒤에 놓는 물건 때문에 집이 움직이지는 않습니다
function yards(){if(cfg.yard&&cfg.yv===2)return;const Y={},put=(g,x,z)=>{const k=Math.round(x/S)+','+Math.round(z/S);(Y[g]=Y[g]||new Set(cfg.yard&&cfg.yard[g])).add(k)};for(const g in cfg.deco||{})for(const d of cfg.deco[g])put(g,d[1]*Q,d[2]*Q);for(const g in cfg.way||{})for(const k in cfg.way[g]){const a=cfg.way[g][k];for(let i=0;i+1<a.length;i+=2)put(g,a[i]*WC,a[i+1]*WC)}const o={...cfg.yard};for(const g in Y)o[g]=[...Y[g]];cfg.yard=o;cfg.yv=2;keep()}
function layout(bs,g){g=g||bs[0]?.genre||pick;const yard=new Set(!visit&&cfg.yard&&cfg.yard[g]||[]),key=g+'\n'+[...yard].join(';')+'\n'+bs.map(b=>[b.title,b.author,b.start,b.end,b.pages,b.anon?1:0,visit?b.lot:b.al,storyOf(b).a].join('|')).join('\n');LAYC=LAYC||new Map();const old=LAYC.get(key);if(old)return old;
const H=bendOf(g).s,out=[],pinOf=b=>{const p=visit?b.lot:b.al;return Array.isArray(p)&&p.length===2&&p.every(Number.isInteger)&&p[0]!==AX&&Math.abs(p[0])<60&&Math.abs(p[1])<60?p:null};
// 가까운 동네부터 차례로 엽니다. 앞쪽을 조금 먼저 엽니다
const ord=[],N=Math.ceil(Math.sqrt(bs.length/3))+3;for(let b=-N;b<=N;b++)for(let c=-N;c<=N;c++)if(b||c){const x=colX(b),z=midZ(g,b,c);ord.push({b,c,x,z,d:Math.hypot(x*1.02-1,z-1.3)+(hash(g+b+','+c)%10)*.02})}ord.sort((a,b)=>a.d-b.d);
const at=new Map(ord.map(o=>[o.b+','+o.c,o])),pins=new Map();bs.forEach((b,i)=>{const p=pinOf(b);if(!p)return;const h=hoodOf(g,...p),o=at.get(h[0]+','+h[1]);if(o){o.pin=(o.pin||0)+1;pins.set(i,[p,o,h])}});
// 여섯 동네에 하나쯤은 집 없이 연못이나 과수원으로 비워 둡니다
ord.forEach((o,k)=>{o.k=k;o.park=!o.pin&&bs.length>14&&k>2&&k%6===4;o.front=!o.b&&o.c===1;
o.fish=!o.b&&!o.park&&(o.c===1||o.c%2===0);o.slots=o.park?[]:(o.front?[[-1,0],...SPARE]:[...SLOTS,SPARE[hash(g+b0(o))%2]]).filter(s=>!(o.fish&&s[0]===1&&s[1]===0)).map(s=>[o.x+s[0],o.z+s[1]]);o.all=o.park?[]:[...o.slots,...[...SLOTS,...SPARE].filter(s=>!(o.fish&&s[0]===1&&s[1]===0)).map(s=>[o.x+s[0],o.z+s[1]]).filter(s=>!o.slots.some(q=>String(q)===String(s)))];o.own=[]});
const use=new Set([ord.find(o=>!o.b&&o.c===1)]),taken=new Set(),free=o=>o.slots.filter(s=>!taken.has(String(s))&&!yard.has(String(s))),put=(i,s,o)=>{out[i]=s.slice();taken.add(String(s));o.own.push(i);use.add(o)};
// 직접 옮긴 집은 그 자리에. 마당이나 어귀가 된 칸이었다면 같은 동네의 가장 가까운 빈자리에 섭니다
for(const exact of[1,0])for(const [i,[p,o]] of pins){if(out[i])continue;const s=o.all.filter(s=>!taken.has(String(s))&&(!exact||String(s)===String(p))).sort((a,b)=>Math.hypot(a[0]-p[0],a[1]-p[1])-Math.hypot(b[0]-p[0],b[1]-p[1]))[0];if(s)put(i,s,o)}
const left=bs.length-out.filter(Boolean).length;let room=0,M=0;while(M<ord.length&&(room<left||M<2)){const o=ord[M++];use.add(o);room+=free(o).length}const open=ord.slice(0,M);for(const o of use)if(!open.includes(o))open.push(o);
const groups=alleyGroups(bs,bs.map((_,i)=>i));for(const G of groups){const todo=G.a.filter(i=>!out[i]),pin=G.a.find(i=>out[i]);let first=pin===undefined?null:open.find(o=>o.own.includes(pin));
while(todo.length){const need=Math.min(6,todo.length);let o=first&&free(first).length?first:null;first=null;o=o||open.find(o=>free(o).length>=need)||open.reduce((a,o)=>free(o).length>(a?free(a).length:0)?o:a,null);
if(!o)break;const s=free(o).slice(0,need).sort((a,b)=>a[0]-b[0]||b[1]-a[1]);for(const q of s)put(todo.shift(),q,o)}}
// 자리가 모자라면(꾸민 물건이 많을 때) 남은 어느 자리든 씁니다
bs.forEach((b,i)=>{if(out[i])return;for(const o of ord){const s=o.all.find(s=>!taken.has(String(s)));if(s){put(i,s,o);return}}});
const B=[...use];out.g=g;out.w=N;out.cells=new Map();out.hoods=B;
const bx=[...B.map(o=>o.x),0],bz=[...B.map(o=>o.z),0];out.i0=Math.min(...bx)-2;out.i1=Math.max(3,Math.max(...bx)+1);out.j0=Math.min(...bz)-1;out.j1=Math.max(...bz)+1;
for(const o of B)for(const s of o.all)out.cells.set(String(s),o.k);
// 마당, 낚시터, 큰 쉼터
out.rests=[];out.parks=[];let yk=H%YARDK.length,pk=H%3;for(const o of B){if(o.park){out.parks.push({k:PARKK[pk++%3],x:o.x,z:o.z});continue}out.rests.push({k:o.yk=YARDK[yk++%YARDK.length],x:o.x,z:o.z,s:0});if(o.fish)out.rests.push({k:'낚시터',x:o.x+1,z:o.z,s:1})}
// 다리는 마을마다 둘입니다
out.br=[1,out.j0<=-5?-5:-2];
// 빈자리는 나무와 꽃으로. 네모난 마을 안에서 아직 열리지 않은 동네는 작은 숲이 됩니다
out.free=B.flatMap(o=>o.slots.filter(s=>!taken.has(String(s))));for(const o of ord)if(!use.has(o)&&o.x-1>out.i0&&o.x<=out.i1&&o.z>=out.j0&&o.z<=out.j1)for(const s of[[-1,-1],[1,-1],[0,0],[-1,1],[1,0]])out.free.push([o.x+s[0],o.z+s[1]]);
hoodWays(g,out,at);if(LAYC.size>60)LAYC.clear();LAYC.set(key,out);return out}
// ---------- 길 ----------
// 길은 칸 좌표의 점을 이은 줄입니다. 그리기, 걷기, 물건 놓기가 모두 이 줄을 씁니다. w 너비, k 길의 종류
const nk=(x,z)=>x.toFixed(2)+','+z.toFixed(2);
function hoodWays(g,L,at){const P=L.ways=[],nav=L.nav=new Map(),add=(w,pts,k,loop)=>{P.push({w,pts,k,loop});const q=loop?[...pts,pts[0]]:pts;q.forEach((p,i)=>{const a=nk(...p);if(!nav.has(a))nav.set(a,{p:[p[0]-.5,p[1]-.5],to:new Map()});if(i){const b=nk(...q[i-1]);if(a!==b){nav.get(a).to.set(b,1);nav.get(b).to.set(a,1)}}})};
const gz=(b,c)=>midZ(g,b,c)+1.5,bank=(s,z)=>(creekX(g,z*S)+s*1.3/AK)/S,done=new Set(),B1=new Set(),B2=new Set(),mids={};
// 어귀에서 개울 쪽 이웃 동네의 어귀로 굽은 길을 냅니다
const lane=(b,c)=>{const k=b+','+c;if(done.has(k))return;done.add(k);const x=colX(b),z=gz(b,c);if(b===0||b===1){const s=b?1:-1,e=bank(s,z),P=[];for(let i=0;i<=3;i++)P.push([x+(e-x)*i/3,z]);add(.82,P,'길');(b?B2:B1).add(z);return}
const n=b<0?b+1:b-1,d=colS(g,n)-colS(g,b),e=d===2?c-1:d===-2?c+1:c,X=colX(n),Z=gz(n,e),Q=[];for(let i=0;i<=10;i++){const t=i/10,u=Math.max(0,Math.min(1,(t-.3)/.4)),v=u*u*(3-2*u);Q.push([x+(X-x)*t,z+(Z-z)*v])}add(.82,Q,'길');(mids[Math.min(b,n)]=mids[Math.min(b,n)]||[]).push(Q[5]);lane(n,e)};
lane(0,0);for(const o of L.hoods){lane(o.b,o.c);const x=o.x,z=o.z;if(o.park)continue;const r=.43,ring=Array.from({length:12},(_,i)=>{const a=i*.5236;return[x+Math.sin(a)*r,z+Math.cos(a)*r*.94]});add(.44,ring,'마당',1);add(.56,[ring[0],[x,(z+r*.94+z+1.5)/2],[x,z+1.5]],'어귀')}
// 이웃한 길 사이의 샛길. 너무 많으면 바둑판이 되므로 절반만 냅니다
for(const k in mids){const a=mids[k].sort((p,q)=>p[1]-q[1]);for(let i=1;i<a.length;i++){const p=a[i-1],q=a[i];if(q[1]-p[1]<3.6&&hash(g+k+'샛길'+i)%5<2){const n=6;add(.46,Array.from({length:n+1},(_,j)=>{const t=j/n;return[p[0]+(q[0]-p[0])*t+Math.sin(t*6.2832)*.04,p[1]+(q[1]-p[1])*t]}),'샛길')}}}
// 개울가 길과 다리
for(const j of L.br){B1.add(j+.5);B2.add(j+.5)}const all=[...B1,...B2],z0=Math.min(...all),z1=Math.max(...all);for(const [s,own] of[[-1,B1],[1,B2]]){const Z=[...new Set([...own,...Array.from({length:Math.round((z1-z0)*2)+1},(_,i)=>+(z0+i/2).toFixed(2))])].filter(z=>z>=Math.min(...own)-.01&&z<=Math.max(...own)+.01).sort((a,b)=>a-b);if(Z.length>1)add(.44,Z.map(z=>[bank(s,z),z]),'물가')}
for(const j of L.br){const a=nk(bank(-1,j+.5),j+.5),b=nk(bank(1,j+.5),j+.5);if(nav.has(a)&&nav.has(b)){nav.get(a).to.set(b,1);nav.get(b).to.set(a,1);P.push({w:.82,pts:[[bank(-1,j+.5),j+.5],[bank(1,j+.5),j+.5]],k:'다리'})}}
// 가까운 길만 세려고 칸마다 나누어 둡니다
const G=L.near=new Map();for(const q of P){const a=q.loop?[...q.pts,q.pts[0]]:q.pts;for(let i=1;i<a.length;i++){const s=[a[i-1],a[i],q.w,q.k],x0=Math.floor(Math.min(s[0][0],s[1][0])-.4),x1=Math.floor(Math.max(s[0][0],s[1][0])+.4),y0=Math.floor(Math.min(s[0][1],s[1][1])-.4),y1=Math.floor(Math.max(s[0][1],s[1][1])+.4);for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const k=x+','+y;G.has(k)?G.get(k).push(s):G.set(k,[s])}}}
// 가로등: 어귀마다 하나, 다리 곁에 하나. [칸 좌표 x, z]
L.lamps=[];for(const o of L.hoods)L.lamps.push([(o.x-.27)*S,(o.z+1.22)*S]);for(const j of L.br)L.lamps.push([(bank(-1,j+.5)-.02)*S-.1,(j+.5)*S-.62])}
// 가장 가까운 길: [떨어진 거리(실제 길이), 길 너비, 종류, 길 위의 점 x, z, 가로로 난 길인지]. 점은 칸 좌표 x S
function nearWay(L,x,z){const u=x/S,v=z/S;let m=null;for(const [a,b,w,k] of L.near.get(Math.floor(u)+','+Math.floor(v))||[]){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((u-a[0])*dx+(v-a[1])*dz)/(dx*dx+dz*dz||1))),px=a[0]+dx*t,pz=a[1]+dz*t,d=Math.hypot(px-u,pz-v)*S;if(!m||d-w/2<m[0]-m[1]/2)m=[d,w,k,px*S,pz*S,Math.abs(dx)>=Math.abs(dz)]}return m}
// 걸을 수 있는 다음 점들. 길 위가 아니면(집에서 막 나온 때) 가장 가까운 점으로 갑니다
const stepsOf=(L,n)=>{if(!L.nav)return[];const e=L.nav.get(nk(n[0]+.5,n[1]+.5));if(e)return[...e.to.keys()].map(k=>L.nav.get(k).p);const q=nodeNear(L,(n[0]+.5)*S,(n[1]+.5)*S);return q?[q]:[]};
function nodeNear(L,x,z,wet){let best=null,bd=1e9;const c=wet?creekX(L.g,z):0;for(const {p} of L.nav?.values()||[]){const X=(p[0]+.5)*S,d=Math.hypot((X-x)*AK,(p[1]+.5)*S-z)+(wet&&(X-c)*(x-c)<0?4:0);if(d<bd){bd=d;best=p}}return best}
const doorOf=(L,p)=>{const q=L.g?lotP(L.g,p):null;return q&&nodeNear(L,q[0]+Math.sin(hoff(L.g,p)[2])*1.3,q[1]+1.3)||p};
// ---------- 땅의 쓰임 ----------
const restR=r=>r.k==='낚시터'?[.85,.8]:[.98,.84];
function landUse(g,L,x,z,pad=.3){const cx=creekX(g,z);if(Math.abs(x-cx)*AK<.72+pad*.8)return'개울';
for(const r of L.rests){const R=restR(r);if(Math.abs(x-restX(r)*S)*AK<R[0]+pad*.6&&Math.abs(z-r.z*S)<R[1]+pad*.6)return'쉼터'}for(const r of L.parks)if(Math.hypot((x-r.x*S)*AK,z-r.z*S)<3.1+pad*.6)return'쉼터';
const w=nearWay(L,x,z);if(w&&w[0]<w[1]*.47+pad*.65)return'골목길';
if(hasRoad()&&offLine(roadLine(g,L),...warp(g,x,z))<.75+pad*.8)return'찻길';return''}
// 처음부터 있는 가로등과 벤치. [x, z, 크기]
const hoodFix=(g,L)=>[[-1.3,2.75,.35],[1.3,2.75,.35],...[-1,1].flatMap(x=>[-1,1].map(z=>[...warp(g,x*(1.5*S-.85),z*(1.5*S-.75)),.12])),...L.lamps.map(p=>[...warp(g,...p),.12])];
// ---------- 그리기 ----------
const wayLine=(g,q)=>{const a=q.loop?[...q.pts,q.pts[0]]:q.pts,P=[];for(let i=1;i<a.length;i++){const n=Math.max(1,Math.round(Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1])*S/.55));for(let j=i>1?1:0;j<=n;j++)P.push(warp(g,(a[i-1][0]+(a[i][0]-a[i-1][0])*j/n)*S,(a[i-1][1]+(a[i][1]-a[i-1][1])*j/n)*S))}if(q.loop)P.pop();return P};
// 둥근 바닥 한 장. 점은 가운데에서의 거리
function patch(g,x,z,pts,c,y){const o=warp(g,x,z);let m;at3(o[0],0,o[1],()=>{m=blob(pts.map(p=>{const q=warp(g,x+p[0],z+p[1]);return[q[0]-o[0],q[1]-o[1]]}),c,y)});return m}
function hoodGround(g,L,road,lane,gc){const all=view==='all';
// 동네마다 살짝 다른 빛깔의 둥근 잔디
if(!all)for(const o of L.hoods){const h=hash(g+o.b+'잔디'+o.c),c=blend(gc,th()?0xffffff:[0xa9c48a,0x8fbf9f,0xc3c67e,0x9cc3a8][h%4],env.snow?.04:th()?.13:.86),cp=!th();if(cp)for(const [k,q,y] of[[1.045,blend(gc,0x4a3a20,.2),-.004],[1.028,snowy(PCUT,.3),-.001]])patch(g,o.x*S,(o.z-.02)*S+(k>1.04?.05:0),Array.from({length:30},(_,i)=>{const a=i*.20944,w=k*(1+.05*Math.sin(a*3+h%6)+.03*Math.sin(a*5+h%9));return[Math.sin(a)*w*1.42*S,Math.cos(a)*w*1.38*S]}),q,y);patch(g,o.x*S,(o.z-.02)*S,Array.from({length:30},(_,i)=>{const a=i*.20944,q=1+.05*Math.sin(a*3+h%6)+.03*Math.sin(a*5+h%9);return[Math.sin(a)*q*1.42*S,Math.cos(a)*q*1.38*S]}),c,.002)}
for(const q of L.ways){if(q.k==='다리')continue;const big=q.k==='길';pave(wayLine(g,q),q.w*(all&&!big?1.1:1),big?road:lane,big?.032:.026,{loop:q.loop})}for(const o of L.hoods){const k=o.park?.62:.74;const m=patch(g,o.x*S,(o.z+1.5)*S,Array.from({length:18},(_,i)=>{const a=i*.34907,q=k*(1+.05*Math.sin(a*3+o.x));return[Math.sin(a)*q,Math.cos(a)*q*.86]}),road,.034);if(cozyOn())texUV(m,'흙',1.9)}for(const j of L.br)footbridge(g,j)}
const fenceP=(k,x,z,ry)=>plant('담'+k,x,z,ry,1,0,()=>{const w=snowy(0xfffaf0,.2);if(k===0){for(let i=0;i<4;i++){box(.07,.27,.03,w,-.27+i*.18,0,0);const c=cyl(0,.05,.06,w,-.27+i*.18,.27,0,4);c.rotation.y=.785;c.scale.z=.45}for(const y of[.07,.18])box(.72,.035,.022,w,0,y,-.015)}
else if(k===1){for(let i=0;i<3;i++){const m=mesh(puffG(.17,1),snowy(i%2?0x6fbd5c:0x5dae50,.6),-.24+i*.24,.12,0);m.scale.set(.95,.9,.72)}if(!env.snow)for(let i=0;i<5;i++)mesh(puffG(.032,0),[0xffffff,0xf9b4cb,0xfbe08a][i%3],-.3+i*.15,.24-(i%2)*.05,.07)}
else if(k===2){for(let i=0;i<4;i++){const r=mesh(puffG(.085,1),snowy([0xd9d0c0,0xc3bbae,0xece4d6][i%3],.5),-.27+i*.18,.03,.05);r.scale.y=.7}for(let i=0;i<4;i++)if(!env.snow)posy(['튤','코','수'][i%3],-.25+i*.17,0,-.06,.2,1.05,[0xf58ba0,0xffffff,0xb79af0,0xfad15c][i])}
else{for(const x of[-.3,.3])cyl(.035,.045,.26,snowy(0xa9794c,.3),x,0,0,7);const r=cyl(.022,.022,.62,snowy(0xc79a66,.3),0,0,0,6);r.rotation.z=1.571;r.position.set(.31,.17,0)}});
// 어귀의 꽃 아치
const archP=(x,z,ry,h)=>plant('아치'+h%3,x,z,ry,1,0,()=>{const w=snowy(0xfffaf0,.2),F=[[0xf7a1b8,0xfde0e8],[0xfbd367,0xfff3c8],[0xb9a2f2,0xe8dffc]][h%3];for(const s of[-1,1])box(.06,.86,.06,w,s*.48,0,0);for(let i=0;i<=12;i++){const a=-1.571+i*.2618,X=Math.sin(a)*.48,Y=.84+Math.cos(a)*.32;mesh(puffG(.095,1),snowy(i%3===1?0x74c060:0x5dae50,.6),X,Y,0).scale.z=.8;if(!env.snow){mesh(puffG(.05,0),F[i%2],X*1.06,Y+.055,.06);if(i%2)mesh(puffG(.04,0),F[1],X*.94,Y-.03,.08)}}});
// 마당 위의 줄 깃발과 알전구. 밤에는 불이 들어옵니다
function bunting(g,o,h){const C=[0xf58ba0,0xfbd367,0x8fd6c2,0xa9b8f5,0xfca877],p=[[-.52,-.5],[.52,-.5],[.5,.62],[-.5,.62]].map(q=>warp(g,(o.x+q[0])*S,(o.z+q[1])*S));for(const q of p){cyl(.022,.03,1.28,snowy(0xfffaf0,.2),q[0],0,q[1],7);ball(.045,0xfbd367,q[0],1.3,q[1])}
for(let e=0;e<4;e++){if(e===2)continue;const a=p[e],b=p[(e+1)%4],n=7,l=Math.hypot(b[0]-a[0],b[1]-a[1]),r=Math.atan2(b[0]-a[0],b[1]-a[1])-1.571;for(let i=0;i<n;i++){const t=(i+.5)/n,y=1.24-.24*Math.sin(t*3.1416),x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;if((h+e)%2){const m=ball(.038,0xffe9a8,x,y-.05,z);m.material.emissive.setHex(env.night?0xe0a030:0x3a2c08)}else{const m=mesh(new THREE.ConeGeometry(.085,.15,3),C[(i+e+h)%5],x,y-.09,z);m.rotation.set(3.1416,r,0,'YXZ');m.scale.z=.14}
const s=box(l/n,.01,.01,0xfff6e0,x,y-.01,z);s.rotation.order='YXZ';s.rotation.y=r;s.rotation.z=-Math.atan(.24*3.1416*Math.cos(t*3.1416)/l)*-1}}}
// 동네의 작은 것들
function hoodProps(g,L,dc){if(view==='all')return;const clear=(x,z,r)=>{const w=warp(g,x,z);return!feClear(...w)&&!dc.some(d=>{const q=warp(g,d[1]*Q,d[2]*Q);return Math.hypot(q[0]-w[0],q[1]-w[1])<(DECO[d[0]]?.big||.3)+r})&&(landUse(g,L,x,z,r)||'')===''&&!L.some(p=>onLot(g,p,x,z,.95+r,.95+r,1.05+r))},T=(x,z,r=0)=>tiltOf(g,x,z-.9)+r;
const way=new Set(Object.values(cfg.way&&cfg.way[g]||{}).flatMap(a=>{const r=[];for(let i=0;i+1<a.length;i+=2)r.push(Math.round(a[i]*WC/S*2)+','+Math.round(a[i+1]*WC/S*2));return r})),ok=(x,z,r)=>clear(x,z,r)&&!way.has(Math.round(x/S*2)+','+Math.round(z/S*2));
for(const o of L.hoods){const h=hash(g+o.b+'동네'+o.c),X=o.x*S,Z=o.z*S;if(th()){for(const s of[-1,1])if(ok(X+s*.75*S,Z+1.1*S,.2))th().small(...warp(g,X+s*.75*S,Z+1.1*S),h+s);continue}
if(!o.park){const k=h%4;for(const s of[-1,1])for(let i=0;i<3;i++){const x=X+s*(1.2+i*.74),z=Z+(1.2-i*i*.035)*S;if(ok(x,z,.1))fenceP(k,...warp(g,x,z),T(x,z)+s*i*.13)}
if(h%2&&ok(X+.9,Z+1.2*S,.05))archP(...warp(g,X,Z+1.2*S),T(X,Z+1.2*S),h>>>3);if((h>>>4)%3===0&&!dc.length)bunting(g,o,h>>>6)}
for(let i=0;i<9;i++){const a=i*.698+h%7,r=(.72+((i*.618+h*.1)%1)*.62)*S,x=X+Math.sin(a)*r,z=Z+Math.cos(a)*r*.95,q=(h>>>(i%8))+i;if(!ok(x,z,.24))continue;const w=warp(g,x,z);q%5===0?cozyBush(...w,q):q%5===1?tuft(...w):cozyFlowers(...w,q)}}
// 길을 따라 핀 꽃과 집 뒤 덤불
if(!th()){for(const q of L.ways)if(q.k==='길'||q.k==='샛길')for(let i=1;i<q.pts.length;i+=L.hoods.length>18?4:q.pts.length>6?2:1){const a=q.pts[i-1],b=q.pts[i],h=hash(g+a+'길꽃'),s=h&1?1:-1,l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,d=q.w/2+.3,x=b[0]*S-(b[1]-a[1])/l*s*d,z=b[1]*S+(b[0]-a[0])/l*s*d;if(!ok(x,z,.1))continue;const w=warp(g,x,z);h%7<4?cozyFlowers(...w,h>>>4):h%7===4?cozyBush(...w,h>>>4):tuft(...w)}
for(const p of L){const q=lotP(g,p),t=hoff(g,p)[2],h=hash(g+p+'뒤');for(const s of[-1,1]){const x=q[0]+s*1.2*Math.cos(t)-.25*Math.sin(t),z=q[1]-s*1.2*Math.sin(t)-.25*Math.cos(t);if((L.length<90||s*(h&8?1:-1)>0)&&ok(x,z,-.12)){const w=warp(g,x,z);(h>>>(s+2))%3?cozyFlowers(...w,(h>>>5)+s+1):cozyBush(...w,h>>>7)}}}}
// 현관 앞 디딤돌
for(const p of L){const q=lotP(g,p),t=hoff(g,p)[2];for(let i=0;i<2;i++){const d=1.16+i*.3,x=q[0]+Math.sin(t)*d,z=q[1]+Math.cos(t)*d,w=nearWay(L,x,z);if(w&&w[0]<w[1]*.5+.1||feClear(...warp(g,x,z)))continue;plant('디딤돌',...warp(g,x,z),(x*3+z*5)%6,1,0,()=>{cyl(.14,.15,.03,snowy(0xe6dcc8,.5),0,0,0,9).scale.z=.8})}}}
// ---------- 새 마당과 큰 쉼터 ----------
const wob=(r,q,h,n=26)=>Array.from({length:n},(_,i)=>{const a=i/n*6.28319,k=1+.06*Math.sin(a*3+h)+.04*Math.sin(a*2-h);return[Math.sin(a)*r*k,Math.cos(a)*r*q*k]});
function pond(r,q,h){const far=env.snow,W=far?0xcfe6f0:env.night?0x3f86ae:0x7fd6e6,P=(k,c,y)=>{const m=blob(wob(r*k,q,h),c,y);return m};P(1,snowy(0xf1dfb4,.5),.012);P(.88,blend(W,0x2f7fa8,.14),.016);P(.8,W,.02);if(far)return;if(!env.night)P(.5,blend(W,0xffffff,.16),.023);
for(let i=0;i<Math.round(r*9);i++){const a=i/Math.round(r*9)*6.283+h,m=mesh(puffG(.06+(i*7%5)*.014,1),[0xc9c2b6,0xb3ada2,0xe0d9cb][i%3],Math.sin(a)*r*.93,.02,Math.cos(a)*r*q*.93);m.scale.y=.6}
for(let i=0;i<Math.round(r*3);i++){const a=i*2.4+h,d=r*(.3+.38*((i*.618)%1)),x=Math.sin(a)*d,z=Math.cos(a)*d*q,o={p:[x,0,z],a:[0,1,0],m:.014,s:1.3,h:(i*.37)%1},R=.1+(i%3)*.02;live(cyl(R,R,.012,i%2?0x5cae54:0x74c264,x,.026,z,11),'둥실',o);if(i%2)live(ball(.045,i%4===1?0xf9a9c6:0xfff4f8,x,.06,z),'둥실',o)}
for(const a of[h%6,h%6+.35,h%6+2.6])for(let k=0;k<4;k++){const x=Math.sin(a)*r*.9+(k-1.5)*.05,z=Math.cos(a)*r*q*.9+(k%2)*.05,t=cyl(.006,.011,.32+(k%3)*.09,0x6fa54c,x,0,z,4);t.rotation.z=(k-1.5)*-.07;if(k%2)cyl(.018,.018,.09,0x8a5a34,x,.32,z,6)}}
function duck(x,z,c,r,h){const o={p:[x,0,z],a:[0,1,0],m:.014,s:2,h};for(const q of[ball(r,c,x,.055,z),ball(r*.64,c,x,.055+r*1.15,z+r*.8),ball(r*.26,0xf08a34,x,.05+r*1.1,z+r*1.45)])live(q,'둥실',o)}
Object.assign(REST,{
연못(h){pond(.98,.84,h%6);if(!env.snow){duck(-.15,.05,0xffffff,.075,.1);duck(.2,.25,0xf7d44a,.05,.5)}},
꽃밭(h){const C=[0xf5788c,0xfbcf4f,0xffffff,0xb394ee,0xfa9d5c];blob(wob(.96,.84,h%6),snowy(0xa77a52,.6),.012);for(let r=0;r<3;r++)for(let i=0,n=[5,11,17][r];i<n;i++){const a=i/n*6.283+r*.3,d=[.17,.45,.74][r];if(env.snow){HOME.leaf(.05,0xe3edf0,Math.sin(a)*d,.05,Math.cos(a)*d*.86);continue}posy(['튤','코','튤'][(r+h)%3],Math.sin(a)*d,0,Math.cos(a)*d*.86,.2+(2-r)*.06,1.15,C[(r*2+h)%5])}cyl(.03,.04,.5,0xfffaf0,0,0,0,7);const b=box(.4,.2,.03,0xfffaf0,0,.48,0);b.rotation.x=-.1},
모닥불(h){blob(wob(.9,.84,h%6),snowy(0xe9d3a4,.5),.012);for(let i=0;i<9;i++){const a=i*.698;const m=mesh(puffG(.075,1),snowy(0xb9b2a6,.5),Math.sin(a)*.27,.03,Math.cos(a)*.27);m.scale.y=.75}for(let i=0;i<3;i++){const c=cyl(.035,.035,.42,0x8a5a34,0,.07,0,7);c.rotation.set(1.571,0,i*1.05,'YXZ');c.rotation.y=i*1.05}
if(!env.snow)for(let i=0;i<3;i++){const m=mesh(new THREE.ConeGeometry(.1-i*.025,.3-i*.05,7),[0xf58634,0xfbb53c,0xffe28a][i],(i-1)*.03,.22+i*.01,i*.035,null,{emissive:[0x8a3206,0x9a5a08,0xa08020][i]});live(m,'흔들',{p:[0,.1,0],a:[0,0,1],m:.09,s:.6,h:i*.3})}
for(let i=0;i<4;i++){const a=i*1.571+.785,x=Math.sin(a)*.66,z=Math.cos(a)*.58,c=cyl(.095,.095,.46,snowy(0xb07f50,.4),0,0,0,10);c.rotation.set(1.571,0,a+1.571,'YXZ');c.rotation.y=a+1.571;c.position.set(x,.1,z)}if(env.night)disc(1.5,0,.03,0,0xffa84a,.22)},
찻자리(h){const T=[0xf9b8c6,0xb9e3d3,0xfbe3a2][h%3];blob(wob(.96,.84,h%6),snowy(0xf3e6c8,.5),.012);cyl(.3,.3,.03,snowy(0xfffaf0,.2),0,.33,0,18);cyl(.31,.34,.07,T,0,.28,0,18);cyl(.035,.05,.3,0xc9a27a,0,0,0,8);ball(.07,0xffffff,0,.42,0).scale.y=.85;for(const s of[-1,1])cyl(.035,.028,.05,0xffffff,s*.17,.36,.08,9);cyl(.07,.07,.05,0xf7d9a0,.02,.36,.17,10);ball(.022,0xe5483f,.02,.42,.17);
for(let i=0;i<4;i++){const a=i*1.571+.785,x=Math.sin(a)*.56,z=Math.cos(a)*.5;cyl(.13,.1,.2,0xd9a878,x,0,z,10);cyl(.135,.135,.04,T,x,.2,z,12)}cyl(.016,.016,1.1,0xfffaf0,0,.3,-.02,6);for(let i=0;i<8;i++){const m=mesh(new THREE.ConeGeometry(.66,.26,3,1,true,i*.7854,.7854),i%2?0xfffaf0:T,0,1.42,-.02);m.material.side=2}}
});
Object.assign(RESTACT,{연못:[[-.6,.86,2.6,'연못의 오리를 보고 있어요',null,'hold','둘러보기']],꽃밭:[[.5,.84,-2.7,'꽃밭에 물을 주고 있어요','물뿌리개','hold']],모닥불:[[.1,.78,3.1,'모닥불 곁에서 쉬고 있어요',null,'hold','둘러보기']],찻자리:[[.72,.3,-1.9,'친구와 차를 마시고 있어요','커피','hold']]});
const ORCH=[[-2.3,-1.9],[-.75,-2.2],[.85,-2.1],[2.35,-1.8],[-2.5,-.2],[-.9,-.5],[.75,-.4],[2.5,-.1],[-2.2,1.4]];
const PARK={
'큰 연못'(h){pond(2.7,.84,h%6);if(!env.snow)for(const [x,z,c,r] of[[-.6,.3,0xffffff,.1],[-.2,.55,0xf7d44a,.06],[.05,.7,0xf7d44a,.06],[1.1,-.5,0xffffff,.1]])duck(x,z,c,r,(x*.3+1)%1);const wd=snowy(0xb98550,.4);for(let i=0;i<7;i++)box(.5,.045,.2,i%2?wd:blend(wd,0xffffff,.12),0,.1,2.5-i*.22,'brick');for(const s of[-1,1])for(const z of[1.3,2.3])cyl(.04,.045,.3,0x7a5233,s*.25,-.06,z,7);for(const s of[-1,1])at3(s*2.0,0,2.35,()=>{world.rotation.y=-s*.4+3.1416;benchHere()})},
과수원(h){const so=snowy(0xa77a52,.6);for(const [x,z] of ORCH)at3(x,0,z,()=>blob(Array.from({length:14},(_,k)=>[Math.sin(k*.449)*.34,Math.cos(k*.449)*.3]),so,.014));for(const [x,z] of[[-1.1,1.9],[1.2,1.75]])at3(x,0,z,()=>{const w=0xc79a66;box(.46,.22,.34,w,0,0,0,'brick');for(let i=0;i<7;i++)mesh(puffG(.075,1),[0xe5483f,0xf79a2e][x<0?0:1],-.14+(i%3)*.14,.24+(i>5?.08:0),-.07+((i/3|0)%2)*.14)});at3(1.9,0,.9,()=>{for(const s of[-1,1]){const l=cyl(.02,.02,1,0xd9b27a,s*.15,0,0,5);l.rotation.x=-.3}for(let i=0;i<4;i++)box(.3,.025,.03,0xd9b27a,0,.16+i*.2,-.05-i*.06)})},
'꽃 들판'(h){const C=[0xf5788c,0xfbcf4f,0xffffff,0xb394ee,0xfa9d5c];for(let r=0;r<5;r++){const z=-1.9+r*.86,P=Array.from({length:13},(_,i)=>{const x=-2.4+i*.4;return[x,z+.16*Math.sin(x*1.3+h%6)]});strip(P,.5,snowy(0xa77a52,.6),.012);if(env.snow)continue;for(let i=0;i<13;i++)for(const s of[-.11,.11])posy(['튤','튤','코'][(r+h)%3],P[i][0]+s*.7,0,P[i][1]+s,.24,1.2,C[(r+h)%5])}
at3(1.7,0,-2.75,()=>{const w=snowy(0xfff6e4,.3);cyl(.3,.44,1.35,w,0,0,0,10);cyl(0,.38,.42,0xf58ba0,0,1.35,0,10);box(.2,.36,.04,0x9a6b43,0,0,.43);const o={p:[0,1.2,.42],a:[0,0,1],m:1,s:.1};for(let i=0;i<4;i++){const b=box(.16,.74,.025,0xfffaf0,0,0,.44),a=i*1.571+.4;b.position.set(Math.sin(a)*.44,1.2+Math.cos(a)*.44,.44);b.rotation.z=-a}ball(.06,0xfbd367,0,1.2,.47)})}
};
function parkMeshes(g,L){for(const r of L.parks){const [x,z]=warp(g,r.x*S,r.z*S),h=hash(g+r.x+r.k+r.z);if(feClear(x,z))continue;const t=tiltOf(g,r.x*S,r.z*S-.9);at3(x,0,z,()=>{world.rotation.y=t;PARK[r.k](h)});if(r.k==='과수원')for(const q of ORCH)treeIn(g,r,...q);
if(r.k==='큰 연못')for(const [a,b] of[[-3.1,-2.5],[2.9,-2.7],[3.2,1.2]])treeIn(g,r,a,b)}}
const treeIn=(g,r,a,b)=>{const p=warp(g,r.x*S+a,r.z*S+b);if(!feClear(...p))leafy(...p,1)};
