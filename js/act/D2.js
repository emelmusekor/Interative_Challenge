/* 관계 단순화: 섬이 모두 이어져 있게 하면서 없어도 되는 다리를 뺀다 */
(function () {
    'use strict';
    const INK = '#1d2a38', A = Art, { p, c, e, r, l } = Art;
    /* [섬, 더 있는 다리, 길이를 쓰는지] */
    const PLAN = [[4, 1, 0], [5, 2, 0], [5, 3, 0], [6, 3, 0], [7, 4, 0], [8, 5, 0], [9, 6, 0], [4, 2, 1], [5, 2, 1], [5, 3, 1], [6, 3, 1], [6, 4, 1], [7, 4, 1], [7, 5, 1], [8, 5, 1], [8, 6, 1], [9, 6, 1], [9, 7, 1], [10, 7, 1], [10, 8, 1]];
    const cross = (a, b, c, d) => { const s = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; };
    const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const gap = (p, a, b) => { const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / Math.pow(far(a, b), 2))); return far(p, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); };
    /* 놓여 있는 다리로 갈 수 있는 섬들 */
    function reach(n, edges, from) {
        const seen = new Set([from]), todo = [from];
        while (todo.length) { const a = todo.pop(); edges.forEach(z => { const b = z[0] === a ? z[1] : z[1] === a ? z[0] : -1; if (b >= 0 && !seen.has(b)) { seen.add(b); todo.push(b); } }); }
        return seen;
    }
    const sum = list => list.reduce((a, z) => a + z[2], 0);
    /* 가장 짧게 모두 잇는 다리들 */
    function tree(d) {
        const out = [];
        d.edge.slice().sort((a, b) => a[2] - b[2]).forEach(z => { if (!reach(d.isle.length, out, z[0]).has(z[1])) out.push(z); });
        return out;
    }
    const kept = (d, s) => d.edge.filter((_, i) => !s.cut.includes(i));

    Kit.start({
        id: 'D2', name: '꼭 필요한 다리만', tree,
        todo: d => d.long ? `모든 섬을 이으면서 남은 다리의 길이를 모두 더해 ${d.goal}이 되게 하세요.`.replace(/(\d+)이 되게/, (_, n) => Kit.josa(n, '이/가') + ' 되게') : `모든 섬을 이으면서 다리를 ${d.goal}개만 남기세요.`,
        sub: (d, s) => d.long ? `지금 남은 다리의 길이는 모두 ${sum(kept(d, s))}이에요.`.replace(/(\d+)이에요/, (_, n) => n + (Kit.josa(n, '이/가').endsWith('이') ? '이에요' : '예요')) : `지금 다리가 ${kept(d, s).length}개 있어요. 다리를 누르면 빠지고, 다시 누르면 놓여요.`,
        ai: 'AI를 휴대폰에 넣을 때는 없어도 되는 연결을 잘라 내서 작고 빠르게 만들어요.',
        help: (d, s, k) => { const g = geo(d, k), z = d.edge[0], m = g.mid(z); return [['없어도 되는 다리를 누르면 다리가 빠져요.', m], ['빼고 나서도 모든 섬에 갈 수 있어야 해요. 배는 탈 수 없어요.', g.isle(z[1])]].concat(d.long ? [['한 바퀴 도는 길이 있으면 그 가운데 가장 긴 다리를 빼세요.', m]] : [['한 바퀴 도는 길이 있으면 다리 하나를 빼도 모두 이어져요.', m]]); },
        make(lv) {
            const [n, extra, long] = PLAN[lv - 1];
            for (let t = 0; ; t++) {
                const q = icRng(`D2-${lv}-${t}`), P = [], want = n < 6 ? .36 : n < 9 ? .29 : .25;
                for (let i = 0; i < 400 && P.length < n; i++) { const a = [q.r() * 1.5, q.r()]; if (P.every(b => far(a, b) > want)) P.push(a); }
                if (P.length < n) continue;
                const all = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) all.push([a, b]);
                all.sort((x, y) => far(P[x[0]], P[x[1]]) - far(P[y[0]], P[y[1]]));
                let E = [];
                for (const z of all) { const [a, b] = z; if (far(P[a], P[b]) > .85 || E.some(v => cross(P[a], P[b], P[v[0]], P[v[1]])) || P.some((v, i) => i !== a && i !== b && gap(v, P[a], P[b]) < .15)) continue; if (E.some(v => { const s = v.includes(a) ? a : v.includes(b) ? b : -1; if (s < 0) return false; const x = P[v[0] === s ? v[1] : v[0]], y = P[s === a ? b : a], o = P[s], w = Math.acos(((x[0] - o[0]) * (y[0] - o[0]) + (x[1] - o[1]) * (y[1] - o[1])) / far(x, o) / far(y, o)); return w < .42; })) continue; E.push(z); }
                if (E.length < n - 1 + extra || reach(n, E, 0).size < n) continue;
                for (const z of q.mix(E)) { if (E.length === n - 1 + extra) break; const F = E.filter(v => v !== z); if (reach(n, F, 0).size === n) E = F; }
                if (E.length !== n - 1 + extra) continue;
                const d = { isle: P.map((a, i) => [a[0] / 1.5, a[1], i]), long, edge: E.map(([a, b]) => [a, b, long ? Math.max(1, Math.min(9, Math.round(far(P[a], P[b]) * 11) - 1 + q.int(-1, 2))) : 1]) };
                const T = tree(d); d.goal = long ? sum(T) : n - 1;
                /* 가장 긴 다리부터 빼기만 해서는 안 되는 섬이 하나는 있게 */
                if (long && lv > 9) { const sorted = d.edge.map(z => z[2]).sort((a, b) => a - b); if (sum(d.edge.slice().sort((a, b) => a[2] - b[2]).slice(0, n - 1)) === d.goal || new Set(sorted).size < 4) continue; }
                if (long && T.length !== n - 1) continue;
                d.look = P.map((_, i) => i % 3); d.home = q.int(0, n - 1);
                return d;
            }
        },
        init: () => ({ cut: [] }),
        ready: s => s.cut.length > 0,
        tap(a, s) { const i = Number(a); s.cut = s.cut.includes(i) ? s.cut.filter(x => x !== i) : s.cut.concat(i); },
        draw(s, d, k) {
            const g = geo(d, k), T = k.tall, u = g.u;
            let o = k.bg('#4aa8c4');
            for (let y = -1; y < 9; y++) o += l(Array.from({ length: 12 }, (_, i) => `M${i * 110 - 60 + (y % 2) * 50} ${y * 78 + 30}c14-12 28-12 42 0s28 12 42 0`).join(''), 4, '#62b9d2');
            d.edge.forEach((z, i) => {
                const a = g.isle(z[0]), b = g.isle(z[1]), m = g.mid(z), off = s.cut.includes(i), path = `M${a.join(' ')}L${b.join(' ')}`, w = T ? 13 : 20;
                o += `<g data-tap="${i}" aria-label="다리 ${i + 1}${d.long ? `, 길이 ${z[2]}` : ''}${off ? ', 뺐어요' : ''}">${hit(a, b, g.rad)}` +
                    (off ? `<path d="${path}" fill="none" stroke="#256f87" stroke-width="5" stroke-dasharray="3 13" stroke-linecap="round"/>` : `<path d="${path}" stroke="${INK}" stroke-width="${w + 6}" fill="none"/><path d="${path}" stroke="#c98b52" stroke-width="${w}" fill="none"/><path d="${path}" stroke="#8a5630" stroke-width="${w}" stroke-dasharray="3 ${T ? 8 : 11}" fill="none"/>`) +
                    (d.long ? `<g ${off ? 'opacity=".55"' : ''}>${A.ink(c(m[0], m[1], T ? 14 : 20, off ? '#bfe0ea' : '#fff'), 2.5)}${k.text(m[0], m[1], String(z[2]), { size: T ? 17 : 24 })}</g>` : '') + '</g>';
            });
            d.isle.forEach((z, i) => { const [x, y] = g.isle(i), home = i === d.home; o += `<g pointer-events="none">` + A.at(x, y, A.ink(p('M-52 4C-56-26-24-40 4-38C34-38 56-22 52 4C50 28 24 38-4 36C-32 36-50 24-52 4Z', '#ffe7a8') + p('M-42 2C-44-20-20-31 4-30C28-30 46-18 42 2C40 20 20 28-4 27C-26 27-40 18-42 2Z', '#8fce73'), 3.2) + A.at(0, -12, home ? A.house({ roof: '#e2483d' }) : d.look[i] === 0 ? A.tree() : d.look[i] === 1 ? A.house({ roof: '#3b8bdb', wall: '#fff' }) : A.pine(), .58), u) + '</g>'; });
            return o;
        },
        check(s, d, k) {
            const g = geo(d, k), E = kept(d, s), n = d.isle.length, seen = reach(n, E, d.home);
            if (seen.size < n) { const no = d.isle.map((_, i) => i).filter(i => !seen.has(i)); return { ok: false, text: `빨간 지붕 집에서 갈 수 없는 섬이 ${no.length}곳 있어요.`, marks: no.map((i, j) => { const [x, y] = g.isle(i); return { x, y, r: g.u * 58, text: j ? '' : '다리를 다시 놓아야 이 섬에 갈 수 있어요.' }; }) }; }
            if (d.long ? sum(E) <= d.goal : E.length <= d.goal) return { ok: true, text: d.long ? `다리 ${E.length}개로 모든 섬을 가장 짧게 이었어요.` : `다리 ${E.length}개로 모든 섬을 이었어요.` };
            /* 빼도 되는 다리가 있으면 그 다리를, 없으면 바꾸면 좋은 다리를 보여 준다 */
            const spare = E.filter(z => reach(n, E.filter(v => v !== z), z[0]).has(z[1])).sort((a, b) => b[2] - a[2])[0];
            if (spare) { const [x, y] = g.mid(spare); return { ok: false, text: d.long ? '아직 뺄 수 있는 다리가 있어요.' : `다리가 ${E.length}개예요. ${E.length - d.goal}개를 더 뺄 수 있어요.`, marks: [{ x, y, r: k.tall ? 24 : 34, text: '이 다리를 빼도 모든 섬에 갈 수 있어요.' }] }; }
            for (const z of E.slice().sort((a, b) => b[2] - a[2])) {
                const side = reach(n, E.filter(v => v !== z), z[0]), f = d.edge.filter(v => !E.includes(v) && side.has(v[0]) !== side.has(v[1]) && v[2] < z[2]).sort((a, b) => a[2] - b[2])[0];
                if (f) { const [x, y] = g.mid(z), [u, v] = g.mid(f); return { ok: false, text: '더 짧은 다리로 바꿀 수 있는 곳이 있어요.', marks: [{ x, y, r: k.tall ? 24 : 34, text: '이 다리를 빼고 노란 동그라미를 친 다리를 놓아도 모두 이어져요.' }, { x: u, y: v, r: k.tall ? 22 : 30, see: ' ' }] }; }
            }
            return { ok: false, text: '다리를 다시 골라 보세요.' };
        }
    });
    function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
    /* 가운데가 넓은 누르는 자리. 섬 가까이에서는 좁아서 옆 다리를 잘못 누르지 않는다 */
    function hit(a, b, rad) {
        const n = far(a, b), x = (b[0] - a[0]) / n, y = (b[1] - a[1]) / n, at = (t, w) => `${a[0] + x * t - y * w} ${a[1] + y * t + x * w}`, q = n * .3, z = Math.min(rad, q);
        return `<path d="M${at(z, 9)}L${at(q, 23)}L${at(n - q, 23)}L${at(n - z, 9)}L${at(n - z, -9)}L${at(n - q, -23)}L${at(q, -23)}L${at(z, -9)}Z" fill="transparent"/>`;
    }
    function geo(d, k) {
        const T = k.tall, n = d.isle.length, u = T ? (n > 7 ? .56 : n > 5 ? .68 : .8) : n > 7 ? 1 : n > 5 ? 1.2 : 1.42, mx = (T ? 12 : 20) + u * 52, my = (T ? 10 : 16) + u * 40;
        /* 세로 화면에서는 가로와 세로를 바꿔 놓는다 */
        const isle = i => { const z = d.isle[i]; return T ? [mx + z[1] * (k.W - mx * 2), my + z[0] * (k.H - my * 2)] : [mx + z[0] * (k.W - mx * 2), my + z[1] * (k.H - my * 2)]; };
        return { u, isle, rad: u * 34, mid: z => mix(isle(z[0]), isle(z[1]), .5) };
    }
})();
