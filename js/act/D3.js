/* 관계도 맵핑: 관찰 수첩을 읽고 먹히는 쪽에서 먹는 쪽으로 화살표를 이어 먹이그물을 그린다 */
(function () {
    'use strict';
    const INK = '#1d2a38', A = Art, { p, c, e, r, l } = Art, J = Kit.josa;
    const NAME = { grass: '풀', acorn: '도토리', nectar: '꽃꿀', weed: '물풀', grasshopper: '메뚜기', butterfly: '나비', bee: '벌', fish: '물고기', rabbit: '토끼', mouse: '들쥐', squirrel: '다람쥐', spider: '거미', frog: '개구리', sparrow: '참새', snake: '뱀', heron: '왜가리', hawk: '매', owl: '부엉이', fox: '여우' };
    /* 먹히는 쪽: 먹는 쪽 */
    const FOOD = { grass: 'grasshopper rabbit mouse', acorn: 'squirrel mouse', nectar: 'butterfly bee', weed: 'fish', grasshopper: 'frog sparrow spider', butterfly: 'spider frog', bee: 'spider', spider: 'frog sparrow', fish: 'heron', frog: 'snake heron', mouse: 'snake hawk owl fox', rabbit: 'fox hawk', squirrel: 'hawk fox snake', sparrow: 'hawk', snake: 'hawk' };
    const ALL = Object.keys(FOOD).flatMap(a => FOOD[a].split(' ').map(b => [a, b])), BASE = ['grass', 'acorn', 'nectar', 'weed'];
    /* [생물, 관계 적어도, 많아야, 이어서 생각할 문장, 문장 많아야] */
    const PLAN = [[3, 2, 2, 0, 2], [4, 3, 3, 0, 3], [4, 3, 4, 0, 3], [5, 4, 5, 0, 4], [5, 5, 6, 0, 4], [6, 5, 6, 0, 4], [6, 6, 7, 0, 5], [6, 7, 8, 0, 5], [5, 5, 6, 1, 4], [6, 6, 7, 1, 5],
    [6, 7, 8, 1, 5], [7, 8, 9, 1, 5], [7, 8, 10, 1, 6], [7, 8, 10, 2, 5], [7, 9, 11, 2, 6], [8, 9, 11, 1, 6], [8, 9, 12, 2, 6], [8, 10, 12, 2, 6], [8, 11, 13, 2, 6], [8, 11, 14, 3, 6]];

    const names = (list, tail) => { const n = list.map(z => NAME[z]), z = n.pop(); return (n.length > 1 ? n.join(', ') + ', ' : n.length ? J(n[0], '과/와') + ' ' : '') + (tail === '을/를' ? J(z, tail) : z + tail); };
    const SAY = {
        eat: (b, list) => `${J(NAME[b], '은/는')} ${names(list, '을/를')} 먹어요.`, by: (a, list) => `${J(NAME[a], '은/는')} ${names(list, '의')} 먹이예요.`,
        all: (g, b) => `${J(NAME[g], '을/를')} 먹는 동물은 모두 ${NAME[b]}의 먹이예요.`, same: (a, b) => `${J(NAME[b], '은/는')} ${J(NAME[a], '이/가')} 먹는 동물을 모두 먹어요.`
    };
    const key = z => z.join('>');
    /* 문장 하나가 지도 rel에서 알려 주는 관계 */
    function told(z, rel) {
        const [kind, a, b] = z;
        return kind === 'eat' ? b.map(x => [x, a]) : kind === 'by' ? b.map(x => [a, x]) : kind === 'all' ? rel.filter(v => v[0] === a).map(v => [v[1], b]) : rel.filter(v => v[1] === a).map(v => [v[0], b]);
    }
    /* 문장을 모두 읽었을 때 알 수 있는 관계 */
    function grow(say) {
        let rel = [];
        for (; ;) { const has = new Set(rel.map(key)), add = say.flatMap(z => told(z, rel)).filter(z => !has.has(key(z)) && has.add(key(z))); if (!add.length) return rel; rel = rel.concat(add); }
    }

    Kit.start({
        id: 'D3', name: '먹이그물 그리기', line: true,
        todo: '수첩을 읽고 먹히는 쪽에서 먹는 쪽으로 화살표를 이으세요.',
        sub: (d, s) => `수첩에 나온 관계를 모두 이으세요. 지금 화살표가 ${s.to.length}개 있어요.`,
        ai: '검색 AI는 사람, 장소, 물건의 관계를 이렇게 선으로 이은 지도로 저장해 두고, 질문을 받으면 선을 따라가며 답을 찾아요.',
        help: (d, s, k) => { const g = geo(d, k), q = g.line(0), z = d.rel[0], a = g.at(z[0]), b = g.at(z[1]); return [['수첩의 문장을 하나씩 읽으세요.', [q[0] + 30, q[1] + q[3] / 2]], [`먹히는 ${J(NAME[z[0]], '을/를')} 누른 채 먹는 ${NAME[z[1]]}까지 끌어요. 차례로 눌러도 돼요.`, a], ['잘못 이은 화살표는 누르면 지워져요.', [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]]]; },
        make(lv) {
            const [n, lo, hi, smart, most] = PLAN[lv - 1];
            for (let t = 0; ; t++) {
                const q = icRng(`D3-${lv}-${t}`), who = [q.pick(BASE)];
                while (who.length < n) { const next = Object.keys(NAME).filter(z => !who.includes(z) && ALL.some(v => v[0] === z && who.includes(v[1]) || v[1] === z && who.includes(v[0]))); if (!next.length) break; who.push(q.pick(next)); }
                const rel = ALL.filter(z => who.includes(z[0]) && who.includes(z[1]));
                if (who.length < n || rel.length < lo || rel.length > hi || who.some(z => !BASE.includes(z) && !rel.some(v => v[1] === z))) continue;
                const say = [], out = a => rel.filter(z => z[0] === a).map(z => z[1]), into = b => rel.filter(z => z[1] === b).map(z => z[0]), has = (a, b) => rel.some(z => z[0] === a && z[1] === b);
                if (smart) {
                    const pool = [];
                    who.forEach(a => who.forEach(b => {
                        if (a === b) return;
                        const x = out(a), y = into(a);
                        if (x.length > 1 && x.every(z => has(z, b))) pool.push(['all', a, b]);
                        if (y.length > 1 && y.every(z => has(z, b) && !BASE.includes(z))) pool.push(['same', a, b]);
                    }));
                    for (const z of q.mix(pool)) { if (say.length === smart) break; if (!say.some(v => v[2] === z[2])) say.push(z); }
                    if (say.length < smart) continue;
                }
                const sure = new Set(say.flatMap(z => told(z, rel)).map(key));
                let need = rel.filter(z => !sure.has(key(z)));
                while (need.length) {
                    const by = lv > 2 && q.yes(.45), z = q.pick(need), list = q.mix(need.filter(v => by ? v[0] === z[0] : v[1] === z[1])).slice(0, 3);
                    say.push(by ? ['by', z[0], list.map(v => v[1])] : ['eat', z[1], list.map(v => v[0])]);
                    need = need.filter(v => !list.includes(v));
                }
                if (say.length > most || lv > 2 && new Set(say.map(z => z[0])).size < 2 || grow(say).length !== rel.length) continue;
                return { who, rel, say: q.mix(say), at: place(who, rel, q) };
            }
        },
        init: () => ({ to: [] }),
        ready: s => s.to.length > 0,
        tap(a, s) { s.to = s.to.filter(z => key(z) !== a); },
        drop(a, b, s) {
            if (b === null || a === b) return;
            const was = s.to.some(z => z[0] === a && z[1] === b);
            s.to = s.to.filter(z => !(z[0] === a && z[1] === b || z[0] === b && z[1] === a));
            if (!was) s.to = s.to.concat([[a, b]]);
        },
        draw(s, d, k) {
            const g = geo(d, k), T = k.tall, u = g.u, [mx, my, mw, mh] = g.map, top = my + mh * .3;
            let o = k.bg('#bfe3ef');
            o += p(`M-900 ${top + 60}Q${mw * .1} ${top - 70} ${mw * .42} ${top + 20}T${mw * .95} ${top - 20}T${mw + 1900} ${top + 40}V3000H-900Z`, '#a7d08e') + p(`M-900 ${top + 130}Q${mw * .3} ${top + 50} ${mw * .6} ${top + 120}T${mw + 1900} ${top + 100}V3000H-900Z`, '#8cc274');
            for (const [x, y, z] of [[.05, .22, .8], [.36, .25, .62], [.68, .2, .7], [.97, .27, .85]]) o += A.at(mx + mw * x, my + mh * y, A.pine(), u * z);
            s.to.forEach(z => { o += arrow(g.at(z[0]), g.at(z[1]), u, key(z), `${NAME[z[0]]}에서 ${NAME[z[1]]}에게 가는 화살표 지우기`); });
            d.who.forEach(z => {
                const [x, y] = g.at(z), on = k.picked === z, h = T ? 20 : 30, w = NAME[z].length * (T ? 15 : 22) + (T ? 10 : 18);
                o += `<g data-slot="${z}"><g data-card="${z}" aria-label="${NAME[z]}">` + c(x, y, u * 62, on ? '#ffe27a' : '#fffaf0', `stroke="${INK}" stroke-width="${on ? 5 : 3}"`) + A.at(x, y - u * 8, pic(z), u * .86) + A.ink(r(x - w / 2, y + u * 40, w, h, 5, on ? '#ffe27a' : BASE.includes(z) ? '#cfe8b8' : '#fff'), 2.5) + k.text(x, y + u * 40 + h / 2, NAME[z], { size: T ? 14.5 : 21 }) + '</g></g>';
            });
            const [nx, ny, nw, nh] = g.note;
            o += r(nx + 5, ny + 7, nw, nh, 6, '#6f9f5c') + A.ink(r(nx, ny, nw, nh, 6, '#fffaf0'), 3);
            if (!T) { o += k.text(nx + 30, ny + 32, '숲 관찰 수첩', { size: 23, at: 'start', fill: '#a85608' }); for (let i = 0; i < 11; i++) o += A.ink(r(nx + 24 + i * 32, ny - 11, 9, 22, 4, '#c9d2da'), 2); }
            d.say.forEach((z, i) => { const [x, y, w, h] = g.line(i); if (i || !T) o += r(x, y - 1, w, 2, 0, '#d9c9a8'); o += k.text(x + (T ? 8 : 12), y + h / 2, SAY[z[0]](z[1], z[2]), { size: T ? 15 : 21, at: 'start', w: w - (T ? 14 : 24), lh: 1.25 }); });
            return o;
        },
        check(s, d, k) {
            const g = geo(d, k), R = new Set(d.rel.map(key)), S = new Set(s.to.map(key)), marks = [], mid = z => { const a = g.at(z[0]), b = g.at(z[1]); return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, r: k.tall ? 20 : 30 }; };
            const back = s.to.filter(z => R.has(z[1] + '>' + z[0])), more = s.to.filter(z => !R.has(key(z)) && !R.has(z[1] + '>' + z[0])), miss = d.rel.filter(z => !S.has(key(z)) && !S.has(z[1] + '>' + z[0]));
            if (!back.length && !more.length && !miss.length) return { ok: true, text: `관계 ${d.rel.length}개를 모두 이어 먹이그물을 그렸어요.` };
            back.forEach((z, i) => marks.push({ ...mid(z), text: i ? '' : `${J(NAME[z[0]], '이/가')} ${J(NAME[z[1]], '을/를')} 먹어요. 화살표를 반대로 이으세요.` }));
            more.forEach((z, i) => marks.push({ ...mid(z), text: i || back.length ? '' : '수첩에 없는 관계예요.' }));
            d.say.forEach((z, i) => { if (told(z, d.rel).some(v => miss.some(m => key(m) === key(v)))) { const [x, y, w, h] = g.line(i); marks.push({ x: x + w / 2, y: y + h / 2, w: w - 4, h: h - 6, text: marks.length ? '' : '이 문장에 나온 화살표가 더 있어야 해요.' }); } });
            return { ok: false, text: [back.length ? `반대로 이은 화살표 ${back.length}개` : '', more.length ? `수첩에 없는 화살표 ${more.length}개` : '', miss.length ? `아직 잇지 않은 관계 ${miss.length}개` : ''].filter(Boolean).join(', ') + '가 있어요.', marks };
        }
    });
    function pic(z) { return z === 'grass' ? A.grass() : z === 'acorn' ? A.acorn() : z === 'nectar' ? A.flower() : z === 'weed' ? A.weed() : A.animal(z); }
    function arrow(a, b, u, id, label) {
        const n = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[0] - a[0]) / n, y = (b[1] - a[1]) / n, s = [a[0] + x * u * 60, a[1] + y * u * 60], t = [b[0] - x * u * 66, b[1] - y * u * 66], z = [t[0] - x * u * 24, t[1] - y * u * 24], v = [x * u * 16, y * u * 16], path = `M${s.join(' ')}L${z.join(' ')}`;
        return `<g data-tap="${id}" aria-label="${label}">${A.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, r(-Math.max(23, n / 2 - u * 60), -22, Math.max(46, n - u * 120), 44, 0, 'transparent'), 1, Math.atan2(y, x) * 180 / Math.PI)}<path d="${path}" stroke="${INK}" stroke-width="${u * 14}" fill="none"/><path d="${path}" stroke="#ffcd3c" stroke-width="${u * 7}" fill="none"/>` + A.ink(p(`M${t.join(' ')}L${z[0] - v[1]} ${z[1] + v[0]}L${z[0] + v[1]} ${z[1] - v[0]}Z`, '#ffcd3c'), 2.5) + '</g>';
    }
    /* 화살표가 다른 생물을 지나거나 서로 겹치는 일이 가장 적은 자리를 찾는다 */
    function place(who, rel, q) {
        const spot = []; for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) spot.push([(x + .5 + (y % 2 ? .2 : -.2)) / 4, (y + .5) / 3]);
        const near = (p, a, b) => { const n = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / n)); return Math.hypot(p[0] - a[0] - (b[0] - a[0]) * t, p[1] - a[1] - (b[1] - a[1]) * t); };
        const side = (a, b, v) => (b[0] - a[0]) * (v[1] - a[1]) - (b[1] - a[1]) * (v[0] - a[0]);
        const cost = at => {
            let sum = 0;
            for (const [W, H, R] of [[590, 560, 70], [370, 310, 38]]) {
                const P = {}; who.forEach((z, i) => { P[z] = [spot[at[i]][0] * W, spot[at[i]][1] * H]; });
                rel.forEach(([a, b], i) => {
                    sum += Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]) / W * .6 + (P[b][1] > P[a][1] + 1 ? 1.4 : P[b][1] > P[a][1] - 1 ? .7 : 0);
                    who.forEach(z => { if (z !== a && z !== b && near(P[z], P[a], P[b]) < R) sum += 12; });
                    for (let j = 0; j < i; j++) { const [x, y] = rel[j]; if (x !== a && x !== b && y !== a && y !== b && side(P[a], P[b], P[x]) * side(P[a], P[b], P[y]) < 0 && side(P[x], P[y], P[a]) * side(P[x], P[y], P[b]) < 0) sum += 3; }
                });
            }
            return sum;
        };
        let best = null, low = Infinity;
        for (let t = 0; t < 8; t++) {
            let at = q.mix(spot.map((_, i) => i)), now = cost(at);
            for (let i = 0, still = 0; i < 260 && still < 90; i++) { const a = q.int(0, who.length - 1), b = q.int(0, 11), v = at.slice(); if (a === b) continue;[v[a], v[b]] = [v[b], v[a]]; const w = cost(v); if (w < now) { at = v; now = w; still = 0; } else still++; }
            if (now < low) { low = now; best = at; }
        }
        /* 쓴 자리를 판 전체로 넓게 편다 */
        const use = best.slice(0, who.length).map(i => spot[i]), out = {};
        const wide = (v, j, lo, hi) => { const a = Math.min(...use.map(z => z[j])), b = Math.max(...use.map(z => z[j])); return b - a < .1 ? .5 : lo + (v - a) / (b - a) * (hi - lo); };
        who.forEach((z, i) => { out[z] = [wide(use[i][0], 0, .11, .89), wide(use[i][1], 1, .14, .86)]; });
        return out;
    }
    function geo(d, k) {
        const T = k.tall, m = d.say.length, h = T ? Math.min(50, 262 / m) : Math.min(104, 500 / m), low = m * h, nh = T ? low + 8 : low + 62;
        const note = T ? [5, k.H - nh - 3, 380, nh] : [626, (k.H - nh) / 2 + 4, 384, nh], map = T ? [10, 4, 370, k.H - nh - 14] : [14, 16, 594, 564];
        const n = d.who.length;
        return { u: T ? (n > 6 ? .45 : .52) : n > 6 ? .84 : n > 4 ? .98 : 1.15, note, map, at: z => [map[0] + d.at[z][0] * map[2], map[1] + d.at[z][1] * map[3] - (T ? 3 : 4)], line: i => [note[0] + 6, note[1] + (T ? 4 : 56) + i * h, note[2] - 12, h] };
    }
})();
