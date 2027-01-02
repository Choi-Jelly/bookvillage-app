// 책마을 사람들의 얼굴, 머리, 몸 비율, 책 소품과 책방 옷. comics.js 다음, index.html보다 먼저 불러오고 그림 도구(box, ball 등)는 index.html의 것을 씁니다.
// 지키는 것: 찰흙 인형처럼 머리가 크고 옆으로 넓으며, 눈은 작은 세로 타원, 볼은 옅게 붉습니다. 머리카락은 도톰한 한 덩이를 갈래로 나눕니다. 몸과 옷은 clay.js에 있습니다.
// 포근한 분위기만 참고합니다. 다른 게임 인물의 얼굴(세모 코, 눈 모양), 머리, 옷 무늬는 따라 그리지 않습니다.
// 좌표는 머리 원점 기준: 턱 y 0, 눈 y .112, 정수리 y .41, 얼굴 앞 z .18

// [머리 크기, 몸 너비, 몸 높이]와 키. 모두 같은 찰흙 인형이고, 어른은 키와 다리만 조금 깁니다
const FOLK={b:{fit:[1,1,1],s:.88},g:{fit:[1,1,1],s:.87},m:{fit:[.94,1.02,1.1],s:.95},w:{fit:[.94,.97,1.1],s:.94},o:{fit:[.97,1.06,1.02],s:.92},h:{fit:[.98,1.02,.98],s:.9}},FOLK0={fit:[.95,1,1.08],s:.94};

// ---------- 머리 ----------
const fSt=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},EYEY=.112,
// 얼굴 겉면: 볼 높이에서 가장 넓고 턱은 완만합니다
SK={x:.222,z:.192,cy:.142,up:.222,dn:.142,cz:-.012},
skR=(y,w=1)=>{const t=(y-SK.cy)/(y>SK.cy?SK.up:SK.dn),e=y>SK.cy?2.2:2.85;return Math.pow(Math.max(0,1-Math.pow(Math.min(1,Math.abs(t)),e)),1/e)*w},
// 얼굴 앞면의 z
fz=(x,y)=>{const r=skR(y),t=Math.min(1,Math.abs(x)/(SK.x*r||1));return SK.cz+SK.z*r*Math.pow(1-Math.pow(t,2.2),1/2.2)},
skull=(s,{w=1,l=1,ear=1,j=1,blush=1}={})=>{const far=LOWF===2,nu=far?12:HDQ?72:28,nv=far?8:HDQ?48:18,P=[],K=[],I=[];
for(let v=0;v<=nv;v++){const t=v/nv,y=SK.cy+(t<.56?Math.cos(t/.56*1.5708)*SK.up:-Math.sin((t-.56)/.44*1.5708)*SK.dn),r=v===0||v===nv?0:skR(y);for(let u=0;u<nu;u++){const a=u/nu*6.2832,S=Math.sin(a),C=Math.cos(a),p=(q,e)=>Math.sign(q)*Math.pow(Math.abs(q),2/e),k=1+(j-1)*fSt(.12,.03,y),x=p(S,2.2)*SK.x*r*w*k,z=SK.cz+p(C,2.2)*SK.z*r;P.push(x,y*l,z);
// 볼의 붉은 기운과 턱 밑, 머리카락 아래의 그늘
const d=Math.hypot((Math.abs(x)-.134)/.056,(y-.066)/.04),b=C>0?Math.exp(-d*d)*.8*blush:0,o=HDQ?1:1-.13*fSt(.03,.0,y)-.1*fSt(.17,.22,y);K.push(o*(1-b*.015),o*(1-b*.17),o*(1-b*.19))}}
for(let v=0;v<nv;v++)for(let u=0;u<nu;u++){const a=v*nu+u,b=v*nu+(u+1)%nu;I.push(a,a+nu,b,b,a+nu,b+nu)}
const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));G.setAttribute('color',new THREE.BufferAttribute(new Float32Array(K),3));G.setIndex(I);G.computeVertexNormals();for(let u=0;u<nu;u++){G.attributes.normal.setXYZ(u,0,1,0);G.attributes.normal.setXYZ(nv*nu+u,0,-1,0)}
mesh(G,s,0,0,0);fkBall(.0125,.0105,.008,blend(s,0xf08a60,.1),0,.083*l,fz(0,.083)-.0005);
if(ear)for(const q of[-1,1]){const m=fkBall(.041,.046,.024,s,q*(.232*w),.1*l,-.004);m.rotation.y=q*-.3;if(!far){const n=fkBall(.021,.026,.011,blend(s,0xe87f5c,.24),q*(.24*w),.098*l,.0125);n.rotation.y=q*-.2}}
cyl(.045,.055,.05,blend(s,0xb0603a,.2),0,-.035,-.008,10)},
fSkull=s=>skull(s);
let LOWF=false,HATTED=false;const HATCAP=/모자|모$|터번|초립|실크해트|갓|관$|전립|고깔|헬멧|후드|투구/;
const fLock=(c,a,b,w,t=.03)=>cLock(c,a,b,w*.92,t*1.05);
// 머리카락 한 덩이. tips는 갈래의 끝 [방향 각도, 끝 높이, 너비]이고 가장 낮은 갈래가 겉이 됩니다. 갈래 사이는 부드럽게 파이고 끝은 둥글게 모입니다
// line을 주면 그 선을 머리끝으로 쓰고 cut의 방향마다 가르마를 냅니다
const hairCap=(c,{tips=[],line=null,cut=[],k=1,kz=1,top=0,rise=.13,d=.02,fl=0,n=60,tw=0,thick=1}={})=>{const far=LOWF===2,N=far?24:HDQ?n*4:n,M=far?6:HDQ?40:11,cy=.185,rx=.262*k,rz=.228*k*kz,ry=(HATTED?.2:.228)*k+top,P=[],K=[],I=[],cz=-.018,
df=(a,b)=>{let q=a-b;while(q>3.1416)q-=6.2832;while(q<-3.1416)q+=6.2832;return q},
edge=a=>{if(line)return[line(a),Math.min(1,...cut.map(q=>Math.abs(df(a,q))/.16)),0];let e=9,f=9,l=0;for(const [q,y,w] of tips){const t=df(a,q)/w,b=Math.abs(t),v=y+rise*(t>0?Math.pow(b,2.7)*1.25:Math.pow(b,1.75)*.9);if(v<e){f=e;e=v;l=t}else if(v<f)f=v}return[Math.min(e,.33),Math.min(1,(f-e)/.05),Math.max(-1,Math.min(1,l))]};
for(let j=0;j<=M+1;j++){const tuck=j>M,t=Math.min(1,j/M);for(let i=0;i<N;i++){const a=i/N*6.2832,[e,g,lt]=edge(a),hi=e>=cy,A=hi?Math.acos(Math.min(1,Math.pow((e-cy)/ry,1))):1.5708,D=hi?0:(cy-e)/.235,S=t*(A+D),f=Math.min(S,A);
let r=Math.pow(Math.sin(f),.94),y=cy+Math.cos(f)*ry;if(S>A){const u=(S-A)/D;r=1+u*u*(fl-.035);y=cy+(e-cy)*u}
const gr=(1-fSt(0,1,g))*fSt(.34,.9,t),pf=fSt(.45,1,t)*(1-fSt(.9,1,t)*.5);r*=HATTED?.965:1;let R=r*rx,Z=r*rz;const o=(-gr*d*.72+pf*.011+lt*g*.009*fSt(.3,.85,t))*thick;R+=o;Z+=o;if(tuck){R-=.02;Z-=.02;y+=.006}P.push(Math.sin(a)*R,y,Math.cos(a)*Z+cz);const hl=HDQ?1+.022*Math.sin(a*37+Math.sin(a*5)*3)*fSt(.1,.5,t)+.018*Math.sin(a*83+2):1,s=hl*(1-.2*gr)*(tuck?.6:1)*(1-.07*fSt(.75,1,t));K.push(s,s*.99,s*.98)}}
for(let j=0;j<=M;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N;I.push(a,a+N,b,b,a+N,b+N)}
const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));G.setAttribute('color',new THREE.BufferAttribute(new Float32Array(K),3));G.setIndex(I);G.computeVertexNormals();for(let i=0;i<N;i++)G.attributes.normal.setXYZ(i,0,1,0);return mesh(G,c,0,0,0)},
// 가운데 가르마: 이마 가운데가 높고 귀 앞까지 둥글게 내려옵니다. f 가르마 높이, s 귀 앞 높이, b 뒤 높이
parted=(f,s,b,q=0)=>a=>{const t=a>3.1416?a-6.2832:a,d=Math.abs(t-q),h=f-(f-s)*Math.pow(Math.min(1,d/1.22),1.15);return h+(b-s)*fSt(1.5,2,Math.abs(t))},
BACKT=(y,n=5)=>Array.from({length:n},(_,i)=>[3.1416+(i-(n-1)/2)*.56,y+(i%2)*.012,.42]),
// 사내아이 머리: 도톰한 앞머리 다섯 갈래와 귀 위를 덮는 옆머리
BOYT=[[-.98,.16,.36],[-.44,.156,.4],[.1,.147,.34],[.66,.158,.44],[-1.5,.118,.3],[1.32,.12,.34],[-1.98,.1,.3],[1.98,.1,.3],...BACKT(.05)],
fShell=(c,line,o={})=>hairCap(c,{line,cut:[0]}),fLine=(f,s,b)=>parted(f,s,b),
// 땋은 머리 한 줄: 알이 이어진 모양
braid=(c,pts,r0,r1)=>pts.forEach((p,i)=>{const r=r0+(r1-r0)*i/(pts.length-1),q=i%2?1:-1,m=fkBall(r*1.07,r*.93,r*1.02,c,p[0]+q*.006,p[1],p[2]);m.rotation.z=q*.3}),
// 도톰한 리본
fBow=(c,x,y,z,k=1,ry=0,rz=0)=>at3(x,y,z,()=>{world.rotation.set(0,ry,rz);for(const s of[-1,1]){
// 고리는 바깥이 넓고 매듭 쪽이 좁습니다. 안쪽에 주름 하나
const a=taper([[s*.006,.002,0],[s*.03,.014,.002],[s*.058,.026,0],[s*.074,.028,-.002]],t=>.011+.023*Math.pow(Math.sin(Math.min(1,t*.86+.1)*Math.PI*.78),1.1)*(t>.9?Math.sqrt(Math.max(0,1-(t-.9)/.1))*.8+.2:1),c);a.scale.z=.62;const e=fkBall(.012,.026,.012,c,s*.074,.028,-.002);e.rotation.z=-s*.3;fkBall(.021,.0042,.005,blend(c,0x5a1010,.22),s*.03,.013,.0125).rotation.z=s*.38;
const b=taper([[s*.006,-.004,-.002],[s*.018,-.03,0],[s*.034,-.06,0]],t=>.009+.0105*t,c);b.scale.z=.5;const q=fkBall(.019,.006,.008,c,s*.034,-.06,0);q.rotation.z=s*.45}fkBall(.0165,.0175,.0155,c,0,0,.006)},k),
// 머리를 감싸는 쓰개. 앞은 얼굴만큼 둥글게 열려 있습니다
hoodShell=c=>{const N=LOWF===2?14:HDQ?90:30,M=LOWF===2?7:HDQ?42:14,P=[],K=[],I=[];for(let j=0;j<=M+1;j++)for(let i=0;i<N;i++){const t=Math.min(1,j/M),a=i/N*6.2832,tk=j>M,th=.02+t*2.3,r=Math.pow(Math.sin(th),.86)*(tk?.9:1),dn=.2*fSt(.5,1,t);P.push(Math.sin(a)*r*.296,.2-dn*.25+Math.cos(a)*r*(Math.cos(a)<0?.235:.27),-.018-Math.cos(th)*.285-(tk?.014:0));const s=tk?.7:1;K.push(s,s*.985,s*.96)}for(let j=0;j<=M;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N;I.push(a,a+N,b,b,a+N,b+N)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));G.setAttribute('color',new THREE.BufferAttribute(new Float32Array(K),3));G.setIndex(I);G.computeVertexNormals();return mesh(G,c,0,0,0)},
// 종이 책갈피 모양 끈
fTag=(c,x,y,z,h=.12,r=0,t=0)=>at3(x,y,z,()=>{box(.044,h,.009,c,0,-h/2,0);const k=mesh(new THREE.ConeGeometry(.031,.026,4),c,0,-h/2-.01,0);k.rotation.y=.785;k.scale.z=.2;box(.028,.007,.011,0xfaf3df,0,h/2-.028,.001);world.rotation.set(0,t,r)});
// 등으로 내려오는 긴 머리. y는 머리끝 높이
const longBack=(c,y,w=1)=>{if(LOWF!==2)for(const s of[-1,1]){
// 귀 뒤에서 어깨 앞까지 흘러내리는 도톰한 다발
const a=taper([[s*.212,.17,-.05],[s*.24,.06,-.058],[s*.25,y*.4,-.085],[s*.243,y*.8,-.1],[s*.212,y-.03,-.105]],t=>(.05+.026*Math.sin(t*2.7))*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,t-.72)/.285,2.2)))+.0008,c);const b=taper([[s*.17,.1,-.1],[s*.196,0,-.11],[s*.176,y*.6,-.115],[s*.15,y-.006,-.115]],t=>.055*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,t-.7)/.305,2.2)))+.0008,c)}const far=LOWF===2,N=far?12:HDQ?100:26,M=far?5:HDQ?40:9,P=[],K=[],I=[];for(let j=0;j<=M+1;j++){const t=Math.min(1,j/M),tk=j>M;for(let i=0;i<=N;i++){const a=1.18+i/N*3.923,sd=Math.abs(a-3.1416)/1.96,y1=y+.03*sd*sd-.012*Math.abs(Math.sin(a*3.5)),Y=.2+(y1-.2)*t,b=1+.06*Math.sin(Math.min(1,t*1.1)*2.6)*w-.2*t,g=Math.pow(Math.abs(Math.cos(a*3.5)),6)*.035*fSt(.2,.8,t),q=(1-fSt(.82,1,t)*.16)*(tk?.8:1);P.push(Math.sin(a)*.246*b*q*(1-g),Y+(tk?.012:0),Math.cos(a)*.212*b*q*(1-g)-.022-.085*t);const s=(1-g*5)*(tk?.6:1)*(1-.16*fSt(.1,.4,t)*(1-fSt(.5,.9,t))*sd);K.push(s,s,s)}}
for(let j=0;j<=M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i;I.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));G.setAttribute('color',new THREE.BufferAttribute(new Float32Array(K),3));G.setIndex(I);G.computeVertexNormals();mesh(G,c,0,0,0).material.side=2};
const FHAIR={
'짧은 머리'(c){hairCap(c,{tips:BOYT});if(!HATTED){const a=fkBall(.052,.024,.026,c,.035,.437,-.01);a.rotation.z=.85;const b=fkBall(.045,.02,.023,c,.085,.415,-.005);b.rotation.z=.12}},
'단정한 머리'(c){hairCap(c,{tips:[[-.8,.156,.44],[-.16,.178,.3],[.42,.152,.42],[-1.44,.122,.3],[1.2,.13,.4],[-1.98,.1,.3],[1.98,.1,.3],...BACKT(.05)],top:.004});if(!HATTED){const a=fkBall(.04,.018,.022,c,-.235,.3,.02);a.rotation.z=.5}},
'긴 머리'(c){hairCap(c,{tips:[[-.86,.142,.52],[-.12,.19,.4],[.6,.15,.56],[-1.42,.09,.28],[1.38,.09,.3],[-1.95,.1,.3],[1.95,.1,.3],...BACKT(.06)]});longBack(c,-.19)},
'양갈래'(c){hairCap(c,{line:parted(.288,.118,.06),cut:[0]});for(const s of[-1,1]){braid(c,[[s*.262,.235,-.03],[s*.296,.165,-.022],[s*.302,.088,-.014],[s*.296,.014,-.006],[s*.288,-.052,0]],.062,.05);fkBall(.041,.014,.041,0xc9303a,s*.285,-.095,.002);fkBall(.036,.04,.035,c,s*.285,-.132,.004);fBow(0xd6303c,s*.262,.285,.028,1.05,s*.5,-s*.5)}},
'포니테일'(c){hairCap(c,{tips:[[-.86,.145,.5],[-.14,.195,.4],[.58,.155,.54],[-1.42,.095,.26],[1.38,.095,.28],[-1.95,.11,.3],[1.95,.11,.3],...BACKT(.085)]});fkBall(.036,.036,.022,0xd6303c,0,.318,-.242);fkBall(.078,.075,.066,c,0,.29,-.3);fkBall(.07,.085,.062,c,0,.195,-.33);fkBall(.056,.075,.05,c,0,.095,-.328);fkBall(.034,.05,.032,c,0,.015,-.312)},
'올림머리'(c){hairCap(c,{line:parted(.285,.128,.075,-.12),cut:[-.12]});for(const s of[-1,1]){const q=fkBall(.013,.05,.014,c,s*.218,.085,.045);q.rotation.z=s*.12}if(HATTED)return;for(let i=0;i<9;i++){const a=i*.698;fkBall(.024,.019,.024,0xf3c64a,.03+Math.sin(a)*.056,.412,-.03+Math.cos(a)*.05)}fkBall(.082,.068,.078,c,.03,.468,-.032);const b=fkBall(.05,.03,.05,c,.045,.52,-.03);b.rotation.z=-.3},
'곱슬머리'(c){hairCap(c,{tips:[[-.9,.19,.3],[-.45,.2,.3],[0,.195,.3],[.45,.2,.3],[.9,.19,.3],[-1.45,.13,.26],[1.45,.13,.26],[-2,.1,.3],[2,.1,.3],...BACKT(.06)],k:.96});for(let i=0;i<(LOWF===2?14:26);i++){const a=i*2.4,t=(HATTED?.8:.1)+i/26*(HATTED?.8:1.5),q=Math.sin(t),z=Math.cos(a)*q*.215-.02,x=Math.sin(a)*q*.24,y=.19+Math.cos(t)*.215;if(z>.11&&y<.235)continue;const r=.056+(i*7%5)*.0035;fkBall(r,r*.94,r,c,x,y,z)}},
'댕기머리'(c){hairCap(c,{line:parted(.292,.12,.06),cut:[0]});braid(c,[[0,.06,-.24],[0,-.01,-.245],[0,-.078,-.24],[0,-.14,-.232],[0,-.196,-.225]],.052,.036);fBow(0xc9303a,0,-.235,-.235,.95,3.14);fTag(0xc9303a,0,-.3,-.23,.1)},
'상투'(c){hairCap(c,{line:parted(.27,.15,.07),cut:[]});if(HATTED)return;fkBall(.045,.03,.045,c,0,.415,-.02);cyl(.036,.036,.016,0x3b6fa0,0,.425,-.02,10);fkBall(.04,.048,.04,c,0,.472,-.02)},
'쪽진 머리'(c){hairCap(c,{line:parted(.29,.12,.06),cut:[0]});fkBall(.085,.064,.06,c,0,.075,-.245);const p=cyl(.008,.008,.25,0xd9a93a,0,0,0,6);p.position.set(0,.08,-.262);p.rotation.z=1.571;fkBall(.019,.019,.019,0x4fa58a,.128,.08,-.262)},
'대머리와 수염'(c){for(const q of[-1,1])for(let i=0;i<4;i++)fkBall(.048,.055,.05,c,q*(.212-i*i*.014),.155-i*.012,-.03-i*.055);fkBall(.1,.05,.05,c,0,.1,-.185);fBeard(c)},
'민머리'(){},
'넘긴 머리'(c){hairCap(c,{line:parted(.262,.15,.07),cut:[],top:.012});if(!HATTED)for(const [x,y,z,w,h,d,r] of[[-.11,.375,.06,.1,.05,.085,.35],[.015,.405,.07,.115,.056,.09,.06],[.13,.37,.05,.095,.05,.085,-.4],[-.17,.33,-.02,.07,.05,.08,.7],[.18,.325,-.03,.07,.05,.08,-.7],[.0,.415,-.03,.14,.045,.1,0]])fkBall(w,h,d,c,x,y,z).rotation.z=r;if(!HATTED){fkBall(.045,.022,.026,c,-.215,.36,.02).rotation.z=.9;fkBall(.04,.02,.024,c,.06,.455,.03).rotation.z=.5}},
'두건'(c){hairCap(c,{line:parted(.28,.12,.07),cut:[0]});}};
const fkBall=(...a)=>{const lw=LOWB;if(!LOWF)LOWB=false;const m=cBall(...a);LOWB=lw;return m};
// 수염: 턱 밑에 통통한 찰흙 한 덩이와 볼을 따라 올라가는 작은 덩이, 콧수염
const fBeard=c=>{fkBall(.098,.066,.06,c,0,-.012,.128);for(const s of[-1,1]){fkBall(.066,.05,.05,c,s*.088,.016,.112).rotation.z=s*.5;fkBall(.04,.05,.046,c,s*.152,.052,.078).rotation.z=s*.35;fkBall(.03,.046,.04,c,s*.192,.098,.03);const m=fkBall(.036,.0145,.014,blend(c,0xffffff,.1),s*.03,.0655,fz(.03,.065)+.006);m.rotation.z=-s*.26}fkBall(.05,.05,.04,c,0,-.058,.135)};
const folkHead=(y,s,c)=>{fSkull(s);(FHAIR[y]||FHAIR['짧은 머리'])(c,s)};
// 쓰개와 모자처럼 머리를 감싸는 것 말고 얼굴에 거는 것은 눈높이에 맞춰 내립니다
const FACEP=/안경|선글라스|마스크/;

// ---------- 책마을 소품 ----------
// 옆으로 메는 작은 가방의 자리와 등에 메는 가방
// 모서리가 둥근 통통한 상자. e가 클수록 네모납니다
const puffBox=(w,h,d,c,x,y,z,e=5,tp=0)=>{const g=new THREE.SphereGeometry(1,HDQ?56:20,HDQ?36:12),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],l=Math.pow(v.reduce((a,q)=>a+Math.pow(Math.abs(q),e),0),1/e),k=1-tp*v[1]/l;p.setXYZ(i,v[0]/l*w/2*k,v[1]/l*h/2,v[2]/l*d/2)}g.computeVertexNormals();return mesh(g,c,x,y,z)};
const HIP=fn=>at3(.116,-.3,.12,()=>{const n=world;world.rotation.set(0,.45,-.06);fn();n.traverse(o=>{if(o.isMesh)o.userData.rigid=[.116,-.3,.12]})},1.02),
PACK=c=>{const d=blend(c,0,.12);fkBall(.115,.125,.062,c,0,-.19,-.155);fkBall(.108,.05,.06,d,0,-.1,-.162);fkBall(.072,.055,.03,d,0,-.235,-.208);for(const s of[-1,1])fkBall(.026,.05,.036,d,s*.118,-.235,-.15);const r=ring(.022,.006,d,0,-.045,-.15)};
// 보송한 천: 겉면을 잘게 울퉁불퉁하게 (가까이 보는 그림에서만)
const fleece=(m,k=.0026)=>{if(!HDQ)return m;const g=m.geometry,p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=k*(Math.sin(x*210+Math.sin(y*160)*2)*Math.sin(y*190+Math.sin(z*170)*2)+.6*Math.sin(x*330+z*290)*Math.sin(y*310-z*120));p.setXYZ(i,x+n.getX(i)*d,y+n.getY(i)*d,z+n.getZ(i)*d)}g.computeVertexNormals();return m};
const FHAT={
'새싹'(){const g=0x6cae4c;cyl(.007,.009,.07,0x5a9a45,0,.405,-.01,7);for(const s of[-1,1]){const l=fkBall(.045,.02,.03,g,s*.042,.482,-.01);l.rotation.z=s*.42;const m=fkBall(.03,.012,.018,blend(g,0xffffff,.16),s*.046,.489,-.002);m.rotation.z=s*.42}},
'가는 안경'(){const c=0x5a3e33;for(const s of[-1,1]){const r=ring(.0475,.0042,c,s*.081,.158,.193);r.rotation.y=s*.2;taper([[s*.127,.166,.182],[s*.19,.168,.12],[s*.232,.16,.03]],()=>.0036,c)}taper([[-.035,.163,.203],[0,.172,.208],[.035,.163,.203]],()=>.004,c)},
'운동 머리띠'(){const g=new THREE.LatheGeometry(Array.from({length:15},(_,i)=>{const a=i/14*6.2832;return new THREE.Vector2(1+.03*Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.5),.026*Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.6))}),HDQ?90:30),m=mesh(g,0xfbf9f5,0,.262,-.018);m.scale.set(.251,1,.227);m.rotation.x=.05},
'데이지 핀'(){at3(.15,.3,.155,()=>{world.rotation.set(-.35,.6,0);for(let i=0;i<5;i++)fkBall(.02,.02,.011,0xfffaf0,Math.sin(i*1.2566)*.024,Math.cos(i*1.2566)*.024,0);fkBall(.0155,.0155,.011,0xf3c04a,0,0,.008)})},
'탐험 모자'(){at3(0,.262,-.02,()=>{const c=0xdcbd8c,q=blend(c,0x8a5a2a,.16);world.rotation.x=-.16;
// 둥근 꼭대기에서 챙까지 한 번에 이어진 모양. 챙 끝은 도톰합니다
const g=new THREE.LatheGeometry([[0,.2],[.07,.194],[.14,.172],[.2,.13],[.243,.07],[.262,.016],[.285,-.008],[.33,-.034],[.368,-.058],[.376,-.068],[.366,-.074],[.32,-.05],[.27,-.02],[.25,-.01]].reverse().map(p=>new THREE.Vector2(...p)),HDQ?96:36),m=mesh(g,c,0,0,0);m.scale.z=.95;m.material.side=2;const t=mesh(new THREE.LatheGeometry([[.27,.006],[.276,.01],[.262,.05],[.256,.05]].map(p=>new THREE.Vector2(...p)),HDQ?96:36),0xa9784a,0,.004,0);t.scale.z=.95;t.material.side=2;for(let i=0;i<6;i++){const a=i*1.0472;taper([[0,.2,0],[Math.sin(a)*.145,.172,Math.cos(a)*.137],[Math.sin(a)*.245,.072,Math.cos(a)*.232]],()=>.0028,q)}fkBall(.014,.008,.014,q,0,.202,0)})},
'흰 헤드폰'(){const w=0xf8f6f4,d=0xe2dedb;taper(Array.from({length:13},(_,i)=>{const a=(i/12-.5)*3.05;return[Math.sin(a)*.287,.12+Math.cos(a)*.318,-.012]}),()=>.019,w).scale.z=1.35;for(const s of[-1,1]){fkBall(.034,.088,.082,d,s*.258,.115,0);fkBall(.04,.096,.09,w,s*.286,.115,0);fkBall(.016,.07,.064,blend(w,0xb8aea8,.14),s*.317,.115,0);fkBall(.02,.03,.024,w,s*.29,.215,-.005)}},
'곰 후드'(){const c=0xf6f0e6;fleece(hoodShell(c));const r=ring(.212,.036,c,0,.145,.15);r.scale.set(1.04,.95,1);fleece(r);for(const s of[-1,1]){fkBall(.08,.078,.048,c,s*.2,.44,-.03);fkBall(.05,.049,.022,0xf2a9a4,s*.2,.443,.004);fkBall(.0105,.0135,.008,0x33241f,s*.07,.408,.182)}fkBall(.036,.025,.016,0xfdf9f2,0,.388,.205);fkBall(.0125,.009,.008,0x4a2f26,0,.397,.221)},'베레모'(pc,T){const d=mesh(new THREE.SphereGeometry(1,9,6),pc,.035,T+.075,-.02);d.scale.set(.245,.085,.235);d.rotation.z=-.16;cyl(.2,.215,.04,blend(pc,0,.14),0,T+.02,-.02,10);cyl(.01,.012,.05,pc,.05,T+.155,-.02,5)},
'책갈피 머리핀'(){at3(-.196,.3,.1,()=>{fTag(0xb8432f,0,-.035,0,.13);box(.075,.022,.016,0xd9a93a,0,.028,.004);world.rotation.set(-.2,-1,.16)},.95)},
'둥근 안경'(){for(const s of[-1,1])ring(.052,.0085,0x4a3428,s*.08,.158,.186);box(.05,.01,.01,0x4a3428,0,.158,.19);for(const s of[-1,1])box(.009,.009,.18,0x4a3428,s*.212,.16,.09)},
'신문지 모자'(pc,T){const w=0xf4efe0,k=0xb9b3a2,y=T-.085;for(const s of[-1,1]){const S=new THREE.Shape();S.moveTo(-.33,0);S.lineTo(.33,0);S.lineTo(0,.33);S.lineTo(-.33,0);const m=mesh(new THREE.ExtrudeGeometry(S,{depth:.012,bevelEnabled:false}),w,0,y,s*.235-.006);m.rotation.x=-s*.6;for(let i=0;i<3;i++){const l=box(.3-i*.075,.012,.006,k,0,0,0);l.position.set(0,y+.1+i*.045,s*(.182-i*.03));l.rotation.x=-s*.6}}for(const s of[-1,1]){const b=box(.68,.07,.012,blend(w,0,.06),0,y-.015,s*.24);b.rotation.x=-s*.1}for(const s of[-1,1]){const b=box(.012,.07,.48,blend(w,0,.06),s*.335,y-.015,0)}}},
FBACK={
'크림 가방'(){HIP(()=>{const c=0xf7eed8,d=blend(c,0xb98a5a,.12);puffBox(.142,.118,.056,c,0,-.008,0,3.6,.06);
// 덮개와 박음질, 작은 꽃
puffBox(.15,.07,.064,c,0,.026,.0035,3.2,-.05);for(let i=0;i<13;i++){const t=(i-6)/6;fkBall(.0034,.0016,.0016,d,t*.06,.0+.013*t*t,.034-.006*t*t)}for(const s of[-1,1])fkBall(.011,.015,.011,d,s*.069,.05,0);for(let i=0;i<5;i++)fkBall(.0105,.0105,.006,0xf5bd55,Math.sin(i*1.2566)*.0125,-.012+Math.cos(i*1.2566)*.0125,.0375);fkBall(.0085,.0085,.0065,0xfdf3d0,0,-.012,.041)})},
'토끼 가방'(){HIP(()=>{const c=0xfbf8f2;fkBall(.062,.056,.036,c,0,0,0);for(const s of[-1,1]){const e=fkBall(.018,.044,.014,c,s*.027,.075,0);e.rotation.z=-s*.16;const i=fkBall(.009,.031,.008,0xf4b3b5,s*.027,.075,.01);i.rotation.z=-s*.16;fkBall(.0062,.0085,.005,0x3a2a26,s*.022,.006,.034)}fkBall(.0068,.005,.005,0xe08a8c,0,-.01,.037)})},
'곰돌이 가방'(){HIP(()=>{const c=0xa06b40;fkBall(.062,.055,.036,c,0,0,0);for(const s of[-1,1]){fkBall(.021,.02,.014,c,s*.045,.046,0);fkBall(.0115,.011,.008,0xc99468,s*.045,.047,.01);fkBall(.0055,.007,.005,0x2c1c16,s*.023,.01,.034)}fkBall(.023,.0175,.012,0xe3c09a,0,-.012,.032);fkBall(.007,.0052,.005,0x2c1c16,0,-.005,.043)})},
'데이지 가방'(){HIP(()=>{fkBall(.05,.05,.042,0xf3ebd9,0,0,-.026);for(let i=0;i<6;i++)fkBall(.032,.032,.024,0xfbf6ec,Math.sin(i*1.0472)*.037,Math.cos(i*1.0472)*.037,0);fkBall(.026,.026,.022,0xf3c65c,0,0,.014)})},
'남색 책가방'(){PACK(0x2c3a5c)},
'풀색 배낭'(){PACK(0x66743f)},'종이 가방'(){const p=0xc99b66;box(.25,.26,.13,p,.0,-.4,-.235);box(.252,.03,.132,blend(p,0,.14),0,-.17,-.235);for(const [x,c,h] of[[-.07,0xb8432f,.09],[0,0x2f5d50,.13],[.07,0xe0b04a,.07]]){box(.052,h+.05,.085,c,x,-.16,-.235);box(.04,h+.045,.088,0xfaf3df,x+.004,-.158,-.232)}box(.09,.075,.006,0xfaf3df,0,-.33,-.303);box(.05,.008,.008,0x2f5d50,0,-.285,-.304);cStrap(blend(p,0,.25),.1,.028,-.36)}},
FITEM={'품은 책':()=>{box(.035,.145,.11,0x6a3f2c,0,-.07,.0);box(.027,.133,.104,0xfaf3e2,.0,-.064,.006)},
'연필 지팡이':()=>{world.position.y=.07;world.scale.y=.86;const y=0xe9b53a;cyl(.026,.026,.5,y,0,-.2,.02,6);for(const a of[0,2.09,4.19])box(.006,.48,.006,blend(y,0,.14),Math.sin(a)*.0245,-.19,.02+Math.cos(a)*.0245);cyl(.029,.029,.05,0xb9c0c4,0,-.25,.02,6);cyl(.027,.024,.045,0xd98078,0,-.29,.02,6);cyl(.011,.026,.075,0xf0d3a6,0,.3,.02,6);cyl(0,.011,.032,0x33404d,0,.373,.02,6)},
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
