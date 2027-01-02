// ---------- 읽은 만큼 피어나는 마을 (2027-01-02 "책을 읽는 만큼 점점 이뻐져야해") ----------
// 집마다 읽은 쪽수만큼 앞뜰에 꽃이 피고, 동네마다 모인 쪽수만큼 꽃나무와 등불이 서고, 마을 전체의 쪽수만큼 길과 광장이 물들고 종이학이 날아옵니다.
// 기록에서 늘 다시 셉니다. 저장하는 것은 이 휴대폰에서 이미 피는 모습을 본 쪽수(localStorage의 'bloom')뿐이고, 새로 읽은 만큼만 눈앞에서 피어납니다.
// 다음에 무엇이 피는지, 얼마나 남았는지는 어디에도 적지 않습니다(성장 미리보기 금지).
// 이 파일은 index.html의 본문보다 먼저 읽히고, index.html의 함수는 불릴 때 찾아 씁니다.
const BLP=20,BLH=15,BLCRANE=[500,3000,10000,25000,50000]; // 꽃 한 무더기의 쪽수, 한 집의 가장 많은 무더기, 종이학이 한 마리씩 느는 쪽수
// 이 책으로 마을이 물드는 쪽수. 쪽수를 모르는 완독 책은 200쪽으로 봅니다
const blPages=b=>{const s=b.status||'완독';if(s==='읽고 싶음')return 0;const p=Math.max(0,Math.floor(+b.page)||0);return Math.min(3000,s==='완독'?ptPages(b)||p||200:p)};
const blId=b=>hash(b.genre+'\n'+b.title+'\n'+(b.author||'')).toString(36);
// 동네 번호마다 모인 쪽수와 마을 전체의 쪽수. inside()가 땅을 그리기 전에 불러 BL.h에 둡니다
const BL={h:new Map(),v:0,many:false,new:[],t:0,see:null,birds:null};
function blCount(bs,lay,of=blPages){const H=new Map();let v=0;bs.forEach((b,i)=>{const p=of(b),k=lay.cells&&lay.cells.get(String(lay[i]));v+=p;if(k!==undefined)H.set(k,(H.get(k)||0)+p)});return{h:H,v,many:bs.length>24}}
const blAt=o=>BL.h.get(o.k)||0;
const blKey=()=>[...BL.h].map(([k,p])=>k+':'+Math.floor(p/50)).join()+'/'+Math.floor(BL.v/100);

// ---------- 본 만큼 기억하기 ----------
// {v: 마을 안에서 본 것, c: 도시에서 본 것}. 책마다 본 쪽수를 적습니다. 지워져도 다시 한 번 피어날 뿐입니다
function blSeen(){if(!BL.see){try{BL.see=JSON.parse(localStorage.getItem('bloom'))}catch(e){}if(!BL.see||!BL.see.v||!BL.see.c)BL.see={v:{},c:{}}}return BL.see[view==='all'?'c':'v']}
function blMark(bs){const s=blSeen();for(const b of bs)s[blId(b)]=blPages(b);try{localStorage.setItem('bloom',JSON.stringify(BL.see))}catch(e){}}

// ---------- 종이꽃 ----------
// 철마다 다른 꽃빛. 눈이 오는 날에는 눈 속에 피는 동백과 수선화 빛깔입니다
const BLC=()=>env.snow?[[0xd8324a,0xf06a78],[0xffffff,0xf7d65a],[0xe8506a,0xffc2cc],[0xc92f4f,0xffffff]]:env.s==='가을'?[[0xe8703a,0xf7b24c],[0xc94a6a,0xf29cae],[0xf2c23e,0xfff0b8],[0x9a5fb0,0xd7a8e0]]:env.s==='여름'?[[0xf0566e,0xffa0ac],[0x4f86d9,0xa9cdf7],[0xf7bb36,0xffe69a],[0xffffff,0xf7b8d4],[0x8f6ad8,0xcdb8f5]]:[[0xf58aa8,0xffd3df],[0xf7c842,0xfff1b0],[0xa98ae6,0xe0d2fb],[0xffffff,0xf7b8cc],[0xf27a5e,0xffc9b4]];
// 꽃잎 다섯 장을 오린 종이 한 장
function petalG(r,n=5,far){const g=new THREE.CircleGeometry(r,far?n*2:n*4),p=g.attributes.position,m=far?2:4;for(let i=1;i<p.count;i++){const q=(i-1)%m,k=far?(q?1:.5):[.48,.95,1.06,.95][q];p.setX(i,p.getX(i)*k);p.setY(i,p.getY(i)*k)}return g}
function paperFlower(x,y,z,r,c,mid,a,far,bare){const m=mesh(petalG(r,5,far),c,x,y,z);m.rotation.order='YXZ';m.rotation.set(-1.571+.62,a,0);m.material.side=2;m.material.roughness=1;if(far&&r<.09)return;const d=mesh(new THREE.ConeGeometry(r*.3,r*.3,far?3:6,1,true),mid,x+Math.sin(a)*r*.07,y+r*.1,z+Math.cos(a)*r*.07);d.rotation.order='YXZ';d.rotation.set(.62,a,0);if(!far&&!bare){const s=cyl(.008,.011,y,0x5b9a50,x,0,z,4);s.castShadow=false}}
// 꽃 한 무더기: 오린 잎 한 장 위에 꽃 다섯 송이
function clump(x,z,ry,c,k=1){const far=LOWB===2||view==='all'||BL.many,C=BLC(),[a,b]=C[c%C.length];plant('꽃덤'+c%C.length+(far?'멀':''),x,z,ry,k,.5,()=>{const g=env.snow?0xdfeae4:env.s==='가을'?0x8f9a4c:0x5f9f55,l=mesh(petalG(far?.2:.25,far?5:7,far),far?blend(g,groundColor(),.25):g,0,.035,0);l.rotation.x=-1.571;l.material.side=2;if(!far){const q=mesh(petalG(.19,6),blend(g,0xffffff,.18),.02,.075,-.03);q.rotation.x=-1.571;q.material.side=2}
for(let i=0;i<(view==='all'?3:5);i++){const e=i*2.4+c,d=[.02,.12,.15,.17,.14][i],h=[.27,.2,.16,.22,.13][i];paperFlower(Math.sin(e)*d,h,Math.cos(e)*d,[.1,.085,.075,.08,.07][i]*(view==='all'?1.5:far?1.3:1),i%3===1?b:a,a===0xffffff||i%3===1?0xf3b52f:0xfff2c4,i%2?e:.2,far)}})}

// ---------- 동네에 서는 것들 ----------
// 모두 책에서 나온 모양이고 새로 그렸습니다: 꽃나무, 종이 등불, 펼친 책 화단, 잉크병 꽃병, 책 모양으로 다듬은 나무, 꽃수레
const BLT=()=>env.snow?[[0xfdf6f8,0xf3a9b8,0xffffff]]:env.s==='가을'?[[0xf0b23c,0xf8d074,0xdb8f2a],[0xd9553f,0xee8560,0xb8402f]]:env.s==='여름'?[[0xf07a9c,0xf9a9bf,0xdb5c84],[0xb79be8,0xd9c8f8,0x9a7cd4]]:[[0xf8b4c8,0xfdd8e2,0xee94b0],[0xffffff,0xfde6ec,0xf6cdd8],[0xc9b0f0,0xe5d8fb,0xae90e0]];
const BIG={
꽃나무:[.42,(h,far)=>{const T=BLT(),[c,l,d]=T[h%T.length];for(const q of[0,1]){const t=mesh(cutG([[-.1,0],[.1,0],[.05,.5],[.19,.86],[.1,.88],[0,.6],[-.12,.92],[-.2,.88],[-.05,.5]],.035),q?0x6f4a34:0x8a5f44,0,0,0);t.rotation.y=q*1.571}
popup(scal(.62,.3,10,.09,far),[d,c],.98,{n:far?2:3,r:.2});popup(scal(.5,.27,9,.09,far),[c,l],1.24,{n:far?2:3,r:.7});popup(scal(.3,.2,7,.09,far),[l,c],1.52,{n:2,r:1.1});if(!far)for(let i=0;i<9;i++){const a=i*2.4;paperFlower(Math.sin(a)*.5,1.02+(i%4)*.13,Math.cos(a)*.5,.07,i%2?0xffffff:l,0xf3b52f,a,0,1)}
const p=mesh(petalG(.5,far?6:11,far),blend(l,groundColor(),.25),0,.012,0);p.rotation.x=-1.571;p.castShadow=false}],
등불:[.24,(h,far)=>{const w=snowy(0x7a5233,.2);cyl(.022,.03,1.15,w,0,0,0,far?4:7);box(.56,.03,.03,w,0,1.13,0);for(const s of[-1,1]){const c=[[0xffd98a,0xf8a5a5],[0xfff0c2,0xa8d8c8],[0xffc8a0,0xc9b8f0]][h%3][s>0?1:0],y=s>0?.86:.8,e=env.night?{emissive:blend(c,0x000000,.25)}:{emissive:0x2a2008};cyl(.005,.005,1.13-y-.1,w,s*.24,y+.1,0,3);mesh(new THREE.SphereGeometry(.115,far?6:12,far?4:8),c,s*.24,y,0,null,e).scale.y=.86;for(const q of[-.095,.095])cyl(.05,.05,.018,0x8a5f43,s*.24,y+q-.01,0,far?5:10)}if(env.night)disc(.8,0,.03,0,0xffc06a,.2)}],
책화단:[.5,(h,far)=>{const c=PROOF[h%PROOF.length];for(const s of[-1,1]){const b=box(.52,.05,.66,c,s*.25,.03,0);b.rotation.z=s*.12;for(let i=0;i<(far?1:3);i++){const p=box(.48-i*.02,.035,.6,i%2?0xf3ead2:0xfffaf0,s*.25,.075+i*.035,0);p.rotation.z=s*(.12+i*.05)}for(let i=0;i<(far?2:4);i++){const l=box(.3,.004,.02,0xb9ab8c,s*.26,far?.13:.2,-.2+i*.11);l.rotation.z=s*.22;l.castShadow=false}}
const C=BLC();for(let i=0;i<(far?5:9);i++){const z=-.28+i*(far?.14:.07),q=C[(h+i)%C.length];paperFlower((i%2?.07:-.07)+.01*(i%3),.34+(i*5%4)*.07,z,.1,q[0],0xf9d568,(i%2?.5:-.5),far,1)}}],
잉크병:[.3,(h,far)=>{const c=[0x2f5d78,0x6e5480,0x2f7a78,0xa84e63][h%4];box(.4,.36,.4,c,0,0,0);box(.34,.06,.34,blend(c,0xffffff,.2),0,.36,0);cyl(.1,.1,.1,blend(c,0xffffff,.28),0,.42,0,far?6:12);const l=box(.26,.17,.01,0xfff6de,0,.1,.204);l.castShadow=false;box(.16,.02,.012,c,0,.19,.208);box(.11,.02,.012,c,0,.14,.208);const C=BLC();for(let i=0;i<(far?4:7);i++){const a=i*2.4,d=i?.17:0,H=.86-(i?.08+(i%3)*.06:0);const s=cyl(.01,.01,H-.5,0x5b9a50,0,.5,0,3);s.rotation.set(Math.cos(a)*d*1.2,0,-Math.sin(a)*d*1.2);paperFlower(Math.sin(a)*d,H,Math.cos(a)*d,i?.1:.13,C[(h+i%2)%C.length][i%2],0xf3b52f,a,true)}}],
책나무:[.34,(h,far)=>{cyl(.15,.12,.2,snowy(0xc8714a,.2),0,0,0,far?6:12);cyl(.03,.03,.16,0x7a5233,0,.18,0,5);const G0=env.snow?0xcfe0d6:0x4f8a5b;let y=.32;for(let i=0;i<3;i++){const w=.56-i*.09,H=.17;const q=new THREE.Group(),o=world;q.position.y=y;q.rotation.y=(h%5-2)*.1+i*.35;o.add(q);world=q;box(w,.04,w*.74,G0,0,0,0);box(w,.04,w*.74,G0,0,H-.04,0);box(.045,H,w*.74,G0,-w/2+.02,0,0);box(w-.07,H-.08,w*.66,blend(G0,0xffffff,env.snow?.6:.42),.01,.04,0);if(!far)for(let k=0;k<4;k++)paperFlower(-w*.3+k*w*.2,H+.02,(k%2?.1:-.08),.05,BLC()[h%BLC().length][0],0xf9d568,k,0,1);world=o;y+=H+.01}}],
꽃수레:[.45,(h,far)=>{const w=snowy(0xb07f50,.2);box(.66,.2,.4,w,0,.2,0);for(const s of[-1,1]){const c=mesh(new THREE.TorusGeometry(.15,.022,far?3:5,far?8:16),0x7a5233,-.1,.16,s*.23);if(!far)for(const r of[0,1.05,2.1]){const b=box(.28,.02,.02,0x7a5233,-.1,.15,s*.23);b.rotation.z=r}const b=box(.5,.03,.03,w,.5,.26,s*.15);b.rotation.z=.1}const C=BLC();for(let i=0;i<(far?6:12);i++){const q=C[(h+i)%C.length];paperFlower(-.27+(i%(far?3:6))*(far?.26:.108),.46+(i*7%4)*.035,i<(far?3:6)?.1:-.09,.1,q[i%2],0xf3b52f,i*1.3,far,1)}}]};
// [쪽수, 무엇]. 빈터가 없어 세우지 못하면 꽃 무더기로 대신합니다
const BLS=[[90,'꽃'],[180,'꽃'],[300,'꽃나무'],[420,'꽃'],[540,'등불'],[680,'꽃'],[820,'책화단'],[960,'꽃나무'],[1100,'꽃'],[1250,'잉크병'],[1400,'등불'],[1550,'책나무'],[1700,'꽃'],[1900,'꽃수레'],[2150,'꽃나무'],[2400,'꽃'],[2700,'책화단'],[3000,'꽃나무']];

// ---------- 마을에 심기 ----------
// 심을 것을 모두 적습니다: [몇 쪽에 피는지, 어느 셈(집 번호 b, 동네 h, 마을 v), 심는 일]. 자리와 차례는 배치로만 정해져 책을 더 읽어도 앞에 핀 것이 움직이지 않습니다
function blList(g,bs,L){const out=[],dc=decoOf(g),T=th()&&(th().dark||['바다','얼음','네온','달'].includes(cfg.theme))?th():null,all=view==='all',ok=hoodOk(g,L,dc),seed=hash(g)%5,put=(k,at,fn)=>out.push([k,at,fn]),
fl=(x,z,c,k,ry)=>{const w=warp(g,x,z);T?plant('테마꽃'+cfg.theme+c%5+all,...w,ry,k*.55,0,()=>T.small(0,0,c%5)):clump(...w,ry,c,k)};
bs.forEach((b,i)=>{if(feSkip(b,lotAt(g,L[i])))return;const q=lotP(g,L[i]),t=hoff(g,L[i])[2],h=blHue(b),C=Math.cos(t),N=Math.sin(t),m=all?5:T?4:BLH;
let n=0;for(let j=0;j<16&&n<m;j++){const s=(j+(h&1))%2?1:-1,[u,v]=FRONT[j>>1],x=q[0]+s*u*C+v*N,z=q[1]-s*u*N+v*C,w=nearWay(L,x,z);if(w&&w[0]<w[1]*.5+.06||feClear(...warp(g,x,z)))continue;const a=n++;put(['b',i],a*(all?60:T?75:BLP)+1,()=>fl(x,z,h+(a%3===2?1:0),(all?1.45:.82)+((h>>>a%9)&3)*.07,(h%63)/10+a))}});
if(all){for(const o of L.hoods)for(let j=0;j<8;j++){const a=j*2.4+o.k,r=(.5+.1*(j%5))*S*1.9,x=o.x*S+Math.sin(a)*r,z=o.z*S+Math.cos(a)*r;if(ok(x,z,.1))put(['h',o.k],j*200+150,()=>fl(x,z,seed+o.k+(j&1),1.9,a))}
// 멀리서도 보이게: 동네마다 꽃나무, 마을 둘레에는 꽃 테두리가 읽은 만큼 이어집니다
if(!T){if(!th())for(const o of L.hoods){const h=hash(g+o.b+'피어남'+o.c);for(let j=0,n=0;j<24&&n<3;j++){const a=j*2.39996+h%7,r=(.95+((j*.618)%1)*1.1)*S,x=o.x*S+Math.sin(a)*r,z=o.z*S+Math.cos(a)*r;if(!ok(x,z,.4))continue;const w=warp(g,x,z),q=(h>>>n)%4,t=[250,900,1700][n++];put(['h',o.k],t,()=>plant('큰꽃나무'+q+true,...w,h%6+j,1.45,0,()=>BIG.꽃나무[1](q,true)))}}
const E=outline(g,L,.62,96,1),n=E.length;E.forEach((p,i)=>put(['v'],200+(i*37%n)*130,()=>clump(...p,i,seed+Math.floor(i/6),2)))}return out}
for(const o of L.hoods){const h=hash(g+o.b+'피어남'+o.c),X=o.x*S,Z=o.z*S,used=[],
find=(r,n,back)=>{for(let i=0;i<n;i++){const a=i*2.39996+h%7,d=(.95+((i*.618+h*.013)%1)*1.12)*S,x=X+Math.sin(a)*d,z=Z+Math.cos(a)*d*.97;if(back&&z>Z+1.4*S)continue;if(used.every(q=>Math.hypot(q[0]-x,q[1]-z)>q[2]+r+.1)&&ok(x,z,r)){used.push([x,z,r]);return[x,z]}}return null};
// 큰 것부터 자리를 잡고, 피는 차례는 BLS를 따릅니다
const P=BLS.map(([at,k],i)=>k==='꽃'||T||th()&&k==='꽃나무'?null:find(BIG[k][0],46,k==='꽃나무'));
BLS.forEach(([at,k],i)=>{const c=h+i;if(P[i]){const [x,z]=P[i],w=warp(g,x,z),q=(h>>>i%7)%12,ry=k==='꽃나무'?(h+i)%6:tiltOf(g,x,z-.9)+((h>>>i)%5-2)*.14;put(['h',o.k],at,()=>{const far=LOWB===2;const v=far?q%4:q;plant('큰'+k+v+far,...w,ry,k==='꽃나무'?1.12+(c%4)*.07:1,k==='꽃나무'?.03:0,()=>BIG[k][1](v,far))});return}
const p=find(.16,30);if(p)for(let j=0;j<3;j++){const a=j*2.1+h,x=p[0]+Math.sin(a)*.24,z=p[1]+Math.cos(a)*.24;if(ok(x,z,.02))put(['h',o.k],at+j*25,()=>fl(x,z,c+(j>1?1:0),1.05,a))}});
// 풀밭에 드문드문 번지는 꽃
for(let e=0;e<9;e++){const p=find(.2,40);if(!p)break;for(let j=0;j<4;j++){const a=j*1.571+h+e,d=.2+.1*(j%2),x=p[0]+Math.sin(a)*d,z=p[1]+Math.cos(a)*d;if(ok(x,z,.02))put(['h',o.k],450+e*210+j*45,()=>fl(x,z,h+(e>>1)+(j>2?1:0),1,a))}}
// 마당을 두르는 꽃 띠
if(!o.park)for(let j=0;j<22;j++){const a=j*.2856+.15,x=X+Math.sin(a)*(.6*S+.62),z=Z+Math.cos(a)*(.6*S*.96+.62);if(ok(x,z,-.02))put(['h',o.k],400+j*55,()=>fl(x,z,h+(j%2),.95,a))}}
// 길가: 광장에서 가까운 길부터 양쪽이 꽃길이 됩니다
const W=[];for(const q of L.ways)if(q.k!=='다리'&&q.k!=='마당')for(let i=1;i<q.pts.length;i++){const a=q.pts[i-1],b=q.pts[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l*S/.62));for(let j=0;j<n;j++)for(const s of[-1,1]){const u=(j+.5)/n,d=q.w/2+.2,x=(a[0]+(b[0]-a[0])*u)*S-(b[1]-a[1])/l*s*d,z=(a[1]+(b[1]-a[1])*u)*S+(b[0]-a[0])/l*s*d;if(ok(x,z,-.16))W.push([x,z,Math.hypot(x,z)])}}
W.sort((a,b)=>a[2]-b[2]);const WN=[];for(const p of W)if(WN.length<(T?120:520)&&!WN.some(q=>Math.abs(q[0]-p[0])<.42&&Math.abs(q[1]-p[1])<.42))WN.push(p);WN.forEach(([x,z],i)=>put(['v'],400+i*(i<60?50:95),()=>fl(x,z,seed+Math.floor((x+z)/3.2)+40+(i%4===0?1:0),.9,i)));
// 광장 둘레: 장르 건물을 두르는 꽃 카펫
const A=[];for(const [f,n,t0,st] of[[1,64,150,70],[.9,56,5200,160]])for(let i=0;i<n;i++){const a=i/n*6.28319,s=Math.sin(a),c=Math.cos(a),q=Math.pow(Math.pow(Math.abs(s),3)+Math.pow(Math.abs(c),3),-1/3),x=s*q*(1.5*S-.42)*f,z=c*q*(1.5*S-.5)*f,w=nearWay(L,x,z);if(w&&w[0]<w[1]*.5+.22||Math.abs(x)<.75&&z>0||Math.hypot(Math.abs(x)-1.3,z-2.75)<.65||Math.abs(x-creekX(g,z))*AK<.8||dc.some(d=>Math.hypot(d[1]*Q-x,d[2]*Q-z)<(DECO[d[0]]?.big||.3)+.2)||feClear(...warp(g,x,z)))continue;A.push([t0+(i*23%n)*st,x,z,a,f<1?2:0,i])}
for(const [at,x,z,a,c,i] of A)put(['v'],at,()=>fl(x,z,seed+c+(i%3===0?1:0),.95,a));return out}
// 자리 셈은 오래 걸리므로, 집 배치와 꾸민 물건이 그대로면 전에 센 것을 씁니다
const BLL=new Map();
function blPlan(g,bs,L){if(FE)return blList(g,bs,L);const k=JSON.stringify([g,view==='all',cfg.theme,bs.map(b=>b.title),L,decoOf(g),cfg.way&&cfg.way[g],hasRoad()]);let P=BLL.get(k);if(!P){if(BLL.size>24)BLL.clear();BLL.set(k,P=blList(g,bs,L))}return P}
// 집 앞뜰의 꽃자리: 문 양옆 앞줄부터, 그다음 집 옆으로 [가로, 앞뒤]
const FRONT=[[.66,1.12],[.9,1.16],[.78,1.36],[1.08,.92],[.52,1.34],[1.06,.5],[1.08,.1],[1.05,-.35]];
// 집마다 어울리는 꽃빛 하나
const blHue=b=>hash(b.title+'꽃빛');

// inside()가 집을 세운 다음 부릅니다
function blGrow(g,bs,L,parent){if(!L.hoods||filmOn&&view==='all')return;const now=blCount(bs,L),anim=!still.matches&&!filmOn&&!FE&&!visit&&mode!=='deco'&&!document.getElementById('boot'),seen=visit||filmOn||FE?null:blSeen(),old=seen?blCount(bs,L,b=>Math.min(blPages(b),seen[blId(b)]||0)):now,
oldB=seen?bs.map(b=>Math.min(blPages(b),seen[blId(b)]||0)):null,val=([k,i],o)=>k==='b'?(o?oldB?oldB[i]:blPages(bs[i]):blPages(bs[i])):k==='h'?(o?old:now).h.get(i)||0:(o?old:now).v;
const key=filmOn||FE||visit||mode==='deco'?'':'꽃'+JSON.stringify([g,view==='all',env,cfg.theme,cfg.ground,LOWB,bs.map(b=>[blPages(b),blHue(b)]),oldB,L,decoOf(g),cfg.way&&cfg.way[g],hasRoad()]),had=key&&BLK.get(key);
let m=had&&had.m,fresh=had&&had.fresh;if(!had){const P=blPlan(g,bs,L),make=f=>{const q=new THREE.Group(),i0=instOpen(),w=world;world=new THREE.Group();try{P.filter(f).forEach(p=>p[2]())}finally{world=w}instDone(i0,q,view!=='all');return q};m=make(p=>val(p[0],1)>=p[1]);fresh=P.some(p=>val(p[0],1)<p[1]&&val(p[0])>=p[1])?make(p=>val(p[0],1)<p[1]&&val(p[0])>=p[1]):null;
for(const q of[m,fresh])if(q)q.traverse(o=>{o.userData.keep=true});if(key){const both=new THREE.Group();both.add(m);if(fresh)both.add(fresh);both.userData.keep=true;BLK.set(key,{m:both,fresh,n:blkN});m=both}else{const both=new THREE.Group();both.add(m);if(fresh)both.add(fresh);m=both}}else had.n=blkN;
parent.add(m);if(seen)BL.new.push({g,bs,fresh:anim?fresh:null});if(fresh)blHold(fresh,anim)}
// 막 피어날 것들을 접어 두고, 가운데에서부터 차례로 펼칩니다
function blHold(q,anim){q.traverse(o=>{if(!o.isInstancedMesh)return;const a=o.instanceMatrix.array;if(!o.userData.bl){o.userData.bl=a.slice();let far=1e-3;for(let i=0;i<o.count;i++)far=Math.max(far,Math.hypot(a[i*16+12],a[i*16+14]));o.userData.far=far}else a.set(o.userData.bl);if(anim)blPose(o,BL.t)
o.instanceMatrix.needsUpdate=true})}
const blEase=t=>t<=0?.001:t>=1?1:1+2.2*Math.pow(t-1,3)+1.2*Math.pow(t-1,2);
function blPose(o,t){const b=o.userData.bl,a=o.instanceMatrix.array;for(let i=0;i<o.count;i++){const j=i*16,d=Math.min(1.9,Math.hypot(b[j+12],b[j+14])*.11)+((b[j+12]*7.3+b[j+14]*3.1)%1+1)%1*.45,s=blEase((t-.35-d)/.55);for(let k=0;k<12;k++)a[j+k]=b[j+k]*s}o.instanceMatrix.needsUpdate=true}
// draw()가 시작할 때와 끝날 때, 그리고 화면을 그릴 때마다
function blOpen(){BL.new=[];if(BL.birds){BL.birds=null}}
function blTick(dt){birdTick(dt);if(!BL.new.length)return;if(BL.new.every(n=>!n.fresh)){blDone();return}BL.t+=dt;for(const n of BL.new)if(n.fresh)n.fresh.traverse(o=>{if(o.isInstancedMesh)blPose(o,BL.t)});R.shadowMap.needsUpdate=true;if(BL.t>3.4)blDone()}
function blDone(){const L=BL.new;BL.new=[];BL.t=0;let ch=false;const s=blSeen();for(const n of L)for(const b of n.bs)if(s[blId(b)]!==blPages(b)){ch=true;break}if(ch)blMark(L.flatMap(n=>n.bs))}

// 쪽수를 적은 뒤 처음 마을을 열면, 방금 읽은 책의 집 앞으로 데려가 그만큼 피는 꽃을 보여 줍니다. 한 번뿐이고 글이나 창은 없습니다
function blGo(){const b=BL.go;BL.go=null;if(!b||!R||BOOT||visit||room||mode||TR||FE||!books.includes(b))return;goVillage(b.genre);const i=inG(b.genre).indexOf(b);if(i<0)return;pan=lotAt(b.genre,LAY[i]).map((v,k)=>v-mid[k]);zoom=.5;render()}

// ---------- 종이학 ----------
// 첫 500쪽에 한 마리가 오고 그 뒤로는 드물게 늘어 많아야 다섯 마리(BLCRANE). 더 늘리면 하늘이 어수선해집니다. 종이를 접은 학이 마을 위를 천천히 돕니다. 한 덩어리로 그려 물체 하나 값만 듭니다
let CRG=null;
function craneG(){if(CRG)return CRG;const V={h:[0,.11,.34],k:[0,.15,.2],n:[0,0,.1],t:[0,.15,-.34],b:[0,-.05,0],u:[0,.045,0],l:[-.4,.06,-.03],r:[.4,.06,-.03],f:[0,.02,.13],e:[0,.02,-.13]},F='f u l,e l u,f r u,e u r,f l b,e b l,f b r,e r b,n k h,f k n,e t u,e b t,f b k'.split(','),P=[];for(const t of F)for(const k of t.split(' '))P.push(...V[k]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.computeVertexNormals();return CRG=g}
function birds(v,x,z,rad,y,k){const n=BLCRANE.filter(q=>v>=q).length;if(!n)return;const mat=new THREE.MeshStandardMaterial({color:0xffffff,side:2,roughness:1,emissive:env.night?0x30303c:0x3a3834});dress(mat,'종이학',q=>{q.uniforms.uT=LIVE.uT;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>','#include <begin_vertex>\n{float H=fract(instanceMatrix[1].y*97.3)*6.2832;float gl=smoothstep(-.5,.4,sin(uT*.5+H));transformed.y+=abs(transformed.x)*(.25+sin(uT*6.5+H)*.75*gl);}')});
const m=new THREE.InstancedMesh(craneG(),mat,n);m.frustumCulled=false;m.castShadow=false;const C=[0xfffdf6,0xf9c6d2,0xffe3a0,0xbfe0f2,0xd8ccf6,0xc9e8cf],c=new THREE.Color(),L=[];for(let i=0;i<n;i++){const r=(Math.sin(i*12.9898)*43758.5453%1+1)%1,q=(Math.sin(i*78.233)*12543.123%1+1)%1;m.setColorAt(i,c.setHex(C[i%6]));L.push({a:i*2.39996,r:rad*(.28+.72*Math.sqrt((i+.5)/Math.max(n,12))),y:y*(1+.55*q),v:(.1+.07*r),k:k*(.8+.35*q),w:r*6.28})}
world.add(m);BL.birds={m,L,x,z,t:LIVE.uT.value};birdTick(0)}
const bM=new THREE.Matrix4(),bQ=new THREE.Quaternion(),bE=new THREE.Euler(0,0,0,'YXZ'),bP=new THREE.Vector3(),bS=new THREE.Vector3();
function birdTick(dt){const b=BL.birds;if(!b)return;b.t+=dt;b.L.forEach((o,i)=>{const a=o.a+b.t*o.v,w=1+.12*Math.sin(b.t*.3+o.w);bP.set(b.x+Math.sin(a)*o.r*w,o.y+Math.sin(b.t*.55+o.w)*.25,b.z+Math.cos(a)*o.r*w*.9);bE.set(0,a+1.571,-.22);bS.setScalar(o.k);b.m.setMatrixAt(i,bM.compose(bP,bQ.setFromEuler(bE),bS))});b.m.instanceMatrix.needsUpdate=true}
