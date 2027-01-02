/* 협업 지능: 혼자 점수와 짝 점수를 더해 가장 높은 점수를 내는 로봇 악단을 뽑는다 */
(function () {
    'use strict';
    const INK = '#1d2a38', A = Art, { p, c, e, r, l } = Art, J = Kit.josa, GOLD = '#ffcd3c', WOOD = '#8a5630';
    /* [악기, 로봇 색, 로봇 앞에 놓는 악기 그림] */
    const BOT = {
        drum: ['북', '#3b8bdb', () => l('M-36-2L-12 8M36-2L12 8', 4.5, WOOD) + A.ink(p('M-29 10V32Q0 42 29 32V10Z', '#e2483d') + e(0, 10, 29, 7, '#fff'), 3) + l('M-28 18L-19 33L-9 19L0 36L9 19L19 33L28 18', 2.5, '#fff')],
        guitar: ['기타', '#4caf63', () => A.at(-4, 20, A.ink(r(4, -4, 42, 8, 1, WOOD) + r(44, -7, 11, 14, 2, '#5a3a2a') + p('M-32 0Q-34-18-17-18Q-9-18-5-12Q4-16 11-9V9Q4 16-5 12Q-9 18-17 18Q-34 18-32 0Z', '#f08a24'), 3) + c(-6, 0, 5, INK) + l('M-22 0H42', 1.5, '#fff'), 1, -22)],
        piano: ['피아노', '#f08a24', () => A.ink(r(-40, 8, 80, 27, 4, '#2b3a48') + r(-35, 14, 70, 17, 0, '#fff'), 3) + l('M-25 14V31M-15 14V31M-5 14V31M5 14V31M15 14V31M25 14V31', 1.5, INK) + l('M-25 14V23M-15 14V23M5 14V23M15 14V23M25 14V23', 5, INK)],
        horn: ['나팔', '#8a4fbf', () => A.ink(r(8, -10, 22, 17, 7, GOLD) + r(13, -5, 12, 7, 3, '#8a4fbf') + r(0, -13, 32, 6, 2, GOLD) + p('M28-14Q40-16 47-29V9Q40-4 28-6Z', GOLD), 3)],
        sing: ['노래', '#e2483d', () => A.at(19, 2, A.ink(p('M-6 2H6L4 30H-4Z', '#2b3a48') + c(0, -4, 11, '#c9d2da'), 3) + l('M-10-4H10M-7-10L7 2', 2, INK), 1, 16)],
        xylo: ['실로폰', '#5fb7c9', () => l('M-40 16H40M-40 27H40', 4, WOOD) + A.ink([['#e2483d', 32], ['#f08a24', 29], [GOLD, 26], ['#4caf63', 23], ['#3b8bdb', 20]].map(([a, h], i) => r(-39 + i * 16, 21 - h / 2, 13, h, 2, a)).join(''), 2.5) + l('M-31-6L-22 10M33-6L20 12', 3.5, WOOD) + c(-22, 10, 4.5, INK) + c(20, 12, 4.5, INK)],
        cymbal: ['심벌즈', '#d77aa8', () => A.ink(A.at(-19, 16, e(0, 0, 12, 25, GOLD) + e(0, 0, 4, 8, '#f0a81e'), 1, 14) + A.at(19, 16, e(0, 0, 12, 25, GOLD) + e(0, 0, 4, 8, '#f0a81e'), 1, -14), 3) + l('M-4-8L-9-16M4-8L9-16M0-9V-18', 3.5, '#e2483d')],
        harp: ['하프', '#8fa3b5', () => A.ink(p('M-27 38V-6Q-27-17-15-12Q4-3 19-14Q31-19 31-7L-12 40Z', GOLD) + p('M-18 27V-2Q2 8 21-5Z', '#fffaf0'), 3) + l('M-11 20V2M-3 14V3M5 9V2M12 3V0', 2.5, WOOD)]
    };
    /* 양탄자 둘레의 자리 (가운데에서 본 비율, 시계 방향) */
    const SEAT = {
        4: [[-.74, -.82], [.74, -.82], [.74, .82], [-.74, .82]], 5: [[0, -1], [1, -.28], [.66, .95], [-.66, .95], [-1, -.28]],
        6: [[-.58, -1], [.58, -1], [1, 0], [.58, 1], [-.58, 1], [-1, 0]], 7: [[0, -1], [.96, -.64], [1, .28], [.42, 1], [-.42, 1], [-1, .28], [-.96, -.64]],
        8: [[-.95, -.95], [0, -1], [.95, -.95], [1, 0], [.95, .95], [0, 1], [-.95, .95], [-1, 0]]
    };
    const SIZE = { true: { rx: 150, ry: 190, w: 76, h: 88 }, false: { rx: 314, ry: 213, w: 114, h: 134 } };
    /* [로봇, 뽑는 수, 더하는 줄, 빼는 줄] */
    const PLAN = [[4, 2, 2, 0], [4, 2, 3, 0], [5, 2, 3, 1], [5, 2, 4, 2], [5, 3, 3, 1], [5, 3, 4, 2], [6, 3, 4, 1], [6, 3, 4, 2], [6, 3, 5, 2], [6, 3, 5, 3],
    [7, 3, 5, 3], [7, 3, 6, 3], [7, 4, 5, 2], [7, 4, 5, 3], [7, 4, 6, 3], [8, 3, 6, 4], [8, 4, 6, 2], [8, 4, 6, 3], [8, 4, 7, 3], [8, 4, 6, 4]];
    const inner = (d, t) => d.link.filter(z => t.includes(z[0]) && t.includes(z[1])), solo = (d, t) => t.reduce((a, i) => a + d.solo[i], 0), sum = (d, t) => solo(d, t) + inner(d, t).reduce((a, z) => a + z[2], 0);
    /* 뽑을 수 있는 모든 팀 */
    function teams(d) { const out = [], go = (t, i) => { if (t.length === d.pick) { out.push(t); return; } for (; i < d.who.length; i++) go(t.concat(i), i + 1); }; go([], 0); return out; }
    const best = d => teams(d).reduce((a, t) => sum(d, t) > sum(d, a) ? t : a), sign = v => v > 0 ? `+${v}` : `−${-v}`;

    Kit.start({
        id: 'E5', name: '로봇 악단 만들기', best, sum,
        todo: d => `점수의 합이 가장 높아지게 로봇 ${d.pick}대를 뽑으세요.`,
        sub: '별에는 혼자 점수, 줄에는 두 로봇을 함께 뽑으면 더하거나 빼는 짝 점수가 적혀 있어요.',
        ai: '여러 AI의 답을 모으면 하나만 쓸 때보다 더 잘 맞히기도 해요. 서로 다른 것을 잘하는 AI끼리 모으면 더 좋아요.',
        help: (d, s, k) => { const g = geo(d, k), a = g.seat(0), z = tags(d, g)[0], b = g.seat(1); return [['별에 적힌 수는 그 로봇의 혼자 점수예요.', [a[0] + g.w * .3, a[1] + g.h * .36]], ['줄로 이은 두 로봇을 함께 뽑으면 짝 점수를 더하거나 빼요.', z], ['로봇을 눌러서 뽑으세요. 한 번 더 누르면 빠져요.', b], ['점수판의 수를 모두 더해 보고 더 높은 팀을 찾으세요.', g.hint]]; },
        make(lv) {
            const [n, pick, plus, minus] = PLAN[lv - 1];
            for (let t = 0; ; t++) {
                const q = icRng(`E5-${lv}-${t}`), who = q.take(Object.keys(BOT), n), all = [];
                for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) all.push([a, b]);
                const d = { who, pick, solo: who.map(() => q.int(1, lv < 4 ? 4 : 6)), link: q.mix(all).slice(0, plus + minus).map(([a, b], i) => [a, b, i < plus ? q.int(1, lv < 4 ? 3 : 5) : -q.int(1, 4)]) };
                if (who.some((_, i) => !d.link.some(z => z[0] === i || z[1] === i)) || Math.max(...d.solo) - Math.min(...d.solo) < 2) continue;
                const list = teams(d).map(v => [v, sum(d, v)]).sort((a, b) => b[1] - a[1]), top = list[0][0];
                if (list[0][1] === list[1][1] || list[list.length - 1][1] < 1 || lv > 7 && list[0][1] - list[1][1] > 2) continue;
                /* 혼자 점수가 높은 로봇만 모으거나 가장 좋은 짝부터 하나씩 보태면 가장 높은 점수가 나오지 않게 */
                if (lv > 1 && solo(d, top) === Math.max(...list.map(z => solo(d, z[0])))) continue;
                if (lv > 5) { let now = all.reduce((a, v) => sum(d, v) > sum(d, a) ? v : a); while (now.length < pick) now = who.map((_, i) => i).filter(i => !now.includes(i)).map(i => now.concat(i)).reduce((a, v) => sum(d, v) > sum(d, a) ? v : a); if (sum(d, now) === list[0][1]) continue; }
                if (lv > 4 && !d.link.some(z => z[2] < 0 && (top.includes(z[0]) || top.includes(z[1])))) continue;
                d.seat = ring(d, q); d.most = Math.max(...list.map(z => inner(d, z[0]).length));
                if ([{ tall: true, W: 390, H: 592 }, { W: 1024, H: 596 }].some(k => tags(d, geo(d, k)).some(z => z[2] < 2))) continue;
                return d;
            }
        },
        init: () => ({ on: [], got: null }),
        ready: (s, d) => s.on.length === d.pick,
        tap(a, s, d, k) { const i = Number(a); s.got = null; if (s.on.includes(i)) s.on = s.on.filter(z => z !== i); else if (s.on.length < d.pick) s.on.push(i); else k.note(`${d.pick}대를 모두 뽑았어요. 뺄 로봇을 먼저 누르세요.`); },
        draw(s, d, k) {
            const g = geo(d, k), T = k.tall, tag = tags(d, g), on = i => s.on.includes(i);
            let o = k.bg('#e3b98a');
            for (let x = -1200; x < 2200; x += T ? 46 : 84) o += r(x, -2000, 2.5, 5000, 0, '#c99a66');
            o += A.ink(e(g.cx, g.cy, g.rx + (T ? 30 : 46), g.ry + (T ? 34 : 48), '#b5483c'), 3) + e(g.cx, g.cy, g.rx + (T ? 20 : 30), g.ry + (T ? 24 : 32), '#f0c766') + e(g.cx, g.cy, g.rx + (T ? 14 : 21), g.ry + (T ? 18 : 23), '#fbeed0');
            /* 짝 점수 줄: 더하는 줄은 곧고 굵게, 빼는 줄은 들쭉날쭉하게 */
            d.link.forEach(([a, b, v]) => { const P = g.seat(a), Q = g.seat(b), lit = on(a) && on(b), way = v > 0 ? `M${P[0]} ${P[1]}L${Q[0]} ${Q[1]}` : zig(P, Q, T ? 9 : 14, T ? 4 : 7); o += (lit ? l(`M${P[0]} ${P[1]}L${Q[0]} ${Q[1]}`, T ? 19 : 32, GOLD) : '') + (v > 0 ? l(way, T ? 9 : 14, INK) + l(way, T ? 4 : 7, '#6cc47e') : l(way, T ? 3.5 : 5, '#d23a2a')); });
            d.link.forEach(([a, b, v], i) => { const [x, y] = tag[i], [tw, th] = g.tag, lit = on(a) && on(b); o += A.ink(v > 0 ? r(x - tw / 2, y - th / 2, tw, th, th / 2, lit ? '#2f8f4e' : '#d9f2dc') : r(x - tw / 2, y - th / 2, tw, th, 2, lit ? '#d23a2a' : '#ffe0da'), T ? 2 : 3) + k.text(x, y + .5, sign(v), { size: T ? 15 : 21, fill: lit ? '#fff' : v > 0 ? '#17552b' : '#9c2418' }); });
            d.who.forEach((z, i) => {
                const [x, y] = g.seat(i), { w, h } = g, lit = on(i), R = T ? 14.5 : 21, sx = x + w / 2 - R - (T ? 2 : 4), sy = y + h / 2 - R - (T ? 1 : 2);
                o += `<g data-tap="${i}" aria-label="${BOT[z][0]} 로봇, 혼자 점수 ${d.solo[i]}점${lit ? ', 뽑음' : ''}">` + A.ink(r(x - w / 2, y - h / 2, w, h, 8, lit ? '#ffe27a' : '#fffaf0'), lit ? 5 : 3) + A.at(x, y - h * .12, A.robot({ c: BOT[z][1], mood: lit ? 'glad' : 'ok' }) + BOT[z][2](), g.u) +
                    k.text(x - w / 2 + (T ? 5 : 9), y + h / 2 - (T ? 13 : 20), BOT[z][0], { size: T ? 14 : 19, at: 'start', fit: w - R * 2 - (T ? 8 : 15) }) + A.star(sx, sy, R, GOLD, `stroke="${INK}" stroke-width="2"`) + k.text(sx, sy + 1, String(d.solo[i]), { size: T ? 13.5 : 19 }) +
                    (lit ? A.at(x - w / 2 + 3, y - h / 2 + 3, c(0, 0, 13, '#2f8f4e', `stroke="${INK}" stroke-width="2.5"`) + l('M-6 0L-1.5 5L6.500-4.500', 3.5, '#fff'), T ? .8 : 1.15) : '') + '</g>' +
                    `<g class="n${i}" visibility="hidden" pointer-events="none">` + A.at(x + w * .42, y - h * .5, l('M-5 8V-12L9-16V4', 4, INK) + e(-9, 9, 6, 4.5, INK) + e(5, 5, 6, 4.5, INK), T ? .8 : 1.3) + '</g>';
            });
            return o + board(s, d, g, k);
        },
        async run(s, d, k) {
            const g = geo(d, k), got = sum(d, s.on), top = best(d), high = sum(d, top), nm = i => BOT[d.who[i]][0];
            for (const i of s.on) { k.$(`.n${i}`).setAttribute('visibility', 'visible'); await k.wait(230); }
            s.got = got;
            if (got === high) return { ok: true, text: `가장 높은 ${got}점이 나왔어요.` };
            const text = `이 팀은 ${got}점이에요. ${high}점이 나오는 팀이 있어요.`, box = (i, say) => { const [x, y] = g.seat(i); return { x, y, w: g.w + 8, h: g.h + 8, text: say }; };
            let out = null, up = got;
            s.on.forEach(i => d.who.forEach((_, j) => { if (s.on.includes(j)) return; const v = sum(d, s.on.map(z => z === i ? j : z)); if (v > up) { up = v; out = i; } }));
            if (out === null) { const bad = s.on.filter(i => !top.includes(i)); return { ok: false, text, marks: bad.map((i, n) => box(i, n ? '' : `한 대만 바꾸면 점수가 오르지 않아요. 표시한 ${bad.length}대를 함께 바꿔 보세요.`)) }; }
            const cut = inner(d, s.on).filter(z => z[2] < 0 && z.includes(out)).sort((a, b) => a[2] - b[2])[0];
            if (!cut) return { ok: false, text, marks: [box(out, '이 로봇을 다른 로봇으로 바꾸면 점수가 올라가요.')] };
            const [x, y] = tags(d, g)[d.link.indexOf(cut)], mate = cut[0] === out ? cut[1] : cut[0];
            return { ok: false, text, marks: [box(out, `${J(nm(mate), '와/과')} 함께 뽑아서 ${-cut[2]}점을 뺐어요. 다른 로봇으로 바꿔 보세요.`), { x, y, r: k.tall ? 22 : 32, see: ' ' }] };
        }
    });
    /* 뽑은 로봇의 점수를 적는 점수판 */
    function board(s, d, g, k) {
        const T = k.tall, all = s.got === null ? '?' : String(s.got), [x, y, w, h] = g.board, pair = inner(d, s.on), nm = i => BOT[d.who[i]][0], box = (a, b, u, v) => r(a, b, u, v, 4, 'none', 'stroke="#9dc4b0" stroke-width="2" stroke-dasharray="6 5"');
        let o = A.ink(r(x, y, w, h, 6, WOOD), 3) + r(x + 7, y + 7, w - 14, h - 14, 2, '#2f5d4a');
        if (T) {
            const cw = 284 / d.pick;
            for (let j = 0; j < d.pick; j++) { const i = s.on[j], u = x + 14 + cw * j; o += i === undefined ? box(u + 2, y + 15, cw - 6, 28) : k.text(u + cw / 2 - 1, y + 29, `${nm(i)} ${d.solo[i]}`, { size: 16, fill: '#fff', fit: cw - 5 }); }
            o += k.text(x + 16, y + 69, '짝 점수', { size: 14, fill: '#cfe6da', at: 'start' }) + (pair.length ? pair.map((z, j) => k.text(x + 88 + j * 36, y + 69, sign(z[2]), { size: 17, fill: z[2] > 0 ? '#b8f0a0' : '#ffb9ad' })).join('') : k.text(x + 88, y + 69, '0', { size: 17, fill: '#fff' }));
            return o + r(x + 302, y + 15, 2, h - 30, 0, '#9dc4b0') + k.text(x + 337, y + 29, '모두', { size: 15, fill: '#cfe6da' }) + k.text(x + 337, y + 63, all, { size: 30, fill: GOLD });
        }
        const row = Math.min(44, (h - 150) / (d.pick + Math.max(1, d.most))), line = (n, a, b, col) => { const v = y + 82 + n * row; return k.text(x + 24, v, a, { size: 19, fill: '#fff', at: 'start', fit: w - 92 }) + k.text(x + w - 26, v, b, { size: 23, fill: col || '#fff', at: 'end' }); };
        o += k.text(x + w / 2, y + 36, `뽑은 로봇 ${s.on.length}/${d.pick}`, { size: 20, fill: '#cfe6da' });
        for (let j = 0; j < d.pick; j++) { const i = s.on[j]; o += i === undefined ? box(x + 20, y + 82 + j * row - row * .38, w - 40, row * .76) : line(j, nm(i), String(d.solo[i])); }
        pair.forEach((z, j) => { o += line(d.pick + j + .2, `${nm(z[0])}, ${nm(z[1])}`, sign(z[2]), z[2] > 0 ? '#b8f0a0' : '#ffb9ad'); });
        return o + r(x + 20, y + h - 74, w - 40, 2, 0, '#9dc4b0') + k.text(x + 24, y + h - 42, '모두', { size: 22, fill: '#fff', at: 'start' }) + k.text(x + w - 26, y + h - 42, all, { size: 36, fill: GOLD, at: 'end' });
    }
    function zig(P, Q, step, amp) { const n = Math.max(4, Math.round(Math.hypot(Q[0] - P[0], Q[1] - P[1]) / step)), L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), nx = -(Q[1] - P[1]) / L * amp, ny = (Q[0] - P[0]) / L * amp; let o = `M${P[0]} ${P[1]}`; for (let i = 1; i < n; i++) { const f = i % 2 ? 1 : -1; o += `L${P[0] + (Q[0] - P[0]) * i / n + nx * f} ${P[1] + (Q[1] - P[1]) * i / n + ny * f}`; } return o + `L${Q[0]} ${Q[1]}`; }
    /* 로봇의 자리를 바꿔 가며 줄이 가장 덜 겹치고 다른 로봇에 가리지 않는 차례를 찾는다 */
    function ring(d, q) {
        const n = d.who.length, hide = {};
        for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { let v = 0; for (const z of Object.values(SIZE)) { const [P, Q] = [a, b].map(i => [SEAT[n][i][0] * z.rx, SEAT[n][i][1] * z.ry]); SEAT[n].forEach((m, i) => { if (i === a || i === b) return; for (let t = .1; t < .95; t += .05) if (Math.abs(P[0] + (Q[0] - P[0]) * t - m[0] * z.rx) < z.w / 2 + 6 && Math.abs(P[1] + (Q[1] - P[1]) * t - m[1] * z.ry) < z.h / 2 + 6) { v++; break; } }); } hide[a + ',' + b] = v; }
        const cost = at => { let v = 0; d.link.forEach(([a, b], i) => { const x = Math.min(at[a], at[b]), y = Math.max(at[a], at[b]), mid = z => at[z] > x && at[z] < y; v += hide[x + ',' + y] * 6 + Math.min(y - x, n - y + x) * .3; for (let j = 0; j < i; j++) { const [u, w] = d.link[j]; if (![a, b].includes(u) && ![a, b].includes(w) && mid(u) !== mid(w)) v += 2; } }); return v; };
        let top = null, low = Infinity;
        for (let t = 0; t < 10; t++) { let at = q.mix(d.who.map((_, i) => i)), now = cost(at), go = true; while (go) { go = false; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const v = at.slice();[v[a], v[b]] = [v[b], v[a]]; const w = cost(v); if (w < now - .01) { at = v; now = w; go = true; } } } if (now < low) { low = now; top = at; } }
        return top;
    }
    /* 짝 점수를 적을 자리: 카드와 다른 줄에서 가장 먼 곳. [x, y, 빈 너비] */
    function tags(d, g) {
        const seat = d.who.map((_, i) => g.seat(i)), R = g.tag[0] / 2, out = [];
        const near = (x, y, P, Q) => { const u = Q[0] - P[0], v = Q[1] - P[1], t = Math.max(0, Math.min(1, ((x - P[0]) * u + (y - P[1]) * v) / (u * u + v * v))); return Math.hypot(x - P[0] - u * t, y - P[1] - v * t); };
        d.link.forEach(([a, b], i) => {
            const P = seat[a], Q = seat[b]; let top = null;
            for (let t = .24; t < .77; t += .04) {
                const x = P[0] + (Q[0] - P[0]) * t, y = P[1] + (Q[1] - P[1]) * t; let room = 30;
                seat.forEach(z => { room = Math.min(room, Math.max(Math.abs(x - z[0]) - g.w / 2 - R, Math.abs(y - z[1]) - g.h / 2 - g.tag[1] / 2)); });
                out.forEach(z => { room = Math.min(room, Math.max(Math.abs(x - z[0]) - R * 2, Math.abs(y - z[1]) - g.tag[1])); });
                d.link.forEach((z, j) => { if (j !== i && !(z.includes(a) && z.includes(b))) room = Math.min(room, near(x, y, seat[z[0]], seat[z[1]]) - R * .55); });
                const v = room - Math.abs(t - .5) * 8; if (!top || v > top[3]) top = [x, y, room, v];
            }
            out.push(top);
        });
        return out;
    }
    function geo(d, k) {
        const T = k.tall, z = SIZE[!!T], cx = T ? k.W / 2 : 638, cy = T ? 350 : k.H / 2;
        return { ...z, cx, cy, u: T ? .6 : .96, tag: T ? [32, 23] : [46, 32], board: T ? [5, 5, 380, 92] : [14, 16, 240, k.H - 32], hint: T ? [342, 66] : [200, k.H - 60], seat: i => { const a = SEAT[d.who.length][d.seat[i]]; return [cx + a[0] * z.rx, cy + a[1] * z.ry]; } };
    }
})();
