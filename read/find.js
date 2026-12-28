// 사진에서 읽은 글줄로 책(제목, 작가)을 가려냅니다. 화면을 만지지 않는 계산만 있습니다
// findBooks(글줄, {w, h, one, known}) -> [{title, author, end, status, sure, read, cut, picks}]
//   picks: 잘린 제목에 맞는 책들(가까운 차례), read: 사진에서 읽은 그대로의 {title, author}, cut: 끝이 잘린 제목인지
//   one: 표지 한 권만 찍은 사진, known: 책 목록 [{title, author, publisher}], sure: 또렷하게 읽었는지
(function (root) {
  const norm = s => String(s || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''), jamo = s => norm(s).normalize('NFD');
  const near = (a, b) => {
    const x = jamo(a), y = jamo(b), M = Math.max(x.length, y.length);
    if (!M) return 0;
    if (Math.abs(x.length - y.length) > M * .5) return 0;
    let p = Array.from({ length: y.length + 1 }, (_, i) => i);
    for (let i = 1; i <= x.length; i++) { const q = [i]; for (let j = 1; j <= y.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (x[i - 1] !== y[j - 1])); p = q }
    return 1 - p[y.length] / M;
  };
  const DAY = /(20\d\d|\d\d)\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})/, DONE = /완독|다 ?읽|읽은 ?날|종료/;
  const MENU = new Set('홈 검색 서재 내서재 나의서재 마이 마이페이지 통계 기록 프로필 전체 설정 알림 더보기 편집 정렬 최신순 제목순 읽는중 읽은책 읽고싶은책 읽고싶어요 읽고싶음 다읽은책 완독 완독한책 독서중 중단 나의책장 책장 주문내역 구매목록 대출이력 대출내역 대출현황 대출중 반납완료 배송완료 구매확정 리뷰쓰기 리뷰작성 다시담기 장바구니 찜 추천 베스트 이벤트 고객센터 뒤로 취소 완료 확인 저장 공유 커뮤니티 피드 도서 종이책 전자책 오디오북 ebook'.split(' '));
  // 책 이름이 아닌 줄
  const junk = t => {
    const n = norm(t);
    if (!n || !/\p{L}/u.test(n) && !/^1\d{3}$/.test(n) || MENU.has(n)) return true;
    if (DAY.test(t) && n.replace(/\d/g, '').length < 14) return true;
    if (/^(대출|반납|주문|구매|결제|등록|시작|종료|예약)(일|일자|날짜)/.test(n) || /^(오전|오후|AM|PM)?\s*\d{1,2}:\d\d(\s*(AM|PM))?$/i.test(t.trim()) || /\bLTE\b|\b5G\b|\d+\s*%/.test(t)) return true;
    if (/^[\d,.\s]+(원|쪽|권|개|p|page|pages|명|점|위|분|시간|일)(\s|$|[·|/])/i.test(t) || /[\d,]{4,}\s*원/.test(t)) return true;
    if (/^(내|나의)?\s*(서재|책장|읽은 책|다 읽은 책|읽는 중|완독)\s*\d*\s*(권)?$/.test(t) || /^((20\d\d|올)?(년|해)?(에)?(내가)?(다)?(읽은|완독한|읽는|읽고싶은)책|내책|나의책)(목록|들)?\d*권?$/.test(n) || /(도서관|자료실|열람실)$/.test(t) && !/의/.test(t)) return true;
    return false;
  };
  const PRESS = '민음사 문학동네 창비 위즈덤하우스 김영사 웅진지식하우스 다산책방 다산북스 은행나무 자음과모음 문학과지성사 열린책들 을유문화사 현대문학 비룡소 사계절 시공사 황금가지 북폴리오 알에이치코리아 21세기북스 한빛미디어 한겨레출판 흐름출판 어크로스 동아시아 까치 돌베개 휴머니스트 푸른숲 마음산책 안전가옥 허블 북로망스 부키 청림출판 비즈니스북스 인플루엔셜 메이븐 소담출판사 해냄 놀 난다 웨일북 유유 오월의봄 길벗 이지스퍼블리싱 데이원 필름 팩토리나인 클레이하우스'.split(' ');
  const TAGS = /^\s*[\[(【](국내도서|외국도서|도서|중고도서|중고|eBook|e북|전자책|오디오북|세트|특가|예약판매|큰글자도서|대여)[\])】]\s*/i;
  const ROLE = /\s*(지음|지은이|저자|저|글\s*[·,/]\s*그림|글|엮음|편저|장편소설|소설집|연작소설|단편소설|소설|에세이|산문집|산문|시집)\s*$/, HEAD = /^\s*(지은이|저자|글쓴이|작가|저|글)\s*[:：]?\s+|^\s*(지은이|저자|글쓴이|작가)\s*[:：]\s*/;
  const FAM = '김이박최정강조윤장임한오서신권황안송류유홍전고문양손배백허남심노하곽성차주우구민진나지엄채원천방공현함변염여추도소석선설마길연위표명기반왕금옥육인맹제모탁국은';
  // 사람 이름처럼 생겼는지 (0~2)
  const nameish = (t, A) => {
    const s = t.replace(HEAD, '').replace(ROLE, '').trim(), n = norm(s);
    if (A.has(n)) return 2;
    if (/^[가-힣]{2,4}$/.test(s) && FAM.includes(s[0]) && s.length < 4) return 1.5;
    if (/^[가-힣A-Z][가-힣a-z.]{0,6}(\s[가-힣A-Z][가-힣a-z.]{0,7}){1,2}$/.test(s)) return 1;
    if (/^([A-Z]\.?\s?){1,3}\s?[가-힣A-Z][가-힣a-z]+$/.test(s)) return 1;
    return /^[가-힣]{2,4}$/.test(s) ? .5 : 0;
  };
  const author = t => t.replace(HEAD, '').split(/\s*[|｜/·•ㆍ]\s*/)[0].replace(/\s*(외|등)?\s*\d*\s*(명)?\s*(옮김|역)?$/, '').replace(ROLE, '').replace(/\s*[,(].*(옮김|역|그림).*$/, '').trim();
  // 한글과 한글 사이에서 글자 읽기가 자주 놓치는 띄어쓰기는 아는 책일 때만 고칩니다
  const title = t => t.replace(TAGS, '').replace(/\s*[(\[]\s*(양장본?|반양장본?|무선|리커버|개정판|개정증보판|특별판|큰글자도서|큰글씨책?)[^)\]]*[)\]]?\s*$/, '').replace(/^\s*\d{1,3}\s*(?:[.)]\s*(?=[^\d\s])|[.)]\s+(?=\S))/, '').replace(/\s*,(?=\S)/g, (m, i, s) => /\d/.test(s[i - 1] || '') && /\d/.test(s[i + m.length] || '') ? m : ', ').replace(/\s+/g, ' ').trim();

  // 끝이 잘린 글: '달러구트 꿈 백…'
  const DOTS = /\s*(?:[…⋯‥]|[.·ㆍ・]{2,}|(?<=[가-힣])\s*[·ㆍ・])[.…⋯‥·ㆍ・\s]*$/, bare = s => String(s || '').replace(DOTS, '').trim();
  // a가 b의 앞부분과 얼마나 같은지 (0~1)
  const front = (a, b) => {
    const x = jamo(a), y = jamo(b);
    if (!x || !y || y.length < x.length * .85) return 0;
    if (y.startsWith(x)) return 1;
    const m = Math.min(y.length, x.length + 4);
    let p = Array.from({ length: m + 1 }, (_, i) => i);
    for (let i = 1; i <= x.length; i++) { const q = [i]; for (let j = 1; j <= m; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (x[i - 1] !== y[j - 1])); p = q }
    return 1 - Math.min(...p) / x.length;
  };
  // 외국 작가는 이름을 적는 법이 달라서(J.K. 롤링, 조앤 K. 롤링) 성이 같으면 같은 작가로 봅니다
  const last = s => norm(String(s || '').split(/[,&]/)[0].trim().split(/[\s·.]+/).pop());
  // 잘린 제목에 맞는 책을 가까운 차례로 돌려줍니다. 작가를 읽었는데 다르면 다른 책입니다. n(판 수)이 있으면 많이 나온 책이 앞에 옵니다
  const guess = (t, au, known) => {
    const cut = DOTS.test(t), s = bare(t), n = norm(s).length, a = bare(au), head = s.split(/\s+[-–—:|]\s*|\s*[(\[（:：]/)[0], D = x => norm(x).replace(/\D/g, ''), got = [], seen = new Set();
    if (n < 2) return [];
    for (const [i, c] of known.entries()) {
      if (DOTS.test(c.title) || !D(c.title).startsWith(D(s))) continue;
      const w = !a ? 0 : !norm(c.author) ? 0 : Math.max(near(c.author, a), norm(a).length > 1 ? Math.max(front(a, c.author), front(c.author, a)) : 0) > .7 || last(a).length > 1 && /\s|\./.test(a) && last(a) === last(c.author) ? 1 : -1;
      if (w < 0) continue;
      let v = front(s, c.title);
      // 책 이름은 다 보이고 부제에서 잘린 것
      if (cut && head !== s && norm(head).length > 1) v = Math.max(v, near(head, c.title));
      const whole = near(s, c.title) > .93;
      if (v < (w ? .8 : .88) || !w && n < 3 && !whole || !cut && !(n >= 5 || w && n >= 3)) continue;
      const id = norm(c.title) + '|' + norm(c.author);
      if (seen.has(id)) continue;
      seen.add(id); got.push([w * 2 + (v > .97 ? 1 : v) + (whole ? .2 : 0), i, c]);
    }
    return got.sort((x, y) => y[0] - x[0] || (y[2].n || 0) - (x[2].n || 0) || x[1] - y[1]).slice(0, 12).map(x => x[2]);
  };

  function findBooks(raw, o) {
    const W = o.w, H = o.h, known = o.known || [], A = new Set(known.map(c => norm(c.author)).filter(n => n.length > 1)), P = new Set([...PRESS, ...known.map(c => norm(c.publisher))].filter(n => n.length > 1));
    const press = t => P.has(norm(t)) && !A.has(norm(t)) || /(출판사?|책방|북스|하우스|나무|미디어|문학사|문고|출판그룹)$/.test(t) && t.length < 11 && !/의 /.test(t);
    // 번호를 매긴 목록이면 줄 머리의 번호를 뗍니다
    const num = /^\s*\d{1,3}\s*[.)]\s*(?=\S)/, listed = raw.filter(l => num.test(l.text) && !DAY.test(l.text)).length > 2;
    if (listed) raw = raw.map(l => num.test(l.text) && !DAY.test(l.text) ? { ...l, text: l.text.replace(num, ''), nth: 1 } : l);
    const L = raw.filter(l => l.score > .5 && /[\p{L}\p{N}]/u.test(l.text)).map(l => ({ ...l, th: l.up ? l.w : l.h }));
    const mean = a => a.reduce((s, l) => s + l.score * l.text.length, 0) / Math.max(1, a.reduce((s, l) => s + l.text.length, 0));
    const make = (T, Au, more) => ({ title: title(T.map(l => l.text).join(' ')), author: Au ? author(Au.text ?? Au) : '', score: mean(T), y: T[0].y, x: T[0].x, h: T[0].h, w: T[0].w, ink: T[0].ink, ...more });
    const ups = L.filter(l => l.up && l.score > .6), out = [];
    if (o.one) {
      // 기울여 찍은 표지는 기운 만큼 되돌린 높이로 줄을 세웁니다
      const flat = L.filter(l => !l.up), lean = flat.length ? flat.reduce((s, l) => s + (l.tilt || 0) * l.w, 0) / flat.reduce((s, l) => s + l.w, 0) : 0;
      const F = (ups.length > L.length / 2 ? ups : flat.map(l => ({ ...l, y: l.y - lean * (l.x + l.w / 2 - W / 2) }))).filter(l => l.score > .6 && !/^\d+$/.test(l.text) && !press(l.text)), big = Math.max(0, ...F.map(l => l.th)), top = F.find(l => l.th === big);
      if (!top) return [];
      const T = F.filter(l => l === top || l.th > big * .62 && Math.abs(l.ink - top.ink) < 70 && (nameish(l.text, A) < 1.5 || l.th > big * .8)).sort((a, b) => a.y - b.y), keep = [top];
      // 가장 큰 글줄에 바로 이어진 줄만 제목으로 봅니다
      for (let i = T.indexOf(top) - 1; i >= 0 && T[i + 1].y - T[i].y < big * 1.7; i--) keep.unshift(T[i]);
      for (let i = T.indexOf(top) + 1; i < T.length && T[i].y - T[i - 1].y < big * 1.7; i++) keep.push(T[i]);
      const R = F.filter(l => !keep.includes(l)).map(l => [nameish(l.text, A) + (ROLE.test(l.text) ? 1.2 : 0), l]).sort((a, b) => b[0] - a[0])[0];
      if (!top.up) keep.sort((a, b) => Math.abs(a.y + a.h / 2 - b.y - b.h / 2) < big * .45 ? a.x - b.x : a.y - b.y);
      out.push(make(keep, R && R[0] >= 1 ? R[1] : null, {}));
    } else if (ups.length > 2 && ups.length > L.length * .5) {
      // 책장: 가로로 나란한 책등마다 위에서 아래로 이어 읽습니다
      const S = [], lean = ups.reduce((s, l) => s + (l.tilt || 0) * l.h, 0) / ups.reduce((s, l) => s + l.h, 0);
      for (const l of ups.slice().sort((a, b) => b.w * b.h - a.w * a.h)) {
        const c = l.x + l.w / 2 - (l.y + l.h / 2 - H / 2) * lean, s = S.find(s => Math.abs(s.c - c) < s.w * .42 && s.L.every(m => Math.min(m.y + m.h, l.y + l.h) - Math.max(m.y, l.y) < Math.min(m.h, l.h) * .3));
        if (s) s.L.push(l); else S.push({ c, w: l.w, L: [l] });
      }
      for (const s of S.sort((a, b) => a.c - b.c)) {
        const Q = s.L.sort((a, b) => a.y - b.y), big = Math.max(...Q.map(l => l.w)), T = Q.filter(l => l.w > big * .74), R = Q.filter(l => !T.includes(l) && !press(l.text));
        if (norm(T.map(l => l.text).join('')).length < 2 || R.length === 0 && T.length === 1 && press(T[0].text)) continue;
        out.push(make(T, R.length ? { text: R.slice(0, 3).map(l => l.text).join(' ') } : null, { spine: 1 }));
      }
    } else {
      const F = L.filter(l => !l.up).sort((a, b) => a.y - b.y || a.x - b.x);
      // 낱말 사이가 넓어 따로 읽힌 한 줄을 붙입니다
      // 다른 줄들도 같은 자리에서 시작하면 나란한 칸에 적힌 다른 책이라 붙이지 않습니다
      const cell = b => F.filter(l => Math.abs(l.x - b.x) < W * .009 && Math.abs(l.y - b.y) > b.h * .7).length > 1;
      for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length && F[j].y < F[i].y + F[i].h; j++) {
        const [a, b] = F[i].x < F[j].x ? [F[i], F[j]] : [F[j], F[i]], h = Math.min(a.h, b.h), gap = b.x - a.x - a.w;
        if (Math.abs(a.y + a.h / 2 - b.y - b.h / 2) < h * .25 && Math.max(a.h, b.h) < h * 1.3 && gap < h * .5 && gap > -h * .6 && Math.abs(a.ink - b.ink) < 40 && !junk(a.text) && !junk(b.text) && !DOTS.test(a.text) && !cell(b)) {
          F[i] = { ...a, text: a.text + ' ' + b.text, w: b.x + b.w - a.x, y: Math.min(a.y, b.y), score: Math.min(a.score, b.score) }; F.splice(j, 1); j = i;
        }
      }
      const info = F.filter(l => junk(l.text)), G = F.filter(l => !junk(l.text));
      // 번호 목록에서 다음 줄로 넘어간 글은 앞줄에 잇습니다
      if (listed) for (let i = 1; i < G.length; i++) { const a = G[i - 1], l = G[i]; if (a.nth && !l.nth && l.y - a.y - (a.up2 || 0) < a.h * 1.9 && Math.abs(l.x - a.x) < W * .06) { G[i - 1] = { ...a, text: a.text + (/-\s*\S+$/.test(a.text) ? '' : ' ') + l.text, up2: l.y - a.y }; G.splice(i--, 1) } }
      // 한 줄에 제목과 작가가 같이 있는 목록
      const rest = [];
      for (const l of G) {
        const t = l.text.replace(TAGS, ''), m = t.match(/^(.{1,80}?)\s*\/\s*(?:지은이|저자|글)\s*[:：]?\s*(.+)$/) || l.nth && t.match(/^(.{2,80}?)\s*(?:[-–—|/]|,\s(?=[^,]+$))\s*([^-–—|/]{2,30})$/) || t.match(/^(.{2,80}?)\s+[-–—|]\s+([^-–—|]{2,30})$/);
        // 제목 아래 흐린 글씨의 '작가 | 출판사' 줄은 제목이 아닙니다
        const sub = G.some(a => a !== l && a.y < l.y && l.y - a.y < a.h * 1.45 && Math.abs(a.x - l.x) < W * .012 && (l.ink < a.ink * .8 || l.h < a.h * .8));
        if (m && !sub && !HEAD.test(t) && !/\s저$|지음$/.test(m[1]) && !press(m[2])) out.push(make([{ ...l, text: m[1] }], m[2], { own: l })); else rest.push(l);
      }
      // 왼쪽 끝이나 가운데가 맞는 줄끼리 세로로 묶고, 사이가 벌어지면 다른 책으로 봅니다
      const used = new Set(), tol = W * .011, groups = [];
      for (const l of rest) {
        if (used.has(l)) continue;
        const g = [l];
        used.add(l);
        for (let more = true; more;) {
          more = false;
          const z = g[g.length - 1], n = press(z.text) ? null : rest.find(m => !used.has(m) && m.y > z.y + z.h * .3 && m.y - z.y < Math.max(z.h, m.h) * 1.45 && (Math.abs(m.x - z.x) < tol || Math.abs(m.x + m.w / 2 - z.x - z.w / 2) < tol * .8) && Math.max(m.h, z.h) < Math.min(m.h, z.h) * 1.9 && !(m.ink > z.ink * 1.4 || m.h > z.h * 1.2 && m.ink > z.ink * 1.1));
          if (n) { g.push(n); used.add(n); more = true }
        }
        groups.push(g);
      }
      for (let g of groups) {
        let k = g.findIndex((l, i) => i && (HEAD.test(l.text) || /\s(저|지음|글)(\s|$|[|·])/.test(l.text) || /[|｜·•ㆍ]/.test(l.text) && nameish(author(l.text), A) || A.has(norm(author(l.text)))));
        if (k < 0) k = g.findIndex((l, i) => i && (l.ink < g[0].ink * .8 || l.h < g[0].h * .78) && nameish(author(l.text), A));
        if (k < 0 && g.length > 1) { const z = g[g.length - 1]; if (nameish(z.text, A) >= 1.5 && z.h < g[0].h * .88) k = g.length - 1 }
        const T = k < 0 ? g : g.slice(0, k), a = k < 0 ? null : g[k];
        // 표지에 적힌 작가와 출판사만 묶인 것은 작가 한 줄로 남깁니다
        if (T.length > 1 && ROLE.test(T[0].text) && nameish(T[0].text, A) >= 1) { T.length = 1; k = -2 }
        out.push(make(T, a && k > -2 && !press(a.text) ? a : null, { solo: T.length === 1, lines: g }));
      }
      // 날짜와 상태는 그 책 아래, 다음 책 위에 있는 줄에서 찾습니다
      for (const b of out) {
        const next = Math.min(b.y + W * .5, ...out.filter(c => c.y > b.y + b.h && Math.abs(c.x - b.x) < tol * 2).map(c => c.y));
        for (const l of info) if (l.y > b.y && l.y < next && l.x > b.x - tol * 2 && l.x < b.x + W * .6 && (Math.abs(l.x - b.x) < W * .3 || out.every(c => c === b || Math.abs(c.y - b.y) > b.h))) {
          const d = l.text.match(DAY);
          if (d && DONE.test(l.text)) { b.end = `${d[1].length < 4 ? '20' + d[1] : d[1]}-${d[2].padStart(2, 0)}-${d[3].padStart(2, 0)}`; b.status = '완독' }
          else if (/^(읽는 ?중|독서 ?중)/.test(l.text)) b.status = '읽는 중';
        }
      }
      // 작은 표지 그림 속 글자: 옆이나 아래에 제목이 따로 적힌 책이 있으면 뺍니다
      const main = out.filter(b => b.author || b.own);
      for (const b of out) {
        if (b.own) continue;
        const bot = Math.max(...b.lines.map(l => l.y + l.h));
        b.echo = main.some(m => m !== b && (
          m.x > b.x + Math.max(W * .06, b.w * .8) && !(b.author && b.h > m.h * .7) && !out.some(c => c.x < b.x - tol * 3 && Math.abs(c.y - b.y) < m.h * 1.5) && m.x < b.x + W * .32 && b.y > m.y - m.h * 1.2 && b.y < m.y + W * .28 && b.h < m.h * 1.02 && out.filter(c => Math.abs(c.x - m.x) < tol).length > 1 && out.filter(c => Math.abs(c.y - m.y) < m.h).every(c => c.x < m.x + tol) ||
          m.y > b.y && m.y - b.y < W * .5 && m.x <= b.x + tol && b.x - m.x < W * .06 && !(Math.abs(b.x - m.x) < tol && b.h > m.h * .85 && b.ink > m.ink * .9 && b.ink < m.ink * 1.1 && !!b.author === !!m.author) && (near(m.title, b.title) > .5 || norm(m.title).includes(norm(b.title)) || norm(m.author) === norm(author(b.title)) || bot > m.y - m.h * 1.6 && b.h < m.h && !(b.author && b.ink > m.ink * .9))));
      }
      // 표지에 떨어져 적힌 작가 이름은 바로 위의 큰 제목에 붙입니다
      const N = out.filter(b => !b.echo && b.solo && !b.author && (ROLE.test(b.title) || nameish(b.title, A) >= 1) && !press(b.title));
      for (const b of N) {
        const m = out.filter(c => !c.echo && !c.own && c !== b && !N.includes(c) && !press(c.title) && c.y < b.y && b.y - c.y < W * .42 && Math.abs(c.x - b.x) < W * .03 && b.h < c.h * .85).sort((x, y) => y.y - x.y)[0];
        if (m && (!m.author || m.author === author(b.title))) { m.author = author(b.title); b.echo = true }
      }
      const E = out.filter(b => !b.echo), hs = E.map(b => b.h).sort((x, y) => x - y), tall = hs[Math.floor(hs.length * .8)] || 0, many = E.filter(b => b.author || b.own).length;
      out.length = 0;
      // 제목 하나만 덩그러니 있는 줄은, 표지만 늘어놓은 화면이 아니면 메뉴나 광고일 때가 많습니다
      for (const b of E) {
        const t = norm(b.title);
        if (b.own) { out.push(b); continue }
        if (press(b.title) || A.has(t) && !b.author || ROLE.test(b.title) && !b.author && nameish(b.title, A) >= .5) continue;
        if (b.solo && !b.author) { if (b.h < tall * .72 || nameish(b.title, A) >= 2) continue; b.weak = many > 1 }
        out.push(b);
      }
    }
    const res = [];
    for (const b of out) {
      if (norm(b.title).length < (b.author ? 1 : 2)) continue;
      // 책 목록에 있는 책이면 한두 글자 잘못 읽은 것과 띄어쓰기를 바로잡습니다. 권수가 다르면 다른 책입니다
      const dg = s => norm(s).replace(/\D/g, '');
      let best = null, top = 0, picks = [];
      const cut = !o.one && DOTS.test(b.title);
      if (!cut) for (const c of known) { if (dg(c.title) !== dg(b.title)) continue; const v = near(c.title, b.title), a = b.author ? near(c.author, b.author) : .5; if (v > (norm(c.title).length < 4 ? .99 : a > .6 ? .72 : .86) && (a > .45 || v > .93 && norm(c.title).length > 5) && v > top) { top = v; best = c } }
      // 끝이 잘린 제목은 가장 가까운 책으로 채웁니다. 말줄임표 없이 잘린 것도 있어, 목록에 없는 제목은 한 번 더 봅니다
      // 목록에는 '파친코'만 있고 사진에는 '파친코 1'이면 권수를 남기고 작가와 장르만 가져옵니다
      const vol = !best && !cut && b.title.match(/^(.*\S)\s+(\d{1,2}|[상중하])\s*권?$/), base = vol && known.find(c => near(c.title, vol[1]) > .93 && (!b.author || near(c.author, b.author) > .7));
      if (base) best = { ...base, title: `${base.title} ${vol[2]}` };
      else if (!best && !o.one) { picks = guess(b.title, b.author, known); best = picks[0] || null }
      // 제목이 같은 책이 여러 권인데 작가를 읽지 못했으면 고를 수 있게 합니다
      else if (best && !b.author) { const q = known.filter((c, i) => norm(c.title) === norm(best.title) && norm(c.author) && known.findIndex(d => norm(d.title) === norm(c.title) && norm(d.author) === norm(c.author)) === i); if (q.length > 1) picks = q }
      const r = { title: best ? best.title : b.title, author: best ? best.author || bare(b.author) : cut ? bare(b.author) : b.author, end: b.end || '', status: b.status || '', genre: best?.genre || '', sure: !b.weak && (!!best || b.score > .9 && (!!b.author || !!b.spine)) };
      if (b.weak && !best) { r.sure = false; r.weak = true }
      if (cut || picks.length) Object.assign(r, { cut: cut || !!picks.length && norm(b.title) !== norm(r.title), picks, read: { title: b.title, author: bare(b.author) } });
      // 똑같이 잘린 제목이 한 화면에 둘이면 시리즈의 다른 책입니다
      const d = res.find(x => !(r.cut && x.cut && (cut || picks.length > 1)) && ( norm(x.title) === norm(r.title) || norm(x.title).length > 4 && near(x.title, r.title) > .88 && dg(x.title) === dg(r.title)));
      if (d) { if (!d.author) d.author = r.author; d.sure ||= r.sure } else res.push(r);
    }
    return res;
  }
  // 긴 캡처를 겹치게 나눠 읽은 글줄을 합칩니다. 겹친 곳의 가운데를 경계로 한쪽 것만 써서 두 번 나오지 않습니다
  // 조각: {y, h, lines} (글줄 좌표는 조각 안의 위치)
  findBooks.join = parts => parts.flatMap((p, i) => {
    const a = i ? (p.y + parts[i - 1].y + parts[i - 1].h) / 2 : -Infinity, z = parts[i + 1] ? (parts[i + 1].y + p.y + p.h) / 2 : Infinity;
    return p.lines.map(l => ({ ...l, y: l.y + p.y })).filter(l => l.y + l.h / 2 >= a && l.y + l.h / 2 < z);
  });
  // 한두 글자를 잘못 읽은 같은 제목인지. 숫자(권수)가 다르면 다른 책입니다
  findBooks.alike = (a, b) => norm(a).replace(/\D/g, '') === norm(b).replace(/\D/g, '') && near(a, b) > (Math.min(norm(a).length, norm(b).length) < 4 ? .85 : .78);
  findBooks.guess = guess;
  findBooks.bare = bare;
  root.findBooks = findBooks;
  if (typeof module === 'object') module.exports = findBooks;
})(typeof self === 'object' ? self : globalThis);
