/* 연결 무결성: 밤 마을에서 끊어진 전선을 돌려 모든 집에 불을 켠다 */
(function () {
    'use strict';
    const D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const PLAN = [[3, 2, 2], [3, 3, 3], [4, 3, 3], [4, 3, 4], [4, 3, 4], [5, 3, 4], [5, 4, 5], [5, 4, 5], [4, 3, 4], [5, 3, 5], [5, 4, 5], [5, 4, 6], [6, 4, 6], [6, 4, 7], [6, 4, 7], [7, 4, 7], [7, 5, 8], [7, 5, 9], [7, 5, 10], [7, 5, 11]];
    const open = (d, s, i) => d.wire[i].map(v => (v + s.turn[i]) % 4);
    /* 발전소에서 전기가 가는 칸 */
    function power(d, s) {
        const on = { [d.src]: true }, line = [d.src];
        while (line.length) {
            const i = line.pop(), x = i % d.C, y = Math.floor(i / d.C);
            open(d, s, i).forEach(v => {
                const nx = x + D[v][0], ny = y + D[v][1], j = ny * d.C + nx;
                if (nx < 0 || ny < 0 || nx >= d.C || ny >= d.R || on[j] || !d.wire[j]) return;
                if (open(d, s, j).includes((v + 2) % 4)) { on[j] = true; line.push(j); }
            });
        }
        return on;
    }
    const geo = (d, k) => {
        const T = k.tall, C = T ? d.R : d.C, R = T ? d.C : d.R, z = Math.floor(Math.min((T ? 378 : 1000) / C, 580 / R, T ? 187 : 250));
        return { z, x: k.W / 2 - z * C / 2, y: k.H / 2 - z * R / 2 };
    };
    const spot = (d, k, i) => { const g = geo(d, k), x = i % d.C, y = Math.floor(i / d.C), [a, b] = k.tall ? [y, x] : [x, y]; return [g.x + (a + .5) * g.z, g.y + (b + .5) * g.z]; };

    Kit.start({
        id: 'D4', name: '집 전선 잇기',
        todo: '전선 칸을 눌러 돌려서 모든 집에 전기를 보내세요.',
        sub: d => d.live ? '' : '이번 마을은 확인을 눌러야 불이 들어와요. 전선을 눈으로 따라가 보세요.',
        ai: '전기 회사의 AI는 마을마다 들어온 전기의 양을 살피다가 끊어진 곳이 생기면 그 자리를 바로 찾아 알려요.',
        help: (d, s, k) => [
            ['전선 칸을 누를 때마다 전선이 한 번씩 돌아가요.', spot(d, k, d.wire.findIndex((w, i) => w && w.length > 1 && i !== d.src))],
            ['노란 번개가 있는 곳이 발전소예요. 여기에서 모든 집까지 전선이 이어져야 해요.', spot(d, k, d.src)]
        ],
        power,
        make(lv) {
            const [C, R, homes] = PLAN[lv - 1];
            for (let n = 0; ; n++) {
                const q = icRng(`D4-${lv}-${n}`), N = C * R, wire = Array.from({ length: N }, () => []);
                const src = q.int(0, N - 1), used = [src];
                /* 발전소에서 가지를 뻗어 나무를 만들고 끝마다 집을 둔다 */
                for (let t = 0; t < 400; t++) {
                    const i = q.pick(used), v = q.int(0, 3), x = i % C + D[v][0], y = Math.floor(i / C) + D[v][1], j = y * C + x;
                    if (x < 0 || y < 0 || x >= C || y >= R || used.includes(j) || wire[i].length > 2) continue;
                    wire[i].push(v); wire[j].push((v + 2) % 4); used.push(j);
                    const ends = used.filter(a => a !== src && wire[a].length === 1).length;
                    if (ends === homes && used.length >= N * .72) break;
                }
                const ends = used.filter(a => a !== src && wire[a].length === 1);
                if (ends.length !== homes || used.length < N * .72 || ends.some(a => wire[src].length === 1 && used.length < 3)) continue;
                const d = { C, R, src, homes: ends, wire: wire.map(w => w.length ? w : null), live: lv < 9, turn: wire.map(w => w.length === 2 && (w[0] + w[1]) % 2 === 0 ? q.int(0, 1) : q.int(0, 3)) };
                const on = power(d, { turn: d.turn });
                if (ends.filter(a => on[a]).length > homes / 3) continue;
                return d;
            }
        },
        init: d => ({ turn: d.turn.slice(), show: false }),
        tap(a, s) { s.turn[Number(a)]++; s.show = false; },
        auto: (s, d) => d.live && d.homes.every(h => power(d, s)[h]),
        draw(s, d, k) {
            const A = Art, g = geo(d, k), z = g.z, u = z / 120, T = k.tall, lit = d.live || s.show || k.won ? power(d, s) : { [d.src]: true };
            let o = k.bg('#22305c');
            for (let i = 0; i < d.C * d.R; i++) {
                const [x, y] = spot(d, k, i), on = lit[i], w = d.wire[i], h = z / 2;
                o += A.r(x - h + 3, y - h + 3, z - 6, z - 6, 12 * u, w ? on ? '#47609b' : '#35477d' : '#2a3b56');
                if (!w) { const q = (i * 7 + d.C) % 3; o += A.at(x, y, q === 0 ? A.pine('#2c6a63') : q === 1 ? A.tree('#2f6f5c') : A.at(-24, 12, A.tree('#2f6f5c'), .6) + A.at(24, 4, A.pine('#2c6a63'), .7), u * .82); continue; }
                const dirs = w.map(v => { const a = (v + s.turn[i]) % 4; return T ? [3, 2, 1, 0][a] : a; });
                const line = dirs.map(v => `M0 0L${D[v][0] * (h - 3)} ${D[v][1] * (h - 3)}`).join('');
                let art = A.l(line, 20 * u, '#131c3a') + A.l(line, 10 * u, on ? '#ffd23f' : '#8795b5');
                if (i === d.src) art += A.at(0, 0, A.ink(A.r(-34, -34, 68, 68, 12, '#f08a24', 'stroke-width="4"') + A.p('M6-28L-18 6H-3L-8 28L18-8H3Z', '#ffe27a')), u);
                else if (d.homes.includes(i)) art += (on ? A.c(0, 0, 46 * u, '#ffe9a3', 'opacity=".55"') : '') + A.at(0, -2 * u, A.house({ lit: !!on, wall: on ? '#fff3d6' : '#9aa6bd', roof: on ? ['#e2483d', '#3b8bdb', '#2f8f4e', '#8a4fbf'][d.homes.indexOf(i) % 4] : '#5b688a', door: on ? '#8a5630' : '#4a5474' }), .84 * u);
                else art += A.c(0, 0, 9 * u, '#131c3a') + A.c(0, 0, 5 * u, on ? '#ffd23f' : '#8795b5');
                o += `<g data-tap="${i}" transform="translate(${x} ${y})" aria-label="${i === d.src ? '발전소' : d.homes.includes(i) ? '집' : '전선'} ${on ? '불 켜짐' : ''}">${A.r(-h + 3, -h + 3, z - 6, z - 6, 12 * u, 'transparent')}<g stroke-linecap="round">${art}</g></g>`;
            }
            return o;
        },
        check(s, d, k) {
            const on = power(d, s), dark = d.homes.filter(h => !on[h]), z = geo(d, k).z;
            s.show = true;
            if (!dark.length) return { ok: true, text: `집 ${d.homes.length}채에 모두 불이 켜졌어요.` };
            return { ok: false, text: `아직 어두운 집이 ${dark.length}채 있어요. 전선이 어디에서 끊겼는지 보세요.`, marks: dark.map((h, i) => { const [x, y] = spot(d, k, h); return { x, y, r: z * .46, text: i ? '' : '이 집까지 전기가 오지 않아요.' }; }) };
        }
    });
})();
