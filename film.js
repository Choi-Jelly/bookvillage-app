// ---------- 한 해 영화: 한 해 동안 마을에 집이 서는 모습을 30초 세로 영상으로 만듭니다 ----------
// 서버 없이 휴대폰 안에서 한 장씩 그려 mp4로 묶습니다(WebCodecs, 아이폰은 iOS 16.4부터). 안 되는 기기는 화면을 그대로 녹화합니다.
// 책 기록은 읽기만 합니다. 그리는 동안 books와 cfg를 바꾸지 않습니다(바꾸면 저장될 수 있습니다).
// 이 파일은 index.html보다 먼저 읽히고, index.html의 함수는 불릴 때 찾아 씁니다.
// film.aac는 앱의 오르골 음악(index.html의 mkSound)을 30초 녹음해 둔 것입니다. 끝에서 잦아들므로 짧은 영화는 뒤쪽을 씁니다.
let filmOn=false,filmEnv=null; // filmOn이면 index.html이 마을을 그리지 않고, filmEnv가 있으면 때·날씨·계절을 그 값으로 봅니다
const FILM={fps:30,title:3.2,quote:4,end:5.4,W:720,H:1280};
const filmMix=(a,b,k)=>a+(b-a)*k,filmClamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),filmEase=k=>{k=filmClamp(k);return k*k*(3-2*k)},filmPop=k=>{k=filmClamp(k);const c=1.9,q=k-1;return 1+(c+1)*q*q*q+c*q*q};
const filmCol=(a,b,k)=>new THREE.Color(a).lerp(new THREE.Color(b),k);

// ---------- 무엇을 언제 보여 줄지 ----------
// 끝낸 날이 그해인 책이 하나씩 섭니다. 날짜가 없거나 그 전에 끝낸 책은 처음부터 서 있고, 그 뒤에 끝낸 책은 나오지 않습니다
function filmPlan(y){const Y=String(y),done=b=>(b.status||'완독')==='완독',full=d=>/^\d{4}-\d\d-\d\d$/.test(d);
const ev=[],old=new Set(),late=new Set();let undated=0;
for(const b of books){if(done(b)){const d=endOf(b);if(!d){undated++;old.add(b)}else if(d.startsWith(Y))ev.push({b,d:full(d)?d:''});else if(d<Y)old.add(b);else late.add(b)}
else if(b.status==='읽는 중'||b.status==='중단')(String(b.start||'').slice(0,4)>Y?late:old).add(b);else(Y<today().slice(0,4)?late:old).add(b)}
// 같은 달 안에서는 마을끼리 묶어 카메라가 덜 헤매게 합니다
ev.sort((a,b)=>a.d.slice(0,7).localeCompare(b.d.slice(0,7))||names.indexOf(a.b.genre)-names.indexOf(b.b.genre)||a.d.localeCompare(b.d));
// 한꺼번에 등록해 끝낸 날이 하루에 몰렸으면 달 이름이 사실과 다르므로 권수만 보여 줍니다
const day={};for(const e of ev)day[e.d]=(day[e.d]||0)+1;const top=Object.entries(day).sort((a,b)=>b[1]-a[1])[0],lump=top&&top[1]>=8&&top[1]>ev.length/2?top:null;
return{y,ev,old,late,undated,lump,months:!lump&&ev.every(e=>e.d)}}
function filmTimes(P,quote){const n=P.ev.length,q=quote?FILM.quote:0,len=Math.max(5,Math.min(30-FILM.title-FILM.end-q,n*2.4+1.5));let s=0;const w=P.ev.map((e,i)=>{const p=P.ev[i-1],v=!p?0:p.d===e.d?.45:p.d.slice(0,7)===e.d.slice(0,7)?1:1.7;return s+=v}),a=FILM.title+.2,room=len-1.7;
P.ev.forEach((e,i)=>e.t=a+(s?w[i]/s*room:0));P.t1=FILM.title+len;P.tq=P.t1+q;P.T=P.tq+FILM.end;
// 제목은 적어도 1초씩 보여 줍니다
P.caps=[];for(const e of P.ev){const c=P.caps[P.caps.length-1];if(!c||e.t-c.t>=1)P.caps.push({b:e.b,t:e.t})}return P}
function filmQuotes(P){const by=new Map(P.ev.map(e=>[norm(e.b.title),e.b])),out=[];for(const q of cfg.quotes||[])if(q.text&&by.has(norm(q.book||'')))out.push({text:q.text,book:q.book});
for(const e of[...P.ev].sort((a,b)=>(b.b.star||0)-(a.b.star||0))){const m=String(e.b.memo||'').trim();if(m)out.push({text:m,book:e.b.title})}return out.map(q=>({...q,text:short(q.text.replace(/\s+/g,' '),90)}))}

// ---------- 마을 짓기 ----------
// 평소에는 집을 구역으로 묶어 짓지만, 영화에서는 한 채씩 따로 세웁니다
function filmStage(P,night){const H=houses,B=build,I=inside,sets=[];let on=null;
inside=(g,bs,l,rg,parent,lay)=>{on={g,bs,l,lay,q:parent,low:false};sets.push(on);try{I(g,bs,l,rg,parent,lay)}finally{on=null}};
build=(g,l)=>{if(!on)B(g,l)};houses=(g,bs,lay,parent)=>{if(!on)return H(g,bs,lay,parent);on.low=LOWB;spreadTypes(bs,lay)};
filmEnv=night?{p:'밤',w:P.months?'눈':'맑음',s:P.months?'겨울':seasonNow()}:{p:'낮',w:'맑음',s:'여름'};
try{draw()}finally{houses=H;build=B;inside=I}
const at=new Map(P.ev.map(e=>[e.b,e])),plots={};
for(const s of sets){const lw=LOWB,cs=s.q.scale.x,home=[s.q.position.x,s.q.position.z],p={g:s.g,q:s.q,home,houses:new Map(),stages:[],t:Infinity,n0:0};plots[s.g]=p;
LOWB=s.low;s.bs.forEach((b,i)=>{if(P.late.has(b))return;const o=bake(()=>bookHouse(b)),[x,z]=lotAt(s.g,s.lay[i]);o.position.set(x,0,z);o.rotation.y=lotTurn(s.g,s.lay[i]);s.q.add(o);p.houses.set(b,o)});LOWB=lw;
// 가운데 장르 건물은 그때까지 완독한 권수에 맞는 모습으로 바뀝니다
const mine=books.filter(b=>b.genre===s.g&&(b.status||'완독')==='완독'&&!P.late.has(b)),base=mine.filter(b=>!at.has(b)).length,evs=P.ev.filter(e=>mine.includes(e.b));p.n0=base;p.all=s.bs.filter(b=>!P.late.has(b)).length;p.fresh=!s.bs.some(b=>P.old.has(b))&&!base;
let last=-1;for(let n=base;n<=base+evs.length;n++){const l=level(n);if(l===last)continue;last=l;if(l){const o=bake(()=>build(s.g,l));s.q.add(o);p.stages.push({o,t:n===base?-9:evs[n-base-1].t})}}
p.t=p.fresh?Math.min(...P.ev.filter(e=>e.b.genre===s.g).map(e=>e.t)):-9;if(p.t===Infinity)s.q.visible=false;
for(const e of P.ev)if(e.b.genre===s.g){const o=p.houses.get(e.b);e.at=o?[home[0]+o.position.x*cs,home[1]+o.position.z*cs]:home}}
for(const e of P.ev)if(!e.at)e.at=[mid[0],mid[1]];
// 팻말: 문장 팻말은 개인 기록이라 빼고, 마을 이름의 권수는 그때그때 바꿉니다
for(const g of signs){const s=spots.find(s=>s.v&&Math.hypot(s.x-g.position.x,s.z-g.position.z)<.01);if(s&&plots[s.v.g]){plots[s.v.g].sign=g;plots[s.v.g].num=-1}else g.visible=false}
for(const a of actors){const k=a.g.userData.kay;a.px=99;if(a.b){const e=at.get(a.b),pl=plots[a.b.genre];a.film=P.late.has(a.b)?Infinity:e?e.t+.5:pl&&pl.t>0?pl.t:-9}else a.film=-9;if(k){k.skip=false;far1(a,actors.length>16?1:0);k.faceOn=true;for(const n in k.faces)k.faces[n].visible=n===k.fe}if(a.g.userData.sh)a.g.userData.sh.visible=true}
if(hero){hero.tag.visible=false}noFlock(o=>o.visible=false);
const puffs=night?null:new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({color:0xfff6e4,transparent:true,opacity:.8,depthWrite:false}),84);if(puffs){puffs.frustumCulled=false;world.add(puffs)}
// 밤에는 집마다 창가 불빛이 번집니다
if(night){const at=[];for(const p of Object.values(plots))if(p.t!==Infinity)for(const [b,o] of p.houses)if((b.status||'완독')==='완독'){o.traverse(m=>{if(m.isMesh&&m.material.emissive.getHex()===0xe0a53c)m.material.emissiveIntensity=1.5});at.push(p.home[0]+o.position.x*CS,.45,p.home[1]+o.position.z*CS+.45)}
const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,214,130,.95)');q.addColorStop(.3,'rgba(255,178,80,.4)');q.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=q;g.fillRect(0,0,64,64);
const G=new THREE.BufferGeometry();G.setAttribute('position',f3(new Float32Array(at)));world.add(Object.assign(new THREE.Points(G,new THREE.PointsMaterial({map:new THREE.CanvasTexture(c),size:5,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})),{frustumCulled:false}))}
let r=0;for(const v of spots)if(v.v)for(const p of v.v.O)r=Math.max(r,Math.hypot(v.x+p[0]-mid[0],v.z+p[1]-mid[1]));r=Math.max(r,19);
return{P,plots,puffs,r,night,mid:[...mid],sky:env.sky,sun:sun.color.getHex(),si:sun.intensity,hemi:hemi.color.getHex(),hi:hemi.intensity,season:'',cam:new THREE.PerspectiveCamera(46,FILM.W/FILM.H,.5,900)}}
function filmSeason(Z,s){if(Z.season===s)return;Z.season=s;env.s=s;env.w=s==='겨울'?'눈':'맑음';makeDrops()}
// 카메라: 처음과 끝은 낮은 하늘에서 마을 전체를, 가운데는 새 집이 서는 곳을 따라갑니다
function filmCam(Z,t){const P=Z.P,far=Z.r/.2388*.84,a0=.6+(t-P.T*.5)*.03;let sx=0,sz=0,sw=1e-6;const sig=1.15,W=P.ev.map(e=>{const k=(t+.35-e.t)/sig,w=Math.exp(-k*k/2)+1e-7;sw+=w;sx+=w*e.at[0];sz+=w*e.at[1];return w});
const x=P.ev.length?sx/sw:Z.mid[0],z=P.ev.length?sz/sw:Z.mid[1];let v=0;P.ev.forEach((e,i)=>v+=W[i]*((e.at[0]-x)**2+(e.at[1]-z)**2));const d1=Math.min(far*.72,Math.max(17,(Math.sqrt(v/sw)*1.3+6.5)/.478));
const A=[Z.mid[0],Z.mid[1],far*1.02,.44,.2],B=[x,z,d1,.8,-.04],C=[Z.mid[0],Z.mid[1],far*(.95-.07*filmEase((t-P.t1)/6)),.46,.24],k0=filmEase((t-FILM.title*.62)/2.2),k1=filmEase((t-P.t1+1.7)/2.3),M=A.map((v,i)=>filmMix(filmMix(v,B[i],k0),C[i],k1)),[X,Q,d,el,up]=M;
const c=Z.cam;c.position.set(X+Math.sin(a0)*Math.cos(el)*d,Math.sin(el)*d,Q+Math.cos(a0)*Math.cos(el)*d);c.lookAt(X,0,Q);c.rotateX(up);Z.pitch=el-up;c.updateMatrixWorld();return{x:X,z:Q,d,a:a0}}
const filmM=()=>new THREE.Matrix4();
function filmWorld(Z,t,dt){const P=Z.P;const C=filmCam(Z,t);angle=C.a;let busy=false;const pop=(o,s,k)=>{const v=filmPop(k);o.visible=k>0;if(o.visible)o.scale.set(s*Math.max(.01,filmMix(.55,1,filmEase(k*1.6))*Math.min(1.04,v)),s*Math.max(.01,v),s*Math.max(.01,filmMix(.55,1,filmEase(k*1.6))*Math.min(1.04,v)));if(k>0&&k<1.1)busy=true};
for(const p of Object.values(Z.plots)){if(p.t===Infinity)continue;pop(p.q,CS,p.t<0?2:(t-p.t+.45)/.6);let n=p.n0;for(const e of P.ev)if(e.b.genre===p.g){if(e.t<=t)n++;const o=p.houses.get(e.b);if(o)pop(o,1,(t-e.t)/.75)}
p.stages.forEach((s,i)=>{const nx=p.stages[i+1],on=t>=s.t&&(!nx||t<nx.t);s.o.visible=on;if(on)pop(s.o,1,s.t<0?2:(t-s.t)/.8)});
if(p.sign){let m=p.all;for(const e of P.ev)if(e.b.genre===p.g&&e.t>t)m--;m=Math.max(m,n);p.sign.visible=p.t<=t;p.sign.rotation.y=C.a;p.sign.scale.setScalar(Math.max(1,C.d/46));p.sign.position.y=3.6+Math.max(0,C.d/46-1)*.6;if(p.num!==m){p.num=m;p.sign.children.slice().forEach(c=>{p.sign.remove(c);c.geometry.dispose();c.material.map.dispose();c.material.dispose()});p.sign.add(textPlane([p.g,`${m}권`],3.4,1.15,{bg:hex(blend(G[p.g],0,.25)),ink:'#ffffff'}))}}}
if(Z.puffs){const m=filmM(),near=P.ev.filter(e=>t>=e.t&&t<e.t+.8).slice(-12);let i=0;for(const e of near){const k=(t-e.t)/.8;for(let j=0;j<7;j++){const a=j*.8976+e.t,r=(.35+k*.75),s=.17*(1-k)*(.7+(j%3)*.25);m.makeScale(s,s,s);m.setPosition(e.at[0]+Math.sin(a)*r,.1+k*.22,e.at[1]+Math.cos(a)*r);Z.puffs.setMatrixAt(i++,m)}}for(;i<84;i++){m.makeScale(0,0,0);Z.puffs.setMatrixAt(i,m)}Z.puffs.instanceMatrix.needsUpdate=true}
liveTick(dt);liveNow();step(dt);for(const a of actors)a.g.visible=t>=a.film;if(hero)petStep(hero.pet,hero.g.position.x,hero.g.position.z,hero.g.rotation.y,hero.sit,dt,hero.g);rollCars(dt);flyOn(dt);
if(drops){const d=drops,s=C.d/30;d.t+=dt;if(Z.night)d.m.material.opacity=.6;d.m.scale.setScalar(s);d.m.rotation.y=C.a;d.m.position.set(C.x+Math.sin(d.t*.7)*.6*s,-(((d.t*d.v)%d.H+d.H)%d.H)*s,C.z)}
// 해가 지면서 밤으로 넘어갑니다
const dusk=Z.night?0:filmEase((t-P.t1+2.4)/2);Z.dusk=dusk;const sky=filmCol(Z.sky,0xf6bfa6,dusk*.8);sun.color.copy(filmCol(Z.sun,0xffbf90,dusk));sun.intensity=Z.night?.34:Z.si;hemi.color.copy(Z.night?new THREE.Color(0xa9b4dc):filmCol(Z.hemi,0xffdfd0,dusk));hemi.intensity=Z.night?.5:Z.hi;
scene.fog=new THREE.Fog(sky.getHex(),C.d*1.15,C.d*2.6);CUT.value.w=0;if(busy||!Z.shot){R.shadowMap.needsUpdate=true;Z.shot=true}return sky}

// ---------- 한 장 그리기 ----------
const filmPen='"책마을 손글씨","Apple SD Gothic Neo",sans-serif',filmSans='-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif';
function filmFrame(Z,x,t,o){const W=FILM.W,H=FILM.H,k=x.canvas.width/W,sky=filmWorld(Z,t,1/FILM.fps),c=Z.cam,pit=Z.pitch+Math.atan(c.position.y/330),hz=Math.max(1,H/2*(1-Math.tan(pit)/.4245)),g=x.createLinearGradient(0,0,0,hz),top=Z.night?new THREE.Color(0x070b22):sky.clone().lerp(new THREE.Color(0x4f9bd0),.45*(1-Z.dusk*.7));
x.setTransform(k,0,0,k,0,0);g.addColorStop(0,'#'+top.getHexString());g.addColorStop(1,'#'+sky.getHexString());x.fillStyle=g;x.fillRect(0,0,W,H);
if(Z.night){for(let i=0;i<70;i++){x.globalAlpha=.35+.5*Math.abs(Math.sin(t*1.3+i*2.1));x.fillStyle='#fff';const s=i%7?1.3:2.3;x.beginPath();x.arc(hash('별'+i)%W,hash('밤'+i)%(H*.42),s,0,7);x.fill()}x.globalAlpha=1;filmFire(x,t-Z.P.tq)}
const v=R.domElement;if(v.width!==x.canvas.width||v.height!==x.canvas.height){R.setPixelRatio(1);R.setSize(x.canvas.width,x.canvas.height,false)} // 장르 단추 그림을 그리느라 크기가 바뀌었을 수 있습니다
R.render(scene,Z.cam);x.drawImage(R.domElement,0,0,W,H)}
function filmFire(x,t){const C=['#ffd86b','#ff9db0','#9fe0ff','#c8f59a','#ffc07a'];x.save();x.globalCompositeOperation='lighter';x.lineCap='round';for(let i=0;i<9;i++){const q=(t-.35-i*.52)/1.5;if(q<=0||q>=1)continue;const X=[130,590,360,90,630,300,500,200,560][i],Y=[330,300,120,170,130,400,390,90,240][i],r=(1-(1-q)**3)*(105+i%3*22);x.strokeStyle=C[i%5];x.globalAlpha=(1-q)**1.3*.95;x.lineWidth=3.4;for(let j=0;j<26;j++){const a=j*.24166+i,m=j%2?1:.66,s=Math.sin(a)*r*m,c=Math.cos(a)*r*m+q*q*34;x.beginPath();x.moveTo(X+s*.72,Y+c*.72);x.lineTo(X+s,Y+c);x.stroke()}}x.restore()}
function filmText(x,s,X,Y,z,o={}){x.save();x.globalAlpha*=o.a??1;x.textAlign=o.al||'center';x.textBaseline='alphabetic';x.shadowColor='rgba(12,22,34,.55)';x.shadowBlur=z*.28;x.shadowOffsetY=z*.03;x.fillStyle=o.c||'#fff';let f=z;do{x.font=`${o.w||''} ${f}px ${o.f||filmPen}`;f-=2}while(x.measureText(s).width>(o.max||620)&&f>16);x.fillText(s,X,Y);if(!o.once)x.fillText(s,X,Y);x.restore()}
function filmWrap(x,s,w,max){const L=[''];for(const c of s){if(x.measureText(L[L.length-1]+c).width>w){const l=L[L.length-1],i=l.lastIndexOf(' ');if(c!==' '&&i>l.length*.45){L[L.length-1]=l.slice(0,i);L.push(l.slice(i+1))}else L.push('')}if(L[L.length-1]||c!==' ')L[L.length-1]+=c}if(L.length>max){L.length=max;L[max-1]=L[max-1].slice(0,-1)+'…'}return L}
function filmWords(Z,x,t,o){const P=Z.P,W=FILM.W,H=FILM.H,show=(a,b,f=.45)=>filmClamp(Math.min((t-a)/f,(b-t)/f)),name=cfg.name||'책마을';
let a=filmClamp((FILM.title-t)/.45);if(a){filmText(x,`${P.y}년`,W/2,232,74,{a});filmText(x,name,W/2,340,108,{a})}
a=show(FILM.title,P.t1-.2);if(a){let n=0,m=0;for(const e of P.ev)if(e.t<=t){n++;m=+e.d.slice(5,7)}
const g=x.createLinearGradient(0,0,0,210);g.addColorStop(0,`rgba(14,30,40,${.42*a})`);g.addColorStop(1,'rgba(14,30,40,0)');x.fillStyle=g;x.fillRect(0,0,W,210);
if(n){if(P.months)filmText(x,`${m}월`,64,126,84,{a,al:'left',max:280});const last=P.ev[n-1],z=78*(1+.16*(1-filmClamp((t-last.t)/.3)));filmText(x,`${n}권`,W-64,126,z,{a,al:'right',max:280})}
if(o.titles){let i=P.caps.length-1;while(i>=0&&P.caps[i].t>t)i--;const c=P.caps[i];if(c){const q=filmEase((t-c.t)/.28),out=P.caps[i+1]?1:filmClamp((c.t+2.6-t)/.4);filmCap(x,c,a*q*out,(1-q)*26)}}}
// 가운데 장면 아래에 작은 마을 이름. 끝 장면에는 기록을 적습니다
a=show(FILM.title+.3,P.tq-.1);if(a&&markOn())filmText(x,name,W/2,H-46,30,{a:a*.9,f:shTitle});
if(o.quote){a=show(P.t1-.1,P.tq,.5);if(a){x.fillStyle=`rgba(16,22,34,${.5*a})`;x.fillRect(0,0,W,H);x.font=`52px ${filmPen}`;const L=filmWrap(x,o.quote.text,560,7),y=H*.46-L.length*37;L.forEach((l,i)=>filmText(x,l,W/2,y+i*74,52,{a}));filmText(x,`『${short(o.quote.book,24)}』`,W/2,y+L.length*74+34,30,{a,f:filmSans,once:1})}}
const e=t-P.tq;if(e>.5){a=filmClamp((e-.5)/.6);const n=P.ev.length,pg=P.ev.reduce((s,e)=>s+(pagesOf(e.b)||0),0),by={};P.ev.forEach(e=>by[e.b.genre]=(by[e.b.genre]||0)+1);const top=Object.entries(by).sort((a,b)=>b[1]-a[1]);
filmText(x,`${P.y}년`,W/2,196,58,{a});const up=Math.round(n*filmEase((e-.6)/1.1));filmText(x,`${up}권`,W/2,350,168,{a});filmText(x,'한 해 동안 읽었어요',W/2,416,50,{a});
const L=[pg&&`${pg.toLocaleString(LOCALE)}쪽`,top.length>1&&top[0][1]>top[1][1]&&`가장 큰 이야기, ${top[0][0]}`].filter(Boolean);a=filmClamp((e-1.7)/.5);const g=x.createLinearGradient(0,H-300,0,H);g.addColorStop(0,'rgba(8,12,26,0)');g.addColorStop(1,`rgba(8,12,26,${.72*a})`);x.fillStyle=g;x.fillRect(0,H-300,W,300);if(a&&L[0])filmText(x,L[0],W/2,H-150,54,{a});const mk=markOn()&&P.y===+today().slice(0,4)?markFacts().map(s=>LT(s)).join('  ·  '):'';if(a&&mk)filmText(x,mk,W/2,H-214,36,{a,c:'#ffe08a'});filmText(x,name,W/2,H-84,40,{a:a*.92})}
// 첫 장은 갤러리의 대표 그림이 되므로 어둡게 시작하지 않습니다
const f=1-(P.T-t)/.45;if(f>0){x.fillStyle=`rgba(8,12,22,${filmClamp(f)})`;x.fillRect(0,0,W,H)}}
function filmCap(x,c,a,dy){if(a<=0)return;const b=c.b,cw=88,ch=132;if(!c.pic){c.pic=document.createElement('canvas');c.pic.width=cw*2;c.pic.height=ch*2;const g=c.pic.getContext('2d'),im=filmPics.get(b);if(im){const k=Math.max(cw*2/im.width,ch*2/im.height);g.drawImage(im,(cw*2-im.width*k)/2,(ch*2-im.height*k)/2,im.width*k,im.height*k)}else artCover(g,b,cw*2,ch*2)}
x.save();x.globalAlpha=a;x.font=`700 36px ${filmSans}`;const L=filmWrap(x,b.title,430,2),au=b.author?short(b.author,16):'',tw=Math.max(...L.map(l=>x.measureText(l).width),au.length*25,180),w=cw+tw+74,X=(FILM.W-w)/2,Y=FILM.H-268+dy,h=ch+36;
x.shadowColor='rgba(12,22,34,.35)';x.shadowBlur=24;x.shadowOffsetY=6;x.fillStyle='#fffaf0';filmRound(x,X,Y,w,h,22);x.fill();x.shadowColor='transparent';x.save();filmRound(x,X+18,Y+18,cw,ch,8);x.clip();x.drawImage(c.pic,X+18,Y+18,cw,ch);x.restore();
const n=L.length*44+(au?36:0);let y=Y+h/2-n/2+34;x.fillStyle='#22302c';for(const l of L){x.fillText(l,X+cw+42,y);y+=44}if(au){x.font=`400 25px ${filmSans}`;x.fillStyle='#6a746f';x.fillText(au,X+cw+42,y-4)}x.restore()}
function filmRound(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
// 직접 넣은 표지 사진만 씁니다. 다른 사이트의 표지 그림은 영상에 담을 수 없습니다
const filmPics=new Map();async function filmCovers(P){filmPics.clear();for(const c of P.caps){const s=c.b.cover||covers[norm(c.b.title)];if(!/^data:image/.test(s||''))continue;await new Promise(r=>{const i=new Image();i.onload=()=>{filmPics.set(c.b,i);r()};i.onerror=r;i.src=s})}}

// ---------- mp4로 묶기 ----------
const filmU=(n,v)=>Array.from({length:n},(_,i)=>Math.floor(v/2**(8*(n-1-i)))&255),filmStr=s=>[...s].map(c=>c.charCodeAt(0));
function filmBox(t,...p){let n=8;for(const a of p)n+=a.length;const o=new Uint8Array(n);o.set(filmU(4,n));o.set(filmStr(t),4);let i=8;for(const a of p){o.set(a,i);i+=a.length}return o}
// V: {w,h,avcc,s:[{data,key,ts}]} 부호화한 차례대로, A: {rate,ch,asc,s:[Uint8Array]} 없으면 null
function filmMp4(V,A,fps){const TS=fps*1000,D=1000,all=[V.s.map(s=>s.data),A?A.s:[]],vd=V.s.length*D,ad=A?A.s.length*1024:0,ms=Math.round(V.s.length/fps*1000),ad1=A?Math.round(ad/A.rate*1000):0,MX=[...filmU(4,65536),...filmU(12,0),...filmU(4,65536),...filmU(12,0),...filmU(4,1073741824)];
// 1초씩 그림과 소리를 번갈아 넣습니다
const chunks=[],per=[fps,A?Math.round(A.rate/1024):1];for(let i=0;i*fps<V.s.length||i*per[1]<all[1].length;i++)for(const k of[0,1]){const a=all[k].slice(i*per[k],(i+1)*per[k]);if(a.length)chunks.push([k,a])}
const flat=a=>Uint8Array.from(a.flat()),table=k=>{const own=chunks.filter(c=>c[0]===k),sc=[];own.forEach((c,i)=>{if(!i||c[1].length!==own[i-1][1].length)sc.push([...filmU(4,i+1),...filmU(4,c[1].length),...filmU(4,1)])});return[filmBox('stsc',flat([filmU(4,0),filmU(4,sc.length),...sc])),filmBox('stsz',flat([filmU(8,0),filmU(4,all[k].length),...all[k].map(d=>filmU(4,d.length))]))]};
const stco=(k,base)=>{let at=base;const o=[];for(const [q,a] of chunks){if(q===k)o.push(filmU(4,at));for(const d of a)at+=d.length}return filmBox('stco',flat([filmU(4,0),filmU(4,o.length),...o]))};
const pts=V.s.map((s,i)=>Math.round(s.ts*fps/1e6)*D-i*D),shift=Math.min(...pts),ct=pts.some(p=>p!==pts[0])?[filmBox('ctts',flat([[1,0,0,0],filmU(4,pts.length),...pts.map(p=>[...filmU(4,1),...filmU(4,p>=0?p:p+2**32)])]))]:[];
const trak=(id,vol,w,h,dur,ts,md,hd,name,mh,stsd,extra,k,base)=>filmBox('trak',filmBox('tkhd',flat([[0,0,0,3],filmU(8,0),filmU(4,id),filmU(4,0),filmU(4,dur),filmU(12,0),filmU(2,vol),filmU(2,0),MX,filmU(4,w*65536),filmU(4,h*65536)])),filmBox('mdia',filmBox('mdhd',flat([filmU(12,0),filmU(4,ts),filmU(4,md),[0x55,0xc4,0,0]])),filmBox('hdlr',flat([filmU(8,0),filmStr(hd),filmU(12,0),filmStr(name),[0]])),filmBox('minf',mh,filmBox('dinf',filmBox('dref',flat([filmU(4,0),filmU(4,1)]),filmBox('url ',flat([[0,0,0,1]])))),filmBox('stbl',stsd,...extra,...table(k),stco(k,base)))));
const moov=base=>{const key=V.s.flatMap((s,i)=>s.key?[filmU(4,i+1)]:[]),vs=filmBox('stsd',flat([filmU(4,0),filmU(4,1)]),filmBox('avc1',flat([filmU(6,0),filmU(2,1),filmU(16,0),filmU(2,V.w),filmU(2,V.h),filmU(4,0x480000),filmU(4,0x480000),filmU(4,0),filmU(2,1),filmU(32,0),filmU(2,24),[255,255]]),filmBox('avcC',V.avcc),...(V.colr?[filmBox('colr',flat([filmStr('nclx'),filmU(2,V.colr[0]),filmU(2,V.colr[1]),filmU(2,V.colr[2]),[V.colr[3]?128:0]]))]:[])));
const t=[trak(1,0,V.w,V.h,ms,TS,vd,'vide','video',filmBox('vmhd',flat([[0,0,0,1],filmU(8,0)])),vs,[filmBox('stts',flat([filmU(4,0),filmU(4,1),filmU(4,V.s.length),filmU(4,D)])),filmBox('stss',flat([filmU(4,0),filmU(4,key.length),...key])),...ct],0,base)];
if(A){const n=A.asc.length,es=[0,0,0,0,3,23+n,0,2,0,4,15+n,0x40,0x15,0,0,0,...filmU(4,128000),...filmU(4,96000),5,n,...A.asc,6,1,2],as=filmBox('stsd',flat([filmU(4,0),filmU(4,1)]),filmBox('mp4a',flat([filmU(6,0),filmU(2,1),filmU(8,0),filmU(2,A.ch),filmU(2,16),filmU(4,0),filmU(2,A.rate),[0,0]]),filmBox('esds',Uint8Array.from(es))));t.push(trak(2,256,0,0,ad1,A.rate,ad,'soun','sound',filmBox('smhd',flat([filmU(8,0)])),as,[filmBox('stts',flat([filmU(4,0),filmU(4,1),filmU(4,A.s.length),filmU(4,1024)]))],1,base))}
return filmBox('moov',filmBox('mvhd',flat([filmU(12,0),filmU(4,1000),filmU(4,Math.max(ms,ad1)),filmU(4,65536),filmU(2,256),filmU(10,0),MX,filmU(24,0),filmU(4,3)])),...t)};
const ft=filmBox('ftyp',flat([filmStr('isom'),filmU(4,512),filmStr('isomiso2avc1mp41')])),base=ft.length+moov(0).length+8;let n=8;for(const [,a] of chunks)for(const d of a)n+=d.length;return new Blob([ft,moov(base),flat([filmU(4,n),filmStr('mdat')]),...chunks.flatMap(c=>c[1])],{type:'video/mp4'})}
// film.aac(ADTS)를 조각으로 나눕니다. 음악 끝과 영화 끝을 맞춥니다
async function filmMusic(T){try{const r=await fetch('film.aac');if(!r.ok)return null;const d=new Uint8Array(await r.arrayBuffer()),s=[];let h=null;for(let i=0;i+7<d.length&&d[i]===255&&(d[i+1]&240)===240;){const n=(d[i+3]&3)<<11|d[i+4]<<3|d[i+5]>>5;if(n<8)break;h=h||[d[i+2],d[i+3]];s.push(d.slice(i+(d[i+1]&1?7:9),i+n));i+=n}if(!h)return null;
const fi=h[0]>>2&15,ch=(h[0]&1)<<2|h[1]>>6,rate=[96000,88200,64000,48000,44100,32000,24000,22050,16000][fi],o=(h[0]>>6)+1;return{rate,ch,asc:[o<<3|fi>>1,(fi&1)<<7|ch<<3],s:s.slice(-Math.floor(T*rate/1024))}}catch(e){return null}}

// ---------- 만들기 ----------
const filmWait=ms=>new Promise(r=>setTimeout(r,ms));let filmStop=false;
async function filmCodec(){if(!('VideoEncoder'in window)||!('VideoFrame'in window))return null;for(const [w,h,c] of[[1080,1920,['avc1.640028','avc1.4d0028','avc1.420028']],[720,1280,['avc1.64001f','avc1.4d001f','avc1.42001f']]])for(const codec of c){const q={codec,width:w,height:h,bitrate:w>800?9e6:5e6,framerate:FILM.fps,avc:{format:'avc'}};try{if((await VideoEncoder.isConfigSupported(q)).supported)return q}catch(e){}}return null}
async function filmMake(P,o,cv,tell){if(!R||TR)throw new Error('3D');const q=await filmCodec(),live=!q&&typeof MediaRecorder==='function'&&cv.captureStream;if(!q&&!live)throw new Error('영상');
cv.width=q?q.width:FILM.W;cv.height=q?q.height:FILM.H;const x=cv.getContext('2d',{alpha:false});await Promise.all([document.fonts?.load(`50px ${filmPen}`,'가나다 1월권').catch(()=>{}),filmCovers(P)]);
const was=[view,mode,pan,zoom,reach,sel,room,visit,angle,pick],cd=$('card').hidden?null:[...$('card').childNodes],here=me&&[me.x,me.z,me.face],lock=await navigator.wakeLock?.request('screen').catch(()=>null);
let Z=null,enc=null,rec=null,err=null;filmOn=true;filmStop=false;
try{view='all';mode=null;room=null;visit=null;pan=[0,0];zoom=1;angle=.6;
const N=Math.round(P.T*FILM.fps),S=[],old=document.createElement('canvas');let avcc=null,colr=null,mix=0;const size=()=>{R.setPixelRatio(1);R.setSize(cv.width,cv.height,false)};
Z=filmStage(P,false);size();
if(q){enc=new VideoEncoder({output:(c,m)=>{const d=new Uint8Array(c.byteLength);c.copyTo(d);S.push({data:d,key:c.type==='key',ts:c.timestamp});const f=m?.decoderConfig;if(f?.description){const v=f.description;avcc=new Uint8Array(v.buffer?v.buffer.slice(v.byteOffset,v.byteOffset+v.byteLength):v.slice(0));const s=f.colorSpace,M={bt709:1,smpte170m:6,bt470bg:5,'iec61966-2-1':13,rgb:0};if(s&&M[s.primaries]&&M[s.transfer]&&M[s.matrix]!==undefined)colr=[M[s.primaries],M[s.transfer],M[s.matrix],s.fullRange]}},error:e=>err=e});enc.configure(q)}
const parts=[],kind=live&&['video/mp4;codecs=avc1.42E01F','video/mp4','video/webm;codecs=vp9','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));if(live){filmFrame(Z,x,0,o);filmWords(Z,x,0,o);rec=new MediaRecorder(cv.captureStream(FILM.fps),{mimeType:kind,videoBitsPerSecond:5e6});rec.ondataavailable=e=>e.data.size&&parts.push(e.data);rec.start(1000)}
let t0=performance.now(),hold=0;
for(let i=0;i<N;i++){if(filmStop)throw new Error('취소');if(err)throw err;const t=i/FILM.fps;
if(!Z.night&&t>=P.tq){const a=performance.now();if(rec?.state==='recording')try{rec.pause()}catch(e){}old.width=cv.width;old.height=cv.height;old.getContext('2d').drawImage(Z.last||cv,0,0);const at=Z.P;Z=filmStage(at,true);size();mix=i;if(rec?.state==='paused')rec.resume();hold+=performance.now()-a}
if(!Z.night&&P.months){let m=0;for(const e of P.ev)if(e.t<=t+.2)m=+e.d.slice(5,7);if(m)filmSeason(Z,['겨울','겨울','봄','봄','봄','여름','여름','여름','가을','가을','가을','겨울'][m-1])}
filmFrame(Z,x,t,o);
// 낮에서 밤으로는 겹쳐 넘깁니다
if(Z.night&&i-mix<24){x.globalAlpha=1-filmEase((i-mix+1)/24);x.drawImage(old,0,0,FILM.W,FILM.H);x.globalAlpha=1}
else if(!Z.night&&t+1/FILM.fps>=P.tq){Z.last=document.createElement('canvas');Z.last.width=cv.width;Z.last.height=cv.height;Z.last.getContext('2d').drawImage(cv,0,0)}
filmWords(Z,x,t,o);if(o.shot)await o.shot(i,cv);
if(enc){const f=new VideoFrame(cv,{timestamp:Math.round(i*1e6/FILM.fps),duration:Math.round(1e6/FILM.fps)});try{enc.encode(f,{keyFrame:i%60===0})}finally{f.close()}while(enc.encodeQueueSize>3&&!err)await filmWait(3)}
else{const ahead=(i+1)*1000/FILM.fps-(performance.now()-t0-hold);if(ahead>1)await filmWait(ahead);else i+=Math.min(6,Math.floor(-ahead*FILM.fps/1000))}
if(i%3===0){tell(i/N);await filmWait(0)}}
if(enc){await enc.flush();if(err)throw err;if(!avcc||!S.length)throw new Error('영상');return new File([filmMp4({w:q.width,h:q.height,avcc,colr,s:S},await filmMusic(P.T),FILM.fps)],LT(`책마을-${P.y}년-영화.mp4`),{type:'video/mp4'})}
await new Promise(r=>{rec.onstop=r;rec.stop()});const ty=kind.split(';')[0];return new File(parts,LT(`책마을-${P.y}년-영화.${ty.slice(6)}`),{type:ty})}
finally{try{if(enc&&enc.state!=='closed')enc.close()}catch(e){}try{if(rec&&rec.state!=='inactive')rec.stop()}catch(e){}filmPics.clear();filmOn=false;filmEnv=null;[view,mode,pan,zoom,reach,sel,room,visit,angle,pick]=was;try{draw();if(here&&me){[me.x,me.z,me.face]=here;putMe()}if(cd){$('card').replaceChildren(...cd);$('card').hidden=false}pan=was[2];zoom=was[3];reach=was[4];if(!room)wilds();resize();render()}catch(e){}lock?.release?.().catch(()=>{})}}

// ---------- 창 ----------
let filmF=null,filmL='',filmP=null,filmBusy=false,filmQ=[],filmQi=0;const filmOpt={titles:true,quote:false};
{const s=document.createElement('style');s.textContent=`
#yearn{display:flex;gap:8px;margin:12px 0}#yearn button{flex:1;width:auto;margin:0}
#filmd{width:min(440px,calc(100% - 20px));max-height:92dvh;overflow:auto;border:0;border-radius:20px;background:var(--bg);color:var(--ink);padding:16px}#filmd::backdrop{background:rgba(10,20,18,.7)}
#filmd .fv{position:relative;margin:0 auto 12px;width:min(100%,calc((92dvh - 300px)*.5625));min-width:180px;aspect-ratio:9/16;border-radius:14px;overflow:hidden;background:#17333a}#filmd .fv>*{position:absolute;inset:0;width:100%;height:100%;display:block}#filmd [hidden]{display:none!important}
#filmd .fo{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}#filmd .fo input{width:24px;height:24px;flex:none;accent-color:var(--accent)}
#filmq{margin:0 0 8px;padding:10px 12px;border-radius:10px;background:var(--card);font-size:.9rem;overflow-wrap:anywhere}#filmq button{margin-top:8px}
#filmd .fbs{display:flex;gap:8px;margin-top:10px}#filmd .fbs button{flex:1}#filmm{margin:10px 0 0;min-height:1.4em}#filmm:empty{display:none}#filmn{margin:8px 0 0;color:var(--sub);font-size:.88rem}`;document.head.append(s)}
function filmUI(){if($('filmd'))return;const d=el('dialog','');d.id='filmd';d.setAttribute('aria-labelledby','filmh');
d.innerHTML='<div class="dh"><h2 id="filmh" tabindex="-1"></h2><button id="filmx">닫기</button></div><div class="fv" id="filmv" hidden><canvas id="filmc" aria-label="만들고 있는 영화"></canvas><video id="films" controls playsinline hidden></video></div><div id="filmo"><label class="fo"><span>책 제목 보이기</span><input type="checkbox" id="filmt"></label><label class="fo" id="filmqr"><span>내가 쓴 문장 넣기</span><input type="checkbox" id="filmk"></label><label class="fo"><span>마을 이름과 기록 넣기</span><input type="checkbox" id="filmr"></label><div id="filmq" hidden><div id="filmqt"></div><button id="filmqn">다른 문장</button></div></div><div class="fbs"><button id="filmw" class="go" hidden>공유하기</button><button id="filmg" class="go">영화 만들기</button></div><p id="filmm" aria-live="polite"></p><p id="filmn"></p>';
document.body.append(d);$('filmx').onclick=()=>d.close();d.addEventListener('close',()=>{filmStop=true;$('films').pause();$('films').removeAttribute('src');$('films').load();if(filmL)URL.revokeObjectURL(filmL);filmL='';filmF=null});
$('filmt').onchange=e=>{filmOpt.titles=e.target.checked};$('filmk').onchange=e=>{filmOpt.quote=e.target.checked;filmRow()};$('filmqn').onclick=()=>{filmQi=(filmQi+1)%filmQ.length;filmRow()};$('filmr').onchange=e=>markSet(e.target.checked);const say=t=>$('filmm').textContent=t;$('filmg').onclick=()=>filmF?shareSave(filmF,say):filmGo();$('filmw').onclick=()=>shareSend(filmF,say)}
function filmRow(){const q=filmQ[filmQi];$('filmq').hidden=!filmOpt.quote||!q;if(q)$('filmqt').textContent=`${q.text} 『${q.book}』`;$('filmqn').hidden=filmQ.length<2}
function filmOpen(y){filmUI();filmP=filmPlan(y);filmQ=filmQuotes(filmP);filmQi=0;filmOpt.quote=false;$('filmr').checked=markOn();$('filmg').classList.add('go');$('filmt').checked=filmOpt.titles;$('filmk').checked=false;$('filmqr').hidden=!filmQ.length;filmRow();const n=filmP.ev.length;$('filmh').textContent=`${y}년 영화`;$('filmv').hidden=true;$('filmc').hidden=false;$('films').hidden=true;$('filmo').hidden=!n;$('filmw').hidden=true;$('filmg').hidden=!n;$('filmg').disabled=filmBusy;$('filmg').textContent='영화 만들기';$('filmm').textContent='';
const [,m,d]=(filmP.lump?.[0]||'').split('-');$('filmn').textContent=!n?`${y}년에 끝낸 날이 적힌 책이 없어요. 날짜를 넣으면 영화를 만들 수 있어요.`:filmP.lump?.[0]?`${filmP.lump[1]}권이 ${+m}월 ${+d}일에 끝낸 것으로 적혀 있어서 달 이름은 빼고 만들어요.`:filmP.undated?`끝낸 날이 없는 책 ${filmP.undated}권은 처음부터 서 있어요.`:'';
if(!$('filmd').open)$('filmd').showModal();$('filmh').focus()}
async function filmGo(){if(filmBusy)return;filmBusy=true;const P=filmTimes(filmP,filmOpt.quote&&filmQ[filmQi]),o={titles:filmOpt.titles,quote:filmOpt.quote?filmQ[filmQi]:null};$('filmo').hidden=true;$('filmg').hidden=true;$('filmn').textContent='';$('filmv').hidden=false;$('filmm').textContent='마을을 짓고 있어요.';await filmWait(60);
try{const f=await filmMake(P,o,$('filmc'),k=>$('filmm').textContent=`만드는 중 ${Math.round(k*100)}%. 화면을 켜 두세요.`);if(!$('filmd').open)return;filmF=f;filmL=URL.createObjectURL(f);const v=$('films');v.src=filmL;v.hidden=false;$('filmc').hidden=true;$('filmg').textContent='저장하기';$('filmg').classList.remove('go');$('filmg').hidden=$('filmw').hidden=false;$('filmm').textContent='';v.play().catch(()=>{})}
catch(e){if($('filmd').open){$('filmv').hidden=true;$('filmo').hidden=false;$('filmg').hidden=false;$('filmm').textContent=e.message==='영상'?'이 휴대폰에서는 영상을 만들 수 없어요. 휴대폰을 최신 버전으로 업데이트하면 될 수 있어요.':'영화를 만들지 못했어요. 다시 눌러 주세요.'}}
finally{filmBusy=false;$('filmg').disabled=false}}
