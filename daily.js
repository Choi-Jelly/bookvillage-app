// ---------- 내일 또 오고 싶은 마을 (2027-01-03 요청) ----------
// 날마다 바뀌는 화분과 주민의 한마디, 어제 목표를 채우면 찾아오는 동물 손님, 이어 읽기 보호권, 저녁 알림
// 레벨, 할 일, 출석 보상은 만들지 않습니다(2027-01-03에 없앤 기능). 글은 한 줄까지만 쓰고 창은 띄우지 않습니다
// 이 파일은 index.html의 본문보다 먼저 읽히고, index.html의 함수는 불릴 때 찾아 씁니다
const dNum=d=>Math.round(Date.parse(d)/864e5),dStr=n=>new Date(n*864e5).toISOString().slice(0,10);

// ---------- 이어 읽기와 보호권 ----------
// cfg.sk {b: {산 때: 낸 포인트}, u: {지켜 준 날: 1}}. 두 기기에서 따로 사거나 써도 합쳐지도록 번호가 아니라 이름표로 적습니다
// 하루에 하나씩 저절로 씁니다. 산 날부터만 지키므로, 끊긴 뒤에 사서 되살릴 수는 없습니다
// 지킨 날에 읽은 기록이 나중에 들어오면(다른 기기) 그 보호권은 돌려받은 셈이 됩니다
const SHP=100,SHMAX=2,shOf=()=>{const c=myCfg().sk,o=x=>x&&typeof x==='object'?x:{};return{b:Object.entries(o(o(c).b)).filter(([t,p])=>+t>0&&Number.isInteger(p)&&p>=0&&p<=1e4).map(([t,p])=>[+t,p]),u:Object.keys(o(o(c).u)).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d))}};
const readDays=()=>new Set(logs.map(l=>l.d)),keptDays=()=>{const r=readDays();return new Set(shOf().u.filter(d=>!r.has(d)))};
const shPaid=()=>shOf().b.reduce((a,x)=>a+x[1],0),shLeft=()=>Math.max(0,shOf().b.length-keptDays().size);
// 끝 날(n)까지 이어 읽은 날수. 지킨 날은 잇기만 하고 세지 않습니다
function runTo(n,r=readDays(),k=keptDays()){let c=0;for(;;n--){const d=dStr(n);if(r.has(d))c++;else if(!k.has(d))return c}}
function streak(){const n=dNum(today()),d=today();return runTo(readDays().has(d)||keptDays().has(d)?n:n-1)}
// 못 읽고 지나간 날을 보호권으로 잇습니다. 모자라면 쓰지 않고 남겨 둡니다
let shTold=0;
function shRun(){if(visit||!logs.length)return;const S=shOf(),r=readDays(),k=keptDays(),t=dNum(today()),miss=[];let n=t-1;for(;t-n<=SHMAX+1;n--){const d=dStr(n);if(r.has(d))break;if(!k.has(d))miss.unshift(d)}
if(!miss.length||!r.has(dStr(n))||runTo(n,r,k)<2)return;const day=x=>dStr(Math.floor((x-new Date(x).getTimezoneOffset()*6e4)/864e5)),b=S.b.map(x=>day(x[0]));if(!miss.every((d,i)=>b.filter(x=>x<=d).length>k.size+i))return;
cfg.sk={b:{...cfg.sk.b},u:{...cfg.sk.u}};for(const d of miss)cfg.sk.u[d]=1;keep();shTold=miss.length;shTell()}
function shTell(){if(!shTold)return;if(visit||FE||document.hidden||document.getElementById('boot')||document.querySelector('dialog[open]')||!$('tip').hidden){setTimeout(shTell,1500);return}shTold=0;tip(`보호권이 ${streak()}일 이어 읽기를 지켜 줬어요`);clearTimeout(tipT);tipT=setTimeout(()=>$('tip').hidden=true,5000)}
function shBuy(){if(visit||shLeft()>=SHMAX||points().left<SHP)return;const t=Date.now();cfg.sk={b:{...cfg.sk?.b,[t]:SHP},u:{...cfg.sk?.u}};keep();dayView();uiSync();tip('보호권을 샀어요',()=>{if(cfg.sk?.b){delete cfg.sk.b[t];keep();dayView();uiSync()}})}
function shRow(){const q=el('div','','dkeep'),t=el('span',''),n=shLeft(),P=points().left;t.append(el('b',`보호권 ${n}개`),el('small','하루 못 읽어도 이어 읽기가 끊기지 않아요'));q.append(t);if(n<SHMAX){const b=el('button',P<SHP?`${ptText(SHP-P)} 더 필요해요`:`${ptText(SHP)}로 사기`);b.disabled=P<SHP;b.onclick=shBuy;q.append(b)}return q}

// ---------- 동물 손님 ----------
// 어제 목표를 채웠으면 오늘 하루 동물 한 마리가 도서관과 마을 광장에 놀러 옵니다. 기록에서 늘 다시 세고 저장하지 않습니다
const GUESTS='F R E D 람 U 너 판 염 L B 햄 쿠 H 숭 유 P'.split(' '),guestOn=d=>GUESTS[dNum(d)*5%GUESTS.length];
const metGoal=d=>Math.max(...dayOf(d))>=dayN();
const guestNow=()=>!visit&&metGoal(dStr(dNum(today())-1))?guestOn(today()):'';
const guestSoon=()=>`내일 ${josa(KINDS[guestOn(dStr(dNum(today())+1))],'이','가')} 놀러 와요`;

// ---------- 날마다 바뀌는 화분 ----------
// 광장 앞 화분 두 개의 꽃이 날짜를 따라 바뀝니다. 꽃 모양은 꾸미기의 꽃과 꽃밭에서 씁니다
const DAYF=[['ros',0],['튤',0xf7c948,0xe8506a],['dsy',0],['라',0x9a78d8,0x8a66cc],['phl',0],['해',0xf7c52e,0xf5b01e],['ros',1],['코',0xf7a8c8,0xffffff],['수',0x8fb4ee,0xa9a0ee],['튤',0xf7a8c8,0xffffff],['dsy',1],['장',0xf6c9a4,0xf7e3b0],['phl',2]];
function dayPot([k,a,b]){const c=env.snow?0xd9d2c8:0xc7ad8a;cyl(.3,.24,.26,c,0,0,0,18,'stone');cyl(.33,.33,.05,blend(c,0xffffff,.25),0,.24,0,18);cyl(.28,.28,.02,0x6b4a34,0,.28,0,16);
at3(0,.28,0,()=>{if(/[a-z]/.test(k)){patchAt(k,a,0,0,.4,.8);return}const h=k==='해'?.5:k==='라'?.26:.3;for(let i=0;i<8;i++){const q=i*2.4,r=i?.1+.1*(i%3)*.6:0;bloom(k,Math.sin(q)*r,0,Math.cos(q)*r,h*(1-r*.7+(i%3)*.05),1.05,i%2?a:b)}})}
// town()과 village()가 사람을 세우기 전에 부릅니다
function dayDraw(all){if(filmOn||FE||mode==='deco')return;const f=DAYF[dNum(today())%DAYF.length],o=all?LIBP:[0,0],k=all?1.5:1;
world.add(bake(()=>{for(const s of[-1,1])at3(o[0]+s*(all?.92:.62),0,o[1]+(all?5.35:3.15),()=>dayPot(f),k)}));
const g=guestNow();if(!g||!PETK(g))return;const q=person({k:g},NATURAL[g]),x=o[0]-(all?2:.05),z=o[1]+(all?4.9:3.2);q.scale.setScalar(all?1.9:1.45);q.position.set(x,0,z);world.add(q);
actors.push({g:q,x:{k:g},b:null,npc:`오늘 놀러 온 ${KINDS[g]}`,say:'어제 목표를 채워서 놀러 왔어요',fix:[x,z,.25],ph:0,...(all?{}:{pw:[[x,z,.25],[x-.5,z-.35,.9],[x+.35,z-.3,-.5]],pi:0,wait:3,sp:.45})})}

// ---------- 주민의 한마디 ----------
// 누르면 나오는 카드에 한 줄. 날마다, 사람마다 다릅니다. 무엇을 하는 중인지는 말하지 않습니다(2027-01-02에 없앤 글)
const SAYS=['오늘은 몇 쪽에서 쉬어 갈까요?','좋은 문장은 두 번 읽어도 좋아요.','책갈피는 내일의 나에게 보내는 편지예요.','이 마을은 책 냄새가 나서 좋아요.','천천히 읽어도 괜찮아요.','어제 읽은 이야기가 자꾸 생각나요.','한 쪽만 읽으려다 한 장을 다 읽었어요.','마음에 든 문장을 적어 두면 오래 남아요.','다음 이웃은 어떤 책에서 올까요?','표지만 봐도 설레는 책이 있어요.','읽다 만 책도 우리 이웃이에요.','광장 화분의 꽃이 어제와 달라요.','새 책의 첫 장은 언제나 두근거려요.','책을 덮고 나면 하늘이 달라 보여요.','오늘 읽은 만큼 꽃이 피었어요.','같은 책도 다시 읽으면 새로워요.','여기 살아서 참 좋아요.','읽어 줘서 고마워요.','이야기는 끝나도 집은 남아요.','조용한 저녁에는 책이 더 잘 읽혀요.'],
SAYW={비:['빗소리는 책 읽기 좋은 음악이에요.','비 오는 날엔 집에서 책이 최고예요.'],눈:['눈이 오면 따뜻한 차와 책이 생각나요.','발자국을 따라가면 도서관이 나와요.'],밤:['자기 전에 한 쪽만 더 읽을까요?','불 켜진 창문마다 누가 책을 읽고 있어요.'],봄:['꽃 아래에서 읽으면 글자도 향기로워요.'],여름:['그늘에서 읽는 책이 제일 시원해요.'],가을:['낙엽을 책갈피로 쓰면 예뻐요.'],겨울:['이불 속에서 읽는 책이 제일 좋아요.']};
function dayLine(a){if(!a.b||!MAN(a.x.k)&&!PETK(a.x.k))return'';const L=[...SAYS,...(SAYW[env.w]||[]),...(env.night?SAYW.밤:[]),...(SAYW[env.s]||[])];return L[(hash((a.b.title||'')+a.i+a.x.k)+dNum(today())*7)%L.length]}

// ---------- 저녁 알림 (스토어 앱) ----------
// 오늘 목표를 못 채웠을 때만 정한 시각에 한 번. 앱이 꺼져 있으면 조건을 볼 수 없으므로 기록이 바뀔 때마다 다시 예약합니다
// 오늘과 내일 것까지만 예약합니다. 앱을 이틀 열지 않으면 더 보내지 않습니다
// 켰는지는 휴대폰마다 다르므로 localStorage의 'remind'에 시(時)만 둡니다. 알림을 보낼 수 있는 앱(APP.notify)에서만 보입니다
const REMH=[19,20,21,22],canRem=()=>typeof APP!=='undefined'&&!!APP?.notify,remH=()=>{try{const h=+localStorage.getItem('remind');return REMH.includes(h)?h:0}catch(e){return 0}};
let remLast='';
function remList(now=new Date()){const h=remH();if(!h)return[];const t=dNum(today()),out=[],s=streak(),rd=readDays().has(today()),[m,p]=dayOf(today());
for(const i of[0,1]){const at=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i,h);if(at<=now||!i&&metGoal(today()))continue;const on=i?rd&&s>1:s>1&&!rd;out.push({id:i+1,at:at.getTime(),title:LT(cfg.name||'책마을'),body:LT(on?`${s}일째 이어 읽는 중이에요. 오늘도 몇 쪽 읽어 볼까요?`:!i&&(m||p)?'오늘 목표까지 조금 남았어요.':'오늘은 몇 쪽 읽어 볼까요?')})}return out}
function remPlan(){if(!canRem()||visit)return;const l=remList(),k=JSON.stringify(l);if(k===remLast)return;remLast=k;Promise.resolve(APP.notify.plan(l)).catch(()=>{remLast=''})}
function remRow(){const l=el('label','저녁 알림','dgoal'),s=el('select','');s.add(new Option('끄기',0));for(const h of REMH)s.add(new Option(`저녁 ${h-12}시`,h));s.value=remH();const m=el('small','');
s.onchange=async()=>{const h=+s.value;if(h&&!await APP.notify.ask().catch(()=>false)){s.value=0;try{localStorage.removeItem('remind')}catch(e){}m.textContent='휴대폰 설정에서 책마을의 알림을 켜 주세요.';remPlan();return}try{h?localStorage.setItem('remind',h):localStorage.removeItem('remind')}catch(e){}m.textContent=h?'오늘 목표를 못 채운 날에만 알려요.':'';remPlan()};l.append(s,m);return l}

// ---------- 날이 바뀌면 ----------
let dayAt='';
function dayTurn(){const t=today();if(dayAt===t)return;if(visit||mode||room||FE||filmOn||TR||document.querySelector('dialog[open]'))return;const first=!dayAt;dayAt=t;shRun();dayView();remPlan();if(!first&&typeof BOOT!=='undefined'&&!BOOT)redraw()}
