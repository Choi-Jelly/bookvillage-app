// ---------- 나누는 그림: 마을 사진, 문장 그림, 한 해 그림, 완독 그림, 영화가 함께 쓰는 것 ----------
// 그림은 모두 인스타그램 스토리에 꽉 차는 세로(9:16, 1080×1920)입니다. 위 250, 아래 250 픽셀 안쪽에만 글을 적어 스토리 단추에 가리지 않게 합니다.
// 다른 사이트에서 받은 책 표지(cover.js)는 나누는 그림에 절대 넣지 않습니다.
// 이 파일은 index.html의 본문보다 먼저 읽히고, index.html의 함수는 불릴 때 찾아 씁니다.
const SHW=1080,SHH=1920,shTitle='"책마을 제목",sans-serif';
// ---------- 마을 이름과 기록 표시 ----------
// 처음에는 켜져 있고, 끄면 모든 그림과 영화에서 함께 빠집니다
const markOn=()=>cfg.mark!==0,markSet=on=>{if(on)delete cfg.mark;else cfg.mark=0;keep()};
// 친구 마을에서는 내 기록을 적지 않습니다
function markFacts(){if(visit)return[];const n=streak(),m=today().slice(0,7),k=books.filter(b=>endOf(b).startsWith(m)).length;return[n>1&&`${n}일 연속 독서`,k&&`이번 달 ${k}권`].filter(Boolean)}
// 작은 집 그림과 마을 이름, 그 아래 기록 한 줄. y는 표시의 가운데, W는 그림의 너비
function markDraw(x,W,y,a=1){if(!markOn())return;const k=W/1080,nm=(visit?visit.name:cfg.name)||'책마을',L=markFacts().map(s=>LT(s)).join('  ·  ');x.save();x.globalAlpha*=a;x.shadowColor='transparent';x.textBaseline='alphabetic';x.textAlign='left';
let f=40;do x.font=`${f*k}px ${shTitle}`;while(x.measureText(nm).width>620*k&&--f>20);const nw=x.measureText(nm).width,nf=x.font;x.font=`${28*k}px ${shTitle}`;const lw=L?x.measureText(L).width:0,ic=46*k,g=18*k,w=ic+g+Math.max(nw,lw)+64*k,h=(L?112:78)*k,X=(W-w)/2,Y=y-h/2;
x.fillStyle='rgba(18,44,37,.66)';filmRound(x,X,Y,w,h,h/2>40*k?40*k:h/2);x.fill();
const cx=X+32*k+ic/2,cy=y;x.fillStyle='#fff8e4';x.beginPath();x.moveTo(cx-25*k,cy-1*k);x.lineTo(cx,cy-25*k);x.lineTo(cx+25*k,cy-1*k);x.closePath();x.fill();x.fillRect(cx-18*k,cy-2*k,36*k,25*k);x.fillStyle='#ffc94d';x.fillRect(cx-6*k,cy+6*k,12*k,17*k);
const T=X+32*k+ic+g;x.fillStyle='#fff8e4';x.font=nf;x.fillText(nm,T,L?y-4*k:y+13*k);if(L){x.font=`${28*k}px ${shTitle}`;x.fillStyle='#cfe9dc';x.fillText(L,T,y+36*k)}x.restore()}
// ---------- 보내기와 저장 ----------
const shareCan=f=>{try{return!!navigator.canShare?.({files:[f]})}catch(e){return false}};
function shareSave(f,say,t='저장했어요. 갤러리나 다운로드 폴더에 있어요.'){if(IOS&&shareCan(f))return shareSend(f,say);const u=URL.createObjectURL(f),a=el('a','');a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);say(t)}
// 휴대폰의 공유 창을 엽니다. 공유 창이 없는 기기(주로 컴퓨터)에서는 저장하고 알려 줍니다
async function shareSend(f,say){if(!f)return;if(!shareCan(f))return shareSave(f,say,'이 기기에는 공유 창이 없어서 파일로 저장했어요. 인스타그램에서 이 파일을 골라 올려 주세요.');try{await navigator.share({files:[f]});say('')}catch(e){say(e.name==='AbortError'?'':'보내지 못했어요. 다시 눌러 주세요.')}}
// ---------- 마을 그림 한 장 ----------
// 지금 화면과 상관없이 마을을 깨끗하게 그려 옵니다. g가 있으면 그 장르 마을, b가 있으면 그 책의 집을 가까이. 3D를 쓸 수 없으면 null
// w와 h는 그림의 크기(없으면 9:16)
function shareScene(g,b,w=SHW,h=SHH){if(!R||TR||FE||filmOn||snapOn||snapW||R.getContext().isContextLost())return null;const was=[view,mode,pan,zoom,reach,sel,room,angle,pick],D=[SNAP.w,SNAP.h],cd=$('card').hidden?null:[...$('card').childNodes],here=me&&[me.x,me.z,me.face];
try{SNAP.w=w;SNAP.h=h;room=null;mode=null;pan=[0,0];zoom=1;view=g||'all';if(g)pick=g;draw();snapSet(!g);let Z=snapLook(h>w?'비스듬':'위');const s=b&&spots.find(s=>s.b===b);if(s){const S=snapS;Z={z:S.d*S.h/7,x:s.x,y:s.z,az:S.az,el:.5}}return snapDraw(snapFix(Z),1,true)}catch(e){console.error(e);return null}
finally{[SNAP.w,SNAP.h]=D;snapOff();[view,mode,pan,zoom,reach,sel,room,angle,pick]=was;try{draw();if(here&&me){[me.x,me.z,me.face]=here;putMe()}if(cd){$('card').replaceChildren(...cd);$('card').hidden=false}pan=was[2];zoom=was[3];reach=was[4];if(!room)wilds();resize();render()}catch(e){console.error(e)}}}
const shareNew=()=>{const c=document.createElement('canvas');c.width=SHW;c.height=SHH;return c},
// 그림을 틀에 꽉 채웁니다. ky는 세로로 어디를 남길지(0 위, 1 아래)
shareFit=(x,im,X,Y,w,h,ky=.5)=>{const k=Math.max(w/im.width,h/im.height);x.drawImage(im,(im.width-w/k)/2,(im.height-h/k)*ky,w/k,h/k,X,Y,w,h)};
// ---------- 그림 창 ----------
// make()는 지금 설정으로 그림(canvas)을 그립니다. 표시를 켜고 끌 때마다 다시 부릅니다
let picF=null,picU='',picMake=null,picName='',picThen=null,picN=0;
function picUI(){if($('pics'))return;const d=$('pic'),s=el('style','');s.textContent=`#picv{display:block;margin:0 auto;width:min(100%,calc((92vh - 250px)*.5625));width:min(100%,calc((92dvh - 250px)*.5625));min-width:170px;aspect-ratio:9/16;border-radius:14px;background:var(--card)}#pic .sho{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;margin-top:6px}#pic .sho input{width:24px;height:24px;flex:none;accent-color:var(--accent)}#pic .shb{display:flex;gap:8px;margin-top:6px}#pic .shb button{flex:1}#picm{margin:8px 0 0}#picm:empty{display:none}`;document.head.append(s);
d.querySelector('p')?.remove();const o=el('label','','sho'),i=el('input','');i.type='checkbox';i.id='pick';o.append(el('span','마을 이름과 기록 넣기'),i);const n=el('div','','shb'),a=el('button','공유하기','go'),v=el('button','저장하기'),m=el('p','');a.id='picw';v.id='pics';m.id='picm';m.setAttribute('aria-live','polite');n.append(a,v);d.append(o,n,m);const say=t=>m.textContent=t;
a.onclick=()=>shareSend(picF,say);v.onclick=()=>picF&&shareSave(picF,say);i.onchange=()=>{markSet(i.checked);picDrawn()};d.addEventListener('close',()=>{if(d.open)return;picN++;if(picU)URL.revokeObjectURL(picU);picU='';picF=null;picMake=null;$('picv').removeAttribute('src');const t=picThen;picThen=null;t?.()})}
async function picDrawn(){const n=++picN;$('pics').disabled=$('picw').disabled=true;const c=picMake(),b=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));c.width=c.height=0;if(n!==picN)return;if(!b){$('picm').textContent='그림을 만들지 못했어요. 다시 눌러 주세요.';return}picF=new File([b],LT(`책마을-${picName}-${today()}.jpg`),{type:'image/jpeg'});const u=URL.createObjectURL(b),o=picU;picU=u;$('picv').src=u;if(o)setTimeout(()=>URL.revokeObjectURL(o),1000);$('pics').disabled=$('picw').disabled=false}
async function showPic(title,name,make,then){picUI();try{await Promise.race([Promise.all([document.fonts.load('40px "책마을 제목"','가나다 1'),document.fonts.load(`50px ${filmPen}`,'가나다 1')]),filmWait(2500)])}catch(e){}picMake=make;picName=name;picThen=then||null;$('picv').alt=title;$('pict').textContent=title;$('picm').textContent='';$('pick').checked=markOn();if(!$('pic').open)$('pic').showModal();await picDrawn()}
// ---------- 문장 그림 ----------
function quoteCard(q){const b=books.find(o=>o.title===q.book),h=hash(q.text),g=b?G[b.genre]:num(DYE[h%8]),sc=shareScene(b&&b.status!=='읽고 싶음'?b.genre:null);
showPic('문장 그림','문장',()=>{const c=shareNew(),t=c.getContext('2d');if(sc)shareFit(t,sc,0,0,SHW,SHH);else{const k=t.createLinearGradient(0,0,700,SHH);k.addColorStop(0,hex(blend(g,0xffffff,.74)));k.addColorStop(1,hex(blend(g,0xfff4e0,.5)));t.fillStyle=k;t.fillRect(0,0,SHW,SHH)}
// 문장을 적은 종이. 글이 길면 글자를 줄이고 종이를 늘립니다
t.textBaseline='alphabetic';let z=78,L;do{t.font=`${z}px ${filmPen}`;L=wrap(t,q.text,760);z-=3}while(L.length*z*1.5>780&&z>26);z+=3;const lh=z*1.5,src=LT([q.book,q.p?q.p+'쪽':''].filter(Boolean).join(', ')),P=L.length*lh+(src?250:170),X=90,w=SHW-180,Y=Math.max(210,sc?250:860-P/2);
t.save();t.shadowColor='rgba(20,40,34,.3)';t.shadowBlur=50;t.shadowOffsetY=16;t.fillStyle='rgba(255,252,243,.95)';filmRound(t,X,Y,w,P,40);t.fill();t.restore();t.fillStyle=hex(blend(g,0x101820,.1));t.font='150px Georgia,serif';t.fillText('“',X+52,Y+128);
t.fillStyle='#22302c';t.font=`${z}px ${filmPen}`;L.forEach((l,i)=>t.fillText(l,X+72,Y+92+(i+.75)*lh));if(src){t.font=`34px ${shTitle}`;t.fillStyle='#5a6b66';t.textAlign='right';t.fillText(src,X+w-64,Y+P-52,w-128);t.textAlign='left'}markDraw(t,SHW,1600);return c})}
// ---------- 한 해 돌아보기 그림 ----------
function yearCard(){const y=String(statY),f=books.filter(b=>endOf(b).startsWith(y)),lg=logs.filter(l=>l.d.startsWith(y));
const pg=f.reduce((a,b)=>a+(+b.pages||0),0),mn=lg.reduce((a,l)=>a+l.m,0),by={};f.forEach(b=>by[b.genre]=(by[b.genre]||0)+1);const top=Object.entries(by).sort((a,b)=>b[1]-a[1])[0],au={};f.forEach(b=>b.author&&(au[b.author]=(au[b.author]||0)+1));const ta=Object.entries(au).sort((a,b)=>b[1]-a[1])[0],best=f.filter(b=>b.star).sort((a,b)=>b.star-a.star||endOf(b).localeCompare(endOf(a)))[0],mo=Array.from({length:12},(_,i)=>f.filter(b=>+endOf(b).slice(5,7)===i+1).length),mi=mo.indexOf(Math.max(...mo));
const rows=[pg&&['넘긴 쪽수',`${pg.toLocaleString(LOCALE)}쪽`],mn&&['읽은 시간',hm(mn)],top&&['가장 큰 마을',`${top[0]} ${top[1]}권`],ta&&ta[1]>1&&['자주 만난 작가',`${ta[0]} ${ta[1]}권`],f.length&&['가장 많이 읽은 달',`${mi+1}월 ${mo[mi]}권`],best&&['가장 좋았던 책',short(best.title,18)]].filter(Boolean).slice(0,5);
// 아래의 줄 수에 맞춰 마을 그림의 높이를 정합니다
const box=1310-rows.length*84,ty=170,Y=ty+170,bh=box-Y,sc=shareScene(null,null,960,bh);
showPic(`${y}년 돌아보기`,y,()=>{const c=shareNew(),t=c.getContext('2d');t.fillStyle='#f7f2e6';t.fillRect(0,0,SHW,SHH);t.textBaseline='alphabetic';
t.fillStyle='#1f3a34';t.font=`84px ${shTitle}`;t.textAlign='center';t.fillText(`${y}년의 책마을`,SHW/2,ty+80,960);if(!markOn()&&cfg.name){t.font=`38px ${shTitle}`;t.fillStyle='#5a6b66';t.fillText(cfg.name,SHW/2,ty+138,900)}t.textAlign='left';
t.save();filmRound(t,60,Y,960,bh,40);t.clip();if(sc)shareFit(t,sc,60,Y,960,bh);else{t.fillStyle='#cfe3d4';t.fillRect(60,Y,960,bh)}t.restore();
t.fillStyle='#b8432a';t.font=`150px ${shTitle}`;const n=String(f.length);t.fillText(n,60,box+145);const w=t.measureText(n).width;t.fillStyle='#1f3a34';t.font=`46px ${shTitle}`;t.fillText('권을 다 읽고 집을 지었어요',84+w,box+137,930-w);
rows.forEach(([a,b],i)=>{const Q=box+236+i*84;t.font=`34px ${shTitle}`;t.fillStyle='#5a6b66';t.fillText(a,60,Q);t.font=`38px ${shTitle}`;t.fillStyle='#1f3a34';t.textAlign='right';t.fillText(b,1020,Q,640);t.textAlign='left';t.fillStyle='#ddd4be';t.fillRect(60,Q+24,960,2)});markDraw(t,SHW,1640);return c})}
// ---------- 완독한 순간 ----------
// festival.js가 불꽃이 가장 클 때 찍어 둔 그림(feShotC)을 씁니다. 축제가 나오지 않은 때에는 새로 선 집을 찍습니다
let feShotC=null;
function finishCard(b,then){const sc=feShotC?.b===b?feShotC.c:shareScene(b.genre,b);
showPic('완독한 순간','완독',()=>{const c=shareNew(),t=c.getContext('2d');t.fillStyle='#2f4a5a';t.fillRect(0,0,SHW,SHH);if(sc)shareFit(t,sc,0,0,SHW,SHH);let g=t.createLinearGradient(0,0,0,620);g.addColorStop(0,'rgba(10,16,38,.62)');g.addColorStop(1,'rgba(10,16,38,0)');t.fillStyle=g;t.fillRect(0,0,SHW,620);
t.textBaseline='alphabetic';let z=92,L;do{t.font=`${z}px ${filmPen}`;L=wrap(t,`『${b.title}』`,880);z-=4}while(L.length>2&&z>44);z+=4;if(L.length>3){L.length=3;L[2]=L[2].slice(0,-1)+'…'}let Y=(L.length>1?165:215)+z*.3;for(const l of L){filmText(t,l,SHW/2,Y,z,{max:900});Y+=z*1.12}filmText(t,'다 읽었어요!',SHW/2,sc===feShotC?.c?745:Y+10,64,{max:900,c:'#ffe08a'});markDraw(t,SHW,sc===feShotC?.c?1822:1640);return c},then)}
