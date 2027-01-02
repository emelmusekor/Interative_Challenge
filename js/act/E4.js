/* 결과 예측: 구슬이 지나갈 때마다 방향이 바뀌는 갈림판에서 구슬이 어디로 나올지 먼저 맞힌다 */
(function () {
    'use strict';
    const INK = '#1d2a38';
    /* [갈림판 줄 수, 구슬 수, 통마다 세기(1) 또는 마지막 구슬만(0)] */
    const PLAN = [[1, 2, 0], [2, 1, 0], [2, 2, 0], [2, 3, 0], [3, 2, 0], [3, 3, 0], [3, 4, 0], [2, 3, 1], [2, 5, 1], [3, 3, 1], [3, 4, 1], [3, 5, 1], [3, 6, 1], [4, 3, 0], [4, 5, 0], [4, 4, 1], [4, 5, 1], [4, 6, 1], [4, 7, 1], [4, 8, 1]];
    const id = (r, c) => r * (r + 1) / 2 + c;
    /* 구슬 하나가 지나는 길. 지나간 갈림판은 반대쪽으로 넘어간다 */
    function fall(rows, dir) {
        let c = 0; const path = [];
        for (let r = 0; r < rows; r++) { const i = id(r, c); path.push([r, c, dir[i]]); c += dir[i]; dir[i] = 1 - dir[i]; }
        return { path, bin: c };
    }
    function result(d, v) {
        const dir = d.sets[v].slice(), bins = Array(d.rows + 1).fill(0);
        let last = 0;
        for (let i = 0; i < d.n; i++) { last = fall(d.rows, dir).bin; bins[last]++; }
        return { bins, last };
    }
    const sum = a => a.reduce((x, y) => x + y, 0);

    Kit.start({
        id: 'E4', name: '구슬 갈림판',
        todo: (d, s) => s.end ? '새 갈림판으로 다시 해 보세요.' : d.each ? `구슬 ${d.n}개를 모두 떨어뜨리면 통마다 몇 개씩 들어갈까요?` : d.n === 1 ? '구슬을 떨어뜨리면 어느 통에 들어갈까요?' : `구슬 ${d.n}개를 차례로 떨어뜨리면 마지막 구슬은 어느 통에 들어갈까요?`,
        sub: (d, s) => s.end ? '' : d.each ? `예상한 구슬 ${sum(s.guess)}개` : '갈림판은 구슬이 지나갈 때마다 반대쪽으로 넘어가요.',
        go: (d, s) => s.end ? '다시' : '떨어뜨리기',
        ai: '날씨를 예보하는 AI는 지금 날씨로 조금 뒤를 계산하고, 그 결과로 다시 그다음을 계산해요.',
        help: (d, s, k) => [
            ['구슬은 갈림판의 화살표 쪽으로 떨어져요. 구슬이 지나가면 화살표가 반대쪽으로 넘어가요.', sw(d, k, 0, 0)],
            d.each ? ['통을 누르면 예상한 구슬이 하나씩 들어가요. 빼려면 아래 단추를 누르세요.', bin(d, k, 0).slice(0, 2)] : ['구슬이 들어갈 통을 눌러 고르고 떨어뜨리기를 누르세요.', bin(d, k, 1).slice(0, 2)]
        ],
        result,
        make(lv) {
            const [rows, n, each] = PLAN[lv - 1], sets = [];
            for (let t = 0; sets.length < 4; t++) {
                const q = icRng(`E4-${lv}-${t}`), a = Array.from({ length: rows * (rows + 1) / 2 }, () => q.int(0, 1)), r = result({ rows, n, sets: [a] }, 0);
                if (t < 400 && sets.some(b => b.join() === a.join()) && rows > 1) continue;
                if (t < 400 && sets.length && rows > 1) { const p = result({ rows, n, sets }, sets.length - 1); if (each ? p.bins.join() === r.bins.join() : p.last === r.last) continue; }
                if (rows === 1 && sets.length && sets[sets.length - 1].join() === a.join()) continue;
                sets.push(a);
            }
            return { rows, n, each, sets };
        },
        init: d => ({ v: 0, guess: Array(d.rows + 1).fill(0), end: null, live: null }),
        ready: (s, d) => s.end || sum(s.guess) === (d.each ? d.n : 1),
        tap(a, s, d) {
            if (s.end) { again(s, d); return; }
            const i = Number(a.slice(1));
            if (a[0] === '-') s.guess[i] = Math.max(0, s.guess[i] - 1);
            else if (!d.each) s.guess = s.guess.map((_, j) => j === i ? 1 : 0);
            else if (sum(s.guess) < d.n) s.guess[i]++;
        },
        draw(s, d, k) {
            const A = Art, T = k.tall, g = geo(d, k), dir = s.live ? s.live.dir : s.end ? s.end.dir : d.sets[s.v], got = s.live ? s.live.bins : s.end ? s.end.bins : null;
            let o = k.bg('#f3d9a4');
            /* 나무판 */
            const top = sw(d, k, 0, 0), lb = bin(d, k, 0), rb = bin(d, k, d.rows), edge = T ? 8 : 26;
            o += A.ink(A.p(`M${top[0] - g.q * 2.2} ${top[1] - g.q * (T ? 2.6 : 2.1)}H${top[0] + g.q * 2.2}L${rb[0] + g.bw / 2 + edge} ${lb[1] - g.bh / 2 - 4}V${g.floor}H${lb[0] - g.bw / 2 - edge}V${lb[1] - g.bh / 2 - 4}Z`, '#c98b52'), 4);
            let tube = `M${top[0]} ${top[1] - g.q * 1.9}V${top[1]}`;
            for (let r = 0; r < d.rows; r++) for (let c = 0; c <= r; c++) { const a = sw(d, k, r, c); [0, 1].forEach(t => { const b = r + 1 < d.rows ? sw(d, k, r + 1, c + t) : [bin(d, k, c + t)[0], lb[1] - g.bh / 2 + 6]; tube += `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`; }); }
            o += A.l(tube, g.q * .95, INK) + A.l(tube, g.q * .95 - 7, '#f9ead0');
            for (let r = 0; r < d.rows; r++) for (let c = 0; c <= r; c++) {
                const [x, y] = sw(d, k, r, c), right = dir[id(r, c)];
                o += A.at(x, y, A.ink(A.c(0, 0, 40, right ? '#f08a24' : '#3b8bdb', 'stroke-width="4"') + `<path transform="rotate(${right ? 48 : 132}) translate(3 0)" d="M28 0L2-22V-9H-26V9H2V22Z" fill="#fff"/>`), g.q / 44);
            }
            /* 통 */
            for (let i = 0; i <= d.rows; i++) {
                const [x, y] = bin(d, k, i), w = g.bw, h = g.bh, pick = s.guess[i] > 0, n = got ? got[i] : 0;
                o += `<g data-tap="+${i}" aria-label="${i + 1}번 통">` + A.ink(A.p(`M${x - w / 2} ${y - h / 2}H${x + w / 2}L${x + w / 2 - 7} ${y + h / 2}H${x - w / 2 + 7}Z`, pick ? '#ffe27a' : '#fff6df', `stroke-width="${pick ? 5 : 3}"`));
                const show = d.each ? s.guess[i] : 0, r = g.r, per = Math.max(2, Math.floor((w - 16) / (r * 2 + 1)));
                if (got) for (let j = 0; j < n; j++) o += ball(x + (j % per - (Math.min(n, per) - 1) / 2) * (r * 2 + 1), y + h / 2 - r - 5 - Math.floor(j / per) * (r * 2 + 1), r, s.end || s.live ? s.live && s.live.list[i][j] || s.end && s.end.list[i][j] : '');
                else if (d.each) o += k.text(x, y, String(show), { size: h * .52, fill: show ? INK : '#b59a6a' });
                else if (pick) o += A.at(x, y, A.flag('#e2483d'), h / 118);
                o += '</g>';
                if (d.each && !got) o += k.key(x - g.mw / 2, g.minus, g.mw, 44, '빼기', '-' + i, { size: T ? 16 : 18, off: !s.guess[i], label: `${i + 1}번 통에서 빼기` });
                if (got && d.each) o += k.text(x, g.minus + 22, `예상 ${s.guess[i]}`, { size: T ? 15 : 20 });
                if (got && !d.each && pick) o += k.text(x, g.minus + 22, '예상한 통', { size: T ? 14 : 20 });
            }
            /* 기다리는 구슬 */
            const left = s.live ? d.n - s.live.i - 1 : s.end ? 0 : d.n;
            const wait = j => T ? [top[0] + 62 + (j % 4) * 31, 22 + Math.floor(j / 4) * 40] : [top[0] + 142 + j * 44, 36];
            for (let j = 0; j < (T ? Math.ceil(d.n / 4) : 1); j++) { const a = wait(j * 4), b = T ? 18 : 24, n = T ? Math.min(4, d.n - j * 4) : d.n; o += A.ink(A.r(a[0] - b, a[1] + b - 6, n * (T ? 31 : 44) + 6, T ? 7 : 10, 3, '#a5673f')); }
            for (let j = 0; j < left; j++) { const m = d.n - left + j, [x, y] = wait(j); o += ball(x, y, T ? 14 : 19, m + 1, m === d.n - 1); }
            if (s.live) o += `<g class="ball" transform="translate(${s.live.p[0]} ${s.live.p[1]})">${ball(0, 0, T ? 14 : 19, s.live.i + 1, s.live.i === d.n - 1)}</g>`;
            return o;
        },
        async run(s, d, k) {
            if (s.end) { again(s, d); return { again: true }; }
            const g = geo(d, k), top = sw(d, k, 0, 0), L = s.live = { dir: d.sets[s.v].slice(), bins: Array(d.rows + 1).fill(0), list: Array.from({ length: d.rows + 1 }, () => []), i: 0, p: [top[0], top[1] - g.q * 1.9] };
            let last = 0;
            for (let i = 0; i < d.n; i++) {
                L.i = i; L.p = [top[0], top[1] - g.q * 1.9]; k.redraw();
                const before = L.dir.slice(), f = fall(d.rows, before), pts = [L.p].concat(f.path.map(p => sw(d, k, p[0], p[1])), [bin(d, k, f.bin).slice(0, 2)]);
                for (let j = 1; j < pts.length; j++) {
                    const a = pts[j - 1], b = pts[j];
                    await k.tween(d.n > 5 ? 130 : 200, t => { const el = k.$('.ball'); if (el) el.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * t} ${a[1] + (b[1] - a[1]) * t})`); });
                    if (j > 1) { const p = f.path[j - 2], n = id(p[0], p[1]); L.dir[n] = 1 - p[2]; }
                    L.p = b;
                    if (j > 1 && j < pts.length) k.redraw();
                }
                L.bins[f.bin]++; L.list[f.bin].push(i + 1); last = f.bin;
            }
            const end = { dir: L.dir, bins: L.bins, list: L.list };
            s.live = null; s.end = end;
            if (d.each ? s.guess.join() === end.bins.join() : s.guess[last]) return { ok: true, text: d.each ? '통마다 예상한 만큼 들어갔어요.' : '예상한 통에 들어갔어요.' };
            const marks = d.each ? s.guess.map((v, i) => [v, i]).filter(x => x[0] !== end.bins[x[1]]).map(([v, i], n) => { const b = bin(d, k, i); return { x: b[0], y: b[1], w: g.bw + 8, h: g.bh + 8, text: n ? '' : `${v}개라고 예상했는데 ${end.bins[i] ? end.bins[i] + '개가 들어왔어요' : '하나도 안 들어왔어요'}.` }; })
                : [Object.assign({}, (b => ({ x: b[0], y: b[1], w: g.bw + 8, h: g.bh + 8 }))(bin(d, k, s.guess.indexOf(1))), { text: d.n === 1 ? '구슬은 이 통으로 오지 않았어요.' : `마지막 ${d.n}번 구슬은 이 통으로 오지 않았어요.` })];
            return { ok: false, text: '예상과 달라요. 앞 구슬이 갈림판을 어떻게 바꿨는지 생각해 보세요.', marks };
        }
    });
    function again(s, d) { s.v = (s.v + 1) % d.sets.length; s.end = null; s.live = null; s.guess = Array(d.rows + 1).fill(0); }

    function ball(x, y, r, n, last) { return Art.c(x, y, r, last ? '#ffcd3c' : '#e2483d', `stroke="${INK}" stroke-width="2.500"`) + Art.c(x - r * .35, y - r * .4, r * .2, '#fff') + (n ? `<text x="${x}" y="${y + r * .42}" font-size="${r * 1.15}" text-anchor="middle" fill="${last ? INK : '#fff'}">${n}</text>` : ''); }
    function geo(d, k) {
        const T = k.tall, n = d.rows + 1, dx = T ? Math.min(118, 374 / n) : [0, 0, 340, 262, 200, 170][n], extra = d.each ? 50 : 50;
        const bh = T ? 92 : 104, floor = T ? 586 : 590, minus = floor - extra - 4, by = minus - 10 - bh / 2, y0 = T ? 118 : 92, dy = (by - bh / 2 - y0) / d.rows;
        return { dx, dy, y0, by, bh, bw: dx - (T ? 8 : 18), q: T ? Math.min(26, dx * .3) : Math.min(44, dy * .4), r: T ? 14 : 19, floor, minus, mw: Math.min(dx - 12, 84) };
    }
    function sw(d, k, r, c) { const g = geo(d, k); return [k.W / 2 + (c - r / 2) * g.dx, g.y0 + r * g.dy]; }
    function bin(d, k, i) { const g = geo(d, k); return [k.W / 2 + (i - d.rows / 2) * g.dx, g.by]; }
})();
