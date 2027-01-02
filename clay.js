// 책마을 사람들의 몸과 옷. people.js(뼈대 동작) 다음, index.html보다 먼저 불러옵니다.
// 몸과 옷은 모델 파일 없이 여기서 빚습니다. 찰흙 인형처럼 모서리 없이 통통하고, 그늘은 꼭짓점 색에 미리 넣습니다.
// 좌표는 팔을 옆으로 벌린 자세 기준이고 단위는 마을의 단위입니다: 발바닥 y 0, 허리 .3, 턱 .57. 머리까지 더하면 키가 .98쯤입니다.
// 옷 조각 이름은 전부터 쓰던 이름 그대로라 가지고 있는 옷과 세트가 모두 새 몸에 맞습니다.

// ---------- 뼈대 ----------
// KN은 새 몸의 관절, KO는 동작 자료가 만들어진 원래 몸의 관절. 회전은 자료에서, 길이는 새 몸에서 가져와 자세를 만듭니다
let HDQ='';// 가까이 보는 그림을 만드는 동안만 켭니다 (softpic.js)
const KPAR=[-1,0,1,2,2,4,5,6,0,8,9,10,2,12,13,14,0,16,17,18],CHIN=.57,
KN=(()=>{const a=[[0,.27,0],[0,.3,0],[0,.43,0],[0,.56,0]],L=s=>[[s*.092,.5,0],[s*.2,.5,0],[s*.305,.5,0],[s*.305,.5,0],[s*.064,.262,0],[s*.066,.165,.003],[s*.068,.07,-.006],[s*.068,.01,.05]];return[...a,...L(1),...L(-1),[0,0,0],[0,0,0],[0,0,0]]})(),
KO=(()=>{const a=[[0,.519,0],[0,.598,0],[0,.973,0],[0,1.241,0]],L=s=>[[s*.212,1.107,0],[s*.454,1.107,-.014],[s*.787,1.107,0],[s*.787,1.107,0],[s*.171,.519,0],[s*.171,.292,.008],[s*.171,.145,-.019],[s*.171,.026,.096]];return[...a,...L(1),...L(-1)]})(),CP=[];
PEOPLE.f.Run=[40,8];const srcF=f=>f>=40?f-40+PEOPLE.f.Walking_A[0]:f;
// 자세 하나: 뼈마다 회전 9개와 관절 자리 3개
function clayPose(f){const id=f+HDQ;if(CP[id])return CP[id];KM=KM||new Float32Array(u8(PEOPLE.m));const run=f>=PEOPLE.f.Run[0],o=srcF(f)*PEOPLE.b*12,B=[],W=run?clayPose(srcF(f)):0,tw=(b,e,k)=>{const p=W[b].t,q=W[e].t;return-k*Math.atan2(q[2]-p[2],p[1]-q[1])},TW=run?[tw(4,6,.35),tw(8,10,.75),tw(12,14,.35),tw(16,18,.75)]:0;
const DR=[0,0,0,0];for(const s of[0,1]){const a=o+(s?12:4)*12,x=KM[a]*(s?-1:1),y=KM[a+1]*(s?-1:1);const g=Math.atan2(x,-y);DR[s]=y<-.2?Math.min(.4,Math.max(0,g-(HDQ?.66:.5))):0;const e=a+12,X=KM[e]*(s?-1:1),Y=KM[e+1]*(s?-1:1),h=Math.atan2(X,-Y);DR[2+s]=Y<-.45&&DR[s]?h-Math.max(.2,Math.min(HDQ?.4:.3,h)):0}
for(let b=0;b<20;b++){const a=o+b*12,mir=HDQ&&b>11&&b<16&&f>=PEOPLE.f.Idle[0]&&f<PEOPLE.f.Idle[0]+PEOPLE.f.Idle[1],R=mir?KM.slice(a-96,a-87).map((v,i)=>(i%3===0)!==(i<3)?-v:v):KM.slice(a,a+9),p=KPAR[b];let t;
// 늘어뜨린 팔은 몸 쪽으로 더 붙입니다
if(b>3&&b<8||b>11&&b<16){const s=b>11?1:0,z=mir?0:s,g=(s?1:-1)*DR[b===4||b===12?z:2+z],q=Math.cos(g),n=Math.sin(g);for(let k=0;k<9;k+=3){const x=R[k],y=R[k+1];R[k]=x*q-y*n;R[k+1]=x*n+y*q}}
// 뛸 때는 걷는 자세에서 팔과 다리를 더 크게 내젓습니다
if(run&&b>3){const a=TW[(b>>2)-1],c=Math.cos(a),n=Math.sin(a);for(let k=0;k<9;k+=3){const y=R[k+1],z=R[k+2];R[k+1]=y*c-z*n;R[k+2]=y*n+z*c}}
if(p<0){const k=KO[0],n=KN[0];t=[0,1,2].map(r=>n[r]+(R[r]*k[0]+R[3+r]*k[1]+R[6+r]*k[2]+KM[a+9+r]-k[r])*.52)}else{const P=B[p],d=[0,1,2].map(r=>KN[b][r]-KN[p][r]);t=[0,1,2].map(r=>P.t[r]+P.R[r]*d[0]+P.R[3+r]*d[1]+P.R[6+r]*d[2])}B.push({R,t})}
const g=o+20*12,h=o+15*12,w=KO[15],hp=[0,1,2].map(r=>KM[h+r]*w[0]+KM[h+3+r]*w[1]+KM[h+6+r]*w[2]+KM[h+9+r]);B.hand=[0,1,2].map(r=>B[15].t[r]+(KM[g+9+r]-hp[r])*.3);
if(run){const d=.071-Math.min(B[10].t[1],B[18].t[1]);for(const q of B)q.t[1]+=d;B.hand[1]+=d}
// 치마를 위한 뼈 셋: 골반에 두 다리의 움직임을 나눠 섞어, 걸을 때 가운데가 갈라지지 않고 앉을 때 무릎을 덮습니다
const sit=f===PEOPLE.f.sitread[0],K=sit?.97:.42,af=(W)=>{const R=new Array(9).fill(0),t=[0,0,0];for(const [b,w] of W){const q=B[b],n=KN[b];for(let k=0;k<9;k++)R[k]+=q.R[k]*w;for(let r=0;r<3;r++)t[r]+=w*(q.t[r]-q.R[r]*n[0]-q.R[3+r]*n[1]-q.R[6+r]*n[2])}
// 앉으면 치마가 허벅지 위로 납작하게 덮이고 길이도 줄어듭니다
if(sit){const y=.262,sy=.72,sz=.5;for(let r=0;r<3;r++){t[r]+=R[3+r]*y*(1-sy)+R[6+r]*.012;R[3+r]*=sy;R[6+r]*=sz}}return{R,t}};
const hand=B.hand;B.length=20;B.push(af([[0,1-K],[8,K/2],[16,K/2]]),af([[0,1-K],[8,K*.8],[16,K*.2]]),af([[0,1-K],[8,K*.2],[16,K*.8]]));B.hand=hand;
return CP[id]=B}

// ---------- 빚는 도구 ----------
// 조각 하나에 점을 모읍니다. 색 m: 255 옷 색, 4 둘째 색, 3 살색, 0 정해진 색(옷에서 바꿀 수 있음), 1 늘 그대로인 색
const CW=(()=>{let S=null;const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},
pw=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),2/e),
// 몸통의 뼈 무게: 허리와 가슴, 치마는 다리도 조금 따라갑니다
jT=(x,y)=>{if(y<.3)return[0,0,1];if(y<.43)return[1,2,1-ss(.34,.43,y)];return[2,2,1]},
jS=(x,y)=>{if(y>=.29)return jT(x,y);if(y>=.2)return[20,0,ss(.29,.21,y)];return[21,22,ss(-.13,.13,x)]},
jA=s=>(x)=>{x=Math.abs(x);const o=s>0?0:8;if(x<.11)return[2,4+o,.45*(1-ss(.07,.11,x))];if(x<.24)return[4+o,5+o,1-ss(.17,.23,x)];return[5+o,7+o,1-ss(.29,.315,x)]},
jL=s=>(x,y)=>{const o=s>0?0:8;if(y>.215)return[0,8+o,ss(.215,.275,y)*.7];if(y>.1)return[8+o,9+o,ss(.13,.2,y)];return[9+o,10+o,ss(.055,.1,y)]},jF=s=>()=>[s>0?10:18,10,1],jH=s=>()=>[s>0?7:15,7,1],j2=()=>[2,2,1],
// 곡선으로 사이 점을 채웁니다. 가까이 붙은 두 줄(접힌 곳)에서는 넘치지 않게 기울기를 줄입니다
upG=(P,W,H,k,du,per)=>{const R=[],n=du?W:H,at=(l,i)=>du?P[l*W+i]:P[i*W+l],L=du?H:W,M=du?(per?W*k:(W-1)*k+1):(H-1)*k+1,res=Array.from({length:L},()=>[]),len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
for(let l=0;l<L;l++)for(let i=0;i<M;i++){const t0=i/k,i1=Math.floor(t0),f=t0-i1,g=j=>at(l,per?(j+n)%n:Math.max(0,Math.min(n-1,j))),b=g(i1);if(!f){res[l].push(b);continue}const a=g(i1-1),c=g(i1+1),d=g(i1+2),h=len(b,c),ha=len(a,b),hd=len(c,d),lim=(p,q)=>Math.min(1,2.2*Math.min(p,q)/(p+q+1e-9)*1.15),s1=lim(ha,h),s2=lim(h,hd),o=[];for(let r=0;r<4;r++){const m1=(c[r]-a[r])*.5*s1,m2=(d[r]-b[r])*.5*s2,f2=f*f,f3=f2*f;o.push((2*f3-3*f2+1)*b[r]+(f3-2*f2+f)*m1+(-2*f3+3*f2)*c[r]+(f3-f2)*m2)}res[l].push(o)}
if(du)for(const q of res)R.push(...q);else for(let j=0;j<M;j++)for(let l=0;l<L;l++)R.push(res[l][j]);return R},
start=()=>S={p:[],c:[],s:[],j:[],w:[],i:[]};
// 격자 하나를 더합니다. P(u,v) 자리, 바깥을 보는 기준점 C. wrap이면 가로로 이어집니다
function grid(nu,nv,P,{wrap=1,J=jT,m=255,c=0xc8c8c8,sh=()=>1,out=null,hu=0,hv=0}={}){const b=S.p.length/3,nu0=nu;let W=wrap?nu:nu+1,pts=[];for(let v=0;v<=nv;v++)for(let u=0;u<W;u++){const q=P(u,v);pts.push([q[0],q[1],q[2],q[3]??1])}
// 가까이 보는 그림에서는 같은 모양을 촘촘하고 매끈하게 다시 나눕니다
let ku=1,kv=1;if(HDQ){ku=hu||Math.max(1,Math.min(5,Math.round((nu<10?24:56)/nu)));kv=hv||Math.max(1,Math.min(4,Math.round((nu<10?14:44)/nv)));if(kv>1)pts=upG(pts,W,nv+1,kv,0);nv*=kv;if(ku>1)pts=upG(pts,W,nv+1,ku,1,wrap);nu*=ku;W=wrap?nu:nu+1}
for(let v=0;v<=nv;v++)for(let u=0;u<W;u++){const q=pts[v*W+u],x=q[0],y=q[1],z=q[2],fu=u/ku,fv=v/kv,k=q[3]*sh(x,y,z,fu,fv),j=J(x,y,z),col=Array.isArray(c)?c[(fu|0)%c.length]:typeof c==='function'?c(fu,fv):c;S.p.push(x,y,z);S.c.push((col>>16&255)*Math.min(1,k),(col>>8&255)*Math.min(1,Math.pow(k,1.1)),(col&255)*Math.min(1,Math.pow(k,1.16)),m);S.s.push(k);S.j.push(j[0],j[1]);S.w.push(j[2])}
const T=[];for(let v=0;v<nv;v++)for(let u=0;u<nu;u++){const a=v*W+u,d=v*W+(u+1)%W;T.push([a,a+W,d],[d,a+W,d+W])}
// 바깥을 보게 감습니다
let s=0;for(const [a,d,e] of T){const A=pts[a],D=pts[d],E=pts[e],ux=D[0]-A[0],uy=D[1]-A[1],uz=D[2]-A[2],vx=E[0]-A[0],vy=E[1]-A[1],vz=E[2]-A[2],o=out?out(A):[0,A[1],0];s+=(uy*vz-uz*vy)*(A[0]-o[0])+(uz*vx-ux*vz)*(A[1]-o[1])+(ux*vy-uy*vx)*(A[2]-o[2])}
for(const [a,d,e] of T)s>=0?S.i.push(b+a,b+d,b+e):S.i.push(b+a,b+e,b+d)}
// 위아래로 선 통. R은 [y, 가로 반지름, 앞뒤 반지름, 가운데 x, 가운데 z, 밝기]
const tubeY=(R,n,o={})=>{const e=o.e||2.25,w=o.wave;grid(n,R.length-1,(u,v)=>{const r=R[v],a=u/n*6.2832+(o.rot||0),k=w?1+w(a,r[0],u):1;return[(r[3]||0)+pw(Math.sin(a),e)*r[1]*k,r[0],(r[4]||0)+pw(Math.cos(a),e)*r[2]*k,r[5]]},{out:A=>{let r=R[0];for(const q of R)if(Math.abs(q[0]-A[1])<Math.abs(r[0]-A[1]))r=q;return[r[3]||0,A[1]+(R[0][0]>R[R.length-1][0]?0:0),r[4]||0]},...o})},
// 팔처럼 옆으로 누운 통. R은 [x, 위아래 반지름, 앞뒤 반지름, 가운데 y 차이, 밝기]
tubeX=(s,R,n,o={})=>grid(n,R.length-1,(u,v)=>{const r=R[v],a=u/n*6.2832,w=o.wave?1+o.wave(a,r[0]):1;return[s*r[0],.5+(r[3]||0)+Math.cos(a)*r[1]*w,Math.sin(a)*(r[2]||r[1])*w,r[4]]},{out:A=>[A[0],.5,0],J:jA(s),...o}),
// 둥근 덩이
blob=(x,y,z,rx,ry,rz,o={})=>{const n=o.n||8,h=o.h||Math.ceil(n*.6),q=o.r||0;grid(n,h,(u,v)=>{const a=u/n*6.2832,t=v/h*3.1416,X=Math.sin(a)*Math.sin(t)*rx,Y=Math.cos(t)*ry,Z=Math.cos(a)*Math.sin(t)*rz;return[x+X*Math.cos(q)-Y*Math.sin(q),y+X*Math.sin(q)+Y*Math.cos(q),z+Z]},{out:()=>[x,y,z],...o})};
// ---------- 몸통의 겉면: 높이마다 [y, 가로, 앞뒤] ----------
const TP=[[.245,.124,.106],[.265,.128,.11],[.285,.13,.111],[.33,.125,.107],[.38,.117,.1],[.43,.109,.094],[.47,.1,.087],[.5,.09,.079],[.525,.072,.067],[.545,.05,.052],[.56,.038,.042]],
prof=y=>{let i=0;while(i<TP.length-2&&TP[i+1][0]<y)i++;const a=TP[i],b=TP[i+1],t=Math.max(-.6,Math.min(1,(y-a[0])/(b[0]-a[0])));return[a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]},
// 몸통 겉면의 점. a는 둘레 각도(앞이 0), off는 겉으로 나온 두께
surf=(y,a,off=0,fl=0)=>{const [x,z]=prof(y);return[pw(Math.sin(a),2.25)*(x+off+fl),y,pw(Math.cos(a),2.25)*(z+off+fl*.92)]},
// 앞면에서 가로 x에 해당하는 각도
aX=(y,x,off,fl)=>{const r=prof(y)[0]+(off||0)+(fl||0),t=Math.max(-.98,Math.min(.98,x/r));return Math.asin(Math.sign(t)*Math.pow(Math.abs(t),2.25/2))},
// 몸통을 감싸는 겉감. Y는 높이 목록(위에서 아래로), fl(y)은 퍼지는 정도, a0~a1은 앞이 열린 옷의 각도. 가장자리는 안으로 말아 도톰해 보입니다
wrap=(Y,off,o={})=>{const n=o.n||20,A=o.arc,fl=o.fl||(()=>0),L=Y.length;grid(n,L+1,(u,v)=>{const ed=v===0||v===L+1,y=Y[Math.max(0,Math.min(L-1,v-1))],a=A?A[0]+(A[1]-A[0])*u/n:u/n*6.2832,ins=ed||A&&(u===0||u===n)?.008:0,ww=o.wave?o.wave(a,y,u)*(fl(y)+.02):0,q=surf(y,a,off-ins+ww,fl(y)),dy=o.dy?o.dy(a,v):0;return[q[0],q[1]+dy,q[2],ed?.8:1]},{wrap:!A,out:P=>[0,P[1],0],J:o.skirt?jS:jT,sh:shT,...o})},
shT=(x,y,z)=>{if(HDQ)return 1;const d=Math.hypot(x,z*1.1);return(1-.3*ss(.5,.56,y)*ss(.1,.04,d))*(1-.13*ss(.05,.118,Math.abs(x))*ss(.33,.45,y)*(y<.52?1:0))*(1-.1*ss(.3,.26,y)*0)},
// 앞면에 붙는 조각. x0(t), x1(t)는 높이에 따라 달라지는 왼쪽과 오른쪽 끝
front=(y0,y1,x0,x1,off,o={})=>{const nv=o.nv||4,nu=o.nu||4,fl=o.fl||(()=>0),B=o.back?3.1416:0;grid(nu+2,nv+2,(u,v)=>{const eu=u===0||u===nu+2,ev=v===0||v===nv+2,t=Math.max(0,Math.min(1,(v-1)/nv)),s=Math.max(0,Math.min(1,(u-1)/nu)),y=y0+(y1-y0)*t,X0=typeof x0==='function'?x0(t):x0,X1=typeof x1==='function'?x1(t):x1,x=X0+(X1-X0)*s,yy=o.yy?o.yy(s,y):y,q=surf(yy,aX(yy,x,off,fl(yy)),off-(eu||ev?o.th||.006:0),fl(yy));return[q[0]*(B?-1:1),q[1],B?-q[2]:q[2],eu||ev?.82:1]},{wrap:0,out:P=>[0,P[1],0],J:o.skirt?jS:jT,...o})},
// 앞면 위의 작은 단추나 무늬
dot=(x,y,r,off,o={})=>{const fl=o.fl||0,q=surf(y,aX(y,x,off,fl)+(o.back?3.1416:0),off,fl);blob(q[0],y,q[2],r*(o.kx||1),r*(o.ky||1),r*.5,{n:6,h:4,J:o.skirt?jS:jT,...o})},
both=f=>{f(1);f(-1)},T0=[.56,.545,.525,.5,.465,.42,.38,.34,.312,.294,.283],TS=[.556,.54,.522,.5,.465,.42,.37,.345],
sk=(y0,r0,y1,p=1)=>y=>y>=y0?0:r0*Math.pow((y0-y)/(y0-y1),p),
// 소매: [x, 반지름]을 위아래로 조금 늘어뜨립니다
slv=(s,R,o={})=>tubeX(s,R.map(([x,r,k])=>[x,r,r*.96,-(r-.036)*.12,k]),o.n||11,{sh:(x,y)=>1-.2*ss(.5,.455,y)*ss(.19,.09,Math.abs(x)),...o}),
LONG=[[.05,.028,.8],[.072,.041,.92],[.1,.05],[.14,.0535],[.18,.056],[.22,.0595],[.25,.0615],[.274,.059],[.286,.048,.86],[.2895,.0455,.86],[.292,.0475],[.308,.0475],[.3115,.037,.7]],
leg=(s,R,o={})=>tubeY(R.map(([y,r,k,dx,dz])=>[y,r,r*(o.kz||1.04),s*(.064+(.265-y)*.022+(dx||0)),dz||0,k]),o.n||11,{J:jL(s),e:2.1,sh:(x,y)=>1-.22*ss(.12,.24,y)*ss(.062,.02,Math.abs(x)),...o}),
hips=(o={})=>tubeY([[.312,.095,.082],[.305,.105,.092],[.28,.113,.098],[.25,.117,.102],[.235,.11,.097],[.222,.085,.078,0,0,.85],[.216,.04,.04,0,0,.7],[.2155,.001,.001,0,0,.6]].map(r=>o.q?[.25+(r[0]-.2155)*.64,r[1]*.9,r[2]*.35,...r.slice(3)]:r),18,{J:(x,y)=>[0,x>0?8:16,1-.35*ss(.25,.2,y)*ss(.01,.06,Math.abs(x))],...o}),
// 신발: 발목에서 바깥으로 조금 벌어집니다
foot=(s,R,n,o={})=>{const q=s*.2,cs=Math.cos(q),sn=Math.sin(q),cx=s*.069;grid(n,R.length-1,(u,v)=>{const r=R[v],a=u/n*6.2832,x=pw(Math.sin(a),2.3)*r[1]*(1+.1*Math.cos(a)),z=(r[3]||0)+pw(Math.cos(a),2.15)*r[2];return[cx+x*cs+z*sn,r[0]+(r[4]||0)*Math.cos(a),z*cs-x*sn,r[5]]},{out:A=>[cx+sn*.03,A[1],.03],J:jF(s),...o})},
onF=(s,x,y,z)=>{const q=s*.2;return[s*.069+x*Math.cos(q)+z*Math.sin(q),y,z*Math.cos(q)-x*Math.sin(q)]},
SOLE=[[.0,.03,.06,.028],[.002,.05,.083,.028],[.01,.056,.09,.029],[.02,.056,.09,.029],[.024,.051,.084,.029]],
UPPER=[[.02,.05,.083,.029],[.034,.0535,.085,.028],[.05,.053,.078,.023],[.066,.05,.063,.012],[.083,.046,.05,.002],[.1,.0445,.046,-.002],[.106,.043,.0445,-.002],[.107,.037,.038,-.002,0,.6]],
WHITE=0xfbf8f2,
shoe=(s,up)=>{foot(s,SOLE,14,{m:1,c:WHITE});foot(s,UPPER,14,up);
// 흰 앞코, 발등을 덮는 혀, 도톰한 끈 세 줄, 발목 둘레의 도톰한 테
const q=s*.2,cs=Math.cos(q),sn=Math.sin(q),T=(x,z)=>{let y=.1;for(let i=0;i<UPPER.length-1;i++){const r=UPPER[i+1],f=Math.pow(Math.abs(x)/r[1],2.3)+Math.pow(Math.max(0,z-(r[3]||0))/r[2],2.15);if(f>1){const p=UPPER[i],g=Math.pow(Math.abs(x)/p[1],2.3)+Math.pow(Math.max(0,z-(p[3]||0))/p[2],2.15),k=g<1?(1-g)/(f-g):0;return p[0]+(r[0]-p[0])*k}y=r[0]}return y},
on=(x,z,h)=>onF(s,x,T(x,z)+h,z),O=()=>[s*.069+sn*.05,.02,.05*cs];
grid(12,6,(u,v)=>{const a=u/12*6.2832,r=v/6,x=Math.sin(a)*r*.037,z=.0925+Math.cos(a)*r*(Math.cos(a)>0?.0165:.019);return[...on(x,z,v===6?-.004:.0016+.0045*Math.sqrt(1-r*r*.95)),1]},{m:1,c:WHITE,J:jF(s),out:O});
for(const [z,w] of[[.066,.03],[.0535,.028],[.0415,.025]])grid(8,8,(u,v)=>{const t=v/8*2-1,a=u/8*6.2832,x=t*w,r=.0046*Math.pow(Math.max(.02,1-Math.pow(Math.abs(t),6)),.5);return[...on(x,z+Math.sin(a)*r,.0035+Math.cos(a)*r),1]},{m:1,c:WHITE,J:jF(s),out:P=>{const X=(P[0]-s*.069)*cs-P[2]*sn;return on(X,z,.0035)}});
blob(...onF(s,0,.108,.0385),.021,.0135,.0075,{...up,J:jF(s),n:8,h:5});grid(14,6,(u,v)=>{const a=u/14*6.2832,b=v/6*6.2832,X=Math.sin(a)*(.0415+Math.cos(b)*.0045),Z=Math.cos(a)*(.0425+Math.cos(b)*.0045)-.002;return[...onF(s,X,.1035+Math.sin(b)*.0045+Math.max(0,-Math.cos(a))*.004,Z),1]},{...up,J:jF(s),out:P=>{const X=(P[0]-s*.069)*cs-P[2]*sn,Z=(P[0]-s*.069)*sn+P[2]*cs+.002,l=Math.hypot(X,Z)||1;return onF(s,X/l*.0415,.1035,Z/l*.0425)}})},
fC=sk(.35,.05,.19,.8),
bow=(x,y,z,k,o)=>{both(s=>{blob(x+s*.026*k,y+.002*k,z,.024*k,.017*k,.01*k,{...o,J:j2,n:7,h:5,r:s*.28});blob(x+s*.016*k,y-.027*k,z-.002,.009*k,.02*k,.006*k,{...o,J:j2,n:6,h:4,r:s*.45})});blob(x,y,z+.006*k,.0095*k,.0095*k,.009*k,{...o,J:j2,n:6,h:4})},
// 보송한 털 테두리: 점을 잇는 도톰한 띠. 처음과 끝이 가까우면 고리로 잇습니다
fur=(pts,r,o)=>{const n=pts.length,cl=Math.hypot(...[0,1,2].map(k=>pts[0][k]-pts[n-1][k]))<.09,m=(cl?n:n-1)*2,at=t=>{const i=Math.floor(t),f=t-i,g=k=>cl?pts[(k+n)%n]:pts[Math.max(0,Math.min(n-1,k))],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return[0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f))},Q=Array.from({length:cl?m:m+1},(_,i)=>at(i/2)),L=Q.length,F=Q.map((q,i)=>{const a=Q[cl?(i+L-1)%L:Math.max(0,i-1)],b=Q[cl?(i+1)%L:Math.min(L-1,i+1)],t=[0,1,2].map(k=>b[k]-a[k]),l=Math.hypot(...t)||1;t.forEach((v,k)=>t[k]=v/l);let u=Math.abs(t[1])>.7?[1,0,0]:[0,1,0];const e=u[0]*t[0]+u[1]*t[1]+u[2]*t[2];u=u.map((v,k)=>v-t[k]*e);const h=Math.hypot(...u);u=u.map(v=>v/h);return[u,[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]]]});
const C=pts.reduce((a,p)=>a.map((v,k)=>v+p[k]/n),[0,0,0]);grid(8,cl?L:L-1,(u,v)=>{const q=Q[v%L],[x,y]=F[v%L],a=u/8*6.2832,end=!cl&&(v===0||v===L-1)?.35:1,k=r*(1+.1*Math.sin(v*1.9+u*2.4))*end;return[0,1,2].map(i=>q[i]+(x[i]*Math.cos(a)+y[i]*Math.sin(a))*k)},{out:P=>{let b=Q[0],d=9;for(const q of Q){const e=Math.hypot(q[0]-P[0],q[1]-P[1],q[2]-P[2]);if(e<d){d=e;b=q}}return b},sh:(x,y,z,u,v)=>1-.05*((u+v)%2),...o})},
pleat=k=>(a,y,u)=>(u%2?1:-1)*k*ss(.3,.24,y),soft=(n,k)=>(a,y)=>Math.cos(a*n+.5)*k;
const R7=[0xe8505b,0xf59a3c,0xf9d648,0x62b957,0x4a90d9,0x8a5cc0],
PARTS={
Hand(){both(s=>{const J=jH(s),o={m:3,J,c:0xc8c8c8};blob(s*.344,.498,-.002,.05,.044,.046,{...o,n:12,h:8});
// 엄지와 살짝 쥔 손가락 마디
blob(s*.342,.506,.0405,.029,.0165,.0165,{...o,n:8,h:5,r:s*.34});for(const [z,y] of[[.0235,.498],[.002,.495],[-.02,.497]])blob(s*.378,y,z,.0185,.031,.0145,{...o,n:8,h:5,sh:()=>.985})})},
Arm(){both(s=>tubeX(s,[[.06,.028,0,0,.75],[.09,.035,0,0,.85],[.15,.0355],[.21,.034],[.27,.032],[.315,.029]],9,{m:3}))},
Long(){both(s=>slv(s,LONG))},
Cuff(){both(s=>slv(s,[[.283,.046,.8],[.2855,.0512],[.307,.0518],[.3135,.049],[.3145,.036,.7]]))},
Short(){both(s=>slv(s,[[.05,.028,.8],[.072,.041],[.1,.05],[.135,.054],[.165,.0565],[.18,.0565],[.1845,.053],[.18,.04,.65]]))},
Wide(){both(s=>slv(s,[[.05,.028,.8],[.072,.041],[.1,.049],[.15,.053],[.2,.06],[.25,.07],[.29,.079],[.305,.08],[.309,.076],[.3,.06,.55],[.27,.04,.45]],{n:12}))},
Puff(){both(s=>{const R=[[.05,.03,.8]];for(let i=0;i<4;i++){const x=.072+i*.057;R.push([x,.043,.84],[x+.014,.056],[x+.0285,.06],[x+.043,.056])}R.push([.3,.042,.84],[.311,.041],[.312,.034,.7]);slv(s,R)})},
Rain(){both(s=>R7.forEach((c,i)=>{const a=.055+i*.0425,r=x=>x<.1?.03+(x-.05)*.38:.05+Math.sin((x-.1)*14)*.007;slv(s,[[a,r(a)-.003,.9],[a+.006,r(a+.006)],[a+.036,r(a+.036)],[a+.0425,r(a+.0425)-.003,.9]],{m:1,c})}))},
SBand(){both(s=>slv(s,[[.135,.049,.9],[.137,.0545],[.172,.0555],[.174,.05,.9]]))},
Fur(){both(s=>{const P=[];for(let i=0;i<8;i++){const a=i*.785;P.push([s*.296,.5+Math.cos(a)*.036,Math.sin(a)*.036])}fur(P,.021,{m:0,c:0xfdfaf4,J:jA(s)})})},
Leg(){both(s=>leg(s,[[.25,.045,.8],[.2,.045,.9],[.16,.0425],[.12,.041],[.09,.0405],[.06,.039]],{m:3,n:10}))},
Sock(){both(s=>leg(s,[[.142,.039,.85],[.1405,.0455],[.128,.0465],[.124,.0435,.92],[.1,.0435],[.07,.042]],{m:0,c:WHITE,n:10}))},
Pants(){hips({q:.97});both(s=>leg(s,[[.318,.046,.9,-.008],[.31,.0565,1,-.008],[.29,.063,1,-.006],[.26,.0635,1,-.003],[.235,.0625],[.21,.0605],[.18,.059],[.15,.057],[.11,.0565],[.09,.057],[.083,.0555],[.082,.045,.6]],{kz:1.36,n:14}))},
Hem(){both(s=>leg(s,[[.11,.053,.85],[.109,.0605],[.085,.061],[.08,.058],[.079,.046,.6]]))},
Jog(){hips({q:.97});both(s=>leg(s,[[.318,.046,.9,-.008],[.31,.0565,1,-.008],[.29,.063,1,-.006],[.26,.0635,1,-.003],[.235,.0625],[.2,.062],[.15,.0615],[.122,.0605],[.106,.054,.9],[.1,.0475,.85],[.097,.0485],[.082,.0485],[.08,.04,.6]],{kz:1.3,n:14}))},
Shorts(){hips({q:.97});both(s=>leg(s,[[.318,.046,.9,-.008],[.31,.0565,1,-.008],[.29,.063,1,-.006],[.26,.0645,1,-.003],[.235,.065],[.21,.0655],[.1915,.066,.9],[.189,.068],[.172,.0685],[.168,.066],[.169,.05,.6]],{kz:1.36,n:14}))},
Shoe(){both(s=>shoe(s,{m:255}))},
Dark(){both(s=>{foot(s,SOLE,14,{m:1,c:0x4a3226});foot(s,UPPER.map((r,i)=>i>4?[r[0]-.012*(i-4),r[1]-.001,r[2]-.001,...r.slice(3)]:r),14,{m:0,c:0x6b4633});grid(8,16,(u,v)=>{const t=v/16*2-1,a=u/8*6.2832,x=Math.sin(t*1.5)*.0385,z=.083-.045*t*t,f=Math.pow(Math.abs(x)/.0535,2.3)+Math.pow(Math.max(0,z-.02)/.082,2.15),y=.045+.05*Math.sqrt(Math.max(0,1-f));return[...onF(s,x+Math.sin(a)*.0035,y+Math.cos(a)*.0035,z),1]},{m:0,c:0x7a5340,J:jF(s),out:()=>onF(s,0,.0,.04)})})},
Rubber(){both(s=>{foot(s,SOLE,14,{m:1,c:0x6a5a4c});foot(s,UPPER.slice(0,5),14,{});leg(s,[[.155,.046,.6],[.157,.056],[.15,.0575],[.138,.0565],[.134,.053,.9],[.11,.051],[.08,.0495],[.06,.049]],{n:12})})},
Pleat(){wrap([.335,.325,.315,.28,.24,.2,.188],.003,{n:36,fl:sk(.325,.062,.19,.85),skirt:1,wave:pleat(.1)})},
Mini(){wrap([.29,.283,.27,.24,.21,.185,.176],-.004,{n:36,fl:sk(.285,.058,.178,.85),skirt:1,wave:pleat(.1)})},
Tee(){wrap(T0,0,{dy:(a,v)=>v<5?-.022*Math.pow(Math.max(0,Math.cos(a)),2.4)*(1-v*.19):0})},
Stripe(){for(const y of[.47,.41,.35])wrap([y+.011,y-.011],.0035,{n:18})},
Hood(){
// 목 뒤로 젖힌 모자: 뒤가 높고 앞에서 만나는 도톰한 고리
grid(20,7,(u,v)=>{const a=u/20*6.2832,t=v/7*6.2832,f=Math.cos(a),b=(1-f)/2,R=.072+b*.012,r=.0215+b*.0155,y=.534+b*.006-.03*Math.pow(Math.max(0,f),5);return[Math.sin(a)*(R*1.12+Math.cos(t)*r),y+Math.sin(t)*r*(.8+b*.35),f*(R*.93+Math.cos(t)*r)-.004,.9+.1*Math.cos(t-.6)]},{J:j2,out:P=>{const l=Math.hypot(P[0]/1.12,P[2])||1;return[P[0]/l*.08,.535,P[2]/l*.075]}})},
Pocket(){front(.386,.322,t=>-.044-.028*ss(.15,.75,t),t=>.044+.028*ss(.15,.75,t),.0065,{nu:5,nv:5,sh:()=>.985})},
Strings(){both(s=>{const Y=[.522,.515,.5,.48,.46,.44,.425,.421,.419,.405,.402];grid(7,Y.length-1,(u,v)=>{const y=Y[v],a=u/7*6.2832,e=v===0||v===Y.length-1,r=e?.001:v>6?.0078:.0056,x=.03+(.522-y)*.05,q=surf(y,aX(y,s*x,.012),.0125);return[q[0]+Math.sin(a)*r,y,q[2]+Math.cos(a)*r]},{m:0,c:WHITE,J:j2,out:P=>{const q=surf(P[1],aX(P[1],P[0],.012),.0125);return[s*(.03+(.522-P[1])*.05),P[1],q[2]]}})})},
Rib(){wrap([.316,.312,.307,.286,.281,.276],.0045,{n:20,sh:(x,y)=>y>.309?.93:.985});},
Bib(){front(.465,.31,t=>-.066-.02*t,t=>.066+.02*t,.0055,{nu:6,nv:5});wrap([.325,.315,.3],.0045,{});both(s=>{front(.545,.455,t=>s*(.063-.006*t)-.0125,t=>s*(.063-.006*t)+.0125,.006,{nu:2,nv:5});front(.545,.315,t=>s*(.058-.02*t)-.0125,t=>s*(.058-.02*t)+.0125,.005,{nu:2,nv:6,back:1});dot(s*.056,.457,.0105,.012,{m:1,c:0xe2b04a})});front(.405,.345,-.038,.038,.0105,{nu:3,nv:3,sh:()=>.95})},
Jacket(){wrap([.535,.522,.5,.465,.42,.38,.34,.31,.288,.275,.268],.0075,{arc:[.02,6.263],n:22});front(.44,.27,-.0015,.0035,.0062,{nu:1,nv:5,sh:()=>.7})},
Shirt(){front(.548,.395,t=>-.034*(1-t)-.003,t=>.034*(1-t)+.003,.0095,{m:0,c:WHITE,nu:4,nv:5});both(s=>front(.557,.518,t=>s>0?.002:-.05+.012*t,t=>s>0?.05-.012*t:-.002,.0125,{m:0,c:WHITE,nu:3,nv:2,yy:(u,y)=>y-.014*(s>0?1-u:u)+.006}))},
Tie(){const q=surf(.512,0,.014);blob(0,.512,q[2],.0125,.011,.009,{J:j2,n:7,h:4});front(.505,.4,t=>-.008-.011*Math.min(1,t*1.5)*(t>.85?(1-t)/.15:1),t=>.008+.011*Math.min(1,t*1.5)*(t>.85?(1-t)/.15:1),.0135,{nu:2,nv:7})},
Lapel(){both(s=>front(.54,.4,t=>s>0?.034*(1-t)+.002:-(.034*(1-t)+.002+.03*Math.sin(Math.min(1,t*1.15+.15)*3.1416)),t=>s>0?.034*(1-t)+.002+.03*Math.sin(Math.min(1,t*1.15+.15)*3.1416):-(.034*(1-t)+.002),.0125,{nu:2,nv:6,sh:()=>.95}))},
Button(){for(const y of[.382,.338,.296])dot(.011,y,.0075,.0095,{m:0,c:0xd9a441})},
Kerchief(){front(.455,.432,-.078,-.048,.0125,{m:0,c:WHITE,nu:2,nv:1})},
Ribbon(){const q=surf(.508,0,.02);bow(0,.508,q[2],1.25,{})},
Puffer(){const Y=[],F={};let y=.548;const R=[[.556,.006]];for(let i=0;i<5;i++){const t=.535-i*.057;R.push([t,.006],[t-.012,.019],[t-.0285,.024],[t-.045,.019])}R.push([.25,.006]);const M=new Map(R.map(([a,b])=>[a,b]));wrap(R.map(r=>r[0]),.0,{fl:y=>M.get(y)??.01,sh:(x,y)=>shT(x,y,0)*(.82+.18*Math.min(1,(M.get(y)??.02)/.019))})},
Zip(){front(.535,.255,-.005,.005,.0135,{m:0,c:0xe9ecef,nu:1,nv:8,fl:y=>.012})},
Coat(){const fl=sk(.34,.036,.14);wrap([.54,.522,.5,.465,.42,.37,.32,.28,.235,.19,.15,.14],.0085,{fl,skirt:1,n:22})},
CoatLine(){front(.5,.142,-.004,.004,.011,{m:0,c:0xb89a6a,nu:1,nv:8,fl:sk(.34,.036,.14),skirt:1})},
Double(){for(const y of[.43,.38,.33])for(const s of[-1,1])dot(s*.032,y,.0085,.012,{m:0,c:0xd9a441,fl:sk(.34,.036,.14)(y)})},
Belt(){wrap([.345,.34,.32,.315],.0135,{n:20});front(.35,.31,-.02,.02,.019,{m:1,c:0xe0b85a,nu:2,nv:2})},
Snap(){for(const y of[.47,.41,.35,.29,.23])dot(0,y,.0075,.013,{m:0,c:WHITE,fl:sk(.34,.036,.14)(y),skirt:1})},
RainPk(){both(s=>front(.3,.235,s*.062-.028,s*.062+.028,.016,{nu:2,nv:2,fl:sk(.34,.036,.14),skirt:1,sh:()=>.94}))},
FurHem(){const P=[];for(let i=0;i<22;i++){const a=i/22*6.2832,q=surf(.145,a,.012,.036);P.push(q)}fur(P,.02,{m:0,c:0xfdfaf4,J:jS})},
FurLine(){const P=[];for(let i=0;i<14;i++){const a=i/14*6.2832;P.push([Math.sin(a)*.074,.532-.016*Math.max(0,Math.cos(a)),Math.cos(a)*.07])}for(let i=0;i<9;i++){const y=.48-i*.041,q=surf(y,0,.012,sk(.34,.036,.14)(y));P.push(q)}fur(P,.0215,{m:0,c:0xfdfaf4,J:jS})},
Santa(){wrap([.54,.522,.5,.465,.42,.37,.32,.28,.24,.215],.0085,{fl:sk(.34,.022,.2),skirt:1});const P=[],Q=[];for(let i=0;i<20;i++)P.push(surf(.215,i/20*6.2832,.01,.022));for(let i=0;i<12;i++){const a=i/12*6.2832;Q.push([Math.sin(a)*.072,.53,Math.cos(a)*.068])}for(let i=0;i<5;i++)Q.push(surf(.49-i*.03,0,.014));fur(P,.02,{m:1,c:0xfdfaf4,J:jS});fur(Q,.0195,{m:1,c:0xfdfaf4,J:j2});wrap([.345,.34,.315,.31],.0145,{m:1,c:0x33292a});front(.35,.305,-.024,.024,.0195,{m:1,c:0xf0c23c,nu:2,nv:2})},
Track(){front(.54,.255,-.004,.004,.006,{m:1,c:WHITE,nu:1,nv:7});both(s=>front(.535,.255,t=>s*(.05+.03*t)-.008,t=>s*(.05+.03*t)+.008,.0055,{nu:1,nv:7}));wrap([.557,.55,.528],.008,{n:16})},
LegLine(){both(s=>leg(s,[[.24,.01],[.19,.01],[.14,.01],[.1,.01]].map(([y,r])=>[y,r,1,.0525+(y<.2?.0008:0)]),{n:6,kz:1.3}))},
Seven(){for(const b of[0,1]){front(.43,.41,-.032,.032,.006,{nu:3,nv:1,back:b});front(.414,.325,t=>.012-.03*t,t=>.032-.03*t,.006,{nu:2,nv:4,back:b})}},
Dots(){for(let i=0;i<22;i++){const a=i*2.4,y=.5-(i/22)*.22,q=surf(y,a,.002);blob(q[0],y,q[2],.0095*(Math.abs(Math.cos(a))*.6+.4),.0095,.0095*(Math.abs(Math.sin(a))*.6+.4),{m:0,c:WHITE,n:6,h:4})}},
Btn(){for(const y of[.47,.41,.35,.29])dot(0,y,.0072,.005,{m:0,c:WHITE})},
Peter(){const n=14;both(s=>grid(n,5,(u,v)=>{const t=u/n,a=s*(.06+t*2.95),ed=Math.sin(Math.min(1,t*5+.18)*1.5708)*(t>.9?1-(t-.9)*4:1),w=v/5,d=w*.05*ed,y=.557-d*.78-.006,r=.041+d*1.05,h=.006*Math.sin(Math.min(1,w*1.25)*3.1416*.55)+.004;const q=surf(y,a,.006+h*(v===5?.1:1));return[q[0],y,q[2],v===5?.85:1]},{wrap:0,J:j2,m:0,c:WHITE,out:P=>[0,P[1]-.05,0]}))},
Knit(){wrap([.455,.45,.38,.375],.0035,{n:20});const c=WHITE;for(let i=0;i<13;i++){const a=i/13*6.2832,q=surf(.4145,a,.005);blob(q[0],q[1],q[2],.013,.016,.013,{m:1,c,n:4,h:2})}},
Flower(){for(let i=0;i<15;i++){const a=i*2.4,y=.5-(i/15)*.21,q=surf(y,a,.003),tx=Math.cos(a),tz=-Math.sin(a);for(let j=0;j<5;j++){const b=j*1.2566;blob(q[0]+tx*Math.cos(b)*.0115,y+Math.sin(b)*.0115,q[2]+tz*Math.cos(b)*.0115,.008,.008,.008,{m:0,c:WHITE,n:5,h:3})}blob(q[0]*1.02,y,q[2]*1.02,.0068,.0068,.0068,{m:1,c:0xf5c542,n:5,h:3})}},
Open(){front(.55,.47,t=>-.034*(1-t),t=>.034*(1-t),.004,{m:3,nu:3,nv:3});both(s=>front(.552,.47,t=>s>0?.03*(1-t):-(.03*(1-t)+.03),t=>s>0?.03*(1-t)+.03:-.03*(1-t),.009,{nu:2,nv:4,sh:()=>.94}))},
Gown(){wrap(TS,.001,{});wrap([.37,.355,.33,.28,.22,.16,.1,.05,.03],.003,{n:28,fl:sk(.355,.145,.03,.72),skirt:1,wave:soft(9,.11)})},
Frill(){for(const [h,n] of[[.18,22],[.05,28]]){const y=h,f=sk(.355,.145,.03,.72);wrap([y+.026,y+.02,y-.008,y-.022],.0125,{n:n*2,fl:f,skirt:1,wave:(a,y,u)=>Math.cos(a*9+.5)*.11+(u%2?1:-1)*(y<h?.045:.02),m:0,c:WHITE})}},
Sash(){wrap([.378,.373,.35,.345],.0075,{n:20});const y=.36,q=surf(y,3.1416,.018);both(s=>{blob(s*.034,y+.006,q[2],.034,.024,.014,{n:8,h:5,r:s*.3});blob(s*.02,y-.05,q[2]-.006,.013,.042,.008,{n:6,h:5,r:s*.25,J:jS})});blob(0,y,q[2]-.006,.013,.013,.011,{n:6,h:4})},
Frock(){wrap(TS,.001,{});wrap([.37,.355,.34,.3,.255,.215,.19,.184],.003,{n:26,fl:sk(.355,.082,.185,.8),skirt:1,wave:soft(8,.07)})},
Plaid(){const st=(x,p,o,w)=>{const d=Math.abs(((x-o)%p+p*1.5)%p-p/2);return 1-ss(w*.7,w*1.3,d)},K=(k=1)=>(u,v)=>{if(!HDQ){const r=Math.round(200*(u%4===0?.7:u%4===2?.9:1)*(v%3===1?.8:1));return r<<16|r<<8|r}
// 굵은 줄, 그 사이의 가는 줄, 밝은 실선
const d=1-.27*st(u,4,0,.62),e=1-.27*st(v,3,1,.5),t=1-.16*st(u,4,2,.16)-.0,f=1-.16*st(v,3,2.5,.12),l=.5*Math.max(st(u,4,1.05,.055),st(v,3,1.72,.045)),g=d*e*t*f,r=200*g+(255-200*g)*l,w=200*g+(215-200*g)*l;return Math.round(Math.min(255,r))<<16|Math.round(w)<<8|Math.round(w)};
wrap([.5,.49,.47,.45,.43,.41,.39,.37,.35],.004,{n:40,hu:5,hv:5,c:K(),dy:(a,v)=>v<2?-.02*Math.pow(Math.max(0,Math.cos(a)),2)-(v<2?.02*Math.pow(Math.max(0,-Math.cos(a)),2):0):0});both(s=>{for(const back of[0,1])front(.548,.47,t=>s*(.05+.008*t)-.016,t=>s*(.05+.008*t)+.016,.006,{nu:2,nv:4,back,sh:()=>.94})});wrap([.366,.36,.345,.34],.0065,{n:20,sh:()=>.86});
wrap([.35,.335,.315,.295,.275,.255,.235,.215,.197,.19],.0045,{n:48,hu:5,hv:6,c:K(),fl:sk(.35,.084,.19,.8),skirt:1,wave:soft(8,.06)})},
Apron(){front(.47,.36,t=>-.05-.008*t,t=>.05+.008*t,.0075,{m:0,c:WHITE,nu:4,nv:3});wrap([.366,.36,.345,.34],.0095,{m:0,c:WHITE,n:18});const f=sk(.355,.082,.185,.8);front(.352,.2,t=>-.06-.045*Math.sqrt(t),t=>.06+.045*Math.sqrt(t),.01,{m:0,c:WHITE,nu:8,nv:6,fl:f,skirt:1});both(s=>front(.548,.46,t=>s*.045-.011,t=>s*.045+.011,.0075,{m:0,c:WHITE,nu:1,nv:4}))},
Gi(){wrap([.545,.525,.5,.465,.42,.37,.32,.28,.24,.212,.205],.0065,{m:0,c:WHITE,fl:sk(.33,.02,.2),skirt:1});front(.548,.47,t=>-.03*(1-t),t=>.03*(1-t),.0072,{m:3,nu:3,nv:3})},
GiNeck(){both(s=>front(.552,s>0?.375:.43,t=>s*(.036-(s>0?.075:.036)*t)-.0115,t=>s*(.036-(s>0?.075:.036)*t)+.0115,s>0?.0145:.011,{nu:2,nv:7}))},
Obi(){wrap([.352,.346,.314,.308],.0135,{n:20});const q=surf(.33,0,.02);blob(0,.33,q[2],.02,.017,.012,{n:7,h:5});both(s=>blob(s*.019,.292,q[2]+.001,.0105,.036,.007,{n:6,h:5,r:s*.3,J:jS}))},
Suit1(){wrap([.556,.54,.522,.5,.465,.42,.37,.32,.28,.24,.21,.198],.009,{fl:y=>.02*Math.sin(Math.max(0,Math.min(1,(.5-y)/.3))*3.1416)})},
Belly(){const fl=y=>.02*Math.sin(Math.max(0,Math.min(1,(.5-y)/.3))*3.1416);front(.46,.215,t=>-.07*Math.sqrt(Math.max(.02,Math.sin((t*.9+.05)*3.1416))),t=>.07*Math.sqrt(Math.max(.02,Math.sin((t*.9+.05)*3.1416))),.0125,{nu:6,nv:8,fl});for(const y of[.4,.345,.29])front(y+.002,y-.002,-.05,.05,.0145,{nu:4,nv:1,fl,m:1,c:0xd9c98a})},
Spike(){for(const [y,r] of[[.51,.018],[.45,.022],[.385,.024],[.32,.022]]){const q=surf(y,3.1416,.02);blob(0,y,q[2],.009,r,r*1.35,{n:6,h:4})}},
Tail(){for(const [y,z,r] of[[.26,-.12,.05],[.23,-.165,.042],[.205,-.21,.033],[.195,-.25,.024],[.2,-.285,.016]])blob(0,y,z,r,r,r*1.1,{n:9,h:6,J:()=>[0,0,1]})},
Bee(){const fl=y=>.02*Math.sin(Math.max(0,Math.min(1,(.5-y)/.3))*3.1416);for(const y of[.45,.375,.3,.235])wrap([y+.017,y-.017],.0125,{fl,m:1,c:0x33292a,n:20})},
Wing(){both(s=>{blob(s*.085,.5,-.125,.078,.042,.007,{m:0,c:0xeaf7fb,J:j2,n:10,h:6,r:s*.5});blob(s*.068,.425,-.12,.054,.03,.006,{m:0,c:0xdff1f8,J:j2,n:9,h:5,r:-s*.35})})},
Space(){front(.44,.35,-.05,.05,.034,{m:1,c:0xdfe4ea,nu:3,nv:3,th:.02});[[-.026,0xe8505b],[0,0x62b957],[.026,0x4a90d9]].forEach(([x,c])=>dot(x,.405,.0095,.037,{m:1,c}));front(.383,.365,-.032,.032,.038,{m:1,c:0x33404d,nu:2,nv:1});blob(0,.43,-.155,.085,.095,.05,{m:1,c:0xe9edf2,J:j2,n:12,h:8});wrap([.557,.55,.53,.525],.026,{m:1,c:0xc3ccd3,n:16})},
Denim(){for(const s of[-1,1])front(.452,.405,s*.058-.022,s*.058+.022,.0125,{m:1,c:0x4a73a8,nu:2,nv:2});for(const s of[-1,1])dot(s*.058,.437,.006,.0175,{m:1,c:0xe2b04a});for(const y of[.4,.35,.3])dot(.01,y,.0065,.01,{m:1,c:0xe2b04a});wrap([.262,.256,.246,.242],.0105,{m:1,c:0x4a73a8})},
Tutu(){wrap([.497,.48,.45,.41,.37,.33,.29,.255],.002,{dy:(a,v)=>v<2?-.018*Math.pow(Math.max(0,Math.cos(a)),2):0});both(s=>front(.55,.47,t=>s*(.055+.004*t)-.007,t=>s*(.055+.004*t)+.007,.005,{nu:1,nv:4}));wrap([.557,.545,.525,.5,.47],-.001,{m:3})},
Net(){for(const [y,r,k] of[[.302,.088,1],[.288,.098,.96],[.274,.09,.92]])grid(44,3,(u,v)=>{const a=u/44*6.2832,t=v/3,z=(u%2?1:-1)*.01*t,q=surf(.3,a,.002,r*t);return[q[0],y+z-.03*t*t+.01*t,q[2],k]},{m:255,J:(x,y)=>[0,0,1],out:P=>[P[0],P[1]-1,P[2]]})},
Tights(){hips({m:1,c:0xfbe3e6});both(s=>{leg(s,[[.25,.045],[.2,.0455],[.15,.0425],[.1,.041],[.05,.039]],{m:1,c:0xfbe3e6});foot(s,[[.0,.03,.05,.02],[.004,.042,.07,.022],[.022,.044,.072,.022],[.045,.042,.06,.016],[.062,.036,.045,.006],[.066,.03,.03,0]],12,{m:255})})},
Vest(){wrap([.535,.522,.5,.465,.42,.37,.32,.285,.262,.255],.011,{m:0,c:0xb98a5a,arc:[.3,5.983],n:20});const o={m:1,c:0xfdf6e8};for(const s of[-1,1])fur(Array.from({length:7},(_,i)=>surf(.53-i*.045,s*.3,.013)),.0155,o);fur(Array.from({length:9},(_,i)=>{const a=.75+i*.6;return[Math.sin(a)*.074,.54,Math.cos(a)*.07]}),.018,o);fur(Array.from({length:12},(_,i)=>surf(.258,.34+i*.51,.013)),.0165,o);both(s=>fur(Array.from({length:8},(_,i)=>{const a=i*.7854;return[s*.1,.497+Math.cos(a)*.047,Math.sin(a)*.047]}),.0135,{...o,J:jA(s)}))},
// ---------- 열 명의 옷에 쓰는 조각 ----------
CStrap(){const N=22;for(const b of[0,1])grid(N,3,(u,v)=>{const t=u/N,x=b?.066-.191*t:-.066+.191*t,y=.546-.288*t,e=v===0||v===3,w=(v-1.5)/1.5*.0105,q=surf(y+w*.55,aX(y+w*.55,(b?1:1)*x+w*.84,.012,fC(y)),(e?.01:.0165)+.009*ss(.25,.0,t),fC(y));return[b?-q[0]:q[0],q[1],b?-q[2]:q[2],e?.85:1]},{wrap:0,m:0,c:0xf4ecd8,out:P=>[0,P[1],0],sh:()=>1})},
BStrap(){both(s=>{front(.55,.345,t=>s*(.056+.05*t*t)-.0145,t=>s*(.056+.05*t*t)+.0145,.0135,{m:0,c:0x2c3a5c,nu:3,nv:8});})},
Flare(){hips({q:1});both(s=>leg(s,[[.318,.046,.9,-.008],[.31,.0565,1,-.008],[.29,.063,1,-.006],[.26,.0635,1,-.003],[.235,.0625],[.2,.0625],[.16,.067],[.11,.075],[.06,.0815],[.036,.081],[.026,.076],[.027,.055,.55]],{kz:1.2,n:14}))},
Raglan(){both(s=>{slv(s,[[.05,.034,.85],[.072,.0455,.95],[.1,.0525],[.128,.054],[.13,.049,.9]],{});})},
Open2(){both(s=>front(.555,.5,t=>s>0?.0:-.042*(1-t)-.006,t=>s>0?.042*(1-t)+.006:0,.0115,{m:0,c:0xf3ead6,nu:3,nv:3}))},
Scout(){both(s=>{const q=surf(.53,s*.5,.014);blob(s*.03,.527,.058,.036,.015,.016,{J:j2,n:8,h:5,r:-s*.42});blob(s*.016,.478,.099,.012,.036,.008,{J:j2,n:7,h:5,r:s*.34})});blob(0,.505,.094,.013,.012,.011,{J:j2,n:7,h:4});for(let i=0;i<8;i++){const a=1.3+i*.5;blob(Math.sin(a)*.058,.545,Math.cos(a)*.055,.024,.014,.02,{J:j2,n:6,h:4})}},
Flap(){both(s=>{front(.452,.405,s*.052-.021,s*.052+.021,.0055,{nu:2,nv:2,sh:()=>.97});front(.457,.442,s*.052-.023,s*.052+.023,.0085,{nu:2,nv:1,sh:()=>.92})})},
Star(){const q=surf(.455,aX(.455,.045,.01),.008);for(let i=0;i<5;i++){const a=i*1.2566;blob(q[0]+Math.sin(a)*.0085,.455+Math.cos(a)*.0085,q[2],.0058,.0095,.004,{m:0,c:0xf3cf6a,J:j2,n:5,h:4,r:-a})}},
Sprout(){const q=surf(.375,0,.014);blob(0,.366,q[2],.003,.014,.003,{m:0,c:0xdff0b8,J:j2,n:5,h:3});both(s=>blob(s*.0125,.385,q[2],.0125,.007,.003,{m:0,c:0xdff0b8,J:j2,n:7,h:4,r:s*.45}))},
Daisy(){const q=surf(.462,aX(.462,.028,.006),.006);for(let i=0;i<5;i++){const a=i*1.2566;blob(q[0]+Math.sin(a)*.012,.462+Math.cos(a)*.012,q[2],.0095,.0095,.005,{m:0,c:WHITE,J:j2,n:6,h:4})}blob(q[0],.462,q[2]+.003,.007,.007,.005,{m:1,c:0xf3c860,J:j2,n:6,h:4})},
Mark(){const q=surf(.462,aX(.462,.05,.006),.006);for(let i=0;i<3;i++){const a=i*2.094+1.047;blob(q[0]+Math.sin(a)*.0055,.462+Math.cos(a)*.0055,q[2],.0095,.0018,.002,{m:0,c:0x3a3a40,J:j2,n:5,h:3,r:-a})}},
Wrist(){slv(1,[[.276,.032,.8],[.277,.0365],[.3,.0365],[.301,.032,.8]],{m:0,c:0x77706e});slv(-1,[[.276,.032,.8],[.277,.0365],[.3,.0365],[.301,.032,.8]],{m:0,c:0x3a3a40})},
SStripe(){both(s=>{for(const x of[.1,.155,.21])slv(s,[[x,.046,.95],[x+.002,.0545+(x>.2?.0045:x>.15?.0015:-.002)],[x+.024,.0555+(x>.2?.006:x>.15?.002:-.001)],[x+.026,.048,.95]],{m:0,c:0xb9cf9a})})},
// ---------- 한복, 망토, 갑옷 ----------
Jeogori(){wrap([.545,.525,.5,.465,.42,.39,.383],.0065,{});both(s=>slv(s,[[.05,.028,.8],[.072,.041],[.1,.049],[.15,.055],[.2,.063],[.245,.066],[.28,.057],[.298,.046],[.301,.05],[.311,.049],[.312,.036,.6]],{n:12}));PARTS.GiNeck0(WHITE);const q=surf(.438,0,.018);blob(.012,.438,q[2],.016,.013,.01,{m:4,J:j2,n:7,h:4});for(const [x,l,r] of[[-.006,.056,-.12],[.026,.048,.16]])blob(x,.438-l,q[2]+.003,.0105,l,.006,{m:4,J:jT,n:6,h:5,r})},
GiNeck0(c){both(s=>front(.552,s>0?.42:.45,t=>s*(.036-(s>0?.055:.036)*t)-.0095,t=>s*(.036-(s>0?.055:.036)*t)+.0095,s>0?.0135:.0105,{nu:2,nv:6,m:1,c}))},
Chima(){wrap([.42,.415,.4,.36,.3,.23,.16,.09,.045,.035],.005,{m:4,n:28,fl:sk(.415,.12,.035,.62),skirt:1,wave:soft(11,.09)})},
Baji(){hips({m:4});wrap([.372,.366,.34,.31,.298],.002,{m:4});both(s=>leg(s,[[.25,.053],[.225,.063],[.19,.071],[.15,.073],[.12,.068],[.1,.055,.88],[.092,.046,.82],[.088,.0475],[.07,.047],[.068,.04,.6]],{m:4}));both(s=>leg(s,[[.1,.045,.85],[.099,.0505],[.088,.0505],[.087,.045,.85]],{m:1,c:WHITE}))},
Dopo(){const fl=sk(.36,.075,.07,.9);wrap([.545,.525,.5,.465,.42,.37,.32,.27,.21,.15,.09,.078],.0075,{fl,skirt:1,n:24,wave:soft(7,.05)});PARTS.GiNeck0(WHITE);wrap([.366,.361,.345,.34],.0125,{m:4,n:20});const q=surf(.35,0,.02);both(s=>blob(s*.012+.01,.3,q[2]+.008,.008,.055,.006,{m:4,n:6,h:5,r:s*.12,J:jS}));blob(.01,.352,q[2],.013,.012,.01,{m:4,n:6,h:4})},
Royal(){PARTS.Dopo();const q=surf(.43,0,.012);blob(0,.43,q[2],.036,.036,.006,{m:1,c:0xe0b03c,J:j2,n:14,h:5});blob(0,.43,q[2]+.004,.024,.024,.006,{m:1,c:0xf3d06a,J:j2,n:12,h:5});both(s=>{const a=s*.1;blob(a,.525,.0,.026,.012,.026,{m:1,c:0xe0b03c,J:j2,n:9,h:5})})},
Cape(){const A=[1.75,4.53];wrap([.53,.515,.47,.4,.32,.24,.16,.11,.1],.02,{arc:A,n:16,fl:sk(.5,.07,.1,.9),wave:soft(6,.12),J:(x,y)=>y>.4?[2,1,ss(.36,.5,y)]:[1,0,ss(.2,.4,y)]});wrap([.557,.55,.53,.524],.017,{n:16})},
Plate(){wrap([.53,.515,.49,.45,.4,.355,.33,.32],.016,{m:1,c:0xc4ccd4,n:20});both(s=>blob(s*.113,.507,0,.05,.045,.053,{m:1,c:0xd3dae0,n:10,h:7,J:jA(s)}));front(.5,.2,t=>-.04,t=>.04,.021,{nu:3,nv:7,skirt:1});wrap([.345,.34,.32,.315],.021,{m:1,c:0x6a4a34});both(s=>slv(s,[[.235,.045,.8],[.238,.058],[.285,.053],[.311,.048],[.312,.036,.6]],{m:1,c:0xc4ccd4}))}
};
return{PARTS,sk,aX,make(n){start();PARTS[n]();return S},surf,prof}})();

// 조각 하나의 점, 방향, 색, 뼈. 한 번 만들어 모든 인물이 함께 씁니다
const CD={},WRINK=/^(Long|Wide|Puff|Short|Tee|Jacket|Coat|Pants|Jog|Flare|Frock|Jeogori|Dopo|Raglan|Shorts)$/;
function clayData(n){const id=n+HDQ;if(CD[id])return CD[id];const S=CW.make(n),k=S.p.length/3,N=new Float32Array(k*3),p=S.p;
for(let i=0;i<S.i.length;i+=3){const a=S.i[i]*3,b=S.i[i+1]*3,c=S.i[i+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const q of[a,b,c]){N[q]+=x;N[q+1]+=y;N[q+2]+=z}}
// 한 점에 모인 꼭짓점들은 같은 쪽을 봅니다
const at=new Map();for(let i=0;i<k;i++){const t=[0,1,2].map(r=>Math.round(p[i*3+r]*2e4)).join();(at.get(t)||at.set(t,[]).get(t)).push(i)}for(const l of at.values())if(l.length>2){const s=[0,1,2].map(r=>l.reduce((a,i)=>a+N[i*3+r],0));for(const i of l)for(let r=0;r<3;r++)N[i*3+r]=s[r]}
for(let i=0;i<k;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;for(let r=0;r<3;r++)N[i*3+r]/=l}
// 천의 잔주름: 팔꿈치와 겨드랑이, 허리, 무릎에서 아주 얕게 접힙니다
if(HDQ&&WRINK.test(n)){const g=(a,b)=>Math.exp(-a*a/(b*b)),a=.0024;for(let i=0;i<k;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2],X=Math.abs(x);let d=0;if(y>.42&&X>.11){const t=Math.atan2(z,y-.5);d=a*(g(X-.205,.045)*Math.sin(X*150+t*1.6)*(.55+.45*Math.cos(t-1.9))+g(X-.262,.02)*.9*Math.sin(t*9+X*40)+g(X-.125,.03)*.8*Math.sin(X*120-t*2.2))}else if(y<.3&&/Pants|Jog|Flare/.test(n))d=a*(g(y-.165,.03)*Math.sin(y*170+X*50+(z>0?0:2))+g(y-.1,.025)*.9*Math.sin(y*190-X*40));else if(y>.27){const t=Math.atan2(x,z);d=a*(g(y-.335,.035)*Math.sin(y*95+Math.cos(t*2)*2.4)*.75*Math.abs(Math.sin(t))+g(y-.455,.04)*g(X-.095,.035)*1.1*Math.sin((y-X)*130))}for(let r=0;r<3;r++)p[i*3+r]+=N[i*3+r]*d}N.fill(0);for(let i=0;i<S.i.length;i+=3){const a=S.i[i]*3,b=S.i[i+1]*3,c=S.i[i+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const q of[a,b,c]){N[q]+=x;N[q+1]+=y;N[q+2]+=z}}for(let i=0;i<k;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;for(let r=0;r<3;r++)N[i*3+r]/=l}}
return CD[id]={p:new Float32Array(p),q:N,c:new Float32Array(S.c),s:S.s,j:S.j,w:S.w,i:S.i}}
// 옷 조각 목록 [이름, 색]을 한 덩어리로
function clayBody(list){const key=JSON.stringify(list)+HDQ;if(KF[key])return KF[key];const v=[],ix=[];const had=new Set();for(const [n,tag] of list){if(!CW.PARTS[n]||had.has(n))continue;had.add(n);const d=clayData(n),o=v.length;for(let i=0;i<d.w.length;i++)v.push([d,i,tag]);for(const i of d.i)ix.push(o+i)}return KF[key]={v,clay:1,ix:new THREE.BufferAttribute(v.length>65535?new Uint32Array(ix):new Uint16Array(ix),1),pose:[]}}
function clayGeo(B,f){const C=clayPose(f),n=B.v.length,P=new Float32Array(n*3),N=new Float32Array(n*3);for(let i=0;i<n;i++){const [d,q]=B.v[i],w=d.w[q],a=d.j[q*2],b=d.j[q*2+1],x=d.p[q*3],y=d.p[q*3+1],z=d.p[q*3+2],s=d.q[q*3],t=d.q[q*3+1],u=d.q[q*3+2],A=C[a],D=C[b],ja=KN[a],jb=KN[b];for(let r=0;r<3;r++){let m=0,e=0;if(w>0){m+=w*(A.t[r]+A.R[r]*(x-ja[0])+A.R[3+r]*(y-ja[1])+A.R[6+r]*(z-ja[2]));e+=w*(A.R[r]*s+A.R[3+r]*t+A.R[6+r]*u)}if(w<1){m+=(1-w)*(D.t[r]+D.R[r]*(x-jb[0])+D.R[3+r]*(y-jb[1])+D.R[6+r]*(z-jb[2]));e+=(1-w)*(D.R[r]*s+D.R[3+r]*t+D.R[6+r]*u)}P[i*3+r]=m;N[i*3+r]=e}const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;for(let r=0;r<3;r++)N[i*3+r]/=l}return{P:f3(P),N:f3(N)}}

// ---------- 옷 목록 ----------
// 손, 소매, 웃옷, 겉옷, 아래옷, 신발 순서로 겹칩니다. 색 2는 둘째 색, 그보다 크면 정해진 색, 없으면 옷 색
const K1=(...a)=>a.map(p=>Array.isArray(p)?p:[p]),CRM=0xfaf7f0,NAVY=0x2e3a55,TAN=0xc9a877,
CCLO={로브:K1('Hand','Wide','Coat',['CoatLine',2],['Belt',2],'Hood',['Pants',NAVY],'Dark'),
모험복:K1('Hand','Long',['SBand',2],['Tee',2],['Hood',2],['Pocket',2],['Strings',0x8fb8e8],['Jog',NAVY],'Shoe'),
갑옷:K1('Hand',['Long',0x59626c],['Tee',0x59626c],'Plate',['Pants',0x4a4f58],['Rubber',0xb4bdc6]),
털옷:K1('Hand','Arm','Short','Tee',['Vest',0x8a6040],['Belt',0x5a3a26],['Pants',0x6a5340],['Rubber',0x5a3a26]),
원피스:K1('Hand',['Long',2],['Tee',2],'Plaid','Peter','Ribbon','Leg','Sock','Dark'),
'치마저고리':K1('Hand','Jeogori','Chima',['Dark',0xf2ede2]),'바지저고리':K1('Hand','Jeogori','Baji','Dark'),도포:K1('Hand','Wide','Dopo',['Pants',CRM],'Dark'),'임금 옷':K1('Hand','Wide','Dopo','Royal',['Pants',CRM],'Dark')},
// 따로 입힌 옷이 없을 때 입는 평상복
CDAY={카디건:K1('Hand','Long','Jacket','Shirt',['Tie',2],'Button',['Pants',TAN],['Hem',0xb89766],['Shoe',0xf6f4ef]),
니트원피스:K1('Hand','Long','Frock','Peter','Daisy','Leg','Sock','Shoe'),
가운:K1('Hand','Long','Coat','Shirt',['Tie',2],'Lapel',['Pants',NAVY],'Dark'),
정장:K1('Hand','Long','Jacket','Shirt',['Tie',2],'Lapel','Button','Pants','Dark')};
// 그림 속 열 명의 차림: 옷, 머리, 얼굴, 소품. 마을 사람들은 이 가운데 하나로 나타납니다
const TEN={
체크:{y:'양갈래',e:'웃음',hair:0x4f3226,c:'#b03a40',x:K1('Hand',['Long',CRM],['Tee',CRM],'Plaid','Peter','Ribbon',['CStrap',0xf1e6cf],'Leg','Sock','Dark'),b:'크림 가방'},
파랑:{y:'짧은 머리',e:'웃음',hair:0x33241f,c:'#4a80c4',x:K1('Hand','Long',['SBand',CRM],['Tee',CRM],['Hood',0xe9eef4],['Strings',0x6fa3e0],['Pocket',CRM],['Rib',CRM],['BStrap',NAVY],['Shorts',NAVY],'Leg','Sock','Shoe'),b:'남색 책가방'},
노랑:{y:'올림머리',e:'윙크',hair:0x3a2620,c:'#f2c94f',x:K1('Hand','Long','Tee','Hood','Strings','Pocket','Rib',['CStrap',CRM],['Shorts',0x8db4dc],'Leg','Sock','Shoe'),b:'토끼 가방'},
초록:{y:'단정한 머리',e:'웃음',hair:0x3a2822,c:'#2f7048',x:K1('Hand','Long','Jacket','Shirt',['Tie',0x2a4f3a],'Button',['Pants',TAN],['Hem',0xb89766],['Shoe',0xfaf8f4]),p:'가는 안경',t:'품은 책'},
곰:{y:'긴 머리',e:'웃음',hair:0x3a2620,c:'#f3ece0',x:K1('Hand','Long','Cuff','Tee','Strings','Pocket','Rib',['CStrap',0x8a5a38],['Mini',0xa9b4bd],'Leg',['Rubber',0xefe5d4]),p:'곰 후드',b:'곰돌이 가방'},
운동:{y:'넘긴 머리',e:'활짝',hair:0x2c211f,c:'#3b3b42',x:K1('Hand','Arm','Short',['Tee',0xfaf8f4],'Mark','Wrist','Shorts','Leg','Sock','Shoe'),p:'운동 머리띠'},
보라:{y:'긴 머리',e:'웃음',hair:0x4f3228,c:'#b79be0',x:K1('Hand','Long','Frock','Peter','Daisy',['CStrap',CRM],'Leg','Sock','Shoe'),p:'데이지 핀',b:'데이지 가방'},
탐험:{y:'짧은 머리',e:'활짝',hair:0x33241f,c:'#d2b07a',x:K1('Hand','Arm','Short','Tee','Flap','Btn',['Scout',0x7aa857],['Belt',0x7a5233],['BStrap',0x66743f],['Shorts',0x7d6b3c],'Leg','Sock',['Dark',0x7a4f33]),p:'탐험 모자',b:'풀색 배낭'},
음악:{y:'긴 머리',e:'웃음',hair:0x3a2620,c:'#34343a',x:K1('Hand','Long','Tee','Hood','Strings','Pocket','Rib','Star',['Flare',0x5f6675],'Shoe'),p:'흰 헤드폰'},
새싹:{y:'짧은 머리',e:'활짝',hair:0x4a3026,c:'#6b9f58',x:K1('Hand',['Long',CRM],'SStripe',['Tee',CRM],'Bib','Sprout','Shorts','Leg','Sock','Shoe'),p:'새싹'}};

// ---------- 인물에게 입히기 ----------
// 빛이 부드럽게 감돌게: 그늘지는 쪽으로 빛을 조금 넘깁니다. 찰흙 재질들이 셰이더 하나를 함께 씁니다
const WRAP={value:.3},softM=m=>{if(m.softY||!m.isMeshStandardMaterial)return m;m.softY=1;m.side=2;m.shadowSide=THREE.BackSide;m.onBeforeCompile=q=>{q.uniforms.uWrap=WRAP;q.fragmentShader='uniform float uWrap;\n'+q.fragmentShader.replace('#include <lights_physical_pars_fragment>',THREE.ShaderChunk.lights_physical_pars_fragment.replace('float dotNL = saturate( dot( geometry.normal, directLight.direction ) );','float dotNL = saturate( ( dot( geometry.normal, directLight.direction ) + uWrap ) / ( 1. + uWrap ) );'))};m.customProgramCacheKey=()=>'찰흙';return m};
// 옷 조각 목록. 옷을 따로 고르지 않은 인물은 CROLE이나 CDAY의 옷을 입습니다
const clayList=(x,w,F)=>{const own=x.o&&CLOTHES[x.o],l=F.look?F.look:own?CLOTHES[F.o]:CROLE(x,w)||CLOTHES[F.o],L=l.map(p=>p[0]==='Wear'||p[0]==='Hanbok'?p.slice(1):p),cape=(w.x||[]).some(p=>p[1]==='Cape')&&!x.o&&!x.b;if(F.b==='망토'||cape)L.push(['Cape',2]);if(F.b==='별밤 망토')L.push(['Cape',0x2b3170]);return L};
// 역할에 맞는 평상복: 로브라고만 적힌 어른은 카디건이나 원피스를 입습니다
const CROLE=(x,w)=>{if(w.o!=='로브'||(w.x||[]).length)return null;if('의과수약'.includes(x.k))return CDAY.가운;if('변조회'.includes(x.k))return CDAY.정장;return/긴 머리|양갈래|포니테일|쪽진|올림/.test(w.y)?CDAY.니트원피스:CDAY.카디건};
const clayKinds=()=>{for(const k in KWHO){const o=FOLK[k]||{fit:FOLK0.fit,s:KWHO[k].s?Math.min(1,.88*KWHO[k].s/.78):FOLK0.s},q=CKIND[k];if(q){const f=q[2].fit||[1,1],kid=(q[2].s||1)<.86;Object.assign(KWHO[k],{fit:kid?[1,Math.min(1.08,Math.max(.95,f[1])),1]:[.95,Math.min(1.14,Math.max(.94,f[1]*1.02)),1.06],s:kid?.84+(q[2].s-.66)*.25:.9+Math.min(.16,(q[2].s-.86)*.4)})}else Object.assign(KWHO[k],o)}};
// ---------- 몸에 붙는 장식 ----------
// 예전 몸에 맞춰 그린 앞치마, 넥타이, 배지, 허리띠를 새 몸의 겉면으로 옮깁니다
const FLR={Frock:[.355,.082,.185,.8],Plaid:[.355,.084,.19,.8],Gown:[.355,.145,.03,.72],Coat:[.34,.036,.14,1],Dopo:[.36,.075,.07,.9],Chima:[.415,.12,.035,.62],Santa:[.34,.022,.2,1],Pleat:[.325,.062,.19,.85],Gi:[.33,.02,.2,1]},hugKey=l=>l.map(p=>p[0]).filter(n=>FLR[n]||n==='Puffer').join('+'),
hugged=(G,list,ky,fn)=>{const all=world,T=world=new THREE.Group();fn();world=all;T.updateMatrixWorld(true);const puff=list.some(p=>p[0]==='Puffer'||p[0]==='Plate')?.026:.0115,fs=list.filter(p=>FLR[p[0]]).map(p=>CW.sk(...FLR[p[0]])),fl=y=>fs.reduce((a,f)=>Math.max(a,f(y)),0),ms=[];T.traverse(o=>{if(o.isMesh)ms.push(o)});
for(const o of ms){const g=(o.userData.shared?o.geometry.clone():o.geometry).applyMatrix4(o.matrixWorld),p=g.attributes.position;g.computeBoundingBox();const b=g.boundingBox,cz=(b.min.z+b.max.z)/2,wide=b.max.x-b.min.x,flat=b.max.z-b.min.z<.1,back=ky===1;
// 등에 메는 것은 모양 그대로 등 뒤에 붙이고, 앞쪽 끈과 앞면 장식은 몸의 굴곡을 따라 눕힙니다
if(o.userData.rigid){const [x,y,z]=o.userData.rigid,Y=CHIN+y,q=CW.surf(Y,CW.aX(Y,x,.012,fl(Y)),.012,fl(Y));g.translate(0,0,q[2]-.012-z)}else if(back&&cz<.06){if(!list.length)continue}else{const ring=wide>.2&&!flat||wide>.26,Y=y=>y*ky;for(let i=0;i<p.count;i++){let x=p.getX(i),y=Y(p.getY(i)),z=p.getZ(i);const yy=Math.max(.05,CHIN+y),f=fl(yy);if(ring){const a=Math.atan2(x,z),r=Math.hypot(x,z),s=CW.surf(yy,a,puff,f),n=Math.hypot(s[0],s[2]);const k=r<.168?r/.168*n:n+(r-.168)*.55;x=Math.sin(a)*k;z=Math.cos(a)*k}else if(cz>.04){x*=.8;const s=CW.surf(yy,CW.aX(yy,x,puff,f),puff,f);const t=(z-.172)*.8;z=s[2]+(t>-.004?t:-.004+(t+.004)*.14)}else{x*=.82;z*=.75}p.setXYZ(i,x,y,z)}g.computeVertexNormals()}
const m=new THREE.Mesh(g,o.material);m.userData={...o.userData,shared:false};G.add(m)}};
// 예전 얼굴에 맞춰 그린 안경, 주근깨, 콧수염, 흉터를 새 얼굴의 높이와 겉면으로 옮깁니다
const clayHead=f=>{const n=world.children.length;f();for(const m of world.children.slice(n)){const p=m.position;if(!m.isMesh||p.z<.12||Math.abs(p.x)>.2)continue;if(p.y>.148&&p.y<.172&&p.z>.18){p.y-=.045;p.z+=.01}else if(p.y>.05&&p.y<.14){p.y=.05+(p.y-.05)*.45;p.z=fz(p.x,p.y)+.003}else if(p.y>-.01&&p.y<=.05)p.z=fz(p.x,Math.max(.012,p.y))+.001}};
// 마법사, 기사, 바이킹의 머리 쓰개
const CAPS={
Mage(c){const k=blend(c,0,.12);const b=mesh(new THREE.CylinderGeometry(.262,.4,.035,30,1,true),k,0,.268,-.015);b.material.side=2;const r=ring(.398,.011,k,0,.25,-.015);r.rotation.x=1.571;taper([[0,.262,-.015],[0,.4,-.018],[.006,.53,-.03],[.04,.635,-.055],[.105,.665,-.075]],t=>.266*Math.pow(1-t,.86)*(1+.035*Math.sin(t*26))+.006,k);const t=mesh(new THREE.CylinderGeometry(.243,.268,.05,30,1,true),0xe0b04a,0,.297,-.016);t.material.side=2},
Knight(){const c=0xc4ccd4,d=mesh(new THREE.SphereGeometry(1,26,13,0,6.283,0,1.7),c,0,.19,-.018);d.scale.set(.276,.262,.258);const r=ring(.276,.015,0xaab4bd,0,.165,-.018);r.rotation.x=1.571+.0;r.scale.y=.935;fkBall(.03,.03,.22,0xaab4bd,0,.4,-.02);for(const s of[-1,1]){fkBall(.026,.085,.07,c,s*.262,.1,.0);fkBall(.018,.018,.018,0xd9b04a,s*.285,.18,.03)}taper([[0,.43,.02],[0,.5,-.01],[0,.52,-.1],[0,.47,-.2],[0,.36,-.27]],t=>.018+.038*Math.sin(Math.min(1,t*1.25)*2.4),0xc9303a)},
Barbarian(){const c=0x8f99a3,d=mesh(new THREE.SphereGeometry(1,26,12,0,6.283,0,1.5),c,0,.215,-.018);d.scale.set(.272,.232,.252);const r=mesh(new THREE.CylinderGeometry(.277,.28,.045,30,1,true),0x8a5a38,0,.232,-.018);r.scale.z=.93;r.material.side=2;for(const s of[-1,1])taper([[s*.25,.285,-.02],[s*.32,.3,-.02],[s*.365,.35,-.02],[s*.362,.43,-.02]],t=>.038*(1-t*.85),0xf4ead2)},
Hood(c){hoodShell(c);const r=ring(.212,.018,blend(c,0,.06),0,.155,.17);r.scale.set(1,.98,1)}},
capOf=(x,w)=>{if(x.o||x.p&&x.p!=='없음')return null;const q=(w.x||[]).find(p=>p[1]==='Hat'||p[1]==='Helmet');return q?CAPS[q[0]]:null};
