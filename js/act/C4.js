/* 데이터 검증: AI가 수족관 그림을 보고 쓴 기사를 그림과 한 문장씩 맞춰 본다 */
(function () {
    'use strict';
    const INK = '#1d2a38', A = Art, { p, c, e, r, l } = Art, J = Kit.josa;
    const eyeR = (x, y) => c(x, y, 5.5, '#fff') + c(x + 1.5, y, 2.8, INK, 'stroke="none"');
    /* 색마다 몸 모양도 다르다. 빨간 것은 둥글고, 노란 것은 높고, 파란 것은 길다 */
    const FISH = {
        red: ['빨간', s => p('M-26 0L-50-22C-44-8-44 8-50 22Z', '#c4352b') + e(0, 0, 33, 24, '#e2483d') + (s ? l('M-12-15V15M3-18V18', 7, '#fff') : '') + p('M-4 6C-14 8-16 18-10 20C-2 20 4 14 4 8Z', '#c4352b') + eyeR(18, -6)],
        yellow: ['노란', s => p('M-20 0L-44-20C-38-6-38 6-44 20Z', '#e0a41c') + p('M34 0C22-30-2-40-14-40C-8-26-22-14-26 0C-22 14-8 26-14 40C-2 40 22 30 34 0Z', '#ffcd3c') + (s ? l('M-9-22V22M7-24V24', 6, '#8a5630') : '') + eyeR(18, -4)],
        blue: ['파란', s => p('M-36 0L-56-18L-50 0L-56 18Z', '#1f6fa8') + e(0, 0, 42, 16, '#3b8bdb') + (s ? l('M-22-7V7M-8-9V9M6-9V9', 6, '#fff') : '') + p('M-6-15C-2-26 10-26 14-14Z', '#1f6fa8') + eyeR(28, -4)]
    };
    const LIVE = {
        crab: ['게', () => A.animal('crab')], star: ['불가사리', () => A.star(0, 4, 44, '#f08a24') + c(-9, 0, 4, INK) + c(9, 0, 4, INK) + l('M-7 12C-3 16 3 16 7 12', 3)],
        chest: ['보물 상자', () => r(-38, -6, 76, 38, 3, '#a5673f') + p('M-38-6C-38-34 38-34 38-6Z', '#c98b52') + r(-38, -9, 76, 8, 1, '#8a5630') + r(-9, -14, 18, 22, 3, '#ffcd3c') + c(0, -2, 3.5, INK)],
        octopus: ['문어', () => A.animal('octopus')], turtle: ['거북', () => A.animal('turtle')],
        jelly: ['해파리', () => l('M-22 0C-28 14-16 22-22 38M-7 2C-12 18-2 24-7 42M8 2C3 18 13 24 8 42M22 0C16 14 28 22 22 38', 5, '#c27ab0') + p('M-36 4C-36-46 36-46 36 4C26-2 18 6 9 2C2 6-4 6-10 2C-18 6-26-2-36 4Z', '#f27ea6') + c(-9, -14, 4, INK) + c(9, -14, 4, INK)]
    };
    const LOW = ['crab', 'star', 'chest'], HIGH = ['octopus', 'turtle', 'jelly'];
    const SIDE = { l: '왼쪽', r: '오른쪽' };
    /* [물고기, 다른 것, 문장, 알 수 없는 문장, 문장 종류] */
    const PLAN = [[4, 2, 3, 0, 'total exist color'], [5, 2, 3, 0, 'total exist color'], [5, 3, 4, 0, 'total exist color more'], [6, 3, 4, 0, 'color more side'], [6, 3, 4, 0, 'big dir side total'], [7, 3, 5, 0, 'color more side big high'], [7, 4, 5, 0, 'stripe dir high exist side'], [8, 4, 5, 0, 'all stripe more high big'], [8, 4, 6, 0, 'all stripe more high color side'], [9, 4, 6, 0, 'all look color more dir big high'],
    [6, 3, 4, 1, 'color exist side more'], [7, 3, 5, 1, 'color more side big total'], [8, 4, 5, 2, 'all more high stripe'], [8, 4, 5, 2, 'look dir side color'], [9, 4, 6, 2, 'all look more high big'], [9, 5, 6, 2, 'stripe look side color all'], [10, 5, 6, 2, 'all look more big dir high'], [10, 5, 6, 3, 'all look more stripe'], [11, 5, 6, 2, 'all look more stripe side color'], [12, 5, 6, 3, 'all look more total']];

    const fish = (d, f) => d.items.filter(z => z.fish && (!f || f(z))), one = (d, a) => d.items.find(z => z.id === a);
    const off = (q, n) => n + (n < 2 || q.yes(.5) ? 1 : -1);
    const COLORS = Object.keys(FISH);
    /* 문장 만들기. want가 참이면 맞는 문장, 거짓이면 틀린 문장을 돌려준다. 만들 수 없으면 null */
    const SAY = {
        total(d, q, want) { const all = fish(d), n = all.length; return { t: `물고기는 모두 ${want ? n : off(q, n)}마리예요.`, why: `물고기를 세어 보면 ${n}마리예요.`, see: all, count: 1 }; },
        color(d, q, want) { const a = q.pick(COLORS), all = fish(d, z => z.fish === a), n = all.length; return n && { t: `${FISH[a][0]} 물고기는 ${want ? n : off(q, n)}마리예요.`, why: `${FISH[a][0]} 물고기는 ${n}마리예요.`, see: all, count: 1, tag: a }; },
        stripe(d, q, want) { const all = fish(d, z => z.stripe), n = all.length; return n > 1 && { t: `줄무늬가 있는 물고기는 ${want ? n : off(q, n)}마리예요.`, why: `줄무늬가 있는 물고기는 ${n}마리예요.`, see: all, count: 1 }; },
        look(d, q, want) { const a = q.pick(COLORS), s = q.pick(['l', 'r']), all = fish(d, z => z.fish === a && z.look === s), n = all.length; return n && fish(d, z => z.fish === a).length > n && { t: `${s === 'l' ? '왼쪽' : '오른쪽'}을 보는 ${FISH[a][0]} 물고기는 ${want ? n : off(q, n)}마리예요.`, why: `${s === 'l' ? '왼쪽' : '오른쪽'}을 보는 ${FISH[a][0]} 물고기는 ${n}마리예요.`, see: all, count: 1, tag: a }; },
        more(d, q, want) { const [a, b] = q.take(COLORS, 2), x = fish(d, z => z.fish === a), y = fish(d, z => z.fish === b); return x.length && y.length && x.length > y.length === want && { t: `${FISH[a][0]} 물고기가 ${FISH[b][0]} 물고기보다 많아요.`, why: `${FISH[a][0]} 물고기는 ${x.length}마리, ${FISH[b][0]} 물고기는 ${y.length}마리예요.`, see: x.concat(y) }; },
        exist(d, q, want) { const no = q.yes(.5), a = q.pick(['crab', 'star', 'octopus', 'turtle', 'jelly']), here = one(d, a); return !!here === (no ? !want : want) && { t: no ? `${J(LIVE[a][0], '은/는')} 없어요.` : `${J(LIVE[a][0], '이/가')} 있어요.`, why: here ? `여기에 ${J(LIVE[a][0], '이/가')} 있어요.` : `그림 어디에도 ${J(LIVE[a][0], '이/가')} 없어요.`, see: here ? [here] : [] }; },
        side(d, q, want) { const [a, b] = q.take(d.items.filter(z => !z.fish), 2); if (!b || Math.abs(a.x - b.x) < .28) return null; const real = a.x < b.x ? 'l' : 'r', s = want ? real : real === 'l' ? 'r' : 'l'; return { t: `${J(a.name, '은/는')} ${b.name}의 ${SIDE[s]}에 있어요.`, why: `${J(a.name, '은/는')} ${b.name}의 ${SIDE[real]}에 있어요.`, see: [a, b] }; },
        high(d, q, want) { const [a, b] = q.take(d.items.filter(z => !z.fish), 2); return b && a.row !== b.row && a.row < b.row === want && { t: `${J(a.name, '이/가')} ${b.name}보다 위에 있어요.`, why: `${J(a.name, '이/가')} ${b.name}보다 ${want ? '위' : '아래'}에 있어요.`, see: [a, b] }; },
        big(d, q, want) { const z = fish(d, v => v.big)[0], a = want ? z.fish : q.pick(COLORS.filter(v => v !== z.fish)); return { t: `가장 큰 물고기는 ${FISH[a][0]} 물고기예요.`, why: `가장 큰 물고기는 ${FISH[z.fish][0]} 물고기예요.`, see: [z] }; },
        dir(d, q, want) { const s = fish(d)[0].look, no = fish(d, z => z.look !== s); return want ? !no.length && { t: `물고기는 모두 ${SIDE[s]}을 보고 있어요.`, why: `모두 ${SIDE[s]}을 보고 있어요.`, see: fish(d) } : no.length > 0 && no.length < 3 && { t: `물고기는 모두 ${SIDE[s]}을 보고 있어요.`, why: '반대쪽을 보는 물고기가 있어요.', see: no }; },
        all(d, q, want) { const a = q.pick(COLORS), g = fish(d, z => z.fish === a), no = g.filter(z => !z.stripe); return g.length > 1 && no.length < g.length && !no.length === want && { t: `${FISH[a][0]} 물고기는 모두 줄무늬가 있어요.`, why: want ? `${FISH[a][0]} 물고기 ${g.length}마리에 모두 줄무늬가 있어요.` : '줄무늬가 없는 물고기가 있어요.', see: want ? g : no, tag: a }; }
    };
    /* 그림만 보고는 알 수 없는 문장. [문장, 까닭, 그림에 있어야 하는 것] */
    const HIDDEN = [['수족관 물은 24도예요.', '그림에는 온도계가 없어요.'], ['거북은 올해 열 살이에요.', '그림만 보고는 나이를 알 수 없어요.', 'turtle'], ['물고기들은 아침을 먹었어요.', '그림에는 아침에 있었던 일이 나오지 않아요.'], ['노란 물고기가 가장 빨리 헤엄쳐요.', '멈춘 그림으로는 빠르기를 알 수 없어요.'], ['문어는 어제 새로 왔어요.', '그림에는 언제 왔는지 나오지 않아요.', 'octopus'], ['보물 상자 안에는 진주가 있어요.', '상자가 닫혀 있어서 안이 보이지 않아요.', 'chest'], ['사람들은 게를 가장 좋아해요.', '그림에는 사람들의 생각이 나오지 않아요.', 'crab'], ['수족관은 토요일에도 문을 열어요.', '그림에는 문 여는 날이 나오지 않아요.'], ['해파리는 밤에 더 밝게 빛나요.', '그림에는 밤의 모습이 나오지 않아요.', 'jelly']];
    const OPT = [['o', '맞아요'], ['x', '틀려요'], ['q', '알 수 없어요']];

    Kit.start({
        id: 'C4', name: '수족관 그림과 기사',
        todo: d => d.q ? '그림과 맞으면 O, 다르면 X, 그림으로 알 수 없으면 ?를 누르세요.' : '문장이 그림과 맞으면 O, 다르면 X를 누르세요.',
        sub: 'AI 기자가 수족관 그림을 보고 기사를 썼어요.',
        ai: 'AI가 쓴 글에도 틀린 문장이 섞일 수 있어서 근거가 되는 자료와 하나씩 맞춰 봐야 해요.',
        help: (d, s, k) => { const g = geo(d, k), b = g.opt(0, 0); return [['먼저 문장을 읽고 그림에서 그 내용을 찾으세요.', [g.row(0)[0] + 40, g.row(0)[1] + 20]], ['세거나 비교해서 그림과 맞는지 확인하세요.', [g.pic[0] + g.pic[2] / 2, g.pic[1] + g.pic[3] / 2]], ['그림과 맞으면 O, 다르면 X를 누르세요.', [b[0] + b[2] / 2, b[1] + b[3] / 2]]].concat(d.q ? [['그림에 나오지 않는 내용이면 ?를 누르세요. 그럴듯해도 근거가 없으면 알 수 없어요.', [g.opt(0, 2)[0] + 20, g.opt(0, 2)[1] + 20]]] : []); },
        make(lv) {
            const [n, m, lines, hid, kinds] = PLAN[lv - 1], use = kinds.split(' ');
            for (let t = 0; ; t++) {
                const q = icRng(`C4-${lv}-${t}`), d = { items: [], q: hid ? 1 : 0 };
                const spots = (rows) => q.mix(rows.flatMap(y => [0, 1, 2, 3, 4].map(x => [x, y])));
                const low = q.take(LOW, Math.min(LOW.length, Math.ceil(m / 2))), high = q.take(HIGH, m - low.length), floor = spots([3]), sea = spots([0, 1, 2]);
                const put = (id, [x, y], more) => d.items.push(Object.assign({ id, x: (x + .5) / 5, row: y, y: (y + .5) / 4, dx: q.int(-6, 6), dy: q.int(-8, 8) }, more));
                low.forEach(a => put(a, floor.pop(), { name: LIVE[a][0] })); high.forEach(a => put(a, sea.pop(), { name: LIVE[a][0] }));
                const same = use.includes('dir') ? q.pick([0, 1, 2]) : n, side = q.pick(['l', 'r']);
                for (let i = 0; i < n; i++) put('f' + i, sea.pop(), { fish: i < 3 ? COLORS[i] : q.pick(COLORS), big: !i, stripe: q.yes(.55), look: use.includes('dir') ? (i < n - same ? side : side === 'l' ? 'r' : 'l') : q.pick(['l', 'r']) });
                d.items.filter(z => z.fish).forEach((z, i, list) => { if (!i) { const a = q.pick(COLORS); z.fish = a; } });
                if (COLORS.some(a => !fish(d, z => z.fish === a).length)) continue;
                d.weeds = floor.slice(0, 2).map(v => (v[0] + .5) / 5);
                /* 문장 고르기 */
                const list = [], order = q.mix(use.concat(use)), truth = q.mix(Array.from({ length: lines - hid }, (_, i) => i % 2 === 0));
                for (const a of order) { if (list.length === lines - hid) break; const want = truth[list.length], z = SAY[a](d, q, want); if (!z || list.some(v => v.t === z.t || v.kind === a && (!z.tag || v.tag === z.tag))) continue; list.push(Object.assign(z, { kind: a, v: want ? 'o' : 'x', see: z.see.map(v => v.id) })); }
                if (list.length < lines - hid) continue;
                q.take(HIDDEN.filter(h => !h[2] || one(d, h[2])), hid).forEach(h => list.push({ t: h[0], why: h[1], see: h[2] ? [h[2]] : [], v: 'q' }));
                if (list.length < lines) continue;
                d.say = q.mix(list);
                return d;
            }
        },
        init: d => ({ a: d.say.map(() => null) }),
        ready: s => s.a.every(v => v !== null),
        tap(a, s) { const [i, v] = a.split(':'); s.a[i] = s.a[i] === v ? null : v; },
        draw(s, d, k) {
            const g = geo(d, k), T = k.tall, [x, y, w, h] = g.pic;
            let o = k.bg('#2c5a66');
            o += A.ink(r(x - 7, y - 7, w + 14, h + 14, 12, '#16303a'), 3) + r(x, y, w, h, 6, '#5cb8d6') + r(x, y, w, h * .3, 6, '#7ccbe3') + `<path d="M${x} ${y + h * .84}C${x + w * .3} ${y + h * .78} ${x + w * .6} ${y + h * .9} ${x + w} ${y + h * .82}V${y + h - 6}Q${x + w} ${y + h} ${x + w - 6} ${y + h}H${x + 6}Q${x} ${y + h} ${x} ${y + h - 6}Z" fill="#f0d79a"/>`;
            d.weeds.forEach((v, i) => { o += A.at(x + v * w, y + h * (i ? .83 : .87), A.weed(), g.u * 1.05); });
            [[.07, .3], [.93, .55], [.49, .08]].forEach(([u, v]) => { o += c(x + u * w, y + v * h, g.u * 7, 'none', 'stroke="#d9f1f8" stroke-width="2.500"') + c(x + u * w + g.u * 9, y + v * h - g.u * 17, g.u * 4, 'none', 'stroke="#d9f1f8" stroke-width="2.500"'); });
            d.items.forEach(z => { const [u, v] = g.at(z), a = z.fish ? FISH[z.fish][1](z.stripe) : LIVE[z.id][1](); o += A.at(u, v, A.ink(z.look === 'l' ? A.flip(a) : a, 3.2), g.u * (z.fish ? (z.big ? 1.06 : .68) : .78)); });
            /* 기사 */
            const [px, py, pw, ph] = g.page;
            o += r(px + 5, py + 6, pw, ph, 3, '#16303a') + A.ink(r(px, py, pw, ph, 3, '#fdfbf4'), 3);
            if (!T) o += k.text(px + pw / 2, py + 27, '오늘의 수족관', { size: 26 }) + r(px + 14, py + 48, pw - 28, 3, 0, INK);
            d.say.forEach((z, i) => {
                const [u, v, rw, rh] = g.row(i), tw = g.opt(i, 0)[0] - u - 10;
                if (i) o += r(u, v - 1, rw, 2, 0, '#d8d2c2');
                o += k.text(u + 4, v + rh / 2, z.t, { size: T ? 15.5 : d.say.length < 5 ? 23 : 20, w: tw, at: 'start', lh: 1.28 });
                OPT.slice(0, d.q ? 3 : 2).forEach(([a, name], j) => {
                    const [bx, by, bw, bh] = g.opt(i, j), on = s.a[i] === a, m = [bx + bw / 2, by + bh / 2], f = on ? '#fff' : INK, q = bw * .2;
                    o += `<g data-tap="${i}:${a}" aria-label="${i + 1}번 문장 ${name}">` + A.ink(r(bx, by, bw, bh, 8, on ? { o: '#1b7f45', x: '#b3261e', q: '#5b4a8a' }[a] : '#fff'), on ? 4 : 2.5) + (a === 'o' ? `<circle cx="${m[0]}" cy="${m[1]}" r="${q}" fill="none" stroke="${f}" stroke-width="5"/>` : a === 'x' ? l(`M${m[0] - q} ${m[1] - q}L${m[0] + q} ${m[1] + q}M${m[0] + q} ${m[1] - q}L${m[0] - q} ${m[1] + q}`, 5.5, f) : k.text(m[0], m[1], '?', { size: bw * .58, fill: f })) + '</g>';
                });
            });
            return o;
        },
        check(s, d, k) {
            const g = geo(d, k), bad = d.say.map((_, i) => i).filter(i => s.a[i] !== d.say[i].v);
            if (!bad.length) { const no = d.say.filter(z => z.v === 'x').length; return { ok: true, text: `틀린 문장 ${no}개를 모두 찾았어요.${d.q ? ' 알 수 없는 문장도 모두 골랐어요.' : ''}` }; }
            const marks = bad.map((i, n) => { const [x, y, w, h] = g.row(i); return { x: x + w / 2, y: y + h / 2, w: w + 4, h: h - 4, ...(n ? {} : water(d, k)), text: n ? '' : d.say[i].why !== d.say[i].t ? d.say[i].why : d.say[i].count ? `번호를 붙인 물고기를 세어 보세요. ${d.say[i].see.length}마리예요.` : '그림과 맞는 문장이에요. 동그라미 친 곳을 보세요.' }; }), z = d.say[bad[0]];
            z.see.forEach((id, n) => { const it = one(d, id), [x, y] = g.at(it); marks.push({ x, y, r: g.u * (it.big ? 62 : 46), see: z.count ? String(n + 1) : ' ' }); });
            return { ok: false, text: `${['한', '두', '세', '네', '다섯', '여섯'][bad.length - 1]} 문장을 다시 보세요.` + (!z.see.length ? '' : bad.length > 1 ? ' 첫 문장을 확인할 곳을 그림에 표시했어요.' : ' 확인할 곳을 그림에 표시했어요.'), marks };
        }
    });
    /* 말풍선은 수족관의 빈 물에 놓는다 */
    function water(d, k) {
        const g = geo(d, k), [x, y, w, h] = g.pic, a = k.tall ? 118 : 138, at = [];
        for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) at.push([x + a + (w - a * 2) * i / 5, y + 40 + (h - 80) * j / 11]);
        return { tie: true, at, keep: d.items.map(z => { const [u, v] = g.at(z), r = g.u * (z.big ? 58 : 42); return [u - r, v - r * .8, u + r, v + r * .8]; }) };
    }
    function geo(d, k) {
        const T = k.tall, n = d.say.length, m = d.q ? 3 : 2;
        const rh = T ? Math.min(66, 330 / n) : Math.min(150, 496 / n), b = T ? 45 : 56, step = T ? 48 : 64;
        const page = T ? [6, k.H - rh * n - 8, 378, rh * n + 4] : [522, 16, 484, 62 + rh * n], pic = T ? [14, 14, 362, page[1] - 30] : [24, 24, 470, 548];
        const u = Math.min(pic[2] / 5 / 94, pic[3] / 4 / 92), left = page[0] + (T ? 6 : 16), top = page[1] + (T ? 2 : 56), rw = page[2] - (T ? 12 : 32);
        return { page, pic, u, at: z => [Math.max(pic[0] + (z.big ? 62 : 46) * u, Math.min(pic[0] + pic[2] - (z.big ? 62 : 46) * u, pic[0] + z.x * pic[2] + z.dx * u)), pic[1] + z.y * pic[3] + (z.row === 3 ? -4 : z.dy) * u], row: i => [left, top + i * rh, rw, rh], opt: (i, j) => [left + rw - (m - j) * step + (step - b), top + i * rh + (rh - b) / 2, b, b] };
    }
})();
