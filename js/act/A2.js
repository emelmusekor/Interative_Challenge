/* 속성 분류: 두 별에 사는 외계인을 보고 무엇이 다른지 찾아 새 외계인을 나눈다 */
(function () {
    'use strict';
    const INK = '#1d2a38', A = Art;
    /* 외계인마다 다를 수 있는 곳. [값 개수, 값마다 말] */
    const PART = {
        eye: [3, v => `눈이 ${v + 1}개예요`], horn: [3, v => v ? `더듬이가 ${v}개예요` : '더듬이가 없어요'], body: [3, v => ['몸이 둥글어요', '몸이 네모나요', '몸이 세모예요'][v]],
        skin: [3, v => ['무늬가 없어요', '줄무늬예요', '점무늬예요'][v]], leg: [3, v => `다리가 ${v + 2}개예요`], arm: [2, v => v ? '팔을 내렸어요' : '팔을 들었어요'],
        mouth: [3, v => ['웃고 있어요', '입을 동그랗게 벌렸어요', '이가 보여요'][v]], tail: [2, v => v ? '꼬리가 있어요' : '꼬리가 없어요'], look: [2, v => v ? '오른쪽을 봐요' : '왼쪽을 봐요'], toe: [2, v => v ? '신발을 신었어요' : '맨발이에요']
    };
    /* 두 가지를 이어 말할 때 */
    const AND = { eye: v => `눈이 ${v + 1}개이고`, horn: v => v ? `더듬이가 ${v}개이고` : '더듬이가 없고', body: v => ['몸이 둥글고', '몸이 네모나고', '몸이 세모이고'][v], skin: v => ['무늬가 없고', '줄무늬이고', '점무늬이고'][v], leg: v => `다리가 ${v + 2}개이고`, tail: v => v ? '꼬리가 있고' : '꼬리가 없고', look: v => v ? '오른쪽을 보고' : '왼쪽을 보고', toe: v => v ? '신발을 신었고' : '맨발이고' };
    const WORD = { eye: '눈', horn: '더듬이', body: '몸 모양', skin: '무늬', leg: '다리', arm: '팔', mouth: '입', tail: '꼬리', look: '눈동자', toe: '발' };
    /* [달라지는 곳, 규칙에 쓰는 곳, 별마다 보기 수, 새 외계인 수] */
    const PLAN = [['body eye horn', 'body', 3, 3], ['eye horn skin', 'eye', 3, 4], ['horn body skin arm', 'horn', 3, 4], ['skin eye leg body', 'skin', 3, 5], ['leg skin horn body', 'leg', 3, 5], ['mouth eye body horn skin', 'mouth', 3, 5],
    ['tail eye horn body skin leg', 'tail', 3, 6], ['arm eye horn body skin mouth', 'arm', 3, 6], ['toe eye horn body skin leg arm', 'toe', 3, 6], ['look eye horn body skin leg arm', 'look', 3, 6], ['leg eye horn body skin mouth tail arm', 'leg', 2, 6], ['mouth eye horn body skin leg tail toe', 'mouth', 2, 6], ['look eye horn body skin leg tail toe mouth', 'look', 2, 6],
    ['eye horn body skin', 'eye horn', 4, 4], ['body skin horn leg eye', 'body skin', 4, 5], ['skin arm horn eye body', 'skin arm', 4, 6], ['tail mouth body eye skin horn', 'tail mouth', 4, 6], ['leg toe body eye skin horn', 'leg toe', 4, 6], ['look horn leg eye body skin mouth', 'look horn', 4, 6], ['toe look leg eye body skin horn tail', 'toe look', 4, 6]];
    const COLOR = ['#7cc46b', '#5db7d6', '#f0a0bd', '#b79be0', '#f2b84b', '#8fd1b8'];
    const here = k => k.tall ? '위쪽' : '왼쪽';
    const same = (a, b) => Object.keys(a).every(k => a[k] === b[k]);

    function alien(v, color) {
        const g = p => v[p] === undefined ? { eye: 1, horn: 1, body: 0, skin: 0, leg: 0, arm: 1, mouth: 0, tail: 0, look: -1, toe: 0 }[p] : v[p];
        const legs = [[-16, 16], [-20, 0, 20], [-25, -9, 9, 25]][g('leg')], dark = '#1d2a38';
        let o = g('tail') ? A.l('M24 24C48 30 56 14 46 4C40-2 34 4 38 10', 12) + A.l('M24 24C48 30 56 14 46 4C40-2 34 4 38 10', 6, color) : '';
        o += legs.map(x => A.r(x - 5, 26, 10, 20, 4, color) + (g('toe') ? A.p(`M${x - 7} 40H${x + 6}C${x + 13} 42 ${x + 12} 50 ${x + 10} 50H${x - 7}Z`, '#e2483d') : A.e(x + 1, 46, 8, 4.500, color))).join('');
        const arm = s => g('arm') ? `M${s * 30} 8C${s * 42} 12 ${s * 46} 22 ${s * 42} 32` : `M${s * 30} 8C${s * 44} 6 ${s * 48}-6 ${s * 45}-18`;
        o += [-1, 1].map(s => A.l(arm(s), 11) + A.l(arm(s), 5.500, color) + A.c(s * (g('arm') ? 42 : 45), g('arm') ? 33 : -20, 5.500, color)).join('');
        const horns = [[], [0], [-15, 15]][g('horn')];
        o += horns.map(x => A.l(`M${x * .8}-22Q${x}-36 ${x * 1.3}-46`, 4) + A.c(x * 1.3, -49, 5.500, '#ffcd3c')).join('');
        const shape = ['M0-36C25-36 37-18 37 2C37 22 24 32 0 32C-24 32-37 22-37 2C-37-18-25-36 0-36Z', 'M-28-34H28Q36-34 36-26V24Q36 32 28 32H-28Q-36 32-36 24V-26Q-36-34-28-34Z', 'M0-42C6-42 9-38 12-33L42 22Q46 32 36 32H-36Q-46 32-42 22L-12-33C-9-38-6-42 0-42Z'][g('body')];
        o += A.p(shape, color);
        const wide = g('body') === 2 ? 24 : 27;
        if (g('skin') === 1) o += A.l(`M${-wide - 7} 16H${-wide + 6}M${wide - 6} 16H${wide + 7}M${-wide - 9} 25H${-wide + 9}M${wide - 9} 25H${wide + 9}M${-wide - 2} 7H${-wide + 5}M${wide - 5} 7H${wide + 2}`, 4.500);
        if (g('skin') === 2) o += [[-wide, 12, 4], [wide, 10, 4.500], [-wide + 6, 24, 4], [wide - 5, 23, 4], [0, 27, 3.500]].map(q => A.c(q[0], q[1], q[2], dark, 'stroke="none"')).join('');
        const look = g('look') < 0 ? 0 : g('look') ? 3.400 : -3.400, ey = g('body') === 2 ? -4 : -10;
        o += [[0], [-11, 11], [-17, 0, 17]][g('eye')].map(x => A.c(x * (g('body') === 2 ? .85 : 1), ey, g('eye') === 0 ? 11 : 8, '#fff', 'stroke-width="2.500"') + A.c(x * (g('body') === 2 ? .85 : 1) + look, ey, g('eye') === 0 ? 5 : 4, dark, 'stroke="none"')).join('');
        o += [A.l('M-9 11Q0 20 9 11', 3.500), A.e(0, 14, 5.500, 6.500, '#7c1f2b', 'stroke-width="2.500"'), A.r(-10, 9, 20, 9, 3, '#fff', 'stroke-width="2.500"') + A.l('M-3 9V18M4 9V18', 2)][g('mouth')];
        return A.ink(o, 3);
    }

    Kit.start({
        id: 'A2', name: '외계인 나누기',
        todo: d => d.rule.length > 1 ? '두 별의 외계인은 두 가지가 달라요. 새 외계인을 제 별로 보내세요.' : '두 별의 외계인은 어디가 다를까요? 새 외계인을 제 별로 보내세요.',
        sub: (d, s, k) => k.picked !== null ? '보낼 별을 누르세요.' : d.rule.length > 1 ? `${here(k)} 별에는 두 가지가 모두 맞는 외계인만 살아요.` : '',
        ai: '사진을 나누는 AI도 이름표가 붙은 보기를 많이 보고, 처음 보는 사진이 어느 쪽인지 정해요.',
        help: (d, s, k) => { const g = geo(d, k); return [['별마다 살고 있는 외계인끼리 무엇이 같은지 살펴보세요.', [g.home[0][0][0], g.home[0][0][1]]], ['우주선에 탄 새 외계인을 끌어다 알맞은 별에 내려놓으세요. 누른 다음 별을 눌러도 돼요.', g.wait[0]]]; },
        side: (d, i) => d.rule.every(r => d.news[i].v[r[0]] === r[1]) ? 0 : 1,
        make(lv) {
            const [all, use, n, m] = PLAN[lv - 1], parts = all.split(' '), two = use.split(' ');
            for (let t = 0; t < 4000; t++) {
                const q = icRng(`A2-${lv}-${t}`), one = () => Object.fromEntries(parts.map(p => [p, q.int(0, PART[p][0] - 1)]));
                const rule = two.map(p => [p, q.int(0, PART[p][0] - 1)]), fit = v => rule.every(r => v[r[0]] === r[1]);
                const mk = (ok, miss) => { const v = one(); rule.forEach((r, i) => { if (ok || miss === 1 - i) v[r[0]] = r[1]; else if (v[r[0]] === r[1]) v[r[0]] = (r[1] + 1 + q.int(0, PART[r[0]][0] - 2)) % PART[r[0]][0]; }); return v; };
                const L = Array.from({ length: n }, () => mk(true)), R = Array.from({ length: n }, (_, i) => mk(false, rule.length > 1 ? i % 3 : undefined));
                if (n === 2) [L, R].forEach(z => parts.forEach(p => { if (!two.includes(p)) z[1][p] = (z[0][p] + 1 + q.int(0, PART[p][0] - 2)) % PART[p][0]; }));
                const fresh = Array.from({ length: m }, (_, i) => mk(i % 2 === 0, rule.length > 1 ? (i >> 1) % 3 : undefined));
                const every = L.concat(R, fresh);
                if (every.some((a, i) => every.some((b, j) => j > i && same(a, b)))) continue;
                /* 보기만 보고 말할 수 있는 규칙이 모두 새 외계인을 똑같이 나누어야 한다 */
                const ways = [];
                const says = c => x => c.every(r => x[r[0]] === r[1]);
                const single = parts.flatMap(p => Array.from({ length: PART[p][0] }, (_, v) => [[p, v]]));
                const pairs = single.flatMap((a, i) => single.slice(i + 1).filter(b => b[0][0] !== a[0][0]).map(b => [a[0], b[0]]));
                single.concat(pairs).forEach(c => { const f = says(c); if (L.every(f) && !R.some(f)) ways.push(f); if (rule.length < 2 && R.every(f) && !L.some(f)) ways.push(x => !f(x)); });
                if (!ways.length || fresh.some(x => ways.some(f => f(x) !== fit(x)))) continue;
                const tint = () => q.pick(COLOR), pack = list => list.map(v => ({ v, c: tint() }));
                return { rule, live: [pack(L), pack(R)], news: q.mix(pack(fresh)) };
            }
            throw new Error('A2 ' + lv);
        },
        init: d => ({ at: d.news.map(() => null) }),
        ready: s => s.at.every(v => v !== null),
        drop(a, slot, s) { s.at[Number(a)] = slot === '0' ? 0 : slot === '1' ? 1 : null; },
        draw(s, d, k) {
            const g = geo(d, k), T = k.tall;
            let o = k.bg('#1b1f4b');
            const q = icRng('A2-sky');
            for (let i = 0; i < 46; i++) o += A.c(q.int(4, k.W - 4), q.int(4, k.H - 4), q.pick([1.500, 2, 3]), '#fff', `opacity="${q.pick([.5, .8, 1])}"`);
            [0, 1].forEach(i => {
                const [x, y, w, h] = g.star[i], c = i ? ['#e9a24d', '#d48532', '#f4c98e'] : ['#58b7a6', '#3c9787', '#a5ded1'];
                o += `<g data-slot="${i}" aria-label="${T ? i ? '아래쪽' : '위쪽' : i ? '오른쪽' : '왼쪽'} 별">` + (T ? '' : A.ink(A.e(x, y + 10, w / 2 + 34, 34, 'none', `stroke="${INK}" stroke-width="20"`) + A.e(x, y + 10, w / 2 + 34, 34, 'none', `stroke="${c[2]}" stroke-width="12"`))) + A.ink(A.r(x - w / 2, y - h / 2, w, h, T ? 46 : 165, c[0]), 4) +
                    `<g stroke="none">${[[-.36, -.34, 20], [.3, -.4, 15], [.4, .22, 24], [-.42, .2, 16], [0, .44, 18]].map(p => A.e(x + p[0] * w, y + p[1] * h, p[2] * 1.3, p[2] * .7, c[1])).join('')}</g>` +
                    A.r(x - w / 2 + (T ? 12 : 42), g.home[i][0][1] - 50 * g.z - 6, w - (T ? 24 : 84), 104 * g.z + 12, 18, c[2]) + '</g>';
                d.live[i].forEach((a, j) => { const [u, v] = g.home[i][j]; o += `<g pointer-events="none">${A.at(u, v, alien(a.v, a.c), g.z)}</g>`; });
            });
            /* 우주선 */
            const [x, y, w, h] = g.ship;
            o += A.ink(A.p(`M${x - w / 2} ${y}C${x - w / 2 + 10} ${y - h * .62} ${x + w / 2 - 10} ${y - h * .62} ${x + w / 2} ${y}C${x + w / 2 - 20} ${y + h * .6} ${x - w / 2 + 20} ${y + h * .6} ${x - w / 2} ${y}Z`, '#cfd8e2'), 4) + A.ink(A.r(x - w / 2 + 34, y - h * .36, w - 68, h * .74, 22, '#34407e'), 3);
            const inside = [0, 1].map(i => s.at.map((v, j) => v === i ? j : -1).filter(j => j >= 0));
            d.news.forEach((a, j) => {
                const v = s.at[j], [u, w2] = v === null ? g.wait[j] : g.spot(v, inside[v].indexOf(j), inside[v].length), on = k.picked === String(j);
                o += `<g data-card="${j}" ${v === null ? '' : `data-in="${v}"`} aria-label="새 외계인 ${j + 1}">` + A.r(u - 50 * g.z2, w2 - 56 * g.z2, 100 * g.z2, 110 * g.z2, 14, on ? '#ffe27a' : 'rgba(255,255,255,.001)', on ? `stroke="${INK}" stroke-width="4"` : '') + A.at(u, w2, alien(a.v, a.c), g.z2) + '</g>';
            });
            return o;
        },
        check(s, d, k) {
            const g = geo(d, k), want = d.news.map((_, i) => this.side(d, i)), bad = want.map((w, i) => w !== s.at[i] ? i : -1).filter(i => i >= 0);
            if (!bad.length) return { ok: true, text: `${here(k)} 별 외계인은 모두 ${d.rule.map((r, i) => i < d.rule.length - 1 ? AND[r[0]](r[1]) : PART[r[0]][1](r[1])).join(' ')}.` };
            const inside = [0, 1].map(i => s.at.map((v, j) => v === i ? j : -1).filter(j => j >= 0));
            return {
                ok: false, text: bad.length === 1 ? '외계인 하나가 다른 별에 있어요.' : `외계인 ${bad.length}명이 다른 별에 있어요.`,
                marks: bad.map((j, n) => {
                    const [x, y] = g.spot(s.at[j], inside[s.at[j]].indexOf(j), inside[s.at[j]].length), v = d.news[j].v, off = d.rule.filter(r => v[r[0]] !== r[1]);
                    const words = d.rule.map(r => WORD[r[0]]);
                    const text = n ? '' : s.at[j] === 0 ? `${PART[off[0][0]][1](v[off[0][0]])}. ${here(k)} 별 외계인과 ${Kit.josa(WORD[off[0][0]], '이/가')} 달라요.` : `${here(k)} 별 외계인과 ${words.length > 1 ? Kit.josa(words[0], '과/와') + ' ' + Kit.josa(words[1], '이/가') + ' 모두' : Kit.josa(words[0], '이/가')} 같아요.`;
                    return { x, y, r: 50 * g.z2, down: 0, text };
                })
            };
        }
    });
    function geo(d, k) {
        const n = d.live[0].length, m = d.news.length;
        if (k.tall) {
            const star = [[195, 111, 378, 206], [195, 323, 378, 206]], z = .78, z2 = .66;
            return { star, z, z2, home: star.map(a => Array.from({ length: n }, (_, j) => [195 + (j - (n - 1) / 2) * 86, a[1] - 50])), wait: Array.from({ length: m }, (_, j) => [195 + (j - (m - 1) / 2) * 57, 508]), ship: [195, 508, 394, 120], spot: (i, j, c) => [195 + (j - (c - 1) / 2) * 60, star[i][1] + 56] };
        }
        const star = [[262, 212, 424, 392], [762, 212, 424, 392]], z = n > 3 ? .84 : 1, z2 = .9;
        return {
            star, z, z2, home: star.map(a => Array.from({ length: n }, (_, j) => [a[0] + (j - (n - 1) / 2) * (n > 3 ? 84 : 106), 112])), wait: Array.from({ length: m }, (_, j) => [512 + (j - (m - 1) / 2) * 112, 506]), ship: [512, 506, 860, 150],
            spot: (i, j, c) => { const top = c > 3 ? Math.ceil(c / 2) : c, row = j < top ? 0 : 1, len = row ? c - top : top, x = (row ? j - top : j) - (len - 1) / 2; return [star[i][0] + x * 98, c > 3 ? 232 + row * 104 : 282]; }
        };
    }
})();
