/* 효율성 개선: 로봇 여러 대가 함께 일할 때 모두 끝나는 시간이 가장 짧아지게 일을 나눈다 */
(function () {
    'use strict';
    const INK = '#1d2a38', A = Art, { p, c, e, r, l } = Art;
    const DROP = p('M0-11C7-3 9 1 9 5A9 9 0 0 1-9 5C-9 1-7-3 0-11Z', '#58b4e0'), LADDER = l('M-6 11L-4-11M6 11L4-11M-5-5H5M-5.500 1H5.500M-6 7H6', 3.5, '#a5673f');
    /* [이름, 막대 색, 그림, 필요한 도구] */
    const JOB = {
        dish: ['설거지', '#cfe8f5', () => c(0, 0, 14, '#fff') + c(0, 0, 8, '#dbe4ec'), 'w'],
        mop: ['걸레질', '#cfe8f5', () => l('M8-15L-4 8', 4, '#a5673f') + p('M-12 6H4L8 15H-16Z', '#8fa3b5'), 'w'],
        water: ['물 주기', '#cfe8f5', () => p('M-12-4H6V13H-12Z', '#4caf63') + l('M6 6L16-6M-12 0C-20 0-20 10-12 9', 3.5) + l('M14-12L18-3', 4), 'w'],
        lamp: ['전구 갈기', '#f0dcb8', () => p('M-10-4A10 10 0 1 1 10-4C10 2 5 4 5 9H-5C-5 4-10 2-10-4Z', '#ffe27a') + r(-5, 9, 10, 6, 1, '#8795a3'), 'h'],
        glass: ['창문 닦기', '#f0dcb8', () => r(-13, -14, 26, 28, 2, '#8fd0ee') + l('M0-14V14M-13 0H13', 3), 'h'],
        shelf: ['책 꽂기', '#f0dcb8', () => r(-13, -12, 8, 24, 1, '#e2483d') + r(-5, -14, 8, 26, 1, '#ffcd3c') + r(4, -10, 9, 22, 1, '#3b8bdb'), 'h'],
        shirt: ['빨래 개기', '#f9d3df', () => p('M-6-13H6L16-6L11 1L8-1V14H-8V-1L-11 1L-16-6Z', '#f27ea6')],
        toy: ['장난감', '#ffe9a8', () => c(0, 0, 14, '#e2483d') + p('M-13-5C-5-9 5-9 13-5M-13 5C-5 9 5 9 13 5', 'none')],
        trash: ['쓰레기', '#d8dee5', () => p('M-10-7H10L8 14H-8Z', '#8795a3') + r(-13, -12, 26, 5, 2, '#5b6a7c') + l('M-3-2V9M3-2V9', 2.5)],
        shoe: ['신발 정리', '#e3d3f0', () => p('M-15-8H-4C-2-2 4 0 14 2C17 5 16 9 14 10H-15Z', '#8a4fbf') + l('M-15 10H15', 4)],
        bed: ['이불 개기', '#d5ecd0', () => r(-15, 0, 30, 12, 4, '#4caf63') + r(-13, -10, 26, 11, 4, '#fff')],
        table: ['식탁 닦기', '#ffdcc2', () => r(-16, -6, 32, 6, 2, '#c98b52') + l('M-11 0V13M11 0V13', 4, '#a5673f')]
    };
    const KEYS = Object.keys(JOB), TOOL = { w: ['물통', DROP], h: ['사다리', LADDER] };
    const OVER = 3;   /* 깃발을 넘겨 놓을 수 있는 칸 */
    const COLOR = ['#3b8bdb', '#f08a24', '#4caf63', '#8a4fbf'];
    /* [로봇, 일, 도구가 필요한 일, 가장 짧은 일, 가장 긴 일] */
    const PLAN = [[2, 4, 0, 2, 4], [2, 5, 0, 2, 5], [2, 5, 0, 2, 6], [2, 6, 0, 2, 6], [2, 6, 0, 2, 7], [3, 6, 0, 2, 6], [3, 7, 0, 2, 6], [3, 7, 0, 2, 7], [3, 8, 0, 2, 6], [3, 8, 0, 2, 7], [3, 9, 0, 2, 7], [3, 10, 0, 2, 6],
    [2, 6, 2, 2, 6], [3, 7, 2, 2, 6], [3, 8, 3, 2, 6], [3, 8, 4, 2, 7], [3, 9, 4, 2, 6], [4, 9, 3, 2, 6], [4, 10, 4, 2, 6], [4, 11, 4, 2, 6]];

    const can = (d, j, i) => !JOB[d.jobs[j][0]][3] || !d.tool.length || d.tool[i] === JOB[d.jobs[j][0]][3];
    /* 가장 일찍 끝나는 시간. 긴 일부터 하나씩 맡겨 보며 모두 찾는다 */
    function best(d) {
        const ord = d.jobs.map((_, i) => i).sort((a, b) => d.jobs[b][1] - d.jobs[a][1]), load = Array(d.n).fill(0);
        let top = 1e9;
        const go = (i, max) => {
            if (max >= top) return;
            if (i === ord.length) { top = max; return; }
            const seen = new Set();
            for (let m = 0; m < d.n; m++) {
                if (!can(d, ord[i], m)) continue;
                const same = load[m] + (d.tool[m] || '-'); if (seen.has(same)) continue; seen.add(same);
                load[m] += d.jobs[ord[i]][1]; go(i + 1, Math.max(max, load[m])); load[m] -= d.jobs[ord[i]][1];
            }
        };
        go(0, 0);
        return top;
    }
    /* 긴 일부터 덜 바쁜 로봇에게 주는 쉬운 방법 */
    function greedy(d) {
        const load = Array(d.n).fill(0);
        d.jobs.map((_, i) => i).sort((a, b) => d.jobs[b][1] - d.jobs[a][1]).forEach(j => { let m = -1; for (let i = 0; i < d.n; i++) if (can(d, j, i) && (m < 0 || load[i] < load[m])) m = i; load[m] += d.jobs[j][1]; });
        return Math.max(...load);
    }
    const sum = (d, row) => row.reduce((a, j) => a + d.jobs[j][1], 0);

    Kit.start({
        id: 'B5', name: '로봇에게 일 나누기', can,
        todo: d => `로봇 ${d.n}대가 ${d.limit}분 안에 모두 끝내도록 일을 나눠 주세요.`,
        sub: d => d.tool.length ? '물방울과 사다리가 그려진 일은 그 도구가 있는 로봇만 해요.' : '로봇은 모두 같은 때에 일을 시작해요.',
        go: '일 시작',
        ai: '택배 회사와 공장의 AI는 일이 모두 끝나는 시간이 가장 짧아지도록 차와 로봇에 일을 나눠 줘요.',
        help: (d, s, k) => { const g = geo(d, k), a = g.pool(0); return [['막대가 길수록 오래 걸리는 일이에요. 막대를 끌어 로봇 줄에 놓으세요.', [a[0] + 20, a[1] + g.bh / 2]], [`모든 줄이 ${d.limit}분 깃발을 넘지 않게 하세요.`, [g.x + d.limit * g.q, g.y + g.rh / 2]], ['한 줄이 너무 길면 짧은 줄로 일을 옮기거나 서로 바꿔 보세요.', [g.x + 30, g.y + g.rh * 1.4]]].concat(d.tool.length ? [['로봇이 가진 도구를 먼저 보세요. 도구가 필요한 일부터 정하면 쉬워요.', [g.x / 2, g.y + g.rh / 2]]] : []); },
        make(lv) {
            const [n, m, tools, lo, hi] = PLAN[lv - 1];
            for (let t = 0; ; t++) {
                const q = icRng(`B5-${lv}-${t}`), plain = KEYS.filter(a => !JOB[a][3]), d = { n, tool: [] };
                if (tools) d.tool = n === 2 ? ['w', ''] : n === 3 ? ['w', 'h', ''] : ['w', 'h', '', ''];
                let kinds = tools ? q.take(KEYS.filter(a => JOB[a][3] === 'w'), n === 2 ? tools : Math.ceil(tools / 2)).concat(n === 2 ? [] : q.take(KEYS.filter(a => JOB[a][3] === 'h'), Math.floor(tools / 2))) : [];
                kinds = kinds.concat(q.take(tools ? plain : KEYS, Math.min(m - kinds.length, tools ? plain.length : KEYS.length)));
                while (kinds.length < m) kinds.push(q.pick(plain));
                d.jobs = q.mix(kinds).map(a => [a, q.int(lo, hi)]);
                const total = d.jobs.reduce((a, j) => a + j[1], 0);
                d.limit = best(d);
                if (d.limit > 11 || d.limit < 5) continue;
                if (d.limit !== Math.ceil(total / n) || total < d.limit * n - (lv > 5 ? 1 : 2)) continue;
                if (lv > 4 && greedy(d) === d.limit) continue;
                if (new Set(d.jobs.map(j => j[1])).size < 3) continue;
                return d;
            }
        },
        init: d => ({ rows: Array.from({ length: d.n }, () => []) }),
        ready: (s, d) => s.rows.reduce((a, b) => a + b.length, 0) === d.jobs.length,
        drop(a, slot, s, d, k) {
            const j = Number(a); s.rows = s.rows.map(w => w.filter(x => x !== j));
            if (!slot || slot[0] !== 'r') return;
            const row = s.rows[Number(slot.slice(1))];
            if (sum(d, row) + d.jobs[j][1] > d.limit + OVER) k.note('그 줄은 꽉 차서 막대를 돌려놓았어요.'); else row.push(j);
        },
        draw(s, d, k) {
            const g = geo(d, k), T = k.tall, end = k.W - (T ? 30 : 72);
            let o = k.bg('#e9d3b0') + r(-3000, g.low, 7000, 3000, 0, '#c99d68');
            /* 시간 눈금 */
            for (let t = 0, lx = g.x + d.limit * g.q; g.x + t * g.q <= end; t++) { const x = g.x + t * g.q, flag = T ? x > lx - 46 && x < lx + 9 : x > lx - 12 && x < lx + 74; o += l(`M${x} ${g.y}V${g.y + d.n * g.rh}`, 2, '#cdb187') + k.text(x, g.y - 13, flag || t % (T ? 2 : 1) ? '' : String(t), { size: T ? 14 : 17, fill: '#6b5434' }); }
            o += k.text(g.x - (T ? 26 : 50), g.y - 13, '분', { size: T ? 14 : 17, fill: '#6b5434' });
            s.rows.forEach((row, i) => {
                const y = g.y + i * g.rh, all = sum(d, row);
                o += `<g data-slot="r${i}" aria-label="${i + 1}번 로봇, ${all}분">` + r(0, y + 2, k.W, g.rh - 4, 0, i % 2 ? '#f3e2c6' : '#f8ecd6') + r(g.x, y + 7, d.limit * g.q, g.rh - 14, 4, '#fff', 'stroke="#b59a6a" stroke-width="2"') +
                    A.at(T ? 26 : 50, y + g.rh / 2 + 2, A.robot({ c: COLOR[i], mark: d.tool[i] ? c(0, 16, 11, '#fff') + A.at(0, 16, TOOL[d.tool[i]][1], .72) : c(0, 16, 6, '#fff') }), T ? .5 : .74) + '</g>';
                let x = g.x; row.forEach(j => { o += bar(d, j, x, y + (g.rh - g.bh) / 2 - 1, g, k, 'r' + i); x += d.jobs[j][1] * g.q; });
                o += k.text(k.W - (T ? 17 : 38), y + g.rh / 2, all + '분', { size: T ? 14.5 : 22, fill: all > d.limit ? '#b3261e' : all ? INK : '#9a8258' });
            });
            /* 깃발 */
            const fx = g.x + d.limit * g.q;
            o += l(`M${fx} ${g.y - 26}V${g.y + d.n * g.rh}`, T ? 4 : 5, '#b3261e') + `<g pointer-events="none">` + A.ink(p(T ? `M${fx} ${g.y - 27}H${fx - 36}L${fx - 30} ${g.y - 17}L${fx - 36} ${g.y - 7}H${fx}Z` : `M${fx} ${g.y - 30}H${fx + 62}L${fx + 52} ${g.y - 17}L${fx + 62} ${g.y - 4}H${fx}Z`, '#b3261e'), 2) + k.text(fx + (T ? -15 : 27), g.y - 17, d.limit + '분', { size: T ? 13 : 18, fill: '#fff' }) + '</g>';
            /* 아직 안 맡긴 일 */
            o += `<g data-slot="pool" aria-label="맡기지 않은 일">${r(0, g.low, k.W, k.H - g.low, 0, 'transparent')}</g>`;
            d.jobs.forEach((_, j) => { const [x, y, w] = g.pool(j); if (s.rows.some(z => z.includes(j))) o += r(x + 2, y + 2, w - 6, g.bh - 4, 6, '#b78a55'); else o += bar(d, j, x, y, g, k); });
            return o + `<g class="now" opacity="0"><rect x="${g.x - 2}" y="${g.y}" width="5" height="${d.n * g.rh}" fill="${INK}"/></g>`;
        },
        async run(s, d, k) {
            const g = geo(d, k), all = s.rows.map(w => sum(d, w)), last = Math.max(...all);
            await k.tween(last * 170, t => { const el = k.$('.now'); if (el) { el.setAttribute('opacity', '1'); el.setAttribute('transform', `translate(${t * last * g.q} 0)`); } });
            const bad = [];
            s.rows.forEach((w, i) => { let x = g.x; w.forEach(j => { const z = d.jobs[j][1] * g.q; if (!can(d, j, i)) bad.push({ x: x + z / 2, y: g.y + i * g.rh + g.rh / 2, w: z, h: g.bh + 6, text: bad.length ? '' : `${Kit.josa(TOOL[JOB[d.jobs[j][0]][3]][0], '이/가')} 있는 로봇만 할 수 있어요.` }); x += z; }); });
            if (bad.length) return { ok: false, text: '도구가 없어서 못 하는 일이 있어요.', marks: bad };
            if (last <= d.limit) return { ok: true, text: `${last}분 만에 모두 끝났어요. 이보다 더 빨리 끝내는 방법은 없어요.` };
            return { ok: false, text: `모두 끝나는 데 ${last}분 걸렸어요. ${d.limit}분 안에 끝내는 방법이 있어요.`, marks: all.map((v, i) => [v, i]).filter(z => z[0] > d.limit).map(([v, i], n) => ({ x: g.x + (d.limit + v) / 2 * g.q, y: g.y + i * g.rh + g.rh / 2, w: Math.max(36, (v - d.limit) * g.q), h: g.rh - 8, text: n ? '' : `${v - d.limit}분 늦게 끝나요.` })) };
        }
    });
    function bar(d, j, x, y, g, k, into) {
        const [a, t] = d.jobs[j], [name, f, art, tool] = JOB[a], w = t * g.q - 3, h = g.bh, T = k.tall, on = k.picked === String(j), need = tool && d.tool.length;
        const q = T ? 44 : 0;
        return `<g data-card="${j}" ${into ? `data-in="${into}"` : ''} aria-label="${name} ${t}분">` + (T ? r(x + w / 2 - Math.max(q, w) / 2, y, Math.max(q, w), h, 0, 'transparent') : '') + r(x, y + 4, w, h - 4, 7, INK) + A.ink(r(x, y, w, h - 4, 7, on ? '#ffe27a' : f), on ? 5 : 3) +
            (T ? A.at(x + w / 2, y + 16, A.ink(art(), 2.6), .68) + k.text(x + w / 2, y + h - 14, t + '분', { size: 13.5 }) : A.at(x + 24, y + h / 2 - 2, A.ink(art(), 2.8), 1.05) + k.text(x + 44 + (w - 48) / 2, y + h / 2 - 12, name, { size: 17, fit: w - 48 }) + k.text(x + 44 + (w - 48) / 2, y + h / 2 + 10, t + '분', { size: 17 })) +
            (need ? A.at(x + w - (T ? 3 : 8), y + (T ? 3 : 5), A.ink(c(0, 0, 13, '#fff'), 2.5) + A.at(0, 0, A.ink(TOOL[tool][1], tool === 'w' ? 2 : 3.5), .8), T ? .68 : .95) : '') + '</g>';
    }
    function geo(d, k) {
        const T = k.tall, x = T ? 56 : 104, q = T ? Math.min(40, (390 - 56 - 33) / (d.limit + OVER)) : Math.min(78, (1024 - 104 - 74) / (d.limit + OVER)), y = T ? 32 : 36;
        const bh = T ? 48 : 58, wide = k.W - (T ? 16 : 36);
        /* 막대를 차례로 놓고 줄을 바꾼다 */
        const at = []; let u = 0, v = 0;
        d.jobs.forEach(j => { const w = j[1] * q; if (u + w > wide) { u = 0; v++; } at.push([u, v, w]); u += w + (T ? 7 : 12); });
        const rows = v + 1, gap = T ? 7 : 10, poolH = rows * (bh + gap) + (T ? 10 : 18), rh = Math.min(T ? 76 : 100, (k.H - y - poolH) / d.n);
        const low = y + d.n * rh + 4, left = at.map(a => { const same = at.filter(b => b[1] === a[1]), w = same[same.length - 1]; return (k.W - (w[0] + w[2])) / 2; });
        return { x, y, q, bh, rh, low, pool: j => [left[j] + at[j][0], low + (k.H - low - rows * (bh + gap) + gap) / 2 + at[j][1] * (bh + gap), at[j][2]] };
    }
})();
