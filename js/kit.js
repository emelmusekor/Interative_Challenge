/* 활동 스물다섯 개가 함께 쓰는 틀: 위 줄, 놀이판, 아래 줄, 끌기와 누르기, 되돌리기, 채점 표시.
   활동은 Kit.start({...}) 하나로 만든다.
     make(단계)            문제 자료를 만든다(늘 같은 단계는 같은 문제)
     init(문제)            처음 상태(그대로 저장하고 되돌릴 수 있는 값만)
     draw(상태, 문제, k)   판에 그릴 SVG 글
     tap / drop / press    누르기, 카드 놓기, 판 위에서 긋기
     check 또는 run        채점. { ok, text, marks: [{ x, y, r, text }] } */
(function (g) {
    'use strict';
    const INK = '#1d2a38', RED = '#d92d20';
    const CELLS = {
        A1: ['몽타주 만들기', 'task_montage.html'], A2: ['외계인 나누기', 'task_galaxy_zoo.html'], A3: ['미로 탈출', 'task_maze.html'], A4: ['얇은 얼음 찾기', 'task_thin_ice.html'], A5: ['별 사진 찍기', 'task_photo.html'],
        B1: ['요리 순서 맞추기', 'task_recipe.html'], B2: ['밭 나누기', 'task_field.html'], B3: ['기차 선로 관리자', 'task_train_master.html'], B4: ['로봇 명령 고치기', 'task_debugging.html'], B5: ['로봇에게 일 나누기', 'task_cleaning.html'],
        C1: ['음파로 보물 찾기', 'task_ocean_sonar.html'], C2: ['끼리끼리 묶기', 'task_grouping.html'], C3: ['암호 풀기', 'task_cipher.html'], C4: ['수족관 그림과 기사', 'task_ox_quiz.html'], C5: ['구슬 줄 줄이기', 'task_three_lines.html'],
        D1: ['마니또 찾기', 'task_manito.html'], D2: ['꼭 필요한 다리만', 'task_bridges.html'], D3: ['먹이그물 그리기', 'task_food_chain.html'], D4: ['집 전선 잇기', 'task_connect.html'], D5: ['장난감 교환 길', 'task_toy_trader.html'],
        E1: ['날씨 보고 준비물 챙기기', 'task_weather.html'], E2: ['로봇 극단 역할 정하기', 'task_role_play.html'], E3: ['신호와 반응 잇기', 'task_chain.html'], E4: ['구슬 갈림판', 'task_marble.html'], E5: ['로봇 악단 만들기', 'task_band.html']
    };
    const ORDER = [1, 2, 3, 4, 5].flatMap(r => ['A', 'B', 'C', 'D', 'E'].map(c => c + r));
    const KEY = 'ic_kit_v1';

    const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    /* 받침에 맞는 토씨. josa('풀', '을/를') → '풀을' */
    function josa(word, pair) {
        const [a, b] = pair.split('/'), s = String(word), ch = s.charCodeAt(s.length - 1);
        let end = 0;
        if (ch >= 0xAC00 && ch <= 0xD7A3) end = (ch - 0xAC00) % 28;
        else if (ch >= 48 && ch <= 57) end = [21, 8, 0, 16, 0, 0, 1, 8, 8, 0][ch - 48];
        if (a === '으로') return s + (end && end !== 8 ? a : b);
        return s + (end ? a : b);
    }

    let pen;
    function width(str, size, weight) {
        if (!pen) pen = document.createElement('canvas').getContext('2d');
        pen.font = `${weight || 800} ${size}px Pretendard, -apple-system, system-ui, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', sans-serif`;
        return pen.measureText(str).width;
    }
    function wrap(str, max, size, weight) {
        const out = [];
        String(str).split('\n').forEach(part => {
            let line = '';
            part.split(' ').forEach(w => {
                const t = line ? line + ' ' + w : w;
                if (line && width(t, size, weight) > max) { out.push(line); line = w; } else line = t;
            });
            out.push(line);
        });
        return out;
    }
    /* 가운데를 기준으로 쓰는 글. w를 주면 그 너비에서 줄을 바꾸고, fit을 주면 그 너비에 들어오도록 글자를 줄인다 */
    function text(x, y, str, o) {
        o = o || {};
        let size = o.size || 20;
        if (o.fit) { const w = Math.max(...String(str).split('\n').map(s => width(s, size, o.weight))); if (w > o.fit) size = Math.floor(size * o.fit / w * 10) / 10; }
        const lh = size * (o.lh || 1.3);
        const lines = o.w ? wrap(str, o.w, size, o.weight) : String(str).split('\n');
        const y0 = y - (o.top ? 0 : (lines.length - 1) * lh / 2) + size * .36;
        return `<text font-size="${size}" fill="${o.fill || INK}" text-anchor="${o.at || 'middle'}" ${o.weight ? `style="font-weight:${o.weight}"` : ''} stroke="none" ${o.more || ''}>` +
            lines.map((l, i) => `<tspan x="${x}" y="${(y0 + i * lh).toFixed(1)}">${esc(l)}</tspan>`).join('') + '</text>';
    }
    /* 판 위에서 누르는 단추 */
    function key(x, y, w, h, label, tap, o) {
        o = o || {};
        const f = o.on ? '#ffe27a' : o.off ? '#dfe4e9' : o.fill || '#fff';
        return `<g ${o.off ? 'opacity=".55"' : `data-tap="${esc(tap)}"`} aria-label="${esc(o.label || label || tap)}">` +
            (o.off ? '' : `<rect x="${x}" y="${y + 5}" width="${w}" height="${h}" rx="9" fill="${INK}"/>`) +
            `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${f}" stroke="${INK}" stroke-width="${o.on ? 5 : 3}"/>` +
            (o.art || '') + (label ? text(x + w / 2, y + h / 2, label, { size: o.size || 20, fill: o.ink, w: o.wrap }) : '') + '</g>';
    }

    const ICON = {
        home: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 4h7v7H3zM12.500 4h7v7h-7zM22 4h7v7h-7zM3 12.500h7v7H3zM12.500 12.500h7v7h-7zM22 12.500h7v7h-7zM3 21h7v7H3zM12.500 21h7v7h-7zM22 21h7v7h-7z" fill="#fff"/></svg>',
        prev: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15 2v16L3 10z"/></svg>',
        next: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2v16l12-8z"/></svg>',
        no: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#b3261e"/><path d="M10 10l12 12M22 10L10 22" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/></svg>',
        hand: '<path d="M26 6c3.500 0 6 2.500 6 6v17l3-1c2-4 8-3 9 1 3-3 8-1 8 3 4-1 7 1 7 5v13c0 9-6 16-16 16h-6c-7 0-10-3-14-9L11 43c-3-5 3-10 8-6l1 1V12c0-3.500 2.500-6 6-6z" fill="#fff" stroke="#1d2a38" stroke-width="4" stroke-linejoin="round"/>'
    };

    function start(def) {
        const max = def.max || 20;
        const store = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
        const mine = () => store()[def.id] || { at: 1, done: [] };
        const keep = m => { const all = store(); all[def.id] = m; try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { /* 저장을 막아 둔 태블릿에서도 놀이는 된다 */ } };

        document.body.dataset.col = def.id[0];
        document.body.insertAdjacentHTML('afterbegin',
            `<div class="ic"><header class="top"><a class="home" href="index.html">${ICON.home}<span>표로</span></a><h1>${esc(def.name)}</h1>` +
            `<div class="lv"><button type="button" data-go="-1" aria-label="앞 단계">${ICON.prev}</button><button type="button" class="n" aria-label="단계 고르기"></button><button type="button" data-go="1" aria-label="뒤 단계">${ICON.next}</button></div>` +
            '<button type="button" class="q">도움말</button></header>' +
            '<main class="stage"><div class="board"><svg class="fill" xmlns="http://www.w3.org/2000/svg"></svg><div class="marks"></div></div></main>' +
            '<footer class="foot" aria-live="polite"></footer></div>');
        const $ = s => document.querySelector(s);
        const stage = $('.stage'), board = $('.board'), svg = $('.board > svg'), marksBox = $('.marks'), footEl = $('.foot');

        let lv = 1, data = null, st = null, past = [], tall = null, W = 1024, H = 596, scale = 1;
        let mode = 'todo', busy = false, picked = null, token = 0, helpAt = -1, drag = null, note = null;
        const calm = g.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? .2 : 1;

        const k = {
            get W() { return W; }, get H() { return H; }, get tall() { return tall; }, get picked() { return picked; },
            get won() { return mode === 'win'; }, get busy() { return busy; }, get level() { return lv; },
            text, key, wrap, josa, esc,
            bg: c => `<rect x="-3000" y="-3000" width="7000" height="7000" fill="${c}"/>`,
            $: s => svg.querySelector(s),
            note: s => { note = s; },   /* 방금 한 일에 대한 한 줄. 다음에 누를 때까지 아래 줄에 보인다 */
            redraw,
            wait: ms => k.tween(ms, () => { }),
            tween(ms, fn) {
                const my = token, t0 = performance.now(), len = Math.max(1, ms * calm);
                return new Promise(ok => {
                    const f = now => {
                        if (my !== token) return;
                        const t = clamp((now - t0) / len, 0, 1);
                        fn(t);
                        if (t < 1) requestAnimationFrame(f); else ok();
                    };
                    requestAnimationFrame(f);
                });
            }
        };

        /* ---------- 그리기 ---------- */
        function redraw() {
            const f = document.activeElement && document.activeElement.closest && document.activeElement.closest('.board [tabindex]');
            const id = f && ['data-tap', 'data-card', 'data-slot'].map(a => f.hasAttribute(a) ? `[${a}="${f.getAttribute(a)}"]` : '').join('');
            svg.innerHTML = def.draw(st, data, k);
            svg.querySelectorAll('[data-tap],[data-card],[data-slot]').forEach(el => { el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); });
            if (id) { const el = svg.querySelector(id); if (el) el.focus({ preventScroll: true }); }
        }
        function fit() {
            const w = stage.clientWidth, h = stage.clientHeight, t = w / h < .95;
            W = t ? 390 : 1024; H = t ? 592 : 596;
            scale = Math.min(w / W, h / H);
            board.style.width = W + 'px'; board.style.height = H + 'px';
            board.style.transform = `translate(${(w - W * scale) / 2}px,${(h - H * scale) / 2}px) scale(${scale})`;
            svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
            if (t !== tall) { tall = t; clearMarks(); if (data) redraw(); }
        }

        /* ---------- 아래 줄 ---------- */
        const value = v => typeof v === 'function' ? v(data, st, k) : v;
        function foot(say, acts) {
            footEl.dataset.mode = mode;
            $('.q').disabled = mode === 'win';
            footEl.innerHTML = `<div class="say">${say}</div><div class="acts">${acts}</div>`;
        }
        function actions() {
            const on = past.length && !busy ? '' : 'disabled';
            const ready = !busy && (!def.ready || def.ready(st, data)) ? '' : 'disabled';
            return `<button type="button" data-act="undo" ${on}>되돌리기</button><button type="button" data-act="reset" ${on}>처음부터</button>` +
                `<button type="button" class="main" data-act="go" ${ready}>${esc(value(def.go) || '확인')}</button>`;
        }
        function showTodo() {
            mode = 'todo';
            const t = value(def.todo), s = note || value(def.sub) || '';
            foot(`<p>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</p>`, actions());
        }
        function showNo(r) {
            mode = 'no';
            foot(`<p>${ICON.no}${esc(r.text)}</p>`, actions());
            mark(r.marks || []);
        }
        function showWin(r) {
            mode = 'win'; picked = null;
            const m = mine();
            if (!m.done.includes(lv)) m.done.push(lv);
            m.at = Math.min(max, lv + 1); keep(m);
            redraw();
            const n = CELLS[ORDER[(ORDER.indexOf(def.id) + 1) % 25]], last = lv >= max;
            foot(`<p>${esc(r.text || '맞았어요.')}</p><p class="ai">${esc(value(def.ai))}</p>`,
                `<a href="${n[1]}"${last ? ' class="main"' : ''}>다음 칸<small>${esc(n[0])}</small></a>` +
                (last ? '<button type="button" data-act="first">1단계부터</button>' : `<button type="button" class="main" data-act="next">다음 단계</button>`));
            /* 빨간 색연필로 치는 동그라미. ring을 주면 그 자리에, 주지 않으면 판 전체에 친다 */
            const [x, y, a, b] = r.ring ? [r.ring[0], r.ring[1], r.ring[2], r.ring[3] || r.ring[2]] : [W / 2, H / 2, W * .47, H * .465];
            const q = (u, v) => `${(x + a * u).toFixed(1)} ${(y + b * v).toFixed(1)}`;
            marksBox.innerHTML = `<svg width="${W}" height="${H}"><path class="ring" pathLength="1" d="M${q(.14, -.99)}C${q(-.5, -1.06)} ${q(-1, -.6)} ${q(-.99, .03)}C${q(-.98, .62)} ${q(-.5, 1.01)} ${q(.04, .99)}C${q(.6, .97)} ${q(1.01, .55)} ${q(.99, -.05)}C${q(.97, -.6)} ${q(.5, -1)} ${q(-.16, -.94)}"/></svg>`;
        }

        /* ---------- 틀린 곳, 도움말 표시 ---------- */
        function clearMarks() { marksBox.innerHTML = ''; }
        /* 말풍선. 표시의 위나 아래에서 판의 글과 다른 표시를 가장 적게 가리는 자리에 놓는다.
           m.down을 주면 표시 아래로 그만큼 더 내려서 놓고, m.at을 주면 그 점들 가운데 가장 나은 곳에 놓는다.
           m.keep은 가리지 않을 네모, m.tie를 주면 멀리 놓인 말풍선을 표시와 선으로 잇는다 */
        function bubble(m, others) {
            const b = document.createElement('div');
            b.className = 'bubble';
            b.textContent = m.text;
            marksBox.appendChild(b);
            const w = b.offsetWidth, h = b.offsetHeight, half = z => z.w ? [z.w / 2, z.h / 2] : [z.r || 36, z.r || 36];
            const o = board.getBoundingClientRect(), [u, v] = half(m);
            const keep = others.map(z => { const [p, q] = half(z); return [z.x - p - 6, z.y - q - 6, z.x + p + 6, z.y + q + 6]; });
            svg.querySelectorAll('text,[data-tap],[data-card]').forEach(t => {
                const q = t.getBoundingClientRect();
                if (t.tagName === 'text' || Math.max(q.width, q.height) < 64 * scale) keep.push([q.left - o.left, q.top - o.top, q.right - o.left, q.bottom - o.top].map(z => z / scale));
            });
            if (m.keep) keep.push(...m.keep);
            const over = (x, y) => keep.reduce((a, q) => a + Math.max(0, Math.min(x + w, q[2]) - Math.max(x, q[0])) * Math.max(0, Math.min(y + h, q[3]) - Math.max(y, q[1])), 0);
            /* 말풍선과 표시에서 서로 가장 가까운 두 점 */
            const near = (x, y) => {
                const a = clamp(m.x, x, x + w), b = clamp(m.y, y, y + h), q = Math.hypot(a - m.x, b - m.y);
                return m.w ? [a, b, clamp(a, m.x - u, m.x + u), clamp(b, m.y - v, m.y + v)] : q > u ? [a, b, m.x + (a - m.x) / q * u, m.y + (b - m.y) / q * u] : [a, b, a, b];
            };
            const gap = q => Math.hypot(q[0] - q[2], q[1] - q[3]);
            let best = null;
            const put = (x, y) => { x = clamp(x, 6, W - w - 6); y = clamp(y, 4, H - h - 4); const n = over(x, y) + gap(near(x, y)) * 5; if (!best || n < best[0] - 60) best = [n, x, y]; };
            const up = m.y - v - h, low = m.y + v, tops = [];
            if (m.at) (m.at[0].length ? m.at : [m.at]).forEach(p => put(p[0] - w / 2, p[1] - h / 2));
            else {
                if (m.down === undefined && up >= 10) tops.push(up - 12);
                if (low + h <= H - 10) tops.push(low + 12 + (m.down || 0));
            }
            tops.forEach(y => [m.x - w / 2, m.x - u, m.x + u - w].forEach(x => put(x, y)));
            if (!best) put(m.x + u + 12 + w < W ? m.x + u + 12 : m.x - u - 12 - w, m.y - h / 2);
            const q = near(best[1], best[2]);
            if (m.tie && gap(q) > 26) {
                /* tie가 수이면 칸에 적힌 글을 지나지 않게 그만큼 비켜서 긋는다 */
                const i = Math.abs(q[0] - m.x) < 1 ? 0 : 1, c = i ? m.y : m.x, a = best[1 + i], z = m.tie > 1 && [m.tie, -m.tie].find(t => c + t > a + 8 && c + t < a + (i ? h : w) - 8);
                if (z) { q[i] = q[i + 2] = c + z; q[3 - i] = (i ? m.x : m.y) + Math.sign(q[1 - i] - (i ? m.x : m.y)) * Math.sqrt(Math.max(0, u * u - z * z)); }
                marksBox.querySelector('.wrong').insertAdjacentHTML('beforeend', `<path class="tie" d="M${q[0]} ${q[1]}L${q[2]} ${q[3]}"/>`);
            }
            b.style.left = best[1] + 'px';
            b.style.top = best[2] + 'px';
        }
        function mark(list) {
            let s = '';
            list.forEach(m => {
                const r = m.r || 36;
                /* see: 틀린 곳이 아니라 살펴볼 곳. 노란 고리와 번호로 보여 준다 */
                if (m.see) {
                    s += `<circle class="look0" cx="${m.x}" cy="${m.y}" r="${r}"/><circle class="look" cx="${m.x}" cy="${m.y}" r="${r}"/>`;
                    if (m.see.trim()) s += `<g transform="translate(${clamp(m.x + r * .72, 16, W - 16)} ${clamp(m.y - r * .72, 16, H - 16)})"><circle class="num" r="13"/>${text(0, 0, m.see, { size: 16 })}</g>`;
                    return;
                }
                s += m.w ? `<rect x="${m.x - m.w / 2}" y="${m.y - m.h / 2}" width="${m.w}" height="${m.h}" rx="12"/>` : `<circle cx="${m.x}" cy="${m.y}" r="${r}"/>`;
                const bx = m.x + (m.w ? m.w / 2 : r * .72), by = m.y - (m.w ? m.h / 2 : r * .72);
                s += `<g transform="translate(${clamp(bx, 16, W - 16)} ${clamp(by, 16, H - 16)})"><circle r="14" style="fill:${RED};stroke:#fff;stroke-width:3;stroke-dasharray:none"/><path d="M-5-5L5 5M5-5L-5 5" style="stroke:#fff;stroke-width:4;stroke-dasharray:none"/></g>`;
            });
            marksBox.innerHTML = `<svg width="${W}" height="${H}"><g class="wrong">${s}</g></svg>`;
            list.forEach(m => { if (m.text) bubble(m, list.filter(z => z !== m)); });
        }
        function hand(at) {
            if (!at) return;
            marksBox.insertAdjacentHTML('beforeend', `<svg class="hand" viewBox="0 0 72 72" style="left:${at[0] - 26}px;top:${at[1] - 4}px">${ICON.hand}</svg>`);
        }
        function help(i) {
            const list = value(def.help);
            clearMarks();
            if (i >= list.length) { helpAt = -1; showTodo(); return; }
            helpAt = i; mode = 'help';
            const [str, at] = list[i];
            foot(`<p>${esc(str)}</p>`, (i ? '<button type="button" data-act="hprev">앞으로</button>' : '') +
                `<button type="button" class="main" data-act="hnext">${i === list.length - 1 ? '해 볼게요' : '다음'}</button>`);
            hand(at);
        }

        /* ---------- 단계 ---------- */
        function load(n) {
            token++; lv = clamp(n, 1, max); busy = false; picked = null; past = []; note = null; helpAt = -1;
            data = def.make(lv); st = def.init ? def.init(data) : {};
            mode = 'todo';
            clearMarks(); fit(); redraw(); showTodo();
            $('.lv .n').textContent = lv + '단계';
            $('[data-go="-1"]').disabled = lv === 1; $('[data-go="1"]').disabled = lv === max;
            const m = mine(); m.at = lv; keep(m);
            if (lv === 1 && !m.done.length) { const h = value(def.help); hand(h && h[0][1]); }
        }
        function picker() {
            const old = $('.picker');
            if (old) { old.remove(); return; }
            const m = mine();
            stage.insertAdjacentHTML('beforeend', '<div class="picker"><div>' + Array.from({ length: max }, (_, i) => i + 1).map(n =>
                `<button type="button" data-lv="${n}" class="${n === lv ? 'now' : m.done.includes(n) ? 'done' : ''}">${n}</button>`).join('') + '<button type="button" class="wide" data-lv="0">닫기</button></div></div>');
        }

        /* ---------- 놀이 ---------- */
        function act(fn) {
            if (busy || mode === 'win') return;
            const was = JSON.stringify(st);
            note = null;
            fn();
            const changed = JSON.stringify(st) !== was;
            if (changed) { past.push(was); if (past.length > 200) past.shift(); }
            clearMarks(); redraw();
            if (changed && def.auto && def.auto(st, data)) { judge(); return; }
            if (changed || mode !== 'no') showTodo();
        }
        async function judge() {
            if (busy || mode === 'win' || def.ready && !def.ready(st, data)) return;
            const my = token;
            clearMarks(); picked = null;
            let r;
            if (def.run) {
                busy = true; mode = 'todo'; redraw(); showTodo();
                r = await def.run(st, data, k);
                if (my !== token) return;
                busy = false;
            } else r = def.check(st, data, k);
            if (r.again) { redraw(); showTodo(); } else if (r.ok) showWin(r); else { redraw(); showNo(r); }
        }
        function undo(all) {
            if (!past.length || busy) return;
            st = JSON.parse(all ? past[0] : past.pop());
            if (all) past = [];
            picked = null; note = null; clearMarks(); redraw(); showTodo();
        }
        const drop = (card, slot) => act(() => { picked = null; def.drop(card, slot, st, data, k); });

        function tapOn(el) {
            const card = el.closest('[data-card]'), slot = el.closest('[data-slot]'), tap = el.closest('[data-tap]');
            const into = slot ? slot.getAttribute('data-slot') : el.closest('[data-in]') && el.closest('[data-in]').getAttribute('data-in');
            if (picked !== null && into) {
                if (card && card.getAttribute('data-card') === picked) { picked = null; redraw(); return; }
                drop(picked, into);
            } else if (card) {
                const id = card.getAttribute('data-card');
                picked = picked === id ? null : id;
                clearMarks(); redraw();
                if (mode !== 'no') showTodo();
            } else if (tap) act(() => def.tap(tap.getAttribute('data-tap'), st, data, k));
            else if (slot && def.slot) act(() => def.slot(slot.getAttribute('data-slot'), st, data, k));
            else if (picked !== null) { picked = null; redraw(); }
        }
        const at = e => { const b = board.getBoundingClientRect(); return { x: (e.clientX - b.left) / scale, y: (e.clientY - b.top) / scale }; };

        stage.addEventListener('pointerdown', e => {
            if (e.target.closest('.picker') || e.button) return;
            if (busy || mode === 'win' || drag) return;
            if (mode === 'help') { clearMarks(); helpAt = -1; showTodo(); }
            clearMarks();
            const el = e.target.closest('[data-card],[data-slot],[data-tap],[data-in]');
            drag = { id: e.pointerId, x: e.clientX, y: e.clientY, el, card: el && el.closest('[data-card]'), moved: false };
            if (def.press && !(el && el.hasAttribute('data-tap'))) { drag.free = true; def.press(at(e), st, data, k); }
            try { stage.setPointerCapture(e.pointerId); } catch (x) { /* 시험용 가짜 손가락 */ }
            e.preventDefault();
        });
        stage.addEventListener('pointermove', e => {
            if (!drag || drag.id !== e.pointerId) return;
            if (drag.free) { def.move(at(e), st, data, k); return; }
            const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
            if (!drag.moved && Math.hypot(dx, dy) > 9) {
                drag.moved = true;
                if (drag.card) {
                    picked = null;
                    if (def.line) {
                        const b = drag.card.getBoundingClientRect(), c = at({ clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 });
                        drag.from = c;
                        svg.insertAdjacentHTML('beforeend', `<path class="pull" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 14" pointer-events="none"/>`);
                    } else {
                        const m = drag.card.getScreenCTM(), c = drag.card.cloneNode(true);
                        c.removeAttribute('transform');
                        drag.ghost = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                        drag.ghost.setAttribute('class', 'ghost');
                        drag.ghost.style.cssText = 'left:0;top:0;width:100%;height:100%;overflow:visible';
                        drag.ghost.innerHTML = `<g transform="matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})"></g>`;
                        drag.ghost.firstChild.appendChild(c);
                        document.body.appendChild(drag.ghost);
                        drag.card.classList.add('dragging');
                    }
                }
            }
            if (drag.ghost) drag.ghost.style.transform = `translate(${dx}px,${dy}px)`;
            if (drag.from) { const p = at(e), l = svg.querySelector('.pull'); if (l) l.setAttribute('d', `M${drag.from.x} ${drag.from.y}L${p.x} ${p.y}`); }
        });
        const slotAt = (x, y) => {
            for (const el of document.elementsFromPoint(x, y)) {
                const s = svg.contains(el) && el.closest('[data-slot],[data-in]');
                if (s && !s.classList.contains('dragging')) return s.getAttribute('data-slot') || s.getAttribute('data-in');
            }
            let best = null, gap = 1e9;
            svg.querySelectorAll('[data-slot]').forEach(el => {
                const b = el.getBoundingClientRect(), pad = 18;
                if (x < b.left - pad || x > b.right + pad || y < b.top - pad || y > b.bottom + pad) return;
                const inside = x >= b.left && x <= b.right && y >= b.top && y <= b.bottom;
                const d = Math.hypot(x - b.left - b.width / 2, y - b.top - b.height / 2) + (inside ? 0 : 1e4);
                if (d < gap) { gap = d; best = el.getAttribute('data-slot'); }
            });
            return best;
        };
        function finish(e, off) {
            if (!drag || drag.id !== e.pointerId) return;
            const d = drag;
            drag = null;
            if (d.ghost) d.ghost.remove();
            if (d.free) { act(() => def.release(off ? null : at(e), st, data, k)); return; }
            if (off) { redraw(); return; }
            if (d.moved && d.card) drop(d.card.getAttribute('data-card'), slotAt(e.clientX, e.clientY));
            else if (d.el && (!d.moved || Math.hypot(e.clientX - d.x, e.clientY - d.y) < 24)) tapOn(d.el);
            else if (picked !== null) { picked = null; redraw(); }
        }
        stage.addEventListener('pointerup', e => finish(e));
        stage.addEventListener('pointercancel', e => finish(e, true));
        stage.addEventListener('contextmenu', e => e.preventDefault());

        document.addEventListener('keydown', e => {
            if (e.key === 'Escape') { const p = $('.picker'); if (p) p.remove(); return; }
            if (e.key !== 'Enter' && e.key !== ' ') return;
            const el = document.activeElement && document.activeElement.closest('.board [tabindex]');
            if (!el || busy || mode === 'win') return;
            e.preventDefault();
            clearMarks();
            tapOn(el);
        });
        document.addEventListener('click', e => {
            const b = e.target.closest('button');
            if (!b) { if (e.target.classList.contains('picker')) e.target.remove(); return; }
            if (b.dataset.go) load(lv + Number(b.dataset.go));
            else if (b.classList.contains('n')) picker();
            else if (b.dataset.lv) { $('.picker').remove(); if (Number(b.dataset.lv)) load(Number(b.dataset.lv)); }
            else if (b.classList.contains('q')) { if (!busy && mode !== 'win') help(helpAt < 0 ? 0 : 99); }
            else ({ undo: () => undo(), reset: () => undo(true), go: judge, next: () => load(lv + 1), first: () => load(1), hnext: () => help(helpAt + 1), hprev: () => help(helpAt - 1) }[b.dataset.act] || (() => { }))();
        });
        g.addEventListener('resize', fit);
        if (g.ResizeObserver) new ResizeObserver(fit).observe(stage);

        Kit.now = { def, get data() { return data; }, get state() { return st; }, get mode() { return mode; }, get busy() { return busy; }, load, k };
        load(clamp(Number(new URLSearchParams(location.search).get('lv')) || mine().at || 1, 1, max));
    }

    const Kit = g.Kit = { start, josa, text, key, wrap, esc, CELLS, ORDER, INK };
})(typeof window === 'undefined' ? globalThis : window);
