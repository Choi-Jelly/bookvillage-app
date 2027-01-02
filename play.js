// ---------- 놀이: 읽으면 자라는 레벨, 보물 상자, 오늘의 할 일 ----------
// 따로 여는 작은 게임은 두지 않습니다. 낚시, 곤충 채집, 생물 도감, 글자 줍기, 책 쌓기, 책 퀴즈를 만들어 보았지만 모두 빼기로 하셨습니다(2027-01-02). 다시 넣지 않습니다
// 놀이의 연료는 늘 독서입니다. 레벨은 읽어야만 오르고, 상자도 읽은 만큼 생깁니다. 돈으로 사는 것은 없습니다.
// 창을 저절로 띄우지 않습니다. 기록한 바로 뒤에만 위에 잠깐 뜨는 막대로 보여 주고, 스스로 사라집니다.
//
// 저장: cfg.pl {d: 시작한 날, x: 연 상자, xp: 상자에서 받은 포인트, q: 오늘의 할 일, qn: 마친 할 일, qa: 셋을 모두 마친 날}
// 레벨과 경험치, 남은 상자는 저장하지 않고 기록에서 늘 다시 셉니다
const PLBOX=50,PLQP=20,PLLP=30;
const plNum=(n,m=1e6)=>Number.isFinite(+n)?Math.max(0,Math.min(m,Math.floor(+n))):0;
function plData(c=myCfg()){const o=c.pl&&typeof c.pl==='object'?c.pl:null;if(o&&DATE.test(o.d)){return o}const n={d:today(),x:0,xp:0,qn:0,qa:0};if(!visit){cfg.pl=n;keep()}return n}
// 날마다 읽은 양. 분과 쪽 가운데 많은 쪽을 셉니다
function plRead(from){const D=new Map();for(const l of logs)if(l.d>=from){const q=D.get(l.d)||[0,0];q[0]+=l.m;q[1]+=l.p;D.set(l.d,q)}let t=0;for(const q of D.values())t+=Math.max(...q);return t}
const plBoxes=()=>{const p=plData();return Math.max(0,1+Math.floor(plRead(p.d)/PLBOX)+plNum(p.qa)-plNum(p.x))};
// 경험치: 읽은 쪽수와 읽은 분. 레벨 n은 30 x (n-1)의 제곱에서 시작합니다
const plXp=()=>books.reduce((a,b)=>a+((b.status||'완독')==='완독'?Math.min(PTMAX,ptPages(b)):b.status==='읽고 싶음'?0:Math.min(PTMAX,+b.page||0)),0)+logs.reduce((a,l)=>a+l.m,0),
plLv=x=>Math.min(99,1+Math.floor(Math.sqrt(x/30)+1e-9)),plAt=n=>30*(n-1)**2,
plK=x=>{const n=plLv(x);return n>98?1:(x-plAt(n))/(plAt(n+1)-plAt(n))};
// 포인트: points()가 더합니다. 레벨, 할 일, 상자
function plPoints(){const p=plData();return(plLv(plXp())-1)*PLLP+plNum(p.qn)*PLQP+plNum(p.xp)}

// ---------- 소리와 떨림 ----------
function plSnd(k){try{navigator.vibrate?.({레벨:[30,40,30,40,80],상자:25}[k]||0)}catch(e){}if(!sndOn())return;sndStart();const C=AU&&AU.C;if(!C)return;const t0=C.currentTime+.01,o=(f,t,d,g,type='triangle',f2)=>{const q=C.createOscillator(),e=C.createGain();q.type=type;q.frequency.setValueAtTime(f,t0+t);if(f2)q.frequency.exponentialRampToValueAtTime(f2,t0+t+d);e.gain.setValueAtTime(0,t0+t);e.gain.linearRampToValueAtTime(g,t0+t+.012);e.gain.exponentialRampToValueAtTime(.0005,t0+t+d);q.connect(e);e.connect(C.destination);q.start(t0+t);q.stop(t0+t+d+.03)};
if(k==='딱')o(988,0,.12,.07);else if(k==='차오름')[523,587,659,784].forEach((f,i)=>o(f,i*.13,.14,.05,'sine'));else if(k==='상자'){o(160,0,.12,.12,'square',110);[784,988,1175,1568].forEach((f,i)=>o(f,.28+i*.07,.35,.09))}else if(k==='레벨')[[523,0],[659,.1],[784,.2],[1047,.32],[784,.46],[1047,.56],[1319,.68]].forEach(([f,t],i)=>{o(f,t,i===6?.9:.2,.11);o(f/2,t,i===6?.9:.2,.05,'sine')})}

// ---------- 위에 잠깐 뜨는 알림 ----------
// 기록한 바로 뒤(plHot)에 오른 것만 보여 줍니다. 창이 열려 있거나 축제 중이면 기다립니다
let plHot=0,plWas=null,plQue=[],plQT=0,plOn=false;
function plBadge(n,k){const s=el('span','','lvb');s.style.setProperty('--p',(k*100).toFixed(1)+'%');const b=el('b',String(n));s.append(b);s.setAttribute('aria-label',`레벨 ${n}`);return s}
function plState(){const x=plXp();return{x,n:plLv(x),c:plBoxes()}}
function plTell(){if(visit)return;const s=plState(),w=plWas;plWas=s;if(w&&Date.now()-plHot<9000&&s.x>w.x)plSay({k:'xp',a:w,b:s});plQuest();plHud();if(!w)return;if(s.c>w.c||s.c&&!PL.box)plBoxPut()}
function plSay(o){plQue.push(o);if(!plOn)plNext()}
function plNext(){clearTimeout(plQT);const q=$('gain');if(!plQue.length){plOn=false;return}plOn=true;if(FE||TR||document.querySelector('dialog[open]')||document.hidden){plQT=setTimeout(plNext,500);return}const o=plQue.shift();
if(o.k==='xp'){const {a,b}=o,box=el('div',''),t=el('b',`+${(b.x-a.x).toLocaleString(LOCALE)} 경험치`),m=el('span','','meter'),i=el('i',''),x=[b.c>a.c?`보물 상자 +${b.c-a.c}`:''].filter(Boolean).join(', '),bd=plBadge(a.n,plK(a.x));i.style.width=plK(a.x)*100+'%';m.append(i);box.append(t,m);if(x)box.append(el('small',x));q.className='gain';q.replaceChildren(bd,box);q.hidden=false;plSnd('차오름');
requestAnimationFrame(()=>setTimeout(()=>{i.style.width=(b.n>a.n?1:plK(b.x))*100+'%';bd.style.setProperty('--p',(b.n>a.n?100:plK(b.x)*100)+'%')},60));plQT=setTimeout(()=>{q.hidden=true;if(b.n>a.n){plLevel(b.n,b.n-a.n);plQT=setTimeout(plNext,3000)}else plNext()},b.n>a.n?1300:2600)}
else{const box=el('div','');box.append(el('b',o.t),el('small',o.s));const i=el('span','✓','gck');q.className='gain';q.replaceChildren(i,box);q.hidden=false;plSnd('딱');plQT=setTimeout(()=>{q.hidden=true;plNext()},2300)}}
// 레벨이 오를 때: 화면을 막지 않고 3초쯤 빛나다 사라집니다
function plLevel(n,d){const q=$('lvup'),r=el('div','','lvr'),c=el('div','','lvc');for(let i=0;i<(still.matches?0:22);i++){const e=el('i','');e.style.cssText=`--a:${i*16.36}deg;--d:${120+i%4*34}px;background:${DYE[i%8]};animation-delay:${i%3*.05}s`;c.append(e)}q.replaceChildren(r,c,plBadge(n,1),el('b',`레벨 ${n}`),el('small',`+${ptText(PLLP*d)}`));q.hidden=false;plSnd('레벨');setTimeout(()=>{q.hidden=true},2900)}
function plHud(){const q=$('hlv');if(!q)return;q.hidden=!!visit;if(visit)return;const s=plWas||plState(),t=[s.n,plK(s.x).toFixed(3),plDone().some(x=>!x.ok)?1:0].join();if(q.dataset.k===t)return;q.dataset.k=t;q.replaceChildren(plBadge(s.n,plK(s.x)));q.setAttribute('aria-label',`레벨 ${s.n}, 오늘의 할 일`);const n=plDone().filter(x=>x.ok).length;$('plgo').lastChild.textContent=`${n} / 3 ›`;if($('pld').open)plView()}

// ---------- 오늘의 할 일 ----------
// 하나는 읽기, 하나는 글이나 읽기, 하나는 마을에서 노는 일. 날짜로 정해지고 자정이 지나면 바뀝니다
const PLT={read:[[10,'10쪽이나 10분 읽기'],[20,'20쪽이나 20분 읽기'],[15,'15쪽이나 15분 읽기']],
pen:[['quotes',1,'마음에 든 문장 남기기'],['memo',1,'책 한 권에 감상 쓰기'],['read',30,'30쪽이나 30분 읽기']],
fun:[['hi',2,'이웃 두 명과 인사하기'],['box',1,'보물 상자 열기']]};
const plCount=()=>({quotes:(cfg.quotes||[]).length,memo:books.filter(b=>String(b.memo||'').trim()).length});
function plDay(){const p=plData(),d=today();if(!p.q||p.q.d!==d){p.q={d,n:{},s:plCount(),ok:[]};if(!visit)keep()}return p.q}
// 열 상자가 없으면 인사하기로 바꿉니다
function plFun(h){const f=PLT.fun[(h>>>8)%2];return f[0]==='box'&&!plNum(plDay().n.box)&&!plBoxes()?PLT.fun[0]:f}
function plDone(){const q=plDay(),h=hash(q.d+'할 일'),r=PLT.read[h%3],w=PLT.pen[(h>>>4)%3],f=plFun(h),rd=Math.max(...dayOf(q.d)),c=plCount();
return[[r[1],rd,r[0]],[w[2],w[0]==='read'?rd:c[w[0]]-plNum(q.s?.[w[0]]),w[1]],[f[2],plNum(q.n[f[0]]),f[1]]].map(([t,v,z],i)=>({t,v:Math.max(0,Math.min(v,z)),z,ok:q.ok.includes(i)||v>=z}))}
function plQuest(){if(visit)return;const q=plDay(),p=plData(),L=plDone(),add=L.map((x,i)=>i).filter(i=>L[i].ok&&!q.ok.includes(i));if(!add.length)return;for(const i of add){q.ok.push(i);p.qn=plNum(p.qn)+1;plSay({k:'q',t:L[i].t,s:`오늘의 할 일 ${q.ok.length} / 3, +${ptText(PLQP)}`})}if(q.ok.length===3){p.qa=plNum(p.qa)+1;plSay({k:'q',t:'오늘의 할 일을 모두 마쳤어요',s:'보물 상자 +1'})}keep();if(plWas)plWas.c=plBoxes();if(!PL.box)plBoxPut();plHud();if($('pld').open)plView()}
function plDid(k){if(visit)return;const q=plDay();q.n[k]=plNum(q.n[k],999)+1;keep();plQuest()}

// ---------- 놀이 창: 레벨 표시를 누르면 열립니다 ----------
function plView(){const s=plState(),top=el('div','','plt'),x=el('div',''),m=el('div','','meter'),i=el('i','');i.style.width=plK(s.x)*100+'%';m.append(i);x.append(el('b',`레벨 ${s.n}`),m,el('small',s.n>98?'가장 높은 레벨이에요':`다음 레벨까지 ${(plAt(s.n+1)-s.x).toLocaleString(LOCALE)}쪽`));top.append(plBadge(s.n,plK(s.x)),x);
const ul=el('ul','','plq');for(const q of plDone()){const li=el('li','',q.ok?'ok':'');li.append(el('i',q.ok?'✓':''),el('span',q.t),el('small',q.ok||q.z===1?`+${ptText(PLQP)}`:`${q.v} / ${q.z}`));ul.append(li)}
const r=el('div','','rows');for(const [t,v,fn] of[['열지 않은 보물 상자',String(s.c),s.c?plToBox:null]]){const b=el(fn?'button':'div','','lrow');b.append(el('b',t),el('span',v+(fn?' ›':'')));if(fn)b.onclick=fn;r.append(b)}
$('plbox').replaceChildren(top,el('h3','오늘의 할 일'),ul,r,el('p','50쪽이나 50분마다 보물 상자가 하나 생겨요.'))}
function plOpen(){if(visit)return;const d=$('pld');$('vmenu').close();plView();if(!d.open)d.showModal();d.scrollTop=0}
// ---------- 마을에 놓이는 것 ----------
const PL={box:null,coins:[]};
// 마을을 새로 그릴 때마다 불립니다(world가 새로 생김)
function plShow(){PL.coins=[];PL.box=null;if(!visit&&!room&&!filmOn&&!FE&&!TR&&mode!=='deco')plBoxPut()}
function plTick(dt){for(const c of PL.coins){c.t+=dt;c.vy-=7*dt;c.m.position.x+=c.vx*dt;c.m.position.z+=c.vz*dt;c.m.position.y+=c.vy*dt;c.m.rotation.x+=dt*9;c.m.rotation.y+=dt*6;if(c.m.position.y<.04*c.s){c.m.position.y=.04*c.s;c.vy*=-.4;c.vx*=.5;c.vz*=.5}if(c.t>1.1)c.m.scale.setScalar(c.s*Math.max(.01,1-(c.t-1.1)*3));if(c.t>1.45){c.off=1;world.remove(c.m);c.m.geometry.dispose();c.m.material.dispose()}}if(PL.coins.some(c=>c.off))PL.coins=PL.coins.filter(c=>!c.off);
plBoxTick(dt)}
// 마을에서 누른 것이 상자인지
function plHit(mx,my,r){const at=(p,y)=>{const v=new THREE.Vector3(p.x,p.y+y,p.z);v.project(cam);return v.z<1?Math.hypot((v.x+1)/2*r.width-mx,(1-v.y)/2*r.height-my):1e9},walk=mode==='walk'&&me&&view!=='all';
if(PL.box&&!PL.box.t&&Math.min(at(PL.box.g.position,.25*PL.box.k),at(PL.box.g.position,.8*PL.box.k))<32){if(!walk||Math.hypot(PL.box.g.position.x-me.x,PL.box.g.position.z-me.z)<1.6)plBoxOpen();else walkTo(PL.box.g.position.x,PL.box.g.position.z+.5);return true}
return false}

// ---------- 보물 상자 ----------
// 한 번에 하나. 마을 안에서는 빈 땅에, 도시에서는 도서관 앞에 놓입니다. 나무, 은, 금 가운데 무엇인지는 몇 번째 상자인지로 정해집니다
const plTier=n=>{const h=hash(plData().d+'상자'+n)%100;return n&&h<9?2:!n||h<38?1:0},PLX=[['나무 상자',10],['은 상자',25],['금 상자',80]];
function plBoxAt(){if(view==='all')return[LIBP[0]+2.3,LIBP[1]+LIBR+.5,2.5];const L=LAY,g=pick,n=plNum(plData().x),h=hash(g+n+'자리');if(!L||!L.rests)return null;const ok=(x,z)=>!landUse(g,L,x,z,.3)&&!inHall(x,z,.5)&&!L.some(p=>onLot(g,p,x,z,1.15))&&!decoOf(g).some(d=>Math.hypot(d[1]*Q-x,d[2]*Q-z)<.9);
const near=L.rests.filter(r=>r.k!=='낚시터'&&Math.hypot(r.x,r.z)<7),R=near.length?near:L.rests;for(let i=0;i<R.length*10;i++){const r=R[(h+i)%R.length],a=(h%7)+i*1.3,d=1.5+(i%4)*.28,x=r.x*S+Math.sin(a)*d,z=r.z*S+Math.cos(a)*d;if(ok(x,z)){const p=warp(g,x,z);if(!TREES.some(t=>Math.hypot(t[0]-p[0],t[1]-p[1])<.55))return[...p,1]}}return[...warp(g,1.2,1.72*S),1]}
function plBoxPut(){if(PL.box){world.remove(PL.box.g);PL.box=null}if(!world||visit||room||mode==='deco'||FE||TR||filmOn||!plBoxes()||view!=='all'&&!inG(pick).length||view==='all'&&!books.length)return;const at=plBoxAt();if(!at)return;const T=plTier(plNum(plData().x)),[c,c2,c3]=[[0xa8703c,0x6b4226,0xd6a437],[0xc3ced6,0x7d8c98,0xf4f8fa],[0xf2b92e,0xb07612,0xfff0b0]][T],g=new THREE.Group(),lw=LOWB;LOWB=false;
const b=bake(()=>{box(.56,.26,.38,c,0,.02,0);for(const x of[-.2,.2])box(.06,.28,.4,c2,x,.01,0);box(.6,.05,.42,c2,0,0,0);box(.11,.12,.03,c3,0,.2,.2);box(.5,.02,.32,0x3a2a1a,0,.27,0)}),l=bake(()=>{const m=mesh(new THREE.CylinderGeometry(.19,.19,.56,20,1,false,Math.PI/2*3,Math.PI),c,0,0,.19,null);m.rotation.set(0,0,Math.PI/2);m.scale.set(.95,1,1);for(const x of[-.2,.2]){const q=mesh(new THREE.CylinderGeometry(.2,.2,.06,20,1,false,Math.PI/2*3,Math.PI),c2,x,0,.19);q.rotation.set(0,0,Math.PI/2)}box(.57,.02,.385,c2,0,-.012,.19)});LOWB=lw;
l.position.set(0,.3,-.19);const s=findGlint();s.position.y=.95;s.scale.set(.07/at[2],.07/at[2],1);g.add(b,l,s);g.position.set(at[0],0,at[1]);g.scale.setScalar(at[2]);g.rotation.y=view==='all'?angle:.25;world.add(g);PL.box={g,l,s,k:at[2],T,a:0,t:0}}
function plBoxTick(dt){const B=PL.box;if(!B)return;B.a+=dt;const w=still.matches?1:.82+.18*Math.sin(B.a*3.1),q=(view==='all'?.05:.06)*w;if(!B.t){B.s.scale.set(q/B.k,q/B.k,1);B.g.rotation.z=still.matches?0:Math.max(0,Math.sin(B.a*1.7)-.86)*Math.sin(B.a*34)*.5;if(mode==='walk'&&me&&view!=='all'&&Math.hypot(B.g.position.x-me.x,B.g.position.z-me.z)<.75)plBoxOpen();return}
B.t+=dt;B.s.material.opacity=Math.max(0,1-B.t*3);const t=B.t;B.g.rotation.z=t<.3?Math.sin(t*50)*.06:0;if(t>.3){const k=Math.min(1,(t-.3)/.22);B.l.rotation.x=-1.9*(1-(1-k)**3);if(!B.b){B.b=1;const n=still.matches?0:[10,16,26][B.T];for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.02,14),new THREE.MeshStandardMaterial({color:i%3?0xf7c02e:0xffe07a,roughness:.5,emissive:0x5a3a00}));m.castShadow=true;const a=i*2.4,v=(.5+i%4*.22)*B.k;m.scale.setScalar(B.k);m.position.set(B.g.position.x,.35*B.k,B.g.position.z);world.add(m);PL.coins.push({m,t:0,s:B.k,vx:Math.sin(a)*v,vz:Math.cos(a)*v,vy:(2.3+i%5*.28)*Math.sqrt(B.k)})}}}
if(t>1.9){B.g.scale.setScalar(B.k*Math.max(.01,1-(t-1.9)*4));if(t>2.15){world.remove(B.g);drop(B.g);PL.box=null;if(plBoxes())setTimeout(()=>{if(!PL.box)plBoxPut()},1500)}}}
function plBoxOpen(){const B=PL.box;if(!B||B.t)return;B.t=.001;const p=plData(),[n,pt]=PLX[B.T];p.x=plNum(p.x)+1;p.xp=plNum(p.xp)+pt;keep();plSnd('상자');plWas=plState();plDid('box');uiSoon();plHud();setTimeout(()=>{if(room||TR||FE)return;sel=null;card(n,[`+${ptText(pt)}`],[]);$('card').classList.add('crit','pop');const c=$('card');setTimeout(()=>{if(c.classList.contains('crit'))c.hidden=true},3200)},420)}
function plToBox(){$('pld').close();tab('마을');if(room)leaveRoom(true);if(view==='all'){if(mode)setMode(mode);pan=[0,0];render()}if(!PL.box)plBoxPut();if(!PL.box&&view!=='all'){openTile($('genres').firstElementChild)}const b=PL.box;if(!b)return;if(me&&mode==='walk'){walkTo(b.g.position.x,b.g.position.z+.5);return}pan=[b.g.position.x-mid[0],b.g.position.z-mid[1]];zoom=view==='all'?.45:.5;wilds();render()}

// 백업을 더할 때: 쓰던 기록을 그대로 둡니다
const plJoin=(a,b)=>a&&DATE.test(a.d)?a:b&&typeof b==='object'&&DATE.test(b.d)?b:a;
function plStart(){$('hlv').onclick=$('plgo').onclick=plOpen;$('pldx').onclick=()=>$('pld').close();$('pld').addEventListener('click',e=>{if(e.target===$('pld'))$('pld').close()});plWas=plState();plQuest();plHud();new MutationObserver(()=>{if($('card').hidden)$('card').classList.remove('crit','pop')}).observe($('card'),{attributes:true,attributeFilter:['hidden']})}
