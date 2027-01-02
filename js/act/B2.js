/* 문제 분해: 큰 밭을 팻말에 적힌 칸 수만큼의 네모로 나눈다 */
(function () {
    'use strict';
    const INK = '#1d2a38', A = Art;
    /* [가로 칸, 세로 칸, 가장 큰 네모, 1칸짜리를 써도 되는지] */
    const PLAN = [[4, 3, 4], [4, 3, 4], [4, 4, 4], [5, 4, 6], [5, 4, 6], [5, 4, 5], [6, 4, 6], [6, 4, 6], [6, 5, 6], [6, 5, 8], [6, 5, 6], [7, 5, 6], [7, 5, 8], [7, 5, 6], [7, 6, 8], [7, 6, 6], [8, 6, 8], [8, 6, 6], [8, 6, 9], [8, 6, 6]];
    const CROP = ['carrot', 'cabbage', 'tomato', 'corn', 'berry', 'pumpkin', 'onion', 'flower'];
    const SOIL = ['#8a5433', '#7d6a35', '#7c4a3c', '#6f5a3a', '#8b5a48', '#71613f', '#7a5046', '#846045'];

    /* 팻말만 보고 나누는 방법이 몇 가지인지 센다(둘까지) */
    function ways(C, R, signs) {
        const own = Array(C * R).fill(-1), at = new Map(signs.map((s, i) => [s[1] * C + s[0], i]));
        const fits = signs.map(([x, y, n]) => {
            const out = [];
            for (let w = 1; w <= n; w++) if (n % w === 0) {
                const h = n / w;
                for (let a = x - w + 1; a <= x; a++) for (let b = y - h + 1; b <= y; b++) {
                    if (a < 0 || b < 0 || a + w > C || b + h > R) continue;
                    const cells = []; let ok = true;
                    for (let j = b; j < b + h && ok; j++) for (let i = a; i < a + w; i++) { const c = j * C + i; if (at.has(c) && !(i === x && j === y)) { ok = false; break; } cells.push(c); }
                    if (ok) out.push(cells);
                }
            }
            return out;
        });
        let found = 0, steps = 0;
        const left = new Set(signs.map((_, i) => i));
        (function go() {
            if (found > 1 || ++steps > 20000) return;
            if (!left.size) { found++; return; }
            let best = -1, list = null;
            for (const i of left) { const l = fits[i].filter(cs => cs.every(c => own[c] < 0)); if (!list || l.length < list.length) { best = i; list = l; } if (!l.length) return; }
            left.delete(best);
            for (const cs of list) { cs.forEach(c => { own[c] = best; }); go(); cs.forEach(c => { own[c] = -1; }); }
            left.add(best);
        })();
        return steps > 20000 ? 9 : found;
    }
    const box = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(a[0] - b[0]) + 1, Math.abs(a[1] - b[1]) + 1];
    const over = (p, q) => p[0] < q[0] + q[2] && q[0] < p[0] + p[2] && p[1] < q[1] + q[3] && q[1] < p[1] + p[3];
    const has = (r, s) => s[0] >= r[0] && s[0] < r[0] + r[2] && s[1] >= r[1] && s[1] < r[1] + r[3];
    let from = null;

    Kit.start({
        id: 'B2', name: '밭 나누기',
        todo: '밭을 네모로 나누세요. 네모마다 팻말이 하나씩 들어가고, 팻말의 수만큼 칸이 있어야 해요.',
        sub: (d, s) => s.beds.length ? `네모 ${s.beds.length}개를 그렸어요. 팻말은 ${d.signs.length}개예요.` : '',
        ai: '사진을 보는 AI는 큰 그림을 작은 네모 조각으로 나누어 조각마다 무엇이 있는지 살펴봐요.',
        help: (d, s, k) => { const g = geo(d, k), r = d.rects[0], c = (x, y) => [g.x + (x + .5) * g.q, g.y + (y + .5) * g.q]; return [[`밭 위에서 손가락을 비스듬히 끌면 네모가 생겨요. 이 팻말에는 ${Kit.josa(d.signs[0][2] + '칸', '이/가')} 필요해요.`, c(...turn(k, d.signs[0][0], d.signs[0][1]))], ['잘못 그린 네모는 한 번 누르면 지워져요.', c(...turn(k, r[0], r[1]))], ['빈 칸 없이 모두 나누면 확인을 누르세요.', [g.x + g.C * g.q - g.q / 2, g.y + g.R * g.q - g.q / 2]]]; },
        geo: (d, k) => geo(d, k),
        make(lv) {
            const [C, R, big] = PLAN[lv - 1];
            for (let t = 0; t < 5000; t++) {
                const q = icRng(`B2-${lv}-${t}`), own = Array(C * R).fill(-1), rects = [];
                let ok = true;
                for (let c = 0; c < C * R && ok; c++) {
                    if (own[c] >= 0) continue;
                    const x = c % C, y = Math.floor(c / C), list = [];
                    for (let w = 1; x + w <= C; w++) for (let h = 1; y + h <= R; h++) {
                        if (w * h > big || w * h < 2) continue;
                        let free = true;
                        for (let j = y; j < y + h && free; j++) for (let i = x; i < x + w; i++) if (own[j * C + i] >= 0) { free = false; break; }
                        if (free) { list.push([x, y, w, h]); if (w > 1 && h > 1) list.push([x, y, w, h]); }
                    }
                    if (!list.length) { ok = false; break; }
                    const r = q.pick(list); rects.push(r);
                    for (let j = y; j < y + r[3]; j++) for (let i = x; i < x + r[2]; i++) own[j * C + i] = rects.length - 1;
                }
                if (!ok || rects.length < Math.max(3, Math.round(C * R / 6)) || rects.filter(r => r[2] > 1 && r[3] > 1).length < 1) continue;
                const signs = rects.map(r => [r[0] + q.int(0, r[2] - 1), r[1] + q.int(0, r[3] - 1), r[2] * r[3]]);
                if (ways(C, R, signs) !== 1) continue;
                return { C, R, rects, signs, crop: q.mix(CROP) };
            }
            throw new Error('B2 ' + lv);
        },
        init: () => ({ beds: [] }),
        ready: (s, d) => s.beds.reduce((n, r) => n + r[2] * r[3], 0) === d.C * d.R,
        press(p, s, d, k) { from = cell(p, d, k, true); this.move(p, s, d, k); },
        move(p, s, d, k) {
            const el = k.$('.rope'), to = from && cell(p, d, k);
            if (!el || !to) return;
            const g = geo(d, k), r = box(from, to);
            el.setAttribute('d', `M${g.x + r[0] * g.q} ${g.y + r[1] * g.q}h${r[2] * g.q}v${r[3] * g.q}h${-r[2] * g.q}Z`);
            const t = k.$('.size'); if (t) { t.textContent = r[2] * r[3] + '칸'; t.setAttribute('x', g.x + (r[0] + r[2] / 2) * g.q); t.setAttribute('y', g.y + (r[1] + r[3] / 2) * g.q + 9); }
        },
        release(p, s, d, k) {
            const to = p && from && cell(p, d, k), a = from;
            from = null;
            if (!to) return;
            const u = turn(k, a[0], a[1]), v = turn(k, to[0], to[1]), r = box(u, v);
            const on = s.beds.findIndex(b => has(b, u));
            if (r[2] * r[3] === 1 && on >= 0) { s.beds.splice(on, 1); return; }
            s.beds = s.beds.filter(b => !over(b, r)).concat([r]);
        },
        draw(s, d, k) {
            const g = geo(d, k), q = g.q, rnd = icRng('B2-ground');
            let o = k.bg('#9cc26a');
            for (let i = 0; i < 40; i++) { const x = rnd.int(0, k.W), y = rnd.int(0, k.H); o += A.l(`M${x} ${y}l-4-9M${x} ${y}v-12M${x} ${y}l4-9`, 2.500, '#7da94e'); }
            if (!k.tall) o += A.at(84, 150, A.ink(A.tree()), 1.5) + A.at(950, 470, A.ink(A.tree()), 1.5) + A.at(928, 130, A.ink(A.pine()), 1.4) + A.at(96, 470, farmer(), 1.6);
            o += A.ink(A.r(g.x - 9, g.y - 9, g.C * q + 18, g.R * q + 18, 8, '#a9713f'), 4);
            for (let y = 0; y < g.R; y++) for (let x = 0; x < g.C; x++) {
                const X = g.x + x * q, Y = g.y + y * q;
                o += A.r(X, Y, q, q, 0, '#c08a58', 'stroke="#8d5d35" stroke-width="2"') + A.l([.25, .5, .75].map(t => `M${X + 7} ${Y + q * t}H${X + q - 7}`).join(''), 3, '#ad7847');
            }
            s.beds.forEach(b => {
                const r = flip(k, b), X = g.x + r[0] * q, Y = g.y + r[1] * q, w = r[2] * q, h = r[3] * q, first = d.signs.findIndex(t => has(b, t)), c = first < 0 ? 0 : first % CROP.length;
                o += A.r(X + 3, Y + 3, w - 6, h - 6, 7, first < 0 ? '#a98a63' : SOIL[c]);
                for (let j = 0; j < r[3]; j++) for (let i = 0; i < r[2]; i++) { const t = turn(k, r[0] + i, r[1] + j); if (first >= 0 && !d.signs.some(z => z[0] === t[0] && z[1] === t[1])) o += A.at(X + (i + .5) * q, Y + (j + .5) * q, plant(d.crop[c]), q / 76); }
                o += A.r(X + 4, Y + 4, w - 8, h - 8, 7, 'none', `stroke="${INK}" stroke-width="9"`) + A.r(X + 4, Y + 4, w - 8, h - 8, 7, 'none', 'stroke="#fff6df" stroke-width="5"');
            });
            d.signs.forEach(z => { const [x, y] = turn(k, z[0], z[1]), X = g.x + (x + .5) * q, Y = g.y + (y + .5) * q; o += A.at(X, Y, A.ink(A.r(-4, 8, 8, 22, 2, '#a5673f') + A.r(-25, -25, 50, 38, 5, '#fff'), 3) + k.text(0, -6, String(z[2]), { size: 30 }), q / 74); });
            return o + `<path class="rope" fill="rgba(255,226,122,.55)" stroke="${INK}" stroke-width="5" stroke-dasharray="12 8" stroke-linejoin="round"/><text class="size" font-size="26" text-anchor="middle" fill="${INK}" stroke="#fff" stroke-width="6" paint-order="stroke"></text>`;
        },
        check(s, d, k) {
            const g = geo(d, k), bad = s.beds.map(b => { const in1 = d.signs.filter(t => has(b, t)), n = b[2] * b[3]; return in1.length === 1 && in1[0][2] === n ? null : { b, text: !in1.length ? '이 네모에는 팻말이 없어요.' : in1.length > 1 ? `이 네모에는 팻말이 ${in1.length}개 들어 있어요.` : `팻말은 ${in1[0][2]}인데 네모는 ${n}칸이에요.` }; }).filter(Boolean);
            if (!bad.length) return { ok: true, text: `넓은 밭을 네모 ${s.beds.length}개로 나누었어요.`, ring: [g.x + g.C * g.q / 2, g.y + g.R * g.q / 2, Math.min(k.W / 2 - 8, g.C * g.q / 2 + 46), Math.min(k.H / 2 - 6, g.R * g.q / 2 + 22)] };
            return { ok: false, text: bad.length === 1 ? '칸 수가 맞지 않는 네모가 있어요.' : `네모 ${bad.length}개를 다시 나누어 보세요.`, marks: bad.map((m, i) => { const r = flip(k, m.b); return { x: g.x + (r[0] + r[2] / 2) * g.q, y: g.y + (r[1] + r[3] / 2) * g.q, w: r[2] * g.q - 6, h: r[3] * g.q - 6, text: i ? '' : m.text }; }) };
        }
    });
    /* 세로 화면에서는 가로와 세로를 바꾸어 그린다 */
    function turn(k, x, y) { return k.tall ? [y, x] : [x, y]; }
    function flip(k, r) { return k.tall ? [r[1], r[0], r[3], r[2]] : r; }
    function geo(d, k) {
        const C = k.tall ? d.R : d.C, R = k.tall ? d.C : d.R, q = Math.min((k.W - (k.tall ? 34 : 380)) / C, (k.H - (k.tall ? 34 : 44)) / R, 150);
        return { C, R, q, x: (k.W - C * q) / 2, y: (k.H - R * q) / 2 };
    }
    function cell(p, d, k, strict) {
        const g = geo(d, k), x = Math.floor((p.x - g.x) / g.q), y = Math.floor((p.y - g.y) / g.q);
        if (strict && (x < 0 || y < 0 || x >= g.C || y >= g.R)) return null;
        return [Math.max(0, Math.min(g.C - 1, x)), Math.max(0, Math.min(g.R - 1, y))];
    }
    function plant(c) {
        const leaf = (x, y, r) => A.e(0, 0, 4.500, 11, '#4caf63', `transform="translate(${x} ${y}) rotate(${r})"`);
        return A.ink({
            carrot: () => leaf(-7, -16, -30) + leaf(7, -16, 30) + leaf(0, -20, 0) + A.p('M-10-8H10C9 8 4 20 0 25C-4 20-9 8-10-8Z', '#f08a24'),
            cabbage: () => A.c(0, 2, 20, '#8fce7a') + A.c(0, 0, 12, '#c3e8a8') + A.l('M0 12V-10M0 2L-8-5M0 2L8-5', 2.500),
            tomato: () => A.c(-9, 6, 11, '#e2483d') + A.c(10, 2, 12, '#e2483d') + leaf(-6, -12, -50) + leaf(9, -16, 40),
            corn: () => leaf(-11, 6, -24) + leaf(11, 6, 24) + A.e(0, -2, 9, 20, '#ffcd3c') + A.l('M-7-8H7M-8 0H8M-7 8H7', 2),
            berry: () => leaf(-8, -14, -60) + leaf(8, -14, 60) + A.p('M0-10C14-14 20 0 10 12C5 18 2 21 0 22C-2 21-5 18-10 12C-20 0-14-14 0-10Z', '#e2483d') + [[-6, 0], [5, 2], [-1, 10]].map(q => A.c(q[0], q[1], 1.800, '#ffe08a', 'stroke="none"')).join(''),
            pumpkin: () => A.e(0, 5, 22, 16, '#f08a24') + A.e(0, 5, 9, 16, '#f6a44b') + A.r(-3, -19, 7, 10, 2, '#4caf63'),
            onion: () => leaf(-4, -18, -16) + leaf(5, -18, 16) + A.p('M0-9C16-4 20 16 0 20C-20 16-16-4 0-9Z', '#d9a7cf') + A.l('M0-6V17', 2),
            flower: () => A.l('M0 4V24', 5, '#4caf63') + [0, 72, 144, 216, 288].map(a => A.e(0, -11, 6, 9, '#f27ea6', `transform="translate(0 -4) rotate(${a})"`)).join('') + A.c(0, -4, 6, '#ffcd3c')
        }[c](), 2.500);
    }
    function farmer() { return A.at(0, 0, A.ink(A.kid({ shirt: '#3b8bdb', hair: '#3a2a22', style: 'short' })) + A.ink(A.e(0, -33, 32, 7, '#f2cf7a') + A.p('M-17-34C-16-52 16-52 17-34Z', '#f2cf7a')), 1); }
})();
