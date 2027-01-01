// 책마을 사람들의 얼굴, 머리, 몸 비율, 책 소품과 책방 옷. comics.js 다음, index.html보다 먼저 불러오고 그림 도구(box, ball 등)는 index.html의 것을 씁니다.
// 지키는 것: 마을 건물처럼 각진 면으로 빚고 광택을 내지 않습니다. 머리카락은 한 덩어리로 씌우지 않고 이마와 귀, 목덜미가 보이게 갈래로 나눕니다.
// 눈은 반짝임 없는 점, 볼터치는 '부끄' 같은 표정에만. 좌표는 머리 원점 기준: 턱 y 0, 눈 y .158, 정수리 y .39, 얼굴 앞 z .18

// [머리 크기, 몸 너비, 몸 높이]와 키. 모습마다 비율을 다르게 해서 멀리서도 구별됩니다
const FOLK={b:{fit:[.86,1,1.06],s:.88},g:{fit:[.86,.86,1.12],s:.86},m:{fit:[.76,1.02,1.16]},w:{fit:[.77,.84,1.2]},o:{fit:[.8,1.02,1.02],s:.95},h:{fit:[.81,.94,1],s:.9}},FOLK0={fit:[.79,.94,1.12]};

// ---------- 머리 ----------
// 턱으로 갈수록 좁아지는 얼굴. 앞면은 눈과 입이 놓이게 평평합니다
const fSkull=s=>{const g=new THREE.SphereGeometry(1,10,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=Math.max(0,-y),k=1-t*t*.3;p.setXYZ(i,x*k,y,(z>0?Math.min(z*(1.12+t*.45),.93):z)*(1-t*t*.12))}
const m=mesh(g,s,0,.17,-.014);m.scale.set(.215,.212,.198);const n=mesh(new THREE.ConeGeometry(.019,.034,4),blend(s,0xb8603a,.22),0,.117,.177);n.rotation.set(.25,.785,0);for(const q of[-1,1]){cBall(.03,.044,.024,s,q*.212,.145,-.01)}cyl(.07,.085,.09,blend(s,0x9a5a3a,.12),0,-.055,-.015,7)};
// 각진 머리 갈래. 뿌리는 넓고 끝은 뾰족합니다
const fLock=(c,a,b,w,t=.03)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),y=B.clone().sub(A),l=y.length();y.normalize();const o=A.clone().add(B).multiplyScalar(.5).sub(new THREE.Vector3(0,.16,-.02)),x=y.clone().cross(o).normalize();if(x.lengthSq()<.1)x.set(1,0,0);const z=x.clone().cross(y),m=mesh(new THREE.CylinderGeometry(.42,1,1,5),c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x.negate(),y.negate(),z));m.scale.set(w,l,t);return m},
// 두피. f가 클수록 이마가 넓고, d가 클수록 뒤로 깊이 내려옵니다
fCap=(c,f=.62,d=1.45,k=1)=>{const m=mesh(new THREE.SphereGeometry(1,10,6,0,6.283,0,d),c,0,.18,-.028);m.scale.set(.236*k,.236*k,.214*k);m.rotation.x=-f;return m},
// 옆 가르마 앞머리. s는 가르마 쪽, n갈래가 반대쪽으로 넘어갑니다
fSwoop=(c,s,n=4,drop=.05,w=.05)=>{for(let i=0;i<n;i++){const t=i/(n-1),x0=s*(.1-t*.12),x1=s*(.06-t*.25);fLock(i%2?blend(c,0,.09):blend(c,0xffffff,.04),[x0,.385-t*.012,.06],[x1,.285-t*drop,.175-Math.max(0,t-.5)*.13],w,.026)}fLock(c,[s*.12,.37,.05],[s*.198,.25,.1],w*.9,.026)},
// 뒷머리: n갈래를 뒤로 둘러 y까지
fBack=(c,n,y,w=.07,sp=2.5)=>{for(let i=0;i<4;i++){const a=3.1416+(i/3-.5)*sp*.8;fLock(blend(c,0xffffff,i%2?.07:.02),[Math.sin(a)*.06,.415,Math.cos(a)*.05-.03],[Math.sin(a)*.222,.24+(i%2)*.02,Math.cos(a)*.2-.03],.075,.03)}for(let i=0;i<n;i++){const a=3.1416+(i/(n-1)-.5)*sp,x=Math.sin(a),z=Math.cos(a);fLock(i%2?blend(c,0,.1):c,[x*.195,.27,z*.17-.03],[x*.222,y+(i%2)*.022,z*.2-.03],w,.036)}},
// 귀 앞으로 내려오는 옆머리
fSide=(c,y,w=.034)=>{for(const s of[-1,1])fLock(s>0?c:blend(c,0,.07),[s*.17,.31,.075],[s*.213,y,.07],w,.024)};
// 종이 책갈피 모양 끈
const fTag=(c,x,y,z,h=.12,r=0,t=0)=>at3(x,y,z,()=>{box(.044,h,.009,c,0,-h/2,0);const k=mesh(new THREE.ConeGeometry(.031,.026,4),c,0,-h/2-.01,0);k.rotation.y=.785;k.scale.z=.2;box(.028,.007,.011,0xfaf3df,0,h/2-.028,.001);world.rotation.set(0,t,r)});
const FHAIR={
'짧은 머리'(c){fCap(c,.72,1.32);fSwoop(c,1,4,.02,.052);for(const [x,z] of[[.04,-.06],[-.03,-.02]]){const k=mesh(new THREE.ConeGeometry(.05,.13,4),blend(c,0xffffff,.05),x-.03,.385,z+.03);k.rotation.set(.35,.4,1.05);k.scale.z=.7};fBack(c,5,.1,.066,2.3)},
'단정한 머리'(c){fCap(c,.66,1.42,1.01);fSwoop(c,-1,5,.045,.05);fBack(c,5,.07,.068,2.4);for(const s of[-1,1])fLock(blend(c,0,.08),[s*.195,.3,.03],[s*.218,.17,.03],.032,.024)},
'긴 머리'(c){fCap(c,.45,1.5,1.02);fSwoop(c,1,6,.07,.066);fLock(c,[-.02,.395,.03],[-.09,.315,.15],.075,.03);fBack(c,8,-.13,.072,3.1);fSide(c,-.02,.04)},
'양갈래'(c){fCap(c,.62,1.45);for(const s of[-1,1]){for(let i=0;i<3;i++)fLock(i%2?blend(c,0,.08):c,[s*(.012+i*.045),.385-i*.012,.055],[s*(.07+i*.055),.275-i*.028,.172-i*.032],.046,.026);
let y=.12,x=.222;ball(.024,0xb8432f,s*x,y,-.03);for(let i=0;i<4;i++){const k=mesh(new THREE.OctahedronGeometry(.046-i*.006),i%2?blend(c,0,.1):c,s*(x+.012-i*.004),y-.045-i*.052,-.022+i*.006);k.scale.y=.95}ball(.017,0xb8432f,s*.222,-.112,0);fLock(c,[s*.222,-.115,0],[s*.225,-.175,.008],.02,.018)}fBack(c,4,.1,.07,1.7)},
'포니테일'(c){fCap(c,.62,1.5);fSwoop(c,-1,4,.03,.046);fSide(c,.1,.024);ball(.034,0xb8432f,0,.315,-.215);[[.29,-.27,.02,-.36,.062],[.29,-.25,.05,-.31,.05],[.28,-.25,.0,-.32,.05]].forEach(([y,z,y1,z1,w],i)=>fLock(i?blend(c,0,.08):c,[(i-1)*.02*(i?1:0),y,z],[i?(i*2-3)*.05:0,y1-.05,z1],w,.045))},
'곱슬머리'(c){fCap(c,.68,1.4);for(let i=0;i<19;i++){const a=i*2.4,t=.2+i/19*1.28,q=Math.sin(t)*.2,z=Math.cos(a)*q-.03,x=Math.sin(a)*q,y=.185+Math.cos(t)*.205;if(z>.1&&y<.285)continue;const m=mesh(new THREE.IcosahedronGeometry(.06+(i*7%5)*.004,0),[c,blend(c,0,.1),blend(c,0xffffff,.05)][i%3],x,y,z);m.rotation.set(i,i*2,0)}},
'댕기머리'(c){fCap(c,.6,1.5);for(const s of[-1,1])for(let i=0;i<3;i++)fLock(i%2?blend(c,0xffffff,.05):c,[s*.004,.405-i*.03,.06-i*.03],[s*(.135+i*.045),.3-i*.05,.15-i*.075],.056,.026);fBack(c,4,.1,.07,1.6);for(let i=0;i<5;i++){const k=mesh(new THREE.OctahedronGeometry(.046-i*.004),i%2?blend(c,0xffffff,.06):c,0,.07-i*.062,-.215);k.scale.y=.95}fTag(0xb8432f,0,-.3,-.215,.13);for(const s of[-1,1])fLock(0xb8432f,[0,-.235,-.225],[s*.07,-.215,-.225],.024,.014)},
'상투'(c){fCap(c,.62,1.45);fBack(c,5,.1,.07,2.2);for(let i=-2;i<=2;i++)fLock(i%2?blend(c,0xffffff,.05):c,[i*.02,.4,.0],[i*.075,.315-Math.abs(i)*.018,.14-Math.abs(i)*.02],.045,.02);cyl(.03,.042,.045,c,0,.375,-.01,6);const k=mesh(new THREE.OctahedronGeometry(.044),c,0,.45,-.01);k.scale.y=1.2;cyl(.036,.036,.014,0x3b6fa0,0,.4,-.01,8)},
'쪽진 머리'(c){fCap(c,.6,1.5);for(const s of[-1,1])for(let i=0;i<3;i++)fLock(i%2?blend(c,0,.07):c,[s*.004,.405-i*.03,.06-i*.03],[s*(.135+i*.045),.295-i*.055,.15-i*.075],.056,.026);const k=mesh(new THREE.IcosahedronGeometry(.068,0),c,0,.09,-.235);k.scale.x=1.2;const p=cyl(.008,.008,.26,0xd9a93a,0,0,0,5);p.position.set(0,.095,-.25);p.rotation.z=1.571;ball(.018,0x4fa58a,.13,.095,-.25)},
'대머리와 수염'(c,s){for(const q of[-1,1])for(let i=0;i<3;i++)fLock(i%2?blend(c,0,.08):c,[q*(.2-i*.03),.24,-.05-i*.055],[q*(.222-i*.045),.1,-.06-i*.06],.05,.03);fBeard(c)},
'민머리'(){}};
const fBeard=c=>{for(let i=-2;i<=2;i++)fLock(i%2?blend(c,0,.08):c,[i*.062,.075+Math.abs(i)*.035,.155-Math.abs(i)*.03],[i*.042,-.06+Math.abs(i)*.03,.15-Math.abs(i)*.012],.045,.03);for(const s of[-1,1])fLock(blend(c,0xffffff,.05),[s*.006,.1,.186],[s*.075,.078,.165],.02,.014)};
const folkHead=(y,s,c)=>{fSkull(s);FHAIR[y](c,s)};

// ---------- 책마을 소품 ----------
const FHAT={'베레모'(pc,T){const d=mesh(new THREE.SphereGeometry(1,9,6),pc,.035,T+.075,-.02);d.scale.set(.245,.085,.235);d.rotation.z=-.16;cyl(.2,.215,.04,blend(pc,0,.14),0,T+.02,-.02,10);cyl(.01,.012,.05,pc,.05,T+.155,-.02,5)},
'책갈피 머리핀'(){at3(-.165,.3,.115,()=>{fTag(0xb8432f,0,-.035,0,.13);box(.075,.022,.016,0xd9a93a,0,.028,.004);world.rotation.set(-.25,-.75,.2)},1.15)},
'둥근 안경'(){for(const s of[-1,1])ring(.052,.0085,0x4a3428,s*.08,.158,.186);box(.05,.01,.01,0x4a3428,0,.158,.19);for(const s of[-1,1])box(.009,.009,.18,0x4a3428,s*.212,.16,.09)},
'신문지 모자'(pc,T){const w=0xf4efe0,k=0xb9b3a2,y=T-.085;for(const s of[-1,1]){const S=new THREE.Shape();S.moveTo(-.33,0);S.lineTo(.33,0);S.lineTo(0,.33);S.lineTo(-.33,0);const m=mesh(new THREE.ExtrudeGeometry(S,{depth:.012,bevelEnabled:false}),w,0,y,s*.235-.006);m.rotation.x=-s*.6;for(let i=0;i<3;i++){const l=box(.3-i*.075,.012,.006,k,0,0,0);l.position.set(0,y+.1+i*.045,s*(.182-i*.03));l.rotation.x=-s*.6}}for(const s of[-1,1]){const b=box(.68,.07,.012,blend(w,0,.06),0,y-.015,s*.24);b.rotation.x=-s*.1}for(const s of[-1,1]){const b=box(.012,.07,.48,blend(w,0,.06),s*.335,y-.015,0)}}},
FBACK={'종이 가방'(){const p=0xc99b66;box(.25,.26,.13,p,.0,-.4,-.235);box(.252,.03,.132,blend(p,0,.14),0,-.17,-.235);for(const [x,c,h] of[[-.07,0xb8432f,.09],[0,0x2f5d50,.13],[.07,0xe0b04a,.07]]){box(.052,h+.05,.085,c,x,-.16,-.235);box(.04,h+.045,.088,0xfaf3df,x+.004,-.158,-.232)}box(.09,.075,.006,0xfaf3df,0,-.33,-.303);box(.05,.008,.008,0x2f5d50,0,-.285,-.304);cStrap(blend(p,0,.25),.1,.028,-.36)}},
FITEM={'연필 지팡이':()=>{const y=0xe9b53a;cyl(.026,.026,.5,y,0,-.2,.02,6);for(const a of[0,2.09,4.19])box(.006,.48,.006,blend(y,0,.14),Math.sin(a)*.0245,-.19,.02+Math.cos(a)*.0245);cyl(.029,.029,.05,0xb9c0c4,0,-.25,.02,6);cyl(.027,.024,.045,0xd98078,0,-.29,.02,6);cyl(.011,.026,.075,0xf0d3a6,0,.3,.02,6);cyl(0,.011,.032,0x33404d,0,.373,.02,6)},
'책 꾸러미':()=>{[[0xb8432f,0],[0x2f5d50,.12],[0xe0b04a,-.1]].forEach(([c,a],i)=>at3(0,-.1+i*.05,.1,()=>{box(.2,.046,.15,c,0,0,0);box(.185,.032,.152,0xfaf3df,.01,.007,0);world.rotation.y=a}));for(const [w,d] of[[.012,.158],[.206,.012]])box(w,.154,d,0xfaf3df,0,-.102,.1)},
'문장 채집통':()=>{cyl(.055,.06,.13,0xdcebe6,0,-.1,.08,8);cyl(.06,.06,.022,0x8a5a34,0,.03,.08,8);for(const [x,y,r] of[[-.02,-.06,.3],[.018,-.02,-.4],[0,-.085,.1]]){const q=box(.055,.02,.004,0xfaf3df,x,y,.14);q.rotation.z=r;box(.035,.004,.005,0x33404d,x,y+.008,.1425).rotation.z=r}}};

// 처음 고르는 두 주인공: 여자는 책갈피 머리핀과 종이 가방, 남자는 안경과 연필 지팡이
const FOLKME={g:{h:'#6b4228',p:'책갈피 머리핀',b:'종이 가방'},b:{h:'#33261f',p:'안경',t:'연필 지팡이'}};

// ---------- 책방 옷 ----------
const FWEAR=[['bookkeep','xo','책방 주인 옷',300],['librarian','xo','사서 옷',300],['collector','xo','문장 수집가 옷',400],['storyscout','xo','이야기 탐험가 옷',400],['inkmage','xo','잉크 마법사 옷',500],['tagknight','xo','책갈피 기사 옷',500],['paperhat','xp','신문지 모자',150],['roundglass','xp','둥근 안경',150],['bookpile','xt','책 꾸러미',150],['jar','xt','문장 채집통',250]];
const FCLOTH=()=>({'책방 주인 옷':W1('Hand',['Long',0xf3ecdc],['Cuff',0xf3ecdc],['Tee',0xf3ecdc],['Bib',0x2f5d50],['Peter',0xfaf6ec],['Pants',0x7a5b43],'Dark'),
'사서 옷':W1('Hand',['Long',0xb8432f],['Cuff',0x8f3323],['Jacket',0xb8432f],['Shirt',0xfaf6ec],['Ribbon',0x2f5d50],'Button',['Pleat',0x5b4a3f],'Leg',['Sock',0xfaf6ec],'Dark'),
'문장 수집가 옷':W1('Hand',['Long',0x46637a],['Cuff',0xe9dcc0],['Coat',0x46637a],['CoatLine',0xe9dcc0],['Lapel',0xe9dcc0],['Tie',0xe0a83a],['Pants',0x3a4048],'Dark'),
'이야기 탐험가 옷':W1('Hand',['Long',0xe9dcc0],['Cuff',0xc9ab78],['Tee',0xe9dcc0],['Vest',0x8a7a45],['Belt',0x6b4228],['Pants',0x6f5b3e],['Hem',0x55452f],['Rubber',0x5a3a26]),
'잉크 마법사 옷':W1('Hand',['Wide',0x2c3558],['Coat',0x2c3558],['CoatLine',0xe9dcc0],['Belt',0xb8432f],['Hood',0x222943],['Pants',0x222943],'Dark'),
'책갈피 기사 옷':W1('Hand',['Long',0x9aa5ab],['Cuff',0x6f7b82],['Tee',0xf3ecdc],['Obi',0x2f5d50],['Pants',0x6f7b82],['Rubber',0x59646b])}),
FTOP={'책방 주인 옷'(){const g=mesh(new THREE.CylinderGeometry(.19,.25,.2,7,1,true,-1.05,2.1),0x2f5d50,0,-.335,-.01,null,{side:2});for(const s of[-1,1]){const q=box(.09,.02,.012,0x2f5d50,s*.05,-.285,-.2);q.rotation.z=s*.5}box(.12,.07,.012,0xe9dcc0,0,-.355,.232).rotation.x=-.3;for(const [x,c] of[[-.03,0xe9b53a],[.01,0xb8432f]])cyl(.008,.008,.08,c,x,-.325,.224,6)},
'사서 옷'(){box(.07,.05,.01,0xfaf3df,.085,-.135,.178);box(.045,.007,.012,0x33404d,.085,-.11,.179)},
'문장 수집가 옷'(){for(const [x,y,r,c] of[[-.1,-.13,.2,0xfaf3df],[-.075,-.15,-.12,0xe9b53a],[.105,-.27,.1,0xfaf3df]]){const q=box(.055,.036,.008,c,x,y,.182);q.rotation.z=r}},
'이야기 탐험가 옷'(){const q=ring(.12,.036,0xb8432f,0,-.035,.005);q.rotation.x=1.571;fTag(0xb8432f,.06,-.13,.17,.14,.12);box(.07,.055,.02,0x6b5c33,-.09,-.2,.172)},
'잉크 마법사 옷'(){for(const [x,y,r] of[[-.09,-.22,.03],[.1,-.25,.022]]){const q=ball(r,0x6f8fd0,x,y,.188);q.scale.set(1,1.15,.25)}fTag(0xe9b53a,0,-.17,.185,.1)},
'책갈피 기사 옷'(){fTag(0xb8432f,0,-.2,.185,.22);box(.13,.09,.012,0xfaf3df,0,-.17,.19);box(.008,.09,.014,0x9aa5ab,0,-.17,.192);for(const s of[-1,1]){const p=mesh(new THREE.IcosahedronGeometry(.07,0),0x9aa5ab,s*.165,-.05,0);p.scale.y=.7}}};

// ---------- 마을에서 '나'를 알아보게 하는 이름표와 말풍선 ----------
// 이름을 지었으면 이름을, 읽는 책이 있으면 책 제목을 보여 줍니다. 둘 다 없으면 화살표만 남습니다
const TAGT={};
function folkTag(name,book,k=1){if(!name&&!book)return null;const id=name+'|'+book;if(!TAGT[id]){const c=document.createElement('canvas'),t=c.getContext('2d'),F=n=>`700 ${n}px 'Apple SD Gothic Neo','Noto Sans KR',sans-serif`,cut=(s,n)=>[...s].length>n?[...s].slice(0,n-1).join('')+'…':s,L=[name&&[cut(name,10),46,'#1d3b30'],book&&['『'+cut(book,11)+'』',36,'#b4472e']].filter(Boolean);
let w=0;for(const [s,n] of L){t.font=F(n);w=Math.max(w,t.measureText(s).width)}const W=c.width=Math.ceil(w)+64,h=L.reduce((a,l)=>a+l[1]*1.25,0)+26,H=c.height=Math.ceil(h)+26,r=Math.min(34,h/2);
t.shadowColor='rgba(29,59,48,.35)';t.shadowBlur=8;t.shadowOffsetY=3;t.fillStyle='#fffdf7';t.beginPath();t.moveTo(8+r,8);t.arcTo(W-8,8,W-8,h,r);t.arcTo(W-8,h,8,h,r);t.lineTo(W/2+15,h);t.lineTo(W/2,H-8);t.lineTo(W/2-15,h);t.arcTo(8,h,8,8,r);t.arcTo(8,8,W-8,8,r);t.fill();t.shadowColor='transparent';t.textAlign='center';t.textBaseline='middle';let y=12;for(const [s,n,k] of L){t.font=F(n);t.fillStyle=k;t.fillText(s,W/2,y+n*.66);y+=n*1.25}
const x=new THREE.CanvasTexture(c);x.minFilter=THREE.LinearFilter;x.generateMipmaps=false;TAGT[id]={m:new THREE.SpriteMaterial({map:x,transparent:true,depthWrite:false,fog:false}),w:W,h:H}}
const o=TAGT[id],s=new THREE.Sprite(o.m);s.center.set(.5,0);s.scale.set(o.w*.0026*k,o.h*.0026*k,1);s.renderOrder=5;s.userData.keep=true;return s}
