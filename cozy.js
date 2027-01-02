// ---------- 팝업북 마을: 펼친 책장 같은 땅, 오려 세운 나무, 종이 길, 걷는 느낌, 나를 알아보는 주민 ----------
// 2027-01-02 "동물의 숲이랑 너무 비슷하다"는 말씀에 굽은 땅, 동그란 과일나무, 사탕 빛 지붕을 모두 없앴습니다. 다시 넣지 않습니다
// 기본 마을(테마 없음)의 땅과 나무와 색, 그리고 모든 마을에서의 움직임을 여기서 정합니다. 모두 새로 그린 모양이고, 다른 게임의 그림이나 무늬는 쓰지 않습니다.
// 이 파일은 index.html의 본문보다 먼저 읽히고, index.html의 함수는 불릴 때 찾아 씁니다.

// ---------- 색 ----------
const cozyOn=()=>!th();
// 한 색을 더 맑고 밝게
const fresh=(c,s=1.2,l=.05)=>{const q=new THREE.Color(c),h=q.getHSL({});return q.setHSL(h.h,Math.min(.82,h.s*s+(h.s>.06?.04:0)),Math.min(.94,h.l+l*(1-h.l))).getHex()};
// 집을 낮고 통통하게. 층수는 그대로이고, 높은 집일수록 한 층이 조금씩 낮아집니다
const squat=F=>F<=2?1:1-.045*(Math.min(10,F)-2);

// 인쇄 잉크 빛깔: 지붕은 헝겊 표지 색, 벽은 종이 색. 책마다 고른 빛깔 쪽으로 물들입니다
const PROOF=[0xb5473a,0x2f5d78,0xd39a35,0x4d7358,0x6e5480,0xc8714a,0x2f7a78,0xa84e63,0x8a5f43,0x45548a,0x9c3f3f,0x748238,0x5b8aa0,0xc98a72,0x5f5f96,0xb59a5c],PWALL=[0xfff4de,0xf0f7fb,0xffe9e2,0xeff7e2,0xf3ecfb,0xfff0c8,0xe4f5f1,0xfffdf6,0xffe4d0,0xe2eff8,0xffe2e0,0xf6ead6,0xe8f3d8,0xffdcc8,0xfff0c4,0xe6eef4];
// 펼친 책장의 종이 색과 잘라 낸 종이의 흰 단면
const PAGE=0xf0e3c4,PCUT=0xfffaee;
// ---------- 땅과 길의 무늬 ----------
// 풀밭: 짧은 풀포기와 토끼풀. 길: 잔돌과 다져진 자국. 흰 바탕에 옅게 그려 땅 색에 곱해집니다
const GTEX={};
function cozyTex(k){if(GTEX[k])return GTEX[k];const c=document.createElement('canvas'),n=k==='풀'||k==='결'?512:256;c.width=c.height=n;const t=c.getContext('2d');t.fillStyle='#fff';t.fillRect(0,0,n,n);let s=k.length*977+7;const r=()=>(s=(s*16807)%2147483647)/2147483647,
wrap=(x,y,f)=>{for(const a of[-n,0,n])for(const b of[-n,0,n]){if(x+a<-30||x+a>n+30||y+b<-30||y+b>n+30)continue;t.save();t.translate(x+a,y+b);f();t.restore()}};
if(k==='풀'||k==='결'){/* 펼친 책장: 종이 결과 아주 옅은 인쇄 글줄 */for(let i=0;i<520;i++){const x=r()*n,y=r()*n,a=r()*6.28,q=2+r()*5;t.strokeStyle=i%2?'rgba(120,90,40,.07)':'rgba(255,255,255,.5)';t.lineWidth=.7;t.beginPath();t.moveTo(x,y);t.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);t.stroke()}
if(k==='풀'){t.fillStyle='rgba(96,78,50,.15)';for(const [X,Y,L] of[[20,24,9],[268,24,6],[20,270,5],[268,270,9]])for(let j=0;j<L;j++){let x=X+(j?0:16);const e=X+(j===L-1?110:214);while(x<e){const w=Math.min(e-x,8+r()*26);t.fillRect(x,Y+j*22,w,5);x+=w+7}}}}
else if(k==='흙'){for(let i=0;i<300;i++){const x=r()*n,y=r()*n,a=r()*6.28,q=3+r()*7;t.strokeStyle=i%3?'rgba(120,80,30,.13)':'rgba(255,255,255,.55)';t.lineWidth=.9;t.beginPath();t.moveTo(x,y);t.quadraticCurveTo(x+q,y-q*.4,x+Math.cos(a)*q,y+Math.sin(a)*q);t.stroke()}}
else{t.fillStyle='#d9cdb8';t.fillRect(0,0,n,n);const m=6;for(let j=0;j<m;j++)for(let i=0;i<m;i++){const x=(i+.5+(j%2)*.5+(r()-.5)*.14)*n/m,y=(j+.5+(r()-.5)*.14)*n/m,v=238+r()*17|0;wrap(x,y,()=>{t.rotate((r()-.5)*.3);t.fillStyle=`rgb(${v},${v},${v-6})`;t.beginPath();const a=18.5,b=17,q=3.1;for(let u=0;u<=24;u++){const e=u/24*6.2832,C=Math.cos(e),S=Math.sin(e),l=Math.pow(Math.pow(Math.abs(C),q)+Math.pow(Math.abs(S),q),-1/q);t.lineTo(C*l*a,S*l*b)}t.fill()})}}
const x=new THREE.CanvasTexture(c);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.anisotropy=4;return GTEX[k]=x}
// 납작한 판에 땅 좌표대로 무늬를 입힙니다
function texUV(m,k,s){const p=m.geometry.attributes.position.array,U=new Float32Array(p.length/3*2);for(let i=0;i<p.length/3;i++){U[i*2]=p[i*3]/s;U[i*2+1]=p[i*3+2]/s}m.geometry.setAttribute('uv',new THREE.BufferAttribute(U,2));m.material.map=cozyTex(k);return m}
// 끝없는 땅. 굽을 수 있게 잘게 나누고, 먼 쪽은 크게 나눕니다
function groundSheet(c,cx,cz,R){const a=[],st=view==='all'?30:2.6;for(let x=-R;x<R;x+=Math.abs(x)>R-46&&view!=='all'?5:st)a.push(x);a.push(R);const X=view==='all'?[-450,...a,450]:a,n=X.length,P=[],I=[];for(const z of X)for(const x of X)P.push(cx+x,cz+z);for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const p=j*n+i;I.push(p,p+n,p+1,p+1,p+n,p+n+1)}const m=sheetOf(P,I,c,-.05);if(!th()?.dark&&view!=='all')texUV(m,th()?'결':'풀',6.4);m.castShadow=false;return m}
// 다져진 흙길: 폭이 조금씩 달라지고 가장자리는 풀이 살짝 덮습니다
function trail(pts,w,c,y,loop,k='흙',s=1.9){const n=pts.length,mk=(W,C,Y,f)=>{const P=[],I=[];pts.forEach((p,i)=>{const a=pts[loop?(i+n-1)%n:Math.max(0,i-1)],b=pts[loop?(i+1)%n:Math.min(n-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,g=q=>W/2*(1+f*(Math.sin(p[0]*3.1+p[1]*2.3+q)*.6+Math.sin(p[0]*1.3-p[1]*4.1+q*2)*.4)),u=g(0),v=g(2.4);P.push(p[0]+nx*u,p[1]+nz*u,p[0]-nx*v,p[1]-nz*v)});for(let i=0;i<(loop?n:n-1);i++){const a=i*2,b=((i+1)%n)*2;I.push(a,b,a+1,b,b+1,a+1)}return sheetOf(P,I,C,Y)};
mk(w+.24,blend(groundColor(),0x4a3a20,env.night?.3:.17),y-.017,.05);mk(w+.15,snowy(PCUT,.3),y-.013,.05);return texUV(mk(w,c,y,.07),k,s)}
const SAND=()=>snowy(0xe6c79a,.45),DIRT=()=>snowy(0xd9b684,.45);

// ---------- 똑같은 것은 한 번만 만들기 ----------
// 나무, 덤불, 풀, 꽃은 모양을 한 번만 만들어 두고 자리만 달리해 그립니다(InstancedMesh). 둘러볼 때마다 새로 만들지 않아 휴대폰이 멈칫하지 않습니다
// INST가 켜져 있는 동안 plant()로 심은 것이 모이고, instDone()이 한꺼번에 놓습니다. m은 바람에 흔들리는 정도
let INST=null;const PROTO=new Map(),iM=()=>new THREE.Matrix4();
function plant(key,x,z,ry,k,m,draw){if(!INST){windy(x,z,m,()=>at3(x,0,z,()=>{world.rotation.y=ry;draw()},k));return}world.updateWorldMatrix(true,false);const M=iM().compose(new THREE.Vector3(x,0,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),ry),new THREE.Vector3(k,k,k)).premultiply(world.matrixWorld),
id=[key,env.s,env.snow,env.night,LOWB,view==='all'].join();let e=INST.get(id);if(!e)INST.set(id,e={M:[],m,draw});e.M.push(M)}
function instOpen(){const was=INST;INST=new Map();return was}
function instDone(was,parent,cut){const L=INST;INST=was;for(const [id,e] of L){const pk=id+(cut?'비침':'');let g=PROTO.get(pk);if(!g){if(PROTO.size>160){for(const q of PROTO.values())q.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});PROTO.clear()}const i0=INST;INST=null;const lw=LOWB;LOWB=id.split(',')[4]==='true'?true:+id.split(',')[4]||false;g=bake(e.draw);LOWB=lw;INST=i0;
g.traverse(o=>{if(!o.isMesh)return;dress(o.material,'심은것',q=>{Object.assign(q.uniforms,LIVE);q.uniforms.uSway={value:e.m};q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uW,uSway;uniform vec3 uShk,uMe;').replace('#include <begin_vertex>',`#include <begin_vertex>
{vec4 o=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float h=max(0.,transformed.y),H=fract(abs(o.x*.37+o.z*.61))*6.2832,g=.6+.4*sin(uT*.43+o.x*.35);vec3 d=vec3(sin(uT*1.7+H)*h*h*uSway*uW*g,0.,cos(uT*1.2+H)*h*h*uSway*.6*uW*g);
if(uShk.z!=0.&&distance(o.xz,uShk.xy)<.3)d.x+=sin(uT*34.)*h*uShk.z;
if(uMe.z>0.){vec2 q=o.xz-uMe.xy;float r=length(q);d.xz+=q/max(r,.05)*(1.-smoothstep(.15,.62,r))*min(uSway,.8)*h*1.1;}
transformed+=vec3(dot(instanceMatrix[0].xyz,d),0.,dot(instanceMatrix[2].xyz,d))/max(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),1e-4);}`)});if(cut)seeThrough(o.material)});PROTO.set(pk,g)}
g.traverse(o=>{if(!o.isMesh)return;const n=new THREE.InstancedMesh(o.geometry,o.material,e.M.length);e.M.forEach((M,i)=>n.setMatrixAt(i,M));n.castShadow=o.castShadow&&!id.startsWith('꽃덤');n.receiveShadow=true;n.frustumCulled=false;n.userData.keep=true;n.userData.inst=1;parent.add(n)})}}
// ---------- 종이 오리기 ----------
// 팝업북처럼 오린 종이 여러 장을 가운데에서 엇갈려 세웁니다. 장마다 뒤에 조금 큰 흰 종이를 대어 잘린 단면이 보입니다
const cutG=(P,d)=>{const s=new THREE.Shape();P.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g};
function popup(P,cs,y,{n=3,e=.035,d=.035,r=0}={}){let cy=0;for(const p of P)cy+=p[1]/P.length;const E=P.map(p=>{const l=Math.hypot(p[0],p[1]-cy)||1;return[p[0]*(1+e/l),cy+(p[1]-cy)*(1+e/l)]});for(let i=0;i<n;i++){const a=r+i*3.1416/n,m=mesh(cutG(P,d),cs[i%cs.length],0,y,0),b=mesh(cutG(E,d*.4),snowy(PCUT,.1),0,y,0);m.rotation.y=b.rotation.y=a;m.material.roughness=b.material.roughness=1}}
// 물결 테두리를 두른 잎 덩어리의 윤곽
const scal=(w,h,n,k=.07,far)=>Array.from({length:far?n:n*3},(_,i,N=far?n:n*3)=>{const a=i/N*6.2832,q=1-k+k*2*Math.abs(Math.sin(a*n/2));return[Math.sin(a)*w*q,Math.cos(a)*h*q]});
// 아코디언처럼 접은 종이 고깔
function pleat(r,h,c,y,n,e){const g=new THREE.ConeGeometry(r,h,n*2,1,true).toNonIndexed(),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<0){const a=Math.atan2(p.getX(i),p.getZ(i)),q=Math.round(a/6.2832*n*2)%2?.74:1;p.setX(i,p.getX(i)*q);p.setZ(i,p.getZ(i)*q)}g.computeVertexNormals();const m=mesh(g,c,0,y+h/2,0);m.material.roughness=1;return m}
// ---------- 나무 ----------
// 오린 종이를 엇갈려 세운 넓은잎나무와, 접은 고깔을 쌓은 바늘잎나무. 철 따라 색이 바뀝니다
const FRUIT=[['사과',0xe5483f],['귤',0xf79a2e],['복숭아',0xf7a3a8],['배',0xe9d27a],['버찌',0xc42d52]],TREES=[];let treeTo=null;
// 멀리 있는 나무는 덜 잘게 나눕니다
const treeFar=(x,z)=>view==='all'||!treeMid||Math.hypot(x-treeMid[0],z-treeMid[1])>13;let treeMid=null;
const puffG=(r,d)=>new THREE.IcosahedronGeometry(r,d);
function leafC(h){const s=env.s;if(s==='봄'&&h%3===0)return[0xf6b3cb,0xfbcfdf,0xe996b6];if(s==='가을')return[[0xe58a3a,0xf2ab4e,0xc96c2c],[0xd8563c,0xe97a52,0xb54231],[0xe3b43c,0xf2cf62,0xc4942c]][h%3];return[[0x4f8a5b,0x77a968,0x3b6f50],[0x2f7f74,0x5aa392,0x276458],[0x8a9a42,0xafb75e,0x6c7d38]][h%3]}
const TV=[0,1,5,6,10,12,3,4,8]; // 잎 색 셋과 열매 다섯(없는 것도 셋)을 고루 섞은 아홉 그루
function cozyTree(x,z,pine){const h=hash((+x).toFixed(1)+'나무'+(+z).toFixed(1)),k=1.12+(h>>>5)%5*.06,far=view==='all'||LOWB===2,sn=env.snow;if(treeTo)treeTo.push([x,z,pine?-1:(TV[h%9]/3|0)%FRUIT.length,k,TV[h%9]]);
const v=pine?0:TV[h%9],far1=far||treeFar(x,z);plant('나무'+(pine?'침':v)+far1,x,z,(h%63)/10,k,.03,()=>{const far=far1,h=v,d=far?1:2,puff=(r,c,X,Y,Z,sy=.86,q=d)=>{const m=mesh(puffG(r,q),sn?blend(c,0xf4f9fb,Y>.8?.82:.5):c,X,Y,Z);m.scale.y=sy;m.material.roughness=.95;return m};
if(pine){const C=[0x2c6a5c,0x3b8070,0x55998a];box(.16,.3,.035,0x8a5f3c,0,0,0);box(.035,.3,.16,0x77502f,0,0,0);for(let i=0;i<3;i++){const r=.5-i*.115,y=.24+i*.34,n=far?5:9;if(!far)pleat(r*1.07,.5,snowy(PCUT,.1),y-.03,n);pleat(r,.52,sn?blend(C[i],0xf4f9fb,.45+i*.15):C[i],y,n)}return}
const [c,lt,dk]=leafC(h).map(q=>sn?blend(q,0xf4f9fb,.55):q),K=(h/3|0)%3;for(const q of[0,1]){const t=mesh(cutG([[-.11,0],[.11,0],[.055,.6],[-.055,.6]],.035),q?0x77502f:0x946640,0,0,0);t.rotation.y=q*1.571}
if(K===0)popup(scal(.5,.46,9,.07,far),[c,dk,lt],.92,{r:.3});
else if(K===1)popup(far?[[0,-.4],[.38,-.12],[.3,.28],[0,.72],[-.3,.28],[-.38,-.12]]:[[0,-.42],[.24,-.36],[.39,-.14],[.38,.1],[.27,.36],[.12,.58],[0,.74],[-.12,.58],[-.27,.36],[-.38,.1],[-.39,-.14],[-.24,-.36]],[c,lt,dk],.84,{r:.5});
else{popup(scal(.5,.2,8,.08,far),[dk,c],.68,{n:far?2:3});popup(scal(.38,.18,7,.08,far),[c,lt],.98,{n:far?2:3,r:.5});popup(scal(.23,.15,5,.08,far),[lt,c],1.24,{n:2,r:.9})}
if(!sn&&h%5<3&&!(env.s==='봄'&&h%3===0)){const f=FRUIT[(h/3|0)%FRUIT.length][1];for(let i=0;i<(far?2:5);i++){const a=.3+i*1.0472,y=[.78,1.0,.7,.95,.84][i],m=mesh(new THREE.CylinderGeometry(.062,.062,.05,far?6:10),f,Math.sin(a+1.571)*.36,y,Math.cos(a+1.571)*.36);m.rotation.set(1.571,0,0);m.rotation.order='YXZ';m.rotation.y=a}}})}
// 둥근 덤불
function cozyBush(x,z,h){if(env.snow&&view==='all')return;h%=4;plant('덤불'+h,x,z,(x*7+z*3)%6,1,.25,()=>{const C=env.snow?[0xe3edf0,0xf2f7f8]:[[0x4f8a5b,0x77a968],[0x2f7f74,0x5aa392]][h%2],F=[0xd9607a,0xffffff,0x5f79b8,0xe3b23c][h%4],D=[];for(let i=0;i<=18;i++){const a=-1.571+i*.17453,q=.27*(.92+.1*Math.abs(Math.sin(i*1.0472)));D.push([Math.sin(a)*q,Math.cos(a)*q*1.05])}popup(D,C,.005,{e:.022,d:.03,r:h});if(!env.snow)for(let i=0;i<5;i++){const a=h+i*1.0472,m=mesh(new THREE.CylinderGeometry(.038,.038,.045,7),F,Math.sin(a+1.571)*.15,.1+(i%2)*.08,Math.cos(a+1.571)*.15);m.rotation.order='YXZ';m.rotation.set(1.571,a,0)}})}
// 풀포기
function tuft(x,z){plant('풀',x,z,(x*5+z*3)%6,1,.8,()=>{const x=0,z=0;for(let i=0;i<4;i++){const m=mesh(new THREE.ConeGeometry(.026,.17+(i%2)*.06,4),[0x5fae52,0x79c463][i%2],x+(i-1.5)*.04,.08,z+(i%2)*.04);m.rotation.z=(1.5-i)*.24}})}
// 가벼운 꽃 한 송이: 마을에 수백 송이가 피어도 느려지지 않게 면을 아껴 그립니다. 튤립, 코스모스, 수국
function posy(t,x,y,z,h,k=1,c=0xffffff){at3(x,y,z,()=>{const r=(x*37+z*53)%6;world.rotation.y=r;cyl(.01,.014,h,0x5f9f4c,0,0,0,4);for(const s of[-1,1]){const l=new THREE.ConeGeometry(.032,t==='튤'?h*.95:h*.6,4,1),m=mesh(l,s>0?0x62ad52:0x539a48,s*.045,h*.36,0);m.scale.z=.3;m.rotation.z=-s*.28}
if(t==='튤'){const cup=(R,a,b,H,Y,col,o)=>{const m=mesh(new THREE.CylinderGeometry(R*a,R*b,H,6,1,true),col,0,Y,0);m.material.side=2;m.rotation.y=o;return m};cup(.06*k,.82,1,.07*k,h+.065*k,c,0);cup(.06*k,1,.35,.035*k,h+.014*k,blend(c,0x8a3040,.12),0);for(let i=0;i<3;i++){const a=i*2.094,m=mesh(new THREE.ConeGeometry(.036*k,.062*k,4),blend(c,0xffffff,.14),Math.sin(a)*.03*k,h+.122*k,Math.cos(a)*.03*k);m.rotation.y=a}}
else if(t==='코'){at3(0,h,0,()=>{world.rotation.x=.55;for(let i=0;i<7;i++){const a=i*.8976,g=new THREE.CircleGeometry(.042*k,5),m=mesh(g,i%2?c:blend(c,0xf3d9e4,.3),Math.sin(a)*.062*k,0,Math.cos(a)*.062*k);m.material.side=2;m.rotation.order='YXZ';m.rotation.y=a;m.rotation.x=-1.42;m.scale.y=1.3}mesh(puffG(.03*k,0),0xf5c542,0,.008,0).scale.y=.6})}
else{const m=mesh(puffG(.088*k,1),c,0,h+.03*k,0);m.scale.y=.8;for(let i=0;i<6;i++){const a=i*2.4,q=.03+.05*Math.sqrt(i/6);const f=mesh(puffG(.031*k,0),i%2?blend(c,0xffffff,.35):blend(c,0x6a5ac8,.12),Math.sin(a)*q*k,h+(.1-q*.45)*k,Math.cos(a)*q*k)}}})}
// 꽃 무리: 한 가지 꽃이 모여 핍니다
function cozyFlowers(x,z,h){if(LOWB===2&&view!=='all'){clump(x,z,h%6,h,1.1);return}const [t,c]=[['튤',0xf26b7a],['코',0xffffff],['수',0xb58be8],['튤',0xf7cf4c],['코',0xf59ac0]][h%5],n=4;plant('꽃'+t+c,x,z,h%6,1,.5,()=>{const x=0,z=0,h=0;for(let i=0;i<n;i++){const a=i*2.4+h;posy(t,x+Math.sin(a)*.12*(1+i*.35),0,z+Math.cos(a)*.12*(1+i*.35),.24+(i%2)*.05,1.25,c)}})}

// ---------- 나무 흔들기 ----------
// 나무를 누르면 잎이 흔들리고 열매가 톡 떨어집니다. 걸어가 줍거나 그냥 두면 사라집니다. 포인트나 기록과는 상관없습니다
LIVE.uShk={value:new THREE.Vector3()};LIVE.uMe={value:new THREE.Vector3()};
let shkT=0,shk0=0,BITS=[],PUFFS=[],EMO=[];
function shakeTree(t,hard=true){if(still.matches||!t)return;LIVE.uShk.value.set(t[0],t[1],0);shkT=shk0=hard?.7:.35;if(!hard)return;const f=t[2]>=0&&t[4]%5<3&&!env.snow?FRUIT[t[2]][1]:0,lf=env.snow?0xffffff:t[2]<0?0x3b9a68:leafC(t[4])[0];
for(let i=0;i<(f?8:6);i++){const fr=f&&i<2,a=fr?angle+(i?-.9:.8)+Math.random()*.3:Math.random()*6.28,m=new THREE.Mesh(fr?puffG(.085,1):new THREE.CircleGeometry(.05,5),new THREE.MeshStandardMaterial({color:fr?f:lf,side:2,roughness:.8}));m.castShadow=!!fr;m.position.set(t[0]+Math.sin(a)*.4,1.05*t[3],t[1]+Math.cos(a)*.4);world.add(m);BITS.push({m,fr,a,vx:Math.sin(a)*(fr?.75:.35),vy:fr?.8:.25,vz:Math.cos(a)*(fr?.75:.35),t:0,r:Math.random()*6})}}
function bitOff(b){world.remove(b.m);b.m.geometry.dispose();b.m.material.dispose();b.off=1}
// 걸을 때 발밑의 먼지
let PUFG=null;function puffAt(x,z,k=1){if(Qn>2)return;PUFG=PUFG||puffG(.075,1);const m=new THREE.Mesh(PUFG,new THREE.MeshBasicMaterial({color:env.snow?0xffffff:0xfff6e0,transparent:true,opacity:.7,depthWrite:false}));m.userData.keep=true;m.position.set(x+(Math.random()-.5)*.14,.05,z+(Math.random()-.5)*.14);world.add(m);PUFFS.push({m,t:0,k})}
// 머리 위의 짧은 느낌 표시
const EMOT={};function emote(a,s){if(!EMOT[s]){const c=document.createElement('canvas');c.width=c.height=96;const t=c.getContext('2d');t.fillStyle='#fffdf6';t.beginPath();t.arc(48,42,34,0,7);t.fill();t.beginPath();t.moveTo(38,70);t.lineTo(48,90);t.lineTo(58,70);t.fill();t.textAlign='center';t.textBaseline='middle';t.font='bold 44px Jua, sans-serif';t.fillStyle=s==='♥'?'#ee6f86':s==='!'?'#f09a2e':'#4f9f8c';t.fillText(s,48,45);EMOT[s]=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,fog:false})}
const q=new THREE.Sprite(EMOT[s]);q.userData.keep=true;q.center.set(.5,0);q.renderOrder=6;world.add(q);EMO.push({q,a,t:0,h:(a.g.userData.kay?1.02:.8)*a.g.scale.y})}
function cozyClear(){BITS=[];PUFFS=[];EMO=[];shkT=0;LIVE.uShk.value.z=0}
const byMe=(x,z,r)=>me&&!room&&Math.hypot(me.x-x,me.z-z)<r;
function cozyTick(dt){if(shkT>0){shkT=Math.max(0,shkT-dt);LIVE.uShk.value.z=shkT?(shkT/shk0)*(shk0>.5?.16:.06):0}LIVE.uMe.value.set(me&&!room?me.x:0,me&&!room?me.z:0,me&&!room?1:0);
for(const b of BITS){b.t+=dt;const p=b.m.position;if(b.fr){if(b.got){b.got+=dt;p.y=.1+b.got*1.6;b.m.scale.setScalar(Math.max(.01,1-b.got*2.6));if(b.got>.38)bitOff(b);continue}b.vy-=6.5*dt;p.x+=b.vx*dt;p.z+=b.vz*dt;p.y+=b.vy*dt;if(p.y<.085){p.y=.085;b.vy=b.vy<-.7?-b.vy*.45:0;b.vx*=.6;b.vz*=.6}b.m.rotation.x+=b.vz*dt*9;b.m.rotation.z-=b.vx*dt*9;if(b.t>.8&&byMe(p.x,p.z,.42)){b.got=.001;continue}if(b.t>14)b.got=.001}
else{b.r+=dt*3;p.x+=(b.vx+Math.sin(b.r)*.35)*dt;p.z+=(b.vz+Math.cos(b.r*.8)*.3)*dt;p.y=Math.max(.03,p.y-dt*.55);b.m.rotation.set(-1.2+Math.sin(b.r)*.7,b.r*.4,Math.cos(b.r)*.6);if(p.y<=.03){b.g=(b.g||0)+dt;b.m.scale.setScalar(Math.max(.01,1-b.g*1.2));if(b.g>.8)bitOff(b)}}}if(BITS.some(b=>b.off))BITS=BITS.filter(b=>!b.off);
for(const p of PUFFS){p.t+=dt;const f=p.t/.5;p.m.scale.setScalar((.6+f*1.5)*p.k);p.m.position.y=.05+f*.16;p.m.material.opacity=.6*(1-f);if(f>=1){world.remove(p.m);p.m.material.dispose();p.off=1}}if(PUFFS.some(p=>p.off))PUFFS=PUFFS.filter(p=>!p.off);
for(const e of EMO){e.t+=dt;const p=e.a.g.position,k=Math.min(1,e.t*7),b=k<1?1.25*k:1+.25*Math.exp(-(e.t-.14)*9)*Math.cos((e.t-.14)*22);e.q.position.set(p.x,e.h+Math.sin(e.t*4)*.02,p.z);e.q.scale.setScalar(.44*b*(e.t>1.7?Math.max(.01,1-(e.t-1.7)*6):1));if(e.t>1.86){world.remove(e.q);e.off=1}}if(EMO.some(e=>e.off))EMO=EMO.filter(e=>!e.off)}
// 산책하는 '나'가 다가가면 걸음을 멈추고 돌아보며 손을 흔듭니다. 조금 지나면 가던 길을 갑니다
function notice(a,dt){if(!me||room||view==='all'||mode!=='walk'||a===hero||a.fix||a.pw||sel===a)return false;a.cool=Math.max(0,(a.cool||0)-dt);const p=a.g.position;if(!a.see){if(a.cool||!byMe(p.x,p.z,1.75))return false;a.see=.001;a.cool=14;plDid('hi');a.sph=0;emote(a,['!','♪','♥'][Math.random()*3|0]);idle(a)}
a.see+=dt;if(a.see>2.3){a.see=0;return false}let d=(Math.atan2(me.x-p.x,me.z-p.z)-a.face)%6.283;if(d>3.1416)d-=6.283;if(d<-3.1416)d+=6.283;a.face+=d*Math.min(1,dt*9);pose(a.g,a.g.userData.kay?'wave':'Idle',a.sph+=dt*1.1);const n=a.g.userData.inner;n.rotation.z=0;n.position.y=a.see<.42?Math.sin(a.see/.42*3.1416)*.16:0;a.g.rotation.y=a.face;return true}
// 화면에서 누른 나무
function treeHit(mx,my,r,far){if(room||view==='all')return null;let best=null,bd=1e9;const v=new THREE.Vector3();for(const t of TREES){v.set(t[0],.85*t[3],t[1]);const d=v.distanceTo(cam.position);if(d>far)continue;v.project(cam);if(v.z>1)continue;const R=.5*t[3]*r.height/(2*Math.tan(.3316)*d),q=Math.hypot((v.x+1)/2*r.width-mx,(1-v.y)/2*r.height-my);if(q<R&&d<bd){bd=d;best=t}}return best}

// ---------- 하늘 ----------
// 산책할 때 보이는 하늘. 낮에는 실에 매단 종이 구름이 천천히 흘러갑니다
const CLOUDS=n=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='520' height='170'><defs><filter id='s' x='-20%' y='-20%' width='140%' height='150%'><feDropShadow dx='0' dy='4' stdDeviation='2.5' flood-color='#2c5a78' flood-opacity='.3'/></filter></defs><g opacity='${n}'><path d='M70 0V58M132 0V52M362 0V40' stroke='#fff' stroke-width='1.6' opacity='.75'/><g fill='#fffaf0' filter='url(#s)'><path d='M36 104a24 24 0 0 1 8-46 32 32 0 0 1 58-16 26 26 0 0 1 48 16 23 23 0 0 1 4 46z'/><path d='M316 78a17 17 0 0 1 6-33 24 24 0 0 1 44-10 19 19 0 0 1 34 12 16 16 0 0 1 2 31z'/></g></g></svg>`)}")`;
function skyPaint(){const s=env.sky,c=$('c');if(room||view==='rail')return;const a=hex(blend(num(s),env.night?0x000820:0x3f9be0,env.night?.35:.34)),b=hex(blend(num(s),0xffffff,env.night?.06:.3));c.style.background='none';$('stage').style.background=`${!env.night&&env.w==='맑음'?CLOUDS(.92)+' 0 2%/520px 150px repeat-x,':''}linear-gradient(${a},${b} 42%)`;skyAt=''}
let skyAt='';function skyMove(){if(mode!=='walk'||room||view==='all')return;const v=`${Math.round(-angle*330+LIVE.uT.value*1.5)}px 2%,0 0`;if(v!==skyAt)$('stage').style.backgroundPosition=skyAt=v} /* 바뀔 때만 적어 하늘을 다시 칠하지 않습니다 */
