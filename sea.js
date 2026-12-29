// ---------- 바닷속 마을의 집 10가지 ----------
// SEA[이름](c)가 한 채를 그립니다. 앞은 +z, 집터는 가로 1.75 세로 1.6입니다. index.html보다 먼저 읽히고, 그리는 함수는 불릴 때 찾아 씁니다.
// 모두 이 앱에서 새로 지은 모양입니다. 바닷속 만화에 나오는 집(파인애플 집, 돌 얼굴 집, 바위 돔 집, 통발 식당, 양동이 식당)이나 그와 비슷한 모양은 넣지 않습니다.
// 층은 c.fl을 보고 스스로 쌓습니다(SEAFIT의 n:10). 아귀 등불집만 아래에 층을 받칩니다.
const SEA={},SEAFIT={};
// 특별한 마을의 집을 그릴 때 함께 쓰는 붓. towns.js도 씁니다
const HK={};
{
const far=()=>view==='all';
const Y=f=>.05+FT[f],light=(c,k=.35)=>blend(c,0xffffff,k),dim=(c,k=.15)=>blend(c,0,k);
const turn=(x,y,z,ry,fn,rx=0,rz=0)=>at3(x,y,z,()=>{world.rotation.order='YXZ';world.rotation.set(rx,ry,rz);fn()});
const egg=(c,x,y,z,sx,sy,sz)=>{const m=Math.max(sx,sy,sz),q=m>.3?mesh(LOWB?new THREE.SphereGeometry(1,far()?11:14,far()?7:9):new THREE.SphereGeometry(1,24,15),c,x,y,z):ball(1,c,x,y,z);q.scale.set(sx,sy,sz);return q};
// 창. 도시처럼 멀리서 볼 때는 납작한 원 하나로 그립니다
const rw=(c,x,y,z,r,f,ry=0)=>far()?turn(x,y,z,ry,()=>live(mesh(new THREE.CircleGeometry(r*1.15,8),c.gl,0,0,.03,null,c.lit),'창',{h:(x*3.7+y*5.3+z*2.9+9)%1})):rwin(c,x,y,z,r,f,ry);
const aw=(c,x,y,z,w,h,f,ry=0)=>far()?rw(c,x,y+h/2,z,w*.7,f,ry):awin(c,x,y,z,w,h,f,ry);
// 두 점을 잇는 막대
const rod=(a,b,r1,r2,c,n=8)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),q=cyl(r2,r1,d.length()*1.04,c,0,0,0,n);q.position.copy(A.add(B).multiplyScalar(.5));q.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return q};
// 구불구불한 관: 점들을 이어 그립니다
const pipe=(pts,r,c)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),LOWB?8:18,r,LOWB?5:9),c,0,0,0);
// 올라가는 공기 방울
const bub=(x,y,z,k=1,h=.8,n=4)=>{n=far()?2:n;for(let i=0;i<n;i++)live(mesh(new THREE.IcosahedronGeometry(.05*k,far()?0:1),0xe2f8ff,x,y,z,null,{emissive:env.night?0x2a5060:0x305866,roughness:.2}),'연기',{p:[x,y,z],a:[0,1,0],m:h,s:.24,h:(x*7+z*3)%1+i/n})};
// 큰 눈: g는 눈동자가 보는 쪽 [x,y], lid는 눈꺼풀 색
const eye=(x,y,z,r,ry=0,g=[0,0],lid)=>turn(x,y,z,ry,()=>{ball(r,0xffffff,0,0,0);egg(0x26203a,g[0]*r,g[1]*r,r*.72,r*.5,r*.56,r*.36);if(!far())ball(r*.16,0xffffff,g[0]*r+r*.17,g[1]*r+r*.24,r*1.06);if(lid!==undefined){const d=dome(r*1.07,lid,0,0,0);d.rotation.x=-.25}});
const smile=(x,y,z,r,c=0x26203a,ry=0,t=.018)=>turn(x,y,z,ry,()=>{const q=mesh(new THREE.TorusGeometry(r,t,5,14,2.3),c,0,0,0);q.rotation.z=3.1416+.42});
const star=(x,y,z,r,c,ry=0,rx=0)=>turn(x,y,z,ry,()=>{for(let i=0;i<5;i++){const a=i*1.257,q=egg(c,Math.sin(a)*r*.5,Math.cos(a)*r*.5,0,r*.24,r*.56,r*.2);q.rotation.z=-a}ball(r*.3,light(c,.2),0,0,r*.06)},rx);
const weed=(x,z,h,c=0x3fae7a)=>far()||windy(x,z,.09,()=>{for(let i=0;i<4;i++)egg(i%2?c:light(c,.15),x+Math.sin(i*1.6)*.03,.08+h*(i+.5)/4,z,.045,h/6.5,.02)});
// 층마다 동그란 창. 높은 집은 한 층에 하나씩 번갈아
const ports=(c,r,f0,f,t,x=0,z=0)=>{for(let i=f0;i<f;i++){const y=(Y(i)+Y(i+1))/2+.02,w=Math.min(.095,(FT[i+1]-FT[i])*.24);for(const s of c.fl>3?[i%2?1:-1]:[-1,1]){const a=s*.55;rw(c,x+Math.sin(a)*r,y,z+Math.cos(a)*r,w,t,a)}if(c.fl<=3||i%3===0){const a=i%2?2.4:3.7;rw(c,x+Math.sin(a)*r,y,z+Math.cos(a)*r,w,t,a)}}};

Object.assign(HK,{far,Y,light,dim,turn,egg,rod,pipe,bub,eye,smile,star,weed,rw,aw,ports});
// 찻주전자 집: 가라앉은 찻주전자. 층이 늘면 찻잔을 한 층에 하나씩 받칩니다
SEA.찻주전자=c=>{const p=c.rc,l=light(p,.72),g=0xf0c23c,n=c.fl-1;cyl(.76,.56,.08,l,0,.03,0,28);cyl(.77,.77,.018,p,0,.1,0,28);
for(let i=0;i<n;i++){const y=Y(i)+.05,h=FT[i+1]-FT[i],x=n>1?(i%2?.035:-.035):0,k=i%2?p:[0xfdf3e6,light(p,.55)][(i>>1)%2],s=i%2?-1:1;cyl(.52,.4,h,k,x,y,0,24);cyl(.535,.535,.035,g,x,y+h-.028,0,24);const q=ring(h*.27,.035,k,x+s*.53,y+h*.55,0);q.scale.x=.9;
if(!i)door1(.475,x,.1,c.dc,0xfdf3e6,.88);else rw(c,x+(i%2?.12:-.12),y+h*.5,.455,Math.min(.1,h*.24),0xfaf7ee,i%2?.25:-.25)}
const y0=n?Y(n)+.04:.1;turn(0,y0,0,0,()=>{egg(p,0,.44,0,.57,.46,.53);cyl(.3,.36,.06,g,0,-.01,0,20);
pipe([[.42,.3,0],[.64,.36,0],[.7,.58,0],[.86,.76,0]],.085,p);const m=ring(.1,.025,g,.875,.775,0);m.rotation.set(0,1.571,0);m.rotation.z=0;m.rotation.x=.0;const H=ring(.23,.05,p,-.6,.47,0);H.scale.y=1.15;
for(const [a,e] of[[-.95,.35],[.95,.35],[-.75,-.38],[.75,-.4],[2.2,.2],[3.1,-.1],[4.1,.25],[2.7,.6],[3.6,.6]]){const x=Math.sin(a)*Math.cos(e),z=Math.cos(a)*Math.cos(e);turn(x*.565,.44+Math.sin(e)*.455,z*.525,a,()=>egg(l,0,0,0,.075,.075,.018),-e)}
if(n)for(const s of[-1,1])rw(c,s*.2,.46,.5,.11,l,s*.36);else{door1(.5,0,-.02,c.dc,l,.92);for(const s of[-1,1])rw(c,s*.33,.5,.42,.085,l,s*.68)}
// 뚜껑을 살짝 들고 내다보는 꼬마 문어
cyl(.27,.3,.05,g,0,.84,0,20);const o=0xf08a5a;egg(o,0,.93,.02,.2,.15,.18);eye(-.085,.99,.17,.062,-.1,[.1,0]);eye(.085,.99,.17,.062,.1,[.1,0]);turn(0,1.02,-.03,0,()=>{const d=dome(.31,p,0,0,0);d.scale.y=.55;cyl(.32,.32,.03,g,0,-.015,0,22);ball(.07,g,0,.22,0)},-.32);for(const s of[-1,1])egg(o,s*.25,.9,.17,.045,.06,.05)},0,n?-.03:-.05);
bub(.9,y0+.86,0,1.1,.9,5);star(-.3,y0+.3,.45,.1,0xf5a03a,-.6);weed(-.66,.45,.4)};

// 소라게 집: 소라 껍데기 집을 지고 다니는 소라게. 층이 늘면 소라가 한 바퀴씩 더 감깁니다
SEA.소라게=c=>{const p=c.rc,l=light(p,.62),o=0xf0693f,d=0xc94c2c,n=c.fl,R=i=>.6-.27*i/Math.max(3,n);
for(let i=0;i<n;i++){const h=FT[i+1]-FT[i],r=R(i),x=.1+Math.sin(i*1.1)*.03;egg(i%2?l:p,x,Y(i)+h*.5+.03,-.1,r,h*.66,r);if(!far()){const q=ring(r*.93,.03,i%2?p:l,x,Y(i)+h*.92,-.1);q.rotation.x=1.571-.1;q.scale.y=1}}
const t=Y(n),r=R(n);let y=t-.04,k=r;for(let i=0;i<4;i++){egg((i+n)%2?l:p,.1+i*.035,y+k*.45,-.1,k,k*.62,k);y+=k*.62;k*=.62}ball(.05,0xf0c23c,.24,y+.04,-.1);
at3(.3,0,0,()=>door1(.46,0,.05,c.dc,0xfdf3e6,.86));for(let i=1;i<n;i++){const a=i%2?.5:-.5,q=R(i),h=FT[i+1]-FT[i];rw(c,.1+Math.sin(a)*q*.99,Y(i)+h*.5,-.1+Math.cos(a)*q*.99,Math.min(.1,h*.24),0xfdf3e6,a)}
// 소라게: 몸, 눈자루, 다리, 집게
egg(o,-.36,.27,.42,.27,.22,.24);for(const s of[-1,1]){rod([-.36+s*.1,.4,.5],[-.36+s*.13,.66,.54],.028,.024,o);eye(-.36+s*.13,.71,.55,.085,0,[s*-.1,.05])}smile(-.36,.3,.655,.085);for(const s of[-1,1])ball(.035,0xf7a08a,-.36+s*.15,.29,.6);
for(const [a,b,z] of[[-.62,-.8,.32],[-.6,-.78,.12],[.02,.12,.68]]){rod([-.4+(a+.4)*.4,.22,.38],[a,.3,z],.05,.045,d);rod([a,.3,z],[b,.04,z+.05],.045,.015,d)}
const claw=(x,y,z,rz)=>turn(x,y,z,0,()=>{egg(o,0,.09,0,.13,.15,.09);const a=egg(o,-.065,.26,0,.055,.12,.06);a.rotation.z=.2;const b=egg(light(o,.12),.075,.25,0,.045,.1,.05);b.rotation.z=-.35},0,rz);
rod([-.55,.28,.5],[-.72,.46,.6],.05,.045,d);moving2('흔들',{p:[-.72,.46,.6],a:[0,0,1],m:.35,s:1.3,h:c.h%97/97},()=>claw(-.72,.46,.6,.15));rod([-.2,.22,.58],[-.06,.18,.72],.05,.045,d);claw(-.05,.16,.72,-.4);
weed(.72,.5,.42);bub(-.36,.8,.5,.7,.6,3)};
// 복어 집: 놀라서 부푼 복어. 층이 늘면 복어가 두 층에 한 마리씩 올라탑니다
SEA.복어=c=>{const T=Math.max(1.02,FT[c.fl]+.12),n=Math.ceil(c.fl/2),C=[c.rc,0xf5b53a,0x5ac0c8,0xf08aa8,0x9a8ae0];let y=.06;const w=Array.from({length:n},(_,i)=>1-i*.07),W=w.reduce((a,b)=>a+b,0);
for(let i=0;i<n;i++){const H=T*w[i]/W*(n>1?1.07:1),r=Math.min(.6,.62*w[i]),ry=H/2,p=C[i%5],cy=y+ry;y+=H*.93;
turn(i%2?.03:i?-.03:0,cy,-.04,i?(i%2?.22:-.2):0,()=>{egg(p,0,0,0,r,ry,r*.96);const b=egg(0xfff3dc,0,-ry*.12,r*.05,r*.985,ry*.89,r*.965);
for(let j=0;j<(LOWB?14:30);j++){const u=1-2*(j+.5)/(LOWB?14:30),a=j*2.4,s=Math.sqrt(1-u*u),x=Math.sin(a)*s,z=Math.cos(a)*s;if(z>.62&&Math.abs(x)<.68||u<-.8)continue;const q=cyl(0,.042,.15,dim(p,.12),0,0,0,5);q.position.set(x*r*1.06,u*ry*1.06,z*r*1.02);q.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(x,u*r/ry,z).normalize())}
const e=Math.min(.165,ry*.34);for(const s of[-1,1]){eye(s*r*.5,ry*.42,r*.72,e,s*.3,[i?s*.2:-s*.15,i%2?.15:-.1]);egg(0xf7a0a8,s*r*.72,-ry*.02,r*.62,.06,.045,.03);
moving2('흔들',{p:[s*r*.95,0,0],a:[0,0,1],m:.35,s:2.2,h:(i*.3+c.h%97/97)%1},()=>{for(let f=-1;f<2;f++){const q=egg(light(p,.3),s*(r+.09),f*.07,-.02,.13,.045,.02);q.rotation.z=s*f*.35}})}
if(i){const m=ring(Math.min(.08,ry*.2),.028,0xe8607a,0,-ry*.22,r*.95);m.scale.z=.8}else{}
const tl=[[.13,.5],[0,0],[-.13,-.5]];for(const [q,z] of tl){const f=egg(light(p,.25),0,q,-r-.1,.025,.06,.14);f.rotation.x=z}});
if(i&&c.fl<5)for(const s of[-1,1])rw(c,s*r*.62+(i%2?.03:-.03),cy-ry*.38,r*.7-.04,Math.min(.07,ry*.18),0xfdf3e6,s*.72)}
// 동그란 입이 문입니다
const z0=n>1?.52:.53;at3(0,0,z0,()=>{cz(.19,.1,0x7a3a52,0,.27,0);const m=ring(.2,.055,0xf0708a,0,.27,.06);cz(.15,.03,c.dc,0,.27,.05);if(!far()){for(const s of[-1,1])box(.012,.26,.012,dim(c.dc,.25),s*.05,.14,.068);ball(.022,0xf0c23c,.085,.26,.08)}for(let i=0;i<2;i++)box(.34+i*.08,.05-.02*i,.12,0xe8dcc0,0,.05-.01*i,.05+i*.1)});
for(const s of n>1?[-1,1]:[])rw(c,s*.42,.34,.4,.075,0xfdf3e6,s*.85);bub(.5,.5,.5,.8,.8,3);weed(-.74,.3,.36,0x7ab648)};

// 잠꾸러기 해파리 집: 해파리가 지붕이 되어 꾸벅꾸벅 좁니다
SEA.해파리=c=>{const p=c.rc,l=light(p,.45),n=c.fl,t=Y(n)+(n<2?.2:.02),w=c.wc,o={transparent:true,opacity:.86,roughness:.25,emissive:env.night?dim(p,.5):0};cyl(.5,.56,.1,0xf3e3c0,0,.03,0,24);cyl(.37,.41,t-.05+.1,w,0,.05,0,22);for(let i=1;i<=n;i++)cyl(.4,.4,.03,l,0,Y(i)-.03,0,22);door1(.39,0,.07,c.dc,l,.86);ports(c,.375,1,n,l);if(n===1)for(const s of[-1,1])rw(c,Math.sin(s*.95)*.39,.42,Math.cos(s*.95)*.39,.08,l,s*.95);
const y=t+.03;turn(0,y,0,0,()=>{const d=dome(.76,p,0,0,0,o);d.scale.y=.85;cyl(.76,.7,.05,l,0,-.04,0,28);for(let i=0;i<14;i++){const a=i*.4488;ball(.095,i%2?p:l,Math.sin(a)*.72,-.03,Math.cos(a)*.72)}for(const [a,e,k] of[[-.9,.75,.085],[1.1,.65,.1],[2.4,.6,.11],[3.7,.8,.09],[.35,1.05,.06],[4.9,.5,.08]])turn(Math.sin(a)*Math.cos(e)*.765,Math.sin(e)*.65,Math.cos(a)*Math.cos(e)*.765,a,()=>egg(light(p,.7),0,0,0,k,k,.015),-e);
// 감은 눈과 볼
for(const s of[-1,1]){smile(s*.2,.27,.71,.075,0x4a2a4a,s*.27,.016);egg(0xff8fa6,s*.34,.16,.665,.06,.04,.025)}const m=ring(.035,.014,0x4a2a4a,0,.15,.755);
// 잠옷 모자
const k=[0x5a7fd6,0xf5c542,0x3fb8a0][c.h%3];turn(-.06,.56,0,0,()=>{cyl(.29,.32,.09,0xffffff,0,0,0,18);cyl(.17,.28,.2,k,0,.07,0,16);pipe([[0,.24,0],[.08,.38,0],[.24,.4,0],[.38,.26,0]],.09,k);ball(.075,0xffffff,.4,.2,0)},0,.12)});
for(let i=0;i<9;i++){const a=i*.698+.35,x=Math.sin(a)*.62,z=Math.cos(a)*.62,L=Math.min(t-.12,.5+(i%3)*.16);if(z>.45&&Math.abs(x)<.3)continue;moving2('흔들',{p:[x,y,z],a:[Math.cos(a),0,-Math.sin(a)],m:.1,s:.8,h:i*.13},()=>pipe([[x,y,z],[x*1.08,y-L*.33,z*1.05],[x*.96,y-L*.66,z*.96],[x*1.06,y-L,z*1.05]],.026,i%2?l:p))}
bub(.3,y+.5,.45,.8,.7,3)};

// 잠수 헬멧 집: 오래된 구리 잠수 헬멧에 금붕어가 삽니다
SEA.잠수헬멧=c=>{const k=0xc9773f,g=0xe8b04a,d=0x8a4c28,n=c.fl-1,M={metalness:.25,roughness:.42},cu=q=>{Object.assign(q.material,M);return q};
cu(cyl(.7,.76,.07,d,0,.03,0,28));for(let i=0;i<n;i++){const y=Y(i)+.03,h=FT[i+1]-FT[i];cu(cyl(.5,.52,h,i%2?c.rc:k,0,y,0,24));cu(cyl(.56,.56,.045,g,0,y+h-.045,0,24));if(!far()&&c.fl<5)for(let j=0;j<12;j++)ball(.024,d,Math.sin(j*.5236)*.56,y+h-.02,Math.cos(j*.5236)*.56)}ports(c,.51,1,n,g);
const y=n?Y(n)+.02:.08;cu(cyl(.54,.68,.16,n?k:k,0,y,0,26));cu(cyl(.5,.5,.09,g,0,y+.15,0,26));for(let j=0;j<8;j++)ball(.036,g,Math.sin(j*.785+.39)*.6,y+.12,Math.cos(j*.785+.39)*.6);
const cy=y+.66;cu(ball(.56,k,0,cy,0));cu(ring(.565,.022,g,0,cy,0)).rotation.y=1.571;
// 앞 유리와 그 안의 금붕어
cz(.32,.12,g,0,cy+.04,.5);cz(.265,.03,env.night?0x2f6f8a:0x8fdcee,0,cy+.04,.565);const f=0xff8a2a;moving2('둥실',{p:[0,cy,.6],m:.03,s:1.1,h:c.h%97/97},()=>{egg(f,0,cy+.03,.59,.15,.13,.05);for(const s of[-1,1]){eye(s*.075,cy+.075,.625,.05,s*.1,[s*-.1,0]);const q=egg(light(f,.3),s*.175,cy+.02,.585,.055,.035,.012);q.rotation.z=s*.4}const m=ring(.03,.013,0xb84a1a,0,cy-.03,.64);const t=egg(light(f,.25),0,cy+.17,.585,.03,.06,.015)});
const G=mesh(new THREE.CircleGeometry(.27,24),0xd8f6ff,0,cy+.04,.665,null,{transparent:true,opacity:.2,depthWrite:false,roughness:.1});const e=egg(0xffffff,-.13,cy+.17,.668,.05,.018,.004);e.rotation.z=.7;cu(ring(.285,.035,g,0,cy+.04,.62));for(let i=0;i<4;i++){const a=i*1.571+.785;ball(.03,d,Math.sin(a)*.3,cy+.04+Math.cos(a)*.3,.645)}
for(const s of[-1,1]){turn(s*.5,cy+.04,.02,s*1.571,()=>{cz(.2,.12,g,0,0,.02);live(cz(.15,.03,c.gl,0,0,.085,c.lit),'창',{h:.4});box(.3,.02,.02,g,0,-.01,.1);box(.02,.3,.02,g,0,-.15,.1)})}
// 위 밸브와 공기 호스, 불가사리 모자
cyl(.09,.12,.12,g,.16,cy+.5,-.12,12);const v=ring(.1,.022,0xd6453a,.16,cy+.67,-.12);v.rotation.x=1.571;box(.18,.02,.02,0xd6453a,.16,cy+.66,-.12);bub(.16,cy+.72,-.12,1.1,.8,4);pipe([[-.2,cy+.3,-.44],[-.45,cy+.45,-.6],[-.72,cy-.05,-.55],[-.7,.1,-.3]],.05,0x4a5a66);star(-.22,cy+.53,.16,.2,0xf0607a,-.4,-1);
if(n)door1(.53,0,.07,c.dc,g,.86);else{for(const s of[-1,1])box(.05,.3,.05,g,s*.62,.05,.6);at3(.0,0,0,()=>{for(let i=0;i<2;i++)box(.42+i*.12,.07,.14,0xe8dcc0,0,.05-.02*i,.66+i*.08)});box(.3,.2,.05,g,0,.1,.63);box(.24,.17,.06,c.dc,0,.1,.635)}weed(.72,.42,.4);weed(-.7,.5,.3,0x7ab648)};

// 고래 집: 입을 벌린 아기 고래. 분홍 혀가 현관 깔개이고, 층이 늘면 등에 방을 얹습니다
SEA.고래=c=>{const b=[0x4f8fd0,0x5f7fd0,0x3fa0b8][c.h%3],l=light(b,.28),n=c.fl-1;egg(b,0,.52,-.1,.7,.5,.72);egg(0xf4f8fb,0,.36,-.1,.66,.33,.68);
for(let i=-3;i<4;i++)if(!far()&&i)box(.012,.012,.5,0xc9d8e4,i*.15,.06+Math.abs(i)*.03,.2);
// 입, 이빨, 혀 깔개, 문
egg(0x7a3048,0,.36,.46,.42,.27,.2);const m=ring(.41,.045,l,0,.36,.52);m.scale.y=.66;door1(.65,0,.12,c.dc,0xfff0f0,.62);const t=egg(0xf58aa0,0,.075,.7,.24,.035,.18);egg(0xe8708a,0,.095,.72,.018,.028,.14);
for(const s of[-1,1]){eye(s*.51,.63,.31,.095,s*.72,[-s*.12,.05]);egg(0xf7a0b0,s*.57,.44,.35,.05,.035,.05);moving2('흔들',{p:[s*.62,.38,0],a:[0,0,1],m:.22,s:1,h:.2},()=>{const f=egg(b,s*.74,.3,-.02,.2,.05,.14);f.rotation.z=-s*.55})}
// 꼬리
pipe([[0,.5,-.6],[0,.6,-.74],[0,.86,-.78],[0,1.04,-.72]],.11,b);for(const s of[-1,1]){const f=egg(l,s*.17,1.12,-.7,.2,.055,.1);f.rotation.z=s*.45}
if(n){const y0=.88,T=Math.max(Y(n+1),y0+.42);cyl(.45,.5,.1,0xf3e3c0,.0,y0,-.16,22);cyl(.35,.38,T-y0-.02,c.wc,0,y0+.05,-.16,22);for(let i=2;i<=n+1;i++)cyl(.39,.39,.035,c.rc,0,Y(i)-.02,-.16,22);ports(c,.36,2,n+1,0xfaf7ee,0,-.16);if(n===1)rw(c,0,1.13,.2,.08,0xfaf7ee);
cyl(0,.5,.42,c.rc,0,T,-.16,22);ball(.055,0xf0c23c,0,T+.44,-.16);flagOf(.0,T+.6,-.16,.2,.12,0xf5c542);cyl(.01,.01,.26,0xd5dbe4,0,T+.42,-.16,5)}

// 등에서 뿜는 물줄기
const x=n?.4:0,z=n?.1:-.16,y=n?.86:1;cyl(.05,.07,.06,dim(b),x,y-.02,z,10);for(let i=0;i<(far()?6:12);i++){const a=i*2.4;live(ball(.05,0xd8f4ff,x,y+.05,z),'물줄기',{p:[x,y+.05,z],a:[Math.sin(a),0,Math.cos(a)],m:.3,s:.85,h:(i*.37)%1})}bub(x,y,z,1.1,1,4)};

// 아귀 등불집: 이마의 등불로 밤길을 밝힙니다. 입이 문입니다
SEA.아귀=c=>{const p=[0x6a4fa8,0x3f6f9a,0x8a4a7a][c.h%3],l=light(p,.3),L={emissive:env.night?0xffb030:0x8a6a10};egg(p,0,.54,-.12,.64,.5,.62);egg(l,0,.34,-.02,.61,.3,.58);
egg(0x2a1a34,0,.34,.33,.46,.25,.24);const m=ring(.45,.05,l,0,.34,.42);m.scale.y=.62;for(let i=-3;i<4;i++){const x=i*.12,k=Math.sqrt(1-(x/.5)**2);const a=cyl(.045,0,.14,0xfffbe8,x,.33+k*.27-.13,.52,5);if(Math.abs(i)>1)cyl(0,.045,.12,0xfffbe8,x,.36-k*.27,.52,5)}door1(.55,0,.08,c.dc,0xf5c542,.66);
for(const s of[-1,1]){eye(s*.27,.92,.32,s>0?.17:.13,s*.2,[-s*.2,.1],dim(p,.1));moving2('흔들',{p:[s*.6,.5,-.1],a:[0,0,1],m:.3,s:1.5,h:.4},()=>{for(let f=-1;f<2;f++){const q=egg(l,s*.7,.48+f*.08,-.12,.16,.05,.025);q.rotation.z=s*f*.35}})}
for(let i=0;i<4;i++){const q=egg(0xf0708a,0,1.02-i*i*.035,-.18-i*.13,.022,.14,.08);q.rotation.x=-.5}for(const s of[-1,0,1]){const q=egg(l,0,.55+s*.15,-.76,.03,.07,.15);q.rotation.x=-s*.6}
for(const [x,y,z] of[[-.5,.75,.1],[.52,.7,.06],[-.56,.6,-.25],[.55,.5,-.3]])ball(.05,l,x,y,z).scale.z=.7;
pipe([[0,1,.05],[0,1.42,.05],[0,1.6,.35],[0,1.42,.58]],.03,p);moving2('흔들',{p:[0,1.42,.58],a:[0,0,1],m:.22,s:.9,h:.1},()=>{cyl(.07,.1,.04,0xf0c23c,0,1.36,.58,10);mesh(new THREE.SphereGeometry(.115,LOWB?8:14,LOWB?6:10),0xffe27a,0,1.27,.58,null,L);for(let i=0;i<4;i++)rod([Math.sin(i*1.571)*.1,1.37,.58+Math.cos(i*1.571)*.1],[Math.sin(i*1.571)*.1,1.17,.58+Math.cos(i*1.571)*.1],.01,.01,0xb8842a,5);cyl(.1,.07,.04,0xf0c23c,0,1.14,.58,10)});if(env.night)disc(.5,0,.06,.66,0xffc040,.16);bub(-.45,.7,.4,.7,.7,3)};
SEAFIT.아귀={n:2,b:[1.16,0,-.06],s:1,t:'stone'};

// 유리병 집: 편지 대신 집이 든 병. 층이 늘면 병이 길어집니다
SEA.유리병=c=>{const n=c.fl,T=Y(n)+.12,g=0xbfeee6,o={transparent:true,opacity:.24,depthWrite:false,roughness:.08},G=q=>{q.material.setValues(o);q.castShadow=false;return q},cs=[0xf0708a,0xf5b53a,0x5ac0c8,0x9a7ae0,0x7ac87a];
turn(0,0,0,0,()=>{cyl(.6,.62,.1,0xf0dcae,0,.05,0,26);cyl(.35,.35,T-.15,c.wc,0,.13,-.05,20);for(let i=1;i<=n;i++){const y=Y(i);cyl(.52,.52,.04,0xb9814c,0,y-.02,0,24);if(i<n){const h=FT[i+1]-FT[i];if(n<5&&!far())for(let j=-2;j<3;j++){const a=j*.36;cyl(.012,.012,.12,0xfaf7ee,Math.sin(a)*.49,y+.02,Math.cos(a)*.49,4)}
const s=i%2?1:-1;egg(cs[i%5],s*.36,y+.09,.27,.07,.08,.07);rw(c,-s*.12,y+h*.52,.285,Math.min(.1,h*.25),cs[(i+2)%5],0)}}
hip(.62,.3,.56,c.rc,0,T-.02,-.03);
G(cyl(.62,.62,T-.02,g,0,.07,0,28));const s=G(dome(.62,g,0,T+.05,0));s.scale.y=.62;G(cyl(.2,.24,.36,g,0,T+.36,0,20));for(const y of[.09,T+.05]){const q=ring(.62,.018,0xe8fffb,0,y,0);q.rotation.x=1.571}const r=ring(.215,.04,0xd8f6f0,0,T+.7,0);r.rotation.x=1.571;cyl(.2,.165,.26,0xc99a62,0,T+.66,0,16);
const h=box(.035,T*.6,.012,0xffffff,-.44,T*.25,.44,null,{transparent:true,opacity:.6});h.rotation.y=-.785;
// 병목에 묶은 편지와 리본
const u=ring(.235,.03,0xe8505a,0,T+.47,0);u.rotation.x=1.571;const e=box(.26,.18,.02,0xfff6dd,.12,T+.24,.3);e.rotation.z=-.15;ball(.035,0xe8505a,.12,T+.33,.315)});
door1(.6,0,.05,c.dc,0xfaf7ee,.92);for(const s of[-1,1]){const x=s*.34;pipe([[x,.1,.42],[x+s*.03,.25,.42],[x+s*.07,.36,.4]],.022,cs[s+1]);pipe([[x,.18,.42],[x-s*.05,.3,.43]],.018,cs[s+1])}star(.55,.1,.6,.11,0xf5a03a,.3,-1.1);weed(-.7,.42,.38);bub(.2,T+.95,0,.9,.7,3)};

// 바다거북 집: 집을 업고 산책하는 할아버지 거북. 층이 늘면 방을 삐뚤빼뚤 얹습니다
SEA.바다거북=c=>{const s0=[0x5a9a4a,0x8a7a3a,0x3f9a8a][c.h%3],k=0x8fc98a,n=c.fl,B=.46;egg(s0,0,.3,-.12,.7,.3,.62);const e=ring(.66,.06,light(s0,.3),0,.27,-.12);e.rotation.x=1.571;e.scale.y=.9;for(let i=0;i<7;i++){const a=i*.898+.45;turn(Math.sin(a)*.52,.43,Math.cos(a)*.46-.12,a,()=>egg(light(s0,.22),0,0,0,.13,.1,.03),-.75)}
// 머리와 안경, 지느러미
pipe([[-.3,.26,.36],[-.36,.34,.52],[-.37,.46,.6]],.1,k);egg(k,-.37,.56,.62,.17,.155,.17);for(const s of[-1,1]){eye(-.37+s*.075,.62,.74,.052,s*.1,[0,0],k);const q=ring(.075,.012,0xd6453a,-.37+s*.082,.615,.79)}box(.03,.012,.012,0xd6453a,-.37,.61,.79);smile(-.37,.54,.775,.06,0x3a5a3a,0,.012);
for(const [x,z,r] of[[-.66,.3,.5],[.66,.3,-.5],[-.55,-.6,-.4],[.55,-.6,.4]])moving2('흔들',{p:[x*.8,.2,z*.8],a:[0,0,1],m:.2,s:.9,h:(x+z+2)%1},()=>{const f=egg(k,x,.16,z,.2,.045,.12);f.rotation.set(0,r,x>0?-.3:.3)});egg(k,0,.2,-.76,.05,.04,.1);
// 등에 얹은 방
let y=B;const C=[c.wc,light(c.rc,.6),0xfdf3e6];for(let i=0;i<n;i++){const h=(FT[i+1]-FT[i])*(n>1?1-.12/n:1)-(i?0:.06),w=.74-(i%2)*.09,d=.62-(i%2)*.07,x=(i?(i%2?.055:-.04):0);turn(x+.04,y,-.14,i?(i%2?.09:-.07):0,()=>{box(w,h,d,C[i%3],0,0,0);box(w+.07,.04,d+.07,0x8a5a34,0,h-.03,0);if(!i){at3(.1,0,0,()=>door1(d/2,0,0,c.dc,0xfaf7ee,.72));rw(c,-.22,.24,d/2+.01,.07,0xfaf7ee)}else{const q=Math.min(.18,h*.42);for(const s of n>3?[i%2?1:-1]:[-1,1])aw(c,s*.17,h*.24,d/2+.01,.14,q,0xfaf7ee);if(i%2)rw(c,w/2+.01,h*.5,0,.07,0xfaf7ee,1.571)}});y+=h}
turn(.04,y,-.14,0,()=>{gable(.92,.42,.76,c.rc,0,0,0);rw(c,0,.15,.41,.07,0xfaf7ee);pipe([[.26,.1,-.12],[.26,.42,-.12],[.36,.52,-.12]],.06,0xf5b53a)},0,n>1?.03:0);bub(.42,y+.56,-.26,1,.8,4);
for(const s of[-.12,.12])rod([.14+s,.47,.22],[.14+s,.07,.66],.016,.016,0x8a5a34,5);for(let i=0;i<4;i++)box(.26,.025,.07,0xb98f5a,.14,.4-i*.095,.3+i*.105)};

// 산호 놀이탑: 산호 가지에 동그란 방이 한 층에 하나씩 달리고 미끄럼틀을 탑니다
SEA.산호탑=c=>{const p=c.rc,l=light(p,.3),n=c.fl,T=Math.max(1.15,Y(n)+.25),cs=[0xf5c542,0x5ac0c8,0xfdf3e6,0xf08aa8,0x9a8ae0].filter(x=>x!==p);cyl(.62,.72,.08,0xf0dcae,0,.03,0,24);
const X=y=>Math.sin(y*1.7)*.07;pipe([0,.25,.5,.75,1].map(t=>[X(t*T),.05+t*T*.96,-.12]),.15,p);cyl(.17,.3,.24,p,0,.05,-.12,14);
const tip=(a,b,d,r=.055)=>{pipe([a,b,d],r,p);ball(r*1.35,l,...d)};
for(const s of[-1,1]){const y=T*.93;tip([X(y),y,-.12],[s*.26,y+.1,-.12],[s*.36,y+.42,-.1],.07);tip([s*.24,y+.08,-.12],[s*.42,y+.12,-.05],[s*.54,y+.28,.0])}tip([X(T),T*.95,-.12],[.02,T+.22,-.14],[-.04,T+.5,-.12],.08);tip([X(T),T*.95,-.14],[.03,T+.1,-.36],[.06,T+.34,-.48]);
for(let i=2;i<n;i+=2){const y=Y(i)+.05,s=(i>>1)%2?1:-1;tip([X(y),y,-.18],[s*.2,y+.08,-.42],[s*.26,y+.32,-.55],.05)}
// 방: 아래는 문이 있는 큰 방, 위로 갈수록 가지마다 하나
egg(c.wc,0,.36,.1,.44,.36,.4);const b=dome(.45,p,0,.5,.1);b.scale.y=.62;door1(.46,0,.05,c.dc,0xfaf7ee,.82);for(const s of[-1,1])rw(c,s*.3,.4,.4,.07,l,s*.75);
for(let i=1;i<n;i++){const h=FT[i+1]-FT[i],y=(Y(i)+Y(i+1))/2+.06,s=i%2?1:-1,r=Math.min(.27,h*.56),x=s*(.3+(i%3)*.03),z=.1,k=cs[i%cs.length];rod([X(y),y-.06,-.12],[x,y-.1,z],.07,.06,p);egg(k,x,y,z,r,r*.92,r);const q=dome(r*1.05,i%2?dim(k,.14):p,x,y+r*.25,z);q.scale.y=.8;rw(c,x+s*.03,y-.01,z+r*.94,r*.42,0xfaf7ee,s*.1);if(!far())ball(.03,0xf0c23c,x,y+r*1.12,z)}
// 미끄럼틀
const y=n>1?Y(1)+.2:.72,sx=n>1?.5:.36;pipe([[sx,y,.12],[.7,y*.72,.2],[.74,y*.36,.42],[.6,.13,.7]],.075,0xf5c542);if(!LOWB)pipe([[sx,y+.07,.12],[.7,y*.72+.07,.2],[.74,y*.36+.07,.42],[.6,.2,.7]],.03,0xfff0b0);
star(-.55,.12,.58,.13,0xf0804a,.3,-1.1);at3(-.62,.05,.28,()=>{for(let i=0;i<5;i++){const a=(i-2)*.35,q=rod([0,0,0],[Math.sin(a)*.2,.34*Math.cos(a),0],.03,.022,0x9a7ae0,6);ball(.032,0xc9b0f5,Math.sin(a)*.2,.34*Math.cos(a),0)}});bub(-.3,.8,.35,.8,.8,3)};
for(const k in SEA)SEAFIT[k]=SEAFIT[k]||{n:10};
}
