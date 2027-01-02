// ---------- 포근한 마을: 둥글게 말린 땅, 통통한 나무, 흙길, 걷는 느낌, 나를 알아보는 주민 ----------
// 기본 마을(테마 없음)의 땅과 나무와 색, 그리고 모든 마을에서의 움직임을 여기서 정합니다. 모두 새로 그린 모양이고, 다른 게임의 그림이나 무늬는 쓰지 않습니다.
// 이 파일은 index.html의 본문보다 먼저 읽히고, index.html의 함수는 불릴 때 찾아 씁니다.

// ---------- 둥글게 말린 땅 ----------
// 화면 가운데에서 앞뒤로 멀어질수록 땅이 아래로 굽습니다. 모든 재질이 함께 쓰는 셰이더 조각 한 곳만 고쳐, 집과 사람과 땅이 똑같이 굽습니다.
// x, y 화면 가운데, z 카메라가 도는 각도, w 굽은 정도. render()가 그리는 동안만 켜고 바로 0으로 돌려 작은 그림, 영화, 축제는 굽지 않습니다
const BEND3={x:0,y:0,z:0,w:0};let bendK=0;
if(window.THREE){const S3=THREE.ShaderLib,C3=THREE.ShaderChunk,put=`{
#ifdef USE_INSTANCING
vec3 wB=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
#else
vec3 wB=(modelMatrix*vec4(transformed,1.)).xyz;
#endif
float aB=dot(wB.xz-uBend.xy,vec2(sin(uBend.z),cos(uBend.z)));mvPosition.xyz-=(viewMatrix*vec4(0.,1.,0.,0.)).xyz*(uBend.w*aB*aB);gl_Position=projectionMatrix*mvPosition;}`;
C3.project_vertex=C3.project_vertex+'\n'+put;
for(const k of['basic','lambert','phong','standard','physical','toon','points','depth','distanceRGBA','normal','sprite']){const s=S3[k];if(!s)continue;s.vertexShader='uniform vec4 uBend;\n'+s.vertexShader;if(k!=='depth'&&k!=='distanceRGBA')s.uniforms.uBend={value:BEND3};if(k==='sprite')s.vertexShader=s.vertexShader.replace(/(vec4 mvPosition = modelViewMatrix \* vec4\( 0\.0, 0\.0, 0\.0, 1\.0 \);)/,'$1\n{vec3 wB=modelMatrix[3].xyz;float aB=dot(wB.xz-uBend.xy,vec2(sin(uBend.z),cos(uBend.z)));mvPosition.xyz-=(viewMatrix*vec4(0.,1.,0.,0.)).xyz*(uBend.w*aB*aB);}')}}
const dropAt=(x,z)=>{const a=(x-mid[0]-pan[0])*Math.sin(angle)+(z-mid[1]-pan[1])*Math.cos(angle);return bendK*a*a};
// 점이 화면에서 보이는 자리: 굽은 만큼 내려서 셉니다
const bentV=v=>{v.y-=dropAt(v.x,v.z);return v};
// 누른 곳의 땅. 굽은 땅 위의 점을 몇 번 좁혀 찾습니다
function bentGround(ray,h){const p=new THREE.Plane(new THREE.Vector3(0,1,0),0);if(!ray.intersectPlane(p,h))return null;if(!bendK)return h;
const o=ray.origin,d=ray.direction;let a=0,b=null;for(let t=.5;t<160;t+=.5){const x=o.x+d.x*t,z=o.z+d.z*t;if(o.y+d.y*t<-dropAt(x,z)){b=t;break}a=t}if(b===null)return null;for(let i=0;i<14;i++){const t=(a+b)/2;if(o.y+d.y*t<-dropAt(o.x+d.x*t,o.z+d.z*t))b=t;else a=t}return h.set(o.x+d.x*b,0,o.z+d.z*b)}

// ---------- 색 ----------
const cozyOn=()=>!th();
// 한 색을 더 맑고 밝게
const fresh=(c,s=1.2,l=.05)=>{const q=new THREE.Color(c),h=q.getHSL({});return q.setHSL(h.h,Math.min(.82,h.s*s+(h.s>.06?.04:0)),Math.min(.94,h.l+l*(1-h.l))).getHex()};
// 집을 낮고 통통하게. 층수는 그대로이고, 높은 집일수록 한 층이 조금씩 낮아집니다
const squat=F=>F<=2?1:1-.045*(Math.min(10,F)-2);

// 파스텔 빛깔: 지붕은 사탕 색, 벽은 크림 색. 책마다 고른 빛깔 쪽으로 물들입니다
const PROOF=[0xf58f9c,0x7cc0ee,0xfbcb62,0x86cf98,0xb9a0ee,0xfba87c,0x74cfc4,0xf29cc8,0xd99a78,0x8fa6e0,0xf08a78,0xa9cf6e,0x8ad4ec,0xfbb0a4,0x9aa8ec,0xe0bd84],PWALL=[0xfff4de,0xf0f7fb,0xffe9e2,0xeff7e2,0xf3ecfb,0xfff0c8,0xe4f5f1,0xfffdf6,0xffe4d0,0xe2eff8,0xffe2e0,0xf6ead6,0xe8f3d8,0xffdcc8,0xfff0c4,0xe6eef4];
// ---------- 땅과 길의 무늬 ----------
// 풀밭: 짧은 풀포기와 토끼풀. 길: 잔돌과 다져진 자국. 흰 바탕에 옅게 그려 땅 색에 곱해집니다
const GTEX={};
function cozyTex(k){if(GTEX[k])return GTEX[k];const c=document.createElement('canvas'),n=256;c.width=c.height=n;const t=c.getContext('2d');t.fillStyle='#fff';t.fillRect(0,0,n,n);let s=k.length*977+7;const r=()=>(s=(s*16807)%2147483647)/2147483647,
wrap=(x,y,f)=>{for(const a of[-n,0,n])for(const b of[-n,0,n]){if(x+a<-30||x+a>n+30||y+b<-30||y+b>n+30)continue;t.save();t.translate(x+a,y+b);f();t.restore()}};
if(k==='풀'){for(let i=0;i<9;i++){const x=r()*n,y=r()*n,q=26+r()*30,dk=i%2;wrap(x,y,()=>{const g=t.createRadialGradient(0,0,2,0,0,q);g.addColorStop(0,dk?'rgba(70,130,60,.10)':'rgba(255,255,190,.0)');g.addColorStop(1,'rgba(0,0,0,0)');t.fillStyle=g;t.fillRect(-q,-q,q*2,q*2)})}
for(let i=0;i<46;i++){const x=(i%7+.2+r()*.6)*n/7,y=((i/7|0)+.2+r()*.6)*n/7,a=(r()-.5)*.5,q=.8+r()*.5,C=i%3;wrap(x,y,()=>{t.rotate(a);t.scale(q,q);if(C){t.strokeStyle='rgba(48,118,58,.26)';t.lineWidth=2.6;t.lineCap='round';for(const d of[-1,0,1]){t.beginPath();t.moveTo(d*1.5,4);t.quadraticCurveTo(d*2.5,-1,d*5,-5-(d?0:3));t.stroke()}}else{t.fillStyle='rgba(48,118,58,.17)';for(let j=0;j<3;j++){const b=j*2.094;t.beginPath();t.arc(Math.sin(b)*3.4,-Math.cos(b)*3.4,3.3,0,7);t.fill()}}})}}
else if(k==='흙'){for(let i=0;i<26;i++){const x=r()*n,y=r()*n,q=10+r()*26,w=i%2;wrap(x,y,()=>{const g=t.createRadialGradient(0,0,1,0,0,q);g.addColorStop(0,w?'rgba(120,70,20,.10)':'rgba(120,70,20,.05)');g.addColorStop(1,'rgba(120,70,20,0)');t.fillStyle=g;t.fillRect(-q,-q,q*2,q*2)})}for(let i=0;i<60;i++){const x=r()*n,y=r()*n,q=1.6+r()*3,a=r()*3;wrap(x,y,()=>{t.rotate(a);t.fillStyle=i%3?'rgba(110,66,24,.20)':'rgba(255,255,255,.5)';t.beginPath();t.ellipse(0,0,q*1.3,q,0,0,7);t.fill()})}}
else{t.fillStyle='#d9cdb8';t.fillRect(0,0,n,n);const m=6;for(let j=0;j<m;j++)for(let i=0;i<m;i++){const x=(i+.5+(j%2)*.5+(r()-.5)*.14)*n/m,y=(j+.5+(r()-.5)*.14)*n/m,v=238+r()*17|0;wrap(x,y,()=>{t.rotate((r()-.5)*.3);t.fillStyle=`rgb(${v},${v},${v-6})`;t.beginPath();const a=18.5,b=17,q=3.1;for(let u=0;u<=24;u++){const e=u/24*6.2832,C=Math.cos(e),S=Math.sin(e),l=Math.pow(Math.pow(Math.abs(C),q)+Math.pow(Math.abs(S),q),-1/q);t.lineTo(C*l*a,S*l*b)}t.fill()})}}
const x=new THREE.CanvasTexture(c);x.wrapS=x.wrapT=THREE.RepeatWrapping;x.anisotropy=4;return GTEX[k]=x}
// 납작한 판에 땅 좌표대로 무늬를 입힙니다
function texUV(m,k,s){const p=m.geometry.attributes.position.array,U=new Float32Array(p.length/3*2);for(let i=0;i<p.length/3;i++){U[i*2]=p[i*3]/s;U[i*2+1]=p[i*3+2]/s}m.geometry.setAttribute('uv',new THREE.BufferAttribute(U,2));m.material.map=cozyTex(k);return m}
// 끝없는 땅. 굽을 수 있게 잘게 나누고, 먼 쪽은 크게 나눕니다
function groundSheet(c,cx,cz,R){const a=[],st=view==='all'?30:2.6;for(let x=-R;x<R;x+=Math.abs(x)>R-46&&view!=='all'?5:st)a.push(x);a.push(R);const X=view==='all'?[-450,...a,450]:a,n=X.length,P=[],I=[];for(const z of X)for(const x of X)P.push(cx+x,cz+z);for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const p=j*n+i;I.push(p,p+n,p+1,p+1,p+n,p+n+1)}const m=sheetOf(P,I,c,-.05);if(!th()?.dark&&view!=='all')texUV(m,'풀',2.6);m.castShadow=false;return m}
// 다져진 흙길: 폭이 조금씩 달라지고 가장자리는 풀이 살짝 덮습니다
function trail(pts,w,c,y,loop,k='흙',s=1.9){const n=pts.length,mk=(W,C,Y,f)=>{const P=[],I=[];pts.forEach((p,i)=>{const a=pts[loop?(i+n-1)%n:Math.max(0,i-1)],b=pts[loop?(i+1)%n:Math.min(n-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,g=q=>W/2*(1+f*(Math.sin(p[0]*3.1+p[1]*2.3+q)*.6+Math.sin(p[0]*1.3-p[1]*4.1+q*2)*.4)),u=g(0),v=g(2.4);P.push(p[0]+nx*u,p[1]+nz*u,p[0]-nx*v,p[1]-nz*v)});for(let i=0;i<(loop?n:n-1);i++){const a=i*2,b=((i+1)%n)*2;I.push(a,b,a+1,b,b+1,a+1)}return sheetOf(P,I,C,Y)};
mk(w+.17,blend(c,groundColor(),.5),y-.014,.1);return texUV(mk(w,c,y,.07),k,s)}
const SAND=()=>snowy(0xf4dfb4,.45),DIRT=()=>snowy(0xead0a0,.45);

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
g.traverse(o=>{if(!o.isMesh)return;const n=new THREE.InstancedMesh(o.geometry,o.material,e.M.length);e.M.forEach((M,i)=>n.setMatrixAt(i,M));n.castShadow=o.castShadow;n.receiveShadow=true;n.frustumCulled=false;n.userData.keep=true;n.userData.inst=1;parent.add(n)})}}
// ---------- 나무 ----------
// 통통한 잎 덩어리에 열매가 달린 넓은잎나무와, 층층이 접힌 바늘잎나무. 철 따라 색이 바뀝니다
const FRUIT=[['사과',0xe5483f],['귤',0xf79a2e],['복숭아',0xf7a3a8],['배',0xe9d27a],['버찌',0xc42d52]],TREES=[];let treeTo=null;
// 멀리 있는 나무는 덜 잘게 나눕니다
const treeFar=(x,z)=>view==='all'||!treeMid||Math.hypot(x-treeMid[0],z-treeMid[1])>13;let treeMid=null;
const puffG=(r,d)=>new THREE.IcosahedronGeometry(r,d);
function leafC(h){const s=env.s;if(s==='봄'&&h%3===0)return[0xf6b3cb,0xfbcfdf,0xe996b6];if(s==='가을')return[[0xe58a3a,0xf2ab4e,0xc96c2c],[0xd8563c,0xe97a52,0xb54231],[0xe3b43c,0xf2cf62,0xc4942c]][h%3];return[[0x56ad4b,0x7bc95f,0x3f9146],[0x49a558,0x6cc36c,0x35874b],[0x67b548,0x90d062,0x4c9640]][h%3]}
const TV=[0,1,5,6,10,12,3,4,8]; // 잎 색 셋과 열매 다섯(없는 것도 셋)을 고루 섞은 아홉 그루
function cozyTree(x,z,pine){const h=hash((+x).toFixed(1)+'나무'+(+z).toFixed(1)),k=1.12+(h>>>5)%5*.06,far=view==='all'||LOWB===2,sn=env.snow;if(treeTo)treeTo.push([x,z,pine?-1:(TV[h%9]/3|0)%FRUIT.length,k,TV[h%9]]);
const v=pine?0:TV[h%9],far1=far||treeFar(x,z);plant('나무'+(pine?'침':v)+far1,x,z,(h%63)/10,k,.03,()=>{const far=far1,h=v,d=far?1:2,puff=(r,c,X,Y,Z,sy=.86,q=d)=>{const m=mesh(puffG(r,q),sn?blend(c,0xf4f9fb,Y>.8?.82:.5):c,X,Y,Z);m.scale.y=sy;m.material.roughness=.95;return m};
if(pine){const C=[0x2f8560,0x3b9a68,0x4cae74];cyl(.075,.11,.32,0x8a5f3c,0,0,0,8);for(let i=0;i<3;i++){const r=.5-i*.125,H=.52,y=.26+i*.33,n=far?8:14,g=new THREE.ConeGeometry(r,H,n,1),p=g.attributes.position;for(let j=0;j<p.count;j++)if(p.getY(j)<0){const a=Math.atan2(p.getX(j),p.getZ(j)),q=Math.hypot(p.getX(j),p.getZ(j));if(q>.01&&!far)p.setY(j,p.getY(j)+(Math.round(a/6.2832*n)%2?.055:-.02))}g.computeVertexNormals();mesh(g,sn?blend(C[i],0xf4f9fb,.45+i*.15):C[i],0,y+H/2,0)}return}
const [c,lt,dk]=leafC(h);cyl(.085,.13,.5,0x9a6b43,0,0,0,far?7:10);if(!far)for(let i=0;i<3;i++){const a=i*2.1+.4,r=cyl(.02,.05,.16,0x8a5f3c,Math.sin(a)*.1,-.03,Math.cos(a)*.1,6);r.rotation.z=-Math.sin(a)*.5;r.rotation.x=Math.cos(a)*.5}
puff(.45,c,0,.86,0,.82);for(let i=0;i<5;i++){const a=i*1.2566;if(!far||i!==2)puff(.25,i%2?c:dk,Math.sin(a)*.32,.72+(i%2)*.06,Math.cos(a)*.32,.84,1)}puff(.31,lt,.04,1.12,.02,.8,1);if(!far)puff(.17,lt,-.2,1.06,.16,.85,1);
if(!sn&&h%5<3&&!(env.s==='봄'&&h%3===0)){const f=FRUIT[(h/3|0)%FRUIT.length][1];for(let i=0;i<(far?2:5);i++){const a=i*2.4+.5,y=[.72,.9,.66,.98,.8][i],q=.455-Math.abs(y-.8)*.35;mesh(puffG(far?.07:.062,far||i>2?0:1),f,Math.sin(a)*q*1.06,y-.05,Math.cos(a)*q*1.06);if(!far)cyl(.006,.008,.05,0x6a4a2c,Math.sin(a)*q*1.06,y,Math.cos(a)*q*1.06,4)}}})}
// 둥근 덤불
function cozyBush(x,z,h){if(env.snow&&view==='all')return;h%=4;plant('덤불'+h,x,z,(x*7+z*3)%6,1,.25,()=>{const C=env.snow?[0xe3edf0,0xf2f7f8]:[0x57ab4c,0x74c25c],F=[0xf7a8c8,0xffffff,0x9db4f2,0xf7d860][h%4];for(const [a,y,b,r,i] of[[0,.17,0,.24,1],[.2,.12,.05,.17,0],[-.19,.12,.03,.18,0]])mesh(puffG(r,1),C[i],a,y,b).scale.y=.82;if(!env.snow)for(let i=0;i<7;i++){const a=i*2.4,q=.1+.14*((i*.618)%1);mesh(puffG(.042,0),F,Math.sin(a)*q*1.2,.34-q*.55,Math.cos(a)*q)}})}
// 풀포기
function tuft(x,z){plant('풀',x,z,(x*5+z*3)%6,1,.8,()=>{const x=0,z=0;for(let i=0;i<4;i++){const m=mesh(new THREE.ConeGeometry(.026,.17+(i%2)*.06,4),[0x5fae52,0x79c463][i%2],x+(i-1.5)*.04,.08,z+(i%2)*.04);m.rotation.z=(1.5-i)*.24}})}
// 가벼운 꽃 한 송이: 마을에 수백 송이가 피어도 느려지지 않게 면을 아껴 그립니다. 튤립, 코스모스, 수국
function posy(t,x,y,z,h,k=1,c=0xffffff){at3(x,y,z,()=>{const r=(x*37+z*53)%6;world.rotation.y=r;cyl(.01,.014,h,0x5f9f4c,0,0,0,4);for(const s of[-1,1]){const l=new THREE.ConeGeometry(.032,t==='튤'?h*.95:h*.6,4,1),m=mesh(l,s>0?0x62ad52:0x539a48,s*.045,h*.36,0);m.scale.z=.3;m.rotation.z=-s*.28}
if(t==='튤'){const cup=(R,a,b,H,Y,col,o)=>{const m=mesh(new THREE.CylinderGeometry(R*a,R*b,H,6,1,true),col,0,Y,0);m.material.side=2;m.rotation.y=o;return m};cup(.06*k,.82,1,.07*k,h+.065*k,c,0);cup(.06*k,1,.35,.035*k,h+.014*k,blend(c,0x8a3040,.12),0);for(let i=0;i<3;i++){const a=i*2.094,m=mesh(new THREE.ConeGeometry(.036*k,.062*k,4),blend(c,0xffffff,.14),Math.sin(a)*.03*k,h+.122*k,Math.cos(a)*.03*k);m.rotation.y=a}}
else if(t==='코'){at3(0,h,0,()=>{world.rotation.x=.55;for(let i=0;i<7;i++){const a=i*.8976,g=new THREE.CircleGeometry(.042*k,5),m=mesh(g,i%2?c:blend(c,0xf3d9e4,.3),Math.sin(a)*.062*k,0,Math.cos(a)*.062*k);m.material.side=2;m.rotation.order='YXZ';m.rotation.y=a;m.rotation.x=-1.42;m.scale.y=1.3}mesh(puffG(.03*k,0),0xf5c542,0,.008,0).scale.y=.6})}
else{const m=mesh(puffG(.088*k,1),c,0,h+.03*k,0);m.scale.y=.8;for(let i=0;i<6;i++){const a=i*2.4,q=.03+.05*Math.sqrt(i/6);const f=mesh(puffG(.031*k,0),i%2?blend(c,0xffffff,.35):blend(c,0x6a5ac8,.12),Math.sin(a)*q*k,h+(.1-q*.45)*k,Math.cos(a)*q*k)}}})}
// 꽃 무리: 한 가지 꽃이 모여 핍니다
function cozyFlowers(x,z,h){const [t,c]=[['튤',0xf26b7a],['코',0xffffff],['수',0xb58be8],['튤',0xf7cf4c],['코',0xf59ac0]][h%5],n=4;plant('꽃'+t+c,x,z,h%6,1,.5,()=>{const x=0,z=0,h=0;for(let i=0;i<n;i++){const a=i*2.4+h;posy(t,x+Math.sin(a)*.12*(1+i*.35),0,z+Math.cos(a)*.12*(1+i*.35),.24+(i%2)*.05,1.25,c)}})}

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
function notice(a,dt){if(!me||room||view==='all'||mode!=='walk'||a===hero||a.fix||a.pw||sel===a)return false;a.cool=Math.max(0,(a.cool||0)-dt);const p=a.g.position;if(!a.see){if(a.cool||!byMe(p.x,p.z,1.75))return false;a.see=.001;a.cool=14;a.sph=0;emote(a,['!','♪','♥'][Math.random()*3|0]);idle(a)}
a.see+=dt;if(a.see>2.3){a.see=0;return false}let d=(Math.atan2(me.x-p.x,me.z-p.z)-a.face)%6.283;if(d>3.1416)d-=6.283;if(d<-3.1416)d+=6.283;a.face+=d*Math.min(1,dt*9);pose(a.g,a.g.userData.kay?'wave':'Idle',a.sph+=dt*1.1);const n=a.g.userData.inner;n.rotation.z=0;n.position.y=a.see<.42?Math.sin(a.see/.42*3.1416)*.16:0;a.g.rotation.y=a.face;return true}
// 화면에서 누른 나무
function treeHit(mx,my,r,far){if(room||view==='all')return null;let best=null,bd=1e9;const v=new THREE.Vector3();for(const t of TREES){v.set(t[0],.85*t[3],t[1]);const d=v.distanceTo(cam.position);if(d>far)continue;bentV(v).project(cam);if(v.z>1)continue;const R=.5*t[3]*r.height/(2*Math.tan(.3316)*d),q=Math.hypot((v.x+1)/2*r.width-mx,(1-v.y)/2*r.height-my);if(q<R&&d<bd){bd=d;best=t}}return best}

// ---------- 하늘 ----------
// 산책할 때 둥근 땅 너머로 보이는 하늘. 낮에는 뭉게구름이 천천히 흘러갑니다
const CLOUDS=n=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='520' height='150'><g fill='#fff' opacity='${n}'><path d='M40 96a22 22 0 0 1 6-43 34 34 0 0 1 64-10 26 26 0 0 1 42 20 17 17 0 0 1-4 33z'/><path d='M318 70a15 15 0 0 1 4-29 24 24 0 0 1 45-7 18 18 0 0 1 29 14 12 12 0 0 1-3 22z'/></g></svg>`)}")`;
function skyPaint(){const s=env.sky,c=$('c');if(room||view==='rail')return;const a=hex(blend(num(s),env.night?0x000820:0x3f9be0,env.night?.35:.34)),b=hex(blend(num(s),0xffffff,env.night?.06:.3));c.style.background='none';$('stage').style.background=`${!env.night&&env.w==='맑음'?CLOUDS(.92)+' 0 2%/520px 150px repeat-x,':''}linear-gradient(${a},${b} 42%)`;skyAt=''}
let skyAt='';function skyMove(){if(mode!=='walk'||room||view==='all')return;const v=`${Math.round(-angle*330+LIVE.uT.value*1.5)}px 2%,0 0`;if(v!==skyAt)$('stage').style.backgroundPosition=skyAt=v} /* 바뀔 때만 적어 하늘을 다시 칠하지 않습니다 */
