/* 범주화: 동물 카드를 같은 특징끼리 훌라후프 안에 모은다 */
(function () {
    'use strict';
    const LEG = Object.fromEntries(Object.entries(Art.ANIMAL).map(([k, v]) => [k, v[1]]));
    const name = a => Art.ANIMAL[a][0];
    const plate = q => Math.max(12.5, q * .165);
    const fur = ['cat', 'dog', 'rabbit', 'mouse', 'bear', 'squirrel', 'fox'], feather = ['sparrow', 'duck', 'hen', 'hawk', 'heron', 'owl', 'penguin'];
    const bug = ['butterfly', 'bee', 'ladybug', 'beetle', 'grasshopper', 'dragonfly'], shell = ['turtle', 'snail', 'crab'], sea = ['fish', 'shark', 'whale', 'octopus'];
    const wing = feather.concat(bug), egg = feather.concat(bug, ['frog', 'turtle', 'fish', 'spider', 'snail', 'octopus']);
    const legs = n => Object.keys(LEG).filter(a => LEG[a] === n);
    const legSay = a => LEG[a] ? `${Kit.josa(name(a), '은/는')} 다리가 ${LEG[a]}개예요.` : `${Kit.josa(name(a), '은/는')} 다리가 없어요.`;
    /* 나누는 기준. [묶음 이름, 들어갈 동물] */
    const RULE = {
        leg24: { g: [['다리 2개', legs(2)], ['다리 4개', legs(4)]], why: legSay },
        wing: { g: [['날개가 있어요', wing], ['날개가 없어요', fur.concat(['frog', 'snake', 'fish', 'snail', 'whale', 'spider', 'crab'])]], why: a => `${Kit.josa(name(a), '은/는')} 날개가 ${wing.includes(a) ? '있어요' : '없어요'}.` },
        skin: { g: [['털이 있어요', fur], ['깃털이 있어요', feather]], why: a => `${name(a)}의 몸은 ${fur.includes(a) ? '털' : '깃털'}로 덮여 있어요.` },
        leg246: { g: [['다리 2개', legs(2)], ['다리 4개', legs(4)], ['다리 6개', bug.concat('ant')]], why: legSay },
        cover: { g: [['털', fur], ['깃털', feather], ['딱딱한 껍데기', shell]], why: a => `${name(a)}의 몸은 ${fur.includes(a) ? '털' : feather.includes(a) ? '깃털' : '딱딱한 껍데기'}로 덮여 있어요.` },
        leg0246: { g: [['다리 없음', legs(0)], ['다리 2개', legs(2)], ['다리 4개', legs(4)], ['다리 6개', bug.concat('ant')]], why: legSay },
        leg468: { g: [['다리 4개', legs(4)], ['다리 6개', bug.concat('ant')], ['다리 8개', legs(8)]], why: legSay },
        birth: { g: [['알을 낳아요', egg], ['새끼를 낳아요', fur.concat('whale')]], why: a => `${Kit.josa(name(a), '은/는')} ${egg.includes(a) ? '알' : '새끼'}을 낳아요.`.replace('새끼을', '새끼를') }
    };
    /* 겹친 묶음. 둘 다 맞으면 가운데에 들어간다 */
    const has = { wing: ['날개가 있어요', a => wing.includes(a)], leg6: ['다리가 6개예요', a => LEG[a] === 6], sea: ['바다에 살아요', a => sea.includes(a)], leg0: ['다리가 없어요', a => LEG[a] === 0], leg4: ['다리가 4개예요', a => LEG[a] === 4], egg: ['알을 낳아요', a => egg.includes(a)], shell: ['껍데기가 딱딱해요', a => shell.includes(a)] };
    const PAIR = [['wing', 'leg6', ['sparrow', 'duck', 'owl', 'hen', 'penguin', 'butterfly', 'bee', 'dragonfly', 'ladybug', 'ant', 'cat', 'snake', 'rabbit', 'spider']],
    ['leg4', 'egg', ['frog', 'turtle', 'cat', 'dog', 'bear', 'hen', 'butterfly', 'fish', 'sparrow', 'whale']],
    ['sea', 'leg0', ['fish', 'shark', 'whale', 'octopus', 'snake', 'snail', 'cat', 'bee', 'hen', 'fox']],
    ['shell', 'leg4', ['turtle', 'snail', 'crab', 'cat', 'frog', 'mouse', 'bee', 'snake', 'sparrow']]];
    /* 단계마다 [기준, 카드 수, 이름표 보이기] 또는 [겹친 묶음 번호, 카드 수] */
    const PLAN = [['leg24', 5, 1], ['skin', 6, 1], ['wing', 7, 1], ['leg246', 7, 1], ['cover', 8, 1], ['leg468', 8, 1], ['leg0246', 9, 1], ['leg24', 6, 0], ['wing', 7, 0], ['birth', 8, 0], ['cover', 8, 0], ['leg468', 8, 0], ['leg0246', 9, 0], [0, 7], [1, 7], [2, 8], [3, 8], [0, 10], [1, 10], [2, 10]];

    const where = (d, a) => d.pair ? (has[d.pair[0]][1](a) ? 1 : 0) + (has[d.pair[1]][1](a) ? 2 : 0) : RULE[d.rule].g.findIndex(x => x[1].includes(a)) + 1;
    const zones = d => d.pair ? [1, 3, 2] : RULE[d.rule].g.map((_, i) => i + 1);

    const oval = (x, y, a, b, T, o) => T ? `<rect x="${x - a}" y="${y - b}" width="${a * 2}" height="${b * 2}" rx="44" ${o}/>` : `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" ${o}/>`;

    Kit.start({
        id: 'C2', name: '끼리끼리 묶기',
        todo: d => d.pair ? '두 가지에 모두 맞으면 겹친 곳에, 하나도 안 맞으면 바깥에 두세요.' : d.label ? '이름표를 보고 동물 카드를 알맞은 훌라후프에 넣으세요.' : '훌라후프마다 어떤 특징끼리 모였는지 찾아서 카드를 넣으세요.',
        ai: '사진첩 AI는 이름표가 없는 사진도 비슷한 특징끼리 묶어서 강아지 사진, 바다 사진으로 모아 줘요.',
        help: (d, s, k) => [
            ['카드를 끌어서 훌라후프 안에 놓으세요. 카드를 누르고 훌라후프를 눌러도 돼요.', home(d, k, s, d.cards[0])],
            d.pair ? ['두 훌라후프가 겹친 곳에는 두 가지에 모두 맞는 동물이 들어가요.', mid(d, k, 3)] : d.label ? ['이름표에 맞는 동물끼리 모아요.', mid(d, k, 1)] : ['먼저 들어 있는 동물의 다리, 날개, 몸을 비교해 보세요.', mid(d, k, 1)]
        ],
        where, zones,
        make(lv) {
            const [rule, n, label] = PLAN[lv - 1];
            for (let t = 0; ; t++) {
                const q = icRng(`C2-${lv}-${t}`);
                if (typeof rule === 'number') {
                    const [a, b, pool] = PAIR[rule], d = { pair: [a, b], label: 1, seed: [], cards: q.take(pool, n) };
                    if ([0, 1, 2, 3].every(z => d.cards.some(c => where(d, c) === z)) && [0, 1, 2, 3].every(z => d.cards.filter(c => where(d, c) === z).length < 5)) return d;
                    continue;
                }
                const G = RULE[rule].g, d = { rule, label, seed: [], cards: [] };
                const bags = G.map(x => q.mix(x[1]));
                if (!label) bags.forEach((b, i) => { b.splice(0, Math.min(2, b.length - 1)).forEach(a => d.seed.push([a, i + 1])); });
                bags.forEach(b => d.cards.push(b.pop()));
                const rest = q.mix(bags.flat());
                while (d.cards.length < n && rest.length) { const a = rest.pop(); if (d.cards.filter(c => where(d, c) === where(d, a)).length < Math.ceil(n / G.length) + 1) d.cards.push(a); }
                d.cards = q.mix(d.cards);
                /* 이름표를 가렸을 때 다른 기준으로는 다르게 묶이는 일이 생기지 않게 고른다 */
                if (!label && Object.entries(RULE).some(([id, r]) => {
                    if (id === rule || r.g.length !== G.length) return false;
                    const to = a => r.g.findIndex(x => x[1].includes(a)), m = {};
                    for (const [a, z] of d.seed) { const v = to(a); if (v < 0 || m[z] !== undefined && m[z] !== v) return false; m[z] = v; }
                    if (new Set(Object.values(m)).size < G.length) return false;
                    return d.cards.some(a => m[where(d, a)] !== to(a));
                })) continue;
                return d;
            }
        },
        init: d => ({ in: Object.fromEntries(d.cards.map(a => [a, null])) }),
        ready: (s, d) => d.cards.every(a => s.in[a] !== null),
        drop(a, z, s) { s.in[a] = z === null || z === 'tray' ? null : Number(z); },
        draw(s, d, k) {
            const A = Art, T = k.tall, Z = zones(d), g = geo(d, k);
            let o = k.bg('#e9b872');
            for (let i = -3; i < 12; i++) o += A.r(-3000, i * 74, 7000, 3, 0, '#d39d55');
            if (d.pair) {
                o += `<g data-slot="0" aria-label="훌라후프 바깥">${A.r(g.out[0], g.out[1], g.out[2], g.out[3], 14, '#dba45c')}</g>` + k.text(...g.outText, '하나도 안 맞아요', { size: T ? 15 : 19 });
                const [a, b] = g.ring, q = g.q;
                [[a, 1, '#3b8bdb'], [b, 2, '#e2483d']].forEach(([p, z, c]) => { o += `<g data-slot="${z}" aria-label="${has[d.pair[z - 1]][0]}">${A.c(p[0], p[1], q, '#fff6df')}</g>`; });
                o += `<path data-slot="3" aria-label="두 가지 모두" d="${lens(a, b, q)}" fill="#ffe27a"/>`;
                [[a, '#3b8bdb'], [b, '#e2483d']].forEach(([p, c]) => { o += hoop(p, q, c); });
                [[a, 0], [b, 1]].forEach(([p, i]) => { o += tag(g.tags[i][0], g.tags[i][1], has[d.pair[i]][0], ['#1f6fa8', '#b3261e'][i], k, T ? 16 : 22); });
            } else Z.forEach((z, i) => {
                const [x, y, rx, ry] = g.hoops[i], c = ['#3b8bdb', '#e2483d', '#2f8f4e', '#8a4fbf'][i];
                o += `<g data-slot="${z}" aria-label="${d.label ? RULE[d.rule].g[i][0] : i + 1 + '번 훌라후프'}">${oval(x, y, rx, ry, T, 'fill="#fff6df"')}</g>` +
                    `<g pointer-events="none" fill="none">${oval(x, y, rx, ry, T, `stroke="#1d2a38" stroke-width="${T ? 15 : 20}"`)}${oval(x, y, rx, ry, T, `stroke="${c}" stroke-width="${T ? 9 : 13}"`)}${oval(x, y, rx, ry, T, `stroke="#fff" stroke-width="${T ? 9 : 13}" stroke-dasharray="14 46"`)}</g>` +
                    tag(x, y - ry, d.label || k.won ? RULE[d.rule].g[i][0] : '?', ['#1f6fa8', '#b3261e', '#1b7f45', '#7d3c98'][i], k, T ? 16 : 22);
            });
            const put = (a, x, y, q, w, fixed, z) => {
                const on = k.picked === a;
                o += `<g ${fixed ? '' : `data-card="${a}"`} ${z ? `data-in="${z}"` : ''} transform="translate(${x} ${y})" aria-label="${name(a)}">` + A.ink(A.r(-w / 2, -q / 2 + 4, w, q, 9, '#1d2a38', 'stroke="none"') + A.r(-w / 2, -q / 2, w, q, 9, fixed ? '#dfeaf2' : on ? '#ffe27a' : '#fff', `stroke-width="${on ? 5 : 3}"`)) + A.at(0, -plate(q) * .62, A.animal(a), (q - plate(q) * 1.3 - 6) / 104) + k.text(0, q / 2 - 4 - plate(q) * .52, name(a), { size: plate(q), fit: w - 7 }) + '</g>';
            };
            (d.pair ? [0, 1, 2, 3] : Z).forEach(z => {
                const list = d.seed.filter(x => x[1] === z).map(x => [x[0], 1]).concat(d.cards.filter(a => s.in[a] === z).map(a => [a, 0]));
                list.forEach(([a, f], i) => { const [x, y, q, w] = cell(d, k, z, i, list.length); put(a, x, y, q, w, f, z); });
            });
            const left = d.cards.filter(a => s.in[a] === null);
            o += `<g data-slot="tray" aria-label="카드 놓는 자리">${A.r(...g.tray, 12, '#a86d32')}</g>`;
            left.forEach(a => { const [x, y, q, w] = home(d, k, s, a); put(a, x, y, q, w); });
            return o;
        },
        check(s, d, k) {
            const bad = d.cards.filter(a => s.in[a] !== where(d, a));
            if (!bad.length) return { ok: true, text: d.pair || d.label ? `카드 ${d.cards.length}장을 모두 알맞게 묶었어요.` : `${RULE[d.rule].g.map(x => `‘${x[0]}’`).join(', ')}로 묶였어요.` };
            const why = a => {
                if (!d.pair) return RULE[d.rule].why(a);
                const [x, y] = d.pair, z = where(d, a) ^ s.in[a], f = z & 1 ? x : y;
                return { wing: RULE.wing.why, leg6: legSay, leg0: legSay, leg4: legSay, egg: RULE.birth.why, sea: q => `${Kit.josa(name(q), '은/는')} ${sea.includes(q) ? '바다에 살아요' : '바다에 살지 않아요'}.`, shell: q => `${Kit.josa(name(q), '은/는')} 딱딱한 껍데기가 ${shell.includes(q) ? '있어요' : '없어요'}.` }[f](a);
            };
            return {
                ok: false, text: `카드 ${bad.length}장이 다른 곳에 있어요.`, marks: bad.map((a, i) => {
                    const z = s.in[a], list = d.seed.filter(x => x[1] === z).map(x => x[0]).concat(d.cards.filter(c => s.in[c] === z)), [x, y, q, w] = cell(d, k, z, list.indexOf(a), list.length);
                    return { x, y, w: w + 10, h: q + 10, text: i ? '' : why(a) };
                })
            };
        }
    });

    function geo(d, k) {
        const T = k.tall, n = zones(d).length;
        const tray = T ? [8, 440, 374, 144] : [20, 478, 984, 108];
        if (d.pair) {
            const q = T ? 128 : 206, a = T ? [135, 196] : [300, 250], b = T ? [255, 196] : [520, 250];
            return { tray, ring: [a, b], q, tags: T ? [[92, 46], [298, 46]] : [[210, 38], [610, 38]], out: T ? [8, 334, 374, 98] : [758, 26, 246, 440], outText: T ? [195, 350] : [881, 50] };
        }
        const hoops = T ? (n === 2 ? [[101, 226, 86, 196], [289, 226, 86, 196]] : n === 3 ? [[101, 122, 86, 94], [289, 122, 86, 94], [195, 330, 180, 90]] : [[101, 122, 86, 94], [289, 122, 86, 94], [101, 330, 86, 94], [289, 330, 86, 94]])
            : n === 2 ? [[276, 248, 208, 202], [748, 248, 208, 202]] : n === 3 ? [[184, 248, 146, 202], [512, 248, 146, 202], [840, 248, 146, 202]] : [[142, 248, 112, 202], [389, 248, 112, 202], [635, 248, 112, 202], [882, 248, 112, 202]];
        return { tray, hoops };
    }
    function lens(a, b, q) {
        const mx = (a[0] + b[0]) / 2, h = Math.sqrt(q * q - Math.pow((b[0] - a[0]) / 2, 2));
        return `M${mx} ${a[1] - h}A${q} ${q} 0 0 1 ${mx} ${a[1] + h}A${q} ${q} 0 0 1 ${mx} ${a[1] - h}Z`;
    }
    function hoop(p, q, c) { return `<g pointer-events="none" fill="none"><circle cx="${p[0]}" cy="${p[1]}" r="${q}" stroke="#1d2a38" stroke-width="18"/><circle cx="${p[0]}" cy="${p[1]}" r="${q}" stroke="${c}" stroke-width="12"/><circle cx="${p[0]}" cy="${p[1]}" r="${q}" stroke="#fff" stroke-width="12" stroke-dasharray="14 46"/></g>`; }
    function tag(x, y, str, c, k, size) {
        const w = Math.max(54, str.length * size * .92 + 24), h = size * 1.75;
        return `<g pointer-events="none">${Art.ink(Art.r(x - w / 2, y - h / 2, w, h, 7, '#fff'))}${k.text(x, y, str, { size, fill: c })}</g>`;
    }
    /* 묶음 z 안에서 i번째 카드의 자리와 크기 */
    function cell(d, k, z, i, n) {
        const T = k.tall, g = geo(d, k);
        let cx, cy, w, h;
        if (d.pair) {
            const [a, b] = g.ring;
            if (z === 0) [cx, cy, w, h] = T ? [195, 394, 360, 74] : [881, 262, 216, 380];
            else if (z === 3) [cx, cy, w, h] = T ? [195, 196, 78, 190] : [410, 250, 150, 300];
            else [cx, cy, w, h] = T ? [z === 1 ? 62 : 328, 200, 86, 190] : [z === 1 ? 192 : 628, 254, 150, 270];
        } else { const [x, y, rx, ry] = g.hoops[zones(d).indexOf(z)]; cx = x; cy = y + (T ? 7 : 8); w = rx * (T ? 1.84 : 1.5); h = T ? ry * 2 - 34 : ry * 1.42; }
        /* 작은 화면에서는 긴 이름이 들어가도록 카드를 옆으로 넓힌다 */
        let best = null;
        for (let c = 1; c <= n; c++) {
            const r = Math.ceil(n / c), q = Math.min(w / c - 6, h / r - 6, T ? 74 : 112), m = T ? Math.max(q, Math.min(w / c - 6, q * 1.5)) : q, v = q + (m - q) * .3;
            if (!best || v > best[0]) best = [v, c, r, q, m];
        }
        const [, c, r, q, m] = best, row = Math.floor(i / c), inRow = row === r - 1 ? n - c * (r - 1) : c;
        return [cx + (i % c - (inRow - 1) / 2) * (m + 6), cy + (row - (r - 1) / 2) * (q + 6), q, m];
    }
    function mid(d, k, z) { const q = cell(d, k, z, 0, 1); return [q[0], q[1]]; }
    /* 아직 놓지 않은 카드의 자리. 카드를 빼도 다른 카드가 움직이지 않는다 */
    function home(d, k, s, a) {
        const T = k.tall, n = d.cards.length, i = d.cards.indexOf(a), c = T ? Math.ceil(n / 2) : n, q = T ? Math.min(66, 366 / c - 6) : Math.min(96, 976 / c - 8), g = geo(d, k).tray;
        const row = T ? Math.floor(i / c) : 0, inRow = T && row === 1 ? n - c : c;
        return [g[0] + g[2] / 2 + (i % c - (inRow - 1) / 2) * (q + 6), T ? g[1] + 38 + row * 69 : g[1] + g[3] / 2 - 1, q, q];
    }
})();
