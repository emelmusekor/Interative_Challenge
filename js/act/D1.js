/* 링크 발견: 단서를 읽고 누가 누구의 마니또인지 화살표로 잇는다 */
(function () {
    'use strict';
    const INK = '#1d2a38', A = Art, { p, c, e, r, l } = Art, J = Kit.josa;
    const NAME = ['가람', '나래', '다온', '라온', '마루', '보미'];
    /* [꾸미는 말, 아닐 때 하는 말] */
    const FEAT = { glasses: ['안경을 쓴', '안경을 쓰지 않았어요'], hat: ['모자를 쓴', '모자를 쓰지 않았어요'], ribbon: ['리본을 단', '리본을 달지 않았어요'], scarf: ['목도리를 두른', '목도리를 두르지 않았어요'], long: ['머리가 긴', '머리가 길지 않아요'], tails: ['머리를 양쪽으로 묶은', '머리를 양쪽으로 묶지 않았어요'] };
    const PLAN = [[3, 'to', 1, 2], [4, 'to notto', 2, 3], [4, 'to notto from', 2, 3], [4, 'to no from', 2, 4], [4, 'no notto from', 3, 4], [4, 'notto either no', 3, 4], [5, 'to notto from', 3, 4], [5, 'to no from pair', 3, 4], [5, 'like no from notto', 3, 5], [5, 'ff to notto no', 3, 5],
    [5, 'ff either no from', 3, 5], [5, 'beside no from notto', 3, 5], [5, 'ff beside either no', 3, 5], [6, 'to from notto pair', 4, 5], [6, 'ff to no from', 4, 5], [6, 'beside ff no from', 4, 6], [6, 'apart beside ff from', 4, 6], [6, 'ff either apart no', 4, 6], [6, 'ff beside apart no notto', 4, 6], [6, 'ff apart either no notto', 5, 6]];

    const has = (d, i, f) => f === d.kids[i].style || !!d.kids[i][f];
    const who = (d, f) => d.kids.map((_, i) => i).filter(i => has(d, i, f));
    const near = (d, a, b) => { const n = d.kids.length, g = Math.abs(a - b); return g === 1 || g === n - 1; };
    /* 단서 하나가 화살표 지도와 맞는지. to[주는 아이] = 받는 아이 */
    const TEST = {
        to: (d, to, a, f) => has(d, to[a], f), like: (d, to, a, f) => has(d, to[a], f), no: (d, to, a, f) => !has(d, to[a], f), notto: (d, to, a, b) => to[a] !== b,
        from: (d, to, f, b) => has(d, to.indexOf(b), f), pair: (d, to, a, b) => to[a] === b && to[b] === a, either: (d, to, a, b, z) => to[a] === b || to[a] === z,
        ff: (d, to, f, g) => has(d, to[who(d, f)[0]], g), beside: (d, to, a) => near(d, a, to[a]), apart: (d, to, a) => !near(d, a, to[a])
    };
    const SAY = {
        to: (a, f) => `${J(NAME[a], '은/는')} ${FEAT[f][0]} 친구에게 선물을 줬어요.`, like: (a, f) => `${J(NAME[a], '은/는')} 자기처럼 ${FEAT[f][0]} 친구에게 선물을 줬어요.`, no: (a, f) => `${J(NAME[a], '은/는')} ${FEAT[f][0]} 친구에게 주지 않았어요.`,
        notto: (a, b) => `${J(NAME[a], '은/는')} ${NAME[b]}에게 주지 않았어요.`, from: (f, b) => `${FEAT[f][0]} 친구가 ${NAME[b]}에게 선물을 줬어요.`, pair: (a, b) => `${J(NAME[a], '과/와')} ${J(NAME[b], '은/는')} 서로 선물을 줬어요.`,
        either: (a, b, z) => `${J(NAME[a], '은/는')} ${J(NAME[b], '이나/나')} ${NAME[z]}에게 선물을 줬어요.`, ff: (f, g) => `${FEAT[f][0]} 친구는 ${FEAT[g][0]} 친구에게 선물을 줬어요.`,
        beside: a => `${J(NAME[a], '은/는')} 바로 옆에 앉은 친구에게 줬어요.`, apart: a => `${J(NAME[a], '은/는')} 바로 옆에 앉은 친구에게 주지 않았어요.`
    };
    /* 틀린 까닭과 그 화살표를 그린 아이 */
    const WHY = {
        to: (d, to, a, f) => [`${J(NAME[to[a]], '은/는')} ${FEAT[f][1]}.`, a], no: (d, to, a, f) => [`${J(NAME[to[a]], '은/는')} ${FEAT[f][0]} 친구예요.`, a], notto: (d, to, a, b) => [`${NAME[a]}의 화살표가 ${NAME[b]}에게 가고 있어요.`, a],
        from: (d, to, f, b) => [`${NAME[b]}에게 준 ${J(NAME[to.indexOf(b)], '은/는')} ${FEAT[f][1]}.`, to.indexOf(b)], pair: (d, to, a, b) => to[a] !== b ? [`${NAME[a]}의 화살표가 ${NAME[b]}에게 가지 않아요.`, a] : [`${NAME[b]}의 화살표가 ${NAME[a]}에게 가지 않아요.`, b],
        either: (d, to, a) => [`${J(NAME[a], '이/가')} ${NAME[to[a]]}에게 주고 있어요.`, a], ff: (d, to, f, g) => { const a = who(d, f)[0]; return [`${J(NAME[to[a]], '은/는')} ${FEAT[g][1]}.`, a]; },
        beside: (d, to, a) => [`${J(NAME[to[a]], '은/는')} ${NAME[a]}의 바로 옆자리가 아니에요.`, a], apart: (d, to, a) => [`${J(NAME[to[a]], '은/는')} ${NAME[a]}의 바로 옆에 앉아 있어요.`, a]
    };
    WHY.like = WHY.to;
    const fits = (d, clue, to) => TEST[clue[0]](d, to, ...clue.slice(1));
    /* 자기에게 주는 아이가 없는 모든 짝 */
    function maps(n) { const out = [], go = t => { if (t.length === n) { out.push(t); return; } for (let i = 0; i < n; i++) if (i !== t.length && !t.includes(i)) go(t.concat(i)); }; go([]); return out; }

    Kit.start({
        id: 'D1', name: '마니또 찾기', line: true,
        todo: '단서를 읽고 선물을 준 친구에게서 받은 친구에게 화살표를 이으세요.',
        sub: d => `${d.kids.length}명 모두 한 번씩 주고 한 번씩 받았어요.`,
        ai: '영상 추천 AI는 같은 영상을 좋아한 사람들 사이에서 숨은 연결을 찾아 다음에 볼 영상을 골라 줘요.',
        help: (d, s, k) => { const g = geo(d, k), a = g.kid(0), b = g.kid(1), q = g.clue(0); return [['단서를 한 줄씩 읽으세요. 답이 바로 정해지는 단서부터 쓰면 쉬워요.', [q[0] + 30, q[1] + q[3] / 2]], ['선물을 준 친구를 누른 채 받은 친구까지 끌어요. 두 친구를 차례로 눌러도 돼요.', [a[0], a[1]]], ['같은 화살표를 한 번 더 이으면 지워져요.', [b[0], b[1]]]]; },
        make(lv) {
            const [n, kinds, lo, hi] = PLAN[lv - 1], use = kinds.split(' '), all = maps(n);
            for (let t = 0; ; t++) {
                const q = icRng(`D1-${lv}-${t}`), style = q.mix(['long', 'tails', 'short', 'spike', 'short', q.pick(['long', 'tails'])]).slice(0, n), d = { kids: style.map((v, i) => ({ style: v, hair: ['#3a2a22', '#8a5630', '#1d2a38', '#c9772f', '#5a3a2a', '#2b2b2b'][i], shirt: ['#3b8bdb', '#e2483d', '#ffcd3c', '#4caf63', '#8a4fbf', '#f08a24'][i], skin: ['#ffd9b3', '#f3c295', '#ffe0c2', '#e5ad7b', '#ffd9b3', '#f3c295'][i] })) };
                const wear = ['glasses', 'hat', 'ribbon', 'scarf', 'glasses', 'scarf'].slice(0, n + (n < 5 ? 1 : 0));
                wear.forEach(f => { const free = d.kids.filter(a => !a[f] && !(f === 'hat' && a.ribbon) && !(f === 'ribbon' && a.hat)); if (free.length) q.pick(free)[f] = { glasses: 1, hat: q.pick(['#2f8f4e', '#3b8bdb', '#b3261e']), ribbon: '#e2483d', scarf: q.pick(['#ffcd3c', '#e2483d', '#4caf63']) }[f]; });
                const to = q.pick(all), F = Object.keys(FEAT).filter(f => { const m = who(d, f).length; return m && m < n; }), K = d.kids.map((_, i) => i), pool = [];
                K.forEach(a => {
                    F.forEach(f => { pool.push(['to', a, f], ['no', a, f], ['from', f, a]); if (has(d, a, f) && who(d, f).length > 1) pool.push(['like', a, f]); });
                    K.forEach(b => { if (b !== a) { pool.push(['notto', a, b]); if (b > a) pool.push(['pair', a, b]); K.forEach(z => { if (z > b && z !== a) pool.push(['either', a, b, z]); }); } });
                    pool.push(['beside', a], ['apart', a]);
                });
                F.forEach(f => F.forEach(g => { if (f !== g && who(d, f).length === 1) pool.push(['ff', f, g]); }));
                let left = all; d.clue = [];
                for (const z of q.mix(pool.filter(v => use.includes(v[0]) && fits(d, v, to)))) {
                    if (d.clue.filter(v => v[0] === z[0]).length > (use.length < 3 ? 2 : 1) + (n > 5 ? 1 : 0)) continue;
                    const now = left.filter(m => fits(d, z, m));
                    if (now.length < left.length) { left = now; d.clue.push(z); }
                    if (left.length === 1) break;
                }
                if (left.length > 1) continue;
                /* 빼도 답이 하나인 단서는 뺀다 */
                for (const z of d.clue.slice()) { const rest = d.clue.filter(v => v !== z); if (all.filter(m => rest.every(v => fits(d, v, m))).length === 1) d.clue = rest; }
                if (d.clue.length < lo || d.clue.length > hi || new Set(d.clue.map(v => v[0])).size < Math.min(use.length, d.clue.length, 3)) continue;
                d.to = to;
                return d;
            }
        },
        init: d => ({ to: d.kids.map(() => null) }),
        ready: s => s.to.every(a => a !== null),
        drop(a, b, s) {
            const x = Number(a), y = Number(b);
            if (b === null || x === y) return;
            if (s.to[x] === y) { s.to[x] = null; return; }
            s.to = s.to.map(v => v === y ? null : v); s.to[x] = y;
        },
        draw(s, d, k) {
            const g = geo(d, k), T = k.tall, [cx, cy, rx, ry] = g.rug;
            let o = k.bg('#e9cfa5');
            o += e(cx, cy + 5, rx, ry, '#b98d57') + A.ink(e(cx, cy, rx, ry, '#7fb8a4'), 3) + `<ellipse cx="${cx}" cy="${cy}" rx="${rx - 14}" ry="${ry - 14}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="14 12"/>`;
            s.to.forEach((b, a) => { if (b !== null) o += arrow(g.kid(a), g.kid(b), g.u); });
            d.kids.forEach((z, i) => {
                const [x, y] = g.kid(i), on = k.picked === String(i), w = T ? 46 : 74, h = T ? 21 : 32;
                o += `<g data-slot="${i}"><g data-card="${i}" aria-label="${NAME[i]}">` + c(x, y, g.u * 62, on ? '#ffe27a' : '#fff6df', `stroke="${INK}" stroke-width="${on ? 5 : 3}"`) + A.at(x, y - g.u * 1, A.kid(z), g.u * .95) + A.ink(r(x - w / 2, y + g.u * 43, w, h, 5, on ? '#ffe27a' : '#fff'), 2.5) + k.text(x, y + g.u * 43 + h / 2, NAME[i], { size: T ? 15 : 21 }) + '</g></g>';
            });
            d.clue.forEach((z, i) => { const [x, y, w, h] = g.clue(i); o += r(x + 3, y + 5, w, h, 5, '#b98d57') + A.ink(r(x, y, w, h, 5, '#fff'), 2.5) + r(x, y, T ? 7 : 10, h, 3, '#a85608') + k.text(x + (T ? 15 : 24), y + h / 2, SAY[z[0]](...z.slice(1)), { size: T ? 15 : 21, at: 'start', w: w - (T ? 22 : 38), lh: 1.25 }); });
            return o;
        },
        check(s, d, k) {
            const g = geo(d, k), i = d.clue.findIndex(z => !fits(d, z, s.to));
            if (i < 0) return { ok: true, text: `마니또 ${d.kids.length}명을 모두 찾았어요.` };
            const face = (x, y) => k.tall ? { x, y: y + 5, w: 88, h: 97 } : { x, y: y + 7, w: 138, h: 150 };
            const z = d.clue[i], [text, a] = WHY[z[0]](d, s.to, ...z.slice(1)), [x, y] = g.kid(a), [u, v] = g.kid(s.to[a]), [bx, by, bw, bh] = g.clue(i);
            return { ok: false, text: '화살표가 단서와 맞지 않아요.', marks: [{ x: bx + bw / 2, y: by + bh / 2, w: bw + 6, h: bh + 6, text, at: g.rug.slice(0, 2) }, face(x, y), face(u, v)] };
        }
    });
    /* 조금 휜 화살표. 서로 주고받는 두 화살표가 겹치지 않는다 */
    function arrow(a, b, u) {
        const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy), m = [(a[0] + b[0]) / 2 - dy * .16, (a[1] + b[1]) / 2 + dx * .16];
        const cut = (p, q, r) => { const w = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) / w * r, p[1] + (q[1] - p[1]) / w * r]; };
        const s = cut(a, m, u * 64), t = cut(b, m, u * 68), z = cut(t, m, u * 20), v = [(t[0] - z[0]) * .62, (t[1] - z[1]) * .62], path = `M${s.join(' ')}Q${m.join(' ')} ${z.join(' ')}`, at = [s[0] * .5625 + m[0] * .375 + z[0] * .0625, s[1] * .5625 + m[1] * .375 + z[1] * .0625];
        return `<g pointer-events="none"><path d="${path}" fill="none" stroke="${INK}" stroke-width="${u * 13}"/><path d="${path}" fill="none" stroke="#ffe27a" stroke-width="${u * 6.5}"/>` + A.ink(p(`M${t.join(' ')}L${z[0] - v[1]} ${z[1] + v[0]}L${z[0] + v[1]} ${z[1] - v[0]}Z`, '#ffe27a'), 2.5) +
            A.at(at[0], at[1], A.ink(r(-15, -10, 30, 24, 2, '#e2483d') + l('M0-10V14', 5, '#ffe27a') + r(-18, -14, 36, 8, 2, '#ffcd3c'), 3), u * .95) + '</g>';
    }
    function geo(d, k) {
        const T = k.tall, n = d.kids.length, m = d.clue.length;
        const h = T ? Math.min(50, 268 / m - 6) : Math.min(92, 552 / m - 14), low = m * (h + (T ? 6 : 14)), top = T ? k.H - low - 2 : (k.H - low + 14) / 2;
        const u = T ? .62 : 1, cx = T ? 195 : 304, cy = T ? (k.H - low - 10) / 2 - 3 : 288, rx = T ? 146 : 226, ry = T ? Math.min(130, (k.H - low) / 2 - 52) : n === 3 ? 196 : 212;
        return { u, rug: [cx, cy + (T ? 4 : 6), rx + (T ? 44 : 66), ry + (T ? 46 : 74)], kid: i => { const a = (i + (n % 2 ? 0 : .5)) / n * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; }, clue: i => T ? [6, top + i * (h + 6), 378, h] : [622, top + i * (h + 14), 384, h] };
    }
})();
