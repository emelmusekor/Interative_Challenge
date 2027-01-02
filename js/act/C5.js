/* 데이터 압축: 구슬 줄을 알맞은 자리에서 나누어 가장 적은 칸으로 줄여 쓴다 */
(function () {
    'use strict';
    const INK = '#1d2a38', A = Art, { p, c, e, r, l } = Art;
    /* 모양과 색이 함께 다른 구슬 다섯 가지 */
    const BEAD = [() => c(0, 0, 19, '#e2483d') + c(-6, -7, 4, '#fff', 'stroke="none"'), () => r(-17, -17, 34, 34, 5, '#3b8bdb') + r(-11, -11, 7, 7, 2, '#fff', 'stroke="none"'), () => p('M0-22L21 17H-21Z', '#ffcd3c'), () => A.star(0, 2, 23, '#4caf63'), () => p('M0-22L20 0L0 22L-20 0Z', '#8a4fbf')];
    /* [만드는 법, 구슬 종류]. 글자는 구슬, 숫자는 되풀이 횟수 */
    const PLAN = [['run', 8, 2], ['run', 10, 3], ['run', 12, 3], ['run', 13, 4], ['run', 14, 4], ['run', 15, 4], ['run', 16, 5],
    ['pair', 8, 2], ['pair', 10, 3], ['pair', 12, 3], ['pair', 14, 4], ['pair', 15, 4], ['tri', 14, 4], ['tri', 16, 4], ['tri', 17, 4], ['tri', 18, 5], ['trick', 16, 4], ['trick', 18, 4], ['trick', 19, 4], ['trick', 20, 5]];

    /* 한 도막을 줄여 쓴 것. [되풀이되는 무늬, 횟수] */
    function short(a) {
        for (let n = 1; n < a.length; n++) if (a.length % n === 0 && a.every((v, i) => v === a[i % n])) return [a.slice(0, n), a.length / n];
        return [a, 1];
    }
    const cost = a => { const [u, n] = short(a); return u.length + (n > 1 ? 1 : 0); };
    /* 가장 적은 칸 수와 그때 나누는 자리 */
    function best(a) {
        const v = [0], from = [0];
        for (let i = 1; i <= a.length; i++) { v[i] = 1e9; for (let j = 0; j < i; j++) { const q = v[j] + cost(a.slice(j, i)); if (q < v[i]) { v[i] = q; from[i] = j; } } }
        const cuts = []; for (let i = from[a.length]; i; i = from[i]) cuts.unshift(i);
        return { n: v[a.length], cuts };
    }
    /* 앞에서부터 가장 길게 되풀이되는 곳만 묶는 쉬운 방법 */
    function greedy(a) {
        let i = 0, sum = 0;
        while (i < a.length) { let pick = 1, save = 0; for (let j = i + 2; j <= a.length; j++) { const w = j - i - cost(a.slice(i, j)); if (w > save) { save = w; pick = j - i; } } sum += cost(a.slice(i, i + pick)); i += pick; }
        return sum;
    }
    const parts = (d, s) => { const at = [0].concat(s.cut, [d.a.length]); return at.slice(1).map((v, i) => [at[i], v]); };
    const size = (d, s) => parts(d, s).reduce((a, [x, y]) => a + cost(d.a.slice(x, y)), 0);

    Kit.start({
        id: 'C5', name: '구슬 줄 줄이기', best,
        todo: d => `구슬 줄을 나누어 ${d.goal}칸으로 줄여 쓰세요.`,
        sub: (d, s) => `지금은 ${size(d, s)}칸이에요. 구슬 사이를 누르면 나뉘고, 다시 누르면 붙어요.`,
        ai: '사진과 영상 파일은 되풀이되는 부분을 줄여 적어서 크기가 작아요. AI도 많은 자료를 중요한 특징 몇 개로 줄여서 계산해요.',
        help: (d, s, k) => { const g = geo(d, k), b = d.cuts[0] || 1, m = g.gap(b); return [['구슬 사이를 누르면 줄이 나뉘어요.', [m[0], m[1]]], ['나눈 도막마다 되풀이되는 부분을 찾아서 아래에 무늬와 횟수로 줄여 써요.', [g.out(0)[0], g.out(0)[1]]], ['무늬도 한 칸, 횟수도 한 칸이에요. 어디에서 나누면 칸이 가장 적을지 찾으세요.', [g.out(d.goal - 1)[0], g.out(d.goal - 1)[1]]]]; },
        make(lv) {
            const [kind, len, n] = PLAN[lv - 1];
            for (let t = 0; ; t++) {
                const q = icRng(`C5-${lv}-${t}`), set = q.take([0, 1, 2, 3, 4], n); let a = [], runs = 0;
                while (a.length < len) {
                    const last = a[a.length - 1], x = q.pick(set.filter(v => v !== last));
                    if (kind === 'run') { const m = q.int(1, 5); for (let i = 0; i < m; i++) a.push(x); }
                    else if (q.yes(kind === 'pair' ? .6 : .65)) {
                        const u = kind === 'pair' || kind === 'trick' && q.yes(.5) ? q.take(set, 2) : q.yes(.5) ? q.take(set, 3) : (w => [w[0], w[0], w[1]])(q.take(set, 2));
                        const m = u.length === 2 ? q.int(3, 4) : q.int(2, 3); for (let i = 0; i < m; i++) a = a.concat(u); runs++;
                    } else { const m = q.int(1, 4); for (let i = 0; i < m; i++) a.push(x); }
                }
                if (a.length !== len || new Set(a).size < n) continue;
                const w = best(a);
                if (!w.cuts.length || w.n > len - 3 || w.cuts.length > (kind === 'run' ? 6 : 5)) continue;
                if (w.cuts.length < (lv === 1 || lv === 8 ? 1 : lv < 15 ? 2 : 3)) continue;
                if (kind !== 'run') {
                    const at = [0].concat(w.cuts, [len]), long = at.slice(1).filter((v, i) => short(a.slice(at[i], v))[0].length > 1 && short(a.slice(at[i], v))[1] > 1).length;
                    if (!long || lv > 10 && long < 2 && runs > 1) continue;
                }
                if (kind === 'trick' && greedy(a) <= w.n) continue;
                return { a, goal: w.n, cuts: w.cuts };
            }
        },
        init: () => ({ cut: [] }),
        ready: s => s.cut.length > 0,
        tap(v, s) { const i = Number(v); s.cut = s.cut.includes(i) ? s.cut.filter(x => x !== i) : s.cut.concat(i).sort((a, b) => a - b); },
        draw(s, d, k) {
            const g = geo(d, k), T = k.tall, n = d.a.length, P = parts(d, s), now = size(d, s), COL = ['#1b7f45', '#a85608'];
            const bead = (v, x, y, u) => A.at(x, y, A.ink(BEAD[v](), 3.4), u);
            let o = k.bg('#d9b98a');
            for (let i = -3; i < 12; i++) o += r(-3000, i * 82 + 30, 7000, 3, 0, '#c39f6c');
            /* 비단을 깐 상자와 종이띠 */
            const [tx, ty, tw, th] = g.tray, [sx, sy, sw, sh] = g.strip;
            o += r(tx + 5, ty + 8, tw, th, 14, '#a88350') + A.ink(r(tx, ty, tw, th, 14, '#8a5630') + r(tx + 9, ty + 9, tw - 18, th - 18, 8, '#e6efd9'), 3);
            o += r(sx + 4, sy + 6, sw, sh, 4, '#a88350') + A.ink(r(sx, sy, sw, sh, 4, '#fffaf0'), 3);
            /* 구슬 줄 */
            for (let row = 0; row * g.cols < n; row++) { const a = g.bead(row * g.cols), b = g.bead(Math.min(n, (row + 1) * g.cols) - 1); o += l(`M${a[0] - g.p * .62} ${a[1]}H${b[0] + g.p * .62}`, 5, INK) + l(`M${a[0] - g.p * .62} ${a[1]}H${b[0] + g.p * .62}`, 1.6, '#e9eef2'); }
            P.forEach(([x, y], i) => { for (let j = x; j < y;) { const end = Math.min(y, (Math.floor(j / g.cols) + 1) * g.cols), a = g.bead(j), b = g.bead(end - 1); o += r(a[0] - g.p * .44, a[1] + g.p * .55, b[0] - a[0] + g.p * .88, T ? 7 : 9, 3, COL[i % 2]); j = end; } });
            d.a.forEach((v, i) => { const [x, y] = g.bead(i); o += bead(v, x, y, g.p / 52); });
            for (let i = 1; i < n; i++) { const [x, y, w, h] = g.gap(i), on = s.cut.includes(i); o += `<g data-tap="${i}" aria-label="${i}번째 구슬 뒤 ${on ? '나눔' : '안 나눔'}">${r(x - w / 2, y - h / 2, w, h, 0, 'transparent')}${on ? `<path d="M${x} ${y - h * .36}V${y + h * .36}" fill="none" stroke="#b3261e" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/>` + A.at(x, y - h * .42, scissors(), T ? .62 : .8) : ''}</g>`; }
            /* 줄여 쓴 것 */
            o += k.text(T ? 16 : 46, g.y2 - (T ? 20 : 30), '줄여 쓴 것', { size: T ? 17 : 22, at: 'start' });
            o += k.text(T ? 374 : 978, g.y2 - (T ? 20 : 30), `${now}칸 / 목표 ${d.goal}칸`, { size: T ? 17 : 22, at: 'end', fill: now > d.goal ? '#b3261e' : '#1b7f45' });
            for (let i = 0; i < n; i++) { const [x, y] = g.out(i), q = g.q; o += r(x - q / 2, y - q / 2, q, q, 0, i < d.goal ? '#fff' : '#ddd3bd', `stroke="${INK}" stroke-width="2"`); }
            let at = 0;
            P.forEach(([x, y], i) => {
                const [u, m] = short(d.a.slice(x, y)), list = u.concat(m > 1 ? ['×' + m] : []);
                list.forEach((v, j) => { const [a, b] = g.out(at + j), q = g.q; o += r(a - q / 2 + 1, b + q / 2 - (T ? 7 : 9), q - 2, T ? 6 : 8, 0, COL[i % 2]) + (typeof v === 'number' ? bead(v, a, b - q * .05, q / 60) : k.text(a, b - q * .05, v, { size: q * .44 })); });
                at += list.length;
            });
            if (now <= n) { const e0 = g.out(d.goal - 1); o += A.at(e0[0] + g.q * .5, e0[1] - g.q * .5, A.ink(l('M0 0V-20', 4) + p('M0-20L20-13L0-6Z', '#b3261e'), 2.5), T ? .7 : 1); }
            return o;
        },
        check(s, d, k) {
            const g = geo(d, k), now = size(d, s);
            if (now <= d.goal) return { ok: true, text: `구슬 ${d.a.length}개를 ${now}칸으로 줄여 썼어요.` };
            const P = parts(d, s), box = (x, y) => { const row = Math.floor(x / g.cols), end = Math.min(y, (row + 1) * g.cols), a = g.bead(x), b = g.bead(end - 1); return { x: (a[0] + b[0]) / 2, y: a[1], w: b[0] - a[0] + g.p, h: g.p * 1.3 }; };
            const more = P.find(([x, y]) => best(d.a.slice(x, y)).n < cost(d.a.slice(x, y)));
            if (more) return { ok: false, text: `${now}칸이에요. ${now - d.goal}칸을 더 줄일 수 있어요.`, marks: [Object.assign(box(...more), { text: '이 도막을 더 나누면 되풀이되는 부분이 나와요.' })] };
            for (let i = 0; i + 1 < P.length; i++) { const [x, y] = [P[i][0], P[i + 1][1]], a = d.a.slice(x, y); if (best(a).n < cost(d.a.slice(P[i][0], P[i][1])) + cost(d.a.slice(P[i + 1][0], P[i + 1][1]))) { const m = g.gap(P[i][1]); return { ok: false, text: `${now}칸이에요. ${now - d.goal}칸을 더 줄일 수 있어요.`, marks: [{ x: m[0], y: m[1], w: m[2], h: m[3], text: '여기를 붙이거나 나누는 자리를 옮기면 더 짧아져요.' }] }; } }
            const m = g.gap(s.cut.find(v => !d.cuts.includes(v)) || s.cut[0]);
            return { ok: false, text: `${now}칸이에요. ${now - d.goal}칸을 더 줄일 수 있어요.`, marks: [{ x: m[0], y: m[1], w: m[2], h: m[3], text: '다른 자리에서 나누어 보세요.' }] };
        }
    });
    function scissors() { return A.ink(l('M-8 20L6-6M8 20L-6-6', 5, '#8795a3') + `<circle cx="-7" cy="-12" r="6" fill="#ffcd3c"/><circle cx="7" cy="-12" r="6" fill="#ffcd3c"/>`, 3); }
    function geo(d, k) {
        const T = k.tall, n = d.a.length, cols = T ? 8 : n, q0 = T ? 45 : Math.min(76, 948 / n), rows = Math.ceil(n / cols), rh = T ? 100 : 0;
        const top = T ? 70 : 158, x0 = T ? (390 - 8 * q0) / 2 : (1024 - n * q0) / 2;
        const oc = T ? 8 : n, q = T ? 45 : q0, or = Math.ceil(n / oc), y2 = T ? k.H - or * q - 18 : 410, xo = T ? (390 - 8 * q) / 2 : (1024 - n * q) / 2;
        return {
            tray: T ? [4, 8, 382, rows * rh + 16] : [24, 30, 976, 250], strip: T ? [4, y2 - 42, 382, or * q + 54] : [24, y2 - 62, 976, q + 96],
            p: q0, q, cols, oc, y2, bead: i => [x0 + (i % cols + .5) * q0, top + Math.floor(i / cols) * rh],
            /* 줄이 바뀌는 자리는 앞줄 끝에서 나눈다 */
            gap: i => [x0 + (i % cols ? i % cols : cols) * q0 - (i % cols ? 0 : 10), top + Math.floor((i - (i % cols ? 0 : 1)) / cols) * rh, Math.max(44, q0), T ? 88 : 150],
            out: i => [xo + (i % oc + .5) * q, y2 + q / 2 + Math.floor(i / oc) * q]
        };
    }
})();
