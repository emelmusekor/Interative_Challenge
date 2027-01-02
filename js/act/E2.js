/* 역할 정의: 역할마다 필요한 재주를 보고 로봇 극단의 로봇에게 일을 하나씩 맡긴다 */
(function () {
    'use strict';
    const INK = '#1d2a38', A = Art, { p, c, e, r, l } = Art, J = Kit.josa;
    /* [이름, 바탕색, 그림, 못할 때 하는 말] */
    const SKILL = {
        sing: ['노래', '#ffcd3c', l('M-4 9V-13L12-17V5', 4, INK) + c(-9, 9, 6, INK) + c(7, 5, 6, INK), '노래를 못 해요'],
        dance: ['춤', '#ff9f8a', c(3, -14, 5, INK) + l('M2-8L-1 3L-9 15M-1 3L9 7L8 16M1-5L-12-10M1-5L13-11', 4, INK), '춤을 못 춰요'],
        strong: ['힘', '#c9d2da', r(-18, -10, 8, 20, 2, INK) + r(10, -10, 8, 20, 2, INK) + r(-12, -3, 24, 6, 0, INK), '무거운 것을 못 들어요'],
        paint: ['그림', '#7cc6ea', l('M14-16L0 0', 6, INK) + p('M-5-3L4 6Q1 17-15 15Q-9 11-10 5Q-10-2-5-3Z', INK), '그림을 못 그려요'],
        light: ['불빛', '#fff3a0', c(0, -4, 10, INK) + r(-5, 7, 10, 9, 2, INK) + c(-3, -7, 3, '#fff3a0'), '불을 못 켜요'],
        talk: ['말', '#a6dba0', p('M-16-13H16V6H1L-9 16V6H-16Z', INK) + l('M-9-6H9M-9 0H4', 3, '#a6dba0'), '말을 못 해요'],
        build: ['조립', '#e3b98a', l('M-11 15L3-3', 6, INK) + p('M-8-11L4-18L17-4L9 3L2-5L-3-2Z', INK), '조립을 못 해요'],
        fly: ['비행', '#cdb6ea', p('M0 9Q-19 8-18-13Q-5-13 0-1Q5-13 18-13Q19 8 0 9Z', INK), '날지 못해요']
    };
    const ONE = [['해설자', 'talk'], ['가수', 'sing'], ['무용수', 'dance'], ['무대 목수', 'build'], ['배경 화가', 'paint'], ['조명 담당', 'light'], ['소품 나르기', 'strong'], ['하늘 요정', 'fly']];
    const TWO = [['주인공', 'sing dance'], ['무대 장치', 'build strong'], ['간판 만들기', 'paint build'], ['천장 조명', 'light fly'], ['나비 요정', 'fly dance'], ['그림 해설', 'talk paint'], ['합창 지휘', 'talk sing'], ['불빛 춤', 'light dance'], ['하늘 배달', 'strong fly'], ['등불 만들기', 'build light']];
    const BOT = [['깡통', '#7cc6ea'], ['번개', '#ffcd3c'], ['나사', '#4caf63'], ['단추', '#f08a24'], ['토리', '#e2483d'], ['뭉치', '#b48ce0'], ['구슬', '#8fa3b5']];
    /* [역할, 쉬는 로봇, 재주 두 가지가 필요한 역할, 재주 많아야, 되는 짝 수 많아야, 고를 로봇이 둘보다 적은 역할이 있어도 되는지] */
    const PLAN = [[3, 0, 0, 1, 1, 1], [3, 0, 0, 2, 2, 1], [3, 1, 0, 2, 2, 1], [4, 0, 0, 2, 2, 1], [4, 0, 1, 2, 2, 1], [4, 1, 1, 2, 2, 1], [4, 1, 2, 3, 2, 1], [5, 0, 1, 2, 2, 1], [5, 0, 2, 3, 2, 1], [5, 1, 2, 3, 2, 1],
    [5, 0, 3, 3, 1, 1], [5, 1, 3, 3, 2, 1], [5, 1, 4, 4, 2, 1], [5, 0, 3, 4, 2, 0], [6, 0, 3, 3, 1, 1], [6, 0, 4, 4, 2, 1], [6, 1, 4, 4, 2, 1], [6, 0, 4, 4, 2, 0], [6, 1, 5, 4, 3, 0], [6, 1, 6, 4, 3, 0]];
    /* 조건이 많은 단계는 문제를 찾아 둔 번호부터 센다 */
    const SKIP = { 18: 1962, 19: 3169, 20: 16845 };
    const can = (d, i, j) => d.job[j][1].every(z => d.bot[i].includes(z));
    /* 역할마다 로봇을 하나씩 맡기는 모든 방법 */
    function ways(d) { const out = [], go = t => { if (t.length === d.job.length) { out.push(t); return; } d.bot.forEach((_, i) => { if (!t.includes(i) && can(d, i, t.length)) go(t.concat(i)); }); }; go([]); return out; }

    Kit.start({
        id: 'E2', name: '로봇 극단 역할 정하기', ways,
        todo: '역할마다 필요한 재주를 모두 가진 로봇을 한 대씩 맡기세요.',
        sub: d => '로봇 아래 그림이 그 로봇의 재주예요.' + (d.bot.length > d.job.length ? ' 이번에는 로봇 한 대가 쉬어요.' : ''),
        ai: '택배 창고에서도 물건을 고르는 로봇, 나르는 로봇, 쌓는 로봇이 저마다 잘하는 일을 맡아요.',
        help: (d, s, k) => { const g = geo(d, k), a = g.slot(0), b = g.seat(0); return [['역할판에서 필요한 재주를 살펴보세요.', [a[0], a[1] + g.sign * .6]], ['그 재주를 모두 가진 로봇을 찾으세요.', [b[0], b[1] + g.sh * .3]], ['로봇을 역할 아래로 끌어 놓으세요. 로봇과 자리를 차례로 눌러도 돼요.', [a[0], a[1] + g.h * .6]]]; },
        make(lv) {
            const [n, rest, two, most, sols, lone] = PLAN[lv - 1];
            for (let t = SKIP[lv] || 0; ; t++) {
                const q = icRng(`E2-${lv}-${t}`), job = q.mix(q.take(TWO, two).concat(q.take(ONE, n - two))).map(z => [z[0], z[1].split(' ')]), all = Object.keys(SKILL);
                if (new Set(job.flatMap(z => z[1])).size < Math.min(n, 5)) continue;
                const d = { job, bot: [] };
                q.mix(job).forEach(z => d.bot.push(z[1].slice()));
                for (let i = 0; i < rest; i++) d.bot.push([q.pick(all)]);
                d.bot.forEach(b => { const size = q.int(Math.max(b.length, Math.min(most, lv < 4 ? 1 : 2)), most); while (b.length < size) { const z = q.pick(all); if (!b.includes(z)) b.push(z); } });
                if (new Set(d.bot.map(b => b.slice().sort().join())).size < d.bot.length) continue;
                d.bot = d.bot.map(b => all.filter(z => b.includes(z)));
                const able = job.map((_, j) => d.bot.filter((_, i) => can(d, i, j)).length);
                if (!lone && able.some(a => a < 2)) continue;
                /* 보이는 차례대로 맡기면 막히고, 로봇을 고르는 역할이 넉넉히 있게 */
                const first = []; job.forEach((_, j) => { const i = d.bot.findIndex((_, i) => !first.includes(i) && can(d, i, j)); first.push(i); });
                if (lv > 1 && !first.includes(-1) || able.filter(a => a > 1).length < Math.min(n - 1, Math.floor(lv / 3) + (lv > 1 ? 1 : 0))) continue;
                const list = ways(d);
                if (!list.length || list.length > sols) continue;
                d.look = q.mix(BOT.map((_, i) => i)).slice(0, d.bot.length);
                return d;
            }
        },
        init: d => ({ put: d.job.map(() => null) }),
        ready: s => s.put.every(a => a !== null),
        drop(a, b, s) {
            const i = Number(a), from = s.put.indexOf(i);
            if (b === null || b === 'rest') { if (from >= 0) s.put[from] = null; return; }
            const j = Number(b), was = s.put[j];
            if (from === j) return;
            if (from >= 0) s.put[from] = was;
            s.put[j] = i;
        },
        draw(s, d, k) {
            const g = geo(d, k), T = k.tall, W = k.W;
            let o = k.bg('#8a3226') + r(-3000, g.floor, 7000, 3000, 0, '#c98b52');
            for (let y = g.floor + (T ? 20 : 30); y < k.H + 40; y += T ? 26 : 38) o += r(-3000, y, 7000, 2.5, 0, '#a86d3a');
            /* 무대와 막, 역할판을 매단 줄 */
            o += r(T ? -20 : 0, 0, T ? W + 40 : W, g.floor, 0, '#26345a') + r(-3000, g.floor - 5, 7000, 8, 0, INK);
            d.job.forEach((_, j) => { const [x, y] = g.slot(j), a = (g.w - (T ? 6 : 10)) * .3; o += l(`M${x - a} 0V${y + 4}M${x + a} 0V${y + 4}`, 3, '#c9a876'); });
            d.job.forEach((z, j) => { const [x, y] = g.slot(j), w = g.w; o += p(`M${x - w * .13} ${y}H${x + w * .13}L${x + w * .46} ${y + g.h - (T ? 10 : 16)}H${x - w * .46}Z`, '#3b4f80'); });
            if (!T) for (const f of [-1, 1]) { const x = f < 0 ? 0 : W; o += p(`M${x} 0H${x - f * 44}Q${x - f * 20} 190 ${x - f * 30} ${g.floor + 6}H${x}Z`, '#c0392b', `stroke="${INK}" stroke-width="3"`) + l(`M${x - f * 14} 20Q${x - f * 8} 200 ${x - f * 14} ${g.floor}M${x - f * 30} 20Q${x - f * 14} 180 ${x - f * 22} ${g.floor}`, 3, '#8f261b'); }
            d.job.forEach((z, j) => {
                const [x, y] = g.slot(j), w = g.w, hot = k.picked !== null, i = s.put[j], py = y + g.h - (T ? 12 : 20), sw = w - (T ? 6 : 10);
                o += `<g data-slot="${j}" aria-label="${z[0]} 자리">${r(x - w / 2, y, w, g.h, 0, 'transparent')}` + A.ink(r(x - sw / 2, y + 2, sw, g.sign, 5, '#fffaf0'), 3) + k.text(x, y + (T ? 15 : 22), z[0], { size: T ? 15.5 : 22, fit: sw - 8 });
                const tags = z[1].map(a => SKILL[a]), gap = T ? 4 : 8, full = tags.reduce((a, t) => a + (T ? 28 : 40) + t[0].length * (T ? 14 : 18.5), (tags.length - 1) * gap), f = Math.min(1, (sw - 8) / full), u = (T ? .62 : .92) * f, fs = (T ? 14 : 18.5) * f, tw = tags.map(a => 40 * u + 3 + a[0].length * fs), sum = tw.reduce((a, b) => a + b, 0) + (tags.length - 1) * gap, cy = y + g.sign - (T ? 16 : 24);
                let tx = x - sum / 2; tags.forEach((a, m) => { o += badge(z[1][m], tx + 20 * u, cy, u) + k.text(tx + 40 * u + 3, cy, a[0], { size: fs, at: 'start' }); tx += tw[m] + gap; });
                o += A.ink(e(x, py, w * .4, T ? 9 : 15, hot ? '#ffe27a' : '#e3b98a'), 3) + (i === null ? k.text(x, py - g.rs * 50, '?', { size: T ? 34 : 60, fill: '#8fa3cf' }) : '') + '</g>';
            });
            /* 쉬는 로봇 */
            o += `<g data-slot="rest" aria-label="대기 자리">${r(0, g.floor + 4, W, k.H - g.floor - 4, 0, 'transparent')}</g>`;
            d.bot.forEach((_, i) => { if (s.put.includes(i)) return; const [x, y] = g.seat(i), on = k.picked === String(i); o += `<g data-card="${i}" aria-label="${name(d, i)} 로봇">` + A.ink(r(x - g.sw / 2, y, g.sw, g.sh, 7, on ? '#ffe27a' : '#fffaf0'), on ? 5 : 3) + body(d, i, x, y + g.sh * (T ? .36 : .35), g, k, g.sw) + '</g>'; });
            s.put.forEach((i, j) => { if (i === null) return; const [x, y] = g.slot(j), on = k.picked === String(i), top = y + g.sign + 4, h = g.h - g.sign - 6; o += `<g data-card="${i}" data-in="${j}" aria-label="${name(d, i)} 로봇">` + (on ? A.ink(r(x - g.w / 2 + 3, top, g.w - 6, h, 7, '#ffe27a'), 3) : r(x - g.w / 2 + 3, top, g.w - 6, h, 0, 'transparent')) + body(d, i, x, top + h * (T ? .33 : .35), g, k, g.w, !on) + '</g>'; });
            return o;
        },
        check(s, d, k) {
            const g = geo(d, k), bad = d.job.map((_, j) => j).filter(j => !can(d, s.put[j], j));
            if (!bad.length) return { ok: true, text: `로봇 ${d.job.length}대가 저마다 잘하는 역할을 맡았어요.` };
            const at = i => { const j = s.put.indexOf(i), h = g.h - g.sign - 6; if (j < 0) { const [x, y] = g.seat(i); return [x, y + g.sh * .35]; } const [x, y] = g.slot(j); return [x, y + g.sign + 4 + h * .35]; };
            /* 첫째로 틀린 역할을 할 수 있는 로봇. 제자리에 잘 선 로봇과 쉬는 로봇에는 노란 동그라미를 친다 */
            const able = d.bot.map((_, i) => i).filter(i => can(d, i, bad[0])), free = able.filter(i => !bad.includes(s.put.indexOf(i)));
            const marks = bad.map((j, m) => {
                const i = s.put[j], no = d.job[j][1].find(z => !d.bot[i].includes(z)), [x, y] = at(i);
                return { x, y: y - g.rs * 8, r: g.rs * 56, down: k.tall ? 34 : 62, text: m ? '' : `${J(name(d, i), '은/는')} ${SKILL[no][3]}. ${free.length ? '노란 동그라미 로봇은 할 수 있어요.' : name(d, able[0]) + '에게 맡겨 보세요.'}` };
            });
            free.forEach(i => { const [x, y] = at(i); marks.push({ x, y: y - g.rs * 8, r: g.rs * 57, see: ' ' }); });
            return { ok: false, text: `재주가 맞지 않는 역할이 ${bad.length}개 있어요.`, marks };
        }
    });
    function name(d, i) { return BOT[d.look[i]][0]; }
    function badge(z, x, y, u) { return A.at(x, y, c(0, 0, 20, SKILL[z][1], `stroke="${INK}" stroke-width="2.5"`) + A.at(0, 0, SKILL[z][2], .78), u); }
    /* 로봇과 이름과 재주 그림 */
    function body(d, i, x, y, g, k, w, dark) {
        const T = k.tall, n = d.bot[i].length, step = Math.min(g.bs * 42, (w - 8) / n), ny = y + g.rs * 50 + (T ? 11 : 15);
        return A.at(x, y, A.robot({ c: BOT[d.look[i]][1], mood: 'glad', top: d.look[i] % 2 ? 'bulb' : undefined }), g.rs) + (dark ? r(x - (T ? 19 : 28), ny - (T ? 9 : 13), T ? 38 : 56, T ? 18 : 26, 4, '#fffaf0') : '') + k.text(x, ny, name(d, i), { size: T ? 14.5 : 20 }) + d.bot[i].map((z, m) => badge(z, x + (m - (n - 1) / 2) * step, ny + (T ? 22 : 36), Math.min(g.bs, step / 41))).join('');
    }
    function geo(d, k) {
        const T = k.tall, n = d.job.length, m = d.bot.length;
        if (T) {
            const cols = n > 4 ? 3 : n === 4 ? 2 : 3, rows = Math.ceil(n / cols), w = Math.min(150, 386 / cols), h = rows > 1 ? 152 : 190, floor = rows * (h + 6) + 8, bc = m > 4 ? 4 : m, br = Math.ceil(m / bc), sh = Math.min(132, (k.H - floor - 8) / br - 6), sw = Math.min(104, 384 / bc - 5), low = (k.H - floor - br * (sh + 6)) / 2;
            return { w, h, sign: 56, floor, rs: .5, bs: .5, sh, sw, slot: j => { const row = Math.floor(j / cols), len = Math.min(cols, n - row * cols); return [195 + (j % cols - (len - 1) / 2) * (w + 2), 6 + row * (h + 6)]; }, seat: i => { const row = Math.floor(i / bc), len = Math.min(bc, m - row * bc); return [195 + (i % bc - (len - 1) / 2) * (sw + 5), floor + 4 + low + row * (sh + 6)]; } };
        }
        const w = Math.min(210, 940 / n - 4), sw = Math.min(160, 1000 / m - 10), rs = n > 5 ? .92 : 1;
        return { w, h: 352, sign: 88, floor: 376, rs, bs: .84, sh: 200, sw, slot: j => [512 + (j - (n - 1) / 2) * (w + 4), 14], seat: i => [512 + (i - (m - 1) / 2) * (sw + 10), 388] };
    }
})();
