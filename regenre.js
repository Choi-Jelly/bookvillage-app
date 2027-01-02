// ---------- 장르 다시 정하기: 소설에 있는 책 가운데 다른 장르의 책을 찾아 알맞은 마을로 옮깁니다 ----------
// 목록 캡처로 한꺼번에 넣은 책은 예전에 모두 소설로 들어갔습니다. 누른 때만 하고, 다른 장르에 있는 책은 직접 고른 것일 수 있어 보지 않습니다
// 옮기기 전에 목록을 보여 줍니다. 제목의 말로만 짐작한 책은 골라 두지 않습니다
let regL=[],regN=0,regU=null;
// 잘린 제목과 부제가 붙은 제목까지 봅니다. 도서관 자료로 모르면 예스24에서 온전한 제목과 작가를 물어 다시 찾습니다(받은 정보는 저장하지 않음)
async function genreDeep(b){const cut=/(…|\.{2,})\s*$/.test(b.title),au=yAu(b.author),h=yHead(b.title),none={g:'',sure:false};
const say=async o=>{const r=await genreOf(o);const k=r.sure||!norm(o.author)?null:capKind(o.author);return r.sure?r:k&&r.g===k.genre?{g:r.g,sure:true}:{g:r.g==='소설'&&!capKind(o.author)&&bookGenre.words(o.title)!=='소설'?'':r.g,sure:false}};
let r=none;if(!cut){r=await say({title:b.title,author:au});if(r.sure)return r;if(norm(h)!==norm(b.title)){const q=await say({title:h,author:au});if(q.sure)return q;r=r.g?r:q}}
if(COVERAPI&&Date.now()>=yStop){let x=null;const find=async q=>{for(let i=0;i<3;i++)try{return await yAsk(q)}catch(e){if(e.status!==429)return[];await wait1(1200*(i+1))}return[]};
for(const q of new Set([`${h} ${au.split(/[,&]/)[0]}`.trim(),h])){const L=await find(q);x=L.find(i=>b.yg>0&&+i.id===b.yg)||yPick(b,L);if(x)break}
if(x){const t=String(x.title).replace(/<[^>]*>/g,'').trim(),a=yAu(x.author).split(/[,&]/)[0].trim();for(const k of new Set([t,yHead(t)])){const q=await say({title:k,author:a});if(q.sure)return q;r=r.g?r:q}if(r.g)return r}}
// 잘린 제목: 앞부분이 같은 도서관 책이 모두 한 장르일 때만
if(cut&&norm(h).length>4)try{const G=new Set((await libRows(norm(h))).filter(c=>c.t.startsWith(norm(h))).map(kdcGenre).filter(Boolean));if(G.size===1)return{g:[...G][0],sure:true}}catch(e){}
return r}
const regAll=()=>visit?[]:books.filter(b=>b.genre==='소설');
function regRow(){const n=regAll().length;$('reggo').hidden=!n||!WEB;$('reggo').querySelector('span').textContent=`소설 ${n}권 ›`}
function regN1(){const k=regL.filter(o=>o.on).length;$('regok').disabled=!k;$('regok').textContent=k?`${k}권 옮기기`:'옮길 책을 고르세요'}
function regRows(){const by=order().map(g=>[g,regL.filter(o=>o.g===g)]).filter(a=>a[1].length);
$('regl').replaceChildren(...by.flatMap(([g,l])=>[el('h3',`${g} ${l.length}권`),...l.map(o=>{const d=el('div','','dr rg'),w=el('label',''),t=el('input',''),s=el('span',''),c=el('select','');t.type='checkbox';t.checked=o.on;t.onchange=()=>{o.on=t.checked;regN1()};
s.append(el('b',o.b.title),el('small',[o.b.author,o.sure?'':'짐작'].filter(Boolean).join(' · ')));w.append(t,s);for(const k of order())c.add(new Option(k,k));c.value=o.to;c.setAttribute('aria-label',`${o.b.title} 장르`);c.onchange=()=>{o.to=c.value;t.checked=o.on=o.to!=='소설';regN1()};d.append(w,c);return d})]));regN1()}
async function regOpen(){const run=++regN,A=regAll(),Q=[...A];regL=[];regU=null;let n=0;$('regl').replaceChildren();$('regok').hidden=$('regun').hidden=true;if(!$('regd').open)$('regd').showModal();$('regh').focus();
const show=()=>{$('regp').textContent=`책을 살펴보고 있어요. ${n} / ${A.length}`};show();
const lane=async()=>{while(Q.length&&run===regN){const b=Q.shift();let r={g:''};try{r=await genreDeep(b)}catch(e){}if(run!==regN)return;n++;show();if(r.g&&r.g!=='소설')regL.push({b,g:r.g,to:r.g,sure:r.sure,on:r.sure})}};
await Promise.all([lane(),lane(),lane(),lane()]);if(run!==regN)return;regL.sort((x,y)=>y.sure-x.sure||A.indexOf(x.b)-A.indexOf(y.b));
$('regp').textContent=regL.length?`소설 ${A.length}권 가운데 ${regL.length}권은 다른 마을에 어울려요.`:'옮길 책을 찾지 못했어요.';$('regok').hidden=!regL.length;regRows()}
function regShow(){const ok=store();list();redraw();stats();regRow();bookcase();return ok}
// 장르와 그 마을에서의 자리만 바꿉니다. 집 모양, 인물, 감상, 벽, 주운 물건은 그대로입니다
function regMove(){const m=regL.filter(o=>o.on&&o.to!=='소설'&&books.includes(o.b)&&o.b.genre==='소설');if(!m.length)return;regU=m.map(({b})=>[b,b.genre,b.lot,b.al,b.am]);for(const o of m){o.b.genre=o.to;delete o.b.lot;delete o.b.al;delete o.b.am}
if(!regShow()){regBack();$('regp').textContent='저장 공간 문제로 옮기지 못했어요.';return}
$('regl').replaceChildren();$('regok').hidden=true;$('regun').hidden=false;$('regp').textContent=`${m.length}권을 옮겼어요.`;$('regh').focus()}
function regBack(){for(const [b,g,lot,al,am] of regU||[]){if(!books.includes(b))continue;b.genre=g;if(lot!==undefined)b.lot=lot;else delete b.lot;if(al!==undefined)b.al=al;else delete b.al;if(am!==undefined)b.am=am;else delete b.am}regU=null;regShow();$('regun').hidden=true}
$('reggo').onclick=regOpen;$('regx').onclick=()=>$('regd').close();$('regok').onclick=regMove;$('regun').onclick=()=>{regBack();$('regp').textContent='되돌렸어요.'};
$('regd').addEventListener('close',()=>{if($('regd').open)return;regN++;regL=[];regU=null});$('vtool').addEventListener('click',regRow);
