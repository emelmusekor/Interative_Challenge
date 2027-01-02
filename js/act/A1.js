/* 데이터 정밀 관찰: 사진 속 얼굴을 부분마다 나누어 보고 똑같은 얼굴을 만든다 */
(function () {
    'use strict';
    const INK = '#1d2a38', A = Art;
    const PART = { hair: ['머리', 6], brow: ['눈썹', 4], eye: ['눈', 5], nose: ['코', 4], mouth: ['입', 5], glass: ['안경', 4], mole: ['점', 4], gap: ['눈 사이', 3], wide: ['입 크기', 3], ear: ['귀걸이', 4] };
    /* [고를 부분, 부분마다 보기 수, 사진이 기운 정도] */
    const ALL = ['hair', 'brow', 'eye', 'nose', 'mouth', 'glass', 'mole', 'gap', 'wide', 'ear'];
    const PLAN = [['hair eye mouth', 3, 0], ['hair eye nose mouth', 3, 0], ['hair brow eye mouth', 4, 0], ['hair brow eye nose mouth', 4, 0], ['hair brow eye nose mouth glass', 4, 0], ['hair eye nose mouth glass mole', 5, 0], ['hair eye nose mouth gap', 5, 0],
    ['hair brow eye mouth gap wide', 5, 0], ['hair brow eye nose mouth gap mole', 6, 0], ['hair brow eye nose mouth glass mole gap', 6, 0], ['hair brow eye nose mouth glass mole gap wide', 6, 0], [0, 6, 0], ['hair brow eye nose mouth gap mole', 6, 28], ['hair brow eye nose mouth glass mole ear', 6, -40], [0, 6, 35],
    ['hair brow eye nose mouth mole ear', 6, 90], ['hair brow eye nose mouth glass mole gap ear', 6, -90], [0, 6, 90], ['hair brow eye nose mouth mole gap ear', 6, 180], [0, 6, 180]];
    const GAP = [23, 32, 42], WIDE = [.68, 1, 1.38], SPOT = [[20, -62], [-42, 24], [42, 24], [-14, 72]];
    const why = {
        hair: () => '머리 모양이 사진과 달라요.', brow: () => '눈썹 모양이 사진과 달라요.', eye: () => '눈 모양이 사진과 달라요.', nose: () => '코 모양이 사진과 달라요.', mouth: () => '입 모양이 사진과 달라요.', glass: () => '안경이 사진과 달라요.', mole: () => '점 자리가 사진과 달라요.', ear: () => '귀걸이가 사진과 달라요.',
        gap: (a, b) => `사진보다 눈 사이가 ${a > b ? '멀어요' : '가까워요'}.`, wide: (a, b) => `사진보다 입이 ${a > b ? '커요' : '작아요'}.`
    };

    const front = (i, H) => ['M-75-14C-84-112 84-112 75-14C64-50 40-60 8-58C-24-56-58-52-75-14Z', 'M-75-6C-86-114 86-114 75-6C64-46 24-54 0-76C-24-54-64-46-75-6Z', '', 'M-76-14L-96-62L-64-58L-66-102L-30-82L-4-120L20-84L56-108L58-62L94-66L76-14C50-67-50-67-76-14Z', 'M-75-8C-84-112 84-112 75-8C58-58 14-44 0-82C-14-44-58-58-75-8Z', 'M-80 40C-100-116 100-116 80 40C76 50 62 48 60 38L66-28C40-62-40-62-66-28L-60 38C-62 48-76 50-80 40Z'][i];
    function hairBack(i, H) {
        if (i === 1) return A.p('M-76-20C-96 30-92 96-82 124H82C92 96 96 30 76-20Z', H);
        if (i === 4) return A.c(-90, -44, 26, H) + A.c(90, -44, 26, H);
        return '';
    }
    function hairFront(i, H) {
        if (i === 2) return [[-76, -22], [-72, -56], [-48, -82], [-16, -94], [18, -94], [50, -82], [73, -56], [76, -22]].map(p => A.c(p[0], p[1], 22, H)).join('') + A.p('M-70-30C-60-90 60-90 70-30C50-62-50-62-70-30Z', H, 'stroke="none"');
        return A.p(front(i), H);
    }
    const two = (g, f) => f(-g, 1) + f(g, -1);
    const draw = {
        brow: (i, g) => two(g, (x, s) => A.l([`M${x - 15}-38H${x + 15}`, `M${x - 15 * s}-47L${x + 14 * s}-35`, `M${x - 15 * s}-33L${x + 14 * s}-47`, `M${x - 16}-34Q${x}-54 ${x + 16}-34`][i], 7)),
        eye: (i, g, H) => two(g, (x, s) => [
            A.c(x, -10, 9.500, INK, 'stroke="none"') + A.c(x + 3, -13.500, 3, '#fff', 'stroke="none"'),
            A.l(`M${x - 13}-5Q${x}-22 ${x + 13}-5`, 6),
            A.e(x, -10, 14, 16, '#fff') + A.c(x, -8, 8, INK, 'stroke="none"') + A.c(x + 3, -11.500, 2.800, '#fff', 'stroke="none"'),
            A.p(`M${x - 15}-12H${x + 15}C${x + 13} 4 ${x - 13} 4 ${x - 15}-12Z`, '#fff') + A.p(`M${x - 7}-12H${x + 7}C${x + 6} 0 ${x - 6} 0 ${x - 7}-12Z`, INK, 'stroke="none"'),
            A.c(x, -8, 9, INK, 'stroke="none"') + A.c(x + 3, -11, 3, '#fff', 'stroke="none"') + A.l(`M${x - 8 * s}-14L${x - 17 * s}-20M${x - 3 * s}-17L${x - 8 * s}-26M${x + 3 * s}-17L${x + 2 * s}-27`, 3.500)][i]),
        nose: (i, g, H, S) => [A.l('M-6 16Q0 23 6 16', 4.500), A.l('M4-8L-9 20Q0 27 9 19', 4.500), A.c(0, 14, 11, S[1]), A.p('M-19 18C-18 8-8 8 0 10C8 8 18 8 19 18C16 27 7 22 0 25C-7 22-16 27-19 18Z', S[1])][i],
        mouth: (i, g, H, S, w) => `<g transform="translate(0 48) scale(${w} 1)">` + [A.l('M-22-6Q0 18 22-6', 5.500), A.p('M-22-9H22C18 20-18 20-22-9Z', '#a3272c') + A.p('M-11 8C-6 1 6 1 11 8C6 13-6 13-11 8Z', '#f27e7e', 'stroke="none"'), A.l('M-19 0H19', 5.500), A.l('M-20 8Q0-14 20 8', 5.500), A.r(-23, -9, 46, 18, 8, '#fff') + A.l('M-23 0H23M-11-9V9M0-9V9M11-9V9', 2.500)][i] + '</g>',
        glass: (i, g) => i === 0 ? '' : two(g, x => i === 1 ? A.c(x, -9, 21, 'none', 'stroke-width="4.500"') : i === 2 ? A.r(x - 21, -26, 42, 33, 4, 'none', 'stroke-width="4.500"') : A.p(`M${x} 16C${x - 36}-8 ${x - 20}-36 ${x}-20C${x + 20}-36 ${x + 36}-8 ${x} 16Z`, 'none', 'stroke-width="4.500"')) + (g > 22 ? A.l(`M${-g + 21}-14H${g - 21}`, 4.500) : ''),
        mole: i => A.c(SPOT[i][0], SPOT[i][1], 5.500, '#5a3322', 'stroke="none"'),
        ear: i => (i & 1 ? A.star(-84, 30, 11, '#ffcd3c') : '') + (i & 2 ? A.star(84, 30, 11, '#ffcd3c') : '')
    };
    const head = S => A.e(-72, 4, 13, 18, S[0]) + A.e(72, 4, 13, 18, S[0]) + A.e(0, 0, 72, 88, S[0]);
    /* v에 없는 부분은 그리지 않는다 */
    function face(v, L) {
        const g = GAP[v.gap === undefined || v.gap === null ? 1 : v.gap], w = WIDE[v.wide === undefined || v.wide === null ? 1 : v.wide], has = p => v[p] !== undefined && v[p] !== null, put = p => has(p) ? draw[p](v[p], g, L.H, L.S, w) : '';
        return A.ink((has('hair') ? hairBack(v.hair, L.H) : '') + A.p('M-84 146C-84 108-40 100 0 100C40 100 84 108 84 146Z', L.T) + A.r(-20, 72, 40, 36, 12, L.S[0]) + head(L.S) + (has('hair') ? hairFront(v.hair, L.H) : '') + put('brow') + put('eye') + put('nose') + put('mouth') + put('mole') + put('glass') + put('ear'), 4);
    }
    const TIDY = { nose: 0, gap: 1, wide: 1 };
    const full = (d, v) => Object.assign({}, Object.fromEntries(Object.entries(TIDY).filter(([p]) => !d.parts.includes(p))), v);

    Kit.start({
        id: 'A1', name: '몽타주 만들기',
        todo: '사진과 똑같은 얼굴이 되도록 부분마다 골라 넣으세요.',
        sub: d => Math.abs(d.turn) === 180 ? '사진이 거꾸로 붙어 있어요.' : Math.abs(d.turn) === 90 ? '사진이 옆으로 누워 있어요.' : d.turn ? '사진이 비스듬히 붙어 있어요.' : '',
        ai: '얼굴을 알아보는 AI는 눈 사이 거리나 코 길이 같은 특징을 숫자로 바꾸어 사진끼리 비교해요.',
        help: (d, s, k) => { const g = geo(d, k); return [['고칠 부분을 먼저 누르세요.', [g.tabs[1][0] + g.tabs[1][2] / 2, g.tabs[1][1] + 20]], ['보기 가운데 사진과 같은 것을 누르면 얼굴에 들어가요.', [g.opts[1][0] + g.opts[1][2] / 2, g.opts[1][1] + g.opts[1][3] / 2]], ['다 채우면 사진과 한 부분씩 비교해 보고 확인을 누르세요.', [g.photo[0], g.photo[1]]]]; },
        make(lv) {
            const [p, n, turn] = PLAN[lv - 1], parts = p ? p.split(' ') : ALL, q = icRng('A1-' + lv), want = {}, opts = {};
            parts.forEach(a => {
                const m = PART[a][1], list = q.mix(Array.from({ length: m }, (_, i) => i)).slice(0, Math.min(m, n)).sort((x, y) => x - y);
                opts[a] = list;
                want[a] = q.pick(a === 'glass' || a === 'ear' ? list.filter(i => i) : a === 'gap' || a === 'wide' ? [0, 2].filter(i => list.includes(i)) : list);
            });
            return { parts, opts, want, turn, L: { S: q.pick([['#ffd9b3', '#f2b98a'], ['#f3c199', '#dd9c6c'], ['#d99a6c', '#bd7a4c'], ['#ffe3c8', '#f5c3a0']]), H: q.pick(['#3a2a22', '#6b3f22', '#20242e', '#c4713a']), T: q.pick(['#3b8bdb', '#2f8f4e', '#e2483d', '#8a4fbf']) } };
        },
        init: d => ({ on: d.parts[0], v: Object.fromEntries(d.parts.map(p => [p, null])) }),
        ready: (s, d) => d.parts.every(p => s.v[p] !== null),
        tap(a, s, d) {
            if (a.startsWith('part')) { s.on = a.slice(5); return; }
            const fresh = s.v[s.on] === null;
            s.v[s.on] = Number(a.slice(3));
            if (fresh) { const next = d.parts.find(p => s.v[p] === null); if (next) s.on = next; }
        },
        draw(s, d, k) {
            const g = geo(d, k), T = k.tall, f = g.face;
            let o = k.bg('#efc25a');
            for (let i = -12; i < 40; i++) o += A.r(i * 74, -1000, 3, 3000, 0, '#e3b043');
            /* 붙여 둔 사진 */
            const [x, y, w, h] = g.photo, tape = (a, b, r) => `<rect x="${a - 26}" y="${b - 9}" width="52" height="18" fill="#dcebf3" stroke="${INK}" stroke-width="2" transform="rotate(${r} ${a} ${b})"/>`;
            o += `<g transform="translate(${x} ${y}) rotate(${Math.abs(d.turn) < 60 ? d.turn / 4 : 0})">` + A.ink(A.r(-w / 2, -h / 2, w, h, 4, '#fff')) + A.r(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 2, '#9fd0e3') + `<clipPath id="ph"><rect x="${-w / 2 + 10}" y="${-h / 2 + 10}" width="${w - 20}" height="${h - 20}"/></clipPath><g clip-path="url(#ph)">${A.at(0, 0, A.at(0, -14, face(full(d, d.want), d.L)), f * (Math.abs(d.turn) === 90 ? g.side : Math.abs(d.turn) > 20 && Math.abs(d.turn) < 60 ? .9 : 1), d.turn)}</g>` + tape(0, -h / 2, -3) + '</g>';
            /* 이젤에 놓은 그림 */
            const [mx, my, mw, mh] = g.mine;
            if (!T) o += A.ink(A.l(`M${mx - 90} 596L${mx - 30} 20M${mx + 90} 596L${mx + 30} 20`, 17) + A.l(`M${mx - 90} 596L${mx - 30} 20M${mx + 90} 596L${mx + 30} 20`, 11, '#a5673f') + A.r(mx - mw / 2 - 16, my + mh / 2, mw + 32, 18, 4, '#a5673f'));
            o += A.ink(A.r(mx - mw / 2, my - mh / 2, mw, mh, 3, '#fffdf6'), 4) + A.at(mx, my - 14 * f, face(full(d, s.v), d.L), f);
            /* 부분 고르기 */
            d.parts.forEach((p, i) => { const [a, b, c, e] = g.tabs[i]; o += k.key(a, b, c, e, PART[p][0], 'part:' + p, { on: s.on === p, size: T ? 15 : 18, fill: s.v[p] === null ? '#fff' : '#cdebd6', label: PART[p][0] + (s.v[p] === null ? '' : ', 골랐음') }); });
            d.opts[s.on].forEach((v, i) => {
                const [a, b, c, e] = g.opts[i], on = s.v[s.on] === v;
                o += `<g data-tap="op:${v}" aria-label="${PART[s.on][0]} ${i + 1}번">` + A.r(a, b + 5, c, e, 9, INK) + A.ink(A.r(a, b, c, e, 9, on ? '#ffe27a' : '#fff'), on ? 5 : 3) + `<clipPath id="o${i}"><rect x="${a + 3}" y="${b + 3}" width="${c - 6}" height="${e - 6}" rx="6"/></clipPath><g clip-path="url(#o${i})">${A.at(a + c / 2, b + e / 2, thumb(s.on, v, d, s, k), Math.min(c / 150, e / 120))}</g></g>`;
            });
            return o;
        },
        check(s, d, k) {
            const bad = d.parts.filter(p => s.v[p] !== d.want[p]);
            if (!bad.length) return { ok: true, text: `${d.parts.length}군데가 사진과 모두 같아요.`, ring: [geo(d, k).mine[0], geo(d, k).mine[1], geo(d, k).mine[2] * .53, geo(d, k).mine[3] * .5] };
            const g = geo(d, k), f = g.face, e = GAP[s.v.gap === undefined ? 1 : s.v.gap];
            const spot = { hair: [0, -80, 34], brow: [-e, -40, 24], eye: [e, -10, 24], nose: [0, 14, 22], mouth: [0, 48, 30], glass: [0, -9, 34], mole: s.v.mole === undefined ? [0, 0] : SPOT[s.v.mole].concat(18), gap: [0, -10, 26], wide: [0, 48, 36], ear: [s.v.ear === 1 ? -84 : 84, 30, 22] };
            return { ok: false, text: bad.length === 1 ? '한 군데가 사진과 달라요.' : `${bad.length}군데가 사진과 달라요.`, marks: bad.map((p, i) => ({ x: g.mine[0] + spot[p][0] * f, y: g.mine[1] + (spot[p][1] - 14) * f, r: Math.max(15, spot[p][2] * f), down: spot[p][1] > 0 ? 0 : undefined, text: i ? '' : why[p](s.v[p], d.want[p]) })) };
        }
    });
    function thumb(p, v, d, s, k) {
        const L = d.L, S = L.S, g = GAP[s.v.gap === undefined || s.v.gap === null ? 1 : s.v.gap];
        if (p === 'hair') return A.at(0, 8, A.ink(hairBack(v, L.H) + head(S) + hairFront(v, L.H), 5), .5);
        if (p === 'mole') return A.at(0, 0, A.ink(head(S) + draw.eye(0, 32) + A.c(SPOT[v][0], SPOT[v][1], 9, '#5a3322', 'stroke="none"'), 5), .54);
        if (p === 'ear') return v ? A.at(0, 0, A.ink(head(S) + draw.eye(0, 32) + draw.ear(v), 5), .54) : k.text(0, 0, '없음', { size: 26 });
        if (p === 'glass' && !v) return k.text(0, 0, '없음', { size: 26 });
        if (p === 'gap') return A.at(0, 12, A.ink(draw.eye(s.v.eye === null || s.v.eye === undefined ? 0 : s.v.eye, GAP[v], L.H) + A.l(`M${-GAP[v]} 24H${GAP[v]}M${-GAP[v]} 17V31M${GAP[v]} 17V31`, 3, '#b3261e'), 4), 1);
        if (p === 'wide') return A.at(0, -58, A.ink(draw.mouth(s.v.mouth === null || s.v.mouth === undefined ? 0 : s.v.mouth, 0, L.H, S, WIDE[v]), 4), 1.2);
        const y = { brow: 40, eye: 10, nose: -14, mouth: -48, glass: 9 }[p], z = { brow: 1.15, eye: 1.15, nose: 2, mouth: 1.45, glass: 1.1 }[p];
        return `<g transform="scale(${z}) translate(0 ${y})">${A.ink(draw[p](v, p === 'glass' || p === 'eye' || p === 'brow' ? 33 : g, L.H, S, 1), 4)}</g>`;
    }
    function geo(d, k) {
        const n = d.parts.length, m = Math.max(...d.parts.map(p => d.opts[p].length));
        if (k.tall) {
            const c = n > 8 ? 5 : n > 6 ? 4 : n > 4 ? 3 : n, w = (374 - (c - 1) * 6) / c, y0 = 226 + Math.ceil(n / c) * 52 + 12, h = Math.min(140, (584 - y0) / Math.ceil(m / 3) - 12);
            return { photo: [100, 112, 180, 206], mine: [290, 112, 176, 206], face: .72, side: .8, tabs: d.parts.map((_, i) => [8 + (i % c) * (w + 6), 226 + Math.floor(i / c) * 52, w, 44]), opts: Array.from({ length: m }, (_, i) => [8 + (i % 3) * 126, y0 + Math.floor(i / 3) * (h + 10), 120, h]) };
        }
        const c = n > 6 ? 4 : n > 4 ? 3 : n > 3 ? 2 : 3, rows = Math.ceil(n / c), w = (308 - (c - 1) * 8) / c, y0 = 20 + rows * 56 + 12, r = Math.ceil(m / 2), h = Math.min(170, (578 - y0) / r - 12);
        return { photo: [180, 292, 300, 424], mine: [512, 276, 290, 420], face: 1.38, side: .92, tabs: d.parts.map((_, i) => [700 + (i % c) * (w + 8), 20 + Math.floor(i / c) * 56, w, 46]), opts: Array.from({ length: m }, (_, i) => [700 + (i % 2) * 158, y0 + Math.floor(i / 2) * (h + 12), 150, h]) };
    }
})();
