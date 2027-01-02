/* 리스크 관리: 숫자 단서로 얇은 얼음을 모두 찾아 표지판을 세운 뒤에 호수를 건넌다 */
(function () {
    'use strict';
    /* [가로, 세로, 얇은 얼음, 눈 덮인 안전한 칸, 어려운 추리] */
    const PLAN = [[4, 3, 2, 1, 0], [4, 3, 2, 2, 0], [5, 3, 3, 2, 0], [5, 3, 3, 3, 0], [5, 4, 4, 3, 0], [5, 4, 4, 4, 0], [5, 4, 5, 5, 0], [6, 4, 5, 6, 0], [6, 4, 5, 7, 0], [6, 4, 6, 7, 0], [6, 4, 6, 8, 0], [7, 4, 6, 8, 0], [7, 4, 7, 8, 1], [7, 4, 7, 9, 1], [7, 5, 7, 10, 1], [7, 5, 8, 10, 1], [7, 5, 8, 11, 1], [8, 5, 9, 11, 1], [8, 5, 9, 12, 1], [8, 5, 10, 12, 1]];
    function around(d, i) {
        const x = i % d.C, y = Math.floor(i / d.C), out = [];
        for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if ((a || b) && x + a >= 0 && x + a < d.C && y + b >= 0 && y + b < d.R) out.push((y + b) * d.C + x + a);
        return out;
    }
    /* 숫자 한 칸만 보고 정해지는 것을 되풀이해서 다 풀리는가 */
    function plain(d) {
        const v = {}, clue = Object.keys(d.num).map(Number), snow = d.snow;
        for (let go = true; go;) {
            go = false;
            for (const c of clue) {
                const near = around(d, c).filter(i => snow.includes(i)), left = near.filter(i => v[i] === undefined), need = d.num[c] - near.filter(i => v[i] === 1).length;
                if (left.length && (need === 0 || need === left.length)) { left.forEach(i => { v[i] = need ? 1 : 0; }); go = true; }
            }
        }
        return snow.every(i => v[i] !== undefined);
    }
    /* 숫자와 모두 맞는 답이 몇 가지인가(둘을 찾으면 멈춘다) */
    function count(d) {
        const clue = Object.keys(d.num).map(Number).map(c => ({ n: d.num[c], near: around(d, c).filter(i => d.snow.includes(i)) })), v = {};
        const order = d.snow.slice().sort((a, b) => clue.filter(c => c.near.includes(b)).length - clue.filter(c => c.near.includes(a)).length);
        let found = 0;
        (function go(i, used) {
            if (found > 1 || used > d.thin.length || used + order.length - i < d.thin.length) return;
            if (i === order.length) { found++; return; }
            for (const t of [1, 0]) {
                v[order[i]] = t;
                if (clue.every(c => { if (!c.near.includes(order[i])) return true; let s = 0, q = 0; c.near.forEach(k => { if (v[k] === undefined) q++; else s += v[k]; }); return s <= c.n && s + q >= c.n; })) go(i + 1, used + t);
            }
            delete v[order[i]];
        })(0, 0);
        return found;
    }
    /* 얇은 얼음을 밟지 않고 건너편까지 가는 가장 짧은 길 */
    function walk(d) {
        const from = {}, line = [];
        for (let y = 0; y < d.R; y++) { const i = y * d.C; if (!d.thin.includes(i)) { from[i] = -1; line.push(i); } }
        while (line.length) {
            const i = line.shift(), x = i % d.C, y = Math.floor(i / d.C);
            if (x === d.C - 1) { const p = [i]; while (from[p[0]] >= 0) p.unshift(from[p[0]]); return p; }
            [[1, 0], [0, -1], [0, 1], [-1, 0]].forEach(([a, b]) => { const j = (y + b) * d.C + x + a; if (x + a < 0 || x + a >= d.C || y + b < 0 || y + b >= d.R || from[j] !== undefined || d.thin.includes(j)) return; from[j] = i; line.push(j); });
        }
        return null;
    }

    Kit.start({
        id: 'A4', name: '얇은 얼음 찾기',
        todo: d => `눈 덮인 칸에서 얇은 얼음 ${d.thin.length}곳을 찾아 표지판을 세우세요.`,
        sub: '숫자는 그 칸을 둘러싼 칸 가운데 얇은 얼음이 몇 곳인지 알려 줘요.',
        go: '건너기',
        ai: '다리와 공장을 지키는 AI는 센서가 보내는 숫자를 모아서, 고장 날 곳을 사고가 나기 전에 알려 줘요.',
        help: (d, s, k) => {
            const c = Object.keys(d.num).map(Number).find(i => around(d, i).filter(j => d.snow.includes(j)).length === d.num[i] && d.num[i]) || Number(Object.keys(d.num)[0]);
            const t = around(d, c).find(j => d.thin.includes(j)) || d.thin[0];
            return [
                ['눈 덮인 칸을 누르면 표지판이 서요. 한 번 더 누르면 없어져요.', spot(d, k, t)],
                [`여기 숫자는 ${Kit.josa(d.num[c], '이에요/예요')}. 둘레 여덟 칸 가운데 얇은 얼음이 ${d.num[c]}곳이라는 뜻이에요.`, spot(d, k, c)],
                ['숫자만큼만 눈이 덮여 있으면 그 칸은 모두 얇은 얼음이에요. 이런 곳부터 찾으세요.', spot(d, k, c)]
            ];
        },
        plain, count, walk, around,
        make(lv) {
            const [C, R, m, hide, hard] = PLAN[lv - 1];
            let spare = null;
            for (let n = 0; n < 4000; n++) {
                const q = icRng(`A4-${lv}-${n}`), all = q.mix(Array.from({ length: C * R }, (_, i) => i));
                const d = { C, R, thin: all.slice(0, m).sort((a, b) => a - b), num: {} };
                if (!walk(d)) continue;
                const cells = all.slice(m), near = i => around(d, i).filter(j => d.thin.includes(j)).length;
                if (d.thin.some(i => near(i) === around(d, i).length)) continue;
                d.snow = d.thin.slice(); cells.forEach(i => { d.num[i] = near(i); });
                let left = hide;
                for (const i of cells) {
                    if (!left) break;
                    const was = d.num[i];
                    delete d.num[i]; d.snow.push(i);
                    if (hard ? count(d) === 1 : plain(d)) left--; else { d.num[i] = was; d.snow.pop(); }
                }
                if (left) continue;
                d.snow.sort((a, b) => a - b);
                if (hard && plain(d)) { spare = spare || d; if (n < 250) continue; return spare; }
                return d;
            }
            return spare;
        },
        init: () => ({ flag: [], at: -1, open: false }),
        ready: s => s.flag.length > 0,
        tap(a, s) { const i = Number(a), n = s.flag.indexOf(i); if (n < 0) s.flag.push(i); else s.flag.splice(n, 1); },
        draw(s, d, k) {
            const A = Art, T = k.tall, g = geo(d, k), z = g.z, u = z / 100;
            let o = k.bg('#3c7fa9');
            /* 눈 쌓인 물가 */
            if (T) o += A.ink(A.p(`M-400-400H800V${g.y - 14}C640 ${g.y - 4} 480 ${g.y - 22} 330 ${g.y - 12}C200 ${g.y - 2} 90 ${g.y - 20} -400 ${g.y - 10}Z`, '#f4f9fc') + A.p(`M-400 1400H800V${g.y + g.h + 16}C640 ${g.y + g.h + 6} 480 ${g.y + g.h + 24} 330 ${g.y + g.h + 12}C200 ${g.y + g.h + 4} 90 ${g.y + g.h + 22} -400 ${g.y + g.h + 12}Z`, '#f4f9fc'));
            else o += A.ink(A.p(`M-900-900V1500H${g.x - 14}C${g.x - 4} 480 ${g.x - 26} 400 ${g.x - 14} 300C${g.x - 4} 190 ${g.x - 24} 90 ${g.x - 12}-900Z`, '#f4f9fc') + A.p(`M1900-900V1500H${g.x + g.w + 14}C${g.x + g.w + 4} 480 ${g.x + g.w + 26} 400 ${g.x + g.w + 14} 300C${g.x + g.w + 4} 190 ${g.x + g.w + 24} 90 ${g.x + g.w + 12}-900Z`, '#f4f9fc'));
            const end = T ? [330, g.y + g.h + 46] : [g.x + g.w + (k.W - g.x - g.w) / 2 + 6, 300], far = T ? [46, 46] : [(g.x) / 2 - 6, 60];
            o += A.at(far[0], far[1], A.pine('#2f7f5a'), T ? .62 : .95) + (T ? A.at(350, 40, A.pine('#2f7f5a'), .55) + A.at(48, g.y + g.h + 48, A.pine('#2f7f5a'), .6) : A.at((g.x) / 2 - 14, 520, A.pine('#2f7f5a'), 1.05) + A.at(k.W - g.x / 2 + 12, 78, A.pine('#2f7f5a'), 1));
            o += A.at(end[0], end[1], igloo(), T ? .72 : 1);
            for (let i = 0; i < d.C * d.R; i++) {
                const [x, y] = spot(d, k, i), h = z / 2 - 2;
                if (!d.snow.includes(i)) {
                    o += A.r(x - h, y - h, h * 2, h * 2, 8 * u, '#bfe3f2', 'stroke="#1d2a38" stroke-width="2.500"') + A.l(`M${x - h * .7} ${y - h * .5}L${x - h * .35} ${y - h * .8}`, 4 * u, '#fff') + k.text(x, y, String(d.num[i]), { size: z * .5, fill: d.num[i] ? '#12507c' : '#6fa3bd' });
                    continue;
                }
                const on = s.flag.includes(i), thin = d.thin.includes(i);
                o += `<g data-tap="${i}" aria-label="눈 덮인 칸${on ? ', 표지판' : ''}">`;
                if (s.open && thin) o += A.r(x - h, y - h, h * 2, h * 2, 8 * u, '#1f5f8a', 'stroke="#1d2a38" stroke-width="2.500"') + A.at(x, y, A.ink(A.p('M-34-20L-8-34L4-22L26-32L36-6L24 8L34 26L6 34L-10 22L-32 30L-38 4Z', '#123c5c', 'stroke="#bfe3f2"')), u);
                else o += A.r(x - h, y - h, h * 2, h * 2, 8 * u, '#fff', 'stroke="#1d2a38" stroke-width="2.500"') + A.p(`M${x - h * .62} ${y + h * .5}C${x - h * .62} ${y - h * .1} ${x - h * .1} ${y - h * .2} ${x} ${y + h * .12}C${x + h * .2} ${y - h * .3} ${x + h * .72} ${y - h * .05} ${x + h * .62} ${y + h * .5}Z`, '#dce9f1');
                if (on) o += A.at(x, y, sign(), u * .92);
                o += '</g>';
            }
            const [px, py] = place(d, k, s.at);
            o += `<g class="bird" transform="translate(${px} ${py})">${A.at(0, 0, A.animal('penguin'), (s.at >= 0 ? Math.min(u, 1) : T ? .78 : 1.1))}</g>`;
            return o;
        },
        async run(s, d, k) {
            const z = geo(d, k).z;
            for (const c of Object.keys(d.num).map(Number)) {
                const n = around(d, c).filter(i => s.flag.includes(i)).length;
                if (n !== d.num[c] && (n > d.num[c] || s.flag.length >= d.thin.length)) {
                    const [x, y] = spot(d, k, c);
                    return { ok: false, text: '숫자와 표지판 수가 다른 곳이 있어요.', marks: [{ x, y, r: z * .52, ...aside(d, k, x, y), text: `이 칸 둘레에는 얇은 얼음이 ${d.num[c] ? d.num[c] + '곳이에요' : '없어요'}. 표지판은 ${n ? n + '개예요' : '없어요'}.` }] };
                }
            }
            if (s.flag.length !== d.thin.length) {
                const t = d.snow.find(i => d.thin.includes(i) && !s.flag.includes(i)), c = t === undefined ? -1 : around(d, t).find(i => d.num[i] !== undefined), [x, y] = c >= 0 ? spot(d, k, c) : place(d, k, -1);
                return { ok: false, text: `얇은 얼음은 ${d.thin.length}곳인데 표지판이 ${s.flag.length}개예요.`, marks: [{ x, y, r: z * .52, ...aside(d, k, x, y), text: '이 숫자 둘레를 다시 살펴보세요.' }] };
            }
            s.open = true; k.redraw();
            const path = walk(d);
            let from = place(d, k, -1);
            for (const i of path.concat(-2)) {
                const to = place(d, k, i), a = from;
                await k.tween(210, t => { const el = k.$('.bird'); if (el) el.setAttribute('transform', `translate(${a[0] + (to[0] - a[0]) * t} ${a[1] + (to[1] - a[1]) * t - Math.abs(Math.sin(t * Math.PI)) * 9}) rotate(${Math.sin(t * Math.PI * 2) * 7})`); });
                from = to; s.at = i; k.redraw();
            }
            return { ok: true, text: '위험한 곳을 모두 찾아서 펭귄이 안전하게 건넜어요.' };
        }
    });

    function geo(d, k) {
        const T = k.tall, C = T ? d.R : d.C, R = T ? d.C : d.R, z = Math.floor(Math.min((T ? 374 : 708) / C, (T ? 412 : 572) / R));
        return { z, x: k.W / 2 - z * C / 2, y: k.H / 2 - z * R / 2 - (T ? 2 : 0), w: z * C, h: z * R };
    }
    function spot(d, k, i) { const g = geo(d, k), x = i % d.C, y = Math.floor(i / d.C), [a, b] = k.tall ? [y, x] : [x, y]; return [g.x + (a + .5) * g.z, g.y + (b + .5) * g.z]; }
    /* 말풍선이 둘레 아홉 칸을 가리지 않게 놓을 만한 자리 */
    function aside(d, k, x, y) { const g = geo(d, k), q = g.z * 1.5; return { tie: g.z / 2, keep: [[Math.max(g.x, x - q), Math.max(g.y, y - q), Math.min(g.x + g.w, x + q), Math.min(g.y + g.h, y + q)]], at: [[x, y - q - 46], [x, y + q + 46], [x, 0], [x, k.H], [x - q - 140, y + g.z / 2], [x + q + 140, y + g.z / 2], [0, y + g.z / 2], [k.W, y + g.z / 2]] }; }
    /* 펭귄이 선 자리. -1은 출발하는 물가, -2는 건너편 */
    function place(d, k, i) {
        const g = geo(d, k);
        if (i >= 0) return spot(d, k, i);
        if (k.tall) return i === -1 ? [195, 44] : [230, g.y + g.h + 50];
        return i === -1 ? [g.x / 2 - 4, 300] : [g.x + g.w + 46, 350];
    }
    function sign() { return Art.ink(Art.l('M0 12V40', 7) + Art.p('M0-38L36 18H-36Z', '#ffcd3c', 'stroke-width="4.500"')) + '<path d="M0-16V2M0 9.500V10" stroke="#1d2a38" stroke-width="7" stroke-linecap="round"/>'; }
    function igloo() { return Art.ink(Art.p('M-50 34C-50-38 50-38 50 34Z', '#e4f1f8') + Art.l('M-46 12H46M-34-10H34M-20 12V34M20 12V34M0-10V12M-28-10V12M28-10V12M0-20V-10', 2.500) + Art.p('M-16 34C-16 4 16 4 16 34Z', '#23395b')); }
})();
