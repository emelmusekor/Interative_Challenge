/* 시뮬레이션: 우주선 안에서 로봇이 어디까지 날아갈지 머릿속으로 그려 보고 화살표를 미리 놓는다 */
(function () {
    'use strict';
    const D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const key = p => p[0] + ',' + p[1];
    /* 벽을 만날 때까지 곧장 간다. 문을 지나면 거기서 끝난다 */
    function slide(d, p, dir) {
        const path = [p.slice()];
        let [x, y] = p;
        for (; ;) {
            const nx = x + D[dir][0], ny = y + D[dir][1];
            if (nx < 0 || ny < 0 || nx >= d.C || ny >= d.R || d.wall.includes(nx + ',' + ny)) break;
            x = nx; y = ny; path.push([x, y]);
            if (x === d.out[0] && y === d.out[1]) break;
        }
        return path;
    }
    function best(d) {
        const seen = { [key(d.from)]: [] }, line = [d.from];
        while (line.length) {
            const p = line.shift();
            for (let i = 0; i < 4; i++) {
                const t = slide(d, p, i), q = t[t.length - 1];
                if (seen[key(q)]) continue;
                seen[key(q)] = seen[key(p)].concat(i);
                if (key(q) === key(d.out)) return seen[key(q)];
                line.push(q);
            }
        }
        return null;
    }
    const PLAN = [[5, 4, 2], [6, 4, 2], [6, 4, 3], [6, 5, 3], [6, 5, 3], [7, 5, 4], [7, 5, 4], [7, 5, 4], [7, 6, 5], [7, 6, 5], [8, 6, 5], [8, 6, 5], [8, 6, 6], [8, 6, 6], [8, 6, 6], [9, 6, 6], [9, 6, 7], [9, 6, 7], [9, 6, 7], [9, 6, 8]];

    Kit.start({
        id: 'A3', name: '미로 탈출',
        todo: '출구까지 가는 화살표를 미리 놓고 출발하세요.',
        sub: d => d.slots === d.best ? `이번에는 화살표 ${d.best}개로 나가야 해요.` : '로봇은 한 번 떠나면 벽에 부딪힐 때까지 날아가요.',
        go: '출발',
        ai: '자율주행차는 움직이기 전에 여러 길을 컴퓨터 안에서 먼저 달려 보고, 부딪히지 않는 길을 골라요.',
        help: (d, s, k) => [
            ['화살표를 누르면 빈칸에 차례로 들어가요. 로봇은 아직 움직이지 않아요.', k.tall ? [150, 540] : [858, geo(d, k).keys[2][1] + 40]],
            ['로봇은 벽이나 상자에 부딪힐 때까지 멈추지 않아요. 어디에서 멈출지 머릿속으로 그려 보세요.', spot(d, k, d.from)],
            ['놓은 화살표를 누르면 빠져요. 다 놓았으면 출발을 누르세요.', k.tall ? [60, 440] : [750, geo(d, k).slots[0][1] + 30]]
        ],
        slide, best,
        make(lv) {
            const [C, R, need] = PLAN[lv - 1];
            for (let n = 0; ; n++) {
                const q = icRng(`A3-${lv}-${n}`), cells = [];
                for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) cells.push([x, y]);
                const m = q.mix(cells), from = m[0], out = m[1];
                const d = { C, R, from, out, wall: m.slice(2, 2 + Math.round(C * R * (.14 + .006 * lv))).map(key) };
                const b = best(d);
                if (!b || b.length !== need) continue;
                if (Math.abs(from[0] - out[0]) + Math.abs(from[1] - out[1]) < 3) continue;
                d.best = need; d.slots = lv > 15 ? need : need + (lv > 8 ? 1 : 2);
                return d;
            }
        },
        init: () => ({ cmds: [], trail: null }),
        ready: s => s.cmds.length > 0,
        tap(a, s, d) {
            s.trail = null;
            if (a[0] === 'd' && s.cmds.length < d.slots) s.cmds.push(Number(a[1]));
            if (a[0] === 'x') s.cmds.splice(Number(a.slice(1)), 1);
        },
        draw(s, d, k) {
            const g = geo(d, k), A = Art, z = g.z, T = k.tall;
            let o = k.bg('#1b2450');
            [[40, 30, 3], [330, 12, 2], [700, 40, 3], [985, 30, 2], [12, 300, 3], [1010, 330, 3], [690, 560, 2], [20, 570, 2], [380, 300, 2], [-90, 120, 3], [-60, 420, 2], [1090, 160, 3], [1130, 480, 2]].forEach(q => { o += A.c(q[0], q[1], q[2], '#fff'); });
            /* 우주선 */
            const [gx, gy, gw, gh] = g.box;
            o += A.ink(A.r(gx - 12, gy - 12, gw + 24, gh + 24, 20, '#8795ab') + A.r(gx, gy, gw, gh, 4, '#dce6ef'), 4);
            for (let y = 0; y < d.R; y++) for (let x = 0; x < d.C; x++) {
                const [cx, cy] = spot(d, k, [x, y]);
                if (d.wall.includes(key([x, y]))) o += A.at(cx, cy, A.ink(A.r(-z / 2 + 2, -z / 2 + 2, z - 4, z - 4, 6, '#c98b52') + A.l(`M${-z / 2 + 10} ${-z / 2 + 10}L${z / 2 - 10} ${z / 2 - 10}M${z / 2 - 10} ${-z / 2 + 10}L${-z / 2 + 10} ${z / 2 - 10}`, 5, '#8a5630') + A.r(-z / 2 + 9, -z / 2 + 9, z - 18, z - 18, 3, 'none')));
                else if ((x + y) % 2) o += A.r(cx - z / 2, cy - z / 2, z, z, 0, '#cdd9e5');
            }
            const [ex, ey] = spot(d, k, d.out);
            o += A.at(ex, ey, A.ink(A.r(-38, -42, 76, 84, 10, '#2f8f4e') + A.r(-28, -32, 56, 74, 6, '#1b2450') + A.star(-10, -14, 6, '#fff', 'stroke="none"') + A.star(12, 2, 4, '#fff', 'stroke="none"')) + k.text(0, 26, '출구', { size: 22, fill: '#fff' }), z / 96);
            if (s.trail && s.trail.length > 1) o += `<path d="M${s.trail.map(p => spot(d, k, p).join(' ')).join('L')}" fill="none" stroke="#e2483d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="3 15"/>`;
            const at = s.trail && s.trail.length ? s.trail[s.trail.length - 1] : d.from, [rx, ry] = spot(d, k, at);
            if (s.trail && s.trail.length > 1) { const f = spot(d, k, d.from); o += A.c(f[0], f[1], 9, '#e2483d'); }
            o += `<g class="bot" transform="translate(${rx} ${ry})">${A.at(0, 0, A.robot({ c: A.P.orange, mood: k.won ? 'glad' : s.trail ? 'dizzy' : 'ok' }), z / 112)}</g>`;
            /* 화살표 칸 */
            g.slots.forEach(([x, y, w], i) => {
                const c = s.cmds[i], on = s.trail && i === s.step;
                if (c === undefined) o += A.r(x, y, w, w, 8, '#2b3770', 'stroke="#8ea0cf" stroke-width="3" stroke-dasharray="7 6"') + k.text(x + w / 2, y + w / 2, String(i + 1), { size: w * .36, fill: '#b9c6ea' });
                else o += `<g class="cmd${i}" data-tap="x${i}" aria-label="${i + 1}번 화살표 빼기">` + A.ink(A.r(x, y, w, w, 8, on ? '#ffb4a8' : '#ffe27a')) + arrow(x + w / 2, y + w / 2, w * .32, T ? flipDir(c) : c) + '</g>';
            });
            g.keys.forEach(([x, y, w, h], i) => { o += k.key(x, y, w, h, '', 'd' + (T ? flipDir(i) : i), { off: s.cmds.length >= d.slots, label: ['위로', '오른쪽으로', '아래로', '왼쪽으로'][i], art: arrow(x + w / 2, y + h / 2, 21, i) }); });
            return o;
        },
        async run(s, d, k) {
            const z = geo(d, k).z;
            s.trail = [d.from]; s.step = -1;
            k.redraw();
            let p = d.from;
            for (let i = 0; i < s.cmds.length; i++) {
                const path = slide(d, p, s.cmds[i]);
                s.step = i;
                if (path.length === 1) {
                    k.redraw();
                    const [x, y] = spot(d, k, p), v = k.tall ? D[flipDir(s.cmds[i])] : D[s.cmds[i]];
                    await k.tween(260, t => { const b = k.$('.bot'), m = Math.sin(t * Math.PI) * 10; if (b) b.setAttribute('transform', `translate(${x + v[0] * m} ${y + v[1] * m})`); });
                    return { ok: false, text: `${i + 1}번 화살표를 고쳐 보세요.`, marks: [{ x, y, r: z * .55, text: '이쪽은 바로 막혀 있어서 움직이지 못해요.' }] };
                }
                k.redraw();
                const a = spot(d, k, p), b = spot(d, k, path[path.length - 1]);
                await k.tween(120 * path.length, t => { const el = k.$('.bot'); if (el) el.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * t} ${a[1] + (b[1] - a[1]) * t})`); });
                p = path[path.length - 1];
                s.trail.push(p);
                k.redraw();
                if (key(p) === key(d.out)) { s.step = -1; return { ok: true, text: `화살표 ${i + 1}개로 나갔어요.`, ring: [...spot(d, k, p), z * .8] }; }
                await k.wait(140);
            }
            const [x, y] = spot(d, k, p);
            return { ok: false, text: s.cmds.length < d.slots ? '여기에서 이어 갈 화살표가 더 있어야 해요.' : '화살표를 다 썼는데 출구에 가지 못했어요.', marks: [{ x, y, r: z * .55, text: '로봇은 여기에 멈췄어요.' }] };
        }
    });

    /* 세워서 쓰는 화면에서는 가로와 세로를 바꿔 그린다 */
    function flipDir(i) { return [3, 2, 1, 0][i]; }
    function geo(d, k) {
        const T = k.tall, C = T ? d.R : d.C, R = T ? d.C : d.R;
        const w = T ? 358 : 650, h = T ? 372 : 556, z = Math.floor(Math.min(w / C, h / R));
        const gx = (T ? 195 : 352) - z * C / 2, gy = (T ? 200 : 298) - z * R / 2;
        const slots = [], n = d.slots, rows = Math.ceil(n / 4), y0 = 298 - (rows * 72 + 44 + 186) / 2, yk = y0 + rows * 72 + 44;
        if (T) { const q = Math.min(44, 366 / n - 4), x0 = 195 - (n * (q + 4) - 4) / 2; for (let i = 0; i < n; i++) slots.push([x0 + i * (q + 4), 450 - q / 2, q]); }
        else for (let i = 0; i < n; i++) slots.push([722 + (i % 4) * 72, y0 + Math.floor(i / 4) * 72, 64]);
        const keys = T ? [[12, 506, 86, 62], [292, 506, 86, 62], [105, 506, 86, 62], [199, 506, 86, 62]] : [[816, yk, 88, 88], [912, yk + 98, 88, 88], [816, yk + 98, 88, 88], [720, yk + 98, 88, 88]];
        return { z, box: [gx, gy, z * C, z * R], slots, keys };
    }
    function spot(d, k, p) {
        const g = geo(d, k), [x, y] = k.tall ? [p[1], p[0]] : p;
        return [g.box[0] + (x + .5) * g.z, g.box[1] + (y + .5) * g.z];
    }
    function arrow(x, y, q, dir) {
        return `<path transform="translate(${x} ${y}) rotate(${dir * 90})" d="M0 ${-q}L${q * .9} ${-q * .05}H${q * .36}V${q}H${-q * .36}V${-q * .05}H${-q * .9}Z" fill="#1d2a38"/>`;
    }
})();
