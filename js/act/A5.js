/* 최적 관점: 건물과 구름에 덜 가리는 자리를 찾아 별을 가장 많이 찍는다 */
(function () {
    'use strict';
    const INK = '#1d2a38', A = Art, NAME = ['가', '나', '다', '라', '마', '바', '사'];
    /* [자리 수, 별 수, 건물 수, 구름 수, 가장 좋은 자리와 그다음 자리의 차이, 망원경 수] */
    const PLAN = [[3, 5, 1, 0, 2, 1], [3, 6, 2, 0, 2, 1], [4, 6, 2, 0, 2, 1], [4, 7, 2, 1, 2, 1], [4, 8, 3, 0, 2, 1], [5, 8, 2, 1, 1, 1], [5, 9, 3, 1, 1, 1], [5, 9, 2, 2, 1, 1], [5, 10, 3, 2, 1, 1], [6, 10, 3, 1, 1, 1], [6, 11, 3, 2, 1, 1], [6, 12, 4, 2, 1, 1], [7, 13, 4, 2, 1, 1], [7, 14, 4, 2, 1, 1],
    [5, 8, 3, 1, 0, 2], [5, 9, 3, 1, 0, 2], [6, 10, 3, 2, 0, 2], [6, 11, 4, 1, 0, 2], [7, 12, 4, 2, 0, 2], [7, 13, 4, 2, 0, 2]];
    const SIZE = { wide: { W: 1024, ground: 486, top: 34, low: 190, eye: 58, bw: [66, 120], bh: [90, 215], cw: [52, 82], cy: [205, 285] }, tall: { W: 390, ground: 500, top: 30, low: 190, eye: 44, bw: [34, 56], bh: [90, 210], cw: [26, 42], cy: [212, 290] } };

    /* 선분이 네모나 타원을 지나는지. 지나면 처음 부딪히는 곳의 비율(0~1)을 준다 */
    function hit(a, b, o, grow) {
        const dx = b[0] - a[0], dy = b[1] - a[1];
        if (o.t === 'b') {
            let t0 = 0, t1 = 1;
            for (const [p, q] of [[-dx, a[0] - (o.x - grow)], [dx, o.x + o.w + grow - a[0]], [-dy, a[1] - (o.y - grow)], [dy, o.y + o.h + grow - a[1]]]) {
                if (Math.abs(p) < 1e-9) { if (q < 0) return null; continue; }
                const r = q / p;
                if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r);
            }
            return t0 < t1 ? t0 : null;
        }
        const rx = o.w + grow, ry = o.h + grow, ux = (a[0] - o.x) / rx, uy = (a[1] - o.y) / ry, vx = dx / rx, vy = dy / ry;
        const q = vx * vx + vy * vy, w = ux * vx + uy * vy, e = ux * ux + uy * uy - 1, z = w * w - q * e;
        if (z <= 0) return null;
        const t = (-w - Math.sqrt(z)) / q;
        return t > 0 && t < 1 ? t : null;
    }
    function build(lv, view) {
        const [n, m, nb, nc, gap, two] = PLAN[lv - 1], G = SIZE[view], W = G.W, big = view === 'wide';
        for (let t = 0; t < 3000; t++) {
            const q = icRng(`A5-${lv}-${view}-${t}`), step = (W - (big ? 120 : 52)) / (n - 1 || 1), eye = G.ground - G.eye;
            const spots = Array.from({ length: n }, (_, i) => [Math.round((big ? 60 : 26) + i * step), eye]);
            const block = [];
            /* 건물은 자리와 자리 사이에 선다 */
            q.take(Array.from({ length: n - 1 }, (_, i) => i), Math.min(nb, n - 1)).forEach(i => {
                const room = step - (big ? 78 : 42), w = Math.min(room, q.int(G.bw[0], G.bw[1])), h = q.int(G.bh[0], G.bh[1]), x = spots[i][0] + step / 2 - w / 2 + q.int(-8, 8);
                if (w > 20) block.push({ t: 'b', x: Math.round(x), y: G.ground - h, w: Math.round(w), h, k: q.int(0, 3) });
            });
            for (let i = 0; i < nc; i++) block.push({ t: 'c', x: q.int(50, W - 50), y: q.int(G.cy[0], G.cy[1]), w: q.int(G.cw[0], G.cw[1]), h: big ? 26 : 17 });
            if (block.some((a, i) => block.some((b, j) => j > i && (a.t === 'c' || b.t === 'c') && near(a, b, big ? 26 : 12)))) continue;
            /* 아슬아슬하게 스치는 별은 빼고, 자리마다 보이는지 뚜렷한 별만 모은 다음 그 가운데서 고른다 */
            const pool = [];
            for (let i = 0; i < 90; i++) {
                const p = [q.int(big ? 40 : 22, W - (big ? 40 : 22)), q.int(G.top, G.low)], row = [];
                if (p[0] > W - (big ? 130 : 84) && p[1] < (big ? 110 : 84)) continue;
                if (block.some(o => o.t === 'c' && near(o, { t: 'c', x: p[0], y: p[1], w: 1, h: 1 }, big ? 24 : 15))) continue;
                if (spots.every(a => { let best = null; for (let x = 0; x < block.length; x++) { const o = block[x]; if ((hit(a, p, o, big ? 5 : 3) === null) !== (hit(a, p, o, big ? -5 : -3) === null)) return false; const z = hit(a, p, o, 0); if (z !== null && (!best || z < best[0])) best = [z, x]; } row.push(best); return true; })) pool.push([p, row]);
            }
            let good = null;
            for (let u = 0; u < 60 && !good; u++) {
                const set = [];
                for (const c of q.mix(pool)) { if (set.length < m && set.every(e => Math.hypot(e[0][0] - c[0][0], e[0][1] - c[0][1]) > (big ? 62 : 40))) set.push(c); }
                if (set.length < m) break;
                const see = spots.map((_, i) => set.map(c => c[1][i])), count = see.map(r => r.filter(v => !v).length);
                if (two === 1) {
                    const r = count.slice().sort((x, y) => y - x);
                    if (r[0] - r[1] < gap || r[0] - r[n - 1] < 2 || r[1] === r[n - 1] && n > 3 || gap === 1 && r[0] - r[1] > 2) continue;
                    /* 늘 가운데나 끝이 답이 되지 않게 단계마다 자리를 옮긴다 */
                    if (count.indexOf(r[0]) !== (lv * 2 + (big ? 0 : 1)) % n) continue;
                } else {
                    let pairs = 0;
                    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (set.every((_, x) => !see[i][x] || !see[j][x])) pairs++;
                    if (pairs !== 1 || Math.max(...count) > m - 2) continue;
                }
                good = { stars: set.map(c => c[0]), see, count };
            }
            if (!good) continue;
            const { stars, see, count } = good;
            return { spots, block, stars, see, count };
        }
        throw new Error('A5 ' + lv + view);
    }
    function near(a, b, pad) {
        const box = o => o.t === 'b' ? [o.x, o.y, o.x + o.w, o.y + o.h] : [o.x - o.w, o.y - o.h, o.x + o.w, o.y + o.h], p = box(a), q = box(b);
        return p[0] - pad < q[2] && q[0] - pad < p[2] && p[1] - pad < q[3] && q[1] - pad < p[3];
    }
    const scene = (d, k) => k.tall ? d.tall : d.wide;
    const seen = (v, on) => v.stars.filter((_, j) => on.some(i => !v.see[i][j])).length;
    const WALL = ['#b9605a', '#5e7fb0', '#c79a5b', '#6f8f7a'];

    Kit.start({
        id: 'A5', name: '별 사진 찍기', go: '찍기', scene,
        todo: d => d.n === 1 ? '별이 가장 많이 보이는 자리에 망원경을 놓으세요.' : '망원경 두 대로 모든 별을 찍을 수 있는 자리를 찾으세요.',
        sub: (d, s) => s.on.length ? '하늘에 손가락을 대고 끌면 망원경에서 보는 쪽으로 줄이 생겨요.' : `별은 모두 ${d.m}개예요.`,
        ai: 'AI 로봇은 카메라를 둘 수 있는 자리마다 무엇이 보이는지 계산해 보고 가장 많이 보이는 자리를 골라요.',
        help: (d, s, k) => { const v = scene(d, k), b = v.block[0]; return [['망원경을 놓을 자리를 누르세요.', [v.spots[0][0], v.spots[0][1] + 20]], ['망원경과 별 사이에 건물이나 구름이 있으면 그 별은 사진에 안 나와요.', [b.x + (b.t === 'b' ? b.w / 2 : 0), b.y + 20]], ['하늘에 손가락을 대고 끌면 줄이 생겨요. 줄이 건물을 지나는지 확인해 보세요.', v.stars[0]]]; },
        make: lv => ({ wide: build(lv, 'wide'), tall: build(lv, 'tall'), n: PLAN[lv - 1][5], m: PLAN[lv - 1][1] }),
        init: () => ({ on: [], shot: false, tried: {} }),
        ready: (s, d) => s.on.length === d.n,
        tap(a, s, d) {
            const i = Number(a);
            s.shot = false;
            if (s.on.includes(i)) s.on = s.on.filter(v => v !== i);
            else s.on = s.on.concat(i).slice(-d.n);
        },
        press(p, s, d, k) { this.move(p, s, d, k); },
        move(p, s, d, k) { const v = scene(d, k), el = k.$('.aim'); if (el && !s.shot) el.setAttribute('d', s.on.map(i => `M${v.spots[i][0]} ${v.spots[i][1]}L${p.x} ${Math.min(p.y, v.spots[i][1])}`).join('')); },
        release() { },
        draw(s, d, k) {
            const v = scene(d, k), T = k.tall, G = T ? SIZE.tall : SIZE.wide, W = k.W, q = icRng('A5-sky'), z = T ? .62 : 1;
            let o = k.bg('#1a2150');
            for (let i = 0; i < 40; i++) o += A.c(q.int(0, W), q.int(0, 330), 1.500, '#8f9ad0');
            o += A.ink(A.c(W - (T ? 42 : 66), T ? 42 : 56, T ? 25 : 38, '#ffe9a8'), 3) + [[-10, -8, 6], [9, 7, 8], [-7, 14, 4]].map(p => A.c(W - (T ? 42 : 66) + p[0] * z, (T ? 42 : 56) + p[1] * z, p[2] * z, '#e8cb7d')).join('');
            o += A.p(`M-1500 ${G.ground - 20}C${W * .1} ${G.ground - 120} ${W * .3} ${G.ground - 130} ${W * .45} ${G.ground - 40}C${W * .6} ${G.ground - 110} ${W * .85} ${G.ground - 130} ${W + 1500} ${G.ground - 30}V1500H-1500Z`, '#27306b') + A.r(-1500, G.ground, 4000, 1000, 0, '#3f6b52') + A.l(`M-1500 ${G.ground}H2500`, 4);
            /* 찍은 결과를 선으로 보여 준다 */
            let line = '';
            if (s.shot) s.on.forEach(i => v.stars.forEach((b, j) => { const a = v.spots[i], h = v.see[i][j]; if (!h) line += A.l(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, T ? 2.500 : 3.500, '#ffe27a'); else { const e = [a[0] + (b[0] - a[0]) * h[0], a[1] + (b[1] - a[1]) * h[0]]; line += `<path d="M${a[0]} ${a[1]}L${e[0].toFixed(1)} ${e[1].toFixed(1)}" stroke="#ff9a8d" stroke-width="${T ? 2.500 : 3.500}" stroke-dasharray="7 7" fill="none"/>`; } }));
            v.block.forEach(b => {
                if (b.t === 'c') { const u = b.w / 60, y = b.h / 26; o += `<g transform="translate(${b.x} ${b.y}) scale(${u} ${y})">${A.p('M-46 22C-66 20-62-6-42-6C-40-24-12-30-2-16C12-28 42-20 40-4C62-6 64 22 46 22Z', '#c3cde6', `stroke="${INK}" stroke-width="${3 / Math.min(u, y)}"`)}</g>`; return; }
                const c = WALL[b.k], cols = Math.max(2, Math.floor((b.w - 10) / (T ? 15 : 24))), rows = Math.floor((b.h - 16) / (T ? 24 : 34)), cw = (b.w - 10) / cols, rh = (b.h - 14) / Math.max(1, rows);
                o += A.ink(A.r(b.x, b.y, b.w, b.h, 2, c), 3);
                for (let r = 0; r < rows; r++) for (let x = 0; x < cols; x++) o += A.r(b.x + 5 + x * cw + cw * .2, b.y + 9 + r * rh + rh * .12, cw * .6, rh * .56, 1, (r * 3 + x * 5 + b.k) % 4 ? '#2b3350' : '#ffe08a', `stroke="${INK}" stroke-width="1.500"`);
            });
            o += line + `<path class="aim" fill="none" stroke="#fff" stroke-width="${T ? 2.500 : 3.500}" stroke-dasharray="3 9" stroke-linecap="round"/>`;
            v.stars.forEach((p, j) => { const lit = s.shot && s.on.some(i => !v.see[i][j]), r = T ? 12 : d.m < 9 ? 22 : 18; o += (lit ? A.c(p[0], p[1], r + 7, 'rgba(255,226,122,.35)') : '') + A.ink(A.star(p[0], p[1], r, s.shot && !lit ? '#8f97c4' : '#ffd23c'), T ? 2 : 2.500); });
            v.spots.forEach((p, i) => {
                const on = s.on.includes(i), y = G.ground, w = T ? 46 : 74;
                o += `<g data-tap="${i}" aria-label="${NAME[i]} 자리">` + A.r(p[0] - w / 2, p[1] - 22, w, G.eye + 84, 8, 'rgba(0,0,0,.001)') + A.ink(A.e(p[0], y + 7, w / 2, T ? 8 : 11, on ? '#ffe27a' : '#9db8a4'), 3) + (on ? A.at(p[0], p[1], scope(), z) : '') +
                    A.ink(A.r(p[0] - (T ? 20 : 26), y + (T ? 20 : 24), T ? 40 : 52, T ? 30 : 38, 7, on ? '#ffe27a' : '#fff'), 3) + k.text(p[0], y + (T ? 35 : 43), NAME[i], { size: T ? 18 : 24 }) + '</g>';
                if (s.tried[i] !== undefined && d.n === 1) o += k.text(p[0], y + (T ? 68 : 84), `${s.tried[i]}개`, { size: T ? 15 : 20, fill: '#fff' });
            });
            return o;
        },
        check(s, d, k) {
            const v = scene(d, k), got = seen(v, s.on), best = d.n === 1 ? Math.max(...v.count) : d.m;
            s.shot = true;
            s.on.forEach(i => { s.tried[i] = v.count[i]; });
            if (got === best) return { ok: true, text: d.n === 1 ? `${NAME[s.on[0]]} 자리에서는 별이 ${got}개 보여요. 가장 많이 보이는 자리예요.` : `${s.on.slice().sort().map(i => NAME[i]).join(', ')} 자리에서 별 ${got}개를 모두 찍었어요.` };
            const off = v.stars.map((_, j) => j).filter(j => s.on.every(i => v.see[i][j])), b = v.block[v.see[s.on[0]][off[0]][1]];
            return {
                ok: false, text: d.n === 1 ? `여기서는 별이 ${got}개 보여요. 더 많이 보이는 자리가 있어요.` : `별 ${d.m}개 가운데 ${got}개만 찍혔어요.`,
                marks: off.map((j, i) => ({ x: v.stars[j][0], y: v.stars[j][1], r: k.tall ? 17 : 27, text: i ? '' : `${b.t === 'b' ? '건물' : '구름'}에 가려서 안 보여요.` }))
            };
        }
    });
    /* 오른쪽 위를 보는 망원경. (0, 0)이 눈을 대는 높이다 */
    function scope() { return A.ink(A.l('M0 4L-17 58M0 4L17 58M0 4V58', 9) + A.l('M0 4L-17 58M0 4L17 58M0 4V58', 4, '#aab4c0') + `<g transform="rotate(-52)">${A.r(-24, -9, 46, 18, 4, '#e2483d')}${A.r(20, -12, 16, 24, 4, '#fff')}${A.r(-33, -6, 10, 12, 2, '#23395b')}</g>` + A.c(0, 4, 6, '#ffcd3c'), 3); }
})();
