/* 최적 경로: 장난감을 바꿔 가며 목표 장난감까지 사탕을 가장 적게 쓰는 길을 찾는다 */
(function () {
    'use strict';
    const INK = '#1d2a38', A = Art, { p, c, e, r, l } = Art, J = Kit.josa, GLASS = '#cfeaf6', TIRE = '#2b3a48';
    const wheel = (x, y, s) => c(x, y, s, TIRE) + c(x, y, s * .4, '#c9d2da');
    const TOY = {
        top: ['팽이', () => A.ink(r(-4, -42, 8, 26, 3, '#8a5630') + p('M-38-14H38L7 36H-7Z', '#e2483d') + e(0, -14, 38, 12, '#ffcd3c') + p('M-5 36H5L0 47Z', '#c9d2da'), 3) + l('M-22 8H22', 5, '#fff')],
        ball: ['공', () => A.ink(c(0, 2, 38, '#3b8bdb') + p('M-37-6Q0-30 37-6Q40 8 34 20Q0 0-34 20Q-40 8-37-6Z', '#fff') + A.star(0, -3, 13, '#e2483d'), 3)],
        car: ['자동차', () => A.ink(p('M-48 20V-2Q-46-10-34-10H-27L-15-32H18L33-10Q48-8 48 4V20Z', '#e2483d') + p('M-18-10L-10-24H0V-10Z', GLASS) + p('M7-10V-24H14L24-10Z', GLASS) + wheel(-26, 21, 12) + wheel(26, 21, 12), 3)],
        train: ['기차', () => A.ink(r(-36, -34, 13, 24, 2, TIRE) + r(-46, -14, 58, 32, 5, '#2f8f4e') + r(10, -38, 36, 56, 4, '#e2483d') + r(18, -29, 20, 18, 2, GLASS) + wheel(-32, 24, 11) + wheel(-6, 24, 11) + wheel(27, 21, 14), 3)],
        plane: ['비행기', () => A.ink(p('M-48 2Q-48-10-30-12H20L36-36H48L44 0Q40 13 22 13H-30Q-48 13-48 2Z', '#3b8bdb') + p('M-10 2H18L0 34H-14Z', '#ffcd3c') + c(-29, -2, 5, GLASS) + c(24, -2, 5, GLASS), 3)],
        boat: ['배', () => A.ink(r(-2, -44, 5, 58, 1, '#5a3a2a') + p('M7-40Q42-18 38 8H7Z', '#fff') + p('M-6-32Q-34-12-34 8H-6Z', '#e2483d') + p('M-48 13H48L33 38H-33Z', '#8a5630'), 3) + l('M-36 24H36', 4, '#ffcd3c')],
        rocket: ['로켓', () => A.ink(p('M-9 20H9L0 46Z', '#ffcd3c') + p('M-18-2L-36 20V31L-17 19Z', '#3b8bdb') + p('M18-2L36 20V31L17 19Z', '#3b8bdb') + p('M0-48Q25-24 20 20H-20Q-25-24 0-48Z', '#fff') + p('M0-48Q14-35 19-19H-19Q-14-35 0-48Z', '#e2483d') + c(0, -2, 9, '#7cc6ea'), 3)],
        drum: ['북', () => A.ink(p('M-38-12V20Q0 44 38 20V-12Z', '#e2483d'), 3) + l('M-38 2L-25 27L-12 5L0 33L12 5L25 27L38 2', 3.5, '#ffcd3c') + A.ink(e(0, -12, 38, 13, '#fffaf0') + p('M-34-46L-29-49L6-17L1-13Z', '#c98b52') + p('M34-46L29-49L-2-20L3-15Z', '#c98b52'), 3)],
        kite: ['연', () => A.ink(l('M-20 26Q-32 36-18 46', 7, INK) + l('M20 26Q32 36 18 46', 7, INK), 0) + l('M-20 26Q-32 36-18 46', 3, '#ffcd3c') + l('M20 26Q32 36 18 46', 3, '#ffcd3c') + A.ink(r(-32, -44, 64, 72, 2, '#fffaf0') + r(-32, -44, 64, 15, 2, '#3b8bdb') + c(0, -4, 14, '#e2483d'), 3)],
        dino: ['공룡', () => A.ink(p('M1-22L-13-27L-9-11L-24-12L-18 2Z', '#ffcd3c') + p('M-50 34Q-46 2-22-4Q-5-8 0-24Q3-44 23-44Q46-44 46-28Q46-17 29-16Q23-13 25 2Q28 20 22 36H7V22H-10V36H-26V23Q-37 24-50 34Z', '#4caf63'), 3) + c(28, -32, 3.5, INK)],
        yoyo: ['요요', () => l('M0-46V-10', 4, INK) + A.ink(c(0, 10, 33, '#8a4fbf') + c(0, 10, 19, '#ffcd3c') + c(0, 10, 6, '#fff'), 3)],
        robot: ['로봇', () => A.robot({ c: '#7cc6ea' })], bear: ['곰', () => A.animal('bear')], duck: ['오리', () => A.animal('duck')]
    };
    const candy = u => A.at(0, 0, A.ink(p('M-11 0L-22-9V9Z', '#ffcd3c') + p('M11 0L22-9V9Z', '#ffcd3c') + c(0, 0, 12, '#e2483d'), 3) + l('M-6-7Q0 0-6 7M2-10Q8 0 2 10', 3, '#fff'), u);
    /* [가게, 길, 가장 좋은 길의 교환 횟수 적어도, 한쪽으로만 가는 길, 들를 곳] */
    const PLAN = [[4, 4, 2, 0, 0], [5, 6, 2, 0, 0], [5, 7, 3, 0, 0], [6, 8, 3, 0, 0], [7, 10, 3, 0, 0], [7, 11, 4, 0, 0], [8, 12, 4, 0, 0], [8, 13, 4, 0, 0], [7, 10, 3, 3, 0], [8, 12, 4, 4, 0],
    [9, 14, 4, 4, 0], [9, 15, 4, 5, 0], [8, 12, 4, 0, 1], [9, 14, 4, 0, 1], [9, 15, 5, 0, 1], [10, 16, 5, 0, 1], [10, 17, 5, 4, 1], [11, 18, 5, 5, 1], [11, 19, 6, 6, 1], [12, 21, 6, 6, 1]];

    const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const cross = (a, b, x, y) => { const s = (o, q, v) => (q[0] - o[0]) * (v[1] - o[1]) - (q[1] - o[1]) * (v[0] - o[0]); return s(a, b, x) * s(a, b, y) < 0 && s(x, y, a) * s(x, y, b) < 0; };
    const gap = (v, a, b) => { const t = Math.max(0, Math.min(1, ((v[0] - a[0]) * (b[0] - a[0]) + (v[1] - a[1]) * (b[1] - a[1])) / far(a, b) ** 2)); return far(v, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); };
    /* a에서 b로 바로 바꿀 때 내는 사탕. 못 바꾸면 0 */
    const pay = (d, a, b) => { const z = d.road.find(v => v[0] === a && v[1] === b || !v[3] && v[0] === b && v[1] === a); return z ? z[2] : 0; };
    const cost = (d, path) => path.slice(1).reduce((n, b, i) => n + pay(d, path[i], b), 0);
    function least(d, from) {
        const out = d.shop.map(() => Infinity); out[from] = 0;
        for (let i = 0; i < d.shop.length; i++) d.road.forEach(([a, b, w, one]) => { out[b] = Math.min(out[b], out[a] + w); if (!one) out[a] = Math.min(out[a], out[b] + w); });
        return out;
    }
    /* 같은 가게를 두 번 지나지 않는 모든 길 */
    function routes(d) {
        const out = [], go = path => { const a = path[path.length - 1]; if (a === d.end) { if (d.via < 0 || path.includes(d.via)) out.push(path); return; } d.shop.forEach((_, b) => { if (!path.includes(b) && pay(d, a, b)) go(path.concat(b)); }); };
        go([d.start]); return out;
    }
    const nm = (d, i) => TOY[d.shop[i]][0];

    Kit.start({
        id: 'D5', name: '장난감 교환 길', routes, cost,
        todo: d => `사탕을 가장 적게 쓰면서 ${J(nm(d, d.start), '을/를')} ${J(nm(d, d.end), '으로/로')} 바꾸세요.${d.via < 0 ? '' : ` 가는 길에 ${J(nm(d, d.via), '도/도')} 받아야 해요.`}`,
        sub: (d, s) => s.path.length < 2 ? '길에 적힌 수만큼 사탕을 내면 다음 가게의 장난감으로 바꿔요.' : `지금 ${J(nm(d, s.path[s.path.length - 1]), '을/를')} 들고 있어요. 사탕을 ${cost(d, s.path)}개 썼어요.`,
        ai: '길 찾기 앱도 도로마다 걸리는 시간을 더해서 가장 빨리 도착하는 길을 골라요.',
        help: (d, s, k) => { const g = geo(d, k), next = d.shop.findIndex((_, i) => pay(d, d.start, i)); return [['길로 이어진 가게를 누르면 장난감을 바꿔요.', g.at(next)], ['지나온 가게를 누르면 거기로 돌아가요.', g.at(d.start)], [d.road.some(z => z[3]) ? '화살표가 있는 길은 화살표 쪽으로만 갈 수 있어요.' : '길을 여러 개 찾아 사탕 수를 더해 보세요.', g.at(d.end)]]; },
        make(lv) {
            const [n, m, hop, one, via] = PLAN[lv - 1];
            for (let t = 0; ; t++) {
                const q = icRng(`D5-${lv}-${t}`), P = [], want = n < 7 ? .42 : n < 10 ? .33 : .285;
                for (let i = 0; i < 500 && P.length < n; i++) { const a = [q.r() * 1.55, q.r()]; if (P.every(b => far(a, b) > want)) P.push(a); }
                if (P.length < n) continue;
                P.sort((a, b) => a[0] - b[0]);
                const all = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) all.push([a, b]);
                all.sort((x, y) => far(P[x[0]], P[x[1]]) - far(P[y[0]], P[y[1]]));
                let E = [];
                for (const [a, b] of all) {
                    if (far(P[a], P[b]) > (n < 7 ? 1.05 : .8) || E.some(v => cross(P[a], P[b], P[v[0]], P[v[1]])) || P.some((v, i) => i !== a && i !== b && gap(v, P[a], P[b]) < .19) || !room(P[a], P[b])) continue;
                    if (E.some(v => { const o = v.includes(a) ? a : v.includes(b) ? b : -1; if (o < 0) return false; const x = P[v[0] === o ? v[1] : v[0]], y = P[o === a ? b : a]; return Math.acos(((x[0] - P[o][0]) * (y[0] - P[o][0]) + (x[1] - P[o][1]) * (y[1] - P[o][1])) / far(x, P[o]) / far(y, P[o])) < .5; })) continue;
                    E.push([a, b]);
                }
                if (E.length < m) continue;
                E = q.take(E, m).map(([a, b], i) => { const back = q.yes(.3); return i < one ? [back ? b : a, back ? a : b, q.int(1, 9), 1] : [a, b, q.int(1, lv < 3 ? 6 : 9), 0]; });
                const d = { shop: q.take(Object.keys(TOY), n), spot: P.map(a => [a[0] / 1.55, a[1]]), road: E, start: 0, end: n - 1, via: -1 };
                if (d.shop.some((_, i) => E.filter(z => z[0] === i || z[1] === i).length < 2)) continue;
                if (via) d.via = q.int(1, n - 2);
                const list = routes(d); if (list.length < (lv < 3 ? 2 : lv < 9 ? 5 : 6)) continue;
                const price = list.map(a => cost(d, a)), best = Math.min(...price), win = list.filter((_, i) => price[i] === best), S = least(d, d.start);
                if (win.length > 1 || win[0].length - 1 < hop) continue;
                /* 들를 곳이 있을 때 같은 길을 되돌아가면 더 싼 문제는 쓰지 않는다 */
                if (best !== (via ? S[d.via] + least(d, d.via)[d.end] : S[d.end])) continue;
                /* 들르지 않아도 지나는 곳이면 들를 까닭이 없다 */
                if (via && S[d.end] === best) continue;
                /* 눈앞의 싼 길만 고르거나 교환 횟수만 줄이면 틀리게 */
                const few = Math.min(...list.map(a => a.length)); if (lv > 2 && win[0].length === few) continue;
                let path = [d.start]; for (; ;) { const a = path[path.length - 1], next = d.shop.map((_, b) => b).filter(b => !path.includes(b) && pay(d, a, b)).sort((x, y) => pay(d, a, x) - pay(d, a, y))[0]; if (next === undefined || a === d.end) break; path.push(next); }
                if (lv > 2 && path.join() === win[0].join() || lv > 5 && price.filter(a => a <= best + 3).length < 3) continue;
                d.best = best;
                return d;
            }
        },
        init: d => ({ path: [d.start] }),
        ready: (s, d) => s.path[s.path.length - 1] === d.end,
        tap(a, s, d, k) {
            const i = Number(a), at = s.path.indexOf(i), now = s.path[s.path.length - 1];
            if (at >= 0) { s.path = s.path.slice(0, at + 1); return; }
            if (now === d.end) { k.note('목표에 왔어요. 지나온 가게를 누르면 거기로 돌아가요.'); return; }
            if (pay(d, now, i)) s.path = s.path.concat(i);
            else k.note(pay(d, i, now) ? '그 길은 화살표 쪽으로만 갈 수 있어요.' : `${nm(d, now)} 가게에서 바로 가는 길이 없어요.`);
        },
        draw(s, d, k) {
            const g = geo(d, k), T = k.tall, u = g.u;
            let o = k.bg('#8fc47c');
            for (let i = 0; i < 46; i++) { const x = (i * 197) % 1060 - 18, y = (i * 131) % 640 - 16; o += l(`M${x} ${y}l4-9M${x + 7} ${y}l1-10M${x + 14} ${y}l-3-9`, 3, '#7ab366'); }
            d.road.forEach(([a, b, w, one]) => {
                const x = g.at(a), y = g.at(b), on = s.path.some((v, i) => i && (v === b && s.path[i - 1] === a || v === a && s.path[i - 1] === b)), path = `M${x.join(' ')}L${y.join(' ')}`, t = T ? 15 : 24;
                o += l(path, t + 6, INK) + l(path, t, on ? '#ffcd3c' : '#f3e3bd');
                if (one) { const n = far(x, y), v = [(y[0] - x[0]) / n, (y[1] - x[1]) / n], z = T ? 5.5 : 9; for (const at of n * .5 > (T ? 64 : 120) ? [.3, .7] : [.28, .72]) { const m = [x[0] + (y[0] - x[0]) * at, x[1] + (y[1] - x[1]) * at]; o += l(`M${m[0] - v[0] * z - v[1] * z} ${m[1] - v[1] * z + v[0] * z}L${m[0] + v[0] * z} ${m[1] + v[1] * z}L${m[0] - v[0] * z + v[1] * z} ${m[1] - v[1] * z - v[0] * z}`, T ? 4 : 6, '#b3261e'); } }
            });
            d.road.forEach(([a, b, w]) => { const m = g.mid(a, b), W = T ? 40 : 62, H = T ? 21 : 32; o += A.ink(r(m[0] - W / 2, m[1] - H / 2, W, H, 6, '#fff'), 2.5) + A.at(m[0] - W * .2, m[1], candy(1), T ? .42 : .62) + k.text(m[0] + W * .27, m[1], String(w), { size: T ? 16 : 23 }); });
            const now = s.path[s.path.length - 1];
            d.shop.forEach((z, i) => {
                const [x, y] = g.at(i), on = s.path.includes(i), sign = i === d.start ? ['출발', INK] : i === d.end ? ['목표', '#b3261e'] : i === d.via ? ['들르기', '#1f6fa8'] : null, w = T ? 50 : 88, h = T ? 19 : 28, sw = sign && (sign[0].length * (T ? 14 : 20) + (T ? 8 : 16)), sh = T ? 18 : 27;
                o += `<g data-tap="${i}" aria-label="${nm(d, i)} 가게${sign ? ', ' + sign[0] : ''}">` + A.at(x, y, A.ink(r(-52, -34, 104, 74, 5, on ? '#ffe27a' : '#fffaf0') + [0, 1, 2, 3, 4].map(j => p(`M${-58 + j * 23.2}-52H${-34.8 + j * 23.2}V-32Q${-46.4 + j * 23.2}-20 ${-58 + j * 23.2}-32Z`, j % 2 ? '#fff' : i === d.end ? '#e2483d' : i === d.via ? '#3b8bdb' : '#2f8f4e')).join(''), 3) + A.at(0, 6, TOY[z][1](), .56), u) +
                    A.ink(r(x - w / 2, y + u * 34, w, h, 5, on ? '#ffe27a' : '#fff'), 2.5) + k.text(x, y + u * 34 + h / 2, nm(d, i), { size: T ? 14 : 20, fit: w - 6 }) + (sign ? r(x - sw / 2, y - u * 52 - sh + 4, sw, sh, 4, sign[1]) + k.text(x, y - u * 52 - sh / 2 + 4, sign[0], { size: T ? 13 : 18, fill: '#fff' }) : '') + '</g>';
            });
            const [x, y] = g.at(now);
            return o + `<g class="me" pointer-events="none" transform="translate(${x - u * 58} ${y + u * 20})">${A.at(0, 0, c(0, 0, 47, '#fffaf0', `stroke="${INK}" stroke-width="4"`) + A.at(0, 3, A.kid({ hair: '#3a2a22', shirt: '#e2483d', hat: '#3b8bdb' }), .8), u * .62)}</g>`;
        },
        async run(s, d, k) {
            const g = geo(d, k), me = k.$('.me'), u = g.u;
            for (let i = 1; i < s.path.length; i++) { const a = g.at(s.path[i - 1]), b = g.at(s.path[i]); await k.tween(300, t => me.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * t - u * 58} ${a[1] + (b[1] - a[1]) * t + u * 20})`)); }
            const sum = cost(d, s.path), ring = i => { const [x, y] = g.at(i); return { x, y: y + u * 4, w: u * 128, h: u * 128 }; };
            if (d.via >= 0 && !s.path.includes(d.via)) return { ok: false, text: `${J(nm(d, d.via), '을/를')} 받지 않고 왔어요.`, marks: [{ ...ring(d.via), text: '이 가게에 들렀다가 목표로 가세요.' }] };
            if (sum === d.best) return { ok: true, text: `사탕 ${sum}개로 ${J(nm(d, d.end), '을/를')} 받았어요. 가장 적게 쓴 길이에요.` };
            /* 사탕을 더 낸 구간 가운데 가장 짧은 것 */
            let bad = null; const v = s.path.indexOf(d.via);
            for (let i = 0; i < s.path.length; i++) { const L = least(d, s.path[i]); for (let j = i + 1; j < s.path.length; j++) { if (v > i && v < j) continue; const was = cost(d, s.path.slice(i, j + 1)); if (was > L[s.path[j]] && (!bad || j - i < bad[1] - bad[0])) bad = [i, j, was]; } }
            const [i, j, was] = bad;
            return { ok: false, text: `사탕을 ${sum}개 썼어요. 더 적게 쓰는 길이 있어요.`, marks: [{ ...ring(s.path[i]), text: `여기서 ${nm(d, s.path[j])}까지 사탕 ${was}개를 냈어요. 더 싼 길을 찾아보세요.` }, ring(s.path[j])] };
        }
    });
    /* 가게 두 곳 사이에 사탕 수를 적을 자리가 있는지 (가로 화면과 세로 화면) */
    function room(a, b) {
        return [[(b[0] - a[0]) * 565, (b[1] - a[1]) * 440, 52, 60, 31, 16], [(b[1] - a[1]) * 312, (b[0] - a[0]) * 320, 30, 37, 20, 11]].every(([x, y, w, h, tw, th]) => { x = Math.abs(x) + .01; y = Math.abs(y) + .01; return 1 - 2 * Math.min(w / x, h / y) >= 1.7 * Math.min(tw / x, th / y); });
    }
    function geo(d, k) {
        const T = k.tall, n = d.shop.length, u = T ? (n > 9 ? .54 : .6) : n > 9 ? .88 : 1, L = T ? 42 : 82, R = T ? 36 : 66, top = T ? 46 : 80, low = T ? 46 : 74;
        /* 세로 화면에서는 가로와 세로를 바꿔 놓는다 */
        const at = i => { const z = d.spot[i]; return T ? [L + z[1] * (k.W - L - R), top + z[0] * (k.H - top - low)] : [L + z[0] * (k.W - L - R), top + z[1] * (k.H - top - low)]; };
        return { u, at, mid: (a, b) => { const x = at(a), y = at(b); return [(x[0] + y[0]) / 2, (x[1] + y[1]) / 2]; } };
    }
})();
