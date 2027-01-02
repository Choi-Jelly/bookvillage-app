// ---------- 프리미엄 세트의 생김새 ----------
// premium.js는 이름과 파는 방법, 여기는 모양입니다. 사람과 같은 찰흙 인형이 되도록 조각은 적고 굵고 둥글게, 색은 부드럽게, 번쩍임 없이 만듭니다.
// 계절 세트(season.js)도 같은 도구를 씁니다
const cs={
b:(c,x,y,z,a,b=a,d=a,r)=>{const m=fkBall(a,b,d,c,x,y,z);if(r)m.rotation.set(...r);return m},
t:(P,f,c)=>taper(P,f,c),
at:(x,y,z,r,fn,k=1)=>at3(x,y,z,()=>{world.rotation.set(...r);fn()},k),
// 통통한 깃털, 꼬리, 꽃잎: 뿌리가 원점이고 위로 뻗습니다. tip이 있으면 끝 색이 다릅니다
puff(l,w,c,tip,d=.6,bend=0){const P=[[0,0,0],[bend*.35,l*.34,0],[bend*.8,l*.7,0],[bend,l,0]],f=t=>w*Math.pow(Math.sin(Math.PI*Math.min(1,.14+Math.min(1,t)*.86)),.72)+.0008;const a=taper(P,f,c);a.scale.z=d;if(tip){const q=taper(P,t=>f(t)+.0022,tip,.66,1);q.scale.z=d;const k=fkBall(.001,.001,.001,tip,0,l,0)}},
// 머리에 두르는 테
band(c,y=.262,w=.021,r=.262){const q=ring(r,w,c,0,y,-.018);q.rotation.x=1.571;q.scale.y=.93;return q},
on(a,y,fn,r=.262,k=1){at3(Math.sin(a)*r,y,-.018+Math.cos(a)*r*.93,()=>{world.rotation.y=a;fn()},k)},
blossom(r,c,m=0xf3c860){for(let i=0;i<5;i++)cs.b(c,Math.sin(i*1.2566)*r*.56,Math.cos(i*1.2566)*r*.56,0,r*.44,r*.44,r*.2);cs.b(m,0,0,r*.14,r*.26,r*.26,r*.14)},
star(r,c){for(let i=0;i<5;i++)cs.at(0,0,0,[0,0,-i*1.2566],()=>{const q=taper([[0,0,0],[0,r*.5,0],[0,r,0]],t=>r*.36*(1-t*.72),c);q.scale.z=.55;cs.b(c,0,r*.98,0,r*.105,r*.105,r*.06)});cs.b(c,0,0,0,r*.4,r*.4,r*.24)},
// 동물 몸을 탈것으로: o로 몸 길이나 머리 자리를 바꿉니다
beast(k,c,s,o,c2){const w=world;ZB=[];ZR=o||{};ZOO[k](c,c2);const L=ZB;ZB=ZR=null;world=w;const g=new THREE.Group();g.scale.setScalar(s);for(const q of L)g.add(q[2]);w.add(g);return g},
saddle(c,line,y,z,r=.15){cs.b(c,0,y,z,r,.035,r*1.05);const q=ring(r*.96,.013,line,0,y+.006,z);q.rotation.x=1.571;q.scale.y=1.05},
cloud(x,y,z,k,c=0xfbf8ff){for(const [a,b,d,r] of[[-.13,0,0,.1],[0,.035,.02,.13],[.14,0,0,.1],[.03,-.02,.08,.1],[-.05,-.01,-.07,.1]])cs.b(c,x+a*k,y+b*k,z+d*k,r*k,r*.8*k,r*k)},
// 망토: 어깨에서 퍼지는 부드러운 천. 안쪽 색을 따로 둡니다
cape(c,inn,l=.47,w=3.5,wave=7){const N=40,M=12;for(const [q,cc] of[[0,c],[1,inn]]){const P=[],I=[];for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const t=j/M,a=Math.PI+(i/N-.5)*w*(1-.06*t),r=.165+.19*Math.pow(t,.8)-q*.008+.016*t*Math.cos((i/N-.5)*wave*6.2832);P.push(Math.sin(a)*r,-.035-l*t-.014*t*Math.cos((i/N-.5)*wave*6.2832),-.01+Math.cos(a)*r)}for(let j=0;j<M;j++)for(let i=0;i<N;i++){const e=j*(N+1)+i;q?I.push(e,e+1,e+N+1,e+1,e+N+2,e+N+1):I.push(e,e+N+1,e+1,e+1,e+N+1,e+N+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();mesh(g,cc,0,0,0)}}};
function claySets(){
const {b,t,at,puff,band,on}=cs;
// ===== 구미호 =====
const IV=0xfbf4e8,RO=0xc9585f,BL=0x8db8e2,RK=0xf0aeb0;
CLOTHES['달빛 도포']=K1('Hand',['Wide',IV],['Dopo',IV],['GiNeck',RO],['Obi',RO],['Pants',RO],['Dark',0x6a4038]);
CTOP['달빛 도포']=()=>at(.1,-.3,.2,[-.1,.3,.5],()=>t([[-.036,.03,0],[-.046,-.006,0],[-.012,-.04,0],[.03,-.034,0]],q=>.0015+.013*Math.sin(Math.PI*q),0xf0cf7c));
HAT2['여우 가면']=()=>{for(const s of[-1,1])at(s*.15,.325,-.02,[0,0,-s*.3],()=>{puff(.16,.062,IV,0,.6);at3(0,.012,.026,()=>puff(.11,.036,RK,0,.4))});
at(.205,.3,.1,[-.35,.8,-.3],()=>{b(IV,0,0,0,.088,.08,.04);b(IV,0,-.03,.03,.036,.028,.034);b(0x5a3a34,0,-.022,.064,.011,.008,.007);for(const s of[-1,1]){at(s*.056,.05,0,[0,0,-s*.35],()=>puff(.06,.027,IV,RO,.55));const e=mesh(new THREE.TorusGeometry(.015,.0045,6,10,2.6),0x5a3a34,s*.038,.004,.038);e.rotation.set(0,s*.35,.27);b(RK,s*.056,-.022,.03,.014,.009,.006)}b(RO,0,.04,.037,.009,.016,.005)})};
ITEMS['푸른 여우불']=()=>{at3(0,.0,.05,()=>{puff(.27,.088,BL,0,.85,.03);at3(0,.012,.032,()=>puff(.17,.058,0xd9ecfa,0,.85,.018));for(const s of[-1,1])b(0x3d5f86,s*.02,.07,.083,.0068,.0105,.004)});b(BL,.12,.19,.05,.019,.024,.019);b(BL,-.1,.26,.04,.014,.018,.014)};
BACK2['아홉 꼬리']=()=>{for(let i=0;i<9;i++){const a=(i-4)*.34,f=i%2;at(Math.sin(a)*.03,-.41,-.17-f*.055,[-.28-f*.1,0,-a],()=>puff(.43-Math.abs(i-4)*.014,.078,f?0xf3e9dc:IV,BL,.85,(i-4)*.012))}};
MYRIDE['달 그네']=[.4,()=>{at(0,.84,-.1,[0,0,.28],()=>{const P=Array.from({length:17},(_,i)=>{const a=.85-i*.305;return[Math.cos(a)*.7,Math.sin(a)*.7,0]});t(P,q=>.012+.17*Math.pow(Math.sin(Math.PI*q),.9),0xf8dc8c);b(0xf8dc8c,...P[0],.026);b(0xf8dc8c,...P[16],.026);for(const s of[-1,1]){const e=mesh(new THREE.TorusGeometry(.034,.0095,6,12,2.6),0x8a6a3c,0,0,0);e.position.set(s*.075-.18,-.63,.163);e.rotation.z=3.4-.28}b(0xf2b0a0,-.35,-.65,.13,.035,.022,.012);b(0xf2b0a0,.0,-.7,.15,.035,.022,.012)});
for(const [x,y,z,k] of[[-.36,.06,.1,.95],[.36,.06,.06,1],[0,.03,-.16,1]])cs.cloud(x,y,z,k);for(const [x,y,r] of[[-.72,1.2,.06],[.72,.98,.07],[.6,1.4,.045]])at3(x,y,-.1,()=>cs.star(r,0xf8dc8c))},.58];
// ===== 불사조 =====
const CO=0xdb5f47,AP=0xf2a260,BU=0xf9dc97;
CLOTHES['불꽃 예복']=K1('Hand',['Wide',CO],['Coat',CO],['CoatLine',BU],['Belt',BU],['Shirt',0xfbf0da],['Pants',0x8a4638],['Dark',0x6a372c]);
CTOP['불꽃 예복']=()=>{for(const s of[-1,1])for(let i=0;i<3;i++)at(s*(.06+i*.034),-.055-i*.012,.12-i*.05,[2.6,s*(.5+i*.4),0],()=>puff(.085,.032,[BU,AP,BU][i],0,.35))};
HAT2['불꽃 왕관']=()=>{band(BU);for(let i=0;i<5;i++){const a=(i-2)*.56,h=[.11,.15,.2,.15,.11][i];on(a,.262,()=>{at(0,0,0,[-.08,0,0],()=>{puff(h,.052,CO,0,.72,.012);at3(0,.006,.018,()=>puff(h*.62,.031,AP,0,.72,.006))})})}};
ITEMS['불사조 깃털']=()=>{t([[0,-.16,.05],[0,-.02,.05],[0,.08,.05]],()=>.011,BU);at3(0,.02,.05,()=>{puff(.33,.078,CO,AP,.3,.05);at3(.004,.03,.014,()=>puff(.2,.04,BU,0,.3,.026))})};
BACK2['불꽃 날개']=()=>{for(const s of[-1,1]){for(let i=0;i<5;i++)at(s*(.055+i*.012),-.15-i*.035,-.19-i*.006,[-.12,s*.3,-s*(.5+i*.42)],()=>puff(.4-i*.045,.07,CO,AP,.34,-s*.03));for(let i=0;i<4;i++)at(s*(.055+i*.012),-.16-i*.035,-.165-i*.005,[-.12,s*.3,-s*(.6+i*.46)],()=>puff(.24-i*.025,.056,AP,BU,.34,-s*.015))}};
MYRIDE['불사조']=[.62,()=>{b(CO,0,.4,-.04,.25,.23,.33,[-.1,0,0]);b(AP,0,.37,.12,.19,.18,.2);at3(0,.86,.36,()=>{zHead(CO,.185,.155,.16,(x,y,z)=>z>.2&&y<-.1&&Math.abs(x)<.55?BU:0);zEye(.078,.004);t([[0,-.02,.14],[0,-.03,.18],[0,-.055,.205]],q=>.03*(1-q*.85),0xe9a53c);for(let i=0;i<3;i++)at(0,.13,.03-i*.05,[-.3-i*.45,0,0],()=>puff(.15-i*.02,.036,[AP,BU,AP][i],0,.7))},1.35);t([[0,.42,.12],[0,.58,.26],[0,.72,.34]],q=>.15-.03*q,CO);
for(const s of[-1,1]){for(let i=0;i<5;i++)at(s*.2,.5-i*.012,.1-i*.075,[-.5-i*.1,0,-s*(1.05+i*.12)],()=>puff(.62-i*.06,.1,CO,AP,.34,s*.05));for(let i=0;i<4;i++)at(s*.2,.53-i*.01,.1-i*.07,[-.5-i*.1,0,-s*(1.0+i*.12)],()=>puff(.36-i*.03,.075,AP,BU,.34,s*.03));b(BU,s*.1,.13,.06,.05,.035,.075);t([[s*.1,.25,.02],[s*.1,.13,.04]],()=>.022,BU)}
for(let i=0;i<5;i++)at(0,.42,-.28,[-1.5+Math.abs(i-2)*.1,0,(i-2)*.3],()=>puff(.62-Math.abs(i-2)*.06,.085,i%2?AP:CO,BU,.4));cs.saddle(0x8a4638,BU,.625,-.07)},.58];
// ===== 로봇 조종사 =====
const SW=0xf4f2ea,NV=0x4f6080,OR=0xee8d55,MT=0x93d8d6;
CLOTHES['파일럿 슈트']=K1(['Hand',NV],['Long',SW],['Cuff',OR],['Jacket',SW],['Rib',NV],['Belt',OR],['Jog',NV],['Rubber',SW]);
CTOP['파일럿 슈트']=()=>{b(NV,0,-.16,.178,.05,.044,.016);b(MT,0,-.16,.19,.034,.029,.012);for(const s of[-1,1])b(OR,s*.13,-.065,.1,.03,.022,.014)};
HAT2['파일럿 헬멧']=()=>{const d=mesh(new THREE.SphereGeometry(1,34,18,0,6.283,0,1.62),SW,0,.2,-.022);d.scale.set(.292,.262,.276);const q=ring(.289,.02,OR,0,.19,-.022);q.rotation.x=1.571;q.scale.y=.945;
const v=mesh(new THREE.SphereGeometry(1,26,10,.42,2.3,.86,.42),MT,0,.2,-.022);v.scale.set(.302,.272,.288);for(const s of[-1,1]){b(NV,s*.284,.15,-.02,.032,.07,.07);b(OR,s*.31,.15,-.02,.014,.04,.04)}t([[.3,.2,-.02],[.315,.3,-.03],[.31,.39,-.035]],()=>.0085,NV);b(OR,.31,.4,-.035,.021)};
ITEMS['빛의 방패']=()=>{const g=b(MT,0,.05,.12,.17,.18,.026);const r=ring(.166,.02,SW,0,.05,.12);r.scale.y=1.06;b(NV,0,.05,.143,.066,.066,.014);at3(0,.05,.158,()=>cs.star(.045,OR))};
BACK2['제트 날개']=()=>{b(NV,0,-.27,-.19,.105,.125,.06);for(const s of[-1,1]){at(s*.07,-.24,-.2,[-.1,s*.25,-s*1.12],()=>{puff(.36,.085,SW,OR,.36,s*.06)});b(0xaab4c4,s*.1,-.36,-.215,.045,.075,.045);at(s*.1,-.42,-.215,[3.14,0,0],()=>{puff(.13,.036,OR,0,.9);at3(0,.0,.012,()=>puff(.08,.022,BU,0,.9))})}};
MYRIDE['거대 로봇']=[.86,()=>{for(const s of[-1,1]){b(SW,s*.2,.1,.06,.145,.1,.2);t([[s*.19,.14,0],[s*.19,.34,0]],()=>.07,NV);t([[s*.4,.72,0],[s*.55,.6,.03],[s*.56,.44,.08]],()=>.06,NV);b(SW,s*.57,.38,.09,.115,.125,.12);b(OR,s*.41,.74,0,.105,.1,.11)}
at3(0,.62,0,()=>{zHead(SW,.185,.158,.16);b(NV,0,-.0,.092,.142,.092,.078);zEye(.062,.004,[.185,.158,.18],1.25,MT);for(const s of[-1,1])b(0xf0a49a,s*.1,-.038,.145,.018,.011,.008);zSmile(-.034,.174,1.1,MT)},2.4);
t([[.28,.9,-.12],[.34,1.08,-.14],[.33,1.18,-.14]],()=>.016,NV);b(OR,.33,1.2,-.14,.045);cs.saddle(NV,OR,.975,-.03,.2)},.52];
// ===== 바다 왕국 =====
const TE=0x5fb6b2,PM=0xd3efe7,CR=0xf09a8f,PE=0xfdf7ee,GD=0xeac572;
CLOTHES['진주 비늘옷']=K1('Hand','Arm',['Puff',PE],['Gown',TE],['Frill',PM],['Sash',GD],['Dark',PE]);
CTOP['진주 비늘옷']=()=>{for(let r=0;r<2;r++)for(let i=0;i<9-r;i++){const a=(i-(8-r)/2)*.42;b(r?TE:0x86cfc6,Math.sin(a)*(.2+r*.02),-.27-r*.05,Math.cos(a)*(.195+r*.02),.045,.044,.012,[-.1,a,0])}for(let i=0;i<7;i++){const a=(i-3)*.3;b(PE,Math.sin(a)*.15,-.05-Math.cos(a)*.03,Math.cos(a)*.15,.0165)}};
HAT2['산호 왕관']=()=>{band(GD);const br=h=>{t([[0,0,0],[.006,h*.5,0],[0,h,0]],q=>.022-.004*q,CR);b(CR,0,h,0,.0195);for(const s of[-1,1]){t([[0,h*.3,0],[s*h*.26,h*.46,0],[s*h*.3,h*.72,0]],q=>.0175-.003*q,CR);b(CR,s*h*.3,h*.72,0,.0155)}};for(let i=0;i<5;i++){const a=(i-2)*.6;on(a,.265,()=>br([.13,.16,.2,.16,.13][i]));if(i<4)on(a+.3,.285,()=>b(PE,0,0,.012,.026))}};
ITEMS['황금 삼지창']=()=>{t([[0,-.3,.04],[0,0,.04],[0,.3,.04]],()=>.0145,GD);t([[-.085,.4,.04],[-.08,.3,.04],[0,.26,.04],[.08,.3,.04],[.085,.4,.04]],()=>.0155,GD);for(const [x,y] of[[-.085,.39],[.085,.39],[0,.41]])at3(x,y-.03,.04,()=>puff(.1,.03,GD,0,.8));b(CR,0,.26,.055,.03)};
BACK2['진주 조개']=()=>{for(let i=0;i<7;i++){const a=(i-3)*.33;at(0,-.42,-.19,[-.14,0,-a],()=>puff(.4-Math.abs(i-3)*.018,.085,i%2?0xf7c3b8:0xfbdcd2,0,.42))}b(0xf7c3b8,0,-.41,-.18,.1,.045,.045);b(PE,0,-.33,-.245,.045)};
MYRIDE['아기 고래']=[.56,()=>{const g=cs.beast('Q',0x6fa8d6,1.95);g.position.z=.16;for(let i=0;i<10;i++){const a=i*.628;b(i%2?0x9fd6e6:0xd8f0f4,Math.sin(a)*.5,.035,.05+Math.cos(a)*.62,.15,.06,.15)}cs.saddle(GD,PE,.6,-.13,.14)},.6];
// ===== 얼음 왕국 =====
const IB=0xaed2ea,WH=0xfcfdff,DB=0x7ba0cc,IC=0xcfe8f6;
CLOTHES['서리 망토옷']=K1('Hand',['Long',IB],['Fur',WH],['Coat',IB],['FurHem',WH],['FurLine',WH],['Belt',DB],['Pants',DB],['Dark',WH]);
CTOP['서리 망토옷']=()=>{for(let i=0;i<9;i++){const a=i*.698;b(WH,Math.sin(a)*.145,-.045,Math.cos(a)*.135,.062,.045,.058)}b(DB,0,-.07,.19,.026,.03,.016)};
const ice=(h,w,c)=>puff(h,w,c,0,.8);
HAT2['얼음 왕관']=()=>{band(WH);for(let i=0;i<7;i++){const a=(i-3)*.44,h=[.09,.12,.15,.2,.15,.12,.09][i];on(a,.262,()=>at(0,0,0,[-.06,0,0],()=>ice(h,.038,i%2?IC:0x9ccbe8)))}};
const flake=(r,w,c)=>{for(let i=0;i<6;i++)at(0,0,0,[0,0,i*1.0472],()=>{t([[0,0,0],[0,r,0]],()=>w,c);b(c,0,r,0,w*1.45);for(const s of[-1,1]){t([[0,r*.5,0],[s*r*.24,r*.74,0]],()=>w*.82,c);b(c,s*r*.24,r*.74,0,w*.98)}});b(WH,0,0,0,w*2.3,w*2.3,w*1.5)};
ITEMS['눈꽃 지팡이']=()=>{t([[0,-.3,.04],[0,.3,.04]],()=>.0145,WH);b(DB,0,.3,.04,.026);at3(0,.44,.05,()=>flake(.115,.0145,0x9ccbe8))};
BACK2['눈꽃 후광']=()=>at(0,-.08,-.25,[-.06,0,0],()=>flake(.4,.03,IC));
MYRIDE['수정 사슴']=[.66,()=>{cs.beast('E',0xe3eff8,1.9,{bl:.19,hz:.2,hy:.18,leg:.12,bw:.115,lr:.036,legc:0xe3eff8,paw:DB,body:0},0x9ccbe8);cs.saddle(DB,GD,.535,-.06,.16);for(let i=0;i<7;i++){const a=(i-3)*.5;b(WH,Math.sin(a)*.14,.5-Math.cos(a)*.06,.21+Math.cos(a)*.1,.06)}},.56];
// ===== 밤의 백작 =====
const PL=0x5f4878,WN=0xb8505f,PB=0x8d74ad;
CLOTHES['백작 예복']=K1('Hand',['Long',PL],['Cuff',IV],['Jacket',PL],['Shirt',IV],['Lapel',WN],['Ribbon',WN],['Button',GD],['Pants',0x463658],['Dark',0x3c2d36]);delete CTOP['백작 예복'];
const wing=(s,c,k)=>{at3(0,0,0,()=>{for(let i=0;i<3;i++)at(0,0,0,[0,0,-s*(.55+i*.5)],()=>puff(.2-i*.03,.058,c,0,.3,-s*.02))},k)};
HAT2['박쥐 실크해트']=()=>{const g=mesh(new THREE.LatheGeometry([[.0,.2],[.17,.2],[.196,.19],[.204,.168],[.196,.02],[.205,.0],[.3,-.004],[.314,-.014],[.3,-.026],[.2,-.03]].reverse().map(p=>new THREE.Vector2(...p)),36),PL,0,.315,-.018);g.scale.z=.94;const q=mesh(new THREE.CylinderGeometry(.2,.206,.045,36,1,true),WN,0,.342,-.018);q.scale.z=.94;for(const s of[-1,1]){at3(s*.185,.43,-.02,()=>wing(s,PB,.8));b(IV,s*.045,.43,.165,.023,.028,.01);b(0x3c2d36,s*.043,.428,.174,.011,.016,.006)}at3(.0,.395,.178,()=>{for(const s of[-1,1])t([[s*.014,0,0],[s*.013,-.016,0]],e=>.007*(1-e*.7),IV)})};
ITEMS['황금 촛대']=()=>{t([[0,-.15,.05],[0,.1,.05]],()=>.016,GD);b(GD,0,-.15,.05,.06,.018,.06);t([[-.1,.14,.05],[-.085,.07,.05],[0,.05,.05],[.085,.07,.05],[.1,.14,.05]],()=>.014,GD);for(const [x,y] of[[-.1,.14],[.1,.14],[0,.17]]){b(GD,x,y,.05,.03,.014,.03);t([[x,y,.05],[x,y+.09,.05]],()=>.02,IV);b(IV,x,y+.09,.05,.02,.01,.02);at3(x,y+.095,.05,()=>puff(.065,.0195,AP,0,1));}};
BACK2['붉은 안감 망토']=()=>{cs.cape(PL,WN);for(const s of[-1,1])at(s*.1,-.06,-.1,[.15,s*.5,-s*.5],()=>puff(.13,.07,PL,0,.3));b(GD,0,-.075,.165,.02)};
MYRIDE['큰 박쥐']=[.7,()=>{b(PL,0,.46,-.04,.24,.22,.28);b(PB,0,.42,.08,.18,.17,.2);at3(0,.62,.3,()=>{zHead(PL,.19,.155,.16,(x,y,z)=>z>.3&&Math.hypot((Math.abs(x)-.3)/.42,(y+.15)/.5)<1?PB:0);zTri(PL,0xe7a7b4,.1,.095,.066,.13);zEye(.076,.0);zNose(0x3c2d36,-.03,.163,.9);zSmile(-.05,.158,1);for(const s of[-1,1])t([[s*.014,-.068,.157],[s*.013,-.088,.157]],q=>.0065*(1-q*.75),IV)},1.3);
for(const s of[-1,1]){at(s*.18,.52,-.04,[-.35,0,0],()=>{for(let i=0;i<4;i++)at(0,0,-i*.012,[0,0,-s*(.75+i*.34)],()=>puff(.72-i*.1,.15-i*.008,i%2?PL:PB,0,.16,-s*.04))});b(PL,s*.1,.2,.06,.045,.05,.06)}cs.saddle(WN,GD,.675,-.1,.16)},.6];
}
