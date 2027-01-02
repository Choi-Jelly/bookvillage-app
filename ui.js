// 화면의 뼈대: 마을 위의 단추와 메뉴, 아래의 읽는 책 막대, 오늘의 목표, 업적, 계절 고르기, 두 손가락 돌리기
// 색, 글꼴, 단추 모양은 ui.css에 있습니다. 여기의 함수는 index.html의 앱 코드가 부르므로 앱 코드보다 먼저 불러옵니다

// ---------- 마을 화면 ----------
const vState=()=>TR?'trip':room?(room.lib?'lib':'room'):visit?'visit':mode||'';
// 마을을 새로 그리거나 탭을 바꿀 때마다 불러 단추를 지금 상태에 맞춥니다
function uiSync(){if(!$('hname'))return;const b=document.body,v=vState(),city=view==='all';if(b.dataset.v!==v)b.dataset.v=v;b.classList.toggle('guest',!!visit);b.dataset.t=document.querySelector('#tabs [aria-pressed=true]')?.dataset.t||'마을';
$('hback').hidden=city||!!room||!!mode;$('hname').textContent=city?cfg.name:`${pick} 마을`;$('hname').disabled=!!visit;$('hpt').textContent=ptText(points().left);$('hpt').hidden=!!visit;$('walk').hidden=$('menub').hidden=!!visit;nowBar()}
function menuOpen(){const d=$('vmenu');if(visit||room||TR)return;if(mode)setMode(mode);if(!d.open){d.showModal();d.scrollTop=0}ssnRow();$('vmh').focus()}
// 두 손가락을 비틀면 마을이 돕니다. 확대하려고 벌릴 때 흔들리지 않게 조금 비튼 뒤부터 따라 돕니다
let twA=null,twOn=false;
function twist(a,b){if(room||mode==='deco')return;const t=Math.atan2(b.clientY-a.clientY,b.clientX-a.clientX);if(twA===null){twA=t;twOn=false;return}let d=t-twA;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;if(!twOn&&Math.abs(d)<.16)return;if(twOn)angle+=d;twOn=true;twA=t}

// 마을 아래 막대: 지금 읽는 책. 누르면 바로 기록합니다
const lastLog=b=>logs.reduce((m,l)=>l.t===b.title&&l.d>m?l.d:m,b.start||''),reading=()=>books.filter(b=>b.status==='읽는 중').map((b,i)=>[b,timing(b)?1:0,lastLog(b),i]).sort((x,y)=>y[1]-x[1]||(y[2]>x[2]?1:y[2]<x[2]?-1:y[3]-x[3])).map(x=>x[0]);
function nowBar(){const q=$('nowbar'),b=visit||room||mode||TR?null:reading()[0];q.hidden=!b;if(!b)return;const pg=+b.pages||0,at=+b.page||0,on=timing(b),t=el('span','','nbx'),k=[b.title,b.author,pg,at,on,b.cover,coverOf(b)?1:0].join('|');if(q.dataset.k===k)return;q.dataset.k=k;
const ttl=el('b',b.title);ttl.translate=false;t.append(ttl);if(pg){const m=el('span','','meter'),i=el('i','');i.style.width=Math.min(100,at/pg*100)+'%';m.append(i);t.append(m)}
const s=el('small',pg?`${at} / ${pg}쪽`:at?`${at}쪽까지`:'쪽수를 적어 보세요');t.append(s);const go=el('span',on?clock(Date.now()-timer.s):'기록','nbg');if(on)go.id='nbt';q.replaceChildren(coverEl(b),t,go);q.onclick=()=>{nowOpen=b;nowList();tab('기록하기');$('nowbox').scrollIntoView({block:'center'})}}

// ---------- 기록: 지금 읽는 책 ----------
// 맨 위 한 권만 펼치고 나머지는 한 줄로 둡니다. 눌러서 바꿉니다
let nowOpen=null;
function nowList(){const a=reading();$('nowbox').hidden=!a.length;if(timer&&!a.some(timing)){timer=null;keepTimer()}if(!a.includes(nowOpen))nowOpen=null;const main=nowNote.b&&a.includes(nowNote.b)&&!nowOpen?nowNote.b:nowOpen||a[0];
$('now').replaceChildren(...a.slice(0,30).map(b=>b===main?nowCard(b):nowRow(b)))}
function nowRow(b){const li=el('li','','nrow'),q=el('button',''),pg=+b.pages||0,at=+b.page||0,t=el('span','');const ttl=el('b',b.title);ttl.translate=false;t.append(ttl,el('small',pg?`${Math.min(100,Math.round(at/pg*100))}%`:at?`${at}쪽까지`:'읽는 중'));q.append(coverEl(b,true),t);q.onclick=()=>{nowOpen=b;nowNote={};nowList()};li.append(q);return li}
function nowCard(b){const li=el('li','','hit ncard'),pg=+b.pages||0,at=+b.page||0,on=timing(b),top=el('div','','ntop'),x=el('div',''),n=el('nav','','nact');const ttl=el('b',b.title);ttl.translate=false;x.append(ttl);if(b.author)x.append(el('small',b.author));
if(pg){const r=el('div','','npct');r.append(el('strong',`${Math.min(100,Math.round(at/pg*100))}%`),el('small',`${at} / ${pg}쪽`));const m=el('div','','meter'),f=el('i','');f.style.width=Math.min(100,at/pg*100)+'%';m.append(f);x.append(r,m)}else x.append(el('small',at?`${at}쪽까지`:'아직 쪽수 기록이 없어요'));
top.append(coverEl(b),x);li.append(top);
// 한 번에 더하기. 다 읽게 되는 숫자는 내놓지 않습니다(완독은 단추로만)
const st=el('div','','nstep');for(const k of[10,20,50])if(!pg||at+k<pg){const q=el('button',`+${k}쪽`);q.onclick=()=>addPages(b,k);st.append(q)}
const inp=el('input','');inp.type='number';inp.min=0;inp.inputMode='numeric';inp.placeholder='몇 쪽까지?';inp.setAttribute('aria-label',`${b.title} 읽은 쪽수`);const sv=el('button','저장'),save=()=>{if(inp.value!=='')setPage(b,Math.floor(+inp.value))};sv.onclick=save;inp.onkeydown=e=>{if(e.key==='Enter')save()};const box=el('div','','npage');box.append(inp,sv);
const t=el('button',on?`${clock(Date.now()-timer.s)} 그만 읽기`:'타이머 시작',on?'on':'');if(on)t.id='ticking';t.onclick=()=>on?stopTimer(b):startTimer(b);const f=el('button','다 읽었어요','go');f.onclick=()=>finish(b);n.append(f,t);
if(st.children.length)li.append(st);li.append(box,n);moreNow(b,li);if(nowNote.b===b)li.append(el('small',nowNote.t,'nnote'));return li}
function addPages(b,k){const was=String(b.page||''),l=JSON.stringify(logs);setPage(b,(+b.page||0)+k);tip(`${k}쪽을 더했어요.`,()=>{b.page=was;logs=JSON.parse(l);saveLogs();nowNote={};store();list();draw();stats();nowList()})}

// ---------- 오늘의 목표 ----------
// 시간이나 쪽수 가운데 하나만 채워도 됩니다. 정한 숫자(cfg.day)는 분과 쪽에 같이 씁니다. 창은 띄우지 않습니다. 채우면 내일 올 동물 손님을 한 줄로만 알립니다(daily.js)
const DAYN=[10,20,30,60],dayN=()=>DAYN.includes(cfg.day)?cfg.day:20,dayOf=d=>logs.filter(l=>l.d===d).reduce((a,l)=>[a[0]+l.m,a[1]+l.p],[0,0]),dayStr=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
let dayOpen=false;
function dayView(){const q=$('dayb');if(!q||visit)return;const N=dayN(),[m,p]=dayOf(today()),k=Math.min(1,Math.max(m,p)/N),ok=k>=1,s=streak();
// 평소에는 한 줄: 오늘 읽은 양과 막대. 누르면 이번 주와 하루 목표 고르기가 펼쳐집니다
const say=ok?'오늘 목표를 채웠어요':m||p?[p?`${p}쪽`:'',m?hm(m):''].filter(Boolean).join(', ')+' 읽었어요':'오늘은 아직 읽지 않았어요';q.className='hit';
const line=el('button','','dline'+(ok?' ok':'')),bar=el('span','','meter'),fill=el('i','');fill.style.width=k*100+'%';bar.append(fill);line.append(el('b',say),bar);line.setAttribute('aria-expanded',dayOpen);line.onclick=()=>{dayOpen=!dayOpen;dayView()};const soon=ok?[el('small',guestSoon(),'dsoon')]:[];remPlan();if(!dayOpen){q.replaceChildren(line,...soon);return}
const kept=keptDays(),w=el('ol','','dweek'),now=new Date(),mon=new Date(now);mon.setDate(now.getDate()-(now.getDay()+6)%7);
'월화수목금토일'.split('').forEach((n,i)=>{const d=new Date(mon);d.setDate(mon.getDate()+i);const ds=dayStr(d),[a,b]=dayOf(ds),r=a||b||logs.some(l=>l.d===ds),kp=!r&&kept.has(ds),li=el('li','',(Math.max(a,b)>=N?'full':r?'some':kp?'kept':'')+(ds===today()?' now':''));li.append(el('i',''),el('span',n));li.setAttribute('aria-label',`${n} ${Math.max(a,b)>=N?'목표 채움':r?'읽음':kp?'보호권으로 지킴':'기록 없음'}`);w.append(li)});
const g=el('label','','dgoal'),se=el('select','');se.setAttribute('aria-label','하루 목표');DAYN.forEach(n=>se.add(new Option(`하루 ${n}분이나 ${n}쪽`,n)));se.value=N;se.onchange=()=>{cfg.day=+se.value;keep();dayView()};g.append(se);
q.replaceChildren(line,...soon,w,...(s>1?[el('small',`${s}일째 이어 읽는 중`)]:[]),shRow(),g,...(canRem()?[remRow()]:[]))}

// ---------- 업적 ----------
// 기록에서 늘 다시 셉니다. 따로 저장하지 않으므로 지우면 줄고, 다시 넣어도 두 번 받지 않습니다. 보상 포인트는 points()가 더합니다
const ACH=[
['완독',[['첫 집을 지었어요','책 1권 완독',1,50],['작은 골목','책 5권 완독',5,100],['열 채의 마을','책 10권 완독',10,150],['북적이는 거리','책 30권 완독',30,300],['오십 채의 읍내','책 50권 완독',50,400],['백 권의 도시','책 100권 완독',100,700],['이백 권의 도시','책 200권 완독',200,1000]],d=>d.fin.length],
['이어 읽기',[['사흘의 습관','3일 이어 읽기',3,50],['일주일의 불빛','7일 이어 읽기',7,100],['열흘의 발자국','10일 이어 읽기',10,150],['한 달의 약속','30일 이어 읽기',30,400],['백 일의 이야기','100일 이어 읽기',100,1000]],d=>d.run],
['쪽수',[['천 쪽의 길','모두 1,000쪽 완독',1000,100],['만 쪽의 산','모두 10,000쪽 완독',10000,400],['오만 쪽의 바다','모두 50,000쪽 완독',50000,1000]],d=>d.pages],
['여러 장르',[['세 갈래 길','장르 3곳에서 완독',3,100],['일곱 마을 여행자','장르 7곳에서 완독',7,250],['열두 마을의 이웃','장르 12곳에서 완독',12,500]],d=>d.genres],
['남긴 글',[['첫 문장','문장 1개 남기기',1,30],['문장 수집가','문장 20개 남기기',20,200]],d=>d.quotes],
['감상',[['마음을 적다','감상 5개 쓰기',5,100],['나만의 평론가','감상 30개 쓰기',30,300]],d=>d.memo],
['탐험',[['숨은 길 찾기','숨은 장소 1곳 찾기',1,50],['마을 탐험가','숨은 장소 5곳 찾기',5,250]],d=>d.found],
['줍기',[['반짝이는 것','책 속 물건 5개 줍기',5,100],['이야기 수집가','책 속 물건 30개 줍기',30,300]],d=>d.finds]];
function bestRun(){const r=new Set(logs.filter(l=>l.m||l.p).map(l=>l.d)),k=keptDays(),a=[...new Set([...r,...k])].sort();let m=0,n=0,p=0;for(const d of a){const t=Date.parse(d)/864e5,x=r.has(d)?1:0;n=t===p+1?n+x:x;p=t;m=Math.max(m,n)}return m}
let achC=null;
function achNow(){if(achC)return achC;const c=myCfg(),fin=books.filter(b=>(b.status||'완독')==='완독'),d={fin,run:bestRun(),pages:fin.reduce((a,b)=>a+ptPages(b),0),genres:new Set(fin.map(b=>b.genre)).size,quotes:(c.quotes||[]).length,memo:books.filter(b=>String(b.memo||'').trim()).length,found:Object.keys(c.found||{}).length,finds:books.filter(b=>b.itd).length};
achC=ACH.flatMap(([k,l,f])=>{const v=f(d);return l.map(([n,t,z,p])=>({k,n,t,z,p,v,ok:v>=z}))});setTimeout(()=>achC=null,0);return achC}
const achPoints=()=>achNow().reduce((a,x)=>a+(x.ok?x.p:0),0);
const MEDAL='<svg viewBox="0 0 48 48" aria-hidden="true"><path class="rb" d="M15 27l-4 16 7-3.500L22 45l3-14zM33 27l4 16-7-3.500L26 45l-3-14z"/><circle class="md" cx="24" cy="19" r="15"/><path class="bk" d="M24 13.500c-2.500-2-5.500-2.300-8.500-1.700v12.400c3-.6 6-.3 8.500 1.700 2.500-2 5.500-2.300 8.500-1.700V11.800c-3-.6-6-.3-8.500 1.700zM24 13.500V26"/></svg>';
function achView(){const L=achNow(),n=L.filter(x=>x.ok).length,out=[],h=el('div','','achh hit');h.innerHTML=MEDAL;const q=el('div','');q.append(el('b',`${n} / ${L.length}`),el('small',`업적으로 받은 포인트 ${ptText(achPoints())}`));h.append(q);out.push(h);
for(const [k,l] of ACH){const ul=el('ul','','achl');for(const x of L.filter(x=>x.k===k&&l.some(y=>y[0]===x.n))){const li=el('li','',x.ok?'ok':''),m=el('span','','achm'),t=el('div','');m.innerHTML=MEDAL;t.append(el('b',x.n),el('small',x.t));if(!x.ok){const r=el('div','','meter'),i=el('i','');i.style.width=Math.min(100,x.v/x.z*100)+'%';r.append(i);t.append(r,el('small',`${x.v.toLocaleString(LOCALE)} / ${x.z.toLocaleString(LOCALE)}`))}li.append(m,t,el('span',`+${ptText(x.p)}`,'achp'));ul.append(li)}out.push(el('h2',k),ul)}$('achbox').replaceChildren(...out)}
// 새로 이룬 업적은 아래에 한 줄로만 알립니다. 여러 권을 한꺼번에 넣어 많이 이뤘으면 개수만 적습니다
let achHad=null,uiT=0;
function achTell(){const now=new Set(achNow().filter(x=>x.ok).map(x=>x.n)),add=achHad?[...now].filter(n=>!achHad.has(n)):[];if(add.length&&(FE||document.querySelector('dialog[open]')||!$('tip').hidden)){uiSoon(1200);return}achHad=now;if(add.length){tip(add.length>1?`업적 ${add.length}개를 이뤘어요`:`업적 '${add[0]}'`);clearTimeout(tipT);tipT=setTimeout(()=>$('tip').hidden=true,4000)}}
function uiSoon(ms=60){clearTimeout(uiT);uiT=setTimeout(()=>{if(visit||!$('dayb'))return;dayView();uiSync();achTell();if(!$('achbox').hidden)achView()},ms)}

// ---------- 계절 ----------
// 저절로: 오늘 날짜의 계절. 완독 권수가 차면 계절을 직접 고를 수 있고, 고른 계절은 땅빛, 나무, 날리는 잎에 나타납니다
const SSN=[['봄',3],['여름',6],['가을',10],['겨울',15]],ssnPick=()=>SSN.some(s=>s[0]===cfg.ssn)?cfg.ssn:'';
const ssnGround=c=>({봄:()=>blend(c,0xa9d77f,.45),여름:()=>blend(c,0x2f8a3c,.5),가을:()=>blend(c,0xc99646,.62),겨울:()=>blend(c,0xe4edf2,.72)}[ssnPick()]||(()=>c))();
function ssnRow(){const n=doneBs().length,q=$('ssn');q.replaceChildren(...[['저절로',0],...SSN].map(([t,z])=>{const b=el('button',t),no=n<z&&cfg.ssn!==t;b.setAttribute('aria-pressed',(ssnPick()||'저절로')===t);if(no){b.classList.add('no');b.setAttribute('aria-label',`${t}, 완독 ${z}권이면 열려요`)}b.onclick=()=>{if(no){$('ssnm').textContent=`완독 ${z}권이면 열려요. 지금 ${n}권이에요.`;return}$('ssnm').textContent='';if(z)cfg.ssn=t;else delete cfg.ssn;keep();ssnRow();reEnv()};return b}))}

// ---------- 직접 입력: 상태에 맞는 칸만 보입니다 ----------
function stSync(){const q=$('stseg'),v=$('status').value;if(!q)return;$('manual').dataset.s=v;q.replaceChildren(...['읽는 중','완독','읽고 싶음','중단'].map(t=>{const b=el('button',t);b.type='button';b.setAttribute('aria-pressed',t===v);b.onclick=()=>{$('status').value=t;stSync()};return b}))}

// ---------- 빈 화면: 곧 이렇게 자란다는 미리보기 ----------
// 그림은 앱의 마을을 찍은 것(icons/soon-*.webp, tools/soon). 한 번 채워지면 다시 나오지 않습니다
// steps는 [할 일, 했는지], go는 [단추 이름, 누르면 할 일]
function growBox(q,on,k,pic,title,steps,go){q.hidden=!on;if(!on)return;const s=steps.map(x=>+!!x[1]).join('')+k;if(q.dataset.k===s)return;q.dataset.k=s;
const p=el('div','','soonp '+k);p.setAttribute('aria-hidden','true');p.append(...pic());const ol=el('ol',''),at=steps.findIndex(x=>!x[1]);
steps.forEach(([t,ok],i)=>{const li=el('li','',ok?'ok':i===at?'now':'');li.append(el('i',ok?'✓':String(i+1)),el('span',t));ol.append(li)});
q.replaceChildren(p,el('h2',title),ol);if(go){const b=el('button',go[0],'go');b.onclick=go[1];q.append(b)}}
const soonImg=k=>{const i=el('img','');i.alt='';i.loading='lazy';i.src=k==='city'?'icons/soon-city.webp':'icons/soon-town.webp';return i};
const SOONB=[['첫 번째 책','소설',240],['밤의 도서관','추리',330],['별을 읽는 법','과학',420],['느린 산책','에세이',180],['오래된 지도','여행',280],['작은 용기','자기계발',220],['봄날의 시','시',150],['시간의 역사관','인문·역사',460]];
function soonShelf(on){const has=books.length>0,read=books.some(b=>+b.page>0);growBox($('soon1'),on&&!visit,'town',()=>{const c=el('div','','case');c.append(...SOONB.map(([t,g,n])=>{const s=spine({title:LT(t),author:'',genre:g,pages:n},false,null);s.tabIndex=-1;return s}));return[soonImg('town'),c]},'곧 이렇게 자라요',[['책 등록하기',has],['읽은 쪽 기록하기',read],['다 읽으면 집 한 채와 책 한 권이 생겨요',false]],has?['읽은 쪽 기록하기',()=>{tab('기록하기');scrollTo(0,0)}]:['첫 책 등록하기',()=>{tab('기록하기');scrollTo(0,0);$('title').focus()}])}
function soonQuotes(on){growBox($('soon2'),on&&!visit,'line',()=>{const c=el('div','','hit');c.append(el('p','마음에 든 문장이 여기에 한 장씩 모여요.'),el('small','책 제목, 12쪽'));return[soonImg('town'),c]},'곧 이렇게 모여요',[['마음에 든 문장 적기',false],['마을에 팻말로 서요',false],['그림으로 만들어 나누기',false]])}
function soonFriends(){growBox($('soon3'),!friends.length&&!visit,'city',()=>[soonImg('city')],'친구 마을이 여기에 모여요',[['내 코드를 친구에게 보내기',false],['친구 코드 넣기',false],['서로의 마을에 놀러 가기',false]])}

// ---------- 도움말 그림: 마을에 실제로 서는 것만 씁니다 ----------
function guidePic(v,x){if(typeof x!=='string'){smallPic(()=>drawFigure(v,{h:undefined,p:'없음',...x}),2);return}const old=pick,b=s=>({title:'책마을 도움말',author:'',genre:'에세이',status:s,pages:300,page:150});
shot(v,()=>{if(x==='도서관')libraryHouse();else if(x==='집')bookHouse(b('완독'));else if(x==='공사')bookHouse(b('읽는 중'));else if(x==='나무'){thing('treeA',-.9,0,-.4,1.9,.4);thing('pine',.7,0,-.7,2.1,1);thing('treeB',.95,0,.6,1.3,2);lampAt(-.1,.5);for(const [a,c,k] of[[-.7,.7,0xf48fb1],[-.4,1,0xf5c542],[.3,1,0xe8574a],[-1.1,.4,0xffffff]])flower0(a,0,c,k,false)}else{pick=x;build(x,1)}},true);pick=old}

// ---------- 시작 ----------
function uiStart(){$('menub').onclick=$('hname').onclick=menuOpen;$('vmx').onclick=()=>$('vmenu').close();$('vmenu').addEventListener('click',e=>{if(e.target===$('vmenu'))$('vmenu').close()});$('hback').onclick=()=>openTile($('genres').firstElementChild);$('hpt').onclick=shopOpen;
$('status').addEventListener('change',stSync);
// 잠깐 뜨는 안내는 몇 초 뒤에 사라집니다. 산책, 마을 옮기기, 여행 중의 안내는 남습니다
let t=0;new MutationObserver(()=>{clearTimeout(t);if($('info').textContent)t=setTimeout(()=>{if(!moving&&!TR)$('info').textContent=''},mode==='walk'?7000:4500)}).observe($('info'),{childList:true,characterData:true,subtree:true});
if(window.ResizeObserver){new ResizeObserver(()=>resize()).observe($('stage'));new ResizeObserver(()=>{document.body.style.setProperty('--dock',$('vdock').offsetHeight+'px')}).observe($('vdock'))}
stSync();uiSync();dayTurn();dayView();nowList();achHad=null;achTell();setInterval(dayTurn,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)dayTurn()})}
