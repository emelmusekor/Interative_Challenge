/* 환경 변수 인식: 창밖과 벽의 계기를 읽고 규칙에 맞는 준비물만 가방에 넣는다 */
(function () {
    'use strict';
    const INK = '#1d2a38', A = Art, { p, c, e, r, l } = Art, J = Kit.josa;
    const GLOVE = p('M-18 20V-16Q-18-34-4-34Q12-34 12-16V-4Q20-12 23-4Q24 4 12 14V20Z', '#8a4fbf') + r(-20, 20, 34, 15, 3, '#fff');
    /* [이름, 그림] */
    const THING = {
        umbrella: ['우산', () => l('M2-38V30Q2 42-8 42Q-17 42-17 32', 9, INK) + l('M2-38V30Q2 42-8 42Q-17 42-17 32', 4, '#c98b52') + A.ink(p('M-46 2Q-42-38 2-38Q46-38 50 2Q42-7 33 2Q25-7 17 2Q9-7 2 2Q-7-7-14 2Q-22-7-30 2Q-38-7-46 2Z', '#3b8bdb'), 3)],
        raincoat: ['비옷', () => A.ink(p('M-16-30Q0-48 16-30L34-18L46 14L30 20L26 8V44H-26V8L-30 20L-46 14L-34-18Z', '#ffcd3c') + p('M-13-28Q0-40 13-28Q10-14 0-12Q-10-14-13-28Z', '#f0a81e'), 3) + l('M0-10V42', 3, INK) + c(-7, 4, 3, INK) + c(-7, 20, 3, INK)],
        boots: ['장화', () => A.ink(p('M-42-36H-16V16Q2 16 2 32V38H-42Z', '#e2483d') + p('M4-30H28V20Q46 20 46 36V42H4Z', '#e2483d') + r(-42, -36, 26, 10, 1, '#fff') + r(4, -30, 24, 10, 1, '#fff'), 3)],
        coat: ['외투', () => A.ink(p('M-18-40H18L36-28L48 20L32 24L28 4V42H-28V4L-32 24L-48 20L-36-28Z', '#2f8f4e') + p('M-18-40H18L8-24H-8Z', '#ffcd3c'), 3) + l('M0-24V42', 3, INK) + c(7, -8, 3.5, '#ffcd3c') + c(7, 10, 3.5, '#ffcd3c') + c(7, 28, 3.5, '#ffcd3c')],
        gloves: ['장갑', () => A.ink([A.at(-22, 0, GLOVE, 1), A.flip(A.at(-22, 0, GLOVE, 1))].join(''), 3)],
        bottle: ['물병', () => A.ink(r(-16, -26, 32, 68, 7, '#9fd8f0') + r(-16, 2, 32, 40, 7, '#3b8bdb') + r(-10, -40, 20, 15, 3, '#e2483d') + r(-16, -6, 32, 18, 0, '#fff'), 3) + p('M0-3Q7 5 0 9Q-7 5 0-3Z', '#3b8bdb')],
        hat: ['챙모자', () => A.ink(e(0, 14, 50, 15, '#f3d27a') + p('M-27 12Q-28-30 0-30Q28-30 27 12Q0 22-27 12Z', '#f3d27a') + p('M-28 2Q0 14 28 2V13Q0 24-28 13Z', '#e2483d'), 3)],
        torch: ['손전등', () => p('M18-20L54-38V32L18 14Z', '#ffe27a') + A.ink(r(-46, -12, 42, 20, 4, '#4a5a6a') + p('M-6-13L16-25V21L-6 9Z', '#2b3a48') + e(17, -2, 6, 23, '#ffe27a') + r(-32, -17, 14, 7, 2, '#e2483d'), 3)],
        mask: ['마스크', () => l('M-28-8Q-54-20-48 6Q-44 20-26 16M28-8Q54-20 48 6Q44 20 26 16', 4, INK) + A.ink(p('M-30-16Q0-32 30-16V16Q16 34 0 34Q-16 34-30 16Z', '#fff'), 3) + l('M-20-2H20M-22 9H22M-16 20H16', 3, '#9fb4c4')],
        shades: ['색안경', () => A.ink(l('M-44-8L-50-22M44-8L50-22', 5, INK) + p('M-46-12H-4Q-4 18-24 18Q-46 18-46-12Z', '#2b3a48') + p('M4-12H46Q46 18 24 18Q4 18 4-12Z', '#2b3a48') + r(-8, -13, 16, 7, 2, '#2b3a48'), 3) + l('M-36-5L-28 7M14-5L22 7', 4, '#8fa3b5')]
    };
    /* 날씨가 v일 때 규칙이 맞는지, 까닭, 살펴볼 곳 */
    const rain = v => v.sky === 'rain', snow = v => v.sky === 'snow', windy = v => v.wind === 2, late = v => v.hour >= 18, bad = v => v.dust === 2, sun = v => v.sky === 'sun' && v.hour < 18;
    const RULE = {
        umbrella: ['비가 오면 우산을 챙겨요.', rain, ['sky']], umbrella2: ['비가 오고 바람이 세지 않으면 우산을 챙겨요.', v => rain(v) && !windy(v), ['sky', 'wind']],
        raincoat: ['비가 오고 바람이 세면 비옷을 챙겨요.', v => rain(v) && windy(v), ['sky', 'wind']], boots: ['눈이 오면 장화를 챙겨요.', snow, ['sky']], boots2: ['비나 눈이 오면 장화를 챙겨요.', v => rain(v) || snow(v), ['sky']],
        coat: ['기온이 10도보다 낮으면 외투를 챙겨요.', v => v.temp < 10, ['temp']], coat2: ['기온이 10도보다 낮거나 바람이 세면 외투를 챙겨요.', v => v.temp < 10 || windy(v), ['temp', 'wind']],
        gloves: ['기온이 0도보다 낮으면 장갑을 챙겨요.', v => v.temp < 0, ['temp']], gloves2: ['기온이 5도보다 낮고 바람이 세면 장갑을 챙겨요.', v => v.temp < 5 && windy(v), ['temp', 'wind']],
        bottle: ['기온이 25도보다 높으면 물병을 챙겨요.', v => v.temp > 25, ['temp']], bottle2: ['기온이 25도보다 높거나 미세먼지가 나쁘면 물병을 챙겨요.', v => v.temp > 25 || bad(v), ['temp', 'dust']],
        hat: ['해가 떠 있으면 챙모자를 챙겨요.', sun, ['sky']], hat2: ['해가 떠 있고 바람이 세지 않으면 챙모자를 챙겨요.', v => sun(v) && !windy(v), ['sky', 'wind']],
        torch: ['저녁 6시가 지났으면 손전등을 챙겨요.', late, ['hour']], torch2: ['저녁 6시가 지났거나 눈이 오면 손전등을 챙겨요.', v => late(v) || snow(v), ['hour', 'sky']],
        mask: ['미세먼지가 나쁘면 마스크를 챙겨요.', bad, ['dust']], mask2: ['미세먼지가 보통이거나 나쁘면 마스크를 챙겨요.', v => v.dust > 0, ['dust']],
        shades: ['해가 떠 있고 기온이 20도보다 높으면 색안경을 챙겨요.', v => sun(v) && v.temp > 20, ['sky', 'temp']]
    };
    const item = a => a.replace('2', ''), SKY = { sun: '맑아요', cloud: '흐려요', rain: '비가 와요', snow: '눈이 와요' };
    /* [규칙 수, 두 가지를 함께 보는 규칙 수, 더 섞는 물건, 쓰는 계기] */
    const PLAN = [[2, 0, 1, 'sky temp'], [3, 0, 1, 'sky temp'], [3, 0, 2, 'sky temp hour'], [4, 0, 1, 'sky temp hour'], [4, 0, 2, 'sky temp hour dust'], [5, 0, 1, 'sky temp hour dust'], [3, 1, 2, 'sky temp wind'], [4, 1, 2, 'sky temp wind hour'], [4, 1, 2, 'sky temp wind dust'], [5, 1, 2, 'sky temp wind hour dust'],
    [4, 2, 2, 'sky temp wind hour'], [5, 2, 2, 'sky temp wind hour dust'], [5, 2, 2, 'sky temp wind hour dust'], [6, 2, 1, 'sky temp wind hour dust'], [5, 3, 2, 'sky temp wind hour dust'], [6, 3, 2, 'sky temp wind hour dust'], [6, 3, 2, 'sky temp wind hour dust'], [6, 4, 2, 'sky temp wind hour dust'], [7, 4, 1, 'sky temp wind hour dust'], [7, 5, 1, 'sky temp wind hour dust']];
    /* 지금 날씨에 맞는 말. 까닭을 보여 줄 때 쓴다 */
    const NOW = { sky: v => v.sky === 'sun' && v.hour >= 18 ? '해가 졌어요' : SKY[v.sky], temp: v => v.temp < 0 ? `기온이 영하 ${-v.temp}도예요` : `기온이 ${v.temp}도예요`, wind: v => ['바람이 없어요', '바람이 약해요', '바람이 세요'][v.wind], hour: v => `${v.hour > 17 ? '저녁' : v.hour > 11 ? '낮' : '아침'} ${v.hour > 12 ? v.hour - 12 : v.hour}시예요`, dust: v => `미세먼지가 ${['좋음', '보통', '나쁨'][v.dust]}이에요` };
    const need = d => d.rule.filter(a => RULE[a][1](d.v)).map(item);

    Kit.start({
        id: 'E1', name: '날씨 보고 준비물 챙기기', need,
        todo: '창밖과 벽을 살펴보고 규칙에 맞는 준비물만 가방에 넣으세요.',
        sub: '물건을 가방으로 끌거나 물건과 가방을 차례로 누르세요.',
        ai: '자율주행차도 카메라와 센서로 비, 밝기, 온도를 먼저 알아내고 거기에 맞게 움직여요.',
        help: (d, s, k) => { const g = geo(d, k), q = g.rule(0), a = g.thing(0), b = g.bag; return [['규칙을 읽고 무엇을 살펴봐야 하는지 찾으세요.', [q[0] + 40, q[1] + q[3] / 2]], ['창밖과 온도계, 깃발, 시계를 살펴보세요.', g.spot[RULE[d.rule[0]][2][0]]], ['규칙에 맞는 물건을 가방에 넣으세요. 잘못 넣은 물건은 누르면 나와요.', [a[0], a[1]]], ['다 챙겼으면 확인을 누르세요.', [b[0] + b[2] / 2, b[1] + b[3] / 2]]]; },
        make(lv) {
            const [n, two, more, tools] = PLAN[lv - 1], use = tools.split(' ');
            for (let t = 0; ; t++) {
                const q = icRng(`E1-${lv}-${t}`), sky = q.pick(['sun', 'sun', 'cloud', 'rain', 'rain', 'snow']);
                /* 말이 되는 날씨만: 눈은 영하에서만, 비는 4도부터 */
                const v = { sky, temp: sky === 'snow' ? q.int(-12, -1) : sky === 'rain' ? q.int(4, 27) : q.int(-9, 34), wind: use.includes('wind') ? q.int(0, 2) : 0, hour: use.includes('hour') ? q.pick([8, 9, 10, 13, 14, 15, 16, 17, 19, 20, 21]) : 10, dust: use.includes('dust') && sky !== 'rain' && sky !== 'snow' ? q.int(0, 2) : 0 };
                const ok = a => RULE[a][2].every(z => use.includes(z)), hard = a => RULE[a][2].length > 1, pool = q.mix(Object.keys(RULE).filter(ok)), rule = [];
                for (const a of pool.filter(hard)) if (rule.length < two && !rule.some(b => item(b) === item(a))) rule.push(a);
                for (const a of pool.filter(z => !hard(z))) if (rule.length < n && !rule.some(b => item(b) === item(a))) rule.push(a);
                if (rule.length < n || rule.filter(hard).length !== two || rule.includes('raincoat') && rule.includes('umbrella')) continue;
                const d = { v, rule: q.mix(rule), use }, go = need(d);
                if (go.length < (n < 4 ? 1 : 2) || go.length > n - 1 || new Set(rule.flatMap(a => RULE[a][2])).size < use.length) continue;
                /* 경계에 가까운 온도를 읽게 한다 */
                if (lv > 8 && ![0, 5, 10, 20, 25].some(z => Math.abs(v.temp - z) < 4 && v.temp !== z)) continue;
                if ([0, 5, 10, 20, 25].includes(v.temp)) continue;
                d.thing = q.mix(rule.map(item).concat(q.mix(Object.keys(THING).filter(a => !rule.some(b => item(b) === a))).slice(0, more)));
                return d;
            }
        },
        init: () => ({ bag: [] }),
        ready: s => s.bag.length > 0,
        tap(a, s) { s.bag = s.bag.filter(z => z !== a); },
        drop(a, b, s) { if (b === 'bag' && !s.bag.includes(a)) s.bag = s.bag.concat(a); else if (b !== 'bag') s.bag = s.bag.filter(z => z !== a); },
        draw(s, d, k) {
            const g = geo(d, k), T = k.tall, [wx, wy, ww, wh] = g.win, v = d.v, night = v.hour >= 18;
            let o = k.bg('#f0d8b0') + r(-3000, g.floor, 7000, 3000, 0, '#b98556') + r(-3000, g.floor, 7000, T ? 6 : 10, 0, '#8a5630');
            o += scene(d, g, k);
            /* 벽의 계기 */
            if (d.use.includes('hour')) { const [x, y] = g.spot.hour, R = g.R, h = (v.hour % 12) / 12 * 2 * Math.PI; o += A.ink(c(x, y, R, '#fff'), 4) + Array.from({ length: 12 }, (_, i) => { const a = i / 6 * Math.PI, q = i % 3 ? .88 : .8; return l(`M${x + Math.sin(a) * R * q} ${y - Math.cos(a) * R * q}L${x + Math.sin(a) * R * .94} ${y - Math.cos(a) * R * .94}`, i % 3 ? 2 : 3.5, INK); }).join('') + [12, 3, 6, 9].map((n, i) => k.text(x + [0, .58, 0, -.58][i] * R, y + [-.58, 0, .6, 0][i] * R, String(n), { size: T ? 13 : 20 })).join('') + l(`M${x} ${y}L${x + Math.sin(h) * R * .5} ${y - Math.cos(h) * R * .5}`, T ? 5 : 8, INK) + l(`M${x} ${y}V${y - R * .78}`, T ? 3 : 5, '#c0392b') + c(x, y, T ? 4 : 6, INK) + k.text(x, y + R + (T ? 11 : 17), v.hour > 11 ? '오후' : '오전', { size: T ? 14 : 20 }); }
            if (d.use.includes('dust')) { const [x, y] = g.spot.dust, w = g.board[0], h = g.board[1], col = ['#1f6fa8', '#2f8f4e', '#c0392b'][v.dust]; o += A.ink(r(x - w / 2, y - h / 2, w, h, 5, '#fff') + r(x - w / 2, y - h / 2, w, h * .42, 5, '#2b3a48'), 3) + k.text(x, y - h * .28, '미세먼지', { size: T ? 13 : 18, fill: '#fff' }) + k.text(x, y + h * .22, ['좋음', '보통', '나쁨'][v.dust], { size: T ? 18 : 26, fill: col }); }
            /* 규칙 */
            const [nx, ny, nw, nh] = g.note;
            o += r(nx + 4, ny + 6, nw, nh, 5, '#c9a876') + A.ink(r(nx, ny, nw, nh, 5, '#fffaf0'), 3) + (T ? '' : A.ink(c(nx + nw / 2, ny + 2, 9, '#e2483d'), 3));
            d.rule.forEach((a, i) => { const [x, y, w, h] = g.rule(i); if (i) o += r(x, y - 1, w, 2, 0, '#dcccab'); o += A.at(x + (T ? 16 : 28), y + h / 2, THING[item(a)][1](), T ? .27 : Math.min(.46, h / 118)) + k.text(x + (T ? 36 : 62), y + h / 2, RULE[a][0], { size: T ? 14.5 : h < 56 ? 17.5 : 20, at: 'start', [h < (T ? 36 : 56) ? 'fit' : 'w']: w - (T ? 40 : 72), lh: 1.22 }); });
            /* 가방 */
            const [bx, by, bw, bh] = g.bag, on = !!k.picked;
            o += `<g data-slot="bag" aria-label="가방">` + A.ink(p(`M${bx + bw * .34} ${by + 8}V${by - (T ? 8 : 14)}Q${bx + bw * .34} ${by - (T ? 16 : 28)} ${bx + bw * .42} ${by - (T ? 16 : 28)}H${bx + bw * .58}Q${bx + bw * .66} ${by - (T ? 16 : 28)} ${bx + bw * .66} ${by - (T ? 8 : 14)}V${by + 8}`, 'none'), T ? 6 : 9) + A.ink(r(bx, by, bw, bh, T ? 12 : 20, on ? '#ff8f7d' : '#e2483d') + r(bx + 8, by + 8, bw - 16, bh - 16, T ? 8 : 13, on ? '#fff3c4' : '#fbe3c0'), 3.5) + (s.bag.length ? '' : k.text(bx + bw / 2, by + bh / 2, '가방', { size: T ? 17 : 24, fill: '#a5744c' })) + '</g>';
            d.thing.forEach((a, i) => {
                const j = s.bag.indexOf(a), [x, y] = j < 0 ? g.thing(i) : g.inbag(j, s.bag.length), q = g.card, lit = k.picked === a, low = T ? 21 : 30, u = j < 0 ? Math.min((q[1] - low - 4) / 88, (q[0] - 8) / 92) : g.pack;
                if (j < 0) o += `<g data-card="${a}" aria-label="${THING[a][0]}">` + A.ink(r(x - q[0] / 2, y - q[1] / 2, q[0], q[1], 7, lit ? '#ffe27a' : '#fffaf0'), lit ? 5 : 3) + A.at(x, y - low / 2 + 1, THING[a][1](), u) + k.text(x, y + q[1] / 2 - low / 2 - 1, THING[a][0], { size: T ? 14 : 19, fit: q[0] - 7 }) + '</g>';
                else o += `<g data-tap="${a}" data-in="bag" aria-label="${THING[a][0]} 꺼내기">${r(x - g.cell / 2, y - 23, g.cell, 46, 4, 'transparent')}${A.at(x, y, THING[a][1](), u)}</g>`;
            });
            return o;
        },
        check(s, d, k) {
            const g = geo(d, k), go = need(d), less = go.filter(a => !s.bag.includes(a)), more = s.bag.filter(a => !go.includes(a));
            if (!less.length && !more.length) return { ok: true, text: `준비물 ${go.length}개를 알맞게 챙겼어요.` };
            const marks = [], a = more[0] || less[0], i = d.rule.findIndex(z => item(z) === a);
            more.forEach(z => { const [x, y] = g.inbag(s.bag.indexOf(z), s.bag.length); marks.push({ x, y, r: k.tall ? 22 : 34 }); });
            if (i >= 0) {
                const look = RULE[d.rule[i]][2], [x, y, w, h] = g.rule(i);
                marks.push({ x: x + w / 2, y: y + h / 2, w: w - 4, h: h - 5, text: look.map(z => NOW[z](d.v)).map((t, j, l) => j < l.length - 1 ? t.replace('이에요', '이고').replace('예요', '이고').replace('어요', '고').replace('아요', '고').replace('해요', '하고').replace('와요', '오고').replace('려요', '리고').replace('세요', '세고') + ' ' : t + '.').join('') });
                look.forEach((z, j) => { const [u, t] = g.spot[z]; marks.push({ x: u, y: t, r: g.look[z], see: look.length > 1 ? String(j + 1) : ' ' }); });
            } else marks[0].text = `${J(THING[a][0], '을/를')} 챙기라는 규칙이 없어요.`;
            return { ok: false, text: [more.length ? `안 챙겨도 되는 물건 ${more.length}개` : '', less.length ? `빠뜨린 물건 ${less.length}개` : ''].filter(Boolean).join(', ') + '가 있어요.', marks };
        }
    });
    /* 창밖: 하늘, 온도계, 깃발 */
    function scene(d, g, k) {
        const T = k.tall, [x, y, w, h] = g.win, v = d.v, night = v.hour >= 18, u = T ? .55 : 1, id = 'e1w', sky = night ? '#1f3050' : v.sky === 'sun' ? '#8fd0ef' : v.sky === 'snow' ? '#c6d6e2' : '#9db4c4', land = v.sky === 'snow' ? '#fff' : night ? '#3c6b4c' : '#86c06c';
        let s = r(x, y, w, h, 0, sky) + p(`M${x} ${y + h * .74}Q${x + w * .3} ${y + h * .6} ${x + w * .6} ${y + h * .74}T${x + w} ${y + h * .7}V${y + h}H${x}Z`, land, `stroke="${INK}" stroke-width="2.5"`);
        const [sx, sy] = g.spot.sky, cl = (a, b, z) => A.at(a, b, A.ink(A.cloud(), 2.5), z * u);
        if (night && (v.sky === 'sun' || v.sky === 'cloud')) s += A.at(sx, sy, A.ink(p('M10-34A36 36 0 1 0 30 20A30 30 0 1 1 10-34Z', '#ffe27a'), 3), u) + [[-.3, -.1], [.28, .12], [-.2, .24], [.22, -.16]].map(a => c(sx + w * a[0], sy + h * a[1], 3 * u + 1, '#fff')).join('');
        if (v.sky === 'sun' && !night) s += A.at(sx, sy, l('M0-52V-42M0 42V52M-52 0H-42M42 0H52M-37-37L-30-30M30 30L37 37M37-37L30-30M-30 30L-37 37', 7, '#f08a24') + A.ink(c(0, 0, 32, '#ffcd3c'), 3), u);
        if (v.sky === 'cloud') s += cl(sx - 34 * u, sy + 14 * u, 1) + cl(sx + 40 * u, sy - 4 * u, 1.15);
        if (v.sky === 'rain' || v.sky === 'snow') { s += cl(sx - 52 * u, sy - 12 * u, 1.1) + cl(sx + 44 * u, sy - 16 * u, 1.25); for (let i = 0; i < 26; i++) { const a = x + ((i * 83) % 97) / 97 * w, b = y + h * .3 + ((i * 47) % 89) / 89 * h * .64; s += v.sky === 'rain' ? l(`M${a} ${b}l${-4 * u - 1} ${15 * u + 2}`, 3.5 * u + .6, '#2f7fc4') : c(a, b, 5 * u + .8, '#fff', `stroke="#8fa3b5" stroke-width="1.5"`); } }
        /* 깃발 */
        if (d.use.includes('wind')) { const [a, b] = g.spot.wind, f = v.wind === 2 ? 'M0-46Q20-56 38-46T74-46L72-14Q54-4 36-14T0-14Z' : v.wind === 1 ? 'M0-46Q18-44 30-28T58-10L46 16Q30 6 18-4T0-14Z' : 'M0-46Q12-40 13-20T16 24L2 30Q0 8 0-14Z'; s += A.at(a - (v.wind === 2 ? 26 : 12) * u, b, A.ink(r(-7, -56, 7, 128, 2, '#c9d2da') + c(-3.5, -58, 6, '#ffcd3c') + p(f, '#e2483d'), 3), u) + (v.wind === 2 ? A.at(a, b, l('M-66-58H-26M-76-34H-34M-62-10H-28', 4, '#fff'), u) : ''); }
        const clip = `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${s}</g>`, F = T ? 7 : 12;
        let o = r(x - F, y - F, w + F * 2, h + F * 2, 4, '#8a5630', `stroke="${INK}" stroke-width="3"`) + clip + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width="3"/>` + r(x - F - 6, y + h + F - 2, w + F * 2 + 12, T ? 8 : 13, 2, '#a56b3c', `stroke="${INK}" stroke-width="3"`);
        /* 온도계: 눈금 하나가 5도, 숫자는 10도마다 */
        const [tx, ty] = g.spot.temp, H = g.tube, zero = ty + H / 2 - H * .27, at = n => zero - n / 50 * H * .9, TW = T ? 15 : 22, pw = T ? 60 : 88;
        o += A.ink(r(tx - pw / 2, ty - H / 2 - (T ? 9 : 16), pw, H + (T ? 24 : 40), 7, '#fff'), 3);
        for (let n = -10; n <= 35; n += 5) o += r(tx - (T ? 2 : 4), at(n) - 1, n % 10 ? (T ? 4 : 7) : (T ? 7 : 12), 2, 0, INK) + (n % 10 ? '' : k.text(tx + (T ? 18 : 26), at(n), String(n), { size: T ? 12 : 17 }));
        const bx = tx - (T ? 12 : 20), by = at(-10) + (T ? 12 : 21);
        return o + A.ink(r(bx - TW * .3, at(35) - 6, TW * .6, by - at(35) + 6, TW * .3, '#fff') + c(bx, by, TW * .52, '#e2483d'), 2.5) + r(bx - TW * .16, at(v.temp), TW * .32, by - at(v.temp), 0, '#e2483d');
    }
    function geo(d, k) {
        const T = k.tall, n = d.rule.length, m = d.thing.length, both = d.use.includes('hour') || d.use.includes('dust');
        if (T) {
            const h = Math.min(38, 176 / n), nh = n * h + 8, note = [5, 196, 380, nh], ww = both ? 236 : 300, win = [14, 14, ww, 164], cw = 380 / Math.ceil(m / (m > 5 ? 2 : 1)), rows = m > 5 ? 2 : 1, top = 196 + nh + 8, free = k.H - top, bh = Math.min(92, free * (rows > 1 ? .33 : .42)), ch = Math.min(84, (free - bh - 26 - (rows - 1) * 5) / rows), cq = Math.ceil(m / rows);
            const bag = [5, k.H - bh - 5, 380, bh], cell = Math.min(64, 366 / Math.max(5, m));
            return { win, floor: top - 2, R: 31, tube: 124, board: [76, 50], note, bag, cell, pack: Math.min(.52, cell / 104, bh / 120), card: [Math.min(92, cw - 5), ch], rule: i => [note[0] + 5, note[1] + 4 + i * h, note[2] - 10, h],
                spot: { temp: [win[0] + 33, 92], sky: [win[0] + ww * .56, 52], wind: [win[0] + ww * .74, 116], hour: [win[0] + ww + 66, 42], dust: [win[0] + ww + 66, 138] }, look: { temp: 48, sky: 40, wind: 38, hour: 38, dust: 38 },
                thing: i => { const row = Math.floor(i / cq), len = row ? m - cq : cq; return [195 + (i % cq - (len - 1) / 2) * cw, top + ch / 2 + row * (ch + 5)]; }, inbag: (j, c) => [bag[0] + 190 + (j - (c - 1) / 2) * cell, bag[1] + bh / 2] };
        }
        const h = Math.min(66, 342 / n), nh = n * h + 22, note = [556, 20, 454, nh], ww = both ? 372 : 500, win = [30, 30, ww, 330], cq = m > 6 ? Math.ceil(m / 2) : m;
        const bag = [690, 424, 318, 156], cell = Math.min(96, 296 / Math.max(3, Math.ceil(m / 2)));
        return { win, floor: 400, R: 56, tube: 236, board: [124, 88], note, bag, cell, pack: .62, card: m > 6 ? [Math.min(118, 660 / cq - 8), 86] : [104, 124], rule: i => [note[0] + 8, note[1] + 14 + i * h, note[2] - 16, h],
            spot: { temp: [win[0] + 56, 194], sky: [win[0] + ww * .58, 100], wind: [win[0] + ww * .72, 244], hour: [win[0] + ww + 76, 92], dust: [win[0] + ww + 76, 262] }, look: { temp: 92, sky: 74, wind: 74, hour: 70, dust: 74 },
            thing: i => { const row = Math.floor(i / cq), len = row ? m - cq : cq; return [352 + (i % cq - (len - 1) / 2) * 656 / cq, m > 6 ? 455 + row * 93 : 504]; }, inbag: (j, c) => { const row = c > 4 ? Math.ceil(c / 2) : c, y = c > 4 ? (j < row ? -34 : 34) : 0, len = j < row ? row : c - row; return [bag[0] + 159 + ((j < row ? j : j - row) - (len - 1) / 2) * Math.min(72, 284 / Math.max(1, row)), bag[1] + 78 + y]; } };
    }
})();
