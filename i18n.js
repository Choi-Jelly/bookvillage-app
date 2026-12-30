// 언어: 한국어, 영어, 일본어, 중국어(간체)
// 앱의 글은 모두 한국어로 쓰고, 다른 언어에서는 화면에 나가기 직전에 lang/의 번역으로 바꿉니다.
// 저장하는 값(장르, 상태 등)은 언어와 상관없이 늘 한국어라서, 언어를 바꿔도 기록은 그대로입니다.
// 새 글을 쓰면 tools/lang/에 한 줄을 더하고 node tools/lang/build.js를 돌립니다. 번역이 없는 글은 한국어로 보입니다.
// 책 제목, 작가, 감상처럼 사용자가 쓴 글은 바꾸지 않습니다. 그런 글을 새로 화면에 넣을 때는 translate="no"를 붙이면 확실합니다.
var LANGS={ko:'한국어',en:'English',ja:'日本語',zh:'简体中文'};
// 고른 언어, 없으면 휴대폰의 언어. 이미 책이 있는데 고른 적이 없으면 쓰던 대로 한국어
var LANG=(function(){var pick=function(){try{var s=localStorage.getItem('lang');if(LANGS[s])return s;var b=localStorage.getItem('books');if(b&&b!=='[]')return'ko'}catch(e){}
var a=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'ko'];for(var i=0;i<a.length;i++){var k=String(a[i]).toLowerCase().slice(0,2);if(LANGS[k])return k}return'en'},k=pick();
// 처음 정한 언어를 적어 둡니다. 적지 않으면 첫 책을 넣은 뒤 위의 규칙 때문에 한국어로 바뀝니다
try{localStorage.setItem('lang',k)}catch(e){}return k})();
var LOCALE={ko:'ko-KR',en:'en-US',ja:'ja-JP',zh:'zh-CN'}[LANG];
// LT(글): 번역한 글. 한국어면 그대로 돌려줍니다
var LT=function(s){return s};
if(LANG!=='ko')(function(){
var KO=/[가-힣]/,D=null,P=[],M=new Map(),MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
// 세는 말 앞의 빈칸에는 숫자만 들어갑니다. '조선왕조 3권' 같은 책 제목을 문장으로 잘못 보지 않게 합니다
var UNIT=/^(권|쪽|명|개|채|곳|일|월|년|분|시간|초|장|번|단계|가지|쌍|건|점|원|조각|군데|호|시)/;
function load(){if(D)return;var t=window.LANG_T;if(!t)return;D=t;for(var k in t){if(k.indexOf('{0}')<0)continue;
var n=0,lit=k.split(/\{\d\}/),ids=k.match(/\{\d\}/g).map(function(x){return+x[1]}),r='^';lit.forEach(function(p,i){r+=p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');n+=p.length;if(i<ids.length)r+=UNIT.test(lit[i+1])?'([\\d,.]+)':'([\\s\\S]*?)'});
P.push({r:new RegExp(r+'$'),ids:ids,to:t[k],n:n,key:lit.slice().sort(function(a,b){return b.length-a.length})[0]})}P.sort(function(a,b){return b.n-a.n})}
// 사용자가 쓴 글: 책 제목, 작가, 감상, 문장, 마을 이름
var own=new Set(),cut=[],ownAt=0;
function mine(s){var now=Date.now();if(now-ownAt>1500){ownAt=now;var o=new Set(),f=function(x){if(x&&KO.test(x))o.add(String(x).trim())};try{books.forEach(function(b){f(b.title);f(b.author);f(b.memo)});f(cfg.name);f(cfg.me&&cfg.me.n);(cfg.quotes||[]).forEach(function(q){f(q.text);f(q.my);f(q.book)});if(visit)f(visit.name)}catch(e){}
if(o.size!==own.size||Array.from(o).some(function(x){return!own.has(x)})){own=o;cut=Array.from(o);M.clear()}}
if(own.has(s))return true;if(/…$/.test(s)){var h=s.slice(0,-1).trim();return h.length>1&&cut.some(function(x){return x.startsWith(h)})}return false}
var JOSA=/(이에요|예요|으로|이|가|을|를|은|는|과|와|로)$/;
function fill(to,v){return to.replace(/\{(\d)([ms]?)\}/g,function(_,i,k){var x=v[i]===undefined?'':v[i];if(k==='s')return String(x).trim()==='1'?'':'s';if(k==='m')return MON[+x-1]||x;var m=String(x).trim();
// 조사가 붙은 이름('탐정이')은 조사를 떼고 옮깁니다
if(KO.test(m)&&!mine(m)&&D[m]===undefined&&JOSA.test(m)){var q=m.replace(JOSA,'');if(mine(q)||D[q]!==undefined)return one(q)}return tr(x)})}
function one(s){if(mine(s))return s;var d=D[s];if(d!==undefined)return d;
// '소설 완독 2권': 장르와 상태를 이어 붙인 글
var g=/^([^,.\d]+) ((?:완독|읽는 중|읽고 싶음|중단) [\d,]+권)$/.exec(s);if(g&&D[g[1]]!==undefined)return D[g[1]]+(LANG==='en'?', ':' ')+tr(g[2]);
for(var i=0;i<P.length;i++){var p=P[i];if(s.indexOf(p.key)<0)continue;var m=p.r.exec(s);if(!m)continue;var v=[];p.ids.forEach(function(id,j){v[id]=m[j+1]});return fill(p.to,v)}return null}
function split(s){
// '완독 26.06.15', '사람 4 / 13', '처음 마을 ›'처럼 뒤에 숫자나 기호만 붙은 글은 앞말만 옮깁니다
var e=/^([^\d]*[가-힣)])(\s*[\d›%][\d\s.,/%›]*|\s+›)$/.exec(s);if(e){var h=one(e[1]);if(h!==null&&h!==e[1])return h+(/^\s/.test(e[2])?'':LANG==='en'?' ':'')+e[2]}
// 통째로 없으면 줄, 가운뎃점, 문장, 쉼표 차례로 나누어 옮깁니다
var S=[/(\n+)/,/( · )/,/( [›·] )/,/((?:[.!?])\s+)/,/(, )/,/(: )/];for(var i=0;i<S.length;i++){var a=s.split(S[i]);if(a.length<2)continue;var hit=false,o=[];for(var j=0;j<a.length;j+=2){var sep=a[j+1]||'',t=a[j],e='';if(i===3&&sep){e=sep[0];sep=sep.slice(1);t+=e}if(KO.test(t)){var r=one(t.trim());if(r===null)r=split(t);if(r!==null&&r!==t){hit=true;t=t.replace(t.trim(),function(){return r})}}o.push(t+(sep===', '&&LANG!=='en'?LANG==='ja'?'、':',':sep))}if(hit)return o.join('')}
return null}
function tr(s){if(typeof s!=='string'||!KO.test(s))return s;load();if(!D)return s;var k=s.trim();mine('');var c=M.get(k);if(c===undefined){c=one(k.replace(/\s+/g,' '));if(c===null)c=split(k);if(c===null)c=k;if(M.size>6000)M.clear();M.set(k,c)}
if(c===k)return s;var i=s.indexOf(k);return s.slice(0,i)+c+s.slice(i+k.length)}
LT=tr;
// ---------- 화면: 새로 생기거나 바뀐 글을 그려지기 전에 바꿉니다 ----------
var AT=['placeholder','aria-label','title','alt','label'],SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,NOSCRIPT:1},last=new WeakMap();
function no(e){return!e||SKIP[e.nodeName]||e.closest&&e.closest('[translate=no]')}
function text(n){var s=n.nodeValue;if(!KO.test(s)||last.get(n)===s||no(n.parentNode))return;var p=n.parentNode;
// 고르기 칸은 글이 곧 값이므로, 바꾸기 전에 한국어 값을 적어 둡니다
if(p.nodeName==='OPTION'&&!p.hasAttribute('value')){p.setAttribute('value',p.value)}
var t=tr(s);last.set(n,t);if(t!==s)n.nodeValue=t}
function attr(e,a){var s=e.getAttribute(a);if(!s||!KO.test(s)||no(e)&&e.nodeName!=='TEXTAREA')return;var t=tr(s);if(t!==s)e.setAttribute(a,t)}
function walk(e){if(e.nodeType===3)return text(e);
// 여는 그림의 제목은 한글 모양 그대로 그린 것이라, 글자로 바꿔 넣습니다
if(e.nodeName==='svg'&&e.parentNode&&e.parentNode.className==='tt0'){var b=document.createElement('b');b.style.cssText='font:800 clamp(38px,6.4vh,64px)/1.15 ui-rounded,"Hiragino Maru Gothic ProN",system-ui,sans-serif;color:var(--tc);-webkit-text-stroke:6px var(--th);paint-order:stroke fill';b.textContent=tr('책마을');e.parentNode.replaceChild(b,e);return}
if(e.nodeType!==1||SKIP[e.nodeName]&&e.nodeName!=='TEXTAREA')return;AT.forEach(function(a){if(e.hasAttribute(a))attr(e,a)});if(e.nodeName==='TEXTAREA')return;for(var c=e.firstChild;c;c=c.nextSibling)walk(c)}
var W=function(l){for(var i=0;i<l.length;i++){var m=l[i];if(m.type==='childList')m.addedNodes.forEach(walk);else if(m.type==='characterData')text(m.target);else attr(m.target,m.attributeName)}};
new MutationObserver(W).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:AT});
// 그림판에 쓰는 글(간판, 팻말, 사진, 영화)
var C=CanvasRenderingContext2D.prototype;['fillText','strokeText','measureText'].forEach(function(k){var f=C[k];C[k]=function(s){if(typeof s==='string'&&KO.test(s))arguments[0]=tr(s);return f.apply(this,arguments)}});
document.documentElement.lang={en:'en',ja:'ja',zh:'zh-Hans'}[LANG];
// 일본어와 중국어는 띄어쓰기가 없어 '낱말째 줄바꿈'을 풀어야 하고, 영어는 긴 낱말이 칸을 넘지 않게 합니다
document.write('<style>'+(LANG==='en'?'html *{word-break:normal!important}button,h2,h3,b,small,p,label,summary{overflow-wrap:break-word}':'html *{word-break:normal!important}')+'</style>')
})();
// 단추에 지금 어떤 글이 보이는지 견줄 때 씁니다. 글은 번역돼 있을 수 있어 바로 견주면 안 됩니다
var isT=function(e,k){return e.textContent===k||e.textContent===LT(k)};
