// 로그인과 서버 저장 (Firebase 로그인과 Firestore를 REST로 바로 부릅니다. 따로 받는 도구가 없습니다)
// 원칙
// - 로그인은 고르는 것이다. 로그인하지 않아도 앱은 그대로 쓰고, 마을 앞에 로그인 창을 띄우지 않는다.
// - 기록의 원본은 늘 휴대폰(localStorage)에도 있다. 서버는 같은 것을 한 벌 더 둔다.
// - 빈 마을이 서버 기록을 지우지 못하고, 빈 계정이 휴대폰 기록을 지우지 못한다.
// - 서버가 멈추거나 무료 한도가 끝나도 앱은 그대로 쓴다. 휴대폰에 먼저 저장하고, 서버가 돌아오면 밀린 것을 올린다.
// - 두 기기에서 함께 고치면 마지막으로 맞춘 기록(base)과 견주어 양쪽에서 바뀐 것을 모두 살린다.
// key와 project는 비밀이 아닙니다(웹 앱이라면 누구나 볼 수 있는 값). 막는 일은 server/firestore.rules가 합니다.
// 비밀 열쇠(서비스 계정)는 절대 이 저장소에 넣지 않습니다. 비어 있으면 로그인 칸이 보이지 않습니다.
const CLOUD={key:'AIzaSyA_qrD30V8rEH9vdq2QEDz-GbUgoJUJXSE',project:'bookvillage-55a08'};
const cloudLib=(()=>{
// 이름 순서와 상관없이 같은 값이면 같은 글이 됩니다
const S=v=>v===undefined?'':JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().filter(i=>x[i]!==undefined).map(i=>[i,x[i]])):x);
const eq=(a,b)=>S(a)===S(b),obj=o=>o&&typeof o==='object'&&!Array.isArray(o),copy=v=>v===undefined?v:JSON.parse(JSON.stringify(v));
const n1=s=>String(s||'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
// 목록의 한 줄마다 이름표를 붙입니다. 같은 이름이 또 있으면 번호를 더합니다
function keyed(l,f){const m=new Map(),c={};for(const x of l||[]){const k=f(x);c[k]=(c[k]||0)+1;m.set(c[k]>1?k+'#'+c[k]:k,x)}return m}
const bookKey=b=>n1(b.title)+'|'+n1(b.author)+(n1(b.title)?'':S([b.title,b.author]));
const MAX=new Set(['cap','life','rd','wr']);
// b: 마지막으로 맞춘 값, l: 이 휴대폰, r: 서버. 한쪽만 바꿨으면 바꾼 쪽, 둘 다 바꿨으면 안쪽까지 합치고 정할 수 없으면 이 휴대폰
function val(b,l,r,k){if(eq(l,r)||eq(r,b))return l;if(eq(l,b))return r;if(l===undefined)return r;if(r===undefined)return l;
if(obj(l)&&obj(r)){const o={};for(const i of new Set([...Object.keys(r),...Object.keys(l)])){const v=val(obj(b)?b[i]:undefined,l[i],r[i],i);if(v!==undefined)o[i]=v}return o}
if(MAX.has(k)&&Number.isFinite(l)&&Number.isFinite(r))return Math.max(l,r);return l}
// 목록 합치기: 한쪽에서 지웠고 다른 쪽에서 고치지 않았을 때만 지웁니다
function rows(b,l,r,f,both){const B=keyed(b,f),L=keyed(l,f),R=keyed(r,f),out=[];for(const [k,x] of L){if(R.has(k))out.push(both?both(B.get(k),x,R.get(k)):val(B.get(k),x,R.get(k)));else if(!B.has(k)||!eq(B.get(k),x))out.push(x)}
for(const [k,x] of R)if(!L.has(k)&&(!B.has(k)||!eq(B.get(k),x)))out.push(x);return out}
function merge(b,l,r){const c=val({...b.cfg,quotes:0,got:0},{...l.cfg,quotes:0,got:0},{...r.cfg,quotes:0,got:0});delete c.quotes;delete c.got;
for(const [k,f] of[['quotes',q=>S([q&&q.text,q&&q.book])],['got',S]])if(l.cfg[k]||r.cfg[k])c[k]=rows(b.cfg[k],l.cfg[k],r.cfg[k],f);
const add=(x,y,z,i)=>Math.max(0,(+y[i]||0)+(+z[i]||0)-(x?+x[i]||0:Math.min(+y[i]||0,+z[i]||0)));
return copy({books:rows(b.books,l.books,r.books,bookKey),cfg:c,logs:rows(b.logs,l.logs,r.logs,x=>x.d+'|'+x.t,(x,y,z)=>({...y,m:Math.min(1440,add(x,y,z,'m')),p:Math.min(9999,add(x,y,z,'p'))})),covers:val(b.covers,l.covers,r.covers)||{},friends:rows(b.friends,l.friends,r.friends,x=>String(x&&x.name)).slice(0,20)})}
// 서버에 올릴 글 두 벌: 자주 바뀌는 기록과, 크고 거의 바뀌지 않는 표지 사진
function pack(o){const b={},books=[];for(const [k,x] of keyed(o.books,bookKey)){const {cover,...y}=x;if(cover){b[k]=cover}books.push(y)}return{m:JSON.stringify({books,cfg:o.cfg,logs:o.logs,friends:o.friends}),p:Object.keys(b).length||Object.keys(o.covers).length?JSON.stringify({b,covers:o.covers}):''}}
function unpack(m,p){const o=JSON.parse(m),q=p?JSON.parse(p):{b:{},covers:{}};return{books:[...keyed(o.books,bookKey)].map(([k,x])=>q.b[k]?{...x,cover:q.b[k]}:x),cfg:o.cfg||{},logs:o.logs||[],covers:q.covers||{},friends:o.friends||[]}}
// 글을 조각으로 나눕니다. 이모지 한가운데는 자르지 않습니다
function cut(t,n=240000){const a=[];for(let i=0;i<t.length;){let j=Math.min(t.length,i+n);if(j<t.length&&/[\uD800-\uDBFF]/.test(t[j-1]))j--;a.push(t.slice(i,j));i=j}return a}
return{S,eq,merge,pack,unpack,cut,bookKey}})();
if(typeof module!=='undefined')module.exports=cloudLib;

if(typeof document!=='undefined'&&CLOUD.key&&CLOUD.project&&!window.claude)(()=>{
const {eq,merge,pack,unpack,cut}=cloudLib,AUTH='https://identitytoolkit.googleapis.com/v1/accounts:',DOCS=`projects/${CLOUD.project}/databases/(default)/documents`,FS='https://firestore.googleapis.com/v1/'+DOCS;
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
// me: 로그인한 사람 {uid, email, rt}. 'cloudown'은 지금 휴대폰에 있는 기록의 주인으로, 로그아웃해도 남습니다
let me=ls.get('cloud'),tok='',tokEnd=0,busy=null,last='',fail='',savedAt=0,looked=0,waitT=0,touch=0,pend=false;
class Err extends Error{constructor(code,status){super(code);this.code=code;this.status=status}}
async function call(url,body,auth){let r;try{r=await fetch(url,{method:body===undefined?'GET':'POST',headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(auth?{Authorization:'Bearer '+auth}:{}),...(url.includes('sendOobCode')?{'X-Firebase-Locale':'ko'}:{})},body:body===undefined?undefined:JSON.stringify(body)})}catch(e){throw new Err('OFFLINE',0)}
let j=null;try{j=await r.json()}catch(e){}if(r.ok&&j)return j;const x=(Array.isArray(j)?j[0]:j)?.error||{};throw new Err(url.includes('identitytoolkit')||url.includes('securetoken')?String(x.message||'').split(' ')[0]||'SERVER':x.status||'SERVER',r.status)}
const acct=(what,b)=>call(AUTH+what+'?key='+CLOUD.key,b);
// ---------- 휴대폰 속 큰 칸(IndexedDB): 마지막으로 맞춘 기록과, 다른 계정의 기록 보관 ----------
const db=()=>new Promise((ok,no)=>{const o=indexedDB.open('bookvillage-cloud',1);o.onupgradeneeded=()=>o.result.createObjectStore('s');o.onerror=()=>no(new Err('LOCAL'));o.onblocked=()=>no(new Err('LOCAL'));o.onsuccess=()=>ok(o.result)});
async function idb(mode,f){const d=await db();try{return await new Promise((ok,no)=>{const t=d.transaction('s',mode),q=f(t.objectStore('s'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(new Err('LOCAL'))})}finally{d.close()}}
const iget=k=>idb('readonly',s=>s.get(k)),iput=(k,v)=>idb('readwrite',s=>s.put(v,k)),idel=k=>idb('readwrite',s=>s.delete(k));
// ---------- 이 휴대폰의 기록. 친구 마을 구경이나 테마 미리 보기에 흔들리지 않게 저장된 것을 읽습니다 ----------
const KS=['books','cfg','logs','covers','friends'],raw=()=>KS.map(k=>localStorage.getItem(k)||'').join('\n');
function local(){const c={...(ls.get('cfg')||{})};delete c.wxr;return{books:(ls.get('books')||[]).filter(b=>b&&b.title),cfg:c,logs:ls.get('logs')||[],covers:ls.get('covers')||{},friends:ls.get('friends')||[]}}
const EMPTY=()=>({books:[],cfg:{...JSON.parse(JSON.stringify(BASE)),help:1},logs:[],covers:{},friends:[]});
// 휴대폰 기록을 바꿉니다. 화면 속 값도 함께 바꿔, 새로 열리기 전에 옛 기록이 다시 저장되지 않게 합니다
function put(n){const c={...n.cfg},w=(ls.get('cfg')||{}).wxr;if(w)c.wxr=w;const v={books:n.books,cfg:c,logs:n.logs,covers:n.covers,friends:n.friends};if(!bkWrite(v))throw new Err('FULL');({books,cfg,logs,covers,friends}=JSON.parse(JSON.stringify(v)));cfg={...JSON.parse(JSON.stringify(BASE)),...cfg}}
// ---------- 로그인 표 ----------
function keepMe(j){me={uid:j.localId||j.user_id,email:j.email||me?.email||'',rt:j.refreshToken||j.refresh_token};tok=j.idToken||j.id_token;tokEnd=Date.now()+(+(j.expiresIn||j.expires_in)||3600)*1000-120000;ls.set('cloud',me)}
async function token(){if(tok&&Date.now()<tokEnd)return tok;const uid=me.uid;try{const j=await call('https://securetoken.googleapis.com/v1/token?key='+CLOUD.key,{grant_type:'refresh_token',refresh_token:me.rt});if(!me||me.uid!==uid)throw new Err('GONE');keepMe(j);return tok}
catch(e){if(/TOKEN_EXPIRED|USER_NOT_FOUND|USER_DISABLED|INVALID_REFRESH_TOKEN|INVALID_GRANT/.test(e.code)&&me?.uid===uid){drop();throw new Err('AGAIN')}throw e}}
function drop(){me=null;tok='';tokEnd=0;last='';savedAt=0;ls.set('cloud',null)}
// ---------- 서버 ----------
const int=v=>({integerValue:String(v)}),num1=f=>f?+(f.integerValue||0):0,name=(u,x)=>`${DOCS}/users/${u}${x?'/data/'+x:''}`;
async function head(){try{const d=await call(`${FS}/users/${me.uid}`,undefined,await token()),f=d.fields||{};return{ut:d.updateTime,v:num1(f.v),rev:num1(f.rev),m:num1(f.m),p:num1(f.p),pr:num1(f.pr)}}catch(e){if(e.status===404)return null;throw e}}
async function down(h){const ids=[...Array(h.m).keys()].map(i=>'m'+i).concat([...Array(h.p).keys()].map(i=>'p'+i)),got={};
// 한 번에 너무 크게 받지 않도록 여덟 조각씩
for(let i=0;i<ids.length;i+=8)for(const x of await call(FS+':batchGet',{documents:ids.slice(i,i+8).map(k=>name(me.uid,k))},await token()))if(x.found)got[x.found.name.split('/').pop()]=x.found.fields;
// 받는 사이 다른 기기가 새로 올렸으면 조각의 번호가 어긋납니다. 섞인 기록은 쓰지 않습니다
const join=(c,n,rev)=>{let t='';for(let i=0;i<n;i++){const f=got[c+i];if(!f||num1(f.r)!==rev)throw new Err('MOVED');t+=f.t.stringValue}return t};return unpack(join('m',h.m,h.rev),join('p',h.p,h.pr))}
// 한 번에 모두 올리거나 하나도 올리지 않습니다. h가 그 사이 바뀌었으면 서버가 거절합니다
async function up(o,h,base){const {m,p}=pack(o),rev=(h?h.rev:0)+1,A=cut(m),same=h&&base&&pack(base).p===p,B=same?null:p?cut(p):[],pr=same?h.pr:rev,np=same?h.p:B.length,w=[{update:{name:name(me.uid),fields:{v:int(1),rev:int(rev),m:int(A.length),p:int(np),pr:int(pr),n:int(o.books.length),at:{timestampValue:new Date().toISOString()}}},currentDocument:h?{updateTime:h.ut}:{exists:false}}];
if(A.length>100||np>100)throw new Err('BIG');
const set=(c,l,was)=>{l.forEach((t,i)=>w.push({update:{name:name(me.uid,c+i),fields:{t:{stringValue:t},r:int(rev)}}}));for(let i=l.length;i<was;i++)w.push({delete:name(me.uid,c+i)})};set('m',A,h?h.m:0);if(B)set('p',B,h?h.p:0);
if(new Blob([JSON.stringify(w)]).size>95e5)throw new Err('BIG');
const j=await call(FS+':commit',{writes:w},await token());return j.writeResults[0].updateTime}
// ---------- 맞추기 ----------
// 서버를 받아 합친 뒤 화면을 바꿔야 하면 하던 일이 없을 때까지 기다립니다
const quiet=now=>!visit&&!filmBusy()&&(now||calm()&&Date.now()-touch>20000);
const filmBusy=()=>{try{return!!filmOn}catch(e){return false}};
async function once(o){const uid=me.uid,h=await head();looked=Date.now();if(h&&h.v>1)throw new Err('NEW');
let base=await iget('base:'+uid),L=local();const r0=raw(),own=ls.get('cloudown');
// 휴대폰 기록이 통째로 비었으면(브라우저가 지웠을 때) 지운 것으로 보지 않습니다. 서버 기록을 되살립니다
if(base&&!L.books.length&&base.o.books.length>1)base=null;
// 서버에서만 사라졌으면 휴대폰 기록을 다시 올립니다
if(!h&&base)base=null;
if(h&&base&&base.ut===h.ut){if(!eq(base.o,L)){const ut=await up(L,h,base.o);await iput('base:'+uid,{ut,o:L})}last=r0;return done()}
if(!h){const ut=await up(L,null,null);await iput('base:'+uid,{ut,o:L});ls.set('cloudown',uid);last=r0;return done()}
const R=await down(h);let M;
if(base)M=merge(base.o,L,R);else if(!L.books.length)M=R;else if(own===uid)M=merge({books:[],cfg:{},logs:[],covers:{},friends:[]},L,R);
else{if(!o.join){const e=new Err('ASK');e.n=[L.books.length,R.books.length];throw e}const d=bkRead('BMF1.'+hash(JSON.stringify(R))+'\n'+JSON.stringify(R)),n=bkAdd(d);M={books:n.books,cfg:n.cfg,logs:n.logs,covers:n.covers,friends:n.friends};delete M.cfg.wxr}
if(eq(M,L)){await iput('base:'+uid,{ut:h.ut,o:R});ls.set('cloudown',uid);if(!eq(M,R)){const ut=await up(M,h,R);await iput('base:'+uid,{ut,o:M})}last=r0;return done()}
if(!quiet(o.now)){pend=true;return}
if(raw()!==r0)return once(o);
// 바꾸기 전 기록은 '되돌리기 전 기록으로 돌아가기'에 남깁니다
if(L.books.length)await bkSafe(bkText());if(raw()!==r0||!me||me.uid!==uid)return me?once(o):undefined;
// 휴대폰부터 바꾸고 base를 나중에 적습니다. 거꾸로 하다 끊기면 서버에서 온 책을 지운 것으로 오해합니다
put(M);await iput('base:'+uid,{ut:h.ut,o:R});ls.set('cloudown',uid);if(o.now)try{sessionStorage.setItem('cloudmsg',`책 ${M.books.length}권을 불러왔어요.`)}catch(e){}location.reload();return new Promise(()=>{})}
function done(){fail='';pend=false;savedAt=Date.now();window.cloudOK=true;bkMark()}
// 한 번에 하나만. 겹치거나 다른 기기와 부딪치면 다시 봅니다
function sync(o={}){if(!me)return Promise.resolve();if(busy)return o.now?busy.catch(()=>{}).then(()=>sync(o)):busy;
return busy=(async()=>{try{for(let i=0;;i++)try{await once(o);break}catch(e){if(i<3&&(e.code==='MOVED'||e.code==='FAILED_PRECONDITION'||e.code==='ALREADY_EXISTS'||e.code==='ABORTED'))continue;throw e}waitT=0}
catch(e){fail=e.code||'SERVER';waitT=Math.min(3600000,(waitT||15000)*2);if(o.now)throw e}finally{busy=null;view()}})()}
let next=0;
function tick(){if(!me||busy||document.hidden||fail==='ASK')return;if(waitT&&Date.now()<next)return;const ch=raw()!==last;if(ch&&savedAt)window.cloudOK=false;// 무료 한도를 아끼려고 바뀐 것은 1분에 한 번까지만 올립니다. 화면을 떠날 때는 바로 올립니다
if(ch&&Date.now()-savedAt>60000||pend||Date.now()-looked>300000)sync().then(()=>{next=Date.now()+waitT})}
// ---------- 화면: 서재 > 기록 관리 > 로그인 ----------
const SAY={OFFLINE:'인터넷에 연결되지 않았어요.',EMAIL_EXISTS:'이미 있는 계정이에요. 로그인을 눌러 주세요.',INVALID_LOGIN_CREDENTIALS:'이메일이나 비밀번호가 맞지 않아요.',EMAIL_NOT_FOUND:'이메일이나 비밀번호가 맞지 않아요.',INVALID_PASSWORD:'이메일이나 비밀번호가 맞지 않아요.',INVALID_EMAIL:'이메일 주소를 다시 확인해 주세요.',MISSING_EMAIL:'이메일을 적어 주세요.',MISSING_PASSWORD:'비밀번호를 적어 주세요.',WEAK_PASSWORD:'비밀번호는 여덟 글자가 넘어야 해요.',PASSWORD_DOES_NOT_MEET_REQUIREMENTS:'더 긴 비밀번호로 정해 주세요.',TOO_MANY_ATTEMPTS_TRY_LATER:'여러 번 틀려서 잠시 막혔어요. 조금 뒤 다시 해 주세요.',USER_DISABLED:'지금은 쓸 수 없는 계정이에요.',ASK:'아직 저장되지 않았어요. 눌러서 마저 저장해 주세요.',AGAIN:'다시 로그인해 주세요. 기록은 휴대폰에 그대로 있어요.',FULL:'휴대폰의 저장 공간이 모자라요. 기록은 원래 그대로예요.',BIG:'표지 사진이 너무 많아 서버에 담지 못했어요. 기록은 휴대폰에 그대로 있어요.',NEW:'새 버전에서 저장한 기록이에요. 책마을을 완전히 껐다 켜 주세요.',LOCAL:'이 브라우저에서는 서버에 저장할 수 없어요.',RESOURCE_EXHAUSTED:'오늘 쓸 수 있는 서버 양을 다 썼어요. 내일 저절로 저장돼요.'},say=e=>SAY[e.code]||'서버에 연결하지 못했어요. 잠시 뒤 다시 해 주세요.';
const box=el('details','');box.id='clbox';box.innerHTML='<summary><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/></svg><span>로그인<small id="clst"></small></span></summary>'
+'<form id="clin"><p><small>로그인하면 기록이 서버에도 저장돼서, 휴대폰을 바꿔도 이어서 쓸 수 있어요.</small></p><input id="clem" type="email" autocomplete="username" autocapitalize="none" placeholder="이메일" aria-label="이메일"><input id="clpw" type="password" autocomplete="current-password" placeholder="비밀번호 (8글자 이상)" aria-label="비밀번호"><button class="wide go">로그인</button><button id="clup" type="button" class="wide">계정 만들기</button><button id="clfg" type="button" class="wide">비밀번호를 잊었어요</button><p><small>이메일과 비밀번호는 구글의 미국 서버에서, 책 기록은 구글의 서울 서버에서 보관해요.</small></p></form>'
+'<div id="clask" hidden><p id="claskt"></p><button id="clyes" class="wide go"></button><button id="clno" class="wide">그만두기</button></div>'
+'<div id="clon" hidden><button id="clnow" class="wide">지금 저장하기</button><button id="clout" class="wide">로그아웃</button><button id="cldel" class="wide">계정 지우기</button><form id="cldl" hidden><p><small>서버의 기록과 계정이 지워지고 되돌릴 수 없어요. 이 휴대폰의 기록은 남아요.</small></p><input id="cldp" type="password" autocomplete="current-password" placeholder="비밀번호" aria-label="비밀번호 확인"><button class="wide">계정 지우기</button></form></div><p id="clmsg" aria-live="polite"></p>';
document.head.append(Object.assign(el('style',''),{textContent:'#clbox .wide{display:flex;align-items:center;justify-content:center;margin:0 0 10px;font-size:1rem}#clbox input{width:100%;box-sizing:border-box;margin:0 0 10px;font-size:16px}#clbox form,#clon,#clask{margin:0}#tools #clbox .go{background:var(--accent);color:#fff}#clbox summary small{overflow-wrap:anywhere}#clbox [hidden]{display:none!important}'}));
$('bkbox').before(box);
const msg=t=>{$('clmsg').textContent=t||''};let asking=null;
function view(){$('clin').hidden=!!me||!!asking;$('clon').hidden=!me||!!asking;$('clask').hidden=!asking;const t=!me?'기록을 서버에도 저장하기':fail?say({code:fail}):!window.cloudOK?me.email:`${me.email}, 저장됨`;$('clst').textContent=t}
function ask(t,yes){return new Promise(r=>{asking=1;$('claskt').textContent=t;$('clyes').textContent=yes;const end=v=>{asking=null;view();r(v)};$('clyes').onclick=()=>end(true);$('clno').onclick=()=>end(false);msg('');view()})}
let working=false;async function run(f){if(working)return;working=true;bkBusy=true;for(const b of box.querySelectorAll('button'))if(!['clyes','clno'].includes(b.id))b.disabled=true;try{await f()}catch(e){msg(say(e))}finally{working=false;bkBusy=false;for(const b of box.querySelectorAll('button'))b.disabled=false;view()}}
// 휴대폰과 계정에 서로 다른 기록이 있으면 합칠지 물어봅니다. 그만두면 로그인하지 않은 것으로 돌립니다
async function full(){try{await sync({now:true})}catch(e){if(e.code!=='ASK')throw e;
if(!await ask(`이 휴대폰의 책 ${e.n[0]}권과 계정에 저장된 책 ${e.n[1]}권을 합칠까요? 겹치는 책은 하나로 두고, 지워지는 책은 없어요.`,'합치기')){drop();fail='';return false}
await sync({now:true,join:true})}return true}
async function enter(what){const email=$('clem').value.trim(),password=$('clpw').value;if(!email)throw new Err('MISSING_EMAIL');if(!password)throw new Err('MISSING_PASSWORD');if(what==='signUp'&&password.length<8)throw new Err('WEAK_PASSWORD');msg('잠시만요');
const j=await acct(what,{email,password,returnSecureToken:true}),own=ls.get('cloudown');$('clpw').value='';
// 다른 계정의 기록이 휴대폰에 있으면 섞지 않습니다. 따로 넣어 두고 이 계정의 마을을 엽니다
const n=local().books.length,other=own&&own!==j.localId;
if(other){if(!await ask(`이 휴대폰에는 다른 계정의 책 ${n}권이 있어요. 따로 보관해 두고 이 계정의 마을을 열까요? 그 계정으로 다시 로그인하면 돌아와요.`,'이 계정의 마을 열기'))return msg('');
await iput('stash:'+own,local());const mine=await iget('stash:'+j.localId);put(mine||EMPTY());ls.set('cloudown',j.localId)}
keepMe(j);$('clem').value='';fail='';
try{if(!await full())return msg('')}catch(e){if(other)location.reload();throw e}
if(other){try{sessionStorage.setItem('cloudmsg','이 계정의 마을을 열었어요.')}catch(e){}return location.reload()}
msg(`책 ${local().books.length}권을 서버에 저장했어요. 이제 저절로 저장돼요.`)}
$('clin').onsubmit=e=>{e.preventDefault();run(()=>enter('signInWithPassword'))};$('clup').onclick=()=>run(()=>enter('signUp'));
$('clfg').onclick=()=>run(async()=>{const email=$('clem').value.trim();if(!email)throw new Err('MISSING_EMAIL');try{await acct('sendOobCode',{requestType:'PASSWORD_RESET',email})}catch(e){if(e.code!=='EMAIL_NOT_FOUND')throw e}msg('비밀번호를 바꾸는 메일을 보냈어요. 안 보이면 스팸함도 확인해 주세요.')});
$('clnow').onclick=()=>run(async()=>{fail='';if(await full())msg('저장했어요.');else msg('')});
$('clout').onclick=()=>run(async()=>{try{await sync({now:true})}catch(e){if(!await ask('마지막에 바뀐 기록을 서버에 저장하지 못했어요. 휴대폰에는 남아 있어요. 그래도 로그아웃할까요?','로그아웃'))return}drop();window.cloudOK=false;fail='';bkMark();msg('로그아웃했어요. 기록은 이 휴대폰에 그대로 있어요.')});
$('cldel').onclick=()=>{$('cldl').hidden=!$('cldl').hidden};
$('cldl').onsubmit=e=>{e.preventDefault();run(async()=>{const password=$('cldp').value;if(!password)throw new Err('MISSING_PASSWORD');const j=await acct('signInWithPassword',{email:me.email,password,returnSecureToken:true});if(busy)await busy;keepMe(j);const uid=me.uid,h=await head();
if(h)await call(FS+':commit',{writes:[...Array(h.m).keys()].map(i=>'m'+i).concat([...Array(h.p).keys()].map(i=>'p'+i),'').map(x=>({delete:name(uid,x)}))},await token());
await acct('delete',{idToken:tok});drop();ls.set('cloudown',null);window.cloudOK=false;for(const k of['base:','stash:'])try{await idel(k+uid)}catch(e){}$('cldp').value='';$('cldl').hidden=true;bkMark();msg('계정과 서버의 기록을 지웠어요. 이 휴대폰의 기록은 그대로 있어요.')})};
for(const k of['pointerdown','keydown'])addEventListener(k,()=>{touch=Date.now()},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(me&&!busy&&raw()!==last&&fail!=='ASK')sync()}else{touch=0;looked=0;tick()}});
addEventListener('online',()=>{waitT=0;tick()});setInterval(tick,15000);view();
try{const t=sessionStorage.getItem('cloudmsg');if(t){sessionStorage.removeItem('cloudmsg');tab('서재');box.open=true;msg(t);setTimeout(()=>box.scrollIntoView({block:'center'}),600)}}catch(e){}
setTimeout(tick,2500)})();
