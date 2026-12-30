// ---------- 저절로 뜨는 표지 (예스24 Open API) ----------
// 열쇠는 server/cover/worker.js를 올린 서버에만 있습니다. COVERAPI가 비어 있으면 이 기능은 꺼집니다
// 예스24 약관: 표지와 상품 정보를 쌓아 두지 않습니다. 책에는 상품 번호(yg)만 적고 그림은 볼 때마다 예스24에서 받습니다
// 표지가 보이는 화면에는 출처를 적고 상품 페이지로 이어 줍니다. 그림을 저장, 공유하는 곳(영상, 마을 사진)에는 쓰지 않습니다
// yg: 상품 번호, -1이면 이 책은 그림 표지로 두기로 한 것
const COVERAPI='https://bookcover.bookvillage.workers.dev/';
const yOK=n=>Number.isInteger(n)&&(n>0||n===-1),yPic=b=>COVERAPI&&b.yg>0?`https://image.yes24.com/goods/${b.yg}/L`:'',yLink=b=>`https://www.yes24.com/product/goods/${b.yg}`,yOn=b=>!!yPic(b)&&coverOf(b)===yPic(b);
// 출처 한 줄. b가 없으면 여러 권이 보이는 목록 아래에 답니다
function yMark(b){const a=el('a',b?'표지: 예스24':'표지 제공: 예스24','ymark');a.href=b?yLink(b):'https://www.yes24.com';a.target='_blank';a.rel='noopener noreferrer';a.onclick=e=>e.stopPropagation();return a}
function yFoot(box,bs){const old=box.parentNode.querySelector(':scope>.ymark');if(old)old.remove();if(bs.some(yOn))box.after(yMark())}
// 찾은 책들 가운데 같은 책 하나. 확실하지 않으면 틀린 표지를 붙이지 않고 null입니다
function yPick(b,items){
const au=a=>String(a||'').replace(/<[^>]*>/g,'').split(/\s*[\/;|]\s*/)[0].replace(/\s*(지음|지은이|글[·,\s]*그림|원작|엮음|저자|저|글|그림)\s*$/,'').trim();
const L=items.map(x=>({id:+x.id,isbn:x.isbn,title:String(x.title).replace(/<[^>]*>/g,'').trim(),author:au(x.author)})).filter(x=>Number.isInteger(x.id)&&x.id>0);
if(b.isbn){const x=L.find(x=>x.isbn===b.isbn);if(x)return x}
const setB=/세트|전\s*\d+\s*권/,pool=setB.test(b.title)?L:L.filter(x=>!setB.test(x.title)),first=a=>norm(String(a||'').trim().split(/[\s·.]+/)[0]);
// 외국 작가 이름은 적는 법이 조금씩 달라(에이치로, 에이이치로) 제목이 같으면 앞이나 뒤 이름 하나만 같아도 됩니다
const who=x=>!!norm(x.author)&&(auOK(x,b)||[lastN,first].some(f=>f(x.author).length>1&&f(x.author)===f(b.author)));
// 예스24는 '절창 切創', '원피스 ONE PIECE 1'처럼 한자나 영어 제목을 붙여 적기도 합니다
const bare=t=>/[가-힣]/.test(t)?t.replace(/\p{Script=Han}+/gu,' ').replace(/(?<=[가-힣]\s+)[A-Za-z][A-Za-z\s'&:.-]*(?=\s\d|$)/g,' '):t;
const fit=t=>{const l=pool.filter(x=>norm(x.title)===norm(t)||sameT(x,{title:t}));return l.length||!norm(b.author)?l:pool.filter(x=>norm(bare(x.title))===norm(t))};
// 권수를 안 적은 책은 1권(상권) 표지를 씁니다
const L1=[b.title,...['1','1권','상'].map(v=>b.title+' '+v)].map(fit);
if(norm(b.author)){for(const l of L1){const x=l.find(who);if(x)return x}return null}
// 작가를 안 적었으면 같은 제목의 작가가 한 사람일 때만
const a=L1.find(l=>l.length)||[];return a.length&&new Set(a.map(x=>lastN(x.author))).size===1?a[0]:null}
// 표지가 없는 상품에는 '이미지 준비중' 그림(3KB가 안 됨)이 옵니다. 그럴 때는 우리가 그린 표지를 그대로 둡니다
async function yHas(id){try{const r=await fetch(yPic({yg:id}));return r.ok&&(await r.blob()).size>3500}catch(e){return true}}
async function yAsk(q){const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);try{const r=await fetch(`${COVERAPI}?q=${encodeURIComponent(q)}`,{signal:c.signal});if(!r.ok)throw Object.assign(Error('표지 '+r.status),{status:r.status});return(await r.json()).items||[]}finally{clearTimeout(t)}}
// 외국 책 번호가 있는 책은 묻지 않습니다. 표지가 없는 책을 최근에 넣은 것부터 한 권씩 찾습니다. 못 찾은 책은 한 달 뒤에 다시 찾습니다
let yRun=false,yT=0,yStop=0;
const yKey=b=>norm(b.title)+'|'+norm(b.author),ySoon=(ms=900)=>{if(!COVERAPI)return;clearTimeout(yT);yT=setTimeout(coverFind,ms)};
async function coverFind(){if(!COVERAPI||yRun||visit||navigator.onLine===false||Date.now()<yStop)return 0;yRun=true;let T={},n=0,bad=0,asked=false;try{T=JSON.parse(localStorage.getItem('cvtry'))||{}}catch(e){}
const now=Date.now(),need=b=>b.title&&!b.yg&&!coverOf(b)&&!(b.isbn&&!/^(97889|97911|89)/.test(b.isbn))&&!(now-(T[yKey(b)]||0)<2592e6);
const show=()=>{store();if(visit)return;list();if(cardB&&books.includes(cardB)&&!$('card').hidden&&yOn(cardB)&&!room)showBook(cardB)};
try{for(const b of books.filter(need).reverse()){if(visit)break;if(!books.includes(b)||!need(b))continue;const k=yKey(b);let x=null;asked=true;
try{let L;const t=String(b.title).replace(/\s*[(\[].*$/,'').split(/\s+[-–—:]\s+|:\s+/)[0].trim()||b.title,a=String(b.author||'').split(/[,&;/]/)[0].trim();L=await yAsk(`${t} ${a}`.trim());x=yPick(b,L);
// 여러 권짜리 책은 새로 나온 권이 앞에 나와 1권이 빠질 수 있으므로 1권을 따로 묻습니다
const vol=!x&&L.some(i=>new RegExp('^'+norm(t)+'\\d+$').test(norm(i.title).replace(/[a-z]+/g,'')));if(!x&&(a||vol)){await wait1(250);x=yPick(b,await yAsk(vol?t+' 1':t))}if(x&&!await yHas(x.id))x=null;bad=0}
catch(e){if(e.status===429||e.status===503){yStop=Date.now()+(e.status===429?36e5:6e5);break}if(++bad>2){yStop=Date.now()+3e5;break}continue}
if(!books.includes(b)||yKey(b)!==k)continue;
if(x){for(const o of books)if(yKey(o)===k&&!o.yg)o.yg=x.id;if(++n===1||n%12===0)show()}else T[k]=now;await wait1(250)}
}finally{yRun=false}
if(asked)try{localStorage.setItem('cvtry',JSON.stringify(T))}catch(e){}if(n)show();
// 찾는 동안 새로 넣은 책이 있을 수 있어 한 번 더 봅니다. 남은 책이 없으면 여기서 끝납니다
if(asked)ySoon(bad?3e5:900);return n}
if(COVERAPI)addEventListener('DOMContentLoaded',()=>{$('credy').hidden=false});
addEventListener('online',()=>ySoon());setTimeout(()=>ySoon(0),6000);
