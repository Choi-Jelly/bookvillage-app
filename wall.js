// ---------- 집 안의 기록 벽: 다 읽은 책의 집에 들어가면 보이는 화면입니다 ----------
// 벽과 선반은 3D(index.html의 interior)로 그리고, 표지 액자·독서표·감상장·문장 띠는 그 위에 글자로 걸어 작은 화면에서도 또렷합니다.
// 새로 저장하는 값은 없습니다. 감상은 책의 memo, 별점은 star, 문장은 cfg.quotes에 그대로 넣습니다.
// 이 파일은 index.html보다 먼저 읽히고, index.html의 함수는 불릴 때 찾아 씁니다.
let wallBook=null,wallOpen='',wallT=0,wallSee=null;
const WALLW=3.5; // 벽에서 화면 너비에 담기는 길이
{const s=document.createElement('style');s.textContent=`
@font-face{font-family:"책마을 손글씨";src:url(fonts/pen-latin.woff2) format("woff2");font-display:swap;unicode-range:U+0-FF,U+2013-2014,U+2018-201D,U+2026}
@font-face{font-family:"책마을 손글씨";src:url(fonts/pen-ko.woff2) format("woff2");font-display:swap;unicode-range:U+1100-11FF,U+3000-303F,U+3130-318F,U+AC00-D7A3}
#stage.wallon #c{height:clamp(530px,calc(100svh - 212px),680px)}
#rwall{position:absolute;inset:0;--pen:"책마을 손글씨","Apple SD Gothic Neo",sans-serif;--paper:#fdfcf8;--paper2:#fdfcf8;--ink:#26282d;--soft:#6f6d68;--rule:rgba(60,60,55,.13);--red:#b4402c;color:var(--ink);background:radial-gradient(120% 62% at 50% 24%,rgba(255,255,255,.3),rgba(255,255,255,0) 62%,rgba(20,18,16,.1));padding:12px 14px 0;display:flex;flex-direction:column;gap:13px;isolation:isolate;animation:wallin .7s ease-out both}
#rwall.night{--paper:#f6f1e6;--paper2:#f6f1e6;background:radial-gradient(110% 60% at 50% 26%,rgba(255,206,130,.3),rgba(255,206,130,0) 62%,rgba(8,8,20,.3))}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]) #rwall{--paper:#ebe6da;--paper2:#ebe6da}}:root[data-theme=dark] #rwall{--paper:#ebe6da;--paper2:#ebe6da}
@keyframes wallin{from{opacity:0;transform:scale(.965)}}@media(prefers-reduced-motion:reduce){#rwall{animation:none}}
#rwall button{font:inherit;color:inherit;background:none;border:0;border-radius:0;padding:0;min-height:0;text-align:left}#rwall button:focus-visible,#rwall textarea:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
#rwall .top{display:flex;gap:14px;padding:6px 2px 0;flex:none;align-items:stretch}
#rwall .frame{position:relative;flex:none;width:116px;padding:4px;align-self:flex-start;background:#26272a;box-shadow:0 10px 18px -6px rgba(20,18,16,.45),0 1px 3px rgba(20,18,16,.3)}
#rwall .frame>div{display:block;border:9px solid #fcfbf8;box-shadow:none;border-radius:0;aspect-ratio:2/3;padding:0;overflow:hidden}#rwall .frame canvas,#rwall .frame img{display:block;width:100%;height:100%;object-fit:cover;border-radius:0}
#rwall .frame:has(.ymark){margin-bottom:12px}#rwall .frame .ymark{position:absolute;left:0;top:100%;padding:3px 0;font-size:11px;color:var(--soft);white-space:nowrap}#rwall.night .frame .ymark{color:#d9d3c6}
#rwall .tick{position:relative;flex:1;min-width:0;display:flex;background:var(--paper);box-shadow:0 8px 16px -6px rgba(20,18,16,.38),0 1px 2px rgba(20,18,16,.2)!important}
#rwall .tick>div{flex:1;min-width:0;padding:11px 12px 10px 14px;border-top:4px solid var(--g);display:flex;flex-direction:column}
#rwall .tick .stub{margin-bottom:6px;font-size:.8rem;font-weight:700;color:var(--g)}
#rwall .tick b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:1.02rem;line-height:1.35;word-break:keep-all;overflow-wrap:anywhere}#rwall .tick small{display:block;color:var(--soft);font-size:.82rem;line-height:1.4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#rwall .days{display:block;margin-top:auto;padding:6px 44px 0 0;font-size:.9rem;font-weight:600;line-height:1.4;font-variant-numeric:tabular-nums}#rwall .days+small{padding-right:44px}#rwall .days div{white-space:nowrap}
@media(max-width:359px){#rwall .top{gap:12px}#rwall .frame{width:98px}#rwall .tick>div{padding-left:11px;padding-right:8px}#rwall .top .days{padding-right:0;font-size:.86rem}#rwall .tick .stamp{width:34px;height:34px;font-size:.66rem;bottom:3px;right:5px}#rwall .days+small{padding-right:34px;font-size:.76rem}}
#rwall .stamp{position:absolute;right:11px;bottom:11px;width:42px;height:42px;border-radius:50%;border:1.500px solid var(--red);color:var(--red);display:grid;place-items:center;font-size:.8rem;font-weight:700;transform:rotate(-8deg);opacity:.9}
#rwall .page{position:relative;flex:1 1 0;min-height:0;display:flex;flex-direction:column;border-radius:2px;background:var(--paper);box-shadow:0 12px 20px -8px rgba(20,18,16,.4),0 1px 3px rgba(20,18,16,.2)}
#rwall .tape{position:absolute;top:-8px;left:50%;width:64px;height:17px;margin-left:-32px;background:var(--g);opacity:.42;z-index:2}
#rwall .page header{flex:none;padding:14px 84px 2px 20px}#rwall .page header span{display:block;font:1.3rem/1.15 var(--pen);color:var(--soft)}
#rwall .press{position:absolute;right:8px;top:-20px;width:70px;height:101px;margin:0;cursor:inherit;pointer-events:none;z-index:1;filter:drop-shadow(0 1px 1px rgba(60,40,10,.3))}
#rwall .stars{display:flex;flex-wrap:nowrap;gap:0;margin:0 0 0 -7px}#rwall .stars button,#rwall .stars button[aria-pressed=true]{min-width:32px;min-height:36px;padding:0;text-align:center;font-size:1.42rem;line-height:1;color:#d69420;background:none}
#rwall .txt{position:relative;flex:1 1 auto;min-height:0;overflow:hidden;width:100%;margin:0;padding:0 20px!important;font:1.56rem/32px var(--pen)!important;color:var(--ink);white-space:pre-wrap;word-break:keep-all;overflow-wrap:anywhere;text-align:left;display:block;background:repeating-linear-gradient(transparent 0 30px,var(--rule) 30px 31px,transparent 31px 32px)!important;letter-spacing:.005em}
#rwall .txt:not(textarea)::before{content:"";float:right;width:62px;height:32px}#rwall div.txt[role=button]{cursor:pointer}#rwall .txt.no::before{display:none}
html:lang(en) #rwall .stamp{font-size:.58rem}#rwall .foot{flex:none;height:12px}#rwall .more{position:absolute;right:0;bottom:0;padding:4px 18px 0 60px;font:1.3rem/28px var(--pen);color:var(--red);background:linear-gradient(90deg,transparent,var(--paper) 50px)}
#rwall .hint{color:var(--soft)}#rwall .hint svg,#rwall .slip svg{width:20px;height:20px;margin-left:6px;vertical-align:-3px;fill:none;stroke:currentColor;stroke-width:1.700;stroke-linecap:round;stroke-linejoin:round}
#rwall .slip{flex:none;position:relative;display:block;margin:0;padding:9px 16px 9px 20px!important;background:var(--paper)!important;border-left:4px solid var(--g)!important;box-shadow:0 8px 14px -7px rgba(20,18,16,.4),0 1px 2px rgba(20,18,16,.2);width:100%}
#rwall .slip p{margin:0;font:1.36rem/1.18 var(--pen);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:keep-all}#rwall .slip small{display:block;color:var(--soft);font-size:.8rem;line-height:1.3}
#rwall .slip.none p{color:var(--soft)}
#rwall .shelf{flex:0 0 58px;pointer-events:none}
#stage.wallon.noted #c{height:clamp(640px,calc(100svh - 212px),740px)}#stage.noted #rwall>.slip p{-webkit-line-clamp:1}
#rwall .notes{flex:none;display:flex;gap:10px;align-items:stretch;width:100%}#rwall .notes>span{position:relative;flex:1 1 0;min-width:0;max-width:62%;padding:9px 12px 7px;background:#f8e9a8;box-shadow:0 7px 12px -6px rgba(20,18,16,.42),0 1px 2px rgba(20,18,16,.18);transform:rotate(-.7deg)}#rwall .notes>span+span{background:#dbe8d3;transform:rotate(.6deg)}#rwall.night .notes>span{filter:brightness(.95)}
#rwall .notes p{margin:0;font:1.26rem/1.15 var(--pen);color:#2b2a26;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;word-break:keep-all}#rwall .notes small{display:block;margin-top:2px;font-size:.78rem;line-height:1.3;color:#5f5a48;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#rwall .notes>em{flex:none;align-self:center;font-style:normal;font-size:.82rem;line-height:1.35;max-width:5.6em;padding:6px 8px;border-radius:8px;background:rgba(24,20,18,.62);color:#fff;word-break:keep-all}#rwall .notes svg{width:18px;height:18px;margin-left:6px;vertical-align:-3px;fill:none;stroke:currentColor;stroke-width:1.700;stroke-linecap:round;stroke-linejoin:round}
#rwall .big{position:absolute;inset:12px 10px;z-index:5;flex:none;animation:lift .28s ease-out both}@keyframes lift{from{transform:translateY(26px) scale(.95);opacity:.2}}@media(prefers-reduced-motion:reduce){#rwall .big{animation:none}}
#rwall .big header{min-height:74px}
#rwall.open::after{content:"";position:absolute;inset:0;background:rgba(24,16,10,.42);z-index:4}
#rwall .big .txt{overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;background-attachment:local!important}
#rwall textarea.txt{border:0;border-radius:0;resize:none;outline:0;-webkit-appearance:none}#rwall textarea.txt:focus-visible{outline:0}#rwall textarea::placeholder{color:#9a917d;opacity:1}
#rwall .acts{flex:none;display:flex;gap:8px;justify-content:flex-end;align-items:center;padding:10px 14px 12px 20px}#rwall .acts small{flex:1;color:var(--soft);font-size:.82rem}#rwall .acts button{min-height:44px;padding:0 18px;border-radius:99px;border:1.500px solid rgba(60,60,55,.35);white-space:nowrap}#rwall .acts button.go{background:var(--red);border-color:var(--red);color:#fff}
#rwall .ql{list-style:none;margin:0;padding:0}#rwall .ql li{margin:0;padding:0}#rwall .ql li+li{margin-top:32px}#rwall .ql em{font-style:normal;color:var(--soft)}
`;document.head.append(s)}
const wallDay=d=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(d||'');return m?`${m[1]}. ${+m[2]}. ${+m[3]}.`:''};
const wallPen=()=>{const v=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS('http://www.w3.org/2000/svg','path');v.setAttribute('viewBox','0 0 24 24');v.setAttribute('aria-hidden','true');p.setAttribute('d','M4 20l1.200-4.600L16.400 4.200a1.800 1.800 0 0 1 2.600 0l.8.8a1.800 1.800 0 0 1 0 2.600L8.600 18.800zM14.500 6.100l3.400 3.400');v.append(p);return v};
const wallQs=b=>(cfg.quotes||[]).filter(q=>norm(q.book||'')===norm(b.title.slice(0,60)));

// 눌러 말린 꽃. 책마다 코스모스, 라벤더, 고사리 잎 가운데 하나가 붙습니다
function pressed(b){const c=document.createElement('canvas');c.width=246;c.height=354;c.className='press';c.setAttribute('aria-hidden','true');const t=c.getContext('2d'),h=hash(b.title+'꽃');let n=h;const R=()=>(n=(n*1103515245+12345)>>>0,(n>>>8)%1000/1000);t.lineCap='round';t.lineJoin='round';
const leaf=(x,y,a,l,w,col)=>{t.save();t.translate(x,y);t.rotate(a);t.beginPath();t.moveTo(0,0);t.bezierCurveTo(-w,-l*.3,-w*.8,-l*.75,0,-l);t.bezierCurveTo(w*.8,-l*.75,w,-l*.3,0,0);t.fillStyle=col;t.fill();t.strokeStyle='rgba(60,60,20,.35)';t.lineWidth=.8;t.beginPath();t.moveTo(0,0);t.lineTo(0,-l*.92);t.stroke();t.restore()};
const at=(p,k)=>{const u=1-k;return[u*u*p[0]+2*u*k*p[2]+k*k*p[4],u*u*p[1]+2*u*k*p[3]+k*k*p[5]]},stem=(p,w,col)=>{for(let i=0;i<24;i++){const a=at(p,i/24),z=at(p,(i+1)/24);t.strokeStyle=col;t.lineWidth=w*(1-i/60);t.beginPath();t.moveTo(...a);t.lineTo(...z);t.stroke()}};
const kind=h%3;
if(kind===0){const S=[176,344,150,230,122,112],G='#7d8447';stem(S,4,G);
const thread=(x,y,a,l,d)=>{const X=x+Math.sin(a)*l,Y=y-Math.cos(a)*l;t.strokeStyle='#858c50';t.lineWidth=.9+d*.5;t.beginPath();t.moveTo(x,y);t.quadraticCurveTo(x+Math.sin(a+.2)*l*.5,y-Math.cos(a+.2)*l*.5,X,Y);t.stroke();if(d)for(const [k,s] of[[.4,-1],[.6,1],[.8,-1]])thread(x+(X-x)*k,y+(Y-y)*k,a+s*(.45+R()*.25),l*.45,d-1)};
for(const [k,s] of[[.2,1],[.2,-1],[.52,1],[.52,-1]]){const [x,y]=at(S,k);thread(x,y,s*(.7+R()*.3),48+R()*14,2)}
{const [x,y]=at(S,.36);stem([x,y,x+30,y-34,x+42,y-74],2.4,G);t.fillStyle='#8d5a5a';t.beginPath();t.ellipse(x+43,y-82,8,11,.2,0,7);t.fill();for(let i=-1;i<2;i++)leaf(x+43+i*3,y-72,i*.45+.1,15,3,'#7f8548')}
const P=[['#c2607f','#e7a3b8','#8e2f52'],['#e3c9c4','#f6ebe2','#c58a93'],['#8e2743','#b9506a','#5c1230'],['#d98a5c','#efbd92','#a9562f']][(h>>>4)%4];
const cx=122,cy=98,Pn=8,order=[0,2,4,6,1,3,5,7];for(const i of order){const a=i*6.283/Pn+(R()-.5)*.12+.2,L=80+R()*9,w=54+R()*7;t.save();t.translate(cx,cy);t.scale(1,.94);t.rotate(a);t.beginPath();t.moveTo(-3,-6);t.bezierCurveTo(-w*.34,-L*.3,-w*.58,-L*.62,-w*.44,-L*.88);t.quadraticCurveTo(-w*.34,-L*1.01,-w*.2,-L*.93);t.quadraticCurveTo(-w*.08,-L*1.06,w*.05,-L*.95);t.quadraticCurveTo(w*.2,-L*1.05,w*.3,-L*.93);t.quadraticCurveTo(w*.46,-L*.95,w*.47,-L*.82);t.bezierCurveTo(w*.56,-L*.56,w*.32,-L*.28,3,-6);t.closePath();
const g=t.createRadialGradient(0,0,6,0,0,L);g.addColorStop(0,P[2]);g.addColorStop(.3,P[0]);g.addColorStop(.85,P[1]);g.addColorStop(1,P[0]);t.globalAlpha=.86;t.fillStyle=g;t.fill();t.globalAlpha=.5;t.strokeStyle=P[2];t.lineWidth=.7;t.stroke();t.clip();for(let v=-4;v<5;v++){t.globalAlpha=.3;t.lineWidth=v%2?.7:1.1;t.beginPath();t.moveTo(v*.6,-8);t.quadraticCurveTo(v*w*.085,-L*.5,v*w*.105+(R()-.5)*3,-L*.98);t.stroke()}
t.globalAlpha=.16;t.fillStyle='#5a3a10';for(let k=0;k<3;k++){t.beginPath();t.ellipse((R()-.5)*w*.7,-L*(.4+R()*.5),2+R()*5,2+R()*3,R()*3,0,7);t.fill()}t.restore()}
t.globalAlpha=1;for(let i=0;i<150;i++){const a=i*2.4,r=1.25*Math.sqrt(i);t.fillStyle=['#8a5a14','#b98420','#d8a838','#6b4210'][(R()*4)|0];t.beginPath();t.arc(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.94,1.1+R()*1.1,0,7);t.fill()}}
else if(kind===1){for(const [bx,by,mx,my,x,y,s] of[[150,346,120,220,66,70,1],[156,346,150,200,132,26,1.1],[162,346,186,230,196,84,.9]]){const S=[bx,by,mx,my,x,y];stem(S,3,'#7c8258');for(const k of[.18,.3,.4])for(const d of[-1,1]){const [px,py]=at(S,k);leaf(px,py,d*(.35+R()*.3),50*s,4,'#8a9168')}
for(let r=0;r<13;r++){const [px,py]=at(S,.52+r*.04);const w=(r<9?1:1-(r-8)*.17)*11*s;for(const d of[-1,-.35,.35,1]){t.save();t.translate(px+d*w,py+(R()-.5)*4);t.rotate(d*.7);t.fillStyle=['#7565a0','#8d7bb8','#6a578f','#a08fc6'][(R()*4)|0];t.globalAlpha=.88;t.beginPath();t.ellipse(0,0,4.2*s,7.2*s,0,0,7);t.fill();if(R()<.4){t.fillStyle='#b9abd8';t.beginPath();t.arc(0,-6*s,2.6*s,0,7);t.fill()}t.restore()}}}t.strokeStyle='#b08d57';t.lineWidth=3;for(let i=0;i<3;i++){t.beginPath();t.moveTo(142,300+i*4);t.lineTo(168,297+i*4);t.stroke()}}
else{const S=[176,346,150,190,84,22];stem(S,4,'#6f6a38');for(let i=0;i<19;i++){const k=.12+i*.046,[x,y]=at(S,k),l=(i<4?56+i*9:92-(i-3)*5.4)*.95;for(const d of[-1,1]){const a=d*(1.18-i*.012)-.3,X=x+Math.sin(a)*l,Y=y-Math.cos(a)*l;t.strokeStyle='#737a41';t.lineWidth=1.3;t.beginPath();t.moveTo(x,y);t.lineTo(X,Y);t.stroke();const m=Math.max(3,Math.round(l/8));for(let j=1;j<=m;j++){const q=j/m,lx=x+(X-x)*q,ly=y+(Y-y)*q,s=(1-q*.72)*11;for(const e of[-1,1])leaf(lx,ly,a+e*1.05,s,3.1*(1-q*.5),['#7b8a48','#8b9552','#6b7a3e'][(R()*3)|0])}}}}
return c}

// 화면 상태를 맞춥니다. 마을을 다시 그릴 때마다 불려도, 쓰는 중이면 건드리지 않습니다
function wallSync(force){const on=!!room&&!room.lib&&!!R&&!TR,s=$('stage'),w=$('rwall');if(s.classList.contains('wallon')!==on){s.classList.toggle('wallon',on);resize()}
if(!on){wpEnd();s.classList.remove('noted');if(w)wallShut(true),w.remove();wallBook=null;wallOpen='';return}
if(w&&wallBook===room&&(wallOpen||!force)){w.classList.toggle('night',!!env.night);return}
if(w)w.remove();wallBook=room;wallOpen='';wallHang(room)}
function wallHang(b){const G0=hex(blend(G[b.genre]||0x888888,0x2a2018,.22)),w=el('div','');w.id='rwall';w.style.setProperty('--g',G0);w.classList.toggle('night',!!env.night);
const top=el('div','','top'),fr=el('div','','frame');fr.append(coverEl(b));if(yOn(b))fr.append(yMark(b));top.append(fr,wallTicket(b));
const slipQ=wallQs(b),page=wallPage(b),shelf=el('div','','shelf');w.append(top,page);
if(slipQ.length||!visit){const q=slipQ[slipQ.length-1],s=el('button','',q?'slip':'slip none');if(q){s.append(el('p',`“${q.text}”`),el('small',[q.p?`${q.p}쪽`:'',slipQ.length>1?`문장 ${slipQ.length}개 모두 보기`:''].filter(Boolean).join(', ')))}else{const p=el('p','마음에 남은 문장');p.append(wallPen());s.append(p)}s.onclick=()=>wallBig('문장',!q);w.append(s)}
w.append(shelf);$('stage').append(w);wallNotes();wallDress();wallSee?.disconnect();if(window.ResizeObserver){wallSee=new ResizeObserver(wallFit);wallSee.observe(w)}document.fonts?.load('24px "책마을 손글씨"','가').then(wallFit).catch(()=>{})}
function wallTicket(b){const f=wallDay(b.start),e=wallDay(b.end||b.date),d=/^\d{4}/.test(b.start||'')&&(b.end||b.date)?Math.round((Date.parse(b.end||b.date)-Date.parse(b.start))/864e5)+1:0,o=el(visit?'div':'button','','tick'),i=el('div',''),st=el('div','','stub');st.append(el('span',b.genre));i.append(st,el('b',b.title),el('small',b.author||''));
const when=f&&e&&f!==e?[f,`~ ${e}`]:[e||f];const D=el('span','','days');for(const x of when.filter(Boolean))D.append(el('div',x));if(!when[0]&&!visit)D.append('읽은 날 적기',wallPen()),D.querySelector('svg').setAttribute('style','width:17px;height:17px;margin-left:5px;vertical-align:-3px;fill:none;stroke:currentColor;stroke-width:1.8');
i.append(D);const n=[d>0&&!(+b.re>1)?`${d}일 동안`:'',b.pages?`${b.pages}쪽`:''].filter(Boolean).join(', ');if(n)i.append(el('small',n));i.append(el('span',+b.re>1?`${b.re}번`:'완독','stamp'));o.append(i);if(!visit){o.setAttribute('aria-label',`독서표, ${b.title}. 기록 수정`);o.onclick=()=>edit(b)}return o}
function wallHead(b,name){const h=el('header','');if(name)h.append(el('span',name));else{if(visit){if(b.star)h.append(el('span',starText(b.star)))}else h.append(starRow(b.star||0,v=>{b.star=v||'';store();list()}))}return h}
function wallPage(b){const p=el('div','','page'),t=el('div','','txt');p.append(el('i','','tape'),pressed(b),wallHead(b));if(b.memo)t.textContent=b.memo;else if(!visit){t.classList.add('hint');t.append('감상 쓰기',wallPen())}if(b.memo||!visit){t.tabIndex=0;t.setAttribute('role','button');t.onclick=()=>wallBig('감상',!b.memo);t.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t.onclick()}}}if(guestPage(b)){const n=guestHas(b)[0];t.replaceChildren();t.classList.toggle('hint',!n);if(n){t.textContent=n.text;t.setAttribute('translate','no')}else t.append('메모 남기기',wallPen());t.tabIndex=0;t.setAttribute('role','button');t.onclick=()=>guestOpen(b);t.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t.onclick()}}}
p.append(t,el('div','','foot'));return p}
// ---------- 친구가 남긴 메모 ----------
// 메모를 받고 보내는 일은 cloud.js의 guestNotes(책), guestOpen(책), guestCan(책)이 맡고, 여기서는 벽에 붙이기만 합니다. 그 함수가 없으면 아무것도 보이지 않습니다
const guestHas=b=>typeof guestNotes==='function'&&guestNotes(b)||[],guestOk=b=>!!visit&&typeof guestCan==='function'&&!!guestCan(b),
// 구경하는 집에 보이는 감상이 없으면 큰 종이가 메모 자리가 됩니다
guestPage=b=>guestOk(b)&&!b.memo;
function wallRow(b){const l=guestPage(b)?[]:guestHas(b),ask=!l.length&&guestOk(b)&&!guestPage(b);if(!l.length&&!ask)return null;const r=el('button','','notes');r.type='button';
for(const n of l.slice(0,2)){const c=el('span',''),p=el('p',n.text),w=el('small',n.name||'');p.setAttribute('translate','no');w.setAttribute('translate','no');c.append(p);if(n.name)c.append(w);r.append(c)}
if(ask){const c=el('span',''),p=el('p','메모 남기기');p.append(wallPen());c.append(p);r.append(c)}if(l.length>2)r.append(el('em',`메모 ${l.length}장 모두 보기`));r.onclick=()=>guestOpen(b);return r}
// 메모가 바뀌면 그 자리만 다시 그립니다
function wallNotes(){const w=$('rwall'),b=wallBook;if(!w||!b)return;w.querySelector(':scope>.notes')?.remove();const r=wallRow(b);if(r)w.querySelector(':scope>.shelf').before(r);if(guestPage(b))w.querySelector(':scope>.page:not(.big)').replaceWith(wallPage(b));const s=$('stage');if(s.classList.contains('noted')!==!!r){s.classList.toggle('noted',!!r);resize()}wallFit()}
// 종이 한 장을 크게 엽니다. 열려 있으면 내용만 바꿉니다. 단추를 눌러도 저절로 닫지 않으니 닫을 때는 wallShut()을 부릅니다. 돌려주는 종이의 say(글)로 아래에 알림을 적습니다
function wallSheet(what,body,acts=[]){const w=$('rwall'),b=wallBook;if(!w||!b)return null;const old=w.querySelector('.big');if(old){clearTimeout(wallT);if(old.save&&!old.save())return null;old.remove()}wallOpen=what||'종이';w.classList.add('open');const p=el('div','','page big'),A=el('div','','acts'),m=el('small','');m.setAttribute('role','status');p.setAttribute('role','dialog');p.setAttribute('aria-label',what);
A.append(m);for(const [t,f,c] of acts){const x=el('button',t,c);x.type='button';x.onclick=f;A.append(x)}p.say=t=>{m.textContent=t||''};p.append(el('i','','tape'),wallHead(b,what),body,A);w.append(p);const a=p.querySelector('textarea');if(a){$('stage').scrollIntoView({block:'start'});a.focus({preventScroll:true})}wallKeys();return p}
// 감상이 종이보다 길면 마지막 줄에 '더 읽기'를 답니다. 줄이 반만 보이지 않게 높이를 줄에 맞춥니다
function wallFit(){const t=document.querySelector('#rwall>.page:not(.big) .txt');if(!t)return;t.style.flex='';t.style.height='';t.querySelector('.more')?.remove();const h=Math.floor(t.clientHeight/32)*32;if(h<32)return;const over=t.scrollHeight>t.clientHeight+4;t.style.flex='none';t.style.height=h+'px';if(over)t.append(el('span','더 읽기','more'));wallSeat()}
// 자물쇠 단추(lockBtn)는 index.html이 만듭니다. pb가 1인 글만 친구에게 보입니다. 새로 쓰는 글은 열린 채로 시작하고, 자물쇠가 없는 동안에는 pb를 적지 않습니다
const wallLocks=()=>!visit&&typeof lockBtn==='function';
// 종이를 떼어 가까이 봅니다. 쓰는 동안 저절로 저장합니다
function wallBig(what,write){const w=$('rwall'),b=wallBook;if(!w||!b)return;w.querySelector('.big')?.remove();wallOpen=what;w.classList.add('open');const p=el('div','','page big'),A=el('div','','acts'),m=el('small','');m.setAttribute('role','status');p.setAttribute('role','dialog');p.setAttribute('aria-label',what);
const btn=(t,f,c)=>{const x=el('button',t,c);x.onclick=f;A.append(x);return x};A.append(m);if(wallLocks()&&what==='감상')A.append(lockBtn(b,store));p.append(el('i','','tape'),wallHead(b,what==='문장'?'마음에 남은 문장':''));if(what!=='문장')p.insertBefore(pressed(b),p.lastChild);
if(write){const a=document.createElement('textarea');a.className='txt';a.id='wallt';a.setAttribute('aria-label',what);a.maxLength=what==='문장'?500:5000;if(what==='감상'){a.value=b.memo||'';let tapped=false,had=b.pb;
// 쓰는 중에 직접 누른 자물쇠는 그대로 둡니다
const relock=()=>{if(b.pb===had||!wallLocks())return;had=b.pb;const o=A.querySelector('.lock');if(o){const n=lockBtn(b,store);n.classList.add('lock');n.addEventListener('click',()=>{tapped=true;had=b.pb});o.replaceWith(n)}},L=m.nextSibling;if(L){L.classList.add('lock');L.addEventListener('click',()=>{tapped=true;had=b.pb})}const save=()=>{clearTimeout(wallT);wallT=0;if(a.value.trim()===(b.memo||''))return true;const was=b.memo,pb=b.pb;b.memo=a.value.trim().slice(0,5000);if(wallLocks()&&!was&&b.memo&&!tapped&&pb===undefined)b.pb=1;if(!b.memo)delete b.pb;if(store()){relock();return true}b.memo=was;if(pb===undefined)delete b.pb;else b.pb=pb;m.textContent='저장 공간이 모자라 저장하지 못했어요.';return false};a.oninput=()=>{clearTimeout(wallT);wallT=setTimeout(save,500)};a.onchange=save;p.save=save}
else p.save=()=>{const text=a.value.trim().slice(0,500);if(!text)return true;(cfg.quotes=cfg.quotes||[]).push({text,book:b.title.slice(0,60),...(wallLocks()?{pb:1}:{})});a.value='';keep();quotes();return true};
p.append(a);btn('다 썼어요',()=>wallShut(),'go');p.append(A);w.append(p);$('stage').scrollIntoView({block:'start'});a.focus({preventScroll:true});a.setSelectionRange(a.value.length,a.value.length)}
else{const t=el('div','','txt');t.tabIndex=0;if(what==='문장'){const u=el('ul','','ql');for(const q of wallQs(b).reverse()){const li=el('li','“'+q.text+'”');if(q.p)li.append(el('em',`  ${q.p}쪽`));if(q.my)li.append('\n',el('em',q.my));if(wallLocks())li.append(lockBtn(q,keep));u.append(li)}t.append(u);t.classList.add('no')}else t.textContent=b.memo||'';p.append(t);if(!visit)btn(what==='문장'?'문장 더 적기':'이어 쓰기',()=>wallBig(what,true));btn('닫기',()=>wallShut(),'go');p.append(A);w.append(p)}}
function wallShut(quiet){const p=document.querySelector('#rwall .big');clearTimeout(wallT);if(p&&p.save&&!p.save()&&!quiet)return;wallOpen='';if(!p)return;p.remove();$('rwall')?.classList.remove('open');if(p.save)list();if(!quiet)wallSync(true)}
addEventListener('pagehide',()=>document.querySelector('#rwall .big')?.save?.());document.addEventListener('visibilitychange',()=>{if(document.hidden&&wallOpen==='감상')document.querySelector('#rwall .big')?.save?.()});
addEventListener('resize',()=>{if($('rwall')&&!wallOpen)resize()});
// 자판이 올라오면 쓰는 종이를 남은 화면에 맞춰 '다 썼어요'가 가려지지 않게 합니다
const wallKeys=()=>{const v=window.visualViewport,p=document.querySelector('#rwall .big'),a=$('wallt');if(!v||!a||!p)return;p.style.height='';p.style.bottom='';const q=p.getBoundingClientRect(),room1=v.offsetTop+v.height-q.top-8;if(room1<q.height){p.style.bottom='auto';p.style.height=Math.max(230,room1)+'px'}};
window.visualViewport?.addEventListener('resize',wallKeys);window.visualViewport?.addEventListener('scroll',wallKeys);
// 벽을 똑바로 마주 봅니다. 화면 비율이 달라도 벽의 너비가 같게 거리를 셉니다
function wallCam(){const d=WALLW/(cam.aspect*2*Math.tan(cam.fov*Math.PI/360)),y=.3+WALLW/cam.aspect/2;cam.position.set(0,y,-3.6+d);cam.lookAt(0,y,-3.6)}
