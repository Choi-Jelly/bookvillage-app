// ---------- 살아 움직이는 마을: 바람, 연기, 깃발, 풍차, 종, 시계, 창문 불빛, 새와 나비 ----------
// 움직임은 모두 그래픽 칩(셰이더)이 계산합니다. 물건마다 자바스크립트를 돌리지 않아 집이 많아도 휴대폰이 거의 더 일하지 않습니다.
// 쓰는 법: 물건을 그린 뒤 live(물건, 종류, 설정)을 부르면 bake()가 움직이는 조각끼리 모아 이 파일의 셰이더를 입힙니다.
// 이 파일은 index.html보다 먼저 읽히고, index.html의 함수는 불릴 때 찾아 씁니다.
const LV={바람:1,돌기:2,깃발:3,연기:4,흔들:5,둥실:6,새:7,나비:8,시계:9,창:10,흐름:11,물줄기:12};
// p 중심(물건이 놓인 곳의 좌표), a 축이나 방향, s 빠르기, m 크기, h 어긋남(0~1), shade 그림자를 남길지
const live=(o,k,q={})=>{o.userData.mv={k:LV[k],p:q.p||[o.position.x,o.position.y,o.position.z],a:q.a||[0,0,1],s:q.s??1,m:q.m??1,h:q.h??0,shade:q.shade??(k==='바람'||k==='창')};return o};
// uT 시각(초), uW 바람 세기, uC 시침과 분침의 각도, uN 밤이면 1, uHop 방금 누른 집 (x, z, 눌린 정도)
const LIVE={uT:{value:0},uW:{value:1},uC:{value:new THREE.Vector2()},uN:{value:0},uHop:{value:new THREE.Vector3()}};
const LIVE_HEAD=`
attribute vec4 aP;attribute vec4 aQ;uniform float uT,uW,uN;uniform vec2 uC;uniform vec3 uShk,uMe;varying float vWin;
vec3 lvTurn(vec3 v,vec3 a,float r){float c=cos(r),s=sin(r);return v*c+cross(a,v)*s+a*dot(a,v)*(1.-c);}
`,LIVE_MOVE=`
vWin=1.;{float K=floor(aP.w+.001),H=fract(aP.w+.001)*6.2832,M=length(aQ.xyz),t=uT*aQ.w;vec3 A=aQ.xyz/max(M,1e-5),d=transformed-aP.xyz;
if(K<1.5){float h=max(0.,d.y),g=.6+.4*sin(uT*.43+aP.x*.35);transformed.x+=sin(t*1.7+H+aP.x*.6)*h*h*M*uW*g;transformed.z+=cos(t*1.2+H+aP.z*.6)*h*h*M*.6*uW*g;
if(uShk.z!=0.&&distance(aP.xz,uShk.xy)<.3)transformed.x+=sin(uT*34.)*h*uShk.z;
if(uMe.z>0.){vec2 q=aP.xz-uMe.xy;float r=length(q);transformed.xz+=q/max(r,.05)*(1.-smoothstep(.15,.62,r))*min(M,.8)*h*1.1;}}
else if(K<2.5)transformed=aP.xyz+lvTurn(d,A,t+H);
else if(K<3.5){float s=max(0.,dot(d,A));vec3 n=normalize(cross(A,vec3(0.,1.,0.)));if(abs(A.y)>.9)n=vec3(0.,0.,1.);transformed+=n*sin(s*13.-t*6.*uW+H)*s*.34*M;transformed.y-=s*s*.35*(1.-abs(A.y))*(1.5-min(uW,1.4));}
else if(K<4.5){float f=fract(t+H/6.2832),z=smoothstep(0.,.14,f)*(.55+f*1.1)*(1.-smoothstep(.62,1.,f));transformed=aP.xyz+d*z+vec3(sin(f*4.+H)*.05+f*f*.42*uW,f*M,cos(f*3.+H*2.)*.05);}
else if(K<5.5)transformed=aP.xyz+lvTurn(d,A,sin(t*2.+H)*M*(.6+.4*uW));
else if(K<6.5){transformed.y+=sin(t+H)*M;transformed.x+=d.y*sin(t*.7+H)*M*.8;}
else if(K<7.5){float r=t+H,w=sin(uT*9.+H*3.);float gl=smoothstep(-.2,.5,sin(uT*.6+H));d.y+=abs(d.x)*w*.75*gl+abs(d.x)*.25;d.x+=M;float c=cos(r),s=sin(r);transformed=aP.xyz+vec3(d.x*c+d.z*s,d.y+sin(r*2.+H)*.35,-d.x*s+d.z*c);}
else if(K<8.5){float f=abs(sin(uT*13.+H*5.));float x=d.x;d.x*=.25+.75*f;d.y+=abs(x)*(1.-f)*1.1;float r=t+H;vec3 w=vec3(sin(r)+.5*sin(r*2.3+H),.35*sin(r*1.9+H*2.)+.12*sin(uT*4.+H),cos(r*.9)+.5*cos(r*1.7+H))*M;float e=atan(cos(r),-sin(r)*.9);transformed=aP.xyz+w+vec3(d.x*cos(e)+d.z*sin(e),d.y,-d.x*sin(e)+d.z*cos(e));}
else if(K<9.5)transformed=aP.xyz+lvTurn(d,A,-(aQ.w>1.5?uC.y:uC.x));
else if(K<10.5)vWin=mix(1.,smoothstep(-.02,.02,sin(uT*.045*(1.+H*.12)+H*3.7)+.72),uN);
else if(K<11.5){float f=fract(t+H/6.2832);transformed=aP.xyz+d*sin(f*3.1416)+A*(f-.5)*M;}
else{float f=fract(t+H/6.2832);transformed=aP.xyz+d*(1.-f*.4)+A*f*M+vec3(0.,.42*f-1.05*f*f*(1.+M),0.);}}
`,HOP=`
if(uHop.z!=0.){vec2 q=(modelMatrix*vec4(transformed,1.)).xz-uHop.xy;if(max(abs(q.x),abs(q.y))<1.08){transformed.y*=1.+uHop.z;transformed.xz-=q*uHop.z*.45;}}
`;
// 재질 하나에 필요한 것만 끼웁니다. 순서가 달라도 겹쳐 쓸 수 있게 먼저 있던 손질을 이어 부릅니다
function dress(m,key,fn){const was=m.lvKey?m.onBeforeCompile:null;m.lvKey=(m.lvKey||'')+key;const k=m.lvKey;m.onBeforeCompile=q=>{if(was)was(q);fn(q)};m.customProgramCacheKey=()=>k;return m}
const liven=m=>dress(m,'움직임',q=>{Object.assign(q.uniforms,LIVE);q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>'+LIVE_HEAD).replace('#include <begin_vertex>','#include <begin_vertex>'+LIVE_MOVE);
q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying float vWin;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vWin;diffuseColor.rgb*=mix(.38,1.,vWin);')});
const hoppy=m=>dress(m,'콩',q=>{q.uniforms.uHop=LIVE.uHop;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 uHop;').replace('#include <project_vertex>',HOP+'#include <project_vertex>')});
// bake()가 부릅니다: 움직이는 조각의 중심과 축을 꼭짓점마다 적습니다
function liveAttr(P,Q,v,o,n){const {k,p,a,s,m,h,r}=o.userData.mv,e=(r||o.parent||o).matrixWorld.elements,X=e[0]*p[0]+e[4]*p[1]+e[8]*p[2]+e[12],Y=e[1]*p[0]+e[5]*p[1]+e[9]*p[2]+e[13],Z=e[2]*p[0]+e[6]*p[1]+e[10]*p[2]+e[14];
let x=e[0]*a[0]+e[4]*a[1]+e[8]*a[2],y=e[1]*a[0]+e[5]*a[1]+e[9]*a[2],z=e[2]*a[0]+e[6]*a[1]+e[10]*a[2];const l=Math.hypot(x,y,z)||1,far=k===4||k===6||k===7||k===8||k>10,sc=k===1?1/(Math.hypot(e[4],e[5],e[6])||1):far?Math.hypot(e[4],e[5],e[6]):1,q=m*sc/l;x*=q;y*=q;z*=q;const w=k+Math.min(.998,((h%1)+1)%1);
for(let i=v*4,E=(v+n)*4;i<E;i+=4){P[i]=X;P[i+1]=Y;P[i+2]=Z;P[i+3]=w;Q[i]=x;Q[i+1]=y;Q[i+2]=z;Q[i+3]=s}}
// 화면을 그릴 때마다 시각만 넘깁니다. '동작 줄이기'를 켠 휴대폰에서는 시각이 멈춰 모두 가만히 있습니다
let hopT=0,clouds=[];
function liveTick(dt){for(const c of clouds){c.x+=dt*c.v;if(c.x>c.R)c.x-=c.R*2;c.g.position.x=c.cx+c.x;c.g.material.opacity=.2*Math.min(1,(1-Math.abs(c.x)/c.R)*3)}LIVE.uT.value=(LIVE.uT.value+dt)%7200;LIVE.uW.value=env.w==='비'?1.7:env.w==='눈'?1.25:1;
if(hopT>0){hopT=Math.max(0,hopT-dt);const t=.62-hopT;LIVE.uHop.value.z=hopT?Math.sin(t*20)*Math.exp(-t*6)*.16:0}}
function liveNow(){const d=new Date(),m=d.getMinutes()+d.getSeconds()/60;LIVE.uC.value.set((d.getHours()%12+m/60)*.5236,m*.10472);LIVE.uN.value=env.night?1:0}
// 누른 집이 말랑하게 한 번 튑니다
function hop(x,z){if(still.matches)return;LIVE.uHop.value.set(x,z,0);hopT=.62}
// ---------- 자주 쓰는 움직이는 것 ----------
// 굴뚝 연기와 찻잔의 김. h는 올라가는 높이
function smoke(x,y,z,k=1,h=.75,c=0xf7f5f0,n){if(env.night)c=blend(c,0x55607a,.62);n=n||(view==='all'?2:4);const g=(x*7.3+z*3.1+y)%1;for(let i=0;i<n;i++)live(mesh(new THREE.IcosahedronGeometry(.1*k,view==='all'?0:1),c,x,y,z,null,{emissive:env.night?0x10131c:0x3a3832}),'연기',{p:[x,y,z],a:[0,1,0],m:h,s:.2,h:g+i/n})}
// 깃발: 깃대에서 오른쪽으로 나부낍니다
const flagOf=(x,y,z,w,h,c,q=0)=>live(mesh(new THREE.BoxGeometry(w,h,.008,view==='all'?2:6,1,1),c,x+w/2,y,z),'깃발',{p:[x,y,z],a:[1,0,0],m:1,h:q||(x*5.1+z*2.7)%1});
// 아래로 늘어진 천
const drape=(x,y,z,w,h,c,q=0)=>live(mesh(new THREE.BoxGeometry(w,h,.01,1,view==='all'?1:5,1),c,x,y-h/2,z),'깃발',{p:[x,y,z],a:[0,-1,0],m:.32,s:.45,h:q||(x*5.1+y*2.7)%1});
// fn이 그린 것을 통째로 움직이게 합니다. 나무와 꽃은 밑동(x,z)을 붙박이로 두고 바람에 흔들립니다
function moving2(k,q,fn){const n=world.children.length;fn();for(const o of world.children.slice(n))o.traverse(m=>{if(m.isMesh&&!m.userData.mv){live(m,k,q);m.userData.mv.r=world}})}
const windy=(x,z,m,fn)=>moving2('바람',{p:[x,0,z],m,h:Math.abs(x*.37+z*.61)%1},fn);
// ---------- 마을 위를 나는 것들 ----------
// 낮에는 새 떼와 나비, 밤에는 반딧불. 한 덩어리로 그려 물체 하나 값만 듭니다
let CLOUDT=null;
// 낮에는 구름 그림자가 땅 위를 지나갑니다
function cloudShade(cx,cz,r,size){clouds=[];if(env.night||env.w!=='맑음'||still.matches)return;if(!CLOUDT){const c=document.createElement('canvas');c.width=c.height=128;const t=c.getContext('2d');for(const [x,y,q] of[[46,68,34],[76,60,38],[66,82,30],[92,78,24],[32,78,20]]){const g=t.createRadialGradient(x,y,q*.2,x,y,q);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');t.fillStyle=g;t.fillRect(0,0,128,128)}CLOUDT=new THREE.CanvasTexture(c)}
for(let i=0;i<3;i++){const g=new THREE.Mesh(new THREE.PlaneGeometry(6.5*size,4.6*size),new THREE.MeshBasicMaterial({color:0x17382c,map:CLOUDT,transparent:true,opacity:0,depthWrite:false}));g.rotation.x=-1.571;g.rotation.z=i*1.9;const R=r*1.7,x=((i*.71+LIVE.uT.value*.02)%1*2-1)*R;g.position.set(cx+x,.055,cz+(i-1)*r*.75);world.add(g);clouds.push({g,cx,x,R,v:.42*size*(1+i*.18)})}}
function wildlife(cx,cz,r,size,ys){cloudShade(cx,cz,r,size);if(cfg.theme==='바다'||cfg.theme==='달')return;const wet=env.w==='비'||env.w==='눈',n=env.night,put=(g,k)=>{g.traverse(o=>{o.castShadow=o.receiveShadow=false;o.frustumCulled=false;if(o.isMesh)o.material.side=THREE.DoubleSide});g.userData.flock=k;world.add(g)};
// 새 떼는 따로 묶습니다. 카메라 앞을 지나면 검은 삼각형처럼 보여 사진과 영화에서는 뺍니다(noFlock)
if(!n&&!wet)put(bake(()=>{for(let f=0;f<2;f++)for(let i=0;i<(f?4:6);i++){const row=(i+1>>1)*(i%2?1:-1),q=f*.47+Math.abs(row)*.012,R=r*(f?.62:.95)+row*.34*size,y=ys*(f?1.25:1)+(i%3)*.1,c=f?0xfbfaf5:0x4a5262,G=new THREE.Group();const was=world;was.add(G);world=G;
const k=size*.9;for(const s of[-1,1]){const w=mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(s>0?[0,0,.09*k,.3*k,0,-.05*k,0,0,-.07*k]:[0,0,.09*k,0,0,-.07*k,-.3*k,0,-.05*k]),3)),c,cx,y,cz,null);w.geometry.setAttribute('normal',new THREE.BufferAttribute(new Float32Array([0,1,0,0,1,0,0,1,0]),3));live(w,'새',{p:[cx,y,cz],m:R,s:f?-.16:.13,h:q})}
const b=mesh(new THREE.ConeGeometry(.032*k,.24*k,5),c,cx,y,cz+.03*k);b.rotation.x=1.571;live(b,'새',{p:[cx,y,cz],m:R,s:f?-.16:.13,h:q});world=was}}),1);
if(!wet)put(bake(()=>{const N=n?18:9;for(let i=0;i<N;i++){const a=i*2.4,q=r*(.25+.7*((i*.618)%1)),x=cx+Math.sin(a)*q,z=cz+Math.cos(a)*q,y=n?.55+(i%4)*.22:.62+(i%3)*.16,o={p:[x,y,z],m:(n?.5:.62)*size**.5,s:n?.5:.8,h:(i*.37)%1};
if(n)live(mesh(new THREE.IcosahedronGeometry(.026*size,0),0xf8ffb0,x,y,z,null,{emissive:0xc8d850}),'나비',o);
else for(const s of[-1,1]){const c=[0xf7b32b,0xf48fb1,0x6cb8ee,0xffffff,0xb58be8][i%5],w=mesh(new THREE.CircleGeometry(.062*size,6),c,x+s*.05*size,y,z);w.rotation.x=-1.571;w.scale.y=1.35;live(w,'나비',o)}}}),0)}
const noFlock=off=>world.traverse(o=>{if(o.userData.flock)off(o)});
