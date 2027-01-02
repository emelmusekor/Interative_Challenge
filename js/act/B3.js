/* 알고리즘 설계: 갈림길마다 규칙 카드를 놓아서 기차를 모두 제 역으로 보낸다 */
(function () {
    'use strict';
    const INK = '#1d2a38', A = Art, { p, c, r, l } = Art;
    const COLOR = { red: ['빨간', '#e2483d'], blue: ['파란', '#3b8bdb'], yellow: ['노란', '#ffcd3c'], green: ['초록', '#4caf63'] };
    const LOAD = { log: '통나무', apple: '사과', box: '상자' };
    const PLACE = ['산 역', '숲 역', '강 역', '섬 역'];
    /* 갈림길 모양. [갈림길 번호, 앞쪽 길, 뒤쪽 길]이고 글자는 역이다 */
    const SHAPE = { 1: [[0, 'a', 'b']], 2: [[0, [1, 'a', 'b'], 'c'], [0, 'a', [1, 'b', 'c']]], 3: [[0, [1, 'a', 'b'], [2, 'c', 'd']], [0, [1, [2, 'a', 'b'], 'c'], 'd'], [0, 'a', [1, 'b', [2, 'c', 'd']]], [0, 'a', [1, [2, 'b', 'c'], 'd']]] };
    /* [갈림길, 기차, 색, 짐칸 수, 짐, 카드, 길 바꿈] */
    const PLAN = [[1, 3, 3, 1, 1, 2, 0], [1, 4, 3, 2, 1, 3, 0], [1, 5, 3, 3, 1, 4, 0], [2, 4, 4, 1, 1, 4, 0], [2, 5, 3, 2, 1, 4, 0], [2, 5, 3, 2, 1, 4, 1], [2, 6, 3, 3, 1, 5, 1], [2, 6, 3, 2, 2, 5, 1], [2, 7, 3, 3, 2, 5, 1], [2, 7, 4, 3, 2, 6, 1],
    [3, 6, 4, 2, 1, 5, 0], [3, 6, 3, 3, 1, 5, 1], [3, 7, 3, 2, 2, 5, 1], [3, 7, 4, 3, 1, 6, 1], [3, 8, 3, 3, 2, 6, 1], [3, 8, 3, 3, 3, 6, 1], [3, 9, 4, 3, 2, 6, 1], [3, 9, 4, 3, 3, 6, 1], [3, 10, 4, 3, 3, 6, 1], [3, 11, 4, 3, 3, 6, 1]];
    const code = a => a.charCodeAt(0) - 97;
    const fits = (rule, t) => rule[0] === 'c' ? t.c === rule.slice(2) : rule[0] === 'n' ? t.n === Number(rule.slice(2)) : t.l === rule.slice(2);
    const say = rule => rule[0] === 'c' ? COLOR[rule.slice(2)][0] + ' 기차' : rule[0] === 'n' ? `짐칸 ${rule.slice(2)}개` : LOAD[rule.slice(2)] + ' 기차';
    /* 기차 한 대가 지나는 길: [[갈림길, 앞쪽 0 뒤쪽 1]…]과 다다른 역 */
    function way(d, sign, t) {
        let n = d.tree; const path = [];
        while (Array.isArray(n)) { const yes = fits(sign[n[0]], t), to = yes === !d.flip[n[0]] ? 0 : 1; path.push([n[0], to]); n = n[1 + to]; }
        return { path, at: code(n) };
    }
    function orders(a, n) { if (!n) return [[]]; return a.flatMap((x, i) => orders(a.filter((_, j) => j !== i), n - 1).map(o => [x].concat(o))); }

    /* ---------- 기차 그림 ---------- */
    const MARK = { red: c(0, 0, 4.5, '#fff'), blue: p('M0-5L5.500 4.500H-5.500Z', '#fff'), yellow: A.star(0, 0, 7, '#fff'), green: r(-4.5, -4.5, 9, 9, 1, '#fff') };
    const engine = k => A.ink(r(-17, -20, 17, 27, 3, COLOR[k][1]) + r(-13, -16, 9, 9, 1, '#eaf6ff') + r(0, -9, 18, 16, 4, COLOR[k][1]) + p('M8-9V-18H14V-9Z', INK) + c(-9, 10, 5.5, '#fff') + c(8, 10, 5.5, '#fff'), 2.4) + `<g transform="translate(9 -.5)">${MARK[k]}</g>`;
    const wagon = k => A.ink((k === 'log' ? [-6, 6].map(x => c(x, -6, 6, '#c98b52')).join('') + c(0, -14, 6, '#c98b52') : k === 'apple' ? [-7, 0, 7].map(x => c(x, -5, 5, '#e2483d')).join('') + l('M-7-10L-5-14M0-10L2-14M7-10L9-14', 2.4, '#2f8f4e') : k === 'box' ? r(-10, -15, 20, 15, 1, '#f2b84b') + l('M0-15V-8', 2.4) : '') +
        r(-13, -3, 26, 9, 2, '#8795a3') + c(-7, 10, 4.5, '#fff') + c(7, 10, 4.5, '#fff'), 2.2);
    const parts = t => [engine(t.c)].concat(Array.from({ length: t.n }, () => wagon(t.l)));
    const back = i => i ? 33 + (i - 1) * 29 : 0;
    const long = t => 17 + back(t.n) + 13;
    /* 왼쪽 끝을 x에 맞춘 작은 기차 */
    const mini = (t, x, y, z) => { const w = long(t); return A.at(x, y, parts(t).map((q, i) => `<g transform="translate(${w - 17 - back(i)} 0)">${q}</g>`).join(''), z); };
    const face = rule => rule[0] === 'c' ? A.at(0, 2, engine(rule.slice(2)), 1.3) : rule[0] === 'n' ? Array.from({ length: Number(rule[2]) }, (_, i) => A.at((i - (rule[2] - 1) / 2) * 17, 2, A.ink(r(-7, -8, 14, 12, 2, '#8795a3') + c(-3.5, 7, 2.6, '#fff') + c(3.5, 7, 2.6, '#fff'), 2))).join('') : A.at(0, 5, wagon(rule.slice(2)), 1.45);
    const PIC = [A.ink(p('M-15 9L-4-10L3 1L7-5L16 9Z', '#8795a3'), 2.2), A.ink(r(-2, 3, 4, 8, 0, '#8a5630') + p('M0-13L10 5H-10Z', '#2f8f4e'), 2.2), l('M-14-4C-9-9-5 1 0-4S9-9 14-4M-14 5C-9 0-5 10 0 5S9 0 14 5', 3.5, '#2f78c4'), A.ink(p('M-15 9C-10 0 10 0 15 9Z', '#ffcd3c') + l('M0 4C0-4 2-6 3-9', 3) + p('M3-9C-5-16-9-10-10-5C-5-9 0-9 3-9C9-9 12-6 13-2C15-10 9-15 3-9Z', '#2f8f4e'), 2)];

    Kit.start({
        id: 'B3', name: '기차 선로 관리자', way,
        todo: '기차가 모두 제 역에 가도록 갈림길에 규칙 카드를 놓으세요.',
        sub: '규칙에 맞는 기차는 ‘맞으면’ 길로 가요.',
        go: '출발',
        ai: 'AI의 한 방법인 결정 나무도 이렇게 갈림길마다 한 가지씩 물어보며 답을 정해요.',
        help: (d, s, k) => { const g = geo(d, k), a = xy(g, g.node[0]); return [['역마다 들어올 기차가 그려져 있어요. 갈림길 양쪽에 있는 기차가 무엇이 다른지 찾아보세요.', g.st[0]], ['규칙 카드를 갈림길에 놓으세요. 규칙에 맞는 기차는 ‘맞으면’ 길로 가요.', a], ['갈림길마다 카드를 다 놓고 출발을 누르면 기차가 차례로 달려요.', xy(g, [g.tunnel, g.node[0][1]])]]; },
        make(lv) {
            const [n, m, cols, cars, loads, cards, flips] = PLAN[lv - 1];
            for (let t = 0; ; t++) {
                const q = icRng(`B3-${lv}-${t}`), tree = q.pick(SHAPE[n]), flip = Array.from({ length: n }, () => flips ? q.int(0, 1) : 0);
                const C = q.take(Object.keys(COLOR), cols), N = cars === 1 ? [2] : cars === 2 ? q.pick([[1, 2], [2, 3], [1, 3]]) : [1, 2, 3], L = q.take(Object.keys(LOAD), loads);
                const all = C.flatMap(a => N.flatMap(b => L.map(z => ({ c: a, n: b, l: z }))));
                if (all.length < m) throw new Error('기차 종류가 모자람');
                const trains = q.take(all, m), rules = C.map(x => 'c:' + x).concat(cars > 1 ? N.map(x => 'n:' + x) : [], loads > 1 ? L.map(x => 'l:' + x) : []);
                const d = { n, tree, flip, trains }, key = q.take(rules, n);
                d.dest = trains.map(x => way(d, key, x).at);
                const count = Array(n + 1).fill(0); d.dest.forEach(x => count[x]++);
                if (Math.min(...count) < 1 || Math.max(...count) > (n === 1 ? 4 : 3)) continue;
                if (n > 1 && flips && !flip.includes(1)) continue;
                d.cards = q.mix(key.concat(q.take(rules.filter(x => !key.includes(x)), cards - n)));
                if (d.cards.length < cards) continue;
                const good = orders(d.cards, n).filter(o => trains.every((x, i) => way(d, o, x).at === d.dest[i]));
                if (good.length !== 1) continue;
                /* 뒤 단계에서는 규칙 종류가 섞이게 한다 */
                if (lv > 7 && new Set(key.map(x => x[0])).size < 2) continue;
                d.key = key;
                return d;
            }
        },
        init: d => ({ sign: Array(d.n).fill(null) }),
        ready: s => s.sign.every(Boolean),
        drop(a, slot, s) {
            const from = s.sign.indexOf(a), to = slot && slot[0] === 's' ? Number(slot.slice(1)) : -1;
            if (to === from) return;
            const was = to < 0 ? null : s.sign[to];
            if (from >= 0) s.sign[from] = was;
            if (to >= 0) s.sign[to] = a;
        },
        draw(s, d, k) {
            const g = geo(d, k), T = k.tall;
            let o = k.bg('#a9cf7c');
            g.trees.forEach(q => { o += A.at(q[0], q[1], q[2] ? A.pine() : A.tree(), q[3]); });
            /* 선로 */
            const line = g.legs.map(q => 'M' + q.pts.map(z => xy(g, z).map(v => v.toFixed(1)).join(' ')).join('L')).join('');
            const z = T ? .8 : 1;
            o += `<path d="${line}" fill="none" stroke="#8a6a4a" stroke-width="${26 * z}" stroke-dasharray="5 8"/>` + l(line, 15 * z) + l(line, 8 * z, '#cdbb9c') + '<g class="run"></g>';
            o += tunnel(g, T);
            g.legs.forEach(q => { if (q.tag === undefined) return; const a = xy(g, q.tag), w = T ? 50 : 58, h = T ? 23 : 27; o += A.ink(r(a[0] - w / 2, a[1] - h / 2, w, h, 6, q.yes ? '#2f8f4e' : '#fff'), 2.5) + k.text(a[0], a[1], q.yes ? '맞으면' : '아니면', { size: T ? 14 : 17, fill: q.yes ? '#fff' : INK }); });
            /* 갈림길의 규칙판 */
            g.node.forEach((q, i) => {
                const [x, y] = xy(g, q), a = s.sign[i], w = g.sw, h = g.sh;
                o += `<g data-slot="s${i}" aria-label="${i + 1}번째 갈림길">` + A.ink(r(x - w / 2 - 7, y - h / 2 - 7, w + 14, h + 14, 12, '#23395b') + r(x - w / 2, y - h / 2, w, h, 8, a ? '#fff' : '#3d5680', a ? '' : 'stroke="#fff" stroke-dasharray="6 9"'), 3) +
                    (a ? card(a, x, y, w, h, k) : k.text(x, y, '규칙', { size: T ? 16 : 21, fill: '#fff' })) + '</g>';
            });
            /* 역 */
            g.st.forEach(([x, y], i) => {
                const w = g.stw, h = g.sth, top = y - h / 2;
                o += A.ink(r(x - w / 2 + 5, top + 14, w - 10, h - 14, 4, '#fff6df') + p(`M${x - w / 2 - 3} ${top + (T ? 24 : 32)}L${x - w / 2 + 9} ${top}H${x + w / 2 - 9}L${x + w / 2 + 3} ${top + (T ? 24 : 32)}Z`, '#7d3c98'), 3) +
                    k.text(x + (T ? 9 : 13), top + (T ? 12 : 16), PLACE[i], { size: T ? 15 : 20, fill: '#fff' }) + A.at(x - (T ? 26 : 36), top + (T ? 12 : 16), c(0, 0, 13, '#fff') + A.at(0, 0, PIC[i], .66), T ? .82 : 1);
            });
            d.trains.forEach((t, i) => { const q = g.mini[i]; o += mini(t, q[0], q[1], q[2]); });
            /* 남은 카드 */
            o += A.ink(r(g.tray[0], g.tray[1], g.tray[2], g.tray[3] + 60, 14, '#8a5f3c'), 3);
            d.cards.forEach((a, i) => { const [x, y] = g.card(i); o += r(x - g.sw / 2, y - g.sh / 2, g.sw, g.sh, 8, '#74502f'); if (!s.sign.includes(a)) o += card(a, x, y, g.sw, g.sh, k); });
            return o;
        },
        async run(s, d, k) {
            const g = geo(d, k), T = k.tall, z = T ? .8 : 1.1, speed = T ? .36 : .62, gap = T ? 420 : 460;
            const list = d.trains.map(t => { const w = way(d, s.sign, t); return { t, w, road: road(g, w), parts: parts(t) }; });
            const end = Math.max(...list.map((q, i) => i * gap + (q.road.len + long(q.t) * z) / speed));
            await k.tween(end, v => {
                const el = k.$('.run'); if (!el) return;
                el.innerHTML = list.map((q, i) => { const go = (v * end - i * gap) * speed; return go < 0 ? '' : q.parts.map((u, j) => { const a = spot(q.road, go - back(j) * z); return a ? `<g transform="translate(${a[0].toFixed(1)} ${a[1].toFixed(1)}) rotate(${a[2].toFixed(1)}) scale(${z})">${u}</g>` : ''; }).join(''); }).join('');
            });
            const bad = list.map((q, i) => i).filter(i => list[i].w.at !== d.dest[i]);
            if (!bad.length) return { ok: true, text: `기차 ${d.trains.length}대가 모두 제 역에 도착했어요.` };
            /* 첫 기차가 처음으로 다른 쪽으로 간 갈림길 */
            const i = bad[0], go = list[i].w.path, home = route(d, d.dest[i]), j = go.findIndex((q, n) => q[1] !== home[n][1]), a = xy(g, g.node[go[j][0]]);
            const side = (T ? ['왼쪽', '오른쪽'] : ['위쪽', '아래쪽'])[go[j][1]];
            return {
                ok: false, text: `기차 ${bad.length}대가 다른 역으로 갔어요.`,
                marks: [{ x: a[0], y: a[1], w: g.sw + 20, h: g.sh + 20, text: `${PLACE[d.dest[i]]}에 갈 ${COLOR[d.trains[i].c][0]} 기차가 여기서 ${side}으로 갔어요.` }].concat(bad.map(n => { const q = g.mini[n], w = long(d.trains[n]) * q[2]; return { x: q[0] + w / 2, y: q[1] - 3 * q[2], w: w + 8, h: 36 * q[2] }; }))
            };
        }
    });
    function card(a, x, y, w, h, k) {
        const on = k.picked === a, T = k.tall, big = !T && w > 120;
        return `<g data-card="${a}" aria-label="${say(a)}">` + r(x - w / 2, y - h / 2 + 4, w, h, 8, INK) + A.ink(r(x - w / 2, y - h / 2, w, h, 8, on ? '#ffe27a' : '#fff'), on ? 5 : 3) +
            (big ? A.at(x - w / 2 + 31, y, face(a)) + k.text(x + 28, y, say(a).replace(' ', '\n'), { size: 19, lh: 1.15 }) : A.at(x, y - 10, face(a), .66) + k.text(x, y + 14, say(a), { size: 14, fit: w - 8 })) + '</g>';
    }
    /* 역 i까지 가는 바른 길 */
    function route(d, i) {
        const walk = n => { if (!Array.isArray(n)) return code(n) === i ? [] : null; for (const t of [0, 1]) { const q = walk(n[1 + t]); if (q) return [[n[0], t]].concat(q); } return null; };
        return walk(d.tree);
    }
    function xy(g, q) { return g.T ? [q[1], q[0]] : [q[0], q[1]]; }
    /* 자리는 [길이 방향, 너비 방향]으로 계산하고 세로 화면에서는 둘을 바꾼다 */
    function geo(d, k) {
        const T = k.tall, m = d.n + 1, g = { T, node: [], st: [], legs: [], mini: [] }, W = k.W, H = k.H;
        const deep = n => Array.isArray(n) ? 1 + Math.max(deep(n[1]), deep(n[2])) : 0, D = deep(d.tree);
        g.sw = T ? Math.min(88, 386 / Math.min(4, d.cards.length) - 8) : D > 2 ? 142 : 150; g.sh = T ? 50 : 62;
        const rows = T ? Math.ceil(d.cards.length / 4) : 1, trayH = T ? rows * 59 + 10 : 92;
        g.tray = T ? [4, H - trayH, W - 8, trayH] : [(W - d.cards.length * 164 - 20) / 2, H - trayH, d.cards.length * 164 + 20, trayH];
        g.card = i => T ? [W / 2 + (i % 4 - (Math.min(4, d.cards.length - Math.floor(i / 4) * 4) - 1) / 2) * (g.sw + 8), H - trayH + 33 + Math.floor(i / 4) * 59] : [W / 2 + (i - (d.cards.length - 1) / 2) * 164, H - 46];
        const across = T ? W : H - trayH - 12, band = across / m, lane = i => band * (i + .5) + (T ? 0 : 4);
        g.stw = T ? Math.min(150, band - 6) : 238; g.sth = T ? 112 : Math.min(150, band - 10);
        g.tunnel = T ? 24 : 66;
        const end = T ? H - trayH - g.sth - 10 : W - g.stw - 12, first = T ? 78 : [0, 340, 236, 184][D], gap = (end - first + (T ? g.sh : g.sw) / 2) / D;
        const half = T ? g.sh / 2 : g.sw / 2;
        const leg = (u0, v0, u1, v1, bend, more) => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, a = 1 - t, mid = u0 + bend / 2; pts.push([a * a * a * u0 + 3 * a * a * t * mid + 3 * a * t * t * mid + t * t * t * (u0 + bend), v0 + (v1 - v0) * (3 * t * t - 2 * t * t * t)]); } pts.push([u1, v1]); g.legs.push(Object.assign({ pts }, more)); };
        const place = (n, dep) => {
            if (!Array.isArray(n)) return [end, lane(code(n))];
            const me = [first + dep * gap, 0]; g.node[n[0]] = me;
            const kids = [place(n[1], dep + 1), place(n[2], dep + 1)];
            me[1] = (kids[0][1] + kids[1][1]) / 2;
            const room = (dep + 1 < D ? gap : end - me[0] + half) - half * 2 - (T ? 4 : 10);
            kids.forEach((q, t) => {
                const u = me[0] + half + 2, far = !Array.isArray(n[1 + t]);
                leg(u, me[1], far ? end + 8 : q[0], q[1], room, { from: n[0], to: t, yes: (t === 0) === !d.flip[n[0]] });
                /* 글씨 둘이 서로 가리지 않을 만큼 벌어진 자리 */
                let at = .5; while (at < .9 && Math.abs(q[1] - me[1]) * (3 * at * at - 2 * at * at * at) < (T ? 29 : 17)) at += .02;
                const b = 1 - at; g.legs[g.legs.length - 1].tag = [u + room * (1.5 * b * at + at * at * at), me[1] + (q[1] - me[1]) * (3 * at * at - 2 * at * at * at)];
            });
            return me;
        };
        place(d.tree, 0);
        g.legs.push({ pts: [[g.tunnel, g.node[0][1]], g.node[0]], from: -1 });
        /* 갈림길을 지나는 짧은 길도 이어 그린다 */
        g.node.forEach(q => g.legs.push({ pts: [[q[0] - half, q[1]], [q[0] + half + 2, q[1]]], from: -2 }));
        for (let i = 0; i < m; i++) g.st.push(T ? [lane(i), end + g.sth / 2] : [end + g.stw / 2, lane(i)]);
        const seen = Array(m).fill(0), num = Array(m).fill(0); d.dest.forEach(i => num[i]++);
        d.dest.forEach((i, n) => {
            const [x, y] = g.st[i], j = seen[i]++, w = long(d.trains[n]), head = T ? 26 : 34;
            if (T) { const z = Math.min(.74, (g.stw - 14) / 118, (g.sth - head) / num[i] / 36), hh = (g.sth - head) / num[i]; g.mini.push([x - w * z / 2, y - g.sth / 2 + head + hh * (j + .5) + 4 * z, z]); }
            else { const R = num[i] > 1 ? 2 : 1, per = Math.ceil(num[i] / R), row = Math.floor(j / per), z = num[i] > 2 ? .92 : Math.min(1.15, (g.sth - head) / R / 38), hh = (g.sth - head) / R, inRow = Math.min(per, num[i] - row * per), cw = (g.stw - 18) / inRow; g.mini.push([x - g.stw / 2 + 9 + cw * (j % per + .5) - w * z / 2, y - g.sth / 2 + head + hh * (row + .5) + 4 * z, z]); }
        });
        g.trees = T ? [[24, 60, 1, .5], [366, 70, 0, .5]] : [[150, 52, 0, .8], [60, 440, 1, .9], [330, 452, 0, .7], [560, 40, 1, .6]].filter(q => g.legs.every(u => u.pts.every(z => Math.hypot(z[0] - q[0], z[1] - q[1]) > 80)) && g.node.every(z => Math.abs(z[0] - q[0]) > 130 || Math.abs(z[1] - q[1]) > 90));
        return g;
    }
    function road(g, w) {
        const pts = [[g.tunnel - 30, g.node[0][1]], g.node[0].slice()];
        w.path.forEach(([n, t]) => { const q = g.legs.find(z => z.from === n && z.to === t); pts.push(...q.pts); });
        const xyz = pts.map(q => xy(g, q)), sum = [0];
        for (let i = 1; i < xyz.length; i++) sum.push(sum[i - 1] + Math.hypot(xyz[i][0] - xyz[i - 1][0], xyz[i][1] - xyz[i - 1][1]));
        return { pts: xyz, sum, len: sum[sum.length - 1] };
    }
    function spot(o, s) {
        if (s < 0 || s >= o.len) return null;
        let i = 1; while (o.sum[i] < s) i++;
        const a = o.pts[i - 1], b = o.pts[i], t = (s - o.sum[i - 1]) / (o.sum[i] - o.sum[i - 1] || 1);
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI];
    }
    function tunnel(g, T) {
        const [x, y] = xy(g, [g.tunnel, g.node[0][1]]);
        return T ? A.ink(p(`M${x - 84} ${y + 10}C${x - 66} ${y - 40} ${x + 66} ${y - 40} ${x + 84} ${y + 10}Z`, '#6b8f4a') + p(`M${x - 24} ${y + 10}V${y - 4}C${x - 24} ${y - 22} ${x + 24} ${y - 22} ${x + 24} ${y + 10}Z`, '#26323f'), 3)
            : A.ink(p(`M-30 ${y + 84}V${y - 96}C40 ${y - 104} ${x + 2} ${y - 60} ${x + 8} ${y + 84}Z`, '#6b8f4a') + p(`M${x - 50} ${y + 26}V${y - 12}C${x - 50} ${y - 46} ${x + 8} ${y - 46} ${x + 8} ${y - 12}V${y + 26}Z`, '#26323f') + r(x - 56, y + 24, 72, 9, 2, '#9aa7b4'), 3);
    }
})();
