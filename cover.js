// ---------- 저절로 뜨는 표지 (예스24 Open API) ----------
// 열쇠는 server/cover/worker.js를 올린 서버에만 있습니다. COVERAPI가 비어 있으면 이 기능은 꺼집니다
// 예스24 약관: 표지와 상품 정보를 쌓아 두지 않습니다. 책에는 상품 번호(yg)만 적고 그림은 볼 때마다 예스24에서 받습니다
// 표지가 보이는 화면에는 출처를 적고 상품 페이지로 이어 줍니다. 그림을 저장, 공유하는 곳(영상, 마을 사진)에는 쓰지 않습니다
// yg: 상품 번호, -1이면 이 책은 그림 표지로 두기로 한 것
const COVERAPI='https://bookcover.bookvillage.workers.dev/';
const yOK=n=>Number.isInteger(n)&&(n>0||n===-1),yPic=b=>COVERAPI&&b.yg>0?`https://image.yes24.com/goods/${b.yg}/L`:'',yLink=b=>`https://www.yes24.com/product/goods/${b.yg}`,yOn=b=>!!yPic(b)&&coverOf(b)===yPic(b);
// 출처 한 줄. b가 없으면 여러 권이 보이는 목록 아래에 답니다
function yMark(b){const a=el('a',b?'예스24에서 자세히 보기':'표지 제공: 예스24','ymark');a.href=b?yLink(b):'https://www.yes24.com';a.target='_blank';a.rel='noopener noreferrer';a.onclick=e=>e.stopPropagation();return a}
function yFoot(box,bs){const old=box.parentNode.querySelector(':scope>.ymark');if(old)old.remove();if(bs.some(yOn))box.after(yMark())}
// 작가 칸의 군더더기를 뗍니다: '한강 저/…', '글·사진: 김겨울'
const yAu=a=>String(a||'').replace(/<[^>]*>/g,'').split(/\s*[\/;|]\s*/)[0].replace(/^[^:：]{1,8}[:：]\s*/,'').replace(/\s*(지음|지은이|글[·,\s]*그림|원작|엮음|저자|저|글|그림)\s*$/,'').trim();
// 부제를 뗀 제목: '언와인드:하비스트 캠프의 도망자' → '언와인드'. 목록 캡처에서 온 제목은 부제가 붙거나 뒤가 잘려 있습니다
// 옛 아이폰이 못 읽는 (?<=…) 는 쓰지 않습니다. 파일이 통째로 멈춥니다
const yHead=t=>{t=String(t).replace(/\s*(…|\.{2,})\s*$/,'');const h=t.replace(/\s*[(\[（【].*$/,'').replace(/([가-힣]|[가-힣]\s?\d+)[-–—]\s*(?=[가-힣]|\d{4}\s)/g,'$1|').split(/\s*[:：|]\s*|\s+[-–—]\s*/)[0].trim();return norm(h).length>1?h:t.trim()};
// 찾은 책들 가운데 같은 책 하나. 제목이 꼭 같은 것부터 보고, 작가도 제목도 어긋나면 틀린 표지를 붙이지 않고 null입니다
function yPick(b,items,seen=[]){
const L=items.map(x=>({id:+x.id,isbn:x.isbn,title:String(x.title).replace(/<[^>]*>/g,'').trim(),author:yAu(x.author)})).filter(x=>Number.isInteger(x.id)&&x.id>0);
if(b.isbn){const x=L.find(x=>x.isbn===b.isbn);if(x)return x}
// 목록 캡처에서 옆 책 제목이 작가 칸에 잘못 들어온 책은 작가를 안 적은 책으로 봅니다: '급류'의 작가 '공룡의 이동 경로'
const wa=norm(yAu(b.author)),mis=wa.length>4&&!L.some(x=>norm(x.author)===wa)&&[...L,...seen,...books].some(x=>x!==b&&norm(String(x.title).replace(/<[^>]*>/g,''))===wa);
const me={title:b.title,author:mis?'':yAu(b.author)},setB=/세트|전\s*\d+\s*권|박스|\s\+\s/,pool=setB.test(b.title)?L:L.filter(x=>!setB.test(x.title)),first=a=>norm(String(a||'').trim().split(/[\s·.]+/)[0]);
// 외국 작가 이름은 적는 법이 조금씩 달라(에이치로, 에이이치로) 제목이 같으면 앞이나 뒤 이름 하나만 같아도 됩니다
const who=x=>!!norm(x.author)&&(auOK(x,me)||[lastN,first].some(f=>f(x.author).length>1&&f(x.author)===f(me.author)));
// 예스24는 '절창 切創', '원피스 ONE PIECE 1'처럼 한자나 영어 제목을 붙여 적기도 합니다
const bare=t=>/[가-힣]/.test(t)?t.replace(/\p{Script=Han}+/gu,' ').replace(/([가-힣]\s+)[A-Za-z][A-Za-z\s'&:.-]*(?=\s\d|$)/g,'$1'):t;
const exact=t=>x=>norm(x.title)===norm(t)||sameT(x,{title:t}),bared=t=>x=>norm(bare(x.title))===norm(t),n=norm(yHead(b.title)),whole=norm(String(b.title).replace(/(…|\.{2,})\s*$/,''));
// [맞는지 보는 법, 작가가 없거나 달라도 될 만큼 확실한가]. 권수를 안 적은 책은 1권(상권) 표지를 씁니다
const T=[[exact(b.title),1],...['1','1권','상'].map(v=>[exact(b.title+' '+v),0]),[bared(b.title),1],...['1','상'].map(v=>[bared(b.title+' '+v),0]),
[x=>norm(yHead(x.title))===n,1],
[x=>whole.length>5&&norm(x.title).startsWith(whole),1],
// 첫 권에는 번호가 없는 책: '망그러진 만화 1' → '망그러진 만화'
...(/[^\d\s]\s*1\s*권?\s*$/.test(yHead(b.title))?[[exact(yHead(b.title).replace(/\s*1\s*권?\s*$/,'')),0]]:[])];
if(norm(me.author))for(const [f] of T){const x=pool.filter(f).find(who);if(x)return x}
// 작가를 안 적었거나 다르게 적은 책: 그 제목의 작가가 한 사람이거나, 작가를 안 적은 긴 제목이면 가장 앞의 책
for(const [f,sure] of T){const a=pool.filter(f);if(!a.length)continue;const one=new Set(a.map(x=>lastN(x.author))).size===1,no=!norm(me.author);if(no?one||whole.length>4:sure&&one&&n.length>4)return a[0]}
return null}
// 표지가 없는 상품에는 '이미지 준비중' 그림(3KB가 안 됨)이 옵니다. 그럴 때는 우리가 그린 표지를 그대로 둡니다
async function yHas(id){const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch(yPic({yg:id}),{signal:c.signal});return r.ok&&(await r.blob()).size>3500}catch(e){return true}finally{clearTimeout(t)}}
async function yAsk(q){const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);try{const r=await fetch(`${COVERAPI}?q=${encodeURIComponent(q)}`,{signal:c.signal});if(!r.ok)throw Object.assign(Error('표지 '+r.status),{status:r.status});return(await r.json()).items||[]}finally{clearTimeout(t)}}
// 외국 책 번호가 있는 책은 묻지 않습니다. 표지가 없는 책을 최근에 넣은 것부터 한 권씩 찾습니다. 못 찾은 책은 한 달 뒤에 다시 찾습니다
// yGen: 몇 번째 찾기인지. 아이폰은 앱을 내려 두면 하던 요청을 끊거나 멈춰 두므로, 돌아왔을 때 멈춘 찾기를 버리고 새로 시작합니다
let yRun=false,yT=0,yStop=0,yNet=false,yGen=0,yBeat=0;
const yKey=b=>norm(b.title)+'|'+norm(b.author),ySoon=(ms=900)=>{if(!COVERAPI)return;clearTimeout(yT);yT=setTimeout(coverFind,ms)};
async function coverFind(){if(!COVERAPI||yRun||visit||navigator.onLine===false||Date.now()<yStop)return 0;yRun=true;yNet=false;yBeat=Date.now();const gen=++yGen,mine=()=>gen===yGen;let T={},n=0,bad=0,asked=false;try{T=JSON.parse(localStorage.getItem('cvtry3'))||{}}catch(e){}
const now=Date.now(),need=b=>b.title&&!b.yg&&!coverOf(b)&&!(b.isbn&&!/^(97889|97911|89)/.test(b.isbn))&&!(now-(T[yKey(b)]||0)<2592e6);
const show=()=>{store();if(visit)return;list();if(cardB&&books.includes(cardB)&&!$('card').hidden&&yOn(cardB)&&!room)showBook(cardB)};
const Q=books.filter(need).reverse(),keep=()=>{try{localStorage.setItem('cvtry3',JSON.stringify(T))}catch(e){}};
// 지금 화면에 보이는 책부터 찾습니다 (목록 줄과 책장, 책 탑의 책등에 달아 둔 bk)
const next=()=>{for(const e of document.querySelectorAll('#shelf>*,#case>*,#piles .lie')){if(!e.bk||!Q.includes(e.bk))continue;const r=e.getBoundingClientRect();if(!r.height||r.bottom<0)continue;if(r.top>innerHeight)break;return Q.splice(Q.indexOf(e.bk),1)[0]}return Q.shift()};let slow=0,halt=false;const again=new Set();
const one=async b=>{const k=yKey(b);let x=null;asked=true;const seen=[],ask=async q=>{const L=await yAsk(q);seen.push(...L);return L};
try{const t=yHead(b.title),a=yAu(b.author).split(/[,&]/)[0].trim(),L=await ask(`${t} ${a}`.trim());x=yPick(b,L);
// 여러 권짜리 책은 새로 나온 권이 앞에 나와 1권이 빠질 수 있으므로 1권을 따로 묻습니다
const vol=!x&&L.some(i=>new RegExp('^'+norm(t)+'\\d+$').test(norm(i.title).replace(/[a-z]+/g,'')));if(!x&&(a||vol))x=yPick(b,await ask(vol?t+' 1':t),seen);if(!x&&/\D\s1\s*권?\s*$/.test(t))x=yPick(b,await ask(`${t.replace(/\s1\s*권?\s*$/,'')} ${a}`.trim()),seen);if(!x&&norm(t)!==norm(b.title))x=yPick(b,await ask(String(b.title).slice(0,100)),seen);if(x&&!await yHas(x.id))x=null;bad=slow=0}
catch(e){
// 1초 한도에 잠깐 걸린 것이면 조금 뒤에 이어 가고, 거듭 막히면 하루 한도로 보고 쉽니다
if(e.status===429&&++slow<6){Q.push(b);await wait1(1500*slow);return}
if(e.status===429||e.status===503){yStop=Date.now()+(e.status===429?36e5:6e5);halt=true;return}if(++bad>4){yStop=Date.now()+12e4;yNet=halt=true}
// 예스24가 가끔 늦게 답합니다. 그런 책은 이번에 한 번 더 묻습니다
else if(!again.has(b)){again.add(b);Q.push(b)}return}
yBeat=Date.now();if(!mine())return;
if(!books.includes(b)||yKey(b)!==k)return;
if(x){for(const o of books)if(yKey(o)===k&&!o.yg)o.yg=x.id;if(++n===1||n%6===0)show()}else{T[k]=now;keep()}};
// 세 권씩 나란히 찾습니다. 예스24 한도가 1초에 10번이라 더 늘리지 않습니다
const lane=async()=>{while(Q.length&&!halt&&!visit&&mine()){const b=next();if(books.includes(b)&&need(b)){await one(b);await wait1(150)}}};
try{await Promise.all([lane(),lane(),lane()])}finally{if(mine())yRun=false}
if(n)show();if(!mine())return n;
// 찾는 동안 새로 넣은 책이 있을 수 있어 한 번 더 봅니다. 남은 책이 없으면 여기서 끝납니다
if(asked)ySoon(halt?yStop-Date.now()+1000:bad?6e4:900);return n}
// 찾기 결과의 표지. 친 말로 한 번 묻고, 남은 앞쪽 세 권만 제목과 작가로 더 묻습니다. YH: 책 → 상품 번호(0은 없음). 켜 있는 동안만 기억합니다
// 비슷한 책을 구별하려고 보는 그림이라, 작가까지 맞는 표지만 씁니다
const YH=new Map(),hitB=c=>books.find(b=>same(b,c))||{...c,yg:YH.get(yKey(c))||0};let yHt=0,yHn=0;
function yHits(a){clearTimeout(yHt);const run=++yHn,box=$('found'),foot=()=>yFoot(box,a.map(hitB)),need=()=>a.filter(c=>!coverOf(hitB(c))&&!YH.has(yKey(c)));foot();if(!COVERAPI||!need().length||Date.now()<yStop)return;const live=()=>run===yHn&&box.children.length===a.length;
const use=async(L,c)=>{const x=yPick(c,L);if(!x||c.author&&!(auOK(x,c)||lastN(x.author).length>1&&lastN(x.author)===lastN(c.author)))return false;if(!await yHas(x.id)){YH.set(yKey(c),0);return true}YH.set(yKey(c),x.id);if(live()){box.children[a.indexOf(c)].querySelector('.cover').replaceWith(coverEl(hitB(c)));foot()}return true};
yHt=setTimeout(async()=>{try{const q=$('title').value.trim();if(q&&/\D/.test(q)){const L=await yAsk(q.slice(0,100));if(!live())return;await Promise.all(need().map(c=>use(L,c)))}
for(const c of need().slice(0,3)){if(!live())return;const L=await yAsk(`${yHead(c.title)} ${yAu(c.author).split(/[,&]/)[0].trim()}`.trim());if(!await use(L,c))YH.set(yKey(c),0)}}catch(e){if(e.status===429)yStop=Date.now()+6e4}},500)}
if(COVERAPI)addEventListener('DOMContentLoaded',()=>{$('credy').hidden=false});
// 앱으로 돌아왔거나 인터넷이 다시 이어졌을 때: 인터넷 탓에 쉬던 것은 바로 풀고, 20초 넘게 소식이 없는 찾기는 버립니다
const yBack=()=>{if(document.hidden)return;if(yNet)yStop=0;if(yRun&&Date.now()-yBeat>2e4){yGen++;yRun=false}ySoon(300)};
addEventListener('online',yBack);addEventListener('pageshow',yBack);document.addEventListener('visibilitychange',yBack);setTimeout(()=>ySoon(0),3000);
