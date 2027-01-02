// ---------- 작은 동네들: 같은 작가의 집이 둥근 마당을 둘러싸고, 차가 다니는 굽은 길이 동네와 동네를 잇습니다 ----------
// 집 자리의 이름은 칸 [x,z]이고, 가로세로 세 칸이 한 동네입니다. 이름의 한가운데 칸은 마당, 그 앞 칸은 어귀라 집을 짓지 않습니다. 가운데 세 칸 네모는 장르 건물이 선 광장, x=2 줄은 개울입니다.
// 이름은 저장과 친구 초대에만 씁니다. 실제로 서는 자리는 이름과 다르며 lotP()가 정합니다. 동네 사이 간격(PITCH)이나 집 사이 간격(HOFF)을 바꿔도 저장된 이름은 그대로 쓸 수 있습니다.
// 2027-01-02 요청: 작가별(한 권뿐이면 출판사별)로 모으고, 집과 집 사이를 차가 지나갈 만큼 벌립니다
const PITCH=4.7,PHALF=PITCH/2;
const colOf=x=>x<AX?Math.round(x/3):Math.round((x-1)/3),colN=b=>b>0?3*b+1:3*b;
const colS=(g,b)=>[0,1,-1][(b%3+3)%3]*(bendOf(g).s&1?1:-1),rowN=(g,b,c)=>3*c+colS(g,b);
// 동네 한가운데의 칸 좌표. 가운데 줄은 개울에 닿지 않게 왼쪽으로 물러나 있습니다
const colX=(b,c)=>b?b>0?.2+PITCH*b:-.85+PITCH*b:c?-.85:0;
const midZ=(g,b,c)=>b?PITCH*c+(b%2?1.55*(bendOf(g).s&1?1:-1):0):c>0?1.5+PHALF+PITCH*(c-1):c<0?-2.5-PHALF+PITCH*(c+1):0;
const gateZ=(g,b,c)=>b||c?midZ(g,b,c)+PHALF:1.5;
// 칸 이름이 속한 동네 [가로, 세로, 동네 안에서의 x, z]
function hoodOf(g,x,z){const b=colOf(x),s=colS(g,b),c=Math.round((z-s)/3);return[b,c,x-colN(b),z-(3*c+s)]}
// 마당을 둘러싼 자리: [가운데에서 가로, 세로, 도는 각도]. 이웃한 집 사이는 차 한 대가 지나갈 만큼 비어 있습니다
const HOFF={'-1,-1':[-1.42,-.94,.56],'0,-1':[0,-1.68,0],'1,-1':[1.42,-.94,-.56],'-1,0':[-1.66,.46,.66],'1,0':[1.66,.46,-.66],'-1,1':[-.95,1.62,.26],'1,1':[.95,1.62,-.26]};
const slotOf=(g,p)=>{if(p[0]===AX||!Number.isInteger(p[0])||!Number.isInteger(p[1]))return null;const h=hoodOf(g,p[0],p[1]);return!h[0]&&!h[1]?null:[h,HOFF[h[2]+','+h[3]]||[0,0,0]]};
const hoff=(g,p)=>slotOf(g,p)?.[1]||[0,0,0];
// 집 한가운데의 칸 좌표
const lotP=(g,p)=>{const q=slotOf(g,p);if(!q)return[p[0]*S,p[1]*S];const [h,o]=q;return[(colX(h[0],h[1])+o[0])*S,(midZ(g,h[0],h[1])+o[1])*S]};
// 그 점에서 가장 가까운 집 자리의 이름. far보다 멀면 null
function slotNear(g,x,z,far=1.6){let best=null,bd=far;const b0=Math.round((x/S-(x/S>AX?.2:-.85))/PITCH);for(let b=b0-1;b<=b0+1;b++){const c0=Math.round(z/S/PITCH);for(let c=c0-2;c<=c0+2;c++)if(b||c)for(const k in HOFF){const [i,j]=k.split(',').map(Number),p=[colN(b)+i,rowN(g,b,c)+j],q=lotP(g,p),d=Math.hypot(q[0]-x,q[1]-z);if(d<bd){bd=d;best=p}}}return best}
const lotAt=(g,p)=>warp(g,...lotP(g,p));
const tiltOf=(g,x,z)=>{const a=warp(g,x-1,z+.9),b=warp(g,x+1,z+.9);return-Math.atan2(b[1]-a[1],b[0]-a[0])};
const lotTurn=(g,p)=>tiltOf(g,...lotP(g,p))+hoff(g,p)[2];
// 그 점이 집터 안인지. a 옆 여유, b 뒤 여유, c 앞 여유
const onLot=(g,p,x,z,a,b=a,c=b)=>{const q=lotP(g,p),dz=z-q[1];return Math.abs(x-q[0])*AK<a&&dz>-b&&dz<c};
// ---------- 배치 ----------
const YARDK=['분수터','꽃밭','나무 그늘','연못','놀이터','모닥불','텃밭','찻자리','공터'],PARKK=['큰 연못','과수원','꽃 들판'];
// 마당을 한 바퀴 도는 차례. 한 동네에 일곱 채까지 섭니다
const LRING=[[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1],[1,0],[1,1]],LFILL={1:[3],2:[2,4],3:[2,3,4],4:[1,2,4,5],5:[1,2,3,4,5],6:[0,1,2,3,4,5],7:[0,1,2,3,4,5,6]},HMAX=7,LFRONT=[[-1,0],[-1,-1],[1,-1],[-1,1],[1,1]];
const alleyLot=(L,p)=>Array.isArray(p)&&L.cells.has(p[0]+','+p[1]);
let LAYC=null;
// 꾸며 둔 빈 자리(cfg.yard)는 되도록 비워 둡니다. 배치가 바뀐 뒤 처음 한 번만 적습니다. 뒤에 놓는 물건 때문에 집이 움직이지는 않습니다
function yards(){if(cfg.yard&&cfg.yv===3)return;const Y={},put=(g,x,z)=>{const p=slotNear(g,x,z,1.25);if(p)(Y[g]=Y[g]||new Set()).add(String(p))};for(const g in cfg.deco||{})for(const d of cfg.deco[g])if(!DECO[d[0]]?.flat)put(g,d[1]*Q,d[2]*Q);for(const g in cfg.way||{})for(const k in cfg.way[g]){const a=cfg.way[g][k];for(let i=0;i+1<a.length;i+=2)put(g,a[i]*WC,a[i+1]*WC)}const o={};for(const g in Y)o[g]=[...Y[g]];cfg.yard=o;cfg.yv=3;keep()}
// ---------- 이웃 정하기: 같은 시리즈(세 권부터), 같은 작가, 작가가 한 권뿐이거나 비어 있으면 같은 출판사, 남은 책은 비슷한 이야기끼리 ----------
const puKey=b=>norm(String(b.pu||'').replace(/\(주\)|㈜|주식회사|도서출판|출판사$/g,''));
const auKey=b=>{const a=auOf(b);return/^(작자|저자|작가|지은이)?\s*(미상|불명|미정)$|편집부$|^(anonymous|unknown)$/i.test(a)?'':a};
// ---------- 시리즈 알아보기: 같은 시리즈가 세 권부터 작가보다 먼저 모입니다 ----------
// 권마다 제목이 아주 다른 시리즈만 차례와 함께 적어 둡니다. 나머지는 제목의 앞부분이 같은지로 찾습니다
const SERLIST={'해리 포터':'마법사의 돌,비밀의 방,아즈카반의 죄수,불의 잔,불사조 기사단,혼혈 왕자,죽음의 성물'.split(',').map(t=>'해리 포터와 '+t),'나니아 연대기':['마법사의 조카','사자와 마녀와 옷장','말과 소년','캐스피언 왕자','새벽 출정호의 항해','은의자','마지막 전투'],'헝거 게임':['헝거 게임','캣칭 파이어','모킹제이','노래하는 새와 뱀의 발라드'],'트와일라잇':['트와일라잇','뉴문','이클립스','브레이킹 던'],'반지의 제왕':['반지 원정대','두 개의 탑','왕의 귀환'],'파운데이션':['파운데이션','파운데이션과 제국','제2파운데이션','파운데이션의 끝','파운데이션과 지구','파운데이션의 서막','파운데이션을 향하여'],'밀레니엄':['여자를 증오한 남자들','불을 가지고 노는 소녀','벌집을 발로 찬 소녀','거미줄에 걸린 소녀','받은 만큼 복수하는 소녀','두 번 사는 소녀'],'얼음과 불의 노래':['왕좌의 게임','왕들의 전쟁','검의 폭풍','까마귀의 향연','드래곤과의 춤']};
const SERMAP=new Map();
// 권수를 뗀 제목과 권수. '세상'의 '상'이나 '1984'처럼 제목인 글자는 떼지 않습니다
function volOf(t){const bare=String(t||'').replace(/[(\[（【「].*$/,'').split(/\s*[:：]\s*|\s+[-–—]\s*/)[0].trim();let s=bare,v=0;for(let i=0;i<2;i++){const m=s.match(/^(.*?\S)(?:\s*[,.]?\s*(?:제\s*|vol\.?\s*|part\s*|season\s*|시즌\s*)?(\d{1,4})\s*(?:권|부|편|집|巻|卷)?|\s+(상|중|하)(?:권|편)?)$/i);if(!m||!/[^\d\s./]/.test(m[1]))break;v=m[2]?+m[2]:'상중하'.indexOf(m[3])+1;s=m[1]}return[s,v]}
function serCands(b){if(!SERMAP.size)for(const n in SERLIST)SERLIST[n].forEach((t,i)=>SERMAP.set(norm(t),[n,i+1]));const [s,v]=volOf(b.title),C=[],add=(n,w)=>{n=n.replace(/\s+(and|of|the|&)(\s+the)?$/i,'');if(norm(n)!==norm(auOf(b)))C.push({k:norm(n),n,w,v})};for(const t of[String(b.title).replace(/[(\[（【].*$/,''),String(b.title).split(/[:：]/).pop(),s]){const q=SERMAP.get(norm(t));if(q){C.push({k:norm(q[0]),n:q[0],w:1,v:q[1]});break}}
add(s,1);const W=s.split(/\s+/);for(let k=1;k<W.length;k++){const t=W.slice(0,k).join(' '),m=t.match(/^(.+)(와|과|의)$/),n=m?m[1]:t,l=norm(n).length;if(m?m[2]==='의'?k>1&&l>3:l>2:k>1&&l>4)add(n,1);else if(m&&m[2]==='의')add(n,0)}
const e=s.match(/^(.{4,}?)と.{2,}|^(.{3,}?)[与與].{2,}/);if(e)add(e[1]||e[2],1);return C.filter(c=>c.k)}
function seriesGroups(bs,idx){const A=idx.map(i=>({i,a:lastN(auKey(bs[i])),t:norm(bs[i].title),c:serCands(bs[i])})),used=new Set(),out=[];for(;;){const M=new Map();for(const q of A)if(!used.has(q.i)){const seen=new Set();for(const c of q.c)if(!seen.has(c.k)){seen.add(c.k);M.has(c.k)?M.get(c.k).push([q,c]):M.set(c.k,[[q,c]])}}
let best=null;for(const [k,l] of M){if(l.length<3)continue;
// 작가가 다르면 다른 책입니다. 작가가 빈 책은 가장 많은 쪽에 붙입니다
const n=new Map();for(const [q] of l)if(q.a)n.set(q.a,(n.get(q.a)||0)+1);const top=[...n].sort((x,y)=>y[1]-x[1])[0]?.[0]||'',m=l.filter(([q])=>!q.a||q.a===top);if(m.length<3||!m.some(([,c])=>c.w)||new Set(m.map(([q])=>q.t)).size<2)continue;if(!best||m.length>best.m.length||m.length===best.m.length&&k.length>best.k.length)best={k,m}}
if(!best)return out;best.m.forEach(([q])=>used.add(q.i));const n=new Map();for(const [,c] of best.m)n.set(c.n,(n.get(c.n)||0)+1);out.push({a:best.m.sort(([p,x],[q,y])=>(x.v||999)-(y.v||999)||(p.t<q.t?-1:p.t>q.t?1:p.i-q.i)).map(([q])=>q.i),kind:'시리즈',name:[...n].sort((x,y)=>y[1]-x[1])[0][0]})}}
// 책 조각상에 적는 이름. 적는 법이 여럿이면 가장 많이 쓴 것
function nameOf(bs,a){const n=new Map();for(const i of a){const t=auOf(bs[i]);n.set(t,(n.get(t)||0)+1)}return[...n].sort((x,y)=>y[1]-x[1]||x[0].length-y[0].length)[0][0]}
function neighbors(bs,idx){const out=[],left=new Set(idx),real=b=>!b.anon&&b.title,take=(f,kind)=>{const m=new Map();for(const i of left){const k=real(bs[i])&&f(bs[i]);if(!k)continue;m.has(k)?m.get(k).push(i):m.set(k,[i])}for(const a of[...m.values()].sort((x,y)=>y.length-x.length||x[0]-y[0]))if(a.length>1){a.forEach(i=>left.delete(i));out.push({a,kind,name:kind==='작가'?nameOf(bs,a):''})}};
for(const q of seriesGroups(bs,idx.filter(i=>real(bs[i])))){q.a.forEach(i=>left.delete(i));out.push(q)}
// 외국 작가는 이름을 적는 법이 여럿이라(J.K. 롤링, 조앤 K. 롤링) 영어 머리글자가 섞인 이름은 성으로 견줍니다
const ini=new Set(idx.map(i=>auKey(bs[i])).filter(a=>/[A-Za-z]\.?\s*[A-Za-z]?\.?\s*[가-힣]/.test(a)).map(lastN).filter(k=>k.length>1));
take(b=>{const a=auKey(b),l=lastN(a);return ini.has(l)?l:norm(a)},'작가');
// 한 작가의 책은 시리즈 차례로 섭니다
for(const g of out)if(g.kind==='작가')g.a.sort((i,j)=>{const x=baseOf(bs[i].title),y=baseOf(bs[j].title);return x===y?headOf(bs[i].title).localeCompare(headOf(bs[j].title),'ko',{numeric:true}):x<y?-1:1});
take(puKey,'출판사');
const tie=i=>real(bs[i])?ALLEYH[storyOf(bs[i]).a??'']||'~':'~~',R=[...left].sort((i,j)=>tie(i)<tie(j)?-1:tie(i)>tie(j)?1:i-j);if(R.length)out.push({a:R,kind:'이웃'});return out}
// 무리를 동네에 나누어 담습니다. 여덟 권부터는 나란한 두 동네에 고르게 나누고, 세 권까지의 작은 무리는 한 동네에 함께 삽니다(무리를 쪼개지는 않습니다)
function hoodBins(G){const bins=[];for(const g of G){const n=Math.ceil(g.a.length/(g.kind==='이웃'?6:HMAX));let k=0;for(let i=0;i<n;i++){const m=Math.ceil((g.a.length-k)/(n-i)),a=g.a.slice(k,k+m);k+=m;
// 책이 두세 권인 작가는 마당 왼쪽과 오른쪽에 한 작가씩, 저마다 팻말을 두고 삽니다(2027-01-02 요청)
if(n===1&&m<4&&g.kind==='작가'){const o=bins.find(b=>b.half&&b.half.length<2);if(o)o.half.push(a);else bins.push({a,kind:g.kind,half:[a],g,part:i});continue}
const sm=n===1&&m<4&&g.kind!=='시리즈',o=sm&&bins.find(b=>b.small&&b.kind===g.kind&&b.a.length+m<=6);if(o)o.a.push(...a);else bins.push({a,kind:g.kind,small:sm,g,part:i})}}return bins}
function layout(bs,g){g=g||bs[0]?.genre||pick;const yard=new Set(!visit&&cfg.yard&&cfg.yard[g]||[]),key=g+'\n'+[...yard].join(';')+'\n'+bs.map(b=>[b.title,b.author,b.pu,b.anon?1:0,visit?b.lot:b.am,storyOf(b).a].join('|')).join('\n');LAYC=LAYC||new Map();const old=LAYC.get(key);if(old)return old;
const H=bendOf(g).s,out=[],pinOf=b=>{const p=visit?b.lot:b.am;return Array.isArray(p)&&p.length===2&&p.every(Number.isInteger)&&p[0]!==AX&&Math.abs(p[0])<60&&Math.abs(p[1])<60?p:null};
// 가까운 동네부터 차례로 엽니다. 앞쪽을 조금 먼저 엽니다
const ord=[],N=Math.ceil(Math.sqrt(bs.length/3))+3;for(let b=-N;b<=N;b++)for(let c=-N;c<=N;c++)if(b||c){const x=colX(b,c),z=midZ(g,b,c);ord.push({b,c,x,z,d:Math.hypot(x*1.02-1,z-1.3)+(hash(g+b+','+c)%10)*.02})}ord.sort((a,b)=>a.d-b.d);
const at=new Map(ord.map(o=>[o.b+','+o.c,o])),pins=new Map();bs.forEach((b,i)=>{const p=pinOf(b);if(!p)return;const h=hoodOf(g,...p),o=at.get(h[0]+','+h[1]);if(o){o.pin=(o.pin||0)+1;pins.set(i,[p,o])}});
// 여덟 동네에 하나쯤은 집 없이 연못이나 과수원으로 비워 둡니다. 광장 바로 앞 동네는 큰 건물을 가리는 가운데 자리와 낚시터 곁을 비웁니다
ord.forEach((o,k)=>{o.k=k;o.front=!o.b&&o.c===1;o.park=!o.pin&&!o.front&&bs.length>20&&k>2&&k%8===5;o.all=o.park?[]:(o.front&&!o.pin?LFRONT:LRING).map(s=>[colN(o.b)+s[0],rowN(g,o.b,o.c)+s[1]]);o.own=[]});
const front=at.get('0,1'),use=new Set([front]),taken=new Set(),free=o=>o.all.filter(s=>!taken.has(String(s))&&!yard.has(String(s))),put=(i,s,o)=>{out[i]=s.slice();taken.add(String(s));o.own.push(i);use.add(o)};
// 직접 옮긴 집은 그 자리에
for(const exact of[1,0])for(const [i,[p,o]] of pins){if(out[i])continue;const q=lotP(g,p),s=o.all.filter(s=>!taken.has(String(s))&&(!exact||String(s)===String(p))).map(s=>{const r=lotP(g,s);return[Math.hypot(r[0]-q[0],r[1]-q[1]),s]}).sort((a,b)=>a[0]-b[0])[0];if(s)put(i,s[1],o)}
// 옮긴 집이 있으면 같은 무리의 새 책은 먼저 그 동네의 빈자리로 갑니다
const G=neighbors(bs,bs.map((_,i)=>i)),GN=new Map();for(const q of G)if(q.name)for(const i of q.a)GN.set(i,q);
if(pins.size)for(const q of G){if(q.kind!=='이웃')for(const o of new Set(q.a.filter(i=>out[i]).map(i=>ord.find(o=>o.own.includes(i)))))for(const i of q.a)if(!out[i]){const s=free(o)[0];if(s)put(i,s,o)}q.a=q.a.filter(i=>!out[i])}
const last=new Map();for(const q of hoodBins(G.filter(q=>q.a.length))){let todo=q.half?q.half.flat():q.a;
if(q.half?.length===2){const pick2=o=>{if(!o.all.length||o.own.length)return null;const F=new Set(free(o).map(String)),side=s=>LRING.filter(p=>p[0]===s).map(p=>[colN(o.b)+p[0],rowN(g,o.b,o.c)+p[1]]).filter(p=>F.has(String(p))&&o.all.some(a=>String(a)===String(p))).sort((a,b)=>Math.abs(hoodOf(g,...a)[3]+.4)-Math.abs(hoodOf(g,...b)[3]+.4));const A=side(-1),B=side(1),[x,y]=q.half;return A.length>=x.length&&B.length>=y.length?[A.slice(0,x.length),B.slice(0,y.length)]:A.length>=y.length&&B.length>=x.length?[B.slice(0,x.length),A.slice(0,y.length)]:null};let w,o=ord.find(o=>w=pick2(o));if(o){w.forEach((l,h)=>l.forEach((s,i)=>put(q.half[h][i],s,o)));continue}}
while(todo.length){const was=q.kind!=='이웃'&&last.get(q.g),L=ord.filter(o=>o.all.length&&!o.own.length&&free(o).length),o=was?L.filter(o=>free(o).length>=Math.min(5,todo.length)).sort((a,b)=>Math.hypot(a.x-was.x,a.z-was.z)+a.d*.6-Math.hypot(b.x-was.x,b.z-was.z)-b.d*.6)[0]||L[0]:L.find(o=>free(o).length>=todo.length)||L[0];if(!o)break;
const F=free(o),n=Math.min(todo.length,F.length),want=F.length===HMAX?LFILL[n].map(k=>o.all[k]):F.slice(0,n);want.forEach((s,k)=>put(todo[k],s,o));todo=todo.slice(n);last.set(q.g,o)}}
// 자리가 모자라면(꾸민 물건이 많을 때) 남은 어느 자리든 씁니다
bs.forEach((b,i)=>{if(out[i])return;for(const o of ord){const s=o.all.find(s=>!taken.has(String(s)));if(s){put(i,s,o);return}}});
// 열린 동네들 사이에 낀 쉼터도 함께 엽니다
const R0=Math.max(...[...use].map(o=>o.d));for(const o of ord)if(o.park&&o.d<R0)use.add(o);
const B=[...use];out.g=g;out.w=N;out.cells=new Map();out.hoods=B;
const bx=B.map(o=>o.x),bz=B.map(o=>o.z);out.i0=Math.min(-1.9,Math.min(...bx)-PHALF-.4);out.i1=Math.max(2.9,Math.max(...bx)+PHALF-.45);out.j0=Math.min(-1.9,Math.min(...bz)-PHALF+.4);out.j1=Math.max(...bz)+PHALF-.55;
for(const o of B)for(const s of o.all)out.cells.set(String(s),o.k);
// 마당, 낚시터, 큰 쉼터. 자리는 칸 좌표입니다
out.rests=[{k:'낚시터',x:1,z:front.z,s:1}];out.parks=[];let yk=H%YARDK.length,pk=H%3;for(const o of B){if(o.park){out.parks.push({k:PARKK[pk++%3],x:o.x,z:o.z});continue}// 한 작가나 한 시리즈의 책만 모인 동네의 마당에는 그 이름을 적은 책 조각상이 섭니다. 여러 작가나 출판사로 모인 동네에는 이름을 적지 않습니다(2027-01-02 요청)
const q=GN.get(o.own[0]);if(o.own.length>1&&q&&o.own.every(i=>GN.get(i)===q)){out.rests.push({k:o.yk='책동상',x:o.x,z:o.z,s:0,nm:q.name});continue}
out.rests.push({k:o.yk=YARDK[yk++%YARDK.length],x:o.x,z:o.z,s:0})}
// 한쪽에 같은 작가의 집이 둘 이상이면 그 앞에 작은 팻말을 둡니다. [칸 좌표]
out.tags=[];for(const o of B)if(!o.park&&o.yk!=='책동상')for(const s of[-1,1]){const a=o.own.filter(i=>hoodOf(g,...out[i])[2]===s),q=GN.get(a[0]);if(a.length>1&&q&&a.every(i=>GN.get(i)===q))out.tags.push({nm:q.name,x:o.x+s*1.04,z:o.z-.3})}
// 다리는 마을마다 둘입니다
out.br=[1,-3];
// 빈자리는 나무와 꽃으로. 네모난 마을 안에서 아직 열리지 않은 동네는 작은 숲이 됩니다
out.free=B.flatMap(o=>o.all.filter(s=>!taken.has(String(s))));for(const o of ord)if(!use.has(o)&&o.x-1.5>out.i0&&o.x+1<out.i1&&o.z-1.5>out.j0&&o.z+1<out.j1)for(const s of[[-1.3,-1.2],[.9,-1.5],[.13,.11],[-1.1,1.3],[1.4,.7]])out.free.push([o.x+s[0]+.001,o.z+s[1]+.001]);
hoodWays(g,out,at);if(LAYC.size>60)LAYC.clear();LAYC.set(key,out);return out}
// ---------- 길 ----------
// 길은 칸 좌표의 점을 이은 줄입니다. 그리기, 걷기, 물건 놓기가 모두 이 줄을 씁니다. w 너비, k 길의 종류
const nk=(x,z)=>x.toFixed(2)+','+z.toFixed(2);
function hoodWays(g,L,at){const P=L.ways=[],nav=L.nav=new Map(),add=(w,pts,k,loop)=>{P.push({w,pts,k,loop});const q=loop?[...pts,pts[0]]:pts;q.forEach((p,i)=>{const a=nk(...p);if(!nav.has(a))nav.set(a,{p:[p[0]-.5,p[1]-.5],to:new Map()});if(i){const b=nk(...q[i-1]);if(a!==b){nav.get(a).to.set(b,1);nav.get(b).to.set(a,1)}}})};
const gz=(b,c)=>gateZ(g,b,c),bank=(s,z)=>(creekX(g,z*S)+s*1.36/AK)/S,done=new Set(),B1=new Set(),B2=new Set();
// 어귀에서 개울 쪽 이웃 동네의 어귀로 굽은 길을 냅니다. 차가 다니는 너비입니다
const lane=(b,c)=>{const k=b+','+c;if(done.has(k))return;done.add(k);const x=colX(b,c),z=gz(b,c);if(b===0||b===1){const s=b?1:-1,e=bank(s,z),P=[];for(let i=0;i<=4;i++)P.push([x+(e-x)*i/4,z]);add(1.1,P,'길');(b?B2:B1).add(z);return}
const n=b<0?b+1:b-1,e=[c-1,c,c+1].reduce((a,q)=>Math.abs(gz(n,q)-z)<Math.abs(gz(n,a)-z)?q:a,c),X=colX(n,e),Z=gz(n,e),Q=[];for(let i=0;i<=12;i++){const t=i/12,u=Math.max(0,Math.min(1,(t-.3)/.4)),v=u*u*(3-2*u);Q.push([x+(X-x)*t,z+(Z-z)*v])}add(1.1,Q,'길');lane(n,e)};
lane(0,0);for(const o of L.hoods)lane(o.b,o.c);
// 마당을 도는 길과 어귀, 그리고 집과 집 사이를 지나 뒷동네로 가는 길
for(const o of L.hoods){const x=o.x,z=o.z;if(o.park)continue;const r=.6,ring=Array.from({length:16},(_,i)=>{const a=i*.3927;return[x+Math.sin(a)*r,z+Math.cos(a)*r*.96]});add(.84,ring,'마당',1);add(.96,[ring[0],[x,z+1.1],[x,z+1.7],[x,gz(o.b,o.c)]],'어귀');
if(done.has(o.b+','+(o.c-1))&&(o.b||o.c!==1)){const s=hash(g+o.b+'사이'+o.c)&1?1:-1,q=ring[s>0?7:9],X=colX(o.b,o.c-1),Z=gz(o.b,o.c-1);add(.96,[q,[x+s*.49,z-.92],[x+s*.72,z-1.31],[x+s*.84,z-1.64],[x+s*.84,z-2],[x+s*.6,Z],[X,Z]],'사잇길')}}
// 개울가 길과 다리
for(const j of L.br){B1.add(j+.5);B2.add(j+.5)}const all=[...B1,...B2],z0=Math.min(...all),z1=Math.max(...all);for(const [s,own] of[[-1,B1],[1,B2]]){const Z=[...new Set([...own,...Array.from({length:Math.round((z1-z0)*2)+1},(_,i)=>+(z0+i/2).toFixed(2))])].filter(z=>z>=Math.min(...own)-.01&&z<=Math.max(...own)+.01).sort((a,b)=>a-b);if(Z.length>1)add(.44,Z.map(z=>[bank(s,z),z]),'물가')}
for(const j of L.br){const a=nk(bank(-1,j+.5),j+.5),b=nk(bank(1,j+.5),j+.5);if(nav.has(a)&&nav.has(b)){nav.get(a).to.set(b,1);nav.get(b).to.set(a,1);P.push({w:.82,pts:[[bank(-1,j+.5),j+.5],[bank(1,j+.5),j+.5]],k:'다리'})}}
// 가까운 길만 세려고 칸마다 나누어 둡니다
const G=L.near=new Map();for(const q of P){const a=q.loop?[...q.pts,q.pts[0]]:q.pts;for(let i=1;i<a.length;i++){const s=[a[i-1],a[i],q.w,q.k],x0=Math.floor(Math.min(s[0][0],s[1][0])-.45),x1=Math.floor(Math.max(s[0][0],s[1][0])+.45),y0=Math.floor(Math.min(s[0][1],s[1][1])-.45),y1=Math.floor(Math.max(s[0][1],s[1][1])+.45);for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const k=x+','+y;G.has(k)?G.get(k).push(s):G.set(k,[s])}}}
// 가로등: 어귀마다 하나, 다리 곁에 하나. [칸 좌표 x, z]
L.lamps=[];for(const o of L.hoods)L.lamps.push([(o.x-.36)*S,(o.z+PHALF-.36)*S]);for(const j of L.br)L.lamps.push([(bank(-1,j+.5)-.02)*S-.1,(j+.5)*S-.82])}
// 가장 가까운 길: [떨어진 거리(실제 길이), 길 너비, 종류, 길 위의 점 x, z, 가로로 난 길인지]. 점은 칸 좌표 x S
function nearWay(L,x,z){const u=x/S,v=z/S;let m=null;for(const [a,b,w,k] of L.near.get(Math.floor(u)+','+Math.floor(v))||[]){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((u-a[0])*dx+(v-a[1])*dz)/(dx*dx+dz*dz||1))),px=a[0]+dx*t,pz=a[1]+dz*t,d=Math.hypot(px-u,pz-v)*S;if(!m||d-w/2<m[0]-m[1]/2)m=[d,w,k,px*S,pz*S,Math.abs(dx)>=Math.abs(dz)]}return m}
// 걸을 수 있는 다음 점들. 길 위가 아니면(집에서 막 나온 때) 가장 가까운 점으로 갑니다
const stepsOf=(L,n)=>{if(!L.nav)return[];const e=L.nav.get(nk(n[0]+.5,n[1]+.5));if(e)return[...e.to.keys()].map(k=>L.nav.get(k).p);const q=nodeNear(L,(n[0]+.5)*S,(n[1]+.5)*S);return q?[q]:[]};
function nodeNear(L,x,z,wet){let best=null,bd=1e9;const c=wet?creekX(L.g,z):0;for(const {p} of L.nav?.values()||[]){const X=(p[0]+.5)*S,d=Math.hypot((X-x)*AK,(p[1]+.5)*S-z)+(wet&&(X-c)*(x-c)<0?4:0);if(d<bd){bd=d;best=p}}return best}
const doorOf=(L,p)=>{const q=L.g?lotP(L.g,p):null;return q&&nodeNear(L,q[0]+Math.sin(hoff(L.g,p)[2])*1.3,q[1]+1.3)||p};
// ---------- 땅의 쓰임 ----------
const restR=r=>r.k==='낚시터'?[.85,.8]:[.98,.84];
function landUse(g,L,x,z,pad=.3){const cx=creekX(g,z);if(Math.abs(x-cx)*AK<.72+pad*.8)return'개울';
for(const r of L.rests){const R=restR(r);if(Math.abs(x-restX(r)*S)*AK<R[0]+pad*.6&&Math.abs(z-r.z*S)<R[1]+pad*.6)return'쉼터'}for(const r of L.tags)if(Math.hypot((x-r.x*S)*AK,z-r.z*S)<.5+pad*.6)return'쉼터';for(const r of L.parks)if(Math.hypot((x-r.x*S)*AK,z-r.z*S)<4.2+pad*.6)return'쉼터';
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
if(!all)for(const o of L.hoods){const h=hash(g+o.b+'잔디'+o.c),c=blend(gc,th()?0xffffff:[0xa9c48a,0x8fbf9f,0xc3c67e,0x9cc3a8][h%4],env.snow?.04:th()?.13:.2+.66*Math.min(1,blAt(o)/900)),cp=!th();if(cp)for(const [k,q,y] of[[1.045,blend(gc,0x4a3a20,.2),-.004],[1.028,snowy(PCUT,.3),-.001]])patch(g,o.x*S,(o.z-.02)*S+(k>1.04?.05:0),Array.from({length:30},(_,i)=>{const a=i*.20944,w=k*(1+.05*Math.sin(a*3+h%6)+.03*Math.sin(a*5+h%9));return[Math.sin(a)*w*2.16*S,Math.cos(a)*w*2.1*S]}),q,y);patch(g,o.x*S,(o.z-.02)*S,Array.from({length:30},(_,i)=>{const a=i*.20944,q=1+.05*Math.sin(a*3+h%6)+.03*Math.sin(a*5+h%9);return[Math.sin(a)*q*2.16*S,Math.cos(a)*q*2.1*S]}),c,.002)}
for(const q of L.ways){if(q.k==='다리')continue;const big=q.k!=='마당'&&q.k!=='물가';pave(wayLine(g,q),q.w*(all&&!big?1.1:1),big?road:lane,big?.032:.026,{loop:q.loop})}for(const o of L.hoods){const k=o.park?.78:.92;const m=patch(g,o.x*S,(o.z+PHALF)*S,Array.from({length:18},(_,i)=>{const a=i*.34907,q=k*(1+.05*Math.sin(a*3+o.x));return[Math.sin(a)*q,Math.cos(a)*q*.86]}),road,.034);if(cozyOn())texUV(m,'흙',1.9)}for(const j of L.br)footbridge(g,j)}
const fenceP=(k,x,z,ry)=>plant('담'+k,x,z,ry,1,0,()=>{const w=snowy(0xfffaf0,.2);if(k===0){for(let i=0;i<4;i++){box(.07,.27,.03,w,-.27+i*.18,0,0);const c=cyl(0,.05,.06,w,-.27+i*.18,.27,0,4);c.rotation.y=.785;c.scale.z=.45}for(const y of[.07,.18])box(.72,.035,.022,w,0,y,-.015)}
else if(k===1){for(let i=0;i<3;i++){const m=mesh(puffG(.17,1),snowy(i%2?0x6fbd5c:0x5dae50,.6),-.24+i*.24,.12,0);m.scale.set(.95,.9,.72)}if(!env.snow)for(let i=0;i<5;i++)mesh(puffG(.032,0),[0xffffff,0xf9b4cb,0xfbe08a][i%3],-.3+i*.15,.24-(i%2)*.05,.07)}
else if(k===2){for(let i=0;i<4;i++){const r=mesh(puffG(.085,1),snowy([0xd9d0c0,0xc3bbae,0xece4d6][i%3],.5),-.27+i*.18,.03,.05);r.scale.y=.7}for(let i=0;i<4;i++)if(!env.snow)posy(['튤','코','수'][i%3],-.25+i*.17,0,-.06,.2,1.05,[0xf58ba0,0xffffff,0xb79af0,0xfad15c][i])}
else{for(const x of[-.3,.3])cyl(.035,.045,.26,snowy(0xa9794c,.3),x,0,0,7);const r=cyl(.022,.022,.62,snowy(0xc79a66,.3),0,0,0,6);r.rotation.z=1.571;r.position.set(.31,.17,0)}});
// 어귀의 꽃 아치
const archP=(x,z,ry,h)=>plant('아치'+h%3,x,z,ry,1,0,()=>{const w=snowy(0xfffaf0,.2),F=[[0xf7a1b8,0xfde0e8],[0xfbd367,0xfff3c8],[0xb9a2f2,0xe8dffc]][h%3];for(const s of[-1,1])box(.06,.86,.06,w,s*.66,0,0);for(let i=0;i<=12;i++){const a=-1.571+i*.2618,X=Math.sin(a)*.66,Y=.84+Math.cos(a)*.38;mesh(puffG(.095,1),snowy(i%3===1?0x74c060:0x5dae50,.6),X,Y,0).scale.z=.8;if(!env.snow){mesh(puffG(.05,0),F[i%2],X*1.06,Y+.055,.06);if(i%2)mesh(puffG(.04,0),F[1],X*.94,Y-.03,.08)}}});
// 마당 위의 줄 깃발과 알전구. 밤에는 불이 들어옵니다
function bunting(g,o,h){const C=[0xf58ba0,0xfbd367,0x8fd6c2,0xa9b8f5,0xfca877],p=[[-.82,-.78],[.82,-.78],[.82,.84],[-.82,.84]].map(q=>warp(g,(o.x+q[0])*S,(o.z+q[1])*S));for(const q of p){cyl(.022,.03,1.28,snowy(0xfffaf0,.2),q[0],0,q[1],7);ball(.045,0xfbd367,q[0],1.3,q[1])}
for(let e=0;e<4;e++){if(e===2)continue;const a=p[e],b=p[(e+1)%4],n=7,l=Math.hypot(b[0]-a[0],b[1]-a[1]),r=Math.atan2(b[0]-a[0],b[1]-a[1])-1.571;for(let i=0;i<n;i++){const t=(i+.5)/n,y=1.24-.24*Math.sin(t*3.1416),x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;if((h+e)%2){const m=ball(.038,0xffe9a8,x,y-.05,z);m.material.emissive.setHex(env.night?0xe0a030:0x3a2c08)}else{const m=mesh(new THREE.ConeGeometry(.085,.15,3),C[(i+e+h)%5],x,y-.09,z);m.rotation.set(3.1416,r,0,'YXZ');m.scale.z=.14}
const s=box(l/n,.01,.01,0xfff6e0,x,y-.01,z);s.rotation.order='YXZ';s.rotation.y=r;s.rotation.z=-Math.atan(.24*3.1416*Math.cos(t*3.1416)/l)*-1}}}
// 동네의 작은 것들
// 길, 집, 개울, 꾸민 물건을 피해 작은 것을 놓을 수 있는 자리인지
function hoodOk(g,L,dc){const LG=new Map();for(const p of L){const q=lotP(g,p),a=Math.round(q[0]/S),b=Math.round(q[1]/S);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const k=(a+i)+','+(b+j);LG.has(k)?LG.get(k).push(p):LG.set(k,[p])}}const lotsBy=(x,z)=>LG.get(Math.round(x/S)+','+Math.round(z/S))||[];const clear=(x,z,r)=>{const w=warp(g,x,z);return!feClear(...w)&&!dc.some(d=>{const q=warp(g,d[1]*Q,d[2]*Q);return Math.hypot(q[0]-w[0],q[1]-w[1])<(DECO[d[0]]?.big||.3)+r})&&(landUse(g,L,x,z,r)||'')===''&&!lotsBy(x,z).some(p=>onLot(g,p,x,z,.95+r,.95+r,1.05+r))};
const way=new Set(Object.values(cfg.way&&cfg.way[g]||{}).flatMap(a=>{const r=[];for(let i=0;i+1<a.length;i+=2)r.push(Math.round(a[i]*WC/S*2)+','+Math.round(a[i+1]*WC/S*2));return r}));return(x,z,r)=>clear(x,z,r)&&!way.has(Math.round(x/S*2)+','+Math.round(z/S*2));}
// 처음에는 수수하고, 그 동네의 책을 읽을수록(blAt) 담과 아치와 줄 깃발이 차례로 생깁니다. 나머지 꽃과 나무는 bloom.js
function hoodProps(g,L,dc){if(view==='all')return;const ok=hoodOk(g,L,dc),T=(x,z,r=0)=>tiltOf(g,x,z-.9)+r;
for(const o of L.hoods){const h=hash(g+o.b+'동네'+o.c),X=o.x*S,Z=o.z*S;if(th()){for(const s of[-1,1])if(ok(X+s*.8*S,Z+1.05*S,.2))th().small(...warp(g,X+s*.8*S,Z+1.05*S),h+s);continue}
const pg=blAt(o);if(!o.park){const k=h%4;if(pg>=250)for(const s of[-1,1])for(let i=0;i<4;i++){const x=X+s*(1.35+i*.74),z=Z+(1.98-i*i*.03)*S;if(ok(x,z,.1))fenceP(k,...warp(g,x,z),T(x,z)+s*i*.13)}
if((h%2?pg>=450:pg>=1500)&&ok(X+1.05,Z+1.95*S,.05))archP(...warp(g,X,Z+1.95*S),T(X,Z+1.95*S),h>>>3);if(((h>>>4)%3===0?pg>=700:pg>=1800)&&!dc.length)bunting(g,o,h>>>6)}
for(let i=0;i<(pg<200?4:pg<500?8:14);i++){const a=i*.449+h%7,r=(.95+((i*.618+h*.1)%1)*1.1)*S,x=X+Math.sin(a)*r,z=Z+Math.cos(a)*r*.95,q=(h>>>(i%8))+i;if(!ok(x,z,.24))continue;const w=warp(g,x,z);q%5===0?cozyBush(...w,q):q%5===1?tuft(...w):cozyFlowers(...w,q)}}
// 길을 따라 핀 꽃과 집 뒤 덤불
if(!th()){for(const q of L.ways)if(q.k==='길'||q.k==='사잇길')for(let i=1;i<q.pts.length;i+=L.hoods.length>18?4:q.pts.length>6?2:1){const a=q.pts[i-1],b=q.pts[i],h=hash(g+a+'길꽃');if(h%100>25+BL.v/30)continue;const s=h&1?1:-1,l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,d=q.w/2+.3,x=b[0]*S-(b[1]-a[1])/l*s*d,z=b[1]*S+(b[0]-a[0])/l*s*d;if(!ok(x,z,.1))continue;const w=warp(g,x,z);h%7<4?cozyFlowers(...w,h>>>4):h%7===4?cozyBush(...w,h>>>4):tuft(...w)}
for(const p of L){const q=lotP(g,p),t=hoff(g,p)[2],h=hash(g+p+'뒤');for(const s of[-1,1]){const x=q[0]+s*1.2*Math.cos(t)-.25*Math.sin(t),z=q[1]-s*1.2*Math.sin(t)-.25*Math.cos(t);if((L.length<90||s*(h&8?1:-1)>0)&&ok(x,z,-.12)){const w=warp(g,x,z);(h>>>(s+2))%3?cozyFlowers(...w,(h>>>5)+s+1):cozyBush(...w,h>>>7)}}}}
// 현관 앞 디딤돌
for(const p of L){const q=lotP(g,p),t=hoff(g,p)[2];for(let i=0;i<4;i++){const d=1.16+i*.34,x=q[0]+Math.sin(t)*d,z=q[1]+Math.cos(t)*d,w=nearWay(L,x,z);if(w&&w[0]<w[1]*.5+.1||feClear(...warp(g,x,z)))continue;plant('디딤돌',...warp(g,x,z),(x*3+z*5)%6,1,0,()=>{cyl(.14,.15,.03,snowy(0xe6dcc8,.5),0,0,0,9).scale.z=.8})}}}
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
function parkMeshes(g,L){for(const r of L.parks){const [x,z]=warp(g,r.x*S,r.z*S),h=hash(g+r.x+r.k+r.z);if(feClear(x,z))continue;const t=tiltOf(g,r.x*S,r.z*S-.9);at3(x,0,z,()=>{world.rotation.y=t;PARK[r.k](h)},1.35);if(r.k==='과수원')for(const q of ORCH)treeIn(g,r,...q);
if(r.k==='큰 연못')for(const [a,b] of[[-3.1,-2.5],[2.9,-2.7],[3.2,1.2]])treeIn(g,r,a,b)}}
const treeIn=(g,r,a,b)=>{const p=warp(g,r.x*S+a*1.35,r.z*S+b*1.35);if(!feClear(...p))leafy(...p,1)};
// ---------- 작가 이름을 적은 책 조각상(2027-01-02 네 가지 가운데 고른 모양) ----------
// 마당 가운데에 펼친 책이 비스듬히 기대어 섭니다. 글자는 bookNames가 한 장에 모아 그립니다
const BSTAT={r:.5,k:1.22,y:1,z:.1,tilt:-.62,open:.2,w:.92,h:1.12},BCLOTH=[0xa8453f,0x2f5d62,0x3f4f7f,0xb07a35,0x56713a];
// 작은 팻말은 같은 책을 줄여 기둥 위에 올린 것입니다
const TAGK=.74,tagAt=(g,r)=>[...warp(g,r.x*S,r.z*S),tiltOf(g,r.x*S,r.z*S)];
function tagMeshes(g,L){for(const r of L.tags){const [x,z,t]=tagAt(g,r);if(feClear(x,z))continue;at3(x,0,z,()=>{world.rotation.y=t;bookStat(r,TAGK)})}}
REST['책동상']=(h,r)=>bookStat(r,BSTAT.k);
const bookStat=(r,k)=>at3(0,0,0,()=>{const B=BSTAT,a=BCLOTH[hash(r.nm)%5];world.rotation.y=B.r;if(k<1){cyl(.3,.36,.1,snowy(0xd8cdb6,.5),0,0,0,14);cyl(.07,.08,.8,snowy(0x9a6a42,.3),0,.08,-.02,8)}else{cyl(.78,.86,.16,snowy(0xd8cdb6,.5),0,0,0,24);cyl(.5,.62,.3,snowy(0xe8dec9,.4),0,.16,0,20)}at3(0,B.y,B.z,()=>{world.rotation.x=B.tilt;for(const s of[-1,1])at3(0,0,0,()=>{world.rotation.y=-s*B.open;box(.98,1.2,.05,a,s*.49,-.6,-.07);box(B.w,B.h,.1,0xfff6e0,s*B.w/2,-B.h/2,0);if(view==='all')for(let i=0;i<4;i++)box(.66,i?.05:.12,.02,i?0xc4b596:0x6a5440,s*B.w/2,.3-i*.2,.05)});box(.07,.62,.02,0xd9534f,.3,-.86,.075)})},k);
RESTACT['책동상']=[[-1,.85,2.4,'책 조각상을 바라보고 있어요',null,'hold','둘러보기']];
function bookNames(g,L){const A=[...L.rests.filter(r=>r.nm).map(r=>({nm:r.nm,k:BSTAT.k,at:restOf(g,r)})),...L.tags.map(r=>({nm:r.nm,k:TAGK,at:tagAt(g,r)}))];for(let i=0;i<A.length;i+=40)bookNames1(g,A.slice(i,i+40))}
function bookNames1(g,A){const B=BSTAT,cw=400,ch=244,co=5,c=document.createElement('canvas');sc=A.length>15?.8:1;c.width=cw*co*sc;c.height=ch*Math.ceil(A.length/co)*sc;const CW=c.width/sc,CH=c.height/sc,t=c.getContext('2d'),P=[],N=[],U=[],X=[],font='"책마을 제목",sans-serif';
// 긴 이름은 띄어 쓴 곳에서 두 줄로 나눕니다
const two=n=>{if(n.length<6||!n.includes(' '))return[n];const w=n.split(' ');let b=null;for(let i=1;i<w.length;i++){const q=[w.slice(0,i).join(' '),w.slice(i).join(' ')],m=Math.max(q[0].length,q[1].length);if(!b||m<b[0])b=[m,q]}return b[1]};
const draw=()=>{t.setTransform(sc,0,0,sc,0,0);t.clearRect(0,0,CW,CH);t.textAlign='center';t.textBaseline='middle';A.forEach((r,i)=>{t.save();t.translate(i%co*cw,(i/co|0)*ch);if(env.night){t.fillStyle='#f6e9c8';t.fillRect(0,0,cw,ch)}t.fillStyle='#4a3526';const put=(s,x,y,w,z)=>{t.font=z+'px '+font;const q=t.measureText(s).width;if(q>w)t.font=z*w/q+'px '+font;t.fillText(s,x,y)},l=two(r.nm),n=l.length;l.forEach((s,j)=>put(s,cw/2,(n===1?78:62)+j*84,cw*.86,n===1?98:76));
t.strokeStyle='rgba(90,70,40,.3)';t.lineWidth=5;for(const [a,b] of[[.07,.43],[.57,.93]])for(let j=n===1?0:2;j<4;j++){const y=ch*(.56+j*.11);t.beginPath();t.moveTo(cw*a,y);t.lineTo(cw*(j===3?(a+b)/2:b),y);t.stroke()}t.restore()})};draw();
const M=new THREE.Matrix4(),R=new THREE.Matrix4(),v=new THREE.Vector3();A.forEach((r,i)=>{const [x,z,q]=r.at,u0=i%co*cw,v0=(i/co|0)*ch;if(feClear(x,z))return;for(const s of[-1,1]){M.makeTranslation(x,0,z).multiply(R.makeRotationY(q+B.r)).multiply(R.makeScale(r.k,r.k,r.k)).multiply(R.makeTranslation(0,B.y,B.z)).multiply(R.makeRotationX(B.tilt)).multiply(R.makeRotationY(-s*B.open));const k=P.length/3;for(const [a,b] of[[0,0],[1,0],[1,1],[0,1]]){const e=s<0?a-1:a;v.set(e*B.w,(b-.5)*B.h,.062).applyMatrix4(M);P.push(v.x,v.y,v.z);N.push(0,0,1);U.push((u0+(e+1)/2*cw)/CW,1-(v0+(1-b)*ch)/CH)}X.push(k,k+1,k+2,k,k+2,k+3)}});if(!X.length)return;
const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setIndex(X);const T=new THREE.CanvasTexture(c);T.anisotropy=4;const m=new THREE.Mesh(G,new THREE.MeshBasicMaterial({map:T,transparent:true,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.userData.own=true;world.add(m);
// 제목 글꼴이 아직 없으면 받은 뒤 다시 적습니다
const f='40px '+font,s=A.map(r=>r.nm).join('');if(document.fonts&&!document.fonts.check(f,s))document.fonts.load(f,s).then(()=>{if(m.parent){draw();T.needsUpdate=true;render()}},()=>{})}
// ---------- 동네를 도는 차 ----------
// 마당을 한 바퀴 돌고, 집 사이와 어귀를 지나 이웃 동네의 마당까지 갔다가 돌아오는 길. 오른쪽으로 달려 마주 오는 차와 비켜 갑니다
function carLoops(g,L,n){const H=L.hoods.filter(o=>!o.park),key=p=>nk(p[0],p[1]),out=[];// 절반은 광장 가까이, 나머지는 마을에 고루
const T=new Set();for(let i=0;i<n;i++)T.add(i<n/2?i*2:Math.floor(H.length*i/n));for(const t of T){const A=H[t],B=A&&H.filter(o=>o!==A&&(o.b<=0)===(A.b<=0)).sort((a,b)=>Math.hypot(a.x-A.x,a.z-A.z)-Math.hypot(b.x-A.x,b.z-A.z))[1+out.length%2],ring=o=>L.ways.find(w=>w.loop&&Math.hypot(w.pts[0][0]-o.x,w.pts[0][1]-o.z-.576)<.01)?.pts;if(!A)continue;const a=ring(A),b=B&&ring(B);if(!a)continue;let P;
const route=(s,e)=>{const from=new Map([[s,null]]),q=[s];while(q.length){const k=q.shift();if(k===e)break;for(const m of L.nav.get(k).to.keys())if(!from.has(m)){from.set(m,k);q.push(m)}}if(!from.has(e))return null;const r=[];for(let k=e;k;k=from.get(k)){const p=L.nav.get(k).p;r.unshift([p[0]+.5,p[1]+.5])}return r};
const go=b&&route(key(a[0]),key(b[0]));if(go&&go.length<90)P=[...a,...go,...b.slice(1),b[0],...go.slice(0,-1).reverse()];else P=[...a];
// 잘게 나누어 부드럽게 한 뒤 오른쪽으로 비켜 놓습니다
let Q0=[];P.forEach((p,i)=>{const q=P[(i+1)%P.length],d=Math.hypot(q[0]-p[0],q[1]-p[1]),m=Math.max(1,Math.round(d/.12));if(d>.001)for(let j=0;j<m;j++)Q0.push([p[0]+(q[0]-p[0])*j/m,p[1]+(q[1]-p[1])*j/m])});const N=Q0.length,sm=(a,w)=>a.map((_,i)=>{let x=0,z=0;for(let j=-w;j<=w;j++){const q=a[(i+j+N)%N];x+=q[0];z+=q[1]}return[x/(2*w+1),z/(2*w+1)]});
const C=sm(Q0,1),R=sm(C.map((p,i)=>{const a=C[(i+N-1)%N],b=C[(i+1)%N],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[p[0]-dz/l*.1,p[1]+dx/l*.1]}),3);out.push(R.map(p=>warp(g,p[0]*S,p[1]*S)))}return out}
