/* 기호화: 글자와 기호를 바꾸는 약속을 알아내서 암호를 풀거나 쓴다 */
(function () {
    'use strict';
    const INK = '#1d2a38', A = Art, { p, c, e, r, l } = Art;
    const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', JONG = [''].concat([...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ']);
    const ALL = [...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㅐㅔ'];
    const cut = w => [...w].map(z => { const n = z.charCodeAt(0) - 0xAC00; return [CHO[Math.floor(n / 588)], JUNG[Math.floor(n % 588 / 28)], JONG[n % 28]].filter(Boolean); });
    const join = a => { const [x, y, z] = a.map(q => q || ''), i = CHO.indexOf(x), j = JUNG.indexOf(y), t = JONG.indexOf(z || ''); return x && y && i >= 0 && j >= 0 && t >= 0 ? String.fromCharCode(0xAC00 + (i * 21 + j) * 28 + t) : a.filter(Boolean).join(''); };
    const WORD = {
        W2: '나무 바다 포도 기차 사자 모래 새우 지구 타조 고래 배추 오리 하마 두부 치타 가지 거미 아기 나비 다리 바지 모자 자두 노래 조개 베개 제비 무대 파도 구두',
        W3: '바나나 도토리 고구마 너구리 개나리 다리미 사다리 피아노 지우개 소나기 개구리 무지개 바구니 기러기 카메라 라디오 주머니 토마토 저고리 비누',
        B2: '연필 우산 구름 사탕 수박 당근 친구 김밥 동물 선물 안경 시장 가방 책상 바람 여름 겨울 학교 운동 농장 감자 양말 장갑 라면 기린 달력 침대 냉면 생선 신발 풍선',
        B3: '운동장 자전거 냉장고 선생님 강아지 고양이 잠자리 복숭아 비행기 눈사람 우체통 수영장 놀이터 민들레 청소기 사진기 현미경 자동차 소방차 지하철'
    };
    Object.keys(WORD).forEach(a => { WORD[a] = WORD[a].split(' '); });
    /* 모양으로 구별되는 기호 열네 개 */
    const SIGN = [c(0, 0, 21, '#e2483d'), r(-20, -20, 40, 40, 2, '#3b8bdb'), p('M0-23L24 19H-24Z', '#ffcd3c'), A.star(0, 2, 25, '#f08a24'), p('M0-25L20 0L0 25L-20 0Z', '#4caf63'), p('M-8-23H8V-8H23V8H8V23H-8V8H-23V-8H-8Z', '#e2483d'), p('M8-23A24 24 0 1 0 8 23A19 19 0 0 1 8-23Z', '#ffcd3c'),
    p('M0-26C14-8 18 0 18 8A18 18 0 0 1-18 8C-18 0-14-8 0-26Z', '#3b8bdb'), p('M6-26L-18 4H-3L-7 26L18-6H3Z', '#ffcd3c'), c(0, 0, 22, '#8a4fbf') + c(0, 0, 9, '#fff'), p('M-19-23H19L4 0L19 23H-19L-4 0Z', '#4caf63'), p('M0-25L22 0H9V24H-9V0H-22Z', '#f08a24'), p('M0 23C-32-1-22-23-9-21C-3-20 0-15 0-11C0-15 3-20 9-21C22-23 32-1 0 23Z', '#f27ea6'), p('M-25-11H25C25 20-25 20-25-11Z', '#8a4fbf')];
    const TELL = ['동그라미', '네모', '세모', '별', '마름모', '십자', '달', '물방울', '번개', '고리', '모래시계', '화살표', '하트', '반달 그릇'];
    /* [약속을 보여 주는 방법, 읽기·쓰기, 낱말, 글자 수 또는 보기 수, 열쇠 수] */
    const PLAN = [['table', 'read', 'W2', 6], ['table', 'read', 'W2', 8], ['table', 'read', 'B2', 9], ['table', 'write', 'W2', 8], ['table', 'write', 'B2', 10], ['table', 'write', 'B3', 12],
    ['wheel', 'read', 'W2', 8, 1], ['wheel', 'read', 'B2', 8, 1], ['wheel', 'write', 'W3', 8, 1], ['wheel', 'write', 'B2', 10, 1], ['wheel', 'read', 'W2', 9, 2], ['wheel', 'read', 'B2', 10, 2],
    ['ex', 'read', 'W2', 3], ['ex', 'read', 'B2', 3], ['ex', 'write', 'W3', 3], ['ex', 'read', 'B3', 4], ['mix', 'read', 'W2', 3], ['mix', 'read', 'W3', 3], ['mix', 'read', 'B2', 4], ['mix', 'read', 'B3', 4]];

    const sign = (d, a, i) => { const n = d.jamo.length, at = d.jamo.indexOf(a); return d.sign[d.key ? (at - d.key[i] + n) % n : at]; };
    const flat = d => d.parts.flatMap((w, i) => w.map((a, j) => ({ a, i, j, g: sign(d, a, i) })));
    const want = d => flat(d).map(z => d.dir === 'read' ? z.a : z.g);
    const keys = d => d.dir === 'read' ? d.jamo : d.sign.slice().sort((a, b) => a - b);
    const shape = w => cut(w).map(z => z.length).join();
    /* 섞인 보기에서 생각할 수 있는 모든 짝. 암호를 읽은 결과가 하나뿐이어야 한다 */
    function readings(d) {
        const out = new Set(); let tried = 0;
        const go = (i, used, map) => {
            if (i === d.ex.length) { tried++; out.add(flat(d).map(z => map[z.g] || '?').join('')); return; }
            const code = cut(d.ex[i]).flat().map(a => sign(d, a));
            d.ex.forEach((w, j) => {
                if (used.includes(j) || shape(w) !== shape(d.ex[i])) return;
                const m = Object.assign({}, map);
                if (cut(w).flat().every((a, t) => { const g = code[t]; if (m[g]) return m[g] === a; if (Object.values(m).includes(a)) return false; m[g] = a; return true; })) go(i + 1, used.concat(j), m);
            });
        };
        go(0, [], {});
        return out.size;
    }

    let spot = null;
    Kit.start({
        id: 'C3', name: '암호 풀기', want, keys,
        todo: d => ({ table: d.dir === 'read' ? '표를 보고 암호를 글자로 바꾸세요.' : '표를 보고 낱말을 기호로 바꾸세요.', wheel: d.key && d.key[0] !== d.key[1] ? '글자마다 열쇠가 달라요. 바퀴를 돌려 가며 암호를 글자로 바꾸세요.' : `바퀴를 열쇠 숫자만큼 돌리고 ${d.dir === 'read' ? '암호를 글자로' : '낱말을 기호로'} 바꾸세요.`, ex: d.dir === 'read' ? '보기에서 기호의 뜻을 알아내어 암호를 푸세요.' : '보기에서 기호의 뜻을 알아내어 낱말을 암호로 바꾸세요.', mix: '암호와 낱말이 섞여 있어요. 짝을 찾아서 맨 위의 암호를 푸세요.' })[d.how],
        sub: d => d.dir === 'read' ? '아래 글자를 차례로 누르면 칸이 채워져요.' : '아래 기호를 차례로 누르면 칸이 채워져요.',
        ai: '컴퓨터와 AI는 글자를 모두 숫자로 바꾸어 읽고 계산해요.',
        help: (d, s, k) => {
            const g = geo(d, k), f = flat(d)[0], key = g.key(0), fix = ['칸을 잘못 채웠으면 그 칸을 누르고 다시 고르세요.', g.slot(0, 0)];
            if (d.how === 'table') return [[d.dir === 'read' ? '암호의 첫 기호를 표에서 찾으세요. 그 아래에 있는 글자가 답이에요.' : '낱말의 첫 글자를 표에서 찾으세요. 그 위에 있는 기호가 답이에요.', g.cell(d.jamo.indexOf(f.a))], ['찾은 것을 아래에서 누르세요.', key], fix];
            if (d.how === 'wheel') return [['가운데 숫자가 열쇠 숫자와 같아질 때까지 바퀴를 돌리세요.', g.arrow(1)], ['바깥쪽 글자와 안쪽 기호가 만나는 자리를 읽으세요.', [g.wheel[0], g.wheel[1] - g.wheel[2] * .7]], fix];
            return [[d.how === 'ex' ? `낱말과 암호를 차례로 맞춰 보세요. ‘${d.ex[0]}’의 첫 기호는 ${d.jamo.length && cut(d.ex[0])[0][0]}이에요.` : '암호마다 기호가 몇 개인지, 두 번 나오는 기호가 있는지 보면 어느 낱말인지 알 수 있어요.', g.code(0)[0]], ['알아낸 글자를 아래에서 누르세요.', key], fix];
        },
        make(lv) {
            const [how, dir, pool, n, many] = PLAN[lv - 1];
            for (let t = 0; ; t++) {
                const q = icRng(`C3-${lv}-${t}`), word = q.pick(WORD[pool]), parts = cut(word), need = [...new Set(parts.flat())], d = { how, dir, word, parts };
                if (how === 'ex' || how === 'mix') {
                    const near = Object.values(WORD).flat().filter(w => { const a = cut(w).flat(); return w !== word && a.length < 8 && a.filter(z => need.includes(z)).length >= Math.min(need.length, a.length) / 2; });
                    d.ex = q.take(near, n);
                    d.jamo = [...new Set(d.ex.flatMap(w => cut(w).flat()))];
                    if (d.ex.length < n || d.jamo.length > 12 || !need.every(a => d.jamo.includes(a))) continue;
                } else {
                    if (need.length > n || need.length < Math.min(4, n - 3)) continue;
                    d.jamo = need.concat(q.take(ALL.filter(a => !need.includes(a)), n - need.length));
                }
                d.jamo.sort((a, b) => ALL.indexOf(a) - ALL.indexOf(b));
                d.sign = q.take(SIGN.map((_, i) => i), d.jamo.length);
                if (many) { const a = q.int(1, lv < 9 ? 4 : n - 2); let b = a; while (many > 1 && b === a) b = q.int(1, n - 2); d.key = parts.map((_, i) => i ? b : a); if (many < 2) d.key.fill(a); }
                if (how === 'mix') {
                    /* 모양이 같은 낱말이 있어서 기호를 비교해야 짝을 찾을 수 있게 */
                    if (new Set(d.ex.map(shape)).size > n - (lv > 18 ? 2 : 1) || readings(d) !== 1) continue;
                    d.show = q.mix(d.ex.map((_, i) => i));
                    if (d.show.some((a, i) => a === i)) continue;
                }
                return d;
            }
        },
        init: d => { spot = null; return { in: flat(d).map(() => null), turn: 0 }; },
        ready: s => s.in.every(a => a !== null),
        tap(a, s, d) {
            const i = Number(a.slice(2));
            if (a[0] === 'w') { const n = d.jamo.length; s.turn = (s.turn + i + n) % n; return; }
            if (a[0] === 's') { spot = spot === i ? null : i; return; }
            const to = spot !== null ? spot : s.in.indexOf(null);
            if (to >= 0) { s.in[to] = keys(d)[i]; spot = null; }
        },
        draw(s, d, k) {
            const g = geo(d, k), T = k.tall, read = d.dir === 'read', F = flat(d), next = spot !== null ? spot : s.in.indexOf(null);
            const put = (a, x, y, u) => typeof a === 'number' ? A.at(x, y, A.ink(SIGN[a], 4), u / 62) : k.text(x, y, a, { size: u * .62 });
            let o = k.bg('#a8713f');
            for (let i = -3; i < 12; i++) o += r(-3000, i * 88 + 20, 7000, 3, 0, '#8d5a2e');
            /* 편지 */
            const [px, py, pw, ph] = g.paper;
            o += r(px + 5, py + 7, pw, ph, 4, '#7b4c25') + A.ink(r(px, py, pw, ph, 4, '#fffaf0'), 3);
            d.parts.forEach((w, i) => {
                const now = F.map((z, n) => [z, n]).filter(z => z[0].i === i), [x, y] = g.word(i), got = now.map(z => s.in[z[1]]);
                o += read ? k.text(x, y, join(got) || '', { size: T ? 25 : 38, fill: '#1b7f45' }) : k.text(x, y, d.word[i], { size: T ? 25 : 38 });
                now.forEach(([z, n]) => {
                    const a = g.given(i, z.j), [u, v, q] = g.slot(i, z.j), v2 = s.in[n];
                    o += read ? put(z.g, a[0], a[1], T ? 34 : 50) : k.text(a[0], a[1], z.a, { size: T ? 20 : 28, fill: '#6b5434' });
                    o += `<g data-tap="s:${n}" aria-label="${n + 1}번째 칸 ${v2 === null ? '비었어요' : typeof v2 === 'number' ? TELL[v2] : v2}">` + A.ink(r(u - q / 2, v - q / 2, q, q, 8, n === next ? '#ffe27a' : '#fff'), n === next ? 4 : 2.5) + (v2 === null ? '' : put(v2, u, v, q * .84)) + '</g>';
                });
            });
            if (d.how === 'table') {
                const [x, y, w, h] = g.book;
                o += r(x + 5, y + 6, w, h, 6, '#7b4c25') + A.ink(r(x, y, w, h, 6, '#1b7f45'), 3);
                d.jamo.forEach((a, i) => { const [u, v, cw, ch] = g.cell(i); o += r(u - cw / 2 + 2.5, v - ch / 2 + 2.5, cw - 5, ch - 5, 4, '#fff') + (T ? put(d.sign[i], u - cw * .2, v, 36) + k.text(u + cw * .24, v, a, { size: 24 }) : put(d.sign[i], u, v - ch * .2, 54) + k.text(u, v + ch * .24, a, { size: 34 })); });
            } else if (d.how === 'wheel') {
                const [x, y, R] = g.wheel, n = d.jamo.length, at = (i, q) => { const t = i / n * Math.PI * 2 - Math.PI / 2; return [x + Math.cos(t) * q, y + Math.sin(t) * q]; };
                o += c(x + 4, y + 7, R, '#7b4c25') + A.ink(c(x, y, R, '#e3b04b') + c(x, y, R * .7, '#fff6df') + c(x, y, R * .3, '#e3b04b'), 4);
                for (let i = 0; i < n; i++) { const a = at(i + .5, R * .3), b = at(i + .5, R - 2); o += l(`M${a.join(' ')}L${b.join(' ')}`, 2.5, '#8a6420'); const u = at(i, R * .85), v = at(i + s.turn, R * .51); o += k.text(u[0], u[1], d.jamo[i], { size: R * .19 }) + put(d.sign[i], v[0], v[1], R * .27); }
                o += c(x, y, R * .3, '#e3b04b', `stroke="${INK}" stroke-width="4"`) + k.text(x, y, String(s.turn), { size: R * .3 });
                [-1, 1].forEach(i => { const [u, v, w, h] = g.turn(i); o += k.key(u, v, w, h, '', `w:${i}`, { label: i < 0 ? '바퀴를 왼쪽으로 한 칸' : '바퀴를 오른쪽으로 한 칸' }) + `<g pointer-events="none" transform="translate(${u + w / 2} ${v + h / 2}) scale(${i * (T ? .8 : 1)} ${T ? .8 : 1})">${l('M-18 10C-16-14 10-18 18 2M18 2L20-13M18 2L4-3', 6)}</g>`; });
                const two = d.key[0] !== d.key[1];
                (two ? d.key : [d.key[0]]).forEach((v, i) => { const [u, w] = g.tag(i, two); o += A.at(u, w, A.ink(r(-52, -24, 104, 48, 8, '#fff') + c(-28, 0, 12, '#ffcd3c') + c(-28, 0, 4, '#fff') + l('M-16 0H4M-3 0V8M3 0V7', 5, '#b98a1c'), 3) + k.text(28, 1, String(v), { size: 30 }), T ? .78 : 1) + (two ? k.text(u, w - (T ? 29 : 38), ['첫 글자', '둘째 글자'][i], { size: T ? 14 : 18, fill: '#fff' }) : k.text(u, w - (T ? 29 : 38), '열쇠', { size: T ? 15 : 19, fill: '#fff' })); });
            } else {
                d.ex.forEach((_, i) => { const [x, y, w, h] = g.card(i); o += r(x + 4, y + 5, w, h, 6, '#7b4c25') + A.ink(r(x, y, w, h, 6, '#fff'), 3); g.code(i).forEach(([u, v, q, a]) => { o += put(sign(d, a), u, v, q * .92); }); if (d.how === 'ex') { const [u, v] = g.name(i); o += k.text(u, v, d.ex[i], { size: T ? 19 : 28 }); } });
                if (d.how === 'mix') d.ex.forEach((_, i) => { const [u, v, w] = g.name(i); o += r(u - w / 2, v - (T ? 15 : 21), w, T ? 30 : 42, 5, '#1b7f45') + k.text(u, v, d.ex[i], { size: T ? 18 : 26, fill: '#fff' }); });
            }
            /* 글쇠 */
            keys(d).forEach((a, i) => { const [x, y, q] = g.key(i); o += `<g data-tap="k:${i}" aria-label="${typeof a === 'number' ? TELL[a] : a}">` + c(x, y + 5, q, INK) + A.ink(c(x, y, q, '#fff') + `<circle cx="${x}" cy="${y}" r="${q - 6}" fill="none" stroke="#c9bfae" stroke-width="2"/>`, 3) + (typeof a === 'number' ? put(a, x, y, q * 1.14) : k.text(x, y, a, { size: q * .95 })) + '</g>'; });
            return o;
        },
        check(s, d, k) {
            const g = geo(d, k), F = flat(d), W = want(d), bad = F.map((_, i) => i).filter(i => s.in[i] !== W[i]);
            if (!bad.length) return { ok: true, text: d.dir === 'read' ? `암호를 풀었어요. ‘${d.word}’${Kit.josa(d.word, '이라고/라고').slice(d.word.length)} 쓰여 있었어요.` : `‘${d.word}’${Kit.josa(d.word, '을/를').slice(d.word.length)} 모두 기호로 바꿨어요.` };
            const z = F[bad[0]], marks = bad.map(i => { const [x, y, q] = g.slot(F[i].i, F[i].j); return { x, y, w: q + 6, h: q + 6 }; });
            const more = (x, y, w, h, text) => { marks[0].text = text; marks.push({ x, y, w, h }); };
            if (d.how === 'table') { const [x, y, w, h] = g.cell(d.jamo.indexOf(z.a)); more(x, y, w, h, d.dir === 'read' ? '표에서 이 기호 아래에 있는 글자를 보세요.' : `표에서 ${z.a} 위에 있는 기호를 보세요.`); }
            else if (d.how === 'wheel') { const [x, y, R] = g.wheel; more(x, y, R * .7, R * .7, s.turn === d.key[z.i] ? '바퀴에서 글자와 기호가 만나는 자리를 다시 보세요.' : `이 글자는 바퀴를 ${d.key[z.i]}에 맞추고 읽어야 해요.`); }
            else { for (let i = 0; i < d.ex.length; i++) { const q = g.code(i).find(v => v[3] === z.a); if (q) { more(q[0], q[1], q[2] + 6, q[2] + 6, d.how === 'ex' ? `‘${d.ex[i]}’에 ${d.dir === 'read' ? '같은 기호가' : z.a + (JUNG.includes(z.a) ? '가' : '이')} 있어요.` : '아래 암호에도 같은 기호가 있어요.'); break; } } }
            return { ok: false, text: bad.length === 1 ? '한 칸이 틀렸어요.' : `${bad.length}칸이 틀렸어요.`, marks };
        }
    });
    function geo(d, k) {
        const T = k.tall, W = k.W, H = k.H, n = d.jamo.length, P = d.parts, read = d.dir === 'read', q = T ? 44 : 62, gap = T ? 3 : 6, between = T ? 14 : 36, wide = a => a.length * (q + gap) - gap;
        const lines = [[]]; let u = 0;
        P.forEach((a, i) => { const w = wide(a); if (T && u && u + between + w > 362) { lines.push([]); u = 0; } lines[lines.length - 1].push(i); u += (u ? between : 0) + w; });
        const rowH = T ? 112 : 184, top = T ? 8 : 14, box = [];
        lines.forEach((L, j) => { let x = (W - L.reduce((a, i) => a + wide(P[i]), 0) - between * (L.length - 1)) / 2; L.forEach(i => { box[i] = [x, top + j * rowH, wide(P[i])]; x += wide(P[i]) + between; }); });
        /* 줄마다 [주어진 것, 빈칸, 낱말]의 높이 */
        const at = read ? (T ? [21, 62, 98] : [36, 96, 155]) : (T ? [46, 84, 19] : [78, 130, 32]);
        const paper = T ? [6, top - 2, W - 12, rowH * lines.length + 2] : [24, top - 2, W - 48, rowH + 2], y0 = paper[1] + paper[3] + (T ? 10 : 16);
        const wheelOn = d.how === 'wheel', cols = T ? Math.min(6, Math.ceil(n / 2)) : wheelOn ? 5 : n, rows = Math.ceil(n / cols), kr = T ? 27 : wheelOn ? 40 : Math.min(38, 480 / n);
        const pitch = T ? 378 / cols : wheelOn ? 98 : Math.min(92, 984 / n), keyTop = T ? H - rows * 61 - 2 : wheelOn ? 372 : H - 2 * kr - 24;
        const key = i => { const row = Math.floor(i / cols), m = row === rows - 1 ? n - cols * (rows - 1) : cols, cx = T ? W / 2 : wheelOn ? 766 : W / 2; return [cx + (i % cols - (m - 1) / 2) * pitch, keyTop + kr + 3 + row * (T ? 61 : 100), kr]; };
        const midH = keyTop - y0 - (T ? 8 : 14), m = d.ex ? d.ex.length : 0;
        const o = { paper, key, given: (i, j) => [box[i][0] + j * (q + gap) + q / 2, box[i][1] + at[0]], slot: (i, j) => [box[i][0] + j * (q + gap) + q / 2, box[i][1] + at[1], q], word: i => [box[i][0] + box[i][2] / 2, box[i][1] + at[2]] };
        if (d.how === 'table') {
            const tc = T ? Math.ceil(n / 2) : n, tr = Math.ceil(n / tc), w = T ? 374 / tc : Math.min(104, 968 / n), h = T ? Math.min(74, midH / tr) : Math.min(170, midH), by = y0 + (midH - h * tr) / 2, bx = (W - w * tc) / 2;
            o.book = [bx - 4, by - 4, w * tc + 8, h * tr + 8]; o.cell = i => [bx + (i % tc + .5) * w, by + (Math.floor(i / tc) + .5) * h, w, h];
        } else if (wheelOn) {
            const R = T ? Math.min(112, midH / 2 - 2) : 176, cy = T ? y0 + midH / 2 : H - R - 14, cx = T ? W / 2 : 206;
            o.wheel = [cx, cy, R];
            o.turn = i => T ? [i < 0 ? 8 : W - 64, cy + R - 54, 56, 52] : [i < 0 ? 404 : 404, i < 0 ? 400 : 486, 78, 66];
            o.arrow = i => { const b = o.turn(i); return [b[0] + b[2] / 2, b[1] + b[3] / 2]; };
            o.tag = (i, two) => T ? [i ? W - 46 : 46, cy - R + 46] : [two ? 640 + i * 240 : 766, 284];
        } else {
            const mix = d.how === 'mix', list = i => mix ? d.show[i] : i;
            const line = (word, cx, cy, max, big) => { const C = cut(word), t = C.flat().length, s = .5, v = Math.min(big, max / (t + (C.length - 1) * s)); let x = cx - (t + (C.length - 1) * s) * v / 2; return C.flatMap(a => { const z = a.map(b => { const f = [x + v / 2, cy, v, b]; x += v; return f; }); x += s * v; return z; }); };
            if (T) {
                const nh = mix ? 38 : 0, h = Math.min(56, (midH - nh) / m), ny = y0 + 15, nw = (W - 12) / m;
                o.card = i => [8, y0 + nh + list(i) * h, W - 16, h - 8];
                o.code = i => { const b = o.card(i); return mix ? line(d.ex[i], b[0] + b[2] / 2, b[1] + b[3] / 2, b[2] - 20, 40) : line(d.ex[i], b[0] + 76 + (b[2] - 84) / 2, b[1] + b[3] / 2, b[2] - 92, 38); };
                o.name = i => mix ? [6 + (i + .5) * nw, ny, nw - 6] : [o.card(i)[0] + 40, o.card(i)[1] + (h - 8) / 2];
            } else {
                const w = (W - 48 + 14) / m, nh = mix ? 56 : 0, h = Math.min(mix ? 120 : 176, midH - nh);
                o.card = i => [24 + list(i) * w, y0 + nh + (midH - nh - h) / 2, w - 14, h];
                o.code = i => { const b = o.card(i); return line(d.ex[i], b[0] + b[2] / 2, b[1] + b[3] * (mix ? .5 : .68), b[2] - 24, 52); };
                o.name = i => mix ? [W / 2 + (i - (m - 1) / 2) * 170, y0 + 22, 150] : [o.card(i)[0] + (w - 14) / 2, o.card(i)[1] + h * .26];
            }
        }
        return o;
    }
})();
