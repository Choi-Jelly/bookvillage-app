// 책마을 사람들의 얼굴, 머리, 몸 비율, 책 소품과 책방 옷. comics.js 다음, index.html보다 먼저 불러오고 그림 도구(box, ball 등)는 index.html의 것을 씁니다.
// 지키는 것: 머리는 작고 몸과 다리는 길게, 눈은 잉크 점처럼, 모서리 없이 둥글고 광택 없이 빚습니다. 머리카락은 한 덩이 표면을 물결로 갈라 만들어 이마와 귀가 보입니다.
// 포근한 분위기만 참고합니다. 다른 게임 인물의 얼굴(세모 코, 눈 모양), 머리, 옷 무늬는 따라 그리지 않습니다.
// 좌표는 머리 원점 기준: 턱 y 0, 눈 y .158, 정수리 y .39, 얼굴 앞 z .18

// [머리 크기, 몸 너비, 몸 높이]와 키. 모습마다 비율을 조금씩 다르게 해서 멀리서도 구별됩니다
const FOLK={b:{fit:[.79,.8,1.34],s:.93},g:{fit:[.79,.72,1.36],s:.91},m:{fit:[.72,.82,1.5],s:1.02},w:{fit:[.72,.72,1.52],s:1.01},o:{fit:[.76,.86,1.32],s:.97},h:{fit:[.76,.8,1.28],s:.95}},FOLK0={fit:[.74,.78,1.42],s:.99};

// ---------- 머리 ----------
// 볼이 통통하고 앞이 살짝 평평한 둥근 얼굴
const fSkull=s=>{const far=LOWF===2,g=new THREE.SphereGeometry(1,far?10:22,far?8:15),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),b=1+.07*Math.exp(-Math.pow((y+.34)/.34,2));p.setXYZ(i,x*b,y<0?y*(1-.05*(1-Math.abs(x))):y,z>0?z*b*(1-.07*z*z):z)}
g.computeVertexNormals();const m=mesh(g,s,0,.168,-.014);m.scale.set(.232,.212,.205);cBall(.019,.0155,.014,blend(s,0xd0603a,.3),0,.117,.182);for(const q of[-1,1]){cBall(.03,.046,.024,s,q*.24,.14,-.012);if(!far)cBall(.016,.027,.01,blend(s,0xc05a3a,.24),q*.25,.14,.006)}cyl(.07,.09,.09,blend(s,0x9a5a3a,.1),0,-.06,-.015,10)};
let LOWF=false,HATTED=false;const HATCAP=/모자|모$|갓|관$|전립|고깔|헬멧/;
// 머리 갈래: 둥글고 도톰합니다
const fLock=(c,a,b,w,t=.03)=>cLock(c,a,b,w*.92,t*1.05);
// 머리카락 표면. line(a)은 방향 a(앞 0, 옆 1.57, 뒤 3.14)에서 머리끝의 높이, n은 물결 수, d는 물결 깊이, tw는 앞머리가 쏠리는 정도
const fShell=(c,line,{n=10,d=.03,g=.055,tw=0,k=1,fl=0}={})=>{const far=LOWF===2,N=far?20:44,M=far?6:10,P=[],I=[],cy=.178,rx=.25*k,ry=(HATTED?.205:.232)*k,rz=.222*k,pin=HATTED?.96:1;
for(let j=0;j<=M+1;j++){const t=Math.min(1,j/M),tuck=j>M;for(let i=0;i<N;i++){const a0=i/N*6.2832,a=a0>3.1416?a0-6.2832:a0,w=Math.pow(Math.abs(Math.sin(a*n/2+.0001)),.6),bk=fSt(1.5,2.2,Math.abs(a)),e=line(a)-d*w*(1-.5*bk),hi=e>=cy,A=hi?Math.acos(Math.min(1,(e-cy)/ry)):1.5708,D=hi?0:(cy-e)/.235,S=t*(A+D),f=Math.min(S,A);let r,y;
r=Math.sin(f);y=cy+Math.cos(f)*ry;if(S>A){const u=(S-A)/D;r=1+u*u*(fl-.05);y=cy+(e-cy)*u}
{const v=g*1.5*w*Math.min(1,t*2.6)*(1-.3*t);r*=pin*(1+v-g*.4);y+=(hi||S<A?1:0)*v*.1*(1-t)};if(tuck){r*=.86;y+=.012}const b=a+tw*t*Math.max(0,Math.cos(a));P.push(Math.sin(b)*r*rx,y,Math.cos(b)*r*rz-.022)}}
for(let j=0;j<=M;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N;I.push(a,a+N,b,b,a+N,b+N)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));G.setIndex(I);G.computeVertexNormals();
// 정수리 한 점에 모인 꼭짓점들은 위를 봅니다
for(let i=0;i<N;i++)G.attributes.normal.setXYZ(i,0,1,0);return mesh(G,c,0,0,0)},
fSt=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},
// 이마 f, 옆 s(귀 앞), 뒤 b의 높이를 부드럽게 이은 머리끝. sw는 가르마 쪽으로 기우는 정도
fLine=(f,s,b,sw=0,mid=0)=>a=>{const q=Math.abs(a);return f+sw*a+mid*Math.exp(-a*a*14)+(s-f-sw*a)*fSt(.72,1.12,q)+(b-s)*fSt(1.7,2.2,q)};
// 종이 책갈피 모양 끈
const fTag=(c,x,y,z,h=.12,r=0,t=0)=>at3(x,y,z,()=>{box(.044,h,.009,c,0,-h/2,0);const k=mesh(new THREE.ConeGeometry(.031,.026,4),c,0,-h/2-.01,0);k.rotation.y=.785;k.scale.z=.2;box(.028,.007,.011,0xfaf3df,0,h/2-.028,.001);world.rotation.set(0,t,r)});
const FHAIR={
'짧은 머리'(c){fShell(c,fLine(.275,.17,.05,.022),{n:11,d:.035,tw:.22});if(!HATTED)for(const [x,z,r] of[[.05,.02,.9],[-.01,-.03,.5]])fLock(c,[x-.03,.395,z],[x+.05*r,.455,z-.03],.03,.022)},
'단정한 머리'(c){fShell(c,fLine(.285,.16,.05,-.045),{n:6,d:.02,g:.035,tw:-.3})},
'긴 머리'(c){fShell(c,fLine(.27,-.06,-.14,.03),{n:9,d:.026,g:.05,tw:.2,fl:.03})},
'양갈래'(c){fShell(c,fLine(.262,.15,.06,0,.06),{n:10,d:.022,g:.05});for(const s of[-1,1]){cBall(.026,.026,.026,0xb8432f,s*.232,.1,-.035);[[.062,.05],[.056,-.02],[.046,-.082]].forEach(([r,y],i)=>fkBall(r,r*.84,r*.92,i%2?blend(c,0,.06):c,s*(.256-i*.006),y,-.03+i*.006));cBall(.02,.014,.02,0xb8432f,s*.244,-.125,-.018);cBall(.024,.03,.022,c,s*.243,-.152,-.016)}},
'포니테일'(c){fShell(c,fLine(.27,.14,.08,-.03),{n:10,d:.028,g:.045,tw:-.22});cBall(.04,.04,.03,0xb8432f,0,.3,-.235);fkBall(.07,.085,.065,c,0,.235,-.3);fkBall(.062,.09,.055,c,0,.13,-.318);cBall(.036,.06,.034,c,0,.045,-.305)},
'곱슬머리'(c){fShell(c,fLine(.3,.17,.06),{n:0,d:0,g:0,k:.95});for(let i=0;i<(LOWF===2?14:22);i++){const a=i*2.4,t=(HATTED?.75:.12)+i/22*(HATTED?.85:1.45),q=Math.sin(t)*.215,z=Math.cos(a)*q-.03,x=Math.sin(a)*q,y=.185+Math.cos(t)*.205;if(z>.1&&y<.27)continue;const r=.064+(i*7%5)*.004;fkBall(r,r,r,i%3?c:blend(c,0xffffff,.05),x,y,z)}},
'댕기머리'(c){fShell(c,fLine(.255,.14,.07,0,.085),{n:0,d:0,g:0});for(let i=0;i<5;i++)fkBall(.05-i*.005,.042-i*.003,.044-i*.004,i%2?blend(c,0xffffff,.06):c,0,.075-i*.062,-.235);fTag(0xb8432f,0,-.27,-.235,.12);for(const s of[-1,1])cBall(.036,.02,.012,0xb8432f,s*.034,-.222,-.245)},
'상투'(c){fShell(c,fLine(.285,.17,.07),{n:0,d:0,g:0});if(HATTED)return;cBall(.045,.035,.045,c,0,.415,-.02);cBall(.042,.055,.042,c,0,.465,-.02);cyl(.042,.042,.014,0x3b6fa0,0,.42,-.02,10)},
'쪽진 머리'(c){fShell(c,fLine(.255,.14,.06,0,.085),{n:0,d:0,g:0});fkBall(.088,.066,.062,c,0,.085,-.25);const p=cyl(.009,.009,.27,0xd9a93a,0,0,0,6);p.position.set(0,.09,-.26);p.rotation.z=1.571;cBall(.02,.02,.02,0x4fa58a,.14,.09,-.26)},
'대머리와 수염'(c){for(const q of[-1,1])for(let i=0;i<3;i++)fkBall(.045,.06,.05,i%2?blend(c,0,.06):c,q*(.222-i*.035),.17-i*.012,-.06-i*.06);fBeard(c)},
'민머리'(){}};
const fkBall=(...a)=>{const lw=LOWB;if(LOWF!==2)LOWB=false;const m=cBall(...a);LOWB=lw;return m};
const fBeard=c=>{for(const [x,y,z,r] of[[0,-.012,.135,.07],[-.075,.012,.125,.058],[.075,.012,.125,.058],[-.145,.06,.085,.046],[.145,.06,.085,.046]])fkBall(r,r*.95,r*.72,c,x,y,z);for(const s of[-1,1]){const m=cBall(.046,.02,.018,blend(c,0xffffff,.08),s*.036,.09,.186);m.rotation.z=-s*.3}};
const folkHead=(y,s,c)=>{fSkull(s);FHAIR[y](c,s)};

// ---------- 책마을 소품 ----------
const FHAT={'베레모'(pc,T){const d=mesh(new THREE.SphereGeometry(1,9,6),pc,.035,T+.075,-.02);d.scale.set(.245,.085,.235);d.rotation.z=-.16;cyl(.2,.215,.04,blend(pc,0,.14),0,T+.02,-.02,10);cyl(.01,.012,.05,pc,.05,T+.155,-.02,5)},
'책갈피 머리핀'(){at3(-.196,.3,.1,()=>{fTag(0xb8432f,0,-.035,0,.13);box(.075,.022,.016,0xd9a93a,0,.028,.004);world.rotation.set(-.2,-1,.16)},.95)},
'둥근 안경'(){for(const s of[-1,1])ring(.052,.0085,0x4a3428,s*.08,.158,.186);box(.05,.01,.01,0x4a3428,0,.158,.19);for(const s of[-1,1])box(.009,.009,.18,0x4a3428,s*.212,.16,.09)},
'신문지 모자'(pc,T){const w=0xf4efe0,k=0xb9b3a2,y=T-.085;for(const s of[-1,1]){const S=new THREE.Shape();S.moveTo(-.33,0);S.lineTo(.33,0);S.lineTo(0,.33);S.lineTo(-.33,0);const m=mesh(new THREE.ExtrudeGeometry(S,{depth:.012,bevelEnabled:false}),w,0,y,s*.235-.006);m.rotation.x=-s*.6;for(let i=0;i<3;i++){const l=box(.3-i*.075,.012,.006,k,0,0,0);l.position.set(0,y+.1+i*.045,s*(.182-i*.03));l.rotation.x=-s*.6}}for(const s of[-1,1]){const b=box(.68,.07,.012,blend(w,0,.06),0,y-.015,s*.24);b.rotation.x=-s*.1}for(const s of[-1,1]){const b=box(.012,.07,.48,blend(w,0,.06),s*.335,y-.015,0)}}},
FBACK={'종이 가방'(){const p=0xc99b66;box(.25,.26,.13,p,.0,-.4,-.235);box(.252,.03,.132,blend(p,0,.14),0,-.17,-.235);for(const [x,c,h] of[[-.07,0xb8432f,.09],[0,0x2f5d50,.13],[.07,0xe0b04a,.07]]){box(.052,h+.05,.085,c,x,-.16,-.235);box(.04,h+.045,.088,0xfaf3df,x+.004,-.158,-.232)}box(.09,.075,.006,0xfaf3df,0,-.33,-.303);box(.05,.008,.008,0x2f5d50,0,-.285,-.304);cStrap(blend(p,0,.25),.1,.028,-.36)}},
FITEM={'연필 지팡이':()=>{world.position.y=.07;world.scale.y=.86;const y=0xe9b53a;cyl(.026,.026,.5,y,0,-.2,.02,6);for(const a of[0,2.09,4.19])box(.006,.48,.006,blend(y,0,.14),Math.sin(a)*.0245,-.19,.02+Math.cos(a)*.0245);cyl(.029,.029,.05,0xb9c0c4,0,-.25,.02,6);cyl(.027,.024,.045,0xd98078,0,-.29,.02,6);cyl(.011,.026,.075,0xf0d3a6,0,.3,.02,6);cyl(0,.011,.032,0x33404d,0,.373,.02,6)},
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
FTOP={'책방 주인 옷'(){const g=mesh(new THREE.CylinderGeometry(.19,.25,.2,16,1,true,-1.05,2.1),0x2f5d50,0,-.335,-.01,null,{side:2});for(const s of[-1,1]){const q=box(.09,.02,.012,0x2f5d50,s*.05,-.285,-.2);q.rotation.z=s*.5}box(.12,.07,.012,0xe9dcc0,0,-.355,.232).rotation.x=-.3;for(const [x,c] of[[-.03,0xe9b53a],[.01,0xb8432f]])cyl(.008,.008,.08,c,x,-.325,.224,6)},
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

// ---------- 움직임 ----------
// 뼈대 자세 위에 통통 튀고 뒤뚱거리는 몸짓을 얹습니다. 그룹 하나만 움직여 그리는 양은 늘지 않습니다
function folkMove(k,act,t){const b=k.body,h=k.top;if(!b)return;const w=t*6.2832;let y=0,z=0,x=0,s=1,hz=0,hx=-.1;
if(still.matches)act='';else if(act==='Walking_A'){const q=Math.abs(Math.sin(w));y=q*.035;z=Math.sin(w)*.085;x=.05;s=.95+q*.09;hz=-Math.sin(w-.5)*.1}
else if(act==='Cheer'){const q=Math.abs(Math.sin(w));y=q*.13;s=.9+q*.16;z=Math.sin(w*.5)*.06;hx=-.1-.1*q}
else if(act==='wave'){const q=Math.abs(Math.sin(w*2));y=q*.03;s=.97+q*.05;z=Math.sin(w*2)*.045;hz=.12+Math.sin(w*2)*.06}
else if(act==='work'){s=1+Math.sin(w)*.04;x=.04+Math.sin(w)*.05}
else if(act==='read'||act==='sitread'){const u=LIVE.uT.value*1.7+k.sd;s=1+Math.sin(u)*.012;hx=.05+Math.sin(u*.5)*.03;hz=Math.sin(u*.31)*.05}
else{s=1+Math.sin(w)*.022;z=Math.sin(w*.5)*.012;hz=Math.sin(w*.5+k.sd)*.05}
b.position.y=y;b.rotation.x=x;b.rotation.z=z;b.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));const r=k.hr;h.rotation.set(r[0]+hx,r[1],r[2]+hz);
// 가끔 눈을 깜빡입니다. 몸에 붙은 표정은 그대로 두고 눈 감은 얼굴로 잠깐 바꿉니다
if(k.mine&&k.g&&BLINK.includes(k.fe0||k.fe)&&k.faceOn!==false&&!still.matches){const u=!CLOSE&&(LIVE.uT.value+k.sd*3)%4.3<.13;if(u&&!k.fe0){const e=k.fe;setFace(k.g,'감음');k.fe0=e}else if(!u&&k.fe0){const e=k.fe0;k.fe0='';if(k.fe==='감음')setFace(k.g,e)}}}
const BLINK=['기본','활짝','웃음','궁금'];
