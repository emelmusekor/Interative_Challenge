/* 핵심 정보 수집: 음파를 몇 번만 보내서 보물이 있는 칸을 알아낸다 */
(function () {
    'use strict';
    const INK = '#1d2a38', A = Art, { p, c, e, r, l } = Art;
    /* [가로, 세로, 음파, 남은 칸을 보여 줄지, 섬] */
    const PLAN = [[5, 4, 4, 1, 0], [5, 4, 3, 1, 1], [6, 4, 3, 1, 2], [6, 5, 3, 1, 2], [6, 5, 3, 1, 4], [7, 5, 3, 1, 4], [7, 5, 2, 1, 0], [7, 6, 2, 1, 1],
    [6, 5, 3, 0, 1], [7, 5, 3, 0, 2], [7, 6, 3, 0, 3], [7, 6, 3, 0, 5], [6, 5, 2, 0, 1], [7, 5, 2, 0, 2], [7, 6, 2, 0, 2], [7, 6, 2, 0, 3], [7, 6, 2, 0, 5], [7, 6, 2, 0, 6], [7, 6, 2, 0, 8], [7, 6, 2, 0, 9]];
    const far = (d, a, b) => Math.abs(a % d.w - b % d.w) + Math.abs(Math.floor(a / d.w) - Math.floor(b / d.w));
    const sea = d => Array.from({ length: d.w * d.h }, (_, i) => i).filter(i => !d.land.includes(i));
    /* 음파 n번 안에 set의 칸을 늘 하나로 좁힐 수 있으면 이번에 보낼 칸을 알려 준다. 다음 음파는 앞의 답을 보고 정한다 */
    function next(d, set, n, S) {
        if (!n) return null;
        for (const a of S) {
            const by = {}; set.forEach(i => { const v = far(d, a, i); (by[v] = by[v] || []).push(i); });
            const list = Object.values(by);
            if (list.length > 1 && list.every(x => x.length < 2 || next(d, x, n - 1, S) !== null)) return a;
        }
        return null;
    }
    /* 보물이 goal에 있을 때 음파를 보낼 칸들 */
    function path(d, goal) {
        const S = sea(d), out = []; let set = S;
        while (set.length > 1) { const a = next(d, set, d.max - out.length, S); out.push(a); set = set.filter(i => far(d, a, i) === far(d, a, goal)); }
        return out;
    }
    const where = (d, s) => d.hide[s.v % d.hide.length];
    const left = (d, s) => sea(d).filter(i => s.ping.every(a => far(d, a, i) === far(d, a, where(d, s))));

    let tool = 'ping', fresh = false;
    Kit.start({
        id: 'C1', name: '음파로 보물 찾기', where, path,
        todo: (d, s) => s.over ? '보물은 여기에 있었어요. 새 보물을 찾아보세요.' : tool === 'ping' && s.ping.length < d.max ? '음파를 보낼 칸을 누르세요. 보물까지 몇 칸인지 알려 줘요.' : tool === 'memo' ? '보물이 없는 칸을 눌러 ×를 쳐 두세요.' : '보물이 있는 칸을 누르고 건지기를 누르세요.',
        sub: (d, s) => s.over ? '' : `음파는 ${d.max}번 쓸 수 있어요. 대각선으로는 세지 않아요.`,
        go: (d, s) => s.over ? '새 보물' : '건지기',
        ai: 'AI도 자료를 모두 보지 않고 답을 가장 많이 좁혀 주는 정보부터 확인해요.',
        help: (d, s, k) => { const g = geo(d, k); return [['숫자는 보물까지 옆이나 위아래로 몇 칸 가야 하는지예요.', at(g, d, d.first)], ['음파를 어디에 보내면 보물이 있을 칸이 가장 많이 줄어들지 생각해 보세요.', at(g, d, 0)]].concat(d.show ? [] : [['보물이 없는 칸에는 ×를 쳐 두면 쉬워요.', mid(g.tool(1))]], [['칸이 하나로 좁혀지면 보물 칸을 고르고 건지기를 누르세요.', mid(g.tool(d.show ? 1 : 2))]]); },
        make(lv) {
            const [w, h, max, show, isles] = PLAN[lv - 1];
            for (let t = 0; ; t++) {
                const q = icRng(`C1-${lv}-${t}`), d = { w, h, max, show, land: [] }, all = Array.from({ length: w * h }, (_, i) => i);
                /* 뒤 단계에서는 모서리부터 섬이 막는다 */
                const corner = [0, w - 1, w * (h - 1), w * h - 1];
                d.land = lv > 13 ? q.take(corner, Math.min(isles, lv > 18 ? 3 : 2)) : [];
                d.land = d.land.concat(q.take(all.filter(i => !d.land.includes(i) && (lv > 13 || !corner.includes(i))), isles - d.land.length));
                const S = sea(d);
                if (next(d, S, max, S) === null) continue;
                d.hide = q.take(S, 5); d.first = q.pick(S.filter(i => i !== d.hide[0]));
                return d;
            }
        },
        init: () => { tool = 'ping'; fresh = false; return { v: 0, ping: [], mark: null, memo: [], over: false }; },
        ready: s => s.over || s.mark !== null,
        tap(a, s, d) {
            if (a[0] === 't') { tool = a.slice(2); return; }
            if (s.over) return;
            const i = Number(a);
            if (tool === 'ping' && s.ping.length < d.max) { if (!s.ping.includes(i)) { s.ping.push(i); fresh = true; if (s.ping.length === d.max) tool = d.show ? 'mark' : 'memo'; } }
            else if (tool === 'memo') s.memo = s.memo.includes(i) ? s.memo.filter(x => x !== i) : s.memo.concat(i);
            else if (!s.ping.includes(i) || i === where(d, s)) s.mark = s.mark === i ? null : i;
        },
        draw(s, d, k) {
            const g = geo(d, k), T = k.tall, q = g.q, goal = where(d, s), can = d.show && s.ping.length ? left(d, s) : null;
            let o = k.bg('#1f6f8b');
            for (let y = -1; y < 9; y++) o += l(Array.from({ length: 12 }, (_, i) => `M${i * 110 - 60 + (y % 2) * 50} ${y * 78 + 30}c14-12 28-12 42 0s28 12 42 0`).join(''), 4, '#2b7f9c');
            o += A.ink(r(g.x - 6, g.y - 6, d.w * q + 12, d.h * q + 12, 12, '#15546b'), 3);
            for (let i = 0; i < d.w * d.h; i++) {
                const [x, y] = at(g, d, i), isle = d.land.includes(i), n = s.ping.indexOf(i), off = can && !can.includes(i) && n < 0, z = q - 4;
                if (isle) { o += r(x - z / 2, y - z / 2, z, z, 7, '#15546b') + A.at(x, y, island(), q / 104); continue; }
                o += `<g data-tap="${i}" aria-label="${i % d.w + 1}번째 줄 ${Math.floor(i / d.w) + 1}번째 칸">` + r(x - z / 2, y - z / 2, z, z, 7, n >= 0 ? '#fff' : off ? '#2a6278' : can ? '#ffe9a8' : '#8fd0e4', 'stroke="#15546b" stroke-width="2"') +
                    (off ? l(`M${x - 7} ${y}H${x + 7}`, 4, '#5b93a8') : '') + (s.memo.includes(i) && n < 0 ? l(`M${x - q * .2} ${y - q * .2}L${x + q * .2} ${y + q * .2}M${x + q * .2} ${y - q * .2}L${x - q * .2} ${y + q * .2}`, 5, '#15546b') : '') +
                    (n >= 0 ? A.ink(c(x, y, q * .36, '#ffb15c') + c(x, y, q * .27, '#fff'), 2.5) + k.text(x, y, far(d, i, goal) ? far(d, i, goal) + '칸' : '보물', { size: q * .25, fit: q * .48 }) : '') + '</g>';
                if (n >= 0 && fresh && n === s.ping.length - 1) o += [0, .18, .36].map(b => `<circle cx="${x}" cy="${y}" r="0" fill="none" stroke="#fff" stroke-width="5" opacity="0" pointer-events="none"><animate attributeName="r" from="${q * .3}" to="${q * 2.6}" begin="${b}s" dur=".8s"/><animate attributeName="opacity" values=".95;0" begin="${b}s" dur=".8s"/></circle>`).join('');
                if (s.mark === i && !k.won) o += `<g pointer-events="none">${A.at(x + q * .06, y - q * .04, A.flag('#e2483d'), q / 112)}</g>`;
            }
            if (k.won || s.over) { const [x, y] = at(g, d, goal); o += A.at(x, y, chest(), q / 92); }
            /* 도구 */
            const rest = d.max - s.ping.length, set = [['ping', `음파 ${rest}번`, sonar()]].concat(d.show ? [] : [['memo', '× 치기', l('M-13-13L13 13M13-13L-13 13', 7, '#15546b')]], [['mark', '보물 칸', A.at(4, 0, A.flag('#e2483d'), .62)]]);
            set.forEach(([a, name, art], i) => {
                const [x, y, w, h] = g.tool(i), on = tool === a && !s.over, off = a === 'ping' && !rest || s.over;
                o += `<g ${off ? 'opacity=".5"' : `data-tap="t:${a}"`} aria-label="${name}">` + (off ? '' : r(x, y + 5, w, h, 10, INK)) + A.ink(r(x, y, w, h, 10, on ? '#ffe27a' : '#fff'), on ? 5 : 3) +
                    (T ? A.at(x + 25, y + h / 2, art, .72) + k.text(x + 44 + (w - 50) / 2, y + h / 2, name, { size: 17, fit: w - 52 }) : A.at(x + w / 2, y + 42, art, 1.05) + k.text(x + w / 2, y + h - 24, name, { size: 22 })) + '</g>';
            });
            if (!T) { const [x, y, w] = g.tool(set.length); if (d.show) o += k.text(x + w / 2, y + 26, can ? `보물이 있을 수 있는 칸\n${can.length}곳` : '', { size: 20, fill: '#fff', lh: 1.4 }); }
            fresh = false;
            return o;
        },
        check(s, d, k) {
            const g = geo(d, k), goal = where(d, s);
            if (s.over) { s.v++; s.ping = []; s.mark = null; s.memo = []; s.over = false; tool = 'ping'; return { again: true }; }
            if (s.mark === goal) { const [x, y] = at(g, d, goal); return { ok: true, text: s.ping.length ? `음파 ${s.ping.length}번으로 보물을 찾았어요.` : '보물을 찾았어요.', ring: [x, y, g.q * .8] }; }
            const [x, y] = at(g, d, s.mark), no = s.ping.find(a => far(d, a, s.mark) !== far(d, a, goal));
            if (no !== undefined) { const a = at(g, d, no); return { ok: false, text: '음파가 알려 준 거리와 맞지 않는 칸이에요.', marks: [{ x, y, r: g.q * .46, text: `음파를 보낸 칸에서 ${far(d, no, s.mark)}칸 떨어져 있어요. 음파는 ${far(d, no, goal)}칸이라고 했어요.` }, { x: a[0], y: a[1], r: g.q * .46 }] }; }
            const n = left(d, s).length; s.over = true;
            return { ok: false, text: `보물이 있을 수 있는 칸이 ${n}곳이나 있었어요. 음파를 다른 자리에 보내 보세요.`, marks: [{ x, y, r: g.q * .46, text: '보물은 여기에 없었어요.' }] };
        }
    });
    function sonar() { return c(0, 0, 5, '#15546b') + l('M-9-9A13 13 0 0 0-9 9M9-9A13 13 0 0 1 9 9M-16-15A22 22 0 0 0-16 15M16-15A22 22 0 0 1 16 15', 4.5, '#15546b'); }
    function island() { return A.ink(p('M-46 26C-40-2 40-2 46 26C30 36-30 36-46 26Z', '#ffdf8e') + l('M4 12C2-6 8-18 14-26', 6, '#8a5630') + p('M14-26C2-42-14-36-20-22C-8-30 4-30 14-26C26-38 42-30 42-16C34-26 24-28 14-26C22-20 24-10 20 0C16-10 14-18 14-26Z', '#4caf63'), 3); }
    function chest() { return A.ink(r(-34, -4, 68, 34, 3, '#a5673f') + p('M-34-4C-34-34 34-34 34-4Z', '#c98b52') + p('M-28-4C-20-14-12-4-4-12C4-4 12-14 20-6L28-4Z', '#ffcd3c') + r(-34, -6, 68, 8, 1, '#8a5630') + r(-8, -10, 16, 20, 3, '#ffcd3c') + c(0, 0, 3, INK), 3); }
    function at(g, d, i) { return [g.x + (i % d.w + .5) * g.q, g.y + (Math.floor(i / d.w) + .5) * g.q]; }
    function mid(b) { return [b[0] + b[2] / 2, b[1] + b[3] / 2]; }
    function geo(d, k) {
        const T = k.tall, n = d.show ? 2 : 3;
        if (T) { const q = Math.min(374 / d.w, 490 / d.h), y = (k.H - 70 - d.h * q) / 2; return { q, x: (390 - d.w * q) / 2, y, tool: i => [8 + i * (376 / n), k.H - 62, 376 / n - 8, 52] }; }
        const q = Math.min(760 / d.w, 564 / d.h);
        return { q, x: 24 + (760 - d.w * q) / 2, y: (k.H - d.h * q) / 2, tool: i => [826, 40 + i * 124, 168, 104] };
    }
})();
