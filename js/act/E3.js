/* 상호작용 설계: 받는 신호와 내보내는 신호를 맞추어 장치를 잇고 끝까지 신호를 보낸다 */
(function () {
    'use strict';
    const INK = '#1d2a38', A = Art, { p, c, e, r, l } = Art, J = Kit.josa;
    /* [이름, 바탕색, 그림] */
    const SIG = {
        sound: ['소리', '#ff9f8a', p('M-16-5H-9L0-13V13L-9 5H-16Z', INK) + l('M5-6Q9 0 5 6M10-11Q17 0 10 11', 3.5, INK)],
        light: ['빛', '#ffe27a', c(0, 0, 7, INK) + l('M0-17V-12M0 12V17M-17 0H-12M12 0H17M-12-12L-8.500-8.500M8.500 8.500L12 12M12-12L8.500-8.500M-8.500 8.500L-12 12', 4, INK)],
        move: ['움직임', '#a6dba0', l('M-13-10L-3 0L-13 10M1-10L11 0L1 10', 5.5, INK)],
        wind: ['바람', '#dfe9f0', l('M-16-6H4Q11-6 11-11Q10-16 4-14M-16 2H11Q17 3 15 9Q12 14 7 10M-16 10H-2', 4, INK)],
        water: ['물', '#7cc6ea', p('M0-17Q13 1 11 7Q8 15 0 15Q-8 15-11 7Q-13 1 0-17Z', INK)]
    };
    const fan = (col, top) => A.ink(r(-4, 14, 8, 22, 1, '#8fa3b5') + e(0, 38, 24, 7, col) + c(0, -10, 29, '#fff') + [0, 120, 240].map(a => A.at(0, -10, e(0, -14, 8, 12, col), 1, a)).join('') + c(0, -10, 5, INK) + (top || ''), 3);
    const pool = col => l('M0 10V-26M0-26Q-16-38-26-14M0-26Q16-38 26-14M0-20Q-8-28-13-6M0-20Q8-28 13-6', 4.5, '#3b8bdb') + A.ink(p('M-42 12H42Q38 38 0 38Q-38 38-42 12Z', col) + e(0, 12, 42, 9, '#7cc6ea'), 3), panel = (x, y) => p(`M${x - 18} ${y}H${x + 14}L${x + 18} ${y + 11}H${x - 14}Z`, '#26345a');
    /* [이름, 받는 신호, 내보내는 신호, 하는 일, 그림] */
    const DEV = {
        puppy: ['로봇 강아지', 'sound', 'move', '소리를 들으면 달려가요.', () => l('M-28-4Q-44-14-38-28', 6, INK) + A.ink(r(-26, 12, 9, 24, 3, '#8fa3b5') + r(6, 12, 9, 24, 3, '#8fa3b5') + r(-32, -10, 52, 28, 8, '#dfe7ee') + r(4, -38, 38, 32, 8, '#dfe7ee') + p('M8-36L2-14L-6-20L0-38Z', '#8a5630') + c(28, -25, 4, INK) + r(36, -20, 9, 8, 3, '#2b3a48'), 3)],
        clap: ['박수 전등', 'sound', 'light', '소리가 나면 불이 켜져요.', () => l('M-34-4L-44 2M34-4L44 2M0 2V12', 5, '#f0a81e') + A.ink(r(-4, -8, 8, 40, 0, '#8a5630') + e(0, 34, 24, 7, '#8a5630') + p('M-30-6L-16-40H16L30-6Z', '#ffcd3c'), 3)],
        song: ['음악 분수', 'sound', 'water', '음악이 나오면 물이 솟아요.', () => pool('#ff9f8a')],
        porch: ['현관 전등', 'move', 'light', '누가 지나가면 불이 켜져요.', () => A.ink(r(-18, -18, 36, 44, 3, '#fff3a0') + p('M-27-18L0-42L27-18Z', '#2b3a48') + r(-23, 26, 46, 9, 2, '#2b3a48'), 3) + l('M0-16V24M-16 4H16', 3, INK)],
        bell: ['딸랑 종', 'move', 'sound', '흔들리면 딸랑 소리가 나요.', () => A.ink(r(-5, -44, 10, 12, 3, '#8a5630') + c(0, 27, 8, '#8a5630') + p('M-32 22Q-23 14-23-8Q-23-34 0-34Q23-34 23-8Q23 14 32 22Z', '#ffcd3c'), 3)],
        hand: ['손짓 선풍기', 'move', 'wind', '손을 흔들면 바람이 나와요.', () => fan('#4caf63')],
        tap: ['자동 수도', 'move', 'water', '손을 내밀면 물이 나와요.', () => A.ink(p('M-40-30H-26V-20H8Q30-20 30 6H14Q14-4 6-4H-26V8H-40Z', '#c9d2da') + r(-14, -38, 12, 18, 2, '#8fa3b5'), 3) + l('M22 12V36M16 16V28M28 16V28', 4.5, '#3b8bdb')],
        car: ['햇빛 자동차', 'light', 'move', '빛을 받으면 달려요.', () => A.ink(p('M-48 20V-2Q-46-10-34-10H-27L-17-26H16L30-10Q48-8 48 4V20Z', '#f08a24') + p('M-18-10L-11-19H0V-10Z', '#cfeaf6') + p('M7-10V-19H12L21-10Z', '#cfeaf6') + panel(0, -38) + c(-26, 21, 12, '#2b3a48') + c(26, 21, 12, '#2b3a48'), 3)],
        cock: ['수탉 시계', 'light', 'sound', '날이 밝으면 울어요.', () => A.ink(p('M-18-20Q-24-42-9-34Q-4-50 3-35Q16-44 15-20Z', '#e2483d') + c(0, 8, 31, '#3b8bdb') + c(0, 8, 21, '#fff') + p('M28-4L46 3L28 11Z', '#ffcd3c') + r(-20, 34, 9, 9, 2, '#ffcd3c') + r(11, 34, 9, 9, 2, '#ffcd3c'), 3) + l('M0-5V8H9', 4, INK)],
        sunfan: ['햇빛 선풍기', 'light', 'wind', '빛을 받으면 바람이 나와요.', () => fan('#f08a24', panel(0, -48))],
        fount: ['햇빛 분수', 'light', 'water', '빛을 받으면 물이 솟아요.', () => pool('#ffcd3c') + A.ink(panel(0, 26), 2.5)],
        pin: ['바람개비', 'wind', 'move', '바람이 불면 돌아요.', () => A.ink(r(-3, -6, 6, 48, 1, '#8a5630') + [['#e2483d', 0], ['#ffcd3c', 90], ['#3b8bdb', 180], ['#4caf63', 270]].map(([a, b]) => A.at(0, -8, p('M0 0V-34Q22-32 20-14Z', a), 1, b)).join('') + c(0, -8, 5, '#fff'), 3)],
        chime: ['처마 풍경', 'wind', 'sound', '바람이 불면 맑은 소리가 나요.', () => l('M0-10V18', 3.5, INK) + A.ink(r(-4, -45, 8, 9, 3, '#5a6b3a') + p('M-27-4Q-20-10-20-20Q-18-38 0-38Q18-38 20-20Q20-10 27-4Z', '#8fa05b') + p('M-24 24Q-2 8 16 24L32 13V36L16 25Q-2 42-24 24Z', '#c98b52'), 3) + c(-12, 22, 2.5, INK)],
        mill: ['바람 등', 'wind', 'light', '바람이 불면 불이 켜져요.', () => A.ink([0, 120, 240].map(a => A.at(0, -20, p('M-3 0L-5-22L0-27L5-20L3 0Z', '#fff'), 1, a)).join('') + r(-4, -18, 8, 32, 0, '#8fa3b5') + c(0, -20, 5, '#e2483d') + c(0, 24, 15, '#ffe27a') + r(-8, 36, 16, 8, 2, '#8fa3b5'), 3)],
        pump: ['풍차 펌프', 'wind', 'water', '바람이 불면 물을 퍼 올려요.', () => A.ink(p('M-15 38L-9-10H9L15 38Z', '#e3b98a') + p('M-13-10L0-24L13-10Z', '#8a5630') + [45, 135, 225, 315].map(a => A.at(0, -12, r(-5, -32, 10, 30, 1, '#fff'), 1, a)).join('') + c(0, -12, 4, '#e2483d'), 3) + l('M15 26H30V38', 5, '#3b8bdb')],
        wheel: ['물레방아', 'water', 'move', '물이 흐르면 돌아요.', () => A.ink(c(0, 2, 32, '#c98b52') + c(0, 2, 20, '#f0d8b0') + [0, 45, 90, 135].map(a => A.at(0, 2, r(-40, -3, 80, 6, 0, '#8a5630'), 1, a)).join('') + c(0, 2, 6, '#5a3a2a'), 3) + l('M30-44V-20M40-44V-8', 5, '#3b8bdb')],
        frog: ['개구리 벨', 'water', 'sound', '물을 맞으면 개굴개굴 울어요.', () => A.animal('frog')],
        drop: ['물방울 등', 'water', 'light', '물을 맞으면 불이 켜져요.', () => A.ink(r(-16, 30, 32, 10, 3, '#8fa3b5') + p('M0-44Q32-6 26 14Q20 32 0 32Q-20 32-26 14Q-32-6 0-44Z', '#9fd8f0') + c(0, 8, 13, '#ffe27a'), 3)]
    };
    const FROM = { sound: ['박수를 치면', () => A.ink(A.at(-10, 2, p('M-14 34V4L-18-14Q-16-20-11-16L-7-6V-32Q-3-38 1-32V-36Q5-42 9-36V-30Q13-36 17-30V-18Q21-22 24-16V14Q22 28 14 34Z', '#ffd9b3'), 1, -14), 3) + l('M28-34L38-42M34-20L46-22M20-42L24-52', 4.5, '#e2483d')], light: ['해가 뜨면', () => l('M0-48V-38M0 38V48M-48 0H-38M38 0H48M-34-34L-27-27M27 27L34 34M34-34L27-27M-27 27L-34 34', 7, '#f08a24') + A.ink(c(0, 0, 28, '#ffcd3c'), 3)], move: ['문이 열리면', () => A.ink(r(-34, -42, 62, 84, 2, '#8a5630') + r(-26, -34, 46, 76, 0, '#26345a') + p('M-26-34L8-24V50L-26 42Z', '#e2483d') + c(0, 12, 4, '#ffcd3c'), 3)], wind: ['바람이 불면', () => A.at(-8, -4, A.ink(A.cloud(), 2.6), .86) + l('M6 20H32Q44 20 42 10M2 32H26Q38 33 36 42M-14 24H-2', 5, '#5b7f9b')], water: ['비가 오면', () => A.at(0, -14, A.ink(A.cloud(), 2.6), .9) + l('M-24 16L-29 30M-4 16L-9 30M16 16L11 30M-14 32L-18 44M6 32L2 44', 5, '#3b8bdb')] };
    const GOAL = { sound: ['로봇 깨우기', '로봇이 깨어났어요', () => A.robot({ c: '#ffcd3c', mood: 'sleep' })], light: ['방 밝히기', '방이 밝아졌어요', () => A.house({ roof: '#3b8bdb', lit: 1 })], move: ['커튼 걷기', '커튼이 열렸어요', () => A.ink(r(-36, -32, 72, 66, 2, '#cfeaf6') + p('M-40-36H-4Q-8 0-26 36H-40Z', '#8a4fbf') + p('M40-36H4Q8 0 26 36H40Z', '#8a4fbf') + r(-46, -42, 92, 8, 3, '#8a5630'), 3)], wind: ['빨래 말리기', '빨래가 말랐어요', () => l('M-50-28Q0-18 50-28', 4, INK) + A.ink(p('M-40-24H-4L2-10L-7-6V24H-37V-6L-46-10Z', '#e2483d') + p('M12-23H38V24H27V0H23V24H12Z', '#3b8bdb'), 3)], water: ['꽃에 물 주기', '꽃이 물을 마셨어요', () => A.at(0, -12, A.flower(), .86) + A.ink(p('M-20 18H20L14 44H-14Z', '#c98b52'), 3)] };
    /* [줄마다 빈칸 수, 더 섞는 장치, 되는 방법 수 많아야] */
    const PLAN = [[[1], 2, 1], [[2], 1, 1], [[2], 3, 2], [[3], 2, 2], [[3], 4, 3], [[4], 2, 2], [[4], 4, 4], [[2, 2], 2, 2], [[2, 2], 4, 4], [[5], 3, 3],
    [[3, 2], 3, 3], [[3, 3], 2, 2], [[5], 5, 6], [[3, 3], 4, 4], [[6], 4, 6], [[4, 3], 3, 3], [[4, 3], 4, 4], [[4, 4], 2, 2], [[4, 4], 3, 3], [[4, 4], 4, 4]];
    /* 빈칸을 모두 채워 신호를 끝까지 보내는 모든 방법 (많으면 200가지에서 멈춘다) */
    function ways(d) {
        const out = [], go = (row, t, sig) => {
            if (out.length > 200) return;
            const z = d.line[row], n = t[row].length;
            if (n === z.n) { if (sig !== z.goal) return; if (row + 1 === d.line.length) out.push(t); else go(row + 1, t, d.line[row + 1].from); return; }
            d.card.forEach((a, i) => { if (DEV[a][1] === sig && !t.some(v => v.includes(i))) go(row, t.map((v, j) => j === row ? v.concat(i) : v), DEV[a][2]); });
        };
        go(0, d.line.map(() => []), d.line[0].from); return out;
    }

    Kit.start({
        id: 'E3', name: '신호와 반응 잇기', ways,
        todo: d => d.line.length > 1 ? '두 줄 모두 신호가 끝까지 가도록 장치를 놓으세요.' : `${FROM[d.line[0].from][0]} ‘${GOAL[d.line[0].goal][0]}’까지 신호가 가도록 장치를 놓으세요.`,
        sub: (d, s, k) => k.picked !== null && k.picked !== undefined ? `${DEV[d.card[k.picked]][0]}: ${DEV[d.card[k.picked]][3]}` : '장치 위쪽 그림에서 왼쪽은 받는 신호, 오른쪽은 내보내는 신호예요.',
        ai: '자동문은 사람이 보이면 열리고, AI 스피커는 부르는 소리를 들으면 대답해요. 이렇게 받는 신호와 반응을 짝지어 만들어요.',
        help: (d, s, k) => { const g = geo(d, k), a = g.cell(0, 0), b = g.cell(0, 1), z = g.tray(0); return [[`처음에 나오는 신호는 ${J(SIG[d.line[0].from][0], '이에요/예요')}.`, [a[0] + g.w * .3, a[1] - g.h * .34]], ['왼쪽 그림이 그 신호와 같은 장치를 찾으세요.', [z[0] - g.w * .25, z[1] - g.h * .34]], ['장치를 빈칸으로 끌어 놓으세요. 차례로 눌러도 돼요.', b], ['오른쪽 그림이 다음 장치가 받을 신호예요.', [b[0] + g.w * .3, b[1] - g.h * .34]]]; },
        make(lv) {
            const [rows, more, most] = PLAN[lv - 1], all = Object.keys(DEV), sig = Object.keys(SIG);
            for (let t = 0; ; t++) {
                const q = icRng(`E3-${lv}-${t}`), used = [], line = [];
                for (const n of rows) {
                    const from = q.pick(sig); let now = from, ok = true;
                    for (let i = 0; i < n; i++) { const next = all.filter(a => DEV[a][1] === now && !used.includes(a)); if (!next.length) { ok = false; break; } const a = q.pick(next); used.push(a); now = DEV[a][2]; }
                    if (!ok || now === from || line.some(z => z.from === from || z.goal === now)) break;
                    line.push({ n, from, goal: now });
                }
                if (line.length < rows.length) continue;
                const d = { line, card: q.mix(used.concat(q.mix(all.filter(a => !used.includes(a))).slice(0, more))) }, list = ways(d);
                if (list.length > most) continue;
                /* 신호만 맞으면 눈에 먼저 띄는 것을 놓는 방법으로는 끝까지 가지 못하게 */
                const took = []; let stuck = false;
                line.forEach(z => { let now = z.from; for (let i = 0; i < z.n; i++) { const a = d.card.findIndex((v, j) => !took.includes(j) && DEV[v][1] === now); if (a < 0) { stuck = true; return; } took.push(a); now = DEV[d.card[a]][2]; } if (now !== z.goal) stuck = true; });
                if (lv > 2 && !stuck) continue;
                return d;
            }
        },
        init: d => ({ put: d.line.map(z => Array(z.n).fill(null)) }),
        ready: s => s.put.every(v => v.every(a => a !== null)),
        drop(a, b, s) {
            const i = Number(a); let from = null;
            s.put.forEach((v, y) => v.forEach((z, x) => { if (z === i) from = [y, x]; }));
            if (b === null || b === 'tray') { if (from) s.put[from[0]][from[1]] = null; return; }
            const [y, x] = b.split('-').map(Number), was = s.put[y][x];
            if (was === i) return;
            if (from) s.put[from[0]][from[1]] = was;
            s.put[y][x] = i;
        },
        draw(s, d, k) {
            const g = geo(d, k), T = k.tall, { w, h } = g;
            let o = k.bg('#dfe3c8') + r(-3000, g.floor, 7000, 3000, 0, '#b98556') + r(-3000, g.floor, 7000, T ? 5 : 9, 0, '#8a5630');
            o += `<g data-slot="tray" aria-label="장치 상자">${r(0, g.floor, k.W, k.H - g.floor, 0, 'transparent')}</g>`;
            d.line.forEach((z, y) => {
                /* 신호가 지나가는 줄 */
                for (let x = 0; x <= z.n; x++) { const a = g.cell(y, x), b = g.cell(y, x + 1), path = a[1] === b[1] ? `M${a[0]} ${a[1]}H${b[0]}` : `M${a[0]} ${a[1]}H${a[0] + w / 2 + 5}V${(a[1] + b[1]) / 2}H${b[0] - w / 2 - 5}V${b[1]}H${b[0]}`; o += `<path d="${path}" fill="none" stroke="${INK}" stroke-width="${T ? 9 : 14}" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="#f08a24" stroke-width="${T ? 4 : 7}" stroke-linejoin="round"/>`; }
                [[0, FROM[z.from][0], FROM[z.from][1], z.from, .28], [z.n + 1, GOAL[z.goal][0], GOAL[z.goal][2], z.goal, -.28]].forEach(([x, name, pic, a, side]) => { const [u, v] = g.cell(y, x); o += A.ink(r(u - w / 2, v - h / 2, w, h, T ? 9 : 14, side > 0 ? '#cfe0f2' : '#f6d3cc'), 3) + A.at(u - side * w * .32, v - g.low / 2, pic(), g.u * .94) + badge(a, u + w * side * 1.08, v - h * .31, g.bs) + k.text(u, v + h / 2 - g.low / 2 - 1, name, { size: T ? 14 : 18, fit: w - 7 }); });
                for (let x = 0; x < z.n; x++) { const [u, v] = g.cell(y, x + 1), i = s.put[y][x]; o += `<g data-slot="${y}-${x}" aria-label="${y + 1}번 줄 ${x + 1}번째 빈칸">` + r(u - w / 2, v - h / 2, w, h, 8, k.picked !== null && k.picked !== undefined ? '#fff3c4' : '#f4f5e6', `stroke="${INK}" stroke-width="3" stroke-dasharray="9 7"`) + (i === null ? k.text(u, v, String(x + 1), { size: T ? 24 : 40, fill: '#a9b08e' }) : '') + '</g>' + (i === null ? '' : card(d, i, u, v, g, k, `${y}-${x}`)); }
            });
            d.card.forEach((_, i) => { if (!s.put.some(v => v.includes(i))) { const [x, y] = g.tray(i); o += card(d, i, x, y, g, k); } });
            return o + `<g class="sig" pointer-events="none" visibility="hidden"></g>`;
        },
        async run(s, d, k) {
            const g = geo(d, k), dot = k.$('.sig'), won = [];
            for (let y = 0; y < d.line.length; y++) {
                const z = d.line[y]; let sig = z.from, a = g.cell(y, 0);
                for (let x = 0; x <= z.n; x++) {
                    const b = g.cell(y, x + 1), dev = x < z.n ? DEV[d.card[s.put[y][x]]] : null, want = dev ? dev[1] : z.goal;
                    dot.innerHTML = badge(sig, 0, 0, g.bs * 1.5); dot.setAttribute('visibility', 'visible');
                    await k.tween(260, t => dot.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * t} ${a[1] + (b[1] - a[1]) * t})`));
                    if (sig !== want) {
                        dot.setAttribute('visibility', 'hidden');
                        const came = `지금은 ${J(SIG[sig][0], '이/가')} 왔어요.`;
                        return { ok: false, text: dev ? `${d.line.length > 1 ? `${y + 1}번 줄 ` : ''}${x + 1}번째 장치에서 신호가 멈췄어요.` : '마지막 칸에 다른 신호가 왔어요.', marks: [{ x: b[0], y: b[1], w: g.w + 8, h: g.h + 8, text: dev ? `${J(dev[0], '은/는')} ${J(SIG[want][0], '을/를')} 받아야 해요. ${came}` : `여기에는 ${J(SIG[want][0], '이/가')} 와야 해요. ${came}` }] };
                    }
                    if (dev) sig = dev[2]; a = b;
                }
                won.push(GOAL[z.goal][1]);
            }
            dot.setAttribute('visibility', 'hidden');
            return { ok: true, text: won.length > 1 ? `${won[0].replace(/어요$/, '고')}, ${won[1]}.` : `신호가 끝까지 가서 ${won[0]}.` };
        }
    });
    function badge(z, x, y, u) { return A.at(x, y, c(0, 0, 22, SIG[z][1], `stroke="${INK}" stroke-width="3"`) + A.at(0, 0, SIG[z][2], .84), u); }
    function card(d, i, x, y, g, k, slot) {
        const z = DEV[d.card[i]], { w, h } = g, T = k.tall, on = k.picked === String(i), by = y - h * .31;
        return `<g data-card="${i}"${slot ? ` data-in="${slot}"` : ''} aria-label="${z[0]}, ${z[3]}">` + A.ink(r(x - w / 2, y - h / 2, w, h, 8, on ? '#ffe27a' : '#fff'), on ? 5 : 3) + badge(z[1], x - w * .3, by, g.bs) + badge(z[2], x + w * .3, by, g.bs) + l(`M${x - w * .08} ${by}H${x + w * .07}M${x + w * .01} ${by - (T ? 4 : 6)}L${x + w * .08} ${by}L${x + w * .01} ${by + (T ? 4 : 6)}`, T ? 2.5 : 4, INK) + A.at(x, g.pic(y), z[4](), g.u) + k.text(x, y + h / 2 - g.low / 2 - 1, z[0], { size: T ? 13.5 : 17, fit: w - 7 }) + '</g>';
    }
    function geo(d, k) {
        const T = k.tall, R = d.line.length, m = d.card.length, long = Math.max(...d.line.map(z => z.n)) + 2;
        const cols = T ? (long > 6 ? 4 : 3) : long, rows = T ? Math.ceil(long / cols) : 1, per = T ? 4 : Math.min(m, long > 7 ? 8 : long > 6 ? 7 : 6), lines = Math.ceil(m / per);
        const w = T ? 90 : long > 7 ? 112 : long > 6 ? 130 : 146, gap = T ? 7 : 12, room = k.H - (T ? 14 : 22), h = Math.min(T ? 104 : 168, (room - (R * rows + lines) * gap - (T ? 10 : 18) * R) / (R * rows + lines)), low = T ? 21 : 30, bs = h / (T ? 170 : 200), pic = y => y - h / 2 + (h * .19 + 22 * bs + h - low) / 2, u = Math.min((h - low - h * .19 - 22 * bs - 3) / 92, w / 125);
        const top = T ? 10 : 18, step = h + gap, floor = top + R * rows * step + (R - 1) * (T ? 10 : 18) + (T ? 3 : 4), sx = T ? (k.W - 8) / cols : Math.min(178, 1012 / long);
        const rest = (k.H - floor - lines * step + gap) / 2;
        return { w, h, u, bs, low, pic, floor, cell: (y, x) => [k.W / 2 + (x % cols - (Math.min(cols, d.line[y].n + 2) - 1) / 2) * sx, top + h / 2 + (y * rows + Math.floor(x / cols)) * step + y * (T ? 10 : 18)], tray: i => { const y = Math.floor(i / per), len = Math.min(per, m - y * per); return [k.W / 2 + (i % per - (len - 1) / 2) * (w + (T ? 6 : 13)), floor + rest + h / 2 + y * step]; } };
    }
})();
