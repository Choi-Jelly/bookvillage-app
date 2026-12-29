// ---------- 책의 집 18가지: 모양을 직접 그립니다 ----------
// HOME[번호](c)가 한 채를 그립니다. c.fl이 층수이고, 층 높이는 index.html의 FT를 따릅니다. 앞은 +z, 집터는 가로 1.75 세로 1.6입니다.
// 움직이는 것(연기, 깃발, 풍차, 종, 시계, 창문 불빛)은 alive.js의 live()를 씁니다.
// 도시처럼 멀리서 볼 때(view 'all')는 작은 장식을 그리지 않습니다. 이 파일은 index.html보다 먼저 읽힙니다.
const HOME={};
{
const far=()=>view==='all',mid1=()=>far()||view!=='rail'&&inG(view).length>70;
const at=(x,y,z,ry,fn)=>at3(x,y,z,()=>{world.rotation.y=ry;fn()});
const plane=(w,h,c,x,y,z,o)=>mesh(new THREE.PlaneGeometry(w,h),c,x,y+h/2,z,null,o);
const leaf=(r,c,x,y,z)=>mesh(new THREE.IcosahedronGeometry(r,0),c,x,y,z);
// 네 층부터는 높은 집: 창을 한 층에 한두 개로 줄이고, 층은 띠와 창의 줄로 알아보게 합니다
const hi=c=>c.fl>=4;
const Y=f=>.05+FT[f],GREEN=[0x5fa85a,0x4b9048,0x76b85f],green=(c,i)=>c.snow?[0xe3edf0,0xcfdfe2,0xf2f7f8][i%3]:GREEN[i%3];
const BLOOM=[0xe8574a,0xf5c542,0xf48fb1,0xffffff,0xb58be8,0xf08a34];
const rnd=(c,i)=>((c.h>>>(i%23))+i*7)%97/97;
// 창: 틀, 유리, 창살, 창턱. o.s 덧문 색, o.b 꽃 상자, o.a 위가 둥글게, o.t 틀 색
function W(c,x,y,z,w,h,ry=0,o={}){at(x,y,z,ry,()=>{const t=o.t??0xfaf7ee,k=(x*3.7+y*5.3+z*2.9+rnd(c,3))%1,g=q=>live(q,'창',{h:k});
if(far()){g(plane(w,h+(o.a?w*.3:0),c.gl,0,0,.012,c.lit));return}
box(w+.06,h+.05,.03,t,0,-.025,0);g(plane(w,h,c.gl,0,0,.02,c.lit));
if(o.a){cz(w/2+.03,.03,t,0,h,0,null,14);const q=mesh(new THREE.CircleGeometry(w/2,10,0,3.1416),c.gl,0,h,.02,null,c.lit);g(q)}
if(mid1())return;
plane(.014,h+(o.a?w/2:0),t,0,0,.026);if(h>.2)plane(w,.014,t,0,h*.55,.027);box(w+.1,.025,.07,blend(t,0,.08),0,-.05,.015);
if(o.s!==undefined)for(const s of[-1,1]){const q=box(w*.42,h+.02,.022,o.s,s*(w*.71+.035),-.01,.01);plane(w*.3,h*.38,blend(o.s,0,.16),s*(w*.71+.035),.02,.023);plane(w*.3,h*.38,blend(o.s,0,.16),s*(w*.71+.035),h*.5,.023)}
if(o.b)posy(c,0,-.045,.06,w+.06,o.b)})}
// 창가의 꽃 상자
function posy(c,x,y,z,w,k=1){box(w,.05,.07,0x8a5a34,x,y,z);const n=Math.max(2,Math.round(w/.075));for(let i=0;i<n;i++){const X=x-w/2+(i+.5)*w/n;leaf(.042,green(c,i),X,y+.065,z+(i%2)*.012);if(!c.snow)leaf(.026,BLOOM[(k+i%2*2)%6],X+.01,y+.1,z+.022)}}
// 문: o.a 위가 둥글게, o.c 색, 양옆 등불과 계단까지
function D(c,x,z,o={}){const k=o.k??1,y=o.y??.05,C=o.c??c.dc,t=o.t??0xf4efe2;at3(x,y,z,()=>{box(.34*k,.42*k,.05,t,0,0,0);box(.25*k,.4*k,.05,C,0,0,.012);if(o.a){cz(.17*k,.05,t,0,.42*k,0,null,16);live(cz(.115*k,.05,c.gl,0,.42*k,.004,c.lit,14),'창',{h:.3})}
if(far())return;for(const s of[-1,1])for(const [q,h] of[[.04,.12],[.2,.15]])plane(.08*k,h*k,blend(C,0,.2),s*.055*k,q*k,.039);ball(.014,0xf0c23c,.085*k,.19*k,.045);
if(o.step!==0)for(let i=0;i<2;i++)box((.42+i*.1)*k,.035,.12,0xcfc8b8,0,.0-i*.02,.07+i*.09);
if(!o.a&&o.roof!==0){const q=box(.46*k,.03,.2,o.roof??c.rc,0,.47*k,.08);q.rotation.x=.22;for(const s of[-1,1]){const b=box(.02,.12,.02,blend(t,0,.35),s*.18*k,.38*k,.05);b.rotation.x=-.7}}
if(!mid1())for(const s of[-1,1])lantern(c,s*.225*k,.33*k,.05)})}
// 벽등
const lantern=(c,x,y,z)=>{box(.014,.014,.05,0x2e3338,x,y+.06,z);box(.035,.055,.035,0xffdf9a,x,y,z+.03,null,{emissive:env.night?0xe09a30:0x5a4514});box(.045,.012,.045,0x2e3338,x,y+.055,z+.03)};
// 발코니: 바닥, 난간, 늘어진 풀
function balcony(c,x,y,z,w,d,ry=0,o={}){at(x,y,z,ry,()=>{const r=o.r??0x2e3338;box(w,.03,d,o.f??0xd9d2c2,0,-.03,d/2);if(far()){plane(w,.1,r,0,0,d);return}box(w,.014,.014,r,0,.15,d-.01);for(const s of[-1,1])box(.014,.014,d,r,s*(w/2-.007),.15,d/2);
const n=Math.max(3,Math.round(w/(mid1()?.14:.07)));for(let i=0;i<=n;i++)box(.009,.15,.009,r,-w/2+.007+(w-.014)*i/n,0,d-.01);
if(o.g&&!mid1())for(let i=0;i<Math.round(w/.09);i++){const X=-w/2+.05+i*.09;leaf(.05,green(c,i),X,.16,d-.01);if((i+c.h)%3===0){leaf(.04,green(c,i+1),X,.06,d+.02);leaf(.03,green(c,i),X,-.03,d+.02)}else if(!c.snow&&i%2)leaf(.027,BLOOM[(c.h+i)%6],X,.2,d+.01)}})}
// 띠 장식
const band=(w,d,y,c,x=0,z=0,h=.05,o=.07)=>box(w+o,h,d+o,c,x,y,z);
// 위가 좁은 사각 지붕
function frus(w1,d1,w2,d2,h,c,x,y,z,t){const g=new THREE.BoxGeometry(w1,h,d1),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*w2/w1);p.setZ(i,p.getZ(i)*d2/d1)}g.computeVertexNormals();return mesh(g,c,x,y+h/2,z,t)}
// 박공 지붕: 앞을 보는 세모 벽, 두툼한 지붕, 처마 띠, 용마루
function roof(c,w,h,d,x,y,z,o={}){at(x,y,z,o.ry||0,()=>{const p=new THREE.Shape();p.moveTo(-w/2,0);p.lineTo(w/2,0);p.lineTo(0,h);const g=new THREE.ExtrudeGeometry(p,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);mesh(g,o.w??c.wc,0,0,0);
const a=Math.atan2(h,w/2),e=o.e??.13,L=Math.hypot(w/2,h)+e,R=o.c??c.rc,D=d+(o.o??.2);for(const s of[-1,1]){const q=(h2,dd,cc,t,off)=>{const b=box(L,h2,dd,cc,0,0,0,t);b.position.set(s*(w/4+Math.cos(a)*(e/2)*1)+s*Math.sin(a)*off,h/2-Math.sin(a)*(e/2)+Math.cos(a)*off,0);b.rotation.z=-s*a;return b};q(.06,D,R,'tile',.03);if(!far()){for(const f of[-1,1]){const b=q(.075,.03,o.f??c.tr,null,.02);b.position.z=f*(D/2+.012)}}}
if(!far())box(.07,.05,D+.03,blend(R,0,.25),0,h+.025,0)})}
// 굴뚝과 연기
function chimney(c,x,y,z,h=.4,o={}){const w=o.w??.15;box(w,h,w,o.c??0xa4584a,x,y,z,'brick');box(w+.05,.045,w+.05,o.t??0x8a4538,x,y+h,z);if(!far())for(const s of o.two?[-1,1]:[0])cyl(.032,.04,.09,0xc86f4a,x+s*.045,y+h+.045,z,8);if(o.s!==0)smoke(x,y+h+.13,z,o.k??1,.8)}
// 지붕창
function dormer(c,x,y,z,ry=0,w=.24,o={}){at(x,y,z,ry,()=>{box(w,.26,.3,o.w??c.wc,0,0,-.13);W(c,0,.06,.025,w*.55,.14,0,{t:0xfaf7ee});roof(c,w+.02,.13,.3,0,.26,-.13,{e:.05,o:.08,w:o.w??c.wc})})}
// 벽을 타고 오르는 담쟁이
function ivy(c,x,y,z,w,h,ry=0,n=14){if(far()||mid1())return;at(x,y,z,ry,()=>{for(let i=0;i<n;i++){const t=(i*.618)%1,u=((i*.37+rnd(c,i))%1-.5)*(1.15-t);const q=leaf(.05+(i%3)*.016,green(c,i),u*w,t*h,.012);q.scale.z=.5}})}
// 화분과 작은 나무 (바람에 흔들립니다)
function pot(c,x,z,y=.05,k=1){cyl(.06*k,.045*k,.09*k,[0xc86f4a,0xe8e2d4,0x5a6a78][c.h%3],x,y,z,10);const o={p:[x,y+.08*k,z],m:.35,h:(x+z)%1};for(let i=0;i<4;i++)live(leaf((.085-i*.012)*k,green(c,i),x+Math.sin(i*2.1)*.03*k,y+(.13+i*.075)*k,z+Math.cos(i*2.1)*.03*k),'바람',o)}
// 돌출 간판: 바람에 흔들립니다
function hangSign(c,x,y,z,s,col){box(.3,.016,.016,0x2e3338,x+s*.15,y,z);const o={p:[x+s*.17,y,z],a:[0,0,1],m:.13,s:.9,h:rnd(c,5)};live(box(.2,.17,.02,col??c.dc,x+s*.17,y-.2,z),'흔들',o);if(!far()){live(box(.2,.012,.026,0xf0c23c,x+s*.17,y-.035,z),'흔들',o);for(const q of[-1,1]){const b=live(box(.07,.09,.028,0xfdfaf0,x+s*.17+q*.037,y-.165,z),'흔들',o)}live(box(.01,.1,.032,0xf0c23c,x+s*.17,y-.17,z),'흔들',o)}}
// 네 벽에 층마다 창을 냅니다. o.n 앞 창 수, o.m 옆 창 수, o.t 높은 집의 앞 창 수(옆은 하나), o.f(f,i,x,y) 앞 창 하나를 직접 그리면 true
function walls(c,w,d,o={}){const x0=o.x||0,z0=o.z||0,n0=o.n??3,F=o.F??c.fl;for(let f=o.from||0;f<F;f++){const T=hi(c)&&f>0,nx=T?o.t??1:n0,nz=T?1:o.m??2,j0=T&&nx===1?n0>>1:0,y=(o.y0??0)+Y(f),h=FT[f+1]-FT[f],H=Math.min(.27,h*.52),yy=y+h*.27,ww=T?.24:o.w??Math.min(.18,w/nx*.46);
for(let i=0;i<nx;i++){const x=x0+w*((i+.5)/nx-.5);if(!(f===0&&Math.abs(x-(o.door??0))<.26&&!o.y0)&&!(o.f&&o.f(f,i,x,yy,H)))W(c,x,yy,z0+d/2+.012,ww,H,0,typeof o.st==='function'?o.st(f,i+j0):o.st);if(!o.nb)W(c,x,yy,z0-d/2-.012,ww,H,3.1416,{a:o.st&&o.st.a,t:o.st&&o.st.t})}
for(let i=0;i<nz;i++)for(const s of[-1,1])W(c,x0+s*(w/2+.012),yy,z0+d*((i+.5)/nz-.5),ww,H,s*1.5708,{a:o.st&&o.st.a,t:o.st&&o.st.t})}}
const quoin=(w,d,y0,y1,c,x=0,z=0)=>{if(far())return;const n=Math.round((y1-y0)/.12);for(let i=0;i<n;i++)for(const a of[-1,1])for(const b of[-1,1]){const k=i%2?.12:.08;box(k,.1,.2-k,c,x+a*(w/2-k/2+.015),y0+i*(y1-y0)/n,z+b*(d/2-(.2-k)/2+.015))}};
// 기와지붕: 네 귀가 살짝 들린 곡선
function giwa(w,d,h,c,x,y,z,r=.32){const N=far()?6:14,M=far()?6:12,P=[],U=[],X=[];for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const u=i/N*2-1,v=j/M*2-1,a=Math.max(0,(Math.abs(u)-r)/(1-r)),b=Math.abs(v),m=Math.max(a,b);P.push(u*w/2*(1+.03*b**4),h*Math.pow(1-m,1.45)+.13*Math.pow(Math.abs(u),5)*Math.pow(b,3)*Math.min(1,w)+.03*b**4,v*d/2);U.push(u*w*2.2,v*d*1.6)}
for(let i=0;i<N;i++)for(let j=0;j<M;j++){const q=i*(M+1)+j;X.push(q,q+1,q+M+1,q+1,q+M+2,q+M+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(U),2));g.setIndex(new THREE.BufferAttribute(new Uint16Array(X),1));g.computeVertexNormals();mesh(g,c,x,y,z,'tile');
const D1=blend(c,0,.32);box(w*r+.05,.06,.07,D1,x,y+h-.01,z);if(far())return;for(const s of[-1,1]){box(.05,.1,.09,D1,x+s*(w*r/2+.03),y+h-.01,z);for(const t of[-1,1])for(let i=0;i<5;i++){const k=(i+.5)/5,u=r+(1-r)*k,yy=h*Math.pow(1-k,1.45)+.13*Math.pow(u,5)*Math.pow(k,3)*Math.min(1,w);const q=ball(.03,D1,x+s*u*w/2,y+yy+.015,z+t*k*d/2);q.scale.set(1.5,.8,1.5)}}
for(let i=0;i<Math.round(w/.1);i++)for(const t of[-1,1])box(.03,.03,.1,0x8a5a3a,x-w/2+.08+i*(w-.16)/(Math.round(w/.1)-1),y-.03,z+t*(d/2-.07))}
// 청사초롱
const chorong=(c,x,y,z)=>{const o={p:[x,y,z],a:[0,0,1],m:.16,s:.8,h:(x+y)%1},e={emissive:env.night?0xb04020:0x3a1008};live(cyl(.006,.006,.06,0x3a2a20,x,y-.06,z,4),'흔들',o);live(mesh(new THREE.CylinderGeometry(.045,.045,.07,10),0xd6353f,x,y-.095,z,null,e),'흔들',o);live(mesh(new THREE.CylinderGeometry(.045,.045,.055,10),0x2f6fb0,x,y-.157,z,null,{emissive:env.night?0x1a3a70:0}),'흔들',o);live(cyl(.004,.004,.07,0xf0c23c,x,y-.255,z,4),'흔들',o)};
const flagpole=(c,x,y,z,h,col)=>{cyl(.01,.013,h,0x8d8f92,x,y,z,5);ball(.018,0xf0c23c,x,y+h,z);flagOf(x+.008,y+h-.09,z,.26,.15,col)};

// 0 목골 박공집: 층마다 조금씩 내민 나무 뼈대 집
HOME[0]=c=>{const n=c.fl,w=1.18,d=1,tb=blend(0x5a3d28,c.rc,.12),J=.05;box(w-.04,FT[1],d-.04,0xb9ad98,0,.05,0,'stone');band(w,d,.05,0x9c9484,0,0,.07);
walls(c,w-.04,d-.04,{F:1,n:3,m:2,st:{a:1,t:0xe9e0cc}});D(c,0,d/2-.01,{a:1,t:0xe9e0cc});
for(let f=1;f<n;f++){const h=FT[f+1]-FT[f],y=Y(f),k=Math.min(2,f)*J,ww=w+k,dd=d+k;box(ww,h,dd,c.wc,0,y,0);box(ww+.04,.06,dd+.04,tb,0,y-.01,0);if(far())continue;
for(const s of[-1,1]){for(const x of[-ww/2+.03,-ww/6,ww/6,ww/2-.03])box(.05,h,.03,tb,x,y,s*(dd/2+.006));for(const z of hi(c)?[-dd/2+.03,dd/2-.03]:[-dd/2+.03,0,dd/2-.03])box(.03,h,.05,tb,s*(ww/2+.006),y,z);if(!mid1())for(const x of[-1,1]){const b=box(.035,h*1.05,.022,tb,x*ww/3,y-.01,s*(dd/2+.002));b.rotation.z=x*s*(f%2?.62:-.62)}}
}
for(let f=1;f<n;f++){const k=Math.min(2,f)*J;const h=FT[f+1]-FT[f];for(let i=0;i<3;i++){if(hi(c)&&i!==1)continue;const x=(w+k)*((i+.5)/3-.5);if(!(i===1&&f===1))W(c,x,Y(f)+h*.3,(d+k)/2+.02,.17,h*.48,0,{b:(f+i+c.h)%2?1+(c.h+i)%5:0,s:(f+i)%2?undefined:c.dc});W(c,x,Y(f)+h*.3,-(d+k)/2-.02,.17,h*.48,3.1416)}for(const q of hi(c)?[0]:[-.25,.25])for(const s of[-1,1])W(c,s*((w+k)/2+.02),Y(f)+h*.3,(d+k)*q,.17,h*.48,s*1.5708)}
if(n>1){const z=(d+J)/2;box(.44,.44,.2,c.wc,0,Y(1)+.02,z+.08);box(.48,.04,.24,tb,0,Y(1),z+.08);for(const x of[-.1,.1])W(c,x,Y(1)+.13,z+.19,.13,.24,0,{});frus(.5,.26,.36,.06,.12,c.rc,0,Y(1)+.46,z+.07,'tile');posy(c,0,Y(1)+.04,z+.22,.42,2)}
const k=Math.min(2,n-1)*J,T=Y(n),R=.72;roof(c,w+k,R,d+k,0,T,0,{f:tb,o:.26,e:.17});if(!far()){const z=(d+k)/2+.012;box(.045,R-.1,.03,tb,0,T,z);for(const s of[-1,1]){const b=box(.035,.42,.024,tb,s*.2,T+.0,z);b.rotation.z=s*.75}box(w+k,.05,.05,tb,0,T-.02,z)}rwin(c,0,T+.3,(d+k)/2+.03,.09,tb);
for(const s of[-1,1])dormer(c,s*.33,T+.2,.12,s*1.5708,.24);chimney(c,-.3,T+.3,-.3,.5);hangSign(c,.47,.52,.56,1);ivy(c,-.42,.1,d/2+.02,.3,Math.min(1.1,FT[n]),0,16)};

// 1 파리풍 저택: 쇠 난간 발코니와 지붕창이 줄지은 망사르드 지붕
HOME[1]=c=>{const n=c.fl,w=1.26,d=1.04,st=blend(c.wc,0xfff6e4,.3),T=Y(n);box(w,FT[n],d,st,0,.05,0);band(w,d,.05,blend(st,0,.14),0,0,.09);quoin(w,d,.14,T-.04,blend(st,0,.07));
walls(c,w,d,{n:3,m:2,w:.17,st:(f,i)=>f===0?{a:1,t:blend(st,0xffffff,.4)}:{t:blend(st,0xffffff,.4),s:f%2===0?blend(c.rc,0xffffff,.12):undefined}});D(c,0,d/2,{a:1,k:1.08});
for(let f=1;f<n;f++){band(w,d,Y(f)-.02,blend(st,0xffffff,.45),0,0,.035,.05);if(hi(c)){if(f%2)balcony(c,0,Y(f)+.05,d/2,.52,.13,0,{g:f%4===1})}else if(f%3===1)balcony(c,0,Y(f)+.05,d/2,w*.96,.15,0,{g:1});else for(const x of[-1,0,1])balcony(c,x*w/3,Y(f)+.07,d/2,.26,.09,0,{g:(f+x)%2})}
band(w,d,T-.02,blend(st,0xffffff,.5),0,0,.07,.14);if(!far())for(let i=0;i<12;i++)box(.045,.05,.05,blend(st,0,.06),-w/2+.05+i*(w-.1)/11,T-.07,d/2+.03);
frus(w+.06,d+.06,w-.24,d-.24,.44,c.rc,0,T+.05,0,'tile');band(w-.22,d-.22,T+.48,blend(c.rc,0,.3),0,0,.05,.05);for(const x of[-.38,0,.38])dormer(c,x,T+.1,d/2-.02,0,.23,{w:st});for(const s of[-1,1])dormer(c,s*(w/2-.02),T+.1,0,s*1.5708,.23,{w:st});
if(!far()){for(let i=0;i<9;i++)box(.012,.07,.012,0x2e3338,-.45+i*.1125,T+.52,.36);box(.92,.012,.012,0x2e3338,0,T+.58,.36)}
chimney(c,.36,T+.46,-.22,.34,{two:1});chimney(c,-.36,T+.46,-.22,.34,{two:1,s:0});const g=c.rc;for(const s of[-1,1])pot(c,s*.34,.66);
if(!far()){const a=box(.6,.02,.24,g,0,.6,d/2+.13);a.rotation.x=.3}};

// 2 담쟁이 돌탑: 나선으로 난 창, 꼭대기 전망대, 도는 바람개비
HOME[2]=c=>{const n=c.fl,r=.5,T=Y(n)+.1,S=blend(c.wc,0xa79d8a,.35);cyl(r,r+.08,T-.05,S,0,.05,0,24,'stone');cyl(r+.1,r+.14,.1,blend(S,0,.15),0,.05,0,24,'stone');D(c,0,r+.05,{a:1});
for(let f=0;f<n;f++){const h=FT[f+1]-FT[f];if(f)cyl(r+.045,r+.045,.035,blend(S,0xffffff,.35),0,Y(f)-.02,0,24);for(let i=0,N=hi(c)?3:5;i<N;i++){const a=i*6.283/N+f*.42;if(!f&&Math.abs(Math.sin(a))<.5&&Math.cos(a)>0)continue;const R=r+.055-.08*f/n;W(c,Math.sin(a)*R,Y(f)+h*.28,Math.cos(a)*R,.14,h*.4,a,{a:1,t:0xeee6d2,b:(i+f+c.h)%4===0?1+i:0})}}
cyl(r+.24,r-.02,.14,blend(S,0,.1),0,T-.06,0,24,'stone');cyl(r+.24,r+.24,.035,blend(S,0xffffff,.3),0,T+.08,0,24);const ro=T+.11;if(!far())for(let i=0;i<20;i++){const a=i*.31416;cyl(.012,.012,.14,0x5a3d28,Math.sin(a)*(r+.2),ro,Math.cos(a)*(r+.2),4)}const q=ring(r+.2,.014,0x5a3d28,0,ro+.14,0);q.rotation.x=1.571;
cyl(r-.08,r-.08,.36,S,0,ro,0,20);for(let i=0;i<6;i++){const a=i*1.047+.5;W(c,Math.sin(a)*(r-.07),ro+.1,Math.cos(a)*(r-.07),.14,.16,a,{a:1,t:0xeee6d2})}
cyl(.46,.66,.16,c.rc,0,ro+.36,0,24,'tile');cyl(.0,.47,.72,c.rc,0,ro+.52,0,24,'tile');cyl(.67,.64,.03,blend(c.rc,0,.3),0,ro+.34,0,24);
const v=ro+1.24;cyl(.01,.014,.3,0x3a3f44,0,v-.05,0,5);ball(.035,0xf0c23c,0,v,0);const o={p:[0,v+.18,0],a:[0,1,0],s:.55};live(box(.34,.016,.016,0xf0c23c,0,v+.17,0),'돌기',o);live(box(.1,.09,.012,0xf0c23c,-.16,v+.135,0),'돌기',o);const t=cyl(0,.04,.09,0xf0c23c,.2,v+.135,0,4);t.rotation.z=-1.571;live(t,'돌기',o);
if(n>1){const a=.95,x=Math.sin(a)*(r+.06),z=Math.cos(a)*(r+.06),y=Y(1)-.02;cyl(.17,.04,.2,blend(S,0,.1),x,y-.18,z,12);cyl(.17,.17,.44,S,x,y,z,14);W(c,x+Math.sin(a)*.17,y+.12,z+Math.cos(a)*.17,.1,.18,a,{a:1});cyl(0,.24,.34,c.rc,x,y+.44,z,14,'tile')}
ivy(c,-Math.sin(.55)*r,.1,Math.cos(.55)*(r+.03),.4,Math.min(1.7,FT[n]),-.55,22);pot(c,.62,.55)};

// 3 모퉁이 책 가게: 책이 보이는 진열창, 줄무늬 차양, 흔들리는 간판, 옥상 물탱크
HOME[3]=c=>{const n=c.fl,w=1.36,d=1,T=Y(n),B=blend(c.wc,0xa4584a,.3),fr=blend(c.dc,0,.1);box(w,FT[n],d,B,0,.05,0,'brick');box(w+.03,.5,.06,fr,0,.05,d/2);
for(const s of[-1,1]){box(.42,.36,.08,0xfaf3e2,s*.4,.12,d/2+.02);live(plane(.37,.3,c.gl,s*.4,.15,d/2+.063,c.lit),'창',{h:.35});if(!far()){for(let i=0;i<6;i++)box(.034,.11+(i*5%3)*.02,.05,ROOFS[(c.h+i*3)%16],s*.4-.13+i*.05,.14,d/2+.07);box(.4,.02,.1,0x8a5a34,s*.4,.12,d/2+.08);plane(.012,.3,0xfaf3e2,s*.4,.15,d/2+.066)}}
D(c,0,d/2+.02,{roof:0});box(w-.1,.12,.05,c.rc,0,.56,d/2+.03);if(!far())for(let i=0;i<9;i++)box(.05,.045,.012,0xfff3d0,-.32+i*.08,.6,d/2+.06);
const N=far()?5:11;for(let i=0;i<N;i++){const q=box(w/N,.02,.34,i%2?0xfdfaf2:c.rc,-w/2+w*(i+.5)/N,.5,d/2+.2);q.rotation.x=.42;if(!far()){const e=cyl(w/N/2,w/N/2,.02,i%2?0xfdfaf2:c.rc,-w/2+w*(i+.5)/N,.43,d/2+.355,10);e.rotation.x=1.571}}
for(let f=1;f<n;f++)band(w,d,Y(f)-.02,0xe2d8c4,0,0,.045);walls(c,w,d,{from:1,n:4,m:2,t:2,st:(f,i)=>({a:f===n-1,t:0xf4ecd8,b:(f*3+i+c.h)%4===0?1+i:0,s:(f+c.h)%3===0?blend(c.rc,0,.1):undefined})});for(const s of[-1,1])for(const z of[-.22,.22])W(c,s*(w/2+.012),.2,z,.22,.24,s*1.5708,{t:0xf4ecd8});
band(w,d,T-.02,0xe2d8c4,0,0,.08,.14);box(w,.12,.05,B,0,T+.06,d/2-.02,'brick');box(w,.12,.05,B,0,T+.06,-d/2+.02,'brick');for(const s of[-1,1])box(.05,.12,d,B,s*(w/2-.02),T+.06,0,'brick');
// 옥상
{const x=.34,z=-.18,y=T+.06;for(const a of[-1,1])for(const b of[-1,1])box(.03,.26,.03,0x5a3d28,x+a*.12,y,z+b*.12);cyl(.2,.2,.3,0x9a6a42,x,y+.26,z,14,'brick');cyl(0,.24,.17,blend(c.rc,0,.15),x,y+.56,z,14)}
{const y=T+.17,z=.42;for(const s of[-1,1]){const q=box(.32,.035,.4,0xfdfaf0,-.28+s*.15,y+.12,z);q.rotation.z=s*.26;q.rotation.x=.9;const p=box(.35,.02,.44,c.rc,-.28+s*.155,y+.09,z-.02);p.rotation.z=s*.26;p.rotation.x=.9}for(const s of[-1,1])box(.02,.2,.02,0x3a3f44,-.28+s*.2,y-.1,z-.05)}
hangSign(c,w/2,Math.min(T-.05,.98),d/2-.06,1,c.rc);if(!far()){pot(c,-.72,.62);for(let i=0;i<3;i++)box(.13-i*.01,.035,.1,ROOFS[(c.h+i*5)%16],.72,.05+i*.036,.62)}
if(n>1)balcony(c,-w/2,Y(n-1)+.05,0,.5,.13,-1.5708,{g:1})};

// 4 펼친 책 지붕집: 책장이 휘고 가름끈이 나부낍니다
HOME[4]=c=>{const n=c.fl,w=1.12,d=.92,T=Y(n);box(w,FT[n],d,c.wc,0,.05,0);band(w,d,.05,blend(c.wc,0,.2),0,0,.08);walls(c,w,d,{n:3,m:2,st:(f,i)=>({a:1,b:f&&i===1&&(!hi(c)||f%3===1)?2+c.h%4:0})});D(c,0,d/2,{a:1});
for(let f=1;f<n;f++)band(w,d,Y(f)-.02,c.tr,0,0,.035,.05);for(const s of[-1,1])for(const z of far()?[1]:[1,-1]){cyl(.045,.055,FT[n]-.06,c.tr,s*(w/2+.01),.09,z*(d/2+.01),10);box(.15,.05,.15,c.tr,s*(w/2+.01),T-.05,z*(d/2+.01))}
// 책장 한쪽: 등에서 솟았다가 바깥으로 눕는 곡면
const leafs=(s,o,col,W0,D0,th)=>{const N=10,P=[],X=[];const f=t=>.36*Math.sin(Math.min(1,t*1.15)*2.5)*(1-t*.25)+.16*t;for(let i=0;i<=N;i++){const t=i/N,x=s*t*W0,y=f(t)*.62+o;for(const z of[-D0/2,D0/2])P.push(x,y,z,x,y-th,z)}for(let i=0;i<N;i++){const a=i*4,b=a+4,F=(p,q,r,u)=>s>0?X.push(p,q,r,p,r,u):X.push(p,r,q,p,u,r);F(a,a+2,b+2,b);F(a+1,b+1,b+3,a+3);F(a+2,a+3,b+3,b+2);F(a,b,b+1,a+1)}const e=N*4;s>0?X.push(e,e+2,e+3,e,e+3,e+1):X.push(e,e+3,e+2,e,e+1,e+3);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setIndex(X);const h=g.toNonIndexed();h.computeVertexNormals();mesh(h,col,0,T+.06,0);return t=>f(t)*.62+o};
for(const s of[-1,1]){leafs(s,.0,c.rc,.86,1.32,.045);leafs(s,.05,0xf1e8d2,.81,1.24,.05);const y=leafs(s,.1,0xfffbf0,.79,1.22,.045);if(!far())for(let i=0;i<8;i++)for(const [t,l] of[[.3,.16],[.52,.2],[.76,.18]]){if(i===7&&t>.6)continue;const q=box(l,.004,.022,i===0?c.rc:0x9a927f,s*t*.79,T+.063+y(t),-.44+i*.125);q.rotation.z=s*Math.atan2(y(t+.05)-y(t-.05),.079)}}
box(.07,.07,1.34,blend(c.rc,0,.2),0,T+.02,0);drape(.0,T+.12,.68,.09,Math.min(.62,FT[n]*.6+.2),0xd6353f);ball(.03,0xf0c23c,0,T+.14,.66);pot(c,.62,.58);pot(c,-.62,.58)};

// 5 책 쌓은 집: 한 층이 책 한 권. 금박 띠와 제목, 책등에 난 창
HOME[5]=c=>{const n=c.fl,cs=[c.rc,blend(c.dc,0xffffff,.08),blend(c.rc,0x2a3550,.55),blend(c.wc,0x8a5a34,.45),blend(c.dc,c.rc,.5)];
for(let f=0;f<n;f++){const y=Y(f),h=FT[f+1]-FT[f],w=1.36-(f%3)*.09,d=1.04-(f%2)*.06,k=cs[(f+c.h)%5],r=f?((f*37+c.h)%11-5)*.022:0,pg=f%2===1;at((f%3-1)*(f?.035:0),y,0,r,()=>{const g=0xf0c23c;box(w,.05,d,k,0,0,0);box(w,.05,d,k,0,h-.05,0);box(w-.09,h-.1,d-.1,0xf6efdc,0,.05,0);
if(!far())for(let i=1;i<5;i++)for(const s of[-1,1]){box(w-.085,.006,.004,0xd8cdb2,0,.05+i*(h-.1)/5,s*(d/2-.048));box(.004,.006,d-.095,0xd8cdb2,s*(w/2-.043),.05+i*(h-.1)/5,0)}
const z=pg?-1:1;const sp=cyl(h/2,h/2,w,k,0,0,0,18);sp.rotation.z=1.571;sp.position.set(0,h/2,z*(d/2-.04));sp.scale.set(1,1,.34);sp.scale.x=.99;if(!far())for(const x of[-w*.44,-w*.4,w*.4,w*.44]){const q=cyl(h/2+.006,h/2+.006,.014,g,x,0,0,18);q.rotation.z=1.571;q.position.set(x,h/2,z*(d/2-.04));q.scale.z=.345}
const zz=pg?d/2-.045:d/2+h*.17-.045,H=h*.42;for(const x of!f?[-.4,.4]:hi(c)?[-.24,.24]:[-.38,-.13,.13,.38])W(c,x,h*.29,zz,.15,H,0,{t:pg?0x8a6a44:g});for(const x of hi(c)?[0]:[-.35,0,.35])W(c,x,h*.29,pg?-(d/2+h*.17-.045):-(d/2-.045),.15,H,3.1416,{t:g});for(const s of[-1,1])W(c,s*(w/2-.043),h*.29,0,.16,H,s*1.5708,{t:0x8a6a44});
if(f===0)at3(0,0,0,()=>D(c,0,zz+.01,{y:0,a:0,c:0x6b4128,roof:g}));if(f%3===2||n===1)drape(.28,h*.1,zz+.05,.07,.36,0xd6353f,.2+f*.1)})}
const T=Y(n);at(.1,T,0,.35,()=>{for(const s of[-1,1]){const q=box(.36,.05,.5,0xfffbf0,s*.17,.06,0);q.rotation.z=s*.22;const p=box(.39,.025,.55,c.rc,s*.18,.035,0);p.rotation.z=s*.22}});
// 책 위의 독서등
{const x=-.42,z=-.2;cyl(.1,.12,.03,0x2e3338,x,T,z,14);cyl(.012,.012,.46,0x2e3338,x,T+.03,z,6);const a=cyl(.012,.012,.3,0x2e3338,0,0,0,6);a.position.set(x+.1,T+.56,z+.05);a.rotation.z=-1.0;const s=cyl(.05,.14,.14,c.dc,x+.22,T+.5,z+.1,14);s.rotation.z=-.25;ball(.05,0xffe9a8,x+.24,T+.5,z+.1).material.emissive.setHex(env.night?0xe0a030:0x6a5010)}
if(!far()){const q=new THREE.Group();const L=Math.min(FT[n],1.5)+.12;q.position.set(.74,.03,.1);q.rotation.z=.16;const was=world;was.add(q);world=q;for(const s of[-1,1])box(.025,L,.025,0xb98f55,0,0,s*.1);for(let i=1;i<L/.13;i++)box(.02,.018,.2,0xb98f55,0,i*.13,0);world=was}pot(c,-.72,.6)};

// 6 풍차 집: 날개가 돌아갑니다
HOME[6]=c=>{const n=c.fl,T=Y(n)+.18,r0=.52,r1=.36,x0=-.08,S=c.wc;cyl(r1,r0,T-.05,S,x0,.05,0,8);cyl(r0+.02,r0+.06,.14,0xa49a88,x0,.05,0,8,'stone');const R=y=>r0+(r1-r0)*(y-.05)/(T-.05);
for(let f=0;f<n;f++){const h=FT[f+1]-FT[f],y=Y(f)+h*.3;for(let i=0;i<8;i+=2){const a=i*.7854;if(!f&&!i)continue;const q=R(y+.1)*.95;W(c,x0+Math.sin(a)*q,y,Math.cos(a)*q,.16,h*.44,a,{a:f%2,s:f%2?undefined:c.dc,b:!i&&f?1+c.h%5:0})}if(f)cyl(R(Y(f))+.02,R(Y(f))+.02,.03,c.tr,x0,Y(f)-.02,0,8)}D(c,x0,r0*.93+.02,{c:c.dc});
// 둘레 발판
if(n>1){const y=Y(Math.max(1,n>>1)),q=R(y);cyl(q+.2,q+.2,.03,0xa8743f,x0,y,0,20);const g=ring(q+.18,.012,0x7a5233,x0,y+.17,0);g.rotation.x=1.571;if(!far())for(let i=0;i<16;i++){const a=i*.3927;box(.018,.17,.018,0x7a5233,x0+Math.sin(a)*(q+.18),y,Math.cos(a)*(q+.18))}if(!far())for(let i=0;i<8;i++){const a=i*.7854+.39,b=box(.025,.24,.025,0x7a5233,x0+Math.sin(a)*(q+.07),y-.2,Math.cos(a)*(q+.07));b.rotation.y=a;b.rotation.x=.7}}
cyl(r1+.05,r1+.05,.04,c.tr,x0,T,0,16);const dm=dome(r1+.04,c.rc,x0,T+.03,0);dm.scale.y=1.1;ball(.035,0xf0c23c,x0,T+.03+(r1+.04)*1.1,0);
const hy=T+.1,hz=r1+.2,ax=cyl(.05,.05,.24,0x5a3d28,0,0,0,8);ax.rotation.x=1.571;ax.position.set(x0,hy,hz-.12);const o={p:[x0,hy,hz],a:[0,0,-1],s:.75,h:rnd(c,2)},hub=cz(.07,.06,0x5a3d28,x0,hy,hz+.02,null,10);live(hub,'돌기',o);const L=Math.min(.86,hy-.16);
for(let i=0;i<4;i++){const a=i*1.5708+.3,dx=Math.sin(a),dy=Math.cos(a),put=(w,h,q,cc,u,v,zz)=>{const m=new THREE.Mesh();const b=box(w,h,q,cc,0,0,0);b.position.set(x0+dx*u+dy*v,hy+dy*u-dx*v,hz+zz);b.rotation.z=-a;live(b,'돌기',o)};put(.03,L,.025,0x5a3d28,L/2,0,.02);put(.17,L*.76,.008,0xfaf3e2,L*.58,.1,.018);if(!far()){for(let k=0;k<6;k++)put(.19,.012,.016,0x7a5233,L*(.22+k*.145),.09,.024);put(.012,L*.76,.016,0x7a5233,L*.58,.18,.024)}}
// 곁채
box(.5,.4,.62,c.tr,.52,.05,-.12);roof(c,.5,.3,.62,.52,.45,-.12,{w:c.tr});W(c,.56,.18,.2,.17,.17,0,{b:3});W(c,.782,.18,-.12,.17,.17,1.5708);chimney(c,.62,.5,-.28,.38,{w:.11});if(!far())for(let i=0;i<3;i++){const s=ball(.075,0xd9c08a,-.66+i*.11,.12,.6);s.scale.y=1.25;cyl(.02,.03,.03,0x8a5a34,-.66+i*.11,.2,.6,6)}};

// 7 정원 테라스집: 층마다 물러나며 나무와 꽃이 넘쳐 내립니다
HOME[7]=c=>{const n=c.fl,wd=0xa8743f,con=blend(c.wc,0xffffff,.35);let w=1.42,d=1.18;for(let f=0;f<n;f++){const y=Y(f),h=FT[f+1]-FT[f],W1=w,D1=d,o=(f%2?1:-1)*Math.min(.09,.5/n)*(f?1:0),nw=Math.max(.72,W1-.62/n),nd=Math.max(.62,D1-.5/n);const z=-(1.18-D1)/2;
box(W1-.12,h-.06,D1-.12,f%2?blend(wd,0xffffff,.12):con,o,y,z,f%2?'brick':null);box(W1+.06,.06,D1+.06,con,o,y+h-.06,z);
// 넓은 유리
const g=(x,ww)=>{live(plane(ww,h-.16,c.gl,x,y+.04,z+D1/2-.055,c.lit),'창',{h:(x+f*.31+1)%1});if(!far()){for(let i=0;i<=Math.round(ww/.18);i++)box(.014,h-.14,.016,0x3a3f44,x-ww/2+i*ww/Math.round(ww/.18),y+.03,z+D1/2-.05)}};if(f){g(o,hi(c)?(W1-.3)*.5:W1-.3)}else{g(o+.3,.5);D(c,o-.32,z+D1/2-.05,{c:wd,roof:0,t:0x3a3f44});box(.46,.03,.3,c.rc,o-.32,.52,z+D1/2+.08)}
for(const s of[-1,1])for(const q of hi(c)?[0]:[-.2,.2])W(c,o+s*(W1/2-.05),y+h*.28,z+q*D1,.18,h*.44,s*1.5708,{t:0x3a3f44});W(c,o,y+h*.28,z-D1/2+.05,W1*.5,h*.44,3.1416,{t:0x3a3f44});
// 난간 유리와 늘어진 화초
const yy=y+h;if(!far()){const m=Math.round(W1/.12);for(let i=0;i<m;i++){const x=o-W1/2+.06+i*(W1-.12)/(m-1),k=(i*7+f*5+c.h)%5,L={p:[x,yy,z+D1/2],m:.3,h:(i*.17)%1};live(leaf(.06+k*.008,green(c,i+f),x,yy+.05,z+D1/2),'바람',L);if(k<3)leaf(.045,green(c,i+1),x,yy-.05,z+D1/2+.035);if(k<2&&!mid1()){leaf(.036,green(c,i),x,yy-.12,z+D1/2+.035);leaf(.026,green(c,i+2),x,yy-.18,z+D1/2+.035)}if(k===3&&!c.snow)leaf(.034,BLOOM[(i+c.h)%6],x,yy+.1,z+D1/2+.02)}for(const s of[-1,1])for(let i=0;i<4;i++)leaf(.055,green(c,i),o+s*W1/2,yy+.03,z+(i-1.5)*D1*.24)}else for(let i=0;i<4;i++)leaf(.09,green(c,i),o+(i-1.5)*W1*.27,yy+.03,z+D1/2);
if(f<n-1&&!mid1()&&f%2===0){const x=o+W1/2-.16,L={p:[x,yy,z+D1/2-.16],m:.25,h:.4};cyl(.012,.018,.2,0x7a5233,x,yy,z+D1/2-.16,5);for(let i=0;i<4;i++)live(leaf(.075,green(c,i),x+Math.sin(i*1.6)*.05,yy+.24+(i%2)*.06,z+D1/2-.16+Math.cos(i*1.6)*.05),'바람',L)}w=nw;d=nd}
// 옥상 정자와 물놀이장
const T=Y(n),z=-(1.18-d)/2;box(.44,.05,.34,0xf4f1e8,-.12,T,z+.04);box(.38,.012,.28,0x55c3e6,-.12,T+.045,z+.04,null,{emissive:0x0a3040});for(const a of[-1,1])for(const b of[-1,1])box(.025,.34,.025,wd,.24+a*.13,T,z+b*.15);for(let i=0;i<5;i++)box(.34,.022,.03,wd,.24,T+.34,z-.15+i*.075);cyl(.008,.008,.34,0xffffff,-.32,T,z-.14,5);const u=cyl(0,.17,.09,c.rc,-.32,T+.32,z-.14,8)};

// 8 둥근 지붕 전당: 회랑과 금빛 살의 돔
HOME[8]=c=>{const n=c.fl,r=.6,T=Y(n),L=blend(c.wc,0xffffff,.3),au=0xe3b23c;cyl(.8,.84,.06,0xcfc8b8,0,.04,0,28);cyl(r,r,FT[n],L,0,.05,0,28);D(c,0,r+.03,{a:1,k:1.1,c:c.dc});
for(let f=0;f<n;f++){const h=FT[f+1]-FT[f],N=hi(c)?5:9;for(let i=0;i<N;i++){const a=i/N*6.283;if(!f&&(i===0))continue;W(c,Math.sin(a)*(r+.012),Y(f)+h*.24,Math.cos(a)*(r+.012),.16,h*.4,a,{a:1,t:blend(L,0xffffff,.6)});}if(!f){for(let i=0;i<14;i++){const a=(i+.5)/14*6.283;cyl(.025,.032,h-.06,0xfdfaf2,Math.sin(a)*(r+.14),.1,Math.cos(a)*(r+.14),8)}cyl(r+.2,r+.2,.06,L,0,Y(1)-.04,0,28);if(!far())for(let i=0;i<28;i++){const a=i/28*6.283;if(i%2)leaf(.045,green(c,i),Math.sin(a)*(r+.17),Y(1)+.04,Math.cos(a)*(r+.17));else if(!c.snow)leaf(.03,BLOOM[(c.h+i)%6],Math.sin(a)*(r+.18),Y(1)+.06,Math.cos(a)*(r+.18))}}else cyl(r+.035,r+.035,.04,blend(L,0xffffff,.5),0,Y(f)-.02,0,28)}
cyl(r+.09,r+.04,.08,L,0,T-.02,0,28);if(!far())for(let i=0;i<24;i++){const a=i/24*6.283;ball(.026,au,Math.sin(a)*(r+.06),T+.08,Math.cos(a)*(r+.06))}cyl(r-.1,r-.06,.18,L,0,T+.05,0,24);for(let i=0;i<10;i++){const a=i*.6283;W(c,Math.sin(a)*(r-.07),T+.1,Math.cos(a)*(r-.07),.09,.07,a,{a:1})}
const y=T+.22,R=r-.04,dm=dome(R,c.rc,0,y,0,{roughness:.45});dm.scale.y=1.12;cyl(R+.03,R+.03,.035,au,0,y-.02,0,28);if(!far())for(let i=0;i<8;i++)at(0,y,0,i*.7854,()=>{const q=mesh(new THREE.TorusGeometry(R+.004,.014,4,14,1.5),au,0,0,0);q.scale.y=1.12});
const t=y+R*1.12;cyl(.12,.14,.05,au,0,t-.04,0,12);for(let i=0;i<6;i++){const a=i*1.047;cyl(.012,.012,.15,0xfdfaf2,Math.sin(a)*.09,t,Math.cos(a)*.09,5)}ball(.05,0xffe9a8,0,t+.07,0).material.emissive.setHex(env.night?0xe0a030:0x5a4514);cyl(0,.14,.16,c.rc,0,t+.15,0,12);flagpole(c,0,t+.29,0,.3,c.dc);
for(const s of[-1,1]){const x=s*.62,z=.36,h=.62;cyl(.13,.14,h,L,x,.05,z,12);W(c,x,.3,z+.13,.08,.14,0,{a:1});cyl(.16,.15,.03,au,x,.05+h,z,12);dome(.14,c.rc,x,.08+h,z).scale.y=1.25;ball(.022,au,x,.1+h+.17,z)}};

// 9 세모 산장: 전면 유리와 나무 마루, 줄 전구
HOME[9]=c=>{const n=c.fl,F=c.F,T=F>2?1.6+FT[F]-FT[2]:1.25+n*.24,w=1.36,d=1,wd=0x9a6236,z=d/2;const s0=new THREE.Shape();s0.moveTo(-w/2,0);s0.lineTo(w/2,0);s0.lineTo(0,T);const g=new THREE.ExtrudeGeometry(s0,{depth:d,bevelEnabled:false});g.translate(0,.05,-d/2);mesh(g,blend(wd,0xffffff,.22),0,0,0);
const a=Math.atan2(T,w/2),L=Math.hypot(w/2,T)+.2;for(const s of[-1,1]){const q=(h,dd,cc,t,off,zz)=>{const b=box(L,h,dd,cc,0,0,0,t);b.position.set(s*(w/4+Math.sin(a)*off+.02),T/2+Math.cos(a)*off,zz);b.rotation.z=-s*a;return b};q(.07,d+.34,c.rc,'tile',.035,.04);if(!far())for(const f of[-1,1])q(.09,.04,0xf4ead6,null,.02,.04+f*(d/2+.185))}box(.08,.06,d+.36,blend(c.rc,0,.3),0,T+.08,.04);
const half=y=>w/2*(1-y/T);
for(let f=0;f<n;f++){const top=F>2?FT[f+1]*(T-.42)/FT[F]:(f+1)*(T-.5)/n,y0=F>2?FT[f]*(T-.42)/FT[F]:f*(T-.5)/n,h=top-y0;if(f){box(half(y0)*2-.06,.045,.06,wd,0,.03+y0,z+.01)}
const W1=half(top)*2-.12;if(W1<.12)continue;if(!f){for(const s of[-1,1]){const x=s*(.17+(W1/2-.17)/2+.01),q=W1/2-.2;if(q>.08){box(q+.05,h-.12,.03,0xf4ead6,x,.13,z);live(plane(q,h-.17,c.gl,x,.155,z+.02,c.lit),'창',{h:.4})}}D(c,0,z,{y:.09,roof:0,c:c.dc});continue}
const N=Math.max(1,Math.round(W1/(hi(c)?.42:.24)));for(let i=0;i<N;i++){const x=(i-(N-1)/2)*W1/N;box(W1/N-.01,h-.07,.03,0xf4ead6,x,.08+y0,z);live(plane(W1/N-.05,h-.11,c.gl,x,.1+y0,z+.02,c.lit),'창',{h:(f*.3+i*.21)%1})}
if(f===1||f%3===1&&half(y0)>.35)balcony(c,0,.075+y0,z,half(y0)*2+.02,.16,0,{r:0x7a5233,f:wd,g:1});W(c,0,.1+y0,-z-.012,.2,Math.min(.24,h*.5),3.1416)}
{const p=new THREE.Shape(),b=T-.4,h=half(b)-.07;if(h>.05){p.moveTo(-h,0);p.lineTo(h,0);p.lineTo(0,.3);const q=mesh(new THREE.ShapeGeometry(p),c.gl,0,.09+b,z+.02,null,c.lit);live(q,'창',{h:.2})}}
box(1.62,.06,.36,wd,0,.05,.7,'brick');if(!far()){for(const s of[-1,1]){for(let i=0;i<3;i++)box(.03,.18,.03,wd,s*(.36+i*.21),.11,.86);box(.46,.022,.03,wd,s*.57,.28,.86);box(.022,.3,.022,wd,s*.78,.11,.86)}for(let i=0;i<9;i++){const t=i/8;ball(.02,0xffe9a8,-.76+t*1.52,.66-Math.sin(t*3.1416)*.14,.86).material.emissive.setHex(env.night?0xe0a030:0x7a5c18)}for(const s of[-1,1])box(.02,.6,.02,wd,s*.78,.08,.86)
for(let i=0;i<7;i++){const q=cyl(.035,.035,.2,[0x9a6a42,0xb98f55][i%2],0,0,0,7);q.rotation.x=1.571;q.position.set(.6+(i%4)*.07+(i>3?.035:0),.09+(i>3?.06:0),-.62)}}
cyl(.05,.05,.5,0x4a4f58,-.24,T*.55+.1,-.25,8);cyl(.07,.05,.05,0x4a4f58,-.24,T*.55+.6,-.25,8);smoke(-.24,T*.55+.68,-.25,.95)};

// 10 시계탑: 지금 시각을 가리키는 시계와 흔들리는 종
HOME[10]=c=>{const n=c.fl,w=.86,T=Y(n),st=blend(c.wc,0xffffff,.55);box(1.3,.44,1.02,c.wc,0,.05,-.02,'brick');band(1.3,1.02,.47,st,0,-.02);for(const s of[-1,1]){frus(.3,1.1,.06,.9,.2,c.rc,s*.55,.52,-.02,'tile');W(c,s*.53,.18,.5,.14,.2,0,{a:1});W(c,s*.662,.18,0,.2,.2,s*1.5708,{a:1})}
box(w,FT[n],w,c.wc,0,.05,0,'brick');quoin(w,w,.05,T,st);walls(c,w,w,{n:2,m:2,w:.16,from:1,st:{a:1,t:st}});D(c,0,.51,{a:1,k:1.05});for(let f=1;f<n;f++)band(w,w,Y(f)-.02,st,0,0,.04,.05);
band(w,w,T-.02,st,0,0,.07,.16);const y=T+.05,H=.56;box(w-.02,H,w-.02,blend(c.wc,0xffffff,.1),0,y,0);
for(let i=0;i<4;i++)at(0,0,0,i*1.5708,()=>{const z=w/2,r=.23,Yc=y+H/2;cz(r+.035,.05,0xe3b23c,0,Yc,z,null,26);cz(r,.06,0xfffaf0,0,Yc,z+.004,env.night?{emissive:0x8a6a30}:null,26);if(!far())for(let k=0;k<12;k++){const a=k*.5236,q=box(k%3?.012:.02,k%3?.026:.045,.008,0x2b2b30,0,0,0);q.position.set(Math.sin(a)*(r-.035),Yc+Math.cos(a)*(r-.035),z+.037);q.rotation.z=-a}
const o={p:[0,Yc,z+.04],a:[0,0,1]};live(box(.026,.13,.01,0x1f2024,0,Yc-.02,z+.042),'시계',{...o,s:1});live(box(.018,.19,.01,0x1f2024,0,Yc-.025,z+.05),'시계',{...o,s:2});cz(.02,.02,0xe3b23c,0,Yc,z+.055,null,8)});
band(w,w,y+H,st,0,0,.06,.14);const b=y+H+.06;for(const s of[-1,1])for(const t of[-1,1]){box(.1,.4,.1,st,s*(w/2-.07),b,t*(w/2-.07));cyl(0,.075,.2,c.rc,s*(w/2-.0),b+.02,t*(w/2-.0),4)}
const o={p:[0,b+.36,0],a:[0,0,1],m:.42,s:1.15,h:rnd(c,4)};live(cyl(.05,.14,.2,0xd9a030,0,b+.1,0,14),'흔들',o);live(cyl(.15,.15,.02,0xb9822a,0,b+.085,0,14),'흔들',o);live(ball(.03,0x5a4020,0,b+.07,0),'흔들',o);box(w-.1,.03,.03,0x5a3d28,0,b+.35,0);
band(w-.1,w-.1,b+.4,st,0,0,.05,.12);frus(w+.1,w+.1,.5,.5,.16,c.rc,0,b+.45,0,'tile');frus(.5,.5,.02,.02,.78,c.rc,0,b+.61,0,'tile');ball(.035,0xf0c23c,0,b+1.4,0);flagpole(c,0,b+1.38,0,.26,c.dc)};

// 11 기와집: 들린 처마와 창호 불빛, 청사초롱. 층이 오르면 누각이 됩니다
HOME[11]=c=>{const n=c.fl,P=n>2?(FT[n]+.5)/n:.86,RC=c.dk,wood=0x8a4a30;box(1.62,.1,1.34,0xb9b2a4,0,.05,0,'stone');box(1.5,.07,1.22,0xcfc8b8,0,.15,0,'stone');
for(let f=0;f<n;f++){const top=f===n-1,k=1-f*(n>2?.42/n:.24),w=1.22*k,d=.84*k,y=.22+f*P,b=n>2?P*.56:.46;box(w,b,d,c.wc,0,y,0);
for(let i=0;i<=3;i++)for(const s of[-1,1])cyl(.03,.03,b+.02,wood,-w/2+w*i/3,y,s*(d/2+.02),8);for(const s of[-1,1])box(w+.04,.045,.04,wood,0,y+b-.06,s*(d/2+.015));
// 창호: 불빛이 비치는 문살
for(let i=0;i<3;i++)for(const s of[-1,1]){if(!f&&i===1&&s>0||f&&hi(c)&&i!==1)continue;const x=-w/3+w*i/3,ww=w/3-.09,hh=b*.62;at(x,y+b*.14,s*(d/2+.004),s>0?0:3.1416,()=>{box(ww+.02,hh+.02,.02,wood,0,-.01,0);live(plane(ww-.01,hh-.01,blend(c.gl,0xfff6e0,.4),0,.005,.013,c.lit),'창',{h:(i*.3+f*.23)%1});if(!far()){for(let j=1;j<4;j++)plane(.007,hh,wood,-ww/2+ww*j/4,0,.018);for(const j of mid1()?[.5]:[.25,.5,.75])plane(ww,.007,wood,0,hh*j,.019)}})}
for(const s of[-1,1])W(c,s*(w/2+.006),y+b*.2,0,d*.36,b*.45,s*1.5708,{t:wood});
if(f&&!far()){for(const s of[-1,1]){box(w+.2,.02,.02,wood,0,y+.13,s*(d/2+.1));box(w+.2,.02,.1,wood,0,y,s*(d/2+.07));for(let i=0;i<=8;i++)box(.014,.13,.014,wood,-w/2-.1+i*(w+.2)/8,y,s*(d/2+.1))}}
giwa(w+.5,d+.52,top?.42:n>2?P-b+.1:.36,RC,0,y+b+.02,0,top?.34:.55);if(!far())for(const s of[-1,1])chorong(c,s*(w/2+.17),y+b+.03,d/2+.17)}
D(c,0,.45,{y:.22,c:wood,roof:0,step:0,t:0x6a3a26});for(let i=0;i<3;i++)box(.44+i*.06,.05,.12,0xb0a898,0,.15-i*.045,.68+i*.07);
if(!far()){for(let i=0;i<4;i++){const r=.07-(i%3)*.012,q=ball(r,0x6a4030,-.7+(i%2)*.11,.05+r*.9,-.42+i*.12);q.scale.y=1.15;cyl(r*.7,r*.75,.02,0x55321f,-.7+(i%2)*.11,.05+r*1.85,-.42+i*.12,10)}
const L={p:[.74,.1,.42],m:.22,h:.2};cyl(.018,.03,.42,0x6a4a34,.74,.05,.42,6);for(let i=0;i<6;i++)live(leaf(.12,c.snow?green(c,i):[0x6b9a4a,0x7dab55][i%2],.74+Math.sin(i*1.05)*.1,.5+(i%3)*.09,.42+Math.cos(i*1.05)*.1),'바람',L);for(let i=0;i<7;i++)live(leaf(.028,0xf07a28,.74+Math.sin(i*.9)*.17,.46+(i%3)*.1,.42+Math.cos(i*.9)*.17),'바람',L)}};

// 12 나무 위의 집: 큰 나무 줄기를 감고 오르는 오두막과 그네
HOME[12]=c=>{const n=c.fl,tr=0x7a5233,H=FT[n],top=.62+H;cyl(.17,.26,top+.3,tr,0,.03,-.08,9);for(let i=0;i<5;i++){const a=i*1.257+.3,q=cyl(.03,.09,.34,tr,Math.sin(a)*.24,-.04,-.08+Math.cos(a)*.24,6);q.rotation.order='YXZ';q.rotation.y=a;q.rotation.x=.95}
for(let f=0;f<n;f++){const y=.6+FT[f],h=FT[f+1]-FT[f],a=f*.55*(c.h%2?1:-1),k=1-f*.3/n;at(0,y,-.08,a,()=>{const z=.2;cyl(.6*k,.56*k,.045,0xa8743f,0,-.045,z*.5,14);const w=.74*k,d=.6*k;box(w,h-.07,d,f%2?blend(c.wc,0,.06):c.wc,0,0,z*.7,'brick');W(c,-w*.24,h*.26,z*.7+d/2+.012,.15,h*.42,0,{b:1+(f+c.h)%5,s:c.dc});if(f)W(c,w*.24,h*.26,z*.7+d/2+.012,.15,h*.42,0,{s:c.dc});for(const s of[-1,1])W(c,s*(w/2+.012),h*.26,z*.7,.17,h*.42,s*1.5708,{});if(f===n-1)roof(c,w,.44,d,0,h-.07,z*.7,{o:.24});else frus(w+.22,d+.22,w-.04,d-.04,.1,c.rc,0,h-.1,z*.7,'tile');
if(!f){at3(w*.22,0,z*.7+d/2,()=>{box(.21,.36,.03,0xf4efe2,0,0,0);box(.16,.33,.04,c.dc,0,0,.004);ball(.012,0xf0c23c,.05,.16,.03)})}if(!far())for(let i=0;i<9;i++){const q=-1.3+i*.33;box(.016,.13,.016,tr,Math.sin(q)*.57*k,0,z*.5+Math.cos(q)*.57*k)}})}
// 잎: 바람에 천천히 흔들립니다
const L={p:[0,.2,-.08],m:.012+.02/(1+n),s:.9,h:rnd(c,6)},ks=c.snow?[0xe3edf0,0xd3e2e5,0xf2f7f8]:[0x5fa85a,0x4a8f47,0x79b95c,0x3f8142];for(let i=0;i<(far()?5:12);i++){const a=i*2.4,q=.34+.24*((i*.618)%1),y=top+.02+(i*.37%1)*.62;if(Math.cos(a)>.45&&y<top+.3)continue;const b=live(mesh(new THREE.IcosahedronGeometry(.27+(i%3)*.05,1),ks[i%4],Math.sin(a)*q,y,-.22+Math.cos(a)*q*.8),'바람',L);b.scale.y=.82}for(let f=1;f<n;f+=2)for(const s of[-1,1])live(mesh(new THREE.IcosahedronGeometry(.2,1),ks[(f+s+4)%4],s*.5,.55+FT[f],-.42),'바람',{...L,p:[0,.4+FT[f],-.42],m:.12});
// 사다리, 그네, 등불
for(const s of[-.08,.08]){const q=cyl(.013,.013,.66,0xb98f55,.18+s,.02,.62,5);q.rotation.x=-.16}for(let i=0;i<5;i++)box(.16,.018,.02,0xb98f55,.18,.08+i*.115,.66-i*.018);
{const x=-.62,y=.86,z=.12,o={p:[x,y,z],a:[1,0,0],m:.4,s:1};const b=cyl(.03,.045,.62,tr,0,0,0,6);b.position.set(-.36,y+.02,z-.06);b.rotation.z=1.5;for(const s of[-.07,.07])live(cyl(.006,.006,.56,0xd9c08a,x+s,y-.56,z,4),'흔들',o);live(box(.2,.025,.09,0xb4472e,x,y-.58,z),'흔들',o)}
if(!far())for(const s of[-1,1])lantern(c,s*.3,.5,.42)};

// 13 작은 성: 깃발 날리는 네 탑과 격자 성문
HOME[13]=c=>{const n=c.fl,T=Math.max(.75,FT[n]*.9),S=blend(c.wc,0xb0a894,.3),S2=blend(S,0xffffff,.22),cren=(w,d,y,x,z)=>{if(far()){box(w,.08,d,S2,x,y,z);return}const m=Math.round(w/.13),k=Math.round(d/.13);for(let i=0;i<m;i++)for(const s of[-1,1])box(.07,.09,.06,S2,x-w/2+.035+i*(w-.07)/(m-1),y,z+s*(d/2-.03));for(let i=1;i<k-1;i++)for(const s of[-1,1])box(.06,.09,.07,S2,x+s*(w/2-.03),y,z-d/2+.035+i*(d-.07)/(k-1))};
box(1.08,T*.72,.84,S,0,.05,0,'stone');cren(1.12,.88,.05+T*.72,0,0);box(1.14,.06,.9,S2,0,.0+T*.72,0);
const K=T+.42;box(.52,K,.46,S,0,.05,-.14,'stone');box(.6,.06,.54,S2,0,K+.02,-.14);cren(.6,.54,K+.08,0,-.14);cyl(0,.32,.52,c.rc,0,K+.1,-.14,16,'tile');flagpole(c,0,K+.6,-.14,.36,c.dc);
const tw=(x,z,r,h,rf)=>{cyl(r,r*1.12,h,S,x,.05,z,16,'stone');cyl(r*1.22,r,.1,S2,x,h-.02,z,16);if(!far())for(let i=0;i<8;i++){const a=i*.7854,q=box(.06,.07,.05,S2,x+Math.sin(a)*r*1.1,h+.08,z+Math.cos(a)*r*1.1);q.rotation.y=a}cyl(0,r*1.18,rf,c.rc,x,h+.08,z,16,'tile');ball(.022,0xf0c23c,x,h+.08+rf,z);for(let y=.45;y<h-.12;y+=hi(c)?.8:.46)for(const a of[0,x>0?1.2:-1.2])W(c,x+Math.sin(a)*(r*1.07),y,z+Math.cos(a)*(r*1.07),.07,.15,a,{a:1,t:S2})};
tw(-.56,.36,.2,T+.2,.46);tw(.56,.36,.2,T+.04,.42);tw(-.52,-.4,.17,T+.36,.44);tw(.52,-.4,.17,T+.5,.46);for(const [x,h] of[[-.56,T+.2],[.52,T+.5]]){const z=x<0?.36:-.4,y=h+.52;cyl(.007,.007,.2,0x8d8f92,x,y,z,4);flagOf(x,y+.13,z,.2,.11,c.dc)}
// 성문
{const z=.43;box(.4,.44,.08,S2,0,.05,z);cz(.2,.08,S2,0,.49,z,null,18);box(.28,.4,.09,0x4a3323,0,.05,z+.004);cz(.14,.09,0x4a3323,0,.45,z+.004,null,16);if(!far()){for(let i=0;i<5;i++)box(.012,.46,.01,0x2a2c30,-.11+i*.055,.05,z+.054);for(let i=0;i<4;i++)box(.27,.012,.01,0x2a2c30,0,.12+i*.11,z+.056)}box(.34,.03,.36,0x8a5a34,0,.04,.64,'brick')}
for(const s of[-1,1]){W(c,s*.3,.05+T*.42,.425,.09,.17,0,{a:1,t:S2});drape(s*.17,K-.03,.15,.12,Math.min(.46,K-T*.72-.08),c.dc);box(.15,.02,.02,0xf0c23c,s*.17,K-.035,.145)}for(let f=2;f<n;f++)W(c,0,Y(f)-.12<T*.72?Y(f)-.12:Y(f)-.12,f*.5<T*.72/.5?.43:.095,.11,.17,0,{a:1,t:S2});for(let f=0;f<n;f++)for(const s of[-1,1])if(Y(f)+.4<T*.72)W(c,s*.552,Y(f)+.14,0,.1,.18,s*1.5708,{a:1,t:S2});ivy(c,.32,.08,.43,.18,T*.6,0,10)};

// 14 연필 탑: 육각 연필, 나뭇결 깎인 끝, 종이비행기
HOME[14]=c=>{const n=c.fl,T=FT[n]+.42,r=.46;cyl(r+.02,r-.03,.16,0xf08aa0,0,.05,0,24);for(let i=0;i<4;i++)cyl(r+(i%2?.005:.03),r+(i%2?.005:.03),.045,i%2?0xa9b1b8:0xd5dbe0,0,.2+i*.045,0,24);
const y0=.38,ap=r*.866;for(let i=0;i<6;i++){const a=i*1.0472;at(0,y0,0,a,()=>{box(r+.004,T,.1,i%2?c.rc:blend(c.rc,0xffffff,.16),0,0,ap-.05);if(!far())box(.02,T,.012,blend(c.rc,0,.22),r/2,0,ap-.012)})}cyl(r-.06,r-.06,T,c.rc,0,y0,0,6);
for(let f=0;f<n;f++){const h=FT[f+1]-FT[f];for(let i=0;i<6;i++){const a=i*1.0472;if(f===0&&i===0||hi(c)&&i%2)continue;W(c,Math.sin(a)*(ap+.012),y0+.22+FT[f]+h*.0,Math.cos(a)*(ap+.012),.17,h*.46,a,{a:f%2===0,b:(i+f+c.h)%5===0?1+i%5:0})}}
D(c,0,ap+.05,{a:1,k:1.05});box(.46,.44,.12,0xf4efe2,0,.05,ap-.02);
const y=y0+T;
cyl(.13,r-.015,.52,0xecc994,0,y-.01,0,24);if(!far())for(let i=0;i<12;i++){const a=i*.5236,q=box(.012,.5,.008,0xd4a868,0,0,0);q.rotation.order='YXZ';q.rotation.y=a;q.rotation.x=-.555;q.position.set(Math.sin(a)*.293,y+.25,Math.cos(a)*.293)}cyl(.0,.135,.24,blend(c.dc,0x222226,.4),0,y+.51,0,16);
// 지우개와 자
if(!far()){box(.24,.12,.14,0xfdfdfb,.66,.05,.5);box(.13,.125,.145,0x3f7fc4,.72,.049,.5);const q=box(.09,1.0,.018,0xf5d76a,-.66,.05,.1);q.rotation.z=.2;for(let i=0;i<9;i++){const m=box(i%2?.025:.045,.008,.021,0x5a4a2a,-.66+.03-(.1+i*.1-.5)*.2,.1+i*.1,.1);m.rotation.z=.2}
const o={p:[0,y+.2,0],m:.95,s:.7,h:rnd(c,7)};for(const s of[-1,1]){const w=mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,.17,s*.12,.03,-.1,0,0,-.1,0,0,.17,0,0,-.1,s*.12,.03,-.1]),3)),0xffffff,0,y+.2,0);w.geometry.computeVertexNormals();live(w,'새',o)}}};

// 15 물결 지붕집: 비늘 기와가 물결치고 색 조각이 박힌 집
HOME[15]=c=>{const n=c.fl,T=FT[n]+.06,sx=.68,sz=.53,se=(a,k=1)=>{const s=Math.sin(a),q=Math.cos(a),m=Math.pow(Math.pow(Math.abs(s),3.6)+Math.pow(Math.abs(q),3.6),-1/3.6);return[s*m*sx*k,q*m*sz*k]};
const shell=(y0,y1,f,col,t,top)=>{const N=far()?18:36,M=far()?2:Math.max(2,Math.round((y1-y0)/.12)),P=[],U=[],X=[];for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const a=i/N*6.2832,p=se(a,f(a,j/M));P.push(p[0],y0+(y1-y0)*j/M+(top?top(a,j/M):0),p[1]);U.push(i/N*6,(y1-y0)*j/M*1.6)}for(let j=0;j<M;j++)for(let i=0;i<N;i++){const q=j*(N+1)+i;X.push(q,q+1,q+N+1,q+1,q+N+2,q+N+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(U),2));g.setIndex(X);g.computeVertexNormals();return mesh(g,col,0,0,0,t)};
const cr=blend(c.wc,0xfff3dc,.35);shell(.05,.05+T,(a,t)=>1+.035*Math.sin(t*T*6+1)*Math.sin(a*2)+(t<.12?.05*(1-t/.12):0),cr);
const MO=[0x3f9fc4,0x57b894,0xf2b63c,0xe8705a,0x8f78cf,0xffffff];if(!mid1())for(let i=0;i<40+n*14;i++){const a=(i*2.39996)%6.283,y=.12+((i*.618)%1)*(T-.1),p=se(a,1.012);const q=mesh(new THREE.CircleGeometry(.022+(i%3)*.008,6),MO[(i+c.h)%6],p[0],y,p[1]);q.rotation.y=Math.atan2(p[0]/sx**2*1,p[1]/sz**2)}
for(let f=0;f<n;f++){const h=FT[f+1]-FT[f],y=Y(f)+h*.28;for(const [x,z,r] of[[-.36,1,0],[0,1,0],[.36,1,0],[-.36,-1,3.1416],[0,-1,3.1416],[.36,-1,3.1416],[1,0,1.5708],[-1,0,-1.5708]]){if(!f&&!x&&z>0||f&&hi(c)&&(z>0?!x:z<0&&x))continue;const X=Math.abs(x)===1?x*(sx+.025):x,Z=Math.abs(x)===1?0:z*(sz+.02);const w=.18;W(c,X,y,Z,w,h*.36,r,{a:1,t:MO[(f+c.h)%5]});if(f&&z>0&&!far()&&(f+Math.round(x*3)+c.h)%2){const q=ball(.14,blend(cr,0xffffff,.5),X,y-.04,Z+.02);q.scale.set(1.15,.5,.75);for(let k=0;k<4;k++)leaf(.036,k%2?green(c,k):c.snow?0xffffff:BLOOM[(k+f)%6],X-.09+k*.06,y+.03,Z+.1)}}}D(c,0,sz+.01,{a:1,k:1.1,c:c.dc,t:MO[c.h%5]});
// 물결치는 지붕
{const N=far()?18:40,M=far()?4:9,P=[],U=[],X=[],y=.05+T;for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const t=j/M,a=i/N*6.2832,p=se(a,1.16*Math.cos(t*1.45)+.0),lift=(1-t)*.075*Math.sin(a*5+c.h);P.push(p[0],y+.5*Math.sin(t*1.571)**.9+lift+.09*Math.sin(p[0]*5+1)*t,p[1]);U.push(i/N*7,t*1.2)}for(let j=0;j<M;j++)for(let i=0;i<N;i++){const q=j*(N+1)+i;X.push(q,q+1,q+N+1,q+1,q+N+2,q+N+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(U),2));g.setIndex(X);g.computeVertexNormals();const m=mesh(g,c.rc,0,0,0,'tile');m.material.side=2;
for(let i=0;i<(far()?4:9);i++){const x=-.44+i*(far()?.29:.11);ball(.05+.012*(i%2),i%2?c.tr:blend(c.rc,0xffffff,.35),x,y+.5+.09*Math.sin(x*5+1),0)}
// 비틀린 굴뚝
for(const [x,z,h] of[[.34,-.16,.5],[-.36,-.12,.36]]){for(let i=0;i<5;i++){const q=box(.13-i*.008,h/5+.01,.13-i*.008,cr,x,y+.32+i*h/5,z);q.rotation.y=i*.35}const b=ball(.1,MO[(c.h+(x>0))%5],x,y+.36+h,z);b.scale.y=1.1;if(!far())for(let i=0;i<6;i++)ball(.018,MO[(i+2)%6],x+Math.sin(i*1.05)*.09,y+.38+h,z+Math.cos(i*1.05)*.09)}smoke(.34,y+1.0,-.16,.9)}pot(c,.72,.58)};

// 16 운하 옆 나란한 집: 계단, 종, 목 모양 박공
HOME[16]=c=>{const n=c.fl,cs=[c.wc,WALLC[(c.h>>>3)%16],WALLC[(c.h>>>9)%16]],rs=[c.rc,snowy(ROOFS[(c.h>>>5)%16]),snowy(ROOFS[(c.h>>>11)%16])],wt=0xfdfaf2;for(let i=0;i<3;i++){const x=-.49+i*.49,dt=[.12,.34,-.02][(i+c.h)%3],T=FT[n]+dt,w=.47,d=.96,z=(i%2)*.04,k=(i+c.h)%3,B=blend(cs[i],k===1?0x8a4a3a:0xffffff,k===1?.35:.0);box(w,T,d,B,x,.05,z,k===2?null:'brick');box(w+.02,.1,d+.02,0x8a8378,x,.05,z);const f=z+d/2;
for(let j=0;j<n;j++){const h=T/n,y=.05+j*h;if(j)box(w,.025,.03,wt,x,y-.01,f);for(const s of j&&hi(c)?[0]:[-1,1]){if(!j&&s*(i===1?-1:1)<0)continue;W(c,x+s*.105,y+h*.24,f+.012,.13,h*.5,0,{t:wt,s:k===0&&j?c.dc:undefined,b:(j+i+(s>0)+c.h)%4===0?1+j%5:0})}W(c,x,y+h*.24,z-d/2-.012,.18,h*.5,3.1416,{t:wt});if(i!==1)for(const q of hi(c)?[0]:[-.22,.22])W(c,x+(i-1)*(w/2+.012),y+h*.24,z+q,.16,h*.5,(i-1)*1.5708,{t:wt})}
at3(x+(i===1?.105:-.105),0,0,()=>D(c,0,f,{k:.78,c:DOORC[(c.h+i*3)%8],roof:0}));const Y0=.05+T;
// 뒤쪽 지붕과 앞 박공
roof(c,w-.06,.34,d-.1,x,Y0-.02,z-.05,{c:rs[i],e:.02,o:.0,w:B});if(k===0){for(let s=0;s<4;s++){box(w-s*.115,.12,.07,B,x,Y0+s*.12,f-.035);box(w-s*.115+.03,.025,.09,wt,x,Y0+(s+1)*.12-.005,f-.035)}ball(.03,0xf0c23c,x,Y0+.53,f-.03)}
else if(k===1){const bell=(k2,cc,zz)=>{const q=new THREE.Shape(),W2=w/2*k2;q.moveTo(-W2,0);q.lineTo(W2,0);q.bezierCurveTo(W2*.95,.2,W2*.5,.12,W2*.5,.36);q.absarc(0,.36,W2*.5,0,3.1416);q.bezierCurveTo(-W2*.5,.12,-W2*.95,.2,-W2,0);mesh(new THREE.ExtrudeGeometry(q,{depth:.06,bevelEnabled:false,curveSegments:6}),cc,x,Y0,zz)};bell(1.12,wt,f-.075);bell(1,B,f-.06)}
else{const q=new THREE.Shape();q.moveTo(-w/2,0);q.lineTo(w/2,0);q.quadraticCurveTo(w*.22,.12,w*.2,.38);q.lineTo(-w*.2,.38);q.quadraticCurveTo(-w*.22,.12,-w/2,0);const g=new THREE.ExtrudeGeometry(q,{depth:.07,bevelEnabled:false});mesh(g,B,x,Y0,f-.07);box(w*.5,.03,.1,wt,x,Y0+.38,f-.035);cyl(0,.14,.1,wt,x,Y0+.41,f-.035,4).scale.z=.4}
if(!far()){rwin(c,x,Y0+.21,f+.01,.055,wt);box(.03,.03,.17,0x5a3d28,x,Y0+.33,f+.07);const o={p:[x,Y0+.33,f+.14],a:[0,0,1],m:.12,s:.9,h:i*.3};live(cyl(.004,.004,.2,0x6a5a40,x,Y0+.13,f+.14,4),'흔들',o);live(ring(.02,.006,0x3a3f44,x,Y0+.12,f+.14),'흔들',o)}}
chimney(c,-.25,.05+FT[n]+.2,-.2,.4,{w:.12});
if(!far()){const z=.76;for(const x of[.36,.6]){ring(.075,.009,0x2e3338,x,.125,z)}const q=box(.2,.012,.012,c.dc,.48,.17,z);box(.012,.1,.012,c.dc,.42,.13,z);box(.012,.13,.012,c.dc,.57,.12,z);box(.07,.01,.012,0x2e3338,.57,.25,z);box(.05,.014,.03,0x5a3d28,.42,.23,z)}};

// 17 찻잔 집: 김이 오르고 티백 꼬리표가 흔들립니다. 층마다 찻잔 하나
HOME[17]=c=>{const n=c.fl,P=n>1?FT[n]/n+.02:.62,H=P+.08,au=0xe3b23c;cyl(.8,.62,.07,c.wc,0,.05,0,30);cyl(.805,.8,.02,au,0,.115,0,30);
for(let f=0;f<n;f++){const k=1-f*.22/n,y=.12+f*P,s=f%2?-1:1,col=f%2?c.tr:c.wc,pr=t=>(.4+.22*Math.sin(Math.min(1,t*1.12)*1.4))*k;const pts=[];for(let i=0;i<=9;i++)pts.push(new THREE.Vector2(pr(i/9),i/9*H));mesh(new THREE.LatheGeometry(pts,far()?14:28),col,0,y,0);ring(pr(1),.016,au,0,y+H,0).rotation.x=1.571;cyl(pr(.12)+.01,pr(.1)+.01,.05,c.rc,0,y+.02,0,28);
const g=ring(.15*k,.036,col,s*(pr(.6)+.07*k),y+H*.55,0);g.scale.y=1.15;for(let i=0,N=hi(c)?4:7;i<N;i++){const a=i*6.283/N+(f%2)*.4;if(!f&&!i)continue;if(Math.abs(Math.sin(a)*s-1)<.12)continue;W(c,Math.sin(a)*(pr(.5)+.012),y+H*.3,Math.cos(a)*(pr(.5)+.012),.14,H*.28,a,{a:1,t:i%2?c.rc:au})}
if(!mid1())for(let i=0;i<7;i++){const a=i*.8976+.449+(f%2)*.4,q=pr(.8)+.004;for(let j=0;j<5;j++){const b=j*1.2566;const m=mesh(new THREE.CircleGeometry(.016,6),c.rc,Math.sin(a)*q+Math.cos(a)*Math.cos(b)*.022,y+H*.78+Math.sin(b)*.022,Math.cos(a)*q-Math.sin(a)*Math.cos(b)*.022);m.rotation.y=a}const m=mesh(new THREE.CircleGeometry(.012,6),au,Math.sin(a)*(q+.004),y+H*.78,Math.cos(a)*(q+.004));m.rotation.y=a}}
D(c,0,.47,{a:1,y:.12,c:c.dc,t:au,step:0});for(let i=0;i<2;i++)box(.4+i*.08,.05,.13,0xcfc8b8,0,.08-i*.035,.58+i*.1);
const k=1-(n-1)*.22/n,T=.12+(n-1)*P+H,R=.62*k;cyl(R-.05,R-.05,.02,0x8a5230,0,T-.05,0,26);for(let i=0;i<3;i++){const q=ball(.09,0xfff6e6,Math.sin(i*2.1)*.18,T-.03,Math.cos(i*2.1)*.18);q.scale.y=.45}smoke(-.1,T+.02,0,1.15,.85,0xffffff,far()?2:5);smoke(.14,T,.05,.9,.7,0xffffff,far()?1:4);
const sp=cyl(.016,.016,.72,0xd5dbe0,0,0,0,7);sp.position.set(.3*k,T+.2,-.16);sp.rotation.z=-.5;ball(.06,0xd5dbe0,.3*k+.18,T+.53,-.16).scale.set(1,1.4,.5);
{const x=.2,z=R*.96,o={p:[x,T,z],a:[1,0,.2],m:.12,s:1,h:.3};live(cyl(.005,.005,.26,0xfdfaf2,x,T-.26,z+.02,4),'흔들',o);live(box(.12,.13,.014,0xfdfaf2,x,T-.39,z+.025),'흔들',o);live(box(.075,.06,.018,c.dc,x,T-.355,z+.025),'흔들',o)}
if(!far()){for(let i=0;i<3;i++){cyl(.1,.1,.035,[0xd9a560,0xc98d48][i%2],-.62+i*.02,.13+i*.035,.42,14);for(let j=0;j<3;j++)ball(.012,0x5a3018,-.62+i*.02+Math.sin(j*2)*.05,.168+i*.035,.42+Math.cos(j*2)*.05)}const s=box(.1,.1,.1,0xffffff,.62,.13,.42);s.rotation.y=.4;const q=box(.09,.09,.09,0xfaf7f0,.55,.13,.32);q.rotation.y=.9}};
// places.js가 같은 창과 문, 지붕을 씁니다
HOME.K={far,mid1,at,plane,hi,Y,W,D,balcony,band,frus,roof,chimney,dormer,ivy,walls,quoin,giwa,flagpole,hangSign,lantern,pot,leaf,green,posy};
HOME.near=()=>!mid1();HOME.giwa=giwa;HOME.pot=pot;HOME.posy=posy;HOME.leaf=leaf;HOME.green=green;HOME.BLOOM=BLOOM;
}
