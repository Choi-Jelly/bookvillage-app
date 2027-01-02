// ---------- 완독 축제 ----------
// 책을 다 읽은 순간에만 나오는 8초쯤 되는 장면입니다. 3초 동안 집이 지어지고, 그 책의 인물들이 광장에 모이면 불꽃이 터집니다.
// 화면을 누르면 바로 넘어갑니다. 기록은 장면보다 먼저 저장하므로 중간에 앱을 꺼도 잃지 않습니다.
// 집은 bookHouse가 그린 부품을 그대로 받아 쌓습니다. 집 모양을 바꾸거나 더해도 이 파일은 고치지 않아도 됩니다.
let FE=null,feAt=0;
const F_BUILD=3,F_MOVE=1,F_SHOT=6.75,F_END=8.6;

// 장면을 보여 줄 때인지. direct는 읽는 중을 거치지 않고 바로 완독으로 등록한 책입니다.
// 전에 읽은 책을 이어서 등록할 때 장면이 되풀이되지 않게, 바로 등록한 책은 10분에 한 번만 보여 줍니다
function feOK(b,direct){
  if(!R||R.getContext().isContextLost()||still.matches||document.hidden||visit||TR||FE||filmOn||(b.status||'완독')!=='완독')return false;
  if(direct){if(Date.now()-feAt<6e5)return false;feAt=Date.now()}
  return true}

// 광장을 비추는 카메라 앞을 가리는 자리. 여기 있는 것은 따로 묶었다가 광장으로 갈 때 감춥니다
const feZ=()=>3.75+Math.max(7.2,Math.min(9,1.75/(.488*cam.aspect)));
const feFront=(x,z)=>z>4.4&&z<13.5&&Math.abs(x)<1.3+Math.max(0,feZ()-z)*.488*cam.aspect;

// 마을을 그리는 동안 부릅니다. p는 [x, z, 집이 돌아선 각도(없으면 0)]입니다. 지을 집은 빼고, 앞을 가리는 집은 따로 모읍니다
function feSkip(b,p){if(!FE)return false;if(b===FE.b){FE.at=p;return true}if(feFront(...p)){FE.front.push([b,p]);return true}return false}
const feClear=(x,z)=>!!FE&&feFront(x,z);

function festival(b,then){
  const q=FE={b,then,t:0,front:[],at:null,shells:[],n:0,was:{tab:document.querySelector('#tabs [aria-pressed=true]')?.dataset.t||'마을',y:scrollY,card:$('card').hidden?null:[...$('card').childNodes],me:me&&[me.x,me.z,me.face],room,view,pick,mode,pan:[...pan],zoom,angle}};
  document.activeElement?.blur?.();
  const s=$('stage'),o=el('div','','festo'),nm=el('p',''),x=el('button','건너뛰기');nm.append(el('b',b.title),el('span','완독'));const sh=q.sh1=el('button','이 순간 공유하기','fshare');sh.hidden=true;sh.onclick=()=>{const th=q.then;q.then=()=>finishCard(b,th);feEnd()};o.append(nm,sh,x);const sky=q.night=el('div','','fsky');s.prepend(sky);s.append(o);q.o=o;s.classList.add('fest');
  try{
    room=null;mode=null;view=pick=b.genre;pan=[0,0];zoom=1;tab('마을');draw();
    if(!q.at)throw 0;
    feSet(q);q.run=true;resize();feShow(q,0);
    q.stop=setTimeout(()=>{if(FE===q)feEnd()},14000)}
  catch(e){feEnd();return}
  x.focus({preventScroll:true})}

function feEnd(){
  const q=FE;if(!q)return;if(q.run&&!q.shot)feCatch(q);FE=null;clearTimeout(q.stop);
  $('stage').classList.remove('fest');q.o.remove();q.night.remove();$('stage').style.background='';R.localClippingEnabled=false;cam.fov=38;world?.children.forEach(o=>{if(o.isPoints){o.geometry.dispose();o.material.dispose()}});
  const w=q.was;({room,view,pick,mode,zoom,angle}=w);pan=w.pan;
  draw();if(w.me&&me){[me.x,me.z,me.face]=w.me;putMe()}pan=w.pan;if(mode==='deco')palette();
  if(w.card){$('card').replaceChildren(...w.card);$('card').hidden=false}
  tab(w.tab);scrollTo(0,w.y);q.then()}
const feTap=()=>{if(FE&&FE.run&&FE.t>.35)feEnd()};

// ---------- 준비 ----------
const feEase=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// 떨어져 내려앉으며 한 번 튀기
const feDrop=t=>t>=1?0:t<.6?1-(t/.6)**2:.16*Math.sin((t-.6)/.4*Math.PI);

function feSet(q){
  const [X,Z,ry=0]=q.at,root=q.root=new THREE.Group();root.position.set(X,0,Z);root.rotation.y=ry;world.add(root);
  if(q.front.length){q.hide=bake(()=>q.front.forEach(([b,p])=>at3(p[0],0,p[1],()=>{world.rotation.y=p[2]||0;bookHouse(b)})));q.hide.traverse(o=>{if(o.isMesh)seeThrough(o.material)});world.add(q.hide)}
  fePieces(q);feScaffold(q);feCrowd(q);
  // 지을 집 앞을 가리는 팻말도 잠시 감춥니다
  for(const g of signs)if(Math.hypot(g.position.x-X,g.position.z-Z)<2.4)g.visible=false;
  // 하늘을 나는 탈것이 카메라 앞을 막지 않게 잠시 쉽니다
  for(const f of flyers)f.g.visible=false;flyers=[];
  R.localClippingEnabled=true;
  // 하늘은 캔버스 뒤에 겹쳐 두고 밤하늘만 서서히 짙어지게 합니다
  q.sky=num(env.sky);$('stage').style.background=env.sky;$('c').style.background='transparent';
  q.sun=sun.intensity;q.hemi=hemi.intensity;
  q.dust=fePoints(48,.3,0xe9dcc2,THREE.NormalBlending);q.dp=[];
  // 불꽃 모양을 미리 준비해 첫 불꽃에서 멈칫하지 않게 합니다
  for(let i=0;i<7;i++){const p=fePoints(i===6?260:130,i===6?.34:.36,0xffffff,THREE.AdditiveBlending);q.shells.push({p})}
  feCam(q);R.compile(scene,cam)}

// 집의 부품을 나눕니다. 땅에서 높이 선 벽은 잘라 보이며 올리고, 나머지는 아래부터 차례로 내려앉습니다
function fePieces(q){
  const w=world,g=new THREE.Group(),walls=[],bits=[];
  world=g;try{bookHouse(q.b)}finally{world=w}
  g.updateMatrixWorld(true);let top=.5;
  const all=[];g.traverse(o=>{if(!o.isMesh)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const e=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);all.push({o,lo:e.min.y,hi:e.max.y,x:(e.min.x+e.max.x)/2,z:(e.min.z+e.max.z)/2});top=Math.max(top,e.max.y)});
  for(const p of all){const h=p.hi-p.lo;p.o.matrix.copy(p.o.matrixWorld);p.o.matrixAutoUpdate=false;if(h>.45&&p.lo<.35||h>1)walls.push(p);else{p.y=Math.min(p.hi,p.lo+.25);bits.push(p)}}
  q.top=top;
  // 벽
  q.cut=new THREE.Plane(new THREE.Vector3(0,-1,0),0);
  if(walls.length){const m=bake(()=>world.add(...walls.map(p=>p.o)));m.traverse(o=>{if(o.isMesh)Object.assign(o.material,{clippingPlanes:[q.cut],clipShadows:true,side:THREE.DoubleSide})});q.root.add(m)}
  // 휴대폰이 힘들지 않게 부품은 많아도 44묶음으로
  bits.sort((a,b)=>Math.round(a.y*5)-Math.round(b.y*5)||Math.atan2(a.x,a.z)-Math.atan2(b.x,b.z));
  const n=Math.min(44,bits.length),end=bits.length?bits[bits.length-1].y:top;q.bits=[];
  for(let i=0;i<n;i++){const l=bits.slice(Math.floor(i*bits.length/n),Math.floor((i+1)*bits.length/n)),m=bake(()=>world.add(...l.map(p=>p.o)));m.visible=false;q.root.add(m);
    q.bits.push({m,at:.12+2.15*(.72*Math.min(1,l[l.length-1].y/end)+.28*i/n)})}
  q.end=end}

function feScaffold(q){
  const H=q.h=Math.max(.7,Math.min(q.top,q.end+.1)),w=world,g=world=new THREE.Group();
  q.poles=bake(()=>{for(const x of[-.92,.92])for(const z of[-.84,.84])cyl(.024,.024,1,0x9a8355,x,0,z,6)});q.planks=[];
  for(let y=.5;y<H;y+=H>2.6?.8:.55){const m=bake(()=>{for(const z of[-.84,.84])box(1.95,.03,.12,0xb98f55,0,y,z);for(const x of[-.92,.92])box(.12,.03,1.7,0xb98f55,x,y,0)});m.visible=false;q.planks.push([y,m]);g.add(m)}
  world=w;g.add(q.poles);q.scaf=g;q.root.add(g)}

function feCrowd(q){
  const b=q.b,ry=q.at[2]||0,main=castOf(b),all=[...main,...allCast(b).filter(x=>!main.some(m=>m.k===x.k))].slice(0,5),list=allCast(b),dy=x=>dye(b,Math.max(0,list.findIndex(o=>o.k===x.k)),x),m0=mine0();
  // 이 책의 주민과 '나'는 축제에 갑니다
  if(hero){hero.g.visible=false;if(hero.pet)hero.pet.g.visible=false}
  for(const a of actors)if(a.b===b)a.g.visible=false;
  actors=actors.filter(a=>a.b!==b&&a!==hero);hero=null;
  const put=(x,c,k)=>{const g=person(x,c);g.scale.multiplyScalar(k);world.add(g);return g};
  // 집을 짓는 두 사람
  q.work=[[{...m0,t:'망치'},m0.c||DYE[2],-.62],...(main[0]?[[{...main[0],t:'망치'},dy(main[0]),.68]]:[])].map(([x,c,dx],i)=>{const g=put(x,c,1.05);g.position.set(q.at[0]+dx*Math.cos(ry)+1.34*Math.sin(ry),0,q.at[1]-dx*Math.sin(ry)+1.34*Math.cos(ry));g.rotation.y=ry+Math.PI-dx*.5;return{g,i}});
  // 광장에 모이는 사람들: 주인공과 '나'가 가운데
  const row=[[m0,m0.c||DYE[2]],...all.map(x=>[x,dy(x)])],n=row.length,gap=Math.min(.62,2.7/n);
  const order=row.map((_,i)=>i%2?(i+1)/2:-i/2),mid0=order.reduce((a,v)=>a+v,0)/n;
  q.party=row.map(([x,c],i)=>{const g=put(x,c,1.2),s=order[i]-mid0;g.visible=false;return{g,x:s*gap,z:3.75-Math.abs(s)*.12,i,from:s<0?-1:1}});
  // 이웃들도 양옆에서 함께
  actors.filter(a=>a.b&&!a.sit&&!a.job).slice(0,8).forEach((a,i)=>{const s=i%2?1:-1,k=i>>1;q.party.push({g:a.g,a,x:s*(1.55+k*.55),z:3.1+(k%2)*.55,i:i+n,from:s})})}

// ---------- 불꽃 ----------
let feTex=null;
function fePoints(n,size,color,blending){
  if(!feTex){const c=canv(64),t=c.getContext('2d'),g=t.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.3,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');t.fillStyle=g;t.fillRect(0,0,64,64);feTex=new THREE.CanvasTexture(c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3).fill(-99),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(1),3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({size,color,map:feTex,vertexColors:true,transparent:true,depthWrite:false,blending,fog:false}));m.frustumCulled=false;world.add(m);return m}
const FE_C=[[0xffd45e,0xfff3c4],[0xff6f91,0xffd0dc],[0x6fd0ff,0xe0f6ff],[0x9dff8a,0xf0ffd8],[0xc79bff,0xffd9fb],[0xff9a4d,0xffe39a]];
// 마지막 불꽃은 펼친 책 모양입니다
function feBook(n){const o=[],arc=(s,u,y0)=>[s*u*1.5,y0+.26*Math.sin(u*Math.PI)*(1-u*.35)-u*.02];
  for(let i=0;i<n;i++){const s=i%2?1:-1,u=(i*.618)%1,k=i%10;o.push(k<3?arc(s,u,.75):k<6?arc(s,u,-.85):k<8?[s*1.5,-.87+u*1.6]:k<9?[0,-.85+u*1.6]:(p=>[p[0]*.72+s*.14,p[1]])(arc(s,u,(i%3-1)*.4-.05)))}return o}
function feFire(q,s,i){
  const last=i===6,p=s.p,n=p.geometry.attributes.position.count,[a,b]=FE_C[i%6],K=p.geometry.attributes.color.array;s.t=0;
  s.x=last?0:[-1.5,1.55,-.3,1.9,-1.9,.5][i];s.y=last?6.9:[7,7.7,8.3,6.4,7.9,6.7][i];s.z=last?-1:-2.5-(i%3);s.v=[];
  const bk=last&&feBook(n);
  for(let j=0;j<n;j++){if(last)s.v.push([bk[j][0]*1.15,bk[j][1]*1.15,0]);else{const u=1-2*(j+.5)/n,r=Math.sqrt(1-u*u),f=j*2.39996,k=(j%4?1:.55)*(1.55+(i%3)*.2)*(.94+Math.random()*.12);s.v.push([Math.cos(f)*r*k,u*k,Math.sin(f)*r*k])}
    const c=last?(j%10<8?0xffd45e:0xfff6da):j%4?a:b;K[j*3]=(c>>16&255)/255;K[j*3+1]=(c>>8&255)/255;K[j*3+2]=(c&255)/255}
  p.geometry.attributes.color.needsUpdate=true}
const FE_T=[3.75,4.15,4.55,4.9,5.2,5.45,5.75];
function feFly(q,dt){
  let flash=0;
  q.shells.forEach((s,i)=>{if(s.done)return;if(s.t===undefined){if(q.t<FE_T[i])return;feFire(q,s,i);feSnd('up')}
    s.t+=dt;const P=s.p.geometry.attributes.position,A=P.array,up=.42,n=P.count;
    if(s.t<up){const k=1-(1-s.t/up)**2;for(let j=0;j<n;j++){const l=j<14?j*.09:99;A[j*3]=s.x+Math.sin(j*9+s.t*30)*.02;A[j*3+1]=j<14?1+(s.y-1)*k-l:-99;A[j*3+2]=s.z}s.p.material.opacity=.9}
    else{if(!s.b){s.b=1;feSnd(i===6?'big':'pop')}const a=s.t-up,last=i===6,e=last?1-Math.exp(-a*5):1-Math.exp(-a*2.6),g=last?.04*a*a:.42*a*a,life=last?1.9:1.45;
      for(let j=0;j<n;j++){const v=s.v[j];A[j*3]=s.x+v[0]*e;A[j*3+1]=s.y+v[1]*e-g;A[j*3+2]=s.z+v[2]*e}
      s.p.material.opacity=Math.max(0,Math.min(1,(life-a)/(life*.6)))*(a>.6?.8+.2*Math.sin(a*50+i):1);flash=Math.max(flash,Math.exp(-a*5));if(a>life){s.done=1;s.p.visible=false}}
    P.needsUpdate=true});
  return flash}

// ---------- 소리: 마을 소리를 꺼 두면 나지 않습니다 ----------
function feSnd(k){if(!AU||!sndOn()||AU.C.state!=='running')return;const s=AU.s,t=AU.C.currentTime+.01,{tone,hiss,amb,mus,box1}=s;
  if(k==='knock'){tone(300+Math.random()*160,t,.002,.07,.06,amb,'triangle',150);hiss(t,.05,.06,'bandpass',1500,1)}
  else if(k==='done')[72,76,79,84].forEach((m,i)=>box1(m,t+i*.09,.12));
  else if(k==='up')tone(520,t,.05,.36,.012,amb,'sine',1250);
  else{const b=k==='big';tone(b?105:135,t,.004,b?.5:.32,b?.2:.13,amb,'sine',42);hiss(t,b?.7:.4,b?.13:.08,'lowpass',b?1100:850);for(let i=0;i<(b?9:4);i++)hiss(t+.18+Math.random()*.6,.03,.035,'highpass',4200)
    if(b)[67,72,76,79,84].forEach((m,i)=>box1(m,t+.1+i*.1,.11))}}

// ---------- 한 장면씩 ----------
function feCam(q){
  const k=feEase((q.t-F_BUILD)/F_MOVE),u=Math.min(1,q.t/F_BUILD),[X,Z]=q.at,asp=cam.aspect,H=q.top,
  a=(q.at[2]||0)+.62-.5*feEase(u),d=(asp<.8?6.1:4.7)+H*1.08,A=[X+Math.sin(a)*d,1.5+H*.75+d*.34,Z+Math.cos(a)*d],TA=[X,H*.47,Z],
  B=[0,2.3,feZ()],TB=[0,3.7,-2];
  const L=(p,r)=>p.map((v,i)=>v+(r[i]-v)*k),c=L(A,B),t=L(TA,TB);c[1]+=Math.sin(k*Math.PI)*1.6;
  const f=38+14*k;if(Math.abs(cam.fov-f)>.01){cam.fov=f;cam.updateProjectionMatrix()}
  cam.position.set(...c);cam.lookAt(...t);
  if(k<.5)CUT.value.set(X,H*.4,Z,1.35);else CUT.value.w=0;
  if(q.hide)q.hide.visible=k<.45;q.root.visible=k<.45||!feFront(X,Z);
  return{k,t}}

// 그리다 문제가 생기면 멈춰 있지 않고 다음으로 넘어갑니다
function feStep(dt){if(!FE||!FE.run)return;try{feShow(FE,dt)}catch(e){console.error(e);feEnd()}}
function feShow(q,dt){
  q.t+=dt;const t=q.t;
  // 집 짓기
  if(t<F_BUILD+F_MOVE){
    const up=Math.max(0,(t-.1)/2.1),line=q.end*Math.min(1,up)+(up>=1?q.top:0);q.cut.constant=line+.02;
    for(const p of q.bits){const u=(t-p.at)/.34;if(u<0)continue;p.m.visible=true;p.m.position.y=feDrop(u)*.75;if(u>=.6&&!p.hit){p.hit=1;if(!(q.kn>t)){q.kn=t+.13;feSnd('knock')}}}
    // 비계는 벽보다 조금 먼저 서고, 다 지으면 걷힙니다
    const off=feEase((t-2.42)/.3),h=Math.min(q.h,line+.5)*(1-off);q.poles.scale.y=Math.max(.001,h);for(const [y,m] of q.planks)m.visible=y<h;q.scaf.visible=off<1;
    if(t>2.62){if(!q.ok){q.ok=1;feSnd('done');q.o.classList.add('ok');fePuff(q,18,1.1)}const s=Math.min(1,(t-2.62)/.36),w=Math.sin(s*Math.PI*2)*(1-s)*.07;q.root.scale.set(1-w*.6,1+w,1-w*.6)}
    else if(!(q.pf>t)){q.pf=t+.3;fePuff(q,6,.95)}
    for(const {g,i} of q.work){pose(g,t<2.6?'work':'Cheer',t*1.5+i*.4);if(g.userData.kay)setFace(g,t<2.6?'웃음':'활짝')}
    if(!(q.sh>t)){q.sh=t+.25;R.shadowMap.needsUpdate=true}}
  feDust(q,dt);
  // 광장
  const {k,t:look}=feCam(q);
  if(k>0){
    if(!q.go){q.go=1;for(const w of q.work)w.g.visible=false;for(const p of q.party)if(p.a){actors.splice(actors.indexOf(p.a),1);p.g.userData.book.visible=false}}
    if(k>.4)actors=actors.filter(a=>{const p=a.g.position,in1=p.z>2.2&&feFront(p.x,Math.max(5,p.z));if(in1)a.g.visible=false;return!in1});
    for(const p of q.party){const u=Math.max(0,Math.min(1,(t-F_BUILD-.15-p.i*.05)/1.05)),e=1-(1-u)**2,run=u<1,n=p.g.userData.inner,c=(t*1.35+p.i*.23)%1,man=p.g.userData.kay;p.g.visible=k>.3;p.g.position.set(p.x+p.from*(1-e)*2.4,0,p.z);p.g.rotation.y=run?-p.from*1.571*(1-e*e):Math.sin(t*1.5+p.i)*.12;
      pose(p.g,run?'Walking_A':'Cheer',run?t*2.2+p.i*.3:c);n.rotation.x=n.rotation.z=0;n.position.y=0;if(man&&man.faces)setFace(p.g,run?'신남':'활짝')}
    if(!(q.sh>t)){q.sh=t+.4;R.shadowMap.needsUpdate=true}}
  // 낮이어도 불꽃이 보이게 하늘을 저녁으로
  const n=feEase((t-F_BUILD+.1)/1.1),fl=feFly(q,dt),c=blend(q.sky,0x5a4876,n*(env.night?.5:.95));
  q.night.style.opacity=n*(env.night?.6:.96);scene.fog.color.setHex(c);
  sun.intensity=q.sun*(1-(env.night?0:.7)*n)+fl*.18;hemi.intensity=q.hemi*(1-(env.night?0:.35)*n)+fl*.28;
  liveTick(dt);liveNow();step(dt);flowDrops(dt);rollCars(dt);flyOn(dt);lod(...look);signs.forEach(g=>g.rotation.y=0);if(q.quiet)return;if(t>F_SHOT){if(!q.shot)feShoot(q);q.sh1.hidden=false}R.render(scene,cam);
  if(t>F_END)feEnd()}

// 책 모양 불꽃이 활짝 핀 순간을 세로 그림으로 찍어 둡니다. 공유하기(share.js의 finishCard)가 씁니다
function feShoot(q){q.shot=true;try{const W=1080,H=1920,asp=cam.aspect,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),n=q.night.style.opacity||0;x.fillStyle=hex(q.sky);x.fillRect(0,0,W,H);x.globalAlpha=+n;const g=x.createLinearGradient(0,0,0,H);[[0,'#070b22'],[.45,'#1b2350'],[.72,'#5b4a78'],[1,'#b9728a']].forEach(a=>g.addColorStop(...a));x.fillStyle=g;x.fillRect(0,0,W,H);x.globalAlpha=1;
const f=[];noFlock(o=>{if(o.visible){o.visible=false;f.push(o)}});try{R.setPixelRatio(1);R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();feCam(q);cam.fov=59;cam.updateProjectionMatrix();R.render(scene,cam);x.drawImage(R.domElement,0,0,W,H)}finally{f.forEach(o=>o.visible=true);cam.aspect=asp;cam.updateProjectionMatrix();resize();feCam(q)}feShotC={b:q.b,c}}catch(e){console.error(e)}}
// 건너뛰면 그 순간까지 화면 없이 넘긴 뒤 찍습니다
function feCatch(q){try{q.quiet=true;while(q.t<F_SHOT+.02)feShow(q,Math.min(.2,F_SHOT+.03-q.t));feShoot(q)}catch(e){console.error(e);q.shot=true}}

// 부품이 내려앉을 때 이는 먼지
function fePuff(q,n,r){for(let i=0;i<n;i++){const a=Math.random()*6.283;q.dp.push({x:q.at[0]+Math.sin(a)*r,z:q.at[1]+Math.cos(a)*r,a,l:0})}q.dp=q.dp.slice(-48)}
function feDust(q,dt){const P=q.dust.geometry.attributes.position,A=P.array;q.dp.forEach(d=>d.l+=dt);q.dp=q.dp.filter(d=>d.l<.55);if(!q.dp.length&&!q.dust.visible)return;q.dust.visible=q.dp.length>0;for(let i=0;i<48;i++){const d=q.dp[i];if(d){const e=1-(1-d.l/.55)**2;A[i*3]=d.x+Math.sin(d.a)*e*.45;A[i*3+1]=.08+e*.28;A[i*3+2]=d.z+Math.cos(d.a)*e*.45}else A[i*3+1]=-99}q.dust.material.opacity=.5;P.needsUpdate=true}
