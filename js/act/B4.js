/* 디버깅: 로봇이 지나간 길을 보고 틀린 명령 블록을 찾아 고친다 */
(function () {
    'use strict';
    const INK = '#1d2a38', A = Art, { p, c, e, r, l } = Art;
    const MOVE = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const OPS = ['F1', 'F2', 'F3', 'L', 'R'];
    const NAME = { F1: '앞으로 1칸', F2: '앞으로 2칸', F3: '앞으로 3칸', L: '왼쪽 돌기', R: '오른쪽 돌기' };
    const name = a => a[0] === 'X' ? a[1] + '번 되풀이' : NAME[a];
    /* [가로 칸, 세로 칸, 틀린 블록, 되풀이 모양, 나무, 사과, 블록 줄] */
    const PLAN = [[4, 3, 1, 0, 1, 1, 3], [4, 3, 1, 0, 2, 1, 5], [5, 4, 1, 0, 3, 2, 5], [5, 4, 1, 0, 4, 2, 7], [5, 4, 1, 0, 4, 2, 7], [6, 4, 1, 0, 5, 3, 7], [6, 5, 1, 0, 6, 3, 9], [5, 4, 2, 0, 4, 2, 7], [6, 4, 2, 0, 5, 3, 7], [6, 5, 2, 0, 6, 3, 9], [6, 5, 2, 0, 7, 3, 9],
    [5, 4, 1, 1, 3, 2, 0], [6, 5, 1, 1, 5, 3, 0], [6, 5, 1, 2, 5, 3, 0], [6, 5, 2, 1, 5, 3, 0], [6, 5, 2, 2, 6, 3, 0], [6, 5, 3, 0, 6, 3, 9], [6, 5, 3, 0, 7, 4, 11], [6, 5, 3, 2, 6, 3, 0], [6, 5, 3, 3, 7, 4, 0]];

    /* 블록을 하는 차례대로 펼친다. X3:2는 아래 두 줄을 세 번 되풀이한다는 뜻 */
    function unroll(code) {
        const out = [];
        for (let i = 0; i < code.length; i++) {
            if (code[i][0] !== 'X') { out.push([i, code[i]]); continue; }
            const [n, len] = code[i].slice(1).split(':').map(Number);
            for (let t = 0; t < n; t++) for (let j = 1; j <= len; j++) out.push([i + j, code[i + j]]);
            i += len;
        }
        return out;
    }
    /* 명령대로 가 본다. steps는 한 칸 또는 한 번 돌기 */
    function play(d, code) {
        let [x, y, t] = d.start; const steps = [], got = [];
        const end = (why, row, hit) => ({ steps, got, why, row, at: [x, y], hit, ok: why === 'done' && x === d.goal[0] && y === d.goal[1] && got.length === d.apples.length });
        let row = 0;
        for (const [i, a] of unroll(code)) {
            row = i;
            if (a === 'L' || a === 'R') { t += a === 'L' ? -1 : 1; steps.push([i, x, y, t]); continue; }
            for (let n = Number(a[1]); n; n--) {
                const m = MOVE[(t % 4 + 4) % 4], u = x + m[0], v = y + m[1];
                if (u < 0 || v < 0 || u >= d.w || v >= d.h) return end('out', i, [u, v]);
                if (d.trees.some(q => q[0] === u && q[1] === v)) return end('tree', i, [u, v]);
                x = u; y = v; steps.push([i, x, y, t]);
                const g = d.apples.findIndex(q => q[0] === x && q[1] === y);
                if (g >= 0 && !got.includes(g)) got.push(g);
            }
        }
        return end('done', row);
    }
    const swapFor = a => a[0] === 'X' ? [2, 3, 4].map(n => `X${n}:${a.slice(3)}`) : OPS;
    /* 블록 n개를 바꿔서 성공할 수 있는지 */
    function fixable(d, code, n, from) {
        if (play(d, code).ok) return true;
        if (!n) return false;
        for (let i = from || 0; i < code.length; i++) for (const a of swapFor(code[i])) if (a !== code[i]) { const t = code.slice(); t[i] = a; if (fixable(d, t, n - 1, i + 1)) return true; }
        return false;
    }
    function write(q, kind, len) {
        const F = () => 'F' + q.int(1, 3), T = () => q.pick(['L', 'R']), plain = n => Array.from({ length: n }, (_, i) => i % 2 ? T() : F());
        if (!kind) return plain(len);
        const t = T(), other = t === 'L' ? 'R' : 'L', body = kind === 1 ? ['F' + q.int(1, 3), t] : ['F' + q.int(1, 2), t, 'F' + q.int(1, 2), other];
        const pre = kind === 3 || q.yes(.5) ? [F(), T()] : [], post = kind === 3 ? plain(3) : [F()];
        return pre.concat([`X${q.int(2, kind === 1 ? 3 : 4)}:${body.length}`], body, post);
    }

    let pick = null;
    Kit.start({
        id: 'B4', name: '로봇 명령 고치기', play,
        todo: (d, s) => s.live ? `${s.live.row + 1}번 블록을 하고 있어요.` : `틀린 블록 ${d.bugs}개를 고쳐서 로봇이 사과를 모두 줍고 바구니까지 가게 하세요.`,
        sub: (d, s) => s.live ? '' : pick === null ? '실행을 누르면 지금 명령대로 움직여요.' : `${pick + 1}번 블록을 무엇으로 바꿀까요?`,
        go: '실행',
        ai: 'AI를 만드는 사람들은 틀린 답이 나온 곳을 찾아 자료와 규칙을 고치고 다시 시험해요.',
        help: (d, s, k) => { const g = geo(d, k), b = g.row(0), q = g.opt(0, 5); return [['먼저 실행을 눌러 로봇이 어디로 가는지 보세요. 로봇은 위에서부터 한 블록씩 움직여요.', cell(g, d.start)], ['다르게 움직인 블록을 찾아서 누르세요.', [b[0] + b[2] / 2, b[1] + b[3] / 2]], ['바꿀 블록을 고르고 다시 실행해 보세요.', [q[0] + q[2] / 2, q[1] + q[3] / 2]]]; },
        make(lv) {
            const [w, h, bugs, kind, trees, apples, len] = PLAN[lv - 1];
            for (let t = 0; ; t++) {
                const q = icRng(`B4-${lv}-${t}`), goal = write(q, kind, len), d = { w, h, bugs, start: [q.int(0, w - 1), q.int(0, h - 1), lv < 3 ? 0 : q.int(0, 3)], goal: [-1, -1], trees: [], apples: [] };
                const free = play(d, goal);
                if (free.why !== 'done') continue;
                const road = [d.start.slice(0, 2)].concat(free.steps.filter((s, i) => !i || s[1] !== free.steps[i - 1][1] || s[2] !== free.steps[i - 1][2]).filter((s, i) => i || s[1] !== d.start[0] || s[2] !== d.start[1]).map(s => [s[1], s[2]]));
                const keys = road.map(String);
                if (new Set(keys).size < keys.length || road.length < 4) continue;
                d.goal = road[road.length - 1];
                if (road.length - 2 < apples) continue;
                d.apples = q.take(road.slice(1, -1), apples);
                const empty = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!keys.includes(`${x},${y}`)) empty.push([x, y]);
                d.trees = q.take(empty, Math.min(trees, empty.length - 1));
                if (!play(d, goal).ok) continue;
                const code = goal.slice(), rows = q.take(goal.map((_, i) => i), bugs);
                if (kind && !rows.some(i => goal[i][0] === 'X' || i > goal.findIndex(a => a[0] === 'X')) ) continue;
                rows.forEach(i => { const a = goal[i]; code[i] = a === 'L' ? 'R' : a === 'R' ? 'L' : q.pick(swapFor(a).filter(b => b !== a && b[0] === a[0])); });
                if (fixable(d, code, bugs - 1)) continue;
                d.code = code; d.fix = goal;
                return d;
            }
        },
        init: d => { pick = null; return { code: d.code.slice(), road: null, live: null }; },
        tap(a, s) {
            if (a[0] === 'b') { const i = Number(a.slice(1)); pick = pick === i ? null : i; }
            else if (pick !== null) { s.code[pick] = a.slice(2); pick = null; }
        },
        draw(s, d, k) {
            const g = geo(d, k), T = k.tall, q = g.q, v = s.live;
            let o = k.bg('#d9b98a');
            o += A.ink(r(g.x - 7, g.y - 7, d.w * q + 14, d.h * q + 14, 12, '#7a5a3a'), 3);
            for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) o += r(g.x + x * q, g.y + y * q, q, q, 0, (x + y) % 2 ? '#9ccc78' : '#aed88a');
            if (s.road && s.road.length > 1) o += `<path d="M${s.road.map(z => cell(g, z).join(' ')).join('L')}" fill="none" stroke="#fff" stroke-width="${q * .09}" stroke-dasharray="${q * .02} ${q * .17}" stroke-linecap="round" stroke-linejoin="round"/>`;
            d.trees.forEach(z => { const a = cell(g, z); o += A.at(a[0], a[1] - q * .02, A.tree(), q / 106); });
            const a = cell(g, d.goal); o += A.at(a[0], a[1] + q * .06, basket(), q / 96);
            d.apples.forEach((z, i) => { if (v && v.got.includes(i)) return; const b = cell(g, z); o += A.at(b[0], b[1], apple(), q / 96); });
            const me = v ? [v.x, v.y, v.t] : d.start, b = cell(g, me);
            o += `<g class="bot" transform="translate(${b[0]} ${b[1]}) rotate(${me[2] * 90}) scale(${q / 84})">${A.rover('#3b8bdb')}</g>`;
            /* 명령 블록 */
            let inside = 0;
            s.code.forEach((z, i) => {
                const [x, y, w, h] = g.row(i), now = v && v.row === i, on = pick === i, wrap = inside > 0;
                if (wrap) { const last = inside === 1; if (T) o += r(x - 4, y - 4, w + 8, h + 9, 7, '#7d3c98'); else o += p(`M${x - 22} ${y - 8}H${x + 8}V${y + h + 2}H${last ? x + w - 30 : x - 6}V${y + h + (last ? 7 : 8)}H${x - 22}Z`, '#7d3c98'); inside--; }
                const [bx, bw] = wide(k, g.row(i), wrap);
                if (z[0] === 'X') inside = Number(z.slice(3));
                o += `<g data-tap="b${i}" aria-label="${i + 1}번 블록 ${name(z)}">` + r(bx, y + 3, bw, h, 8, INK) + A.ink(r(bx, y, bw, h, 8, now || on ? '#ffe27a' : tone(z)), on || now ? 4 : 2.5) +
                    r(bx + 4, y + 4, T ? 18 : 28, h - 8, 5, now || on ? '#fff' : 'rgba(0,0,0,.28)') + k.text(bx + (T ? 13 : 18), y + h / 2, String(i + 1), { size: T ? 13 : 17, fill: now || on ? INK : '#fff' }) +
                    A.at(bx + (T ? 34 : 52), y + h / 2, icon(z, now || on ? INK : '#fff'), T ? .58 : .8) + k.text(bx + (T ? 47 : 74) + (bw - (T ? 50 : 80)) / 2, y + h / 2, name(z), { size: T ? 15 : 19, fill: now || on ? INK : '#fff', fit: bw - (T ? 52 : 82) }) + '</g>';
            });
            /* 바꿀 블록 */
            const was = pick === null ? 'F1' : s.code[pick], list = swapFor(was);
            if (!T) o += k.text(g.opt(0, 5)[0] + g.opt(0, 5)[2] / 2, 26, pick === null ? '블록을 누르세요' : `${pick + 1}번을 바꾸기`, { size: 19 });
            list.forEach((z, i) => {
                const [x, y, w, h] = g.opt(i, list.length), off = pick === null;
                o += `<g ${off ? 'opacity=".45"' : `data-tap="o:${z}"`} aria-label="${name(z)}">` + (off ? '' : r(x, y + 4, w, h, 8, INK)) + A.ink(r(x, y, w, h, 8, tone(z)), !off && z === was ? 5 : 2.5) +
                    (T ? A.at(x + w / 2, y + 17, icon(z, '#fff'), .66) + k.text(x + w / 2, y + h - 12, z[0] === 'X' ? name(z) : name(z).replace('앞으로 ', '').replace(' 돌기', ''), { size: 14, fill: '#fff', fit: w - 6 }) : A.at(x + 27, y + h / 2, icon(z, '#fff'), .85) + k.text(x + 48 + (w - 54) / 2, y + h / 2, name(z), { size: 19, fill: '#fff', fit: w - 56 })) + '</g>';
            });
            return o;
        },
        async run(s, d, k) {
            pick = null;
            const g = geo(d, k), res = play(d, s.code), ms = Math.max(75, Math.min(230, 4200 / (res.steps.length || 1)));
            let was = d.start.slice(); const v = s.live = { x: was[0], y: was[1], t: was[2], row: 0, got: [] };
            s.road = [d.start.slice(0, 2)];
            for (const [i, x, y, t] of res.steps) {
                v.row = i; k.redraw(); said(i);
                const a = cell(g, was), b = cell(g, [x, y]), z = g.q / 84, from = was[2];
                await k.tween(ms, u => { const el = k.$('.bot'); if (el) el.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * u} ${a[1] + (b[1] - a[1]) * u}) rotate(${(from + (t - from) * u) * 90}) scale(${z})`); });
                was = [x, y, t]; v.x = x; v.y = y; v.t = t;
                const n = d.apples.findIndex(q => q[0] === x && q[1] === y); if (n >= 0 && !v.got.includes(n)) v.got.push(n);
                const end = s.road[s.road.length - 1]; if (end[0] !== x || end[1] !== y) s.road.push([x, y]);
            }
            if (res.why !== 'done') { v.row = res.row; k.redraw(); const a = cell(g, was), m = MOVE[(was[2] % 4 + 4) % 4], z = g.q / 84; await k.tween(260, u => { const w = Math.sin(u * Math.PI) * g.q * .2, el = k.$('.bot'); if (el) el.setAttribute('transform', `translate(${a[0] + m[0] * w} ${a[1] + m[1] * w}) rotate(${was[2] * 90}) scale(${z})`); }); } else { k.redraw(); await k.wait(250); }
            if (res.ok) return { ok: true, text: d.bugs > 1 ? `틀린 블록 ${d.bugs}개를 고쳐서 바구니까지 갔어요.` : '틀린 블록을 고쳐서 바구니까지 갔어요.' };
            s.live = null;
            const at = cell(g, res.at), [, y, , h] = g.row(res.row), [x, w] = wide(k, g.row(res.row), held(s.code, res.row)), block = { x: x + w / 2, y: y + h / 2, w: w + 8, h: h + 6 };
            if (res.why !== 'done') return { ok: false, text: `로봇이 ${res.row + 1}번 블록을 하다가 멈췄어요. 1번부터 차례로 따라가 보세요.`, marks: [{ x: at[0], y: at[1], r: g.q * .46, text: res.why === 'tree' ? '나무에 막혀서 더 못 가요.' : '밭 바깥으로 나가려고 했어요.' }, block] };
            if (res.at[0] !== d.goal[0] || res.at[1] !== d.goal[1]) return { ok: false, text: '명령이 끝났는데 로봇이 바구니에 없어요.', marks: [{ x: at[0], y: at[1], r: g.q * .46, text: '여기서 명령이 끝났어요.' }] };
            return { ok: false, text: '바구니까지 갔지만 줍지 않은 사과가 있어요.', marks: d.apples.map((z, i) => [z, i]).filter(z => !res.got.includes(z[1])).map(([z], i) => { const b = cell(g, z); return { x: b[0], y: b[1], r: g.q * .4, text: i ? '' : '로봇이 이 칸을 지나가지 않았어요.' }; }) };
        }
    });
    function said(i) { const el = typeof document !== 'undefined' && document.querySelector && document.querySelector('.foot .say p'); if (el) el.textContent = `${i + 1}번 블록을 하고 있어요.`; }
    /* 되풀이 안에 든 블록은 들여 쓰고, 나머지는 왼쪽 끝까지 넓힌다 */
    function wide(k, [x, , w], wrap) { return k.tall || wrap ? [x, w] : [x - 22, w + 22]; }
    function held(code, i) { let n = 0; for (let j = 0; j < i; j++) n = code[j][0] === 'X' ? Number(code[j].slice(3)) : Math.max(0, n - 1); return n > 0; }
    function tone(a) { return a[0] === 'X' ? '#7d3c98' : a[0] === 'F' ? '#2a66a8' : '#a34a08'; }
    function icon(a, f) {
        const s = (d, w) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w || 5}" stroke-linecap="round" stroke-linejoin="round"/>`;
        if (a[0] === 'X') return s('M13-6A14 14 0 1 0 14 5') + s('M15-16V-5H4');
        if (a[0] === 'F') { const n = Number(a[1]); return Array.from({ length: n }, (_, i) => s(`M${(i - (n - 1) / 2) * 11 - 4}-10L${(i - (n - 1) / 2) * 11 + 5} 0L${(i - (n - 1) / 2) * 11 - 4} 10`)).join(''); }
        const t = s('M-10 14V0C-10-9 0-10 10-10') + s('M4-17L12-10L4-3');
        return a === 'R' ? t : `<g transform="scale(-1 1)">${t}</g>`;
    }
    function apple() { return A.ink(p('M0-10C-10-18-26-12-24 6C-22 22-8 30 0 24C8 30 22 22 24 6C26-12 10-18 0-10Z', '#e2483d') + l('M0-10C0-18 3-22 7-25', 4) + p('M4-18C10-28 20-26 24-22C18-14 10-14 4-18Z', '#4caf63'), 3); }
    function basket() { return A.ink(l('M-26-4C-26-40 26-40 26-4', 6) + p('M-36-8H36L28 32H-28Z', '#c98b52') + l('M-32 6H32M-30 19H30M-14-8L-11 32M14-8L11 32', 3, '#8a5630') + r(-39, -13, 78, 11, 5, '#e6b872'), 3); }
    function cell(g, z) { return [g.x + (z[0] + .5) * g.q, g.y + (z[1] + .5) * g.q]; }
    function geo(d, k) {
        const T = k.tall, n = d.code.length, H = k.H;
        if (T) {
            const R = Math.ceil(n / 3), low = R * 49 + 70, q = Math.min(372 / d.w, (H - low - 26) / d.h);
            return { q, x: (390 - d.w * q) / 2, y: 12, row: i => [8 + (i % 3) * 126, H - low + Math.floor(i / 3) * 49, 122, 42], opt: (i, m) => [8 + i * (378 / m), H - 60, 374 / m - 5, 52] };
        }
        const q = Math.min(560 / d.w, 560 / d.h, 140), h = Math.min(54, 572 / n - 6);
        return { q, x: 18 + (560 - d.w * q) / 2, y: (H - d.h * q) / 2, row: i => [632, (H - n * (h + 6)) / 2 + i * (h + 6) + 1, 186, h], opt: (i, m) => [838, 50 + i * 74, 176, 60] };
    }
})();
