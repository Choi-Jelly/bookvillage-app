// 로그인과 서버 저장 (Firebase 로그인과 Firestore를 REST로 바로 부릅니다. 따로 받는 도구가 없습니다)
// 원칙
// - 로그인은 고르는 것이다. 처음 열 때 여는 그림 위에서 한 번 묻고(2026-12-30 요청), 게스트로 시작하면 다시 묻지 않는다. 게스트는 서재에서 언제든 이메일을 연동한다.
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
// 자물쇠(pb)는 살아남은 감상이 있던 쪽을 따릅니다. 다른 기기의 자물쇠가 섞여 잠근 글이 열리면 안 됩니다
const book1=(x,y,z)=>{const o=val(x,y,z);if((y.memo||'')!==(z.memo||'')){const w=(o.memo||'')===(y.memo||'')?y:z;if(w.pb===undefined)delete o.pb;else o.pb=w.pb}return o};
return copy({books:rows(b.books,l.books,r.books,bookKey,book1),cfg:c,logs:rows(b.logs,l.logs,r.logs,x=>x.d+'|'+x.t,(x,y,z)=>({...y,m:Math.min(1440,add(x,y,z,'m')),p:Math.min(9999,add(x,y,z,'p'))})),covers:val(b.covers,l.covers,r.covers)||{},friends:rows(b.friends,l.friends,r.friends,x=>String(x&&(x.id||x.name))).slice(0,20)})}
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
async function call(url,body,auth){let r;try{r=await fetch(url,{method:body===undefined?'GET':'POST',headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(auth?{Authorization:'Bearer '+auth}:{}),...(url.includes('sendOobCode')?{'X-Firebase-Locale':LANG==='zh'?'zh-CN':LANG}:{})},body:body===undefined?undefined:JSON.stringify(body)})}catch(e){throw new Err('OFFLINE',0)}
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
put(M);await iput('base:'+uid,{ut:h.ut,o:R});ls.set('cloudown',uid);if(o.now&&!start)try{sessionStorage.setItem('cloudmsg',`책 ${M.books.length}권을 불러왔어요.`)}catch(e){}location.reload();return new Promise(()=>{})}
function done(){setTimeout(()=>publish(),0);fail='';pend=false;savedAt=Date.now();window.cloudOK=true;bkMark()}
// 한 번에 하나만. 겹치거나 다른 기기와 부딪치면 다시 봅니다
function sync(o={}){if(!me)return Promise.resolve();if(busy)return o.now?busy.catch(()=>{}).then(()=>sync(o)):busy;
return busy=(async()=>{try{for(let i=0;;i++)try{await once(o);break}catch(e){if(i<3&&(e.code==='MOVED'||e.code==='FAILED_PRECONDITION'||e.code==='ALREADY_EXISTS'||e.code==='ABORTED'))continue;throw e}waitT=0}
catch(e){fail=e.code||'SERVER';waitT=Math.min(3600000,(waitT||15000)*2);if(o.now)throw e}finally{busy=null;view()}})()}
let next=0;
function tick(){if(!me||busy||document.hidden||fail==='ASK')return;if(waitT&&Date.now()<next)return;const ch=raw()!==last;if(ch&&savedAt)window.cloudOK=false;// 무료 한도를 아끼려고 바뀐 것은 1분에 한 번까지만 올립니다. 화면을 떠날 때는 바로 올립니다
if(ch&&Date.now()-savedAt>60000||pend||Date.now()-looked>300000)sync().then(()=>{next=Date.now()+waitT})}
// ---------- 화면: 서재 > 기록 관리 > 로그인 ----------
const SAY={OFFLINE:'인터넷에 연결되지 않았어요.',EMAIL_EXISTS:'이미 있는 계정이에요. 로그인을 눌러 주세요.',INVALID_LOGIN_CREDENTIALS:'이메일이나 비밀번호가 맞지 않아요.',EMAIL_NOT_FOUND:'이메일이나 비밀번호가 맞지 않아요.',INVALID_PASSWORD:'이메일이나 비밀번호가 맞지 않아요.',INVALID_EMAIL:'이메일 주소를 다시 확인해 주세요.',MISSING_EMAIL:'이메일을 적어 주세요.',MISSING_PASSWORD:'비밀번호를 적어 주세요.',WEAK_PASSWORD:'비밀번호는 여덟 글자가 넘어야 해요.',PASSWORD_DOES_NOT_MEET_REQUIREMENTS:'더 긴 비밀번호로 정해 주세요.',TOO_MANY_ATTEMPTS_TRY_LATER:'여러 번 틀려서 잠시 막혔어요. 조금 뒤 다시 해 주세요.',USER_DISABLED:'지금은 쓸 수 없는 계정이에요.',ASK:'아직 저장되지 않았어요. 눌러서 마저 저장해 주세요.',AGAIN:'다시 로그인해 주세요. 기록은 휴대폰에 그대로 있어요.',FULL:'휴대폰의 저장 공간이 모자라요. 기록은 원래 그대로예요.',BIG:'표지 사진이 너무 많아 서버에 담지 못했어요. 기록은 휴대폰에 그대로 있어요.',NEW:'새 버전에서 저장한 기록이에요. 책마을을 완전히 껐다 켜 주세요.',LOCAL:'이 브라우저에서는 서버에 저장할 수 없어요.',NOVILLAGE:'그런 코드의 마을이 없어요. 친구가 공유를 그만두었을 수도 있어요.',MYSELF:'내 코드예요. 친구의 코드를 적어 주세요.',FULLFR:'친구는 스무 명까지예요. 한 명을 지우고 다시 해 주세요.',RESOURCE_EXHAUSTED:'오늘 쓸 수 있는 서버 양을 다 썼어요. 내일 저절로 저장돼요.'},say=e=>SAY[e.code]||'서버에 연결하지 못했어요. 잠시 뒤 다시 해 주세요.';
const box=el('details','');box.id='clbox';box.innerHTML='<summary><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/></svg><span><span id="cltt"></span><small id="clst"></small></span></summary>'
+'<form id="clin"><p><small>이메일을 연동하면 지금 기록이 그대로 서버에도 저장돼서, 휴대폰을 바꿔도 이어서 쓸 수 있어요.</small></p><input id="clem" type="email" autocomplete="username" autocapitalize="none" placeholder="이메일" aria-label="이메일"><input id="clpw" type="password" autocomplete="current-password" placeholder="비밀번호 (8글자 이상)" aria-label="비밀번호"><button id="clgo" class="wide go">로그인</button><button id="clup" type="button" class="wide">계정 만들기</button><button id="clfg" type="button" class="wide">비밀번호를 잊었어요</button><p><small>이메일과 비밀번호는 구글의 미국 서버에서, 책 기록은 구글의 서울 서버에서 보관해요.</small></p>'+(HELPMAIL?`<p><small>계정은 만 14세부터 만들 수 있어요.</small> <small><a href="${PRIVACY}" target="_blank" rel="noopener">개인정보 처리방침</a></small></p>`:'')+'</form>'
+'<div id="clask" hidden><p id="claskt"></p><button id="clyes" class="wide go"></button><button id="clno" class="wide">그만두기</button></div>'
+'<div id="clon" hidden><button id="clnow" class="wide">지금 저장하기</button><button id="clout" class="wide">로그아웃</button><button id="cldel" class="wide">계정 지우기</button><form id="cldl" hidden><p><small>서버의 기록과 계정이 지워지고 되돌릴 수 없어요. 이 휴대폰의 기록은 남아요.</small></p><input id="cldp" type="password" autocomplete="current-password" placeholder="비밀번호" aria-label="비밀번호 확인"><button class="wide">계정 지우기</button></form></div><p id="clmsg" aria-live="polite"></p>';
document.head.append(Object.assign(el('style',''),{textContent:'#clbox .wide{display:flex;align-items:center;justify-content:center;margin:0 0 10px;font-size:1rem}#clbox input{width:100%;box-sizing:border-box;margin:0 0 10px;font-size:16px}#clbox form,#clon,#clask{margin:0}#tools #clbox .go{background:var(--accent);color:#fff}#clbox summary small{overflow-wrap:anywhere}#clbox [hidden],#clstart [hidden]{display:none!important}'
+'#clstart{position:fixed;inset:0;z-index:1000;display:flex;overflow:auto;padding:200px 20px calc(84px + env(safe-area-inset-bottom,0px));transition:opacity .5s}#clstart.bye{opacity:0;pointer-events:none}#clstart>div{width:100%;max-width:380px;margin:auto auto 0;padding:18px;box-sizing:border-box;border-radius:22px;background:var(--bg);box-shadow:0 10px 34px rgba(10,30,26,.28)}#clstart form{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:10px}#clstart form>*{grid-column:1/-1;margin:0}#clstart #clgo,#clstart #clup{grid-column:auto}#clstart input{box-sizing:border-box;width:100%;font-size:16px;margin:0}#clstart button{margin:0;min-height:48px;font-size:1rem}#clstart #clgo,#clstart #clyes,#clstart #clmail{background:var(--accent);color:#fff}#clstart>div>button{width:100%;min-height:54px;font-weight:700}#clstart>div>#clmail{margin-bottom:10px}#clstart #clfg,#clstart #clback{border:0;background:none;color:var(--sub);min-height:44px}#clstart #clback{width:100%}#clstart form p{font-size:.86rem}#clstart #clin>p:first-child{display:none}#clstart #clask{display:grid;gap:10px}#clstart p{margin:0;line-height:1.5}#clstart #clmsg{text-align:center}#clstart #clmsg:not(:empty){margin-top:8px}'}));
$('bkbox').before(box);
let start=null,frOn=false;const msg=t=>{$('clmsg').textContent=t||''};let asking=null;
function view(){$('clin').hidden=!!me||!!asking;$('clon').hidden=!me||!!asking;$('clask').hidden=!asking;$('cltt').textContent=me?'내 계정':'이메일 연동';const t=!me?'지금은 게스트예요. 기록은 이 휴대폰에만 있어요':fail?say({code:fail}):!window.cloudOK?me.email:`${me.email}, 저장됨`;$('clst').textContent=t;if(frOn)frView()}
function ask(t,yes){return new Promise(r=>{asking=1;$('claskt').textContent=t;$('clyes').textContent=yes;const end=v=>{asking=null;view();r(v)};$('clyes').onclick=()=>end(true);$('clno').onclick=()=>end(false);msg('');view()})}
const all=()=>document.querySelectorAll('#clbox button,#clstart button,#frme button');let working=false;async function run(f){if(working)return;working=true;bkBusy=true;for(const b of all())if(!['clyes','clno'].includes(b.id))b.disabled=true;try{await f()}catch(e){msg(say(e))}finally{working=false;bkBusy=false;for(const b of all())b.disabled=false;view();if(start&&me&&!asking)start()}}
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
if(other){if(!start)try{sessionStorage.setItem('cloudmsg','이 계정의 마을을 열었어요.')}catch(e){}return location.reload()}
msg(`책 ${local().books.length}권을 서버에 저장했어요. 이제 저절로 저장돼요.`)}
$('clin').onsubmit=e=>{e.preventDefault();run(()=>enter('signInWithPassword'))};$('clup').onclick=()=>run(()=>enter('signUp'));
$('clfg').onclick=()=>run(async()=>{const email=$('clem').value.trim();if(!email)throw new Err('MISSING_EMAIL');try{await acct('sendOobCode',{requestType:'PASSWORD_RESET',email})}catch(e){if(e.code!=='EMAIL_NOT_FOUND')throw e}msg('비밀번호를 바꾸는 메일을 보냈어요. 안 보이면 스팸함도 확인해 주세요.')});
$('clnow').onclick=()=>run(async()=>{fail='';if(await full())msg('저장했어요.');else msg('')});
$('clout').onclick=()=>run(async()=>{try{await sync({now:true})}catch(e){if(!await ask('마지막에 바뀐 기록을 서버에 저장하지 못했어요. 휴대폰에는 남아 있어요. 그래도 로그아웃할까요?','로그아웃'))return}drop();window.cloudOK=false;fail='';bkMark();msg('로그아웃했어요. 기록은 이 휴대폰에 그대로 있어요.')});
$('cldel').onclick=()=>{$('cldl').hidden=!$('cldl').hidden};
$('cldl').onsubmit=e=>{e.preventDefault();run(async()=>{const password=$('cldp').value;if(!password)throw new Err('MISSING_PASSWORD');const j=await acct('signInWithPassword',{email:me.email,password,returnSecureToken:true});if(busy)await busy;keepMe(j);const uid=me.uid,h=await head();
if(h)await call(FS+':commit',{writes:[...Array(h.m).keys()].map(i=>'m'+i).concat([...Array(h.p).keys()].map(i=>'p'+i),'').map(x=>({delete:name(uid,x)}))},await token());
const st=[];for(const f of friends)if(/^[A-Z2-9]{6}$/.test(f.id||'')){st.push({delete:stName(f.id,uid)});try{for(const x of await call(`${FS}/villages/${f.id}:runQuery`,{structuredQuery:{from:[{collectionId:'memo'}],where:{fieldFilter:{field:{fieldPath:'u'},op:'EQUAL',value:{stringValue:uid}}}}},await token()))if(x.document)st.push({delete:x.document.name})}catch(e){}}if(st.length)await call(FS+':commit',{writes:st},await token()).catch(()=>{});await unshare().catch(()=>{});await acct('delete',{idToken:tok});drop();ls.set('cloudown',null);window.cloudOK=false;for(const k of['base:','stash:'])try{await idel(k+uid)}catch(e){}$('cldp').value='';$('cldl').hidden=true;bkMark();msg('계정과 서버의 기록을 지웠어요. 이 휴대폰의 기록은 그대로 있어요.')})};
for(const k of['pointerdown','keydown'])addEventListener(k,()=>{touch=Date.now()},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(me&&!busy&&raw()!==last&&fail!=='ASK')sync()}else{touch=0;looked=0;tick()}});
addEventListener('online',()=>{waitT=0;tick()});setInterval(tick,15000);view();
try{const t=sessionStorage.getItem('cloudmsg');if(t){sessionStorage.removeItem('cloudmsg');tab('서재');shelfTab('관리');box.open=true;msg(t);setTimeout(()=>box.scrollIntoView({block:'center'}),600)}}catch(e){}
// ---------- 친구 코드: 여섯 글자로 서로의 마을에 갑니다 ----------
// villages/{코드}에 초대 글(BM2)을 올려 두고 마을이 바뀌면 다시 올립니다. 코드를 아는 사람은 로그인하지 않아도 볼 수 있고, 목록으로는 볼 수 없습니다
// 내 코드는 cfg.fc {c: 코드, u: 계정}. 책 제목은 늘 보이고, 감상(b.pb)과 문장(q.pb)은 1인 것만, 곧 잠그지 않은 것만 올립니다. 친구에게는 {id: 코드}만 저장합니다
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',HOME='https://choi-jelly.github.io/bookvillage-app/',myc=()=>visit?mine:cfg,fc=()=>{const f=me&&myc().fc;return f&&f.u===me.uid&&/^[A-Z2-9]{6}$/.test(f.c)?f:null};
const vname=c=>`${DOCS}/villages/${c}`,vdoc=({t,m})=>({o:{stringValue:me.uid},t:{stringValue:t},...(m?{m:{stringValue:m}}:{}),at:{timestampValue:new Date().toISOString()}}),still0=()=>!visit&&!tryT&&!mode;
const newCode=()=>[...crypto.getRandomValues(new Uint32Array(6))].map(n=>ABC[n%ABC.length]).join(''),packed=async()=>({t:'BM2.'+await pack2(true,false),m:reviews()});
// 잠그지 않은 감상과 문장은 초대 글에 넣지 않고 서버의 따로 둔 칸(m)에만 올립니다. {책 열쇠: [별점, 감상, [[문장, 쪽, 내 생각]], [벽 묶음, 스티커]]}. 잠근 글은 서버의 이 자리에 아예 가지 않습니다. 문서 하나의 한도(1MB)를 넘지 않게 최근 책부터 담습니다
const mkey=b=>{const k=cloudLib.bookKey(b);return hash(k).toString(36)+hash(k+'|메모').toString(36)};
// 오늘(없으면 어제) 읽은 책 한 권: [날짜, 제목, 다 읽었는지]. 친구 탭의 한 줄 소식에만 쓰고, 같은 칸(m)의 'now'에 둡니다. cfg.fa가 0이면 올리지 않습니다
function nowOut(){if(cfg.fa===0)return null;const t=dNum(today());for(const n of[t,t-1]){const d=dStr(n),f=books.filter(b=>(b.status||'완독')==='완독'&&b.end===d).pop(),l=logs.filter(x=>x.d===d&&(x.m||x.p)).pop();if(f)return[d,f.title.slice(0,60),1];if(l)return[d,l.t.slice(0,60),0]}return null}
function reviews(){const o={},te=new TextEncoder(),Q=new Map();for(const q of cfg.quotes||[])if(q.pb===1&&q.text){const k=norm(q.book||'');Q.set(k,[...Q.get(k)||[],[q.text,q.p||'',q.my||'']])}let n=0;for(const b of [...books].reverse()){if((b.status||'완독')==='읽고 싶음')continue;const on=b.pb===1&&b.memo,qs=Q.get(norm(b.title.slice(0,60)))||[],w=wallOut(b);if(!on&&!qs.length&&!w)continue;const v=[on?+b.star||0:0,on?String(b.memo):'',qs,...(w?[w]:[])];n+=te.encode(JSON.stringify(v)).length+20;if(n>6e5)break;o[mkey(b)]=v}const nw=nowOut();if(nw)o.now=nw;return Object.keys(o).length?JSON.stringify(o):''}
// 구경 갈 마을의 감상. 마을을 받을 때 담아 두고 도착하면 책에 붙입니다
let rvAt='',rv={};const rvPut=()=>{if(!visit||!stAt||rvAt!==stAt)return;const Q=[];for(const b of visit.books||[]){if(b.anon)continue;const v=rv[mkey(b)];if(!Array.isArray(v))continue;b.star=Math.max(0,Math.min(5,+v[0]||0))||'';b.memo=String(v[1]||'').slice(0,5000);if(Array.isArray(v[3])){if(wpOK(v[3][0]))b.wp=v[3][0];b.stk=stkOK(v[3][1])}for(const q of Array.isArray(v[2])?v[2].slice(0,100):[])if(q&&q[0])Q.push({text:String(q[0]).slice(0,500),p:String(q[1]||'').slice(0,5),my:String(q[2]||'').slice(0,500),book:b.title.slice(0,60)})}cfg.quotes=Q};
async function makeCode(){if(!still0())throw new Err('SERVER');for(let i=0;;i++){const c=newCode(),f={c,u:me.uid},t=await packed();try{await call(FS+':commit',{writes:[{update:{name:vname(c),fields:vdoc(t)},currentDocument:{exists:false}}]},await token())}catch(e){if(i<4&&/ALREADY_EXISTS|FAILED_PRECONDITION/.test(e.code))continue;throw e}cfg.fc=f;keep();ls.set('fcpub',hash(c+t.t+t.m));return}}
let pubAt=0;async function publish(now){const f=fc();if(!f||!still0()||!now&&Date.now()-pubAt<120000)return;pubAt=Date.now();const t=await packed(),h=hash(f.c+t.t+t.m);if(!now&&ls.get('fcpub')===h)return;try{await call(FS+':commit',{writes:[{update:{name:vname(f.c),fields:vdoc(t)}}]},await token());ls.set('fcpub',h)}catch(e){if(now)throw e}}
// 마을을 지우면 아래에 붙은 것을 지울 사람이 없어지므로 함께 지웁니다
async function under(c){const k=await token(),n=[];for(const x of['in','st','memo','no'])try{const d=await call(`${FS}/villages/${c}/${x}?pageSize=200`,undefined,k);n.push(...(d.documents||[]).map(o=>({delete:o.name})))}catch(e){if(e.status!==403)throw e}return n}
async function unshare(){const f=fc();if(!f)return;await call(FS+':commit',{writes:[...await under(f.c),{delete:vname(f.c)}]},await token());ls.set('stgot',null);ls.set('mmgot',null);delete myc().fc;keep();ls.set('fcpub',null)}
// 친구 마을 받기. 글 전체, 링크, 코드 어느 것을 붙여넣어도 됩니다
const findCode=t=>{t=String(t).toUpperCase();const m=t.match(/[#&?]F=([A-HJ-NP-Z2-9]{6})(?![A-Z0-9])/)||t.replace(/[\s-]/g,'').match(/^([A-HJ-NP-Z2-9]{6})$/)||t.match(/코드[^A-Z0-9]{0,4}([A-HJ-NP-Z2-9]{6})(?![A-Z0-9])/);return m?m[1]:''};
async function village(c){let d;try{d=await call(FS+'/villages/'+c)}catch(e){throw e.status===404?new Err('NOVILLAGE'):e}rvAt=c;try{rv=JSON.parse(d.fields.m?.stringValue||'{}')||{}}catch(e){rv={}}return readInvite(d.fields.t.stringValue)}
async function frAdd(c){const f=fc();if(f&&f.c===c)throw new Err('MYSELF');if(friends.length>19&&!friends.some(o=>o.id===c))throw new Err('FULLFR');const t=await village(c),r=addFriend(t,c);
// 나도 코드가 있으면 친구에게 알려, 친구 목록에도 내 마을이 생기게 합니다
if(f)token().then(k=>call(FS+':commit',{writes:[{update:{name:`${vname(c)}/in/${me.uid}`,fields:{c:{stringValue:f.c}}}}]},k)).catch(()=>{});return{...r,c:codeOf(t)}}
let frBusy=false;async function frDo(f){if(frBusy)return;frBusy=true;const m=$('fmsg2');m.textContent='잠시만요';try{const go=await f();m.textContent='';go()}catch(e){m.textContent=say(e)}finally{frBusy=false}}
window.frOpen=(f,choose)=>frDo(async()=>{const t=await village(f.id),r=addFriend(t,f.id);return()=>goFriend({...r,c:codeOf(t)},choose)});
const goOld=$('go').onclick;$('go').onclick=()=>{const v=$('code').value;if(!v.trim())return void($('fmsg2').textContent='친구 코드를 적어 주세요.');const c=/BM[12]\./.test(v)?'':findCode(v);if(!c&&/BM[12]\./.test(v))return goOld();if(!c)return void($('fmsg2').textContent='여섯 글자 친구 코드를 다시 확인해 주세요.');frDo(async()=>{const f=await frAdd(c);$('code').value='';return()=>goFriend(f)})};
$('code').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)$('go').click()});
// 나를 추가한 친구를 내 목록에도 넣습니다. 스무 명이 넘으면 있던 친구를 밀어내지 않습니다
let inAt=0;async function frIn(){const f=fc();if(!f||visit||Date.now()-inAt<60000)return;inAt=Date.now();try{const k=await token(),d=await call(`${FS}/villages/${f.c}/in?pageSize=20`,undefined,k);for(const x of d.documents||[]){const c=x.fields?.c?.stringValue||'';if(visit)return;if(/^[A-Z2-9]{6}$/.test(c)&&c!==f.c&&!friends.some(o=>o.id===c)){if(friends.length>19)return;try{addFriend(await village(c),c)}catch(e){if(e.code!=='NOVILLAGE')throw e}}await call(FS+':commit',{writes:[{delete:x.name}]},k)}}catch(e){}}
const fr=$('frme');fr.hidden=false;$('frold').open=false;$('code').placeholder='친구 코드 여섯 글자';
fr.innerHTML='<h2>내 친구 코드</h2><div id="frno"><p id="frnot"></p><button id="frmk" class="go"></button></div><div id="frok"><div class="frc"><b id="frcode"></b><button id="frsh" class="go">친구에게 보내기</button></div><p><small>친구는 책 제목과, 잠그지 않은 감상과 문장을 볼 수 있어요. 책 집에 들어가 메모도 남길 수 있어요.</small></p><label class="lkl"><input type="checkbox" id="frnw"> 오늘 읽은 책을 친구에게 알리기</label><button id="frx">그만 보여 주기</button></div><p id="frmsg" aria-live="polite"></p>';
document.head.append(Object.assign(el('style',''),{textContent:'#frme [hidden]{display:none!important}.fr>div{min-width:0}.fr nav{flex-wrap:wrap}.frc{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;margin:0 0 8px;border-radius:16px;background:var(--card)}.frc b{font-size:1.7rem;letter-spacing:.12em;font-variant-numeric:tabular-nums;user-select:all;-webkit-user-select:all}.frc button{margin:0;flex:none}#frx{border:0;background:none;color:var(--sub);padding:0;min-height:44px}'}));
function frView(){const f=fc();$('frno').hidden=!!f;$('frok').hidden=!f;$('frnot').textContent=me?'코드를 아는 사람은 내 마을을 구경할 수 있어요. 책 제목과, 잠그지 않은 감상과 문장이 보여요.':'이메일을 연동하면 코드가 생겨요. 친구 마을 구경은 게스트도 할 수 있어요.';$('frmk').textContent=me?'내 코드 만들기':'이메일 연동하기';if(f){$('frcode').textContent=f.c;$('frnw').checked=myc().fa!==0}}
const frRun=(f,ok)=>run(async()=>{$('frmsg').textContent='';try{await f();$('frmsg').textContent=ok||''}catch(e){$('frmsg').textContent=say(e)}});
$('frmk').onclick=()=>{if(me)return frRun(makeCode);tab('서재');shelfTab('관리');box.open=true;box.scrollIntoView({block:'start'})};
// 자물쇠를 바꾸면 서버의 것도 바로 고칩니다. 끊겨 있으면 다음에 저장할 때 고쳐집니다
window.frPub=()=>{publish(1).catch(()=>{})};
$('frnw').onchange=()=>{const c=myc();if($('frnw').checked)delete c.fa;else c.fa=0;if(visit){$('frnw').checked=myc().fa!==0;return}keep();frPub()};
$('frx').onclick=()=>{const x=$('frx');if(!isT(x,'정말 그만 보여 주기')){if(mmGot().l.length)$('frmsg').textContent='받은 메모와 스티커도 함께 지워져요.';x.textContent='정말 그만 보여 주기';setTimeout(()=>{x.textContent='그만 보여 주기'},4000);return}x.textContent='그만 보여 주기';frRun(unshare,'이제 이 코드로는 내 마을을 볼 수 없어요.')};
$('frsh').onclick=async()=>{const f=fc();if(!f)return;const text=`${LT(`${cfg.name}에 놀러 오세요!`)}\n${LT(`책마을 친구 코드: ${f.c}`)}\n${HOME}#f=${f.c}`;try{await navigator.share({text});return}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(text);$('frmsg').textContent='복사했어요. 카카오톡에 붙여넣어 보내세요.'}catch(e){$('frmsg').textContent=`친구에게 ${f.c}를 알려 주세요.`}};
frOn=true;frView();{const f=tab;tab=function(t){f(t);if(t==='친구'){frView();frIn()}}}
// 링크로 열면 여는 그림이 끝난 뒤 바로 그 마을로 갑니다
function frLink(){const c=findCode(location.hash);if(!c)return;if(document.getElementById('boot')||document.querySelector('dialog[open]')||TR||visit||BOOT){setTimeout(frLink,500);return}history.replaceState(null,'',location.pathname+location.search);tab('친구');frDo(async()=>{const f=await frAdd(c);return()=>goFriend(f)})}
addEventListener('hashchange',frLink);setTimeout(frLink,500);setTimeout(frIn,8000);
// ---------- 응원 스티커: 친구 마을에 정해진 그림 하나를 붙이고 옵니다 ----------
// villages/{코드}/st/{붙인 사람} {s: 그림 번호, c: 붙인 사람의 코드(없으면 빈 글), at}. 한 마을에 한 사람이 하나이고 다시 고르면 바뀝니다
// 글은 받지 않습니다(신고와 차단이 필요 없게). 이름도 보내지 않고, 내 친구 목록에 있는 코드일 때만 그 이름을 보여 줍니다. 차례를 바꾸면 이미 붙인 그림이 바뀌므로 뒤에만 더하고 규칙의 숫자도 고칩니다
const EYE='<circle cx="25" cy="31" r="2.4" fill="#3a2620"/><circle cx="39" cy="31" r="2.4" fill="#3a2620"/><path d="M27 37q5 5 10 0" fill="none" stroke="#3a2620" stroke-width="2.2" stroke-linecap="round"/>';
const STK=[['응원해요','<path d="M32 55C14 42 7 33 7 23.500a12.5 12.5 0 0 1 25-4 12.5 12.5 0 0 1 25 4C57 33 50 42 32 55z" fill="#e8604c"/><path d="M13 23q1-6 6-7" fill="none" stroke="#ffc9bd" stroke-width="3" stroke-linecap="round"/>'+EYE],
['최고예요','<path d="M32 6l7.6 16.2 17.7 2.2-13 12.2 3.3 17.500L32 45.500l-15.6 8.6 3.3-17.5-13-12.2 17.7-2.200z" fill="#f6bd3a" stroke="#f6bd3a" stroke-width="4" stroke-linejoin="round"/>'+EYE],
['마을이 예뻐요','<path d="M14 29h36v26H14z" fill="#fff1d6"/><path d="M42 11h6v12h-6z" fill="#a8553f"/><path d="M32 8L7 30h50z" fill="#d9634a" stroke="#d9634a" stroke-width="3" stroke-linejoin="round"/><path d="M27 55V43a5 5 0 0 1 10 0v12z" fill="#8a5a3c"/><path d="M17.5 35h7v7h-7zM39.5 35h7v7h-7z" fill="#7fc0dd"/><path d="M10 55q4-8 8 0zM46 55q4-8 8 0z" fill="#6fa655"/><path d="M8 55h48" stroke="#6fa655" stroke-width="4" stroke-linecap="round"/>'],
['많이 읽었네요','<path d="M10 43h42a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H10z" fill="#3f7f73"/><path d="M12 46h43v6H12z" fill="#fff6e2"/><path d="M14 30h38v12H14a4 4 0 0 1-4-4v-4a4 4 0 0 1 4-4z" fill="#e0a02f"/><path d="M15 33h37v6H15z" fill="#fff6e2"/><path d="M14 17h36a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4H14z" fill="#d9634a"/><path d="M14 20h36v6H14z" fill="#fff6e2"/><path d="M40 17h6v14l-3-3-3 3z" fill="#4c7fb8"/>'],
['쉬엄쉬엄 읽어요','<path d="M46 31h4a7 7 0 0 1 0 14h-6" fill="none" stroke="#5a92b0" stroke-width="4.5"/><path d="M10 26h38v13a14 14 0 0 1-14 14H24a14 14 0 0 1-14-14z" fill="#7db4cf"/><ellipse cx="29" cy="26" rx="19" ry="5" fill="#a5683d"/><path d="M8 56h42" stroke="#5a92b0" stroke-width="4" stroke-linecap="round"/><path d="M22 18q-4-4 0-8M34 18q-4-4 0-8" fill="none" stroke="#b9a596" stroke-width="3" stroke-linecap="round"/><path d="M24 42q5 5 10 0" fill="none" stroke="#2f5a70" stroke-width="2.2" stroke-linecap="round"/><circle cx="21" cy="38" r="2.2" fill="#2f5a70"/><circle cx="37" cy="38" r="2.2" fill="#2f5a70"/>'],
['또 올게요','<path d="M11 10l13 9h16l13-9v24c0 13-9 20-21 20s-21-7-21-20z" fill="#e9a35a" stroke="#e9a35a" stroke-width="3" stroke-linejoin="round"/><path d="M27 19l5 8 5-8z" fill="#c67a34"/><path d="M14 15l6 5-6 5zM50 15l-6 5 6 5z" fill="#f7cfc0"/><ellipse cx="32" cy="42" rx="10" ry="7.5" fill="#fff3e2"/><circle cx="22" cy="33" r="2.8" fill="#3a2620"/><circle cx="42" cy="33" r="2.8" fill="#3a2620"/><path d="M29.5 38h5L32 41z" fill="#c4574a"/><path d="M27 43q2.5 3 5-1 2.5 4 5 1" fill="none" stroke="#3a2620" stroke-width="2" stroke-linecap="round"/><path d="M6 38l8 1M6 45l8-1M58 38l-8 1M58 45l-8-1" stroke="#a86a30" stroke-width="1.8" stroke-linecap="round"/>'],
['축하해요','<path d="M11 33h42v21H11z" fill="#fbe3c0"/><path d="M11 43h42v4H11z" fill="#e58a94"/><path d="M11 36a5 5 0 0 1 5-7h32a5 5 0 0 1 5 7v3q-3.5 5-7 0-3.5 5-7 0-3.5 5-7 0-3.5 5-7 0-3.5 5-7 0-3.5 5-7 0z" fill="#f0a0a8"/><path d="M29.5 15h5v14h-5z" fill="#6fa8c9"/><path d="M32 4q6 6 0 10-6-4 0-10z" fill="#f4a62a"/><path d="M8 55h48" stroke="#c9a27a" stroke-width="4" stroke-linecap="round"/>'],
['반가워요','<path d="M32 5v8M32 51v8M5 32h8M51 32h8M13 13l5.5 5.500M45.5 45.500L51 51M51 13l-5.5 5.500M18.5 45.500L13 51" stroke="#f2a02c" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="32" r="17" fill="#f9c846"/><circle cx="20.5" cy="36" r="2.6" fill="#f29a6b"/><circle cx="43.5" cy="36" r="2.6" fill="#f29a6b"/>'+EYE]];
const stPic=i=>`<svg viewBox="-3 -3 70 70" aria-hidden="true"><g class="o">${STK[i][1]}</g>${STK[i][1]}</svg>`,stName=(c,u)=>`${vname(c)}/st/${u}`;
document.head.append(Object.assign(el('style',''),{textContent:'.stk svg{display:block;width:62px;height:62px;margin:0 auto 4px;filter:drop-shadow(0 1px 2px rgba(20,30,26,.35))}.stk .o *{stroke:#fff;stroke-width:9;stroke-linejoin:round}.stk .o path:not([fill=none]),.stk .o circle,.stk .o ellipse{fill:#fff}#std{width:min(92vw,420px);box-sizing:border-box;padding:18px 14px;border:0;border-radius:22px;background:var(--bg);color:var(--ink)}#std::backdrop{background:rgba(10,30,26,.45)}#std h2{margin:0 4px}#std p{margin:0 4px 12px;min-height:1.5em}#visit:not([hidden]):has(#stgo:not([hidden])) #vname{display:block;margin-bottom:6px}#stg{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:12px 0}#stg svg{width:100%;max-width:62px;height:auto}#stg button{margin:0;padding:8px 2px;font-size:.8rem;min-width:0;line-height:1.25;word-break:keep-all}#stg button[aria-pressed=true]{outline:3px solid var(--accent);outline-offset:-3px}#stl{list-style:none;display:flex;gap:4px;overflow-x:auto;margin:0;padding:12px 8px;border-radius:16px;background:var(--card)}#stl li{flex:0 0 92px;text-align:center;font-size:.84rem;line-height:1.3;word-break:keep-all;margin:0;padding:0;border:0;background:none}#stl b{display:block;font-size:.84rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#stl small{display:block;font-size:.76rem}#stg[hidden],#strow[hidden],#stgo[hidden],#stin[hidden]{display:none}#tabs .stn{position:absolute;width:8px;height:8px;margin:0 0 0 30px;border-radius:50%;background:var(--accent)}#tabs .stn[hidden]{display:none}'}));
// 붙이기: 구경하는 동안 위쪽 줄에 단추가 생깁니다. 코드로 추가한 친구의 마을에만 있습니다
const stgo=el('button','응원 스티커','go'),std=document.createElement('dialog');stgo.id='stgo';stgo.hidden=true;$('leave').before(stgo,' ');std.id='std';std.setAttribute('aria-labelledby','sth');std.innerHTML='<h2 id="sth">응원 스티커 붙이기</h2><div id="stg"></div><p id="stm" aria-live="polite"></p><button id="stin" class="go">이메일 연동하기</button> <button id="stx">닫기</button>';document.body.append(std);
let stAt='',stBusy=false;const stShow=n=>{for(const [i,b] of [...$('stg').children].entries())b.setAttribute('aria-pressed',i===n)};
$('stg').append(...STK.map((k,i)=>{const b=el('button','','stk');b.type='button';b.innerHTML=stPic(i)+k[0];b.onclick=()=>stPut(i);return b}));
async function stSend(c,i){const f=fc();await call(FS+':commit',{writes:[{update:{name:stName(c,me.uid),fields:{s:int(i),c:{stringValue:f?f.c:''}}},updateTransforms:[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}]}]},await token())}
async function stPut(i){const c=stAt;if(stBusy||!me||!c)return;stBusy=true;$('stm').textContent='잠시만요';try{await stSend(c,i);if(stAt!==c)return;stShow(i);$('stm').textContent=`'${STK[i][0]}' 스티커를 붙였어요.`;stgo.textContent='스티커 붙였어요'}catch(e){$('stm').textContent=e.code==='PERMISSION_DENIED'?'지금은 이 마을에 붙일 수 없어요.':say(e)}finally{stBusy=false}}
stgo.onclick=async()=>{const c=stAt;$('stg').hidden=!me;$('stin').hidden=!!me;$('stm').textContent=me?'':'이메일을 연동하면 스티커를 붙일 수 있어요.';stShow(-1);std.showModal();if(!me)return;try{const d=await call(`${FS}/villages/${c}/st/${me.uid}`,undefined,await token());if(stAt===c&&!stBusy&&!$('stm').textContent)stShow(num1(d.fields.s))}catch(e){}};
$('stx').onclick=()=>std.close();$('stin').onclick=()=>{std.close();$('leave').click();$('frmk').click()};
{const f=window.enter;window.enter=function(){stAt=visit&&tripTo&&/^[A-Z2-9]{6}$/.test(tripTo.id||'')?tripTo.id:'';stgo.hidden=!stAt;stgo.textContent='응원 스티커';if(std.open)std.close();rvPut();f()}}
// 받은 스티커: 친구 탭에 최근 스무 개. 새로 붙은 것이 있으면 친구 탭에 점이 생깁니다
const strow=el('div','');strow.id='strow';strow.hidden=true;strow.innerHTML='<h2>받은 응원</h2><ul id="stl"></ul>';fr.after(strow);const stn=el('i','','stn');stn.hidden=true;document.querySelector('#tabs button[data-t="친구"]').append(stn);
const stAgo=t=>{const d=Math.round((new Date().setHours(0,0,0,0)-new Date(t).setHours(0,0,0,0))/864e5);return d<1?'오늘':d<2?'어제':d<31?`${d}일 전`:`${new Date(t).getMonth()+1}월 ${new Date(t).getDate()}일`};
function stView(){const f=fc(),g=ls.get('stgot'),l=f&&g&&g.c===f.c?g.l:[];strow.hidden=!l.length;$('stl').replaceChildren(...l.map(x=>{const li=el('li','','stk');li.innerHTML=stPic(x.s);const n=friends.find(o=>o.id===x.c)?.name,b=el('b',n||'놀러 온 이웃');if(n)b.translate=false;li.append(STK[x.s][0],b,el('small',stAgo(x.at)));return li}));
const on=document.querySelector('#tabs [aria-pressed=true]')?.dataset.t==='친구'&&!visit;if(on&&l.length)ls.set('stseen',l[0].at);stn.hidden=!l.length||l[0].at<=(ls.get('stseen')||'');const b=stn.parentElement;stn.hidden?b.removeAttribute('aria-label'):b.setAttribute('aria-label','친구, 새 응원 스티커가 있어요')}
let stT=0;async function stIn(){const f=fc();if(!f||Date.now()-stT<60000)return;stT=Date.now();try{const d=await call(`${FS}/villages/${f.c}/st?pageSize=20&orderBy=at%20desc`,undefined,await token());ls.set('stgot',{c:f.c,l:(d.documents||[]).map(x=>({s:num1(x.fields.s),c:x.fields.c?.stringValue||'',at:x.fields.at?.timestampValue||''})).filter(x=>STK[x.s]&&x.at)});stView()}catch(e){}}
{const f=tab;tab=function(t){f(t);if(t==='친구'){stView();stIn()}}}
// ---------- 친구 소식: 친구가 오늘이나 어제 읽은 책 한 줄과 응원 단추 ----------
// 친구 탭을 열 때 친구 마을 문서의 m 칸에서 now만 꺼냅니다(5분에 한 번). 응원은 '응원해요' 스티커를 그 마을에 붙이는 것과 같고 하루에 한 번 누를 수 있습니다
const frfd=el('div','');frfd.id='frfd';frfd.hidden=true;frfd.innerHTML='<h2>친구 소식</h2><ul></ul><p role="status"></p>';fr.after(frfd);
document.head.append(Object.assign(el('style',''),{textContent:'#frfd[hidden]{display:none}#frfd ul{list-style:none;margin:0;padding:4px 16px;border-radius:16px;background:var(--card)}#frfd li{display:flex;align-items:center;gap:12px;margin:0;padding:10px 0;border:0;background:none}#frfd li+li{border-top:1px solid var(--soft2)}#frfd li>div{flex:1;min-width:0}#frfd b,#frfd li span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#frfd small{color:var(--sub)}#frfd button{flex:none;margin:0;min-height:44px}#frfd p:empty{display:none}'}));
let fdAt=0,fdBusy=false;const isCode=c=>/^[A-Z2-9]{6}$/.test(c||'');
function fdView(){const t=dNum(today()),L=(ls.get('frnow')||[]).filter(x=>Array.isArray(x.n)&&/^\d{4}-\d\d-\d\d$/.test(x.n[0])&&x.n[1]&&Math.abs(t-dNum(x.n[0]))<2&&friends.some(f=>f.id===x.c)).sort((a,b)=>a.n[0]<b.n[0]?1:-1),did=ls.get('frch')||{};frfd.hidden=!L.length||!!visit;
frfd.querySelector('ul').replaceChildren(...L.map(x=>{const f=friends.find(o=>o.id===x.c),li=el('li',''),d=el('div',''),n=el('b',f.name),s=el('span',`『${String(x.n[1]).slice(0,60)}』`),old=dNum(x.n[0])<t,on=did[x.c]===today(),b=el('button',on?'응원했어요':'응원하기');n.translate=s.translate=false;d.append(n,s,el('small',x.n[2]?old?'어제 다 읽었어요':'오늘 다 읽었어요':old?'어제 읽었어요':'오늘 읽었어요'));b.disabled=on;b.onclick=()=>fdCheer(x.c);li.append(d,b);return li}))}
async function fdCheer(c){const m=frfd.querySelector('p');if(!me){m.textContent='이메일을 연동하면 응원할 수 있어요.';const b=el('button','이메일 연동하기');b.onclick=()=>$('frmk').click();m.append(' ',b);return}if(fdBusy)return;fdBusy=true;m.textContent='';try{await stSend(c,0);ls.set('frch',{...Object.fromEntries(Object.entries(ls.get('frch')||{}).filter(x=>x[1]===today())),[c]:today()});fdView()}catch(e){m.textContent=e.code==='PERMISSION_DENIED'?'지금은 응원할 수 없어요.':say(e)}finally{fdBusy=false}}
async function fdIn(){const cs=friends.map(f=>f.id).filter(isCode);if(visit||!cs.length||Date.now()-fdAt<300000)return;fdAt=Date.now();try{const r=await call(FS+':batchGet',{documents:cs.map(vname),mask:{fieldPaths:['m']}},me?await token():undefined);ls.set('frnow',r.filter(x=>x.found).map(x=>{let n=null;try{n=JSON.parse(x.found.fields?.m?.stringValue||'{}').now}catch(e){}return{c:x.found.name.split('/').pop(),n}}).filter(x=>x.n));fdView()}catch(e){fdAt=0}}
{const f=tab;tab=function(t){f(t);if(t==='친구'){fdView();fdIn()}}}
// 친구가 새로 생기면 '놀러 온 이웃'이 그 이름으로 바뀝니다
{const f=window.friendList;window.friendList=function(){f();stView();fdView()}}
// ---------- 친구 메모: 친구 마을의 책 집에 들어가 벽에 짧은 글을 남깁니다. 벽은 wall.js가 그리고 여기서는 자료와 창의 속만 만듭니다 ----------
// villages/{코드}/memo/{쓴 사람}_{책 열쇠} {u: 쓴 사람, k, t: 글, n: 쓴 사람의 마을 이름, c: 코드, at}. 한 책에 한 사람이 한 장이고 마을 주인과 쓴 사람만 봅니다. 책 제목은 보내지 않고 열쇠(제목과 작가를 줄인 글자)로만 맞춥니다
// 주인은 지우고, 차단하고(no/{쓴 사람}), 신고합니다(reports/). 신고는 Firebase 콘솔에서만 볼 수 있습니다
// 거친 말은 남길 수 없고, 다른 길로 들어온 것은 가려서 보여 줍니다(앱스토어 심사 1.2). '역시 발전', '시발점'처럼 멀쩡한 말은 걸리지 않게 합니다. 옛 아이폰 때문에 뒤돌아보기 (?<!)는 쓰지 않습니다
const RUDE=/(^|[^가-힣])시[\W\d_]*발(?![점역차])|(^|[^가-힣])씨[^가-힣a-z\s]{0,3}(발|팔)(?!라)|[ㅅㅆ]ㅂ|병[^가-힣a-z]{0,3}신(?=$|[^가-힣]|[아이들같새인])|ㅂㅅ|개\s?새끼|좆|지랄|썅|미친\s?[년놈]|느금마|니\s?애미|엠창|섹스하|\b(mother)?f+u+c+k|\bshit(ty)?\b|\bbitch|\bcunt|\bnigg(er|a)s?\b|\bfaggots?\b|\bassholes?\b|\bwhores?\b|\bsluts?\b|kill yourself|(^|[^必])死ね|ぶっ殺|くたばれ|操你|傻[逼屄]|他妈的|你妈的|婊子|王八蛋|你去死/i,mmText=x=>RUDE.test(x.text)?LT('거친 말이 있어 가렸어요.'):x.text;
const MEMO=200,mmAt=()=>stAt&&me?`${vname(stAt)}/memo/${me.uid}_`:'';
let mmMine=new Map(),mmT=0,mmDraft='';const mmGot=()=>{const f=fc(),g=ls.get('mmgot');return f&&g&&g.c===f.c?g:{l:[],no:[]}},mmBook=k=>books.find(b=>b.title&&mkey(b)===k),mmName=x=>friends.find(o=>o.id===x.c)?.name||x.n||'놀러 온 이웃';
const mmRow=d=>({id:d.name.split('/').pop(),u:d.fields.u.stringValue,k:d.fields.k.stringValue,text:d.fields.t.stringValue,n:d.fields.n.stringValue,c:d.fields.c.stringValue,at:d.fields.at.timestampValue}),redrawNotes=()=>window.wallNotes?.();
window.guestCan=b=>!!(visit&&stAt&&b&&!b.anon);
window.guestNotes=b=>{if(!b||b.anon)return[];const k=mkey(b);if(!visit)return mmGot().l.filter(x=>x.k===k).map(x=>({id:x.id,name:mmName(x),text:mmText(x),at:x.at}));if(!stAt||!me)return[];
// 구경하는 사람에게는 자기가 남긴 한 장만. 처음 볼 때 한 번 받습니다
const w=stAt+k;if(!mmMine.has(w)){mmMine.set(w,null);const at=mmAt()+k;token().then(t=>call('https://firestore.googleapis.com/v1/'+at,undefined,t)).then(d=>{if(!mmMine.get(w)){mmMine.set(w,mmRow(d));redrawNotes()}}).catch(e=>{if(e.status!==404)mmMine.delete(w)})}
const x=mmMine.get(w);return x?[{id:x.id,name:mine.name,text:x.text,at:x.at}]:[]};
let mmBusy=false;const mmDo=async(m,f)=>{if(mmBusy)return;mmBusy=true;m.textContent='잠시만요';try{await f();if(m.textContent==='잠시만요'||isT(m,'잠시만요'))m.textContent=''}catch(e){m.textContent=e.code==='PERMISSION_DENIED'?'지금은 이 마을에 남길 수 없어요.':say(e)}finally{mmBusy=false}};
const own=(t,c)=>{const e=el('p',t,c);e.translate=false;return e},note=()=>{const m=el('small','');m.setAttribute('role','status');m.className='mmm';return m};
window.guestOpen=b=>{if(!b||b.anon)return;visit?mmWrite(b):mmRead(b)};
function mmWrite(b){if(!stAt)return;if(!me)return wallSheet('메모 남기기',el('p','이메일을 연동하면 메모를 남길 수 있어요.','mmp'),[['닫기',()=>wallShut()],['이메일 연동하기',()=>{wallShut();$('leave').click();$('frmk').click()},'go']]);
const c=stAt,k=mkey(b),w=c+k,was=mmMine.get(w),box=el('div','','mmw'),a=document.createElement('textarea'),m=note();a.id='wallt';a.className='txt';a.maxLength=MEMO;a.placeholder='이 책에 대해 친구에게 한마디 남겨 보세요';a.setAttribute('aria-label','메모');a.value=mmDraft||was?.text||'';a.oninput=()=>{mmDraft=a.value;m.textContent=a.value.length>MEMO-40?`${a.value.length} / ${MEMO}`:''};m.textContent='메모는 마을 주인과 나만 볼 수 있어요.';box.append(a,m);
const write=(ws,row)=>mmDo(m,async()=>{const j=await call(FS+':commit',{writes:ws},await token());mmMine.set(w,row&&{...row,at:j.commitTime});mmDraft='';a.value='';if(stAt===c){wallShut();redrawNotes()}}),id=`${me.uid}_${k}`,name=`${vname(c)}/memo/${id}`;
wallSheet('메모 남기기',box,[...(was?[['지우기',()=>write([{delete:name}],null)]]:[]),['닫기',()=>{mmDraft='';a.value='';wallShut()}],['남기기',()=>{const t=a.value.trim().slice(0,MEMO);if(!t){m.textContent='메모를 적어 주세요.';return}if(RUDE.test(t)){m.textContent='거친 말은 남길 수 없어요. 고쳐서 다시 남겨 주세요.';return}const f=fc(),n0=[...String(mine.name||'')].slice(0,20).join(''),n=n0&&!RUDE.test(n0)?n0:'책마을',x={id,u:me.uid,k,text:t,n,c:f?f.c:''},v=s=>({stringValue:s});write([{update:{name,fields:{u:v(x.u),k:v(k),t:v(t),n:v(n),c:v(x.c)}},updateTransforms:[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}]}],x)},'go']]);a.focus({preventScroll:true})}
// 주인이 보는 목록. 지우기, 차단, 신고는 한 번 더 눌러야 합니다
function mmCard(x,m,after,title){const li=el('li',''),n=el('nav',''),h=el('small','');const nm=el('b',mmName(x));if(x.n||friends.some(o=>o.id===x.c))nm.translate=false;h.append(nm,', ',el('span',stAgo(x.at)));if(title){const b=mmBook(x.k),t=el(b?'button':'b',b?`『${b.title}』`:'지금은 없는 책','mmb');if(b){t.translate=false;t.onclick=()=>mmGo(b)}li.append(t)}li.append(own(mmText(x),'mmt'),h,n);
for(const [t,sure,f] of[['지우기','정말 지우기',()=>mmDrop([x])],['차단','정말 차단하기',()=>mmBlock(x)],['신고','정말 신고하기',()=>mmReport(x)]]){const b=el('button',t);b.onclick=()=>{if(isT(b,t)){b.textContent=sure;setTimeout(()=>{b.textContent=t},4000);return}mmDo(m,async()=>{const say1=await f();after(say1)})};n.append(b)}return li}
function mmRead(b){const k=mkey(b),u=el('ul','','mml'),m=note(),box=el('div','','mmw'),fill=t=>{const l=mmGot().l.filter(x=>x.k===k);if(!l.length)return wallShut();u.replaceChildren(...l.map(x=>mmCard(x,m,fill)));if(typeof t==='string')m.textContent=t};box.append(u,m);wallSheet('친구 메모',box,[['닫기',()=>wallShut(),'go']]);fill()}
const mmPath=id=>`${vname(fc().c)}/memo/${id}`,mmKeep=f=>{const g=ls.get('mmgot');if(!g)return;f(g);ls.set('mmgot',g);mmView();redrawNotes()};
async function mmSend(ws){await call(FS+':commit',{writes:ws},await token())}
async function mmDrop(l){await mmSend(l.map(x=>({delete:mmPath(x.id)})));mmKeep(g=>{g.l=g.l.filter(x=>!l.some(y=>y.id===x.id))});return'지웠어요.'}
// 차단: 그 사람의 메모와 스티커를 모두 지우고 다시 남기지 못하게 합니다
async function mmBlock(x){const c=fc().c,l=mmGot().l.filter(y=>y.u===x.u);await mmSend([{update:{name:`${vname(c)}/no/${x.u}`,fields:{n:{stringValue:x.n}}}},{delete:stName(c,x.u)},{delete:`${vname(c)}/in/${x.u}`},...l.map(y=>({delete:mmPath(y.id)}))]);mmKeep(g=>{g.l=g.l.filter(y=>y.u!==x.u);g.no=[...g.no.filter(y=>y.u!==x.u),{u:x.u,n:x.n}]});stT=0;stIn();return'차단했어요. 이제 이 사람은 메모와 스티커를 남길 수 없어요.'}
async function mmReport(x){const c=fc().c,v=s=>({stringValue:s});await mmSend([{update:{name:`${DOCS}/reports/${c}_${x.id}`,fields:{v:v(c),m:v(x.id),u:v(x.u),t:v(x.text),n:v(x.n)}},updateTransforms:[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}]},{delete:mmPath(x.id)}]);mmKeep(g=>{g.l=g.l.filter(y=>y.id!==x.id)});return'신고하고 메모를 지웠어요.'}
// 책 집의 벽으로 바로 갑니다
function mmGo(b){tab('마을');goVillage(b.genre,b);if((b.status||'완독')==='완독')enterRoom(b)}
const mmrow=el('div','');mmrow.id='mmrow';mmrow.hidden=true;mmrow.innerHTML='<div id="mmin"><h2>친구 메모</h2><ul id="mmls" class="mml"></ul><button id="mmall">모두 보기</button></div><p id="mmmsg" role="status"></p><details id="mmno"><summary></summary><ul></ul></details>';strow.after(mmrow);
document.head.append(Object.assign(el('style',''),{textContent:'#mmrow [hidden],#mmrow[hidden]{display:none}.mml{list-style:none;margin:0;padding:0;display:grid;gap:10px}#mmls li{margin:0;padding:12px 16px;border:0;border-radius:16px;background:var(--card)}.mml .mmb{display:block;margin:0 0 4px;padding:0;min-height:32px;border:0;background:none;color:var(--accent);font-weight:700;text-align:left;font-size:1rem}.mml .mmt{margin:0 0 4px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.5}.mml nav{display:flex;flex-wrap:wrap;gap:4px 14px;margin:0}.mml nav button,#rwall .mml nav button{min-height:44px;margin:0;padding:0;border:0;background:none;color:var(--sub);font-size:.86rem}#rwall .mml li{margin:0;padding:0 0 4px;border-bottom:1px solid var(--rule)}#rwall .mml .mmt{font:1.5rem/1.25 var(--pen)}#rwall .mml small,#rwall .mmm{color:var(--soft)}#rwall .mml nav button{color:var(--soft)}#rwall .mmw{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;overflow:auto;padding:0 20px}#rwall .mmw textarea.txt{padding:0!important;flex:1 1 auto;min-height:96px}#rwall .mmm{flex:none;min-height:1.4em;padding:6px 0;font-size:.84rem}#rwall .mmp{padding:0 20px;margin:12px 0}#mmno summary{min-height:44px;color:var(--sub)}#mmno li{display:flex;align-items:center;justify-content:space-between}#mmno ul{list-style:none;margin:0;padding:0}'}));
let mmFull=false;$('mmall').onclick=()=>{mmFull=true;mmView()};
function mmView(){const g=mmGot(),l=g.l,no=$('mmno'),m=$('mmmsg');mmrow.hidden=!l.length&&!g.no.length&&!m.textContent;$('mmin').hidden=!l.length;$('mmls').replaceChildren(...(mmFull?l:l.slice(0,3)).map(x=>mmCard(x,m,t=>{mmView();if(t)m.textContent=t;mmrow.hidden=false},1)));$('mmall').hidden=mmFull||l.length<4;
no.hidden=!g.no.length;no.firstChild.textContent=`차단한 이웃 ${g.no.length}명`;no.lastChild.replaceChildren(...g.no.map(x=>{const li=el('li',''),n=el('span',x.n||'놀러 온 이웃'),b=el('button','차단 풀기');if(x.n)n.translate=false;b.onclick=()=>mmDo(m,async()=>{await mmSend([{delete:`${vname(fc().c)}/no/${x.u}`}]);mmKeep(g=>{g.no=g.no.filter(y=>y.u!==x.u)})});li.append(n,b);return li}));mmDot()}
function mmDot(){const on=document.querySelector('#tabs [aria-pressed=true]')?.dataset.t==='친구'&&!visit,l=mmGot().l;if(on&&l.length&&l[0].at>(ls.get('mmseen')||''))ls.set('mmseen',l[0].at);if(l.length&&l[0].at>(ls.get('mmseen')||'')){stn.hidden=false;stn.parentElement.setAttribute('aria-label','친구, 새 메모가 있어요')}}
async function mmIn(){const f=fc();if(!f||Date.now()-mmT<60000)return;mmT=Date.now();try{const k=await token(),[a,b]=await Promise.all(['memo?pageSize=300&orderBy=at%20desc','no?pageSize=100'].map(x=>call(`${FS}/villages/${f.c}/${x}`,undefined,k)));ls.set('mmgot',{c:f.c,l:(a.documents||[]).map(mmRow),no:(b.documents||[]).map(x=>({u:x.name.split('/').pop(),n:x.fields?.n?.stringValue||''}))});stView();redrawNotes()}catch(e){}}
{const f=stView;stView=function(){f();mmView()}}{const f=stIn;stIn=function(){mmIn();return f()}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-stT>600000)stIn()});stView();setTimeout(()=>stIn(),9000);
// ---------- 시작 화면: 여는 그림을 그대로 두고 그 위에서 로그인합니다. 칸은 서재의 것을 잠깐 옮겨 씁니다 ----------
// 여는 그림(#boot)이 남아 있는 동안 다른 창은 기다리므로 겹쳐 뜨지 않습니다. 아이폰은 아래쪽 59px가 잘려 카드를 띄워 놓습니다
{const boot=document.getElementById('boot'),end=window.bootEnd;if(!me&&!ls.get('clstart')&&boot&&end)window.bootEnd=()=>{if(!boot.isConnected||boot.dataset.e)return end();boot.dataset.e=1;
const w=el('div',''),c=el('div',''),parts=['clin','clask','clmsg'].map($),skip=el('button','게스트로 시작하기','wide'),mail=el('button','이메일로 로그인','wide'),back=el('button','뒤로','wide');w.id='clstart';c.setAttribute('role','dialog');c.setAttribute('aria-label','로그인');skip.id='clskip';mail.id='clmail';back.id='clback';
const mark=document.createComment('');parts[0].before(mark);const form=el('div','');form.id='clform';form.hidden=true;form.append(...parts,back);const pick=on=>{form.hidden=!on;mail.hidden=skip.hidden=on;msg('')};mail.onclick=()=>pick(true);back.onclick=()=>{if(!working)pick(false)};c.append(mail,skip,form);w.append(c);document.body.append(w);for(const i of boot.querySelectorAll('.ld'))i.style.setProperty('display','none','important');boot.removeAttribute('role');
const rest=[...document.body.children].filter(x=>x!==w&&x!==boot&&!x.inert);for(const x of rest)x.inert=true;
start=()=>{start=null;ls.set('clstart',1);msg('');for(const x of rest)x.inert=false;for(const x of parts)mark.before(x);mark.remove();view();w.classList.add('bye');boot.classList.add('bye');setTimeout(()=>{w.remove();boot.remove()},750)};skip.onclick=()=>start()}}
setTimeout(tick,2500)})();
