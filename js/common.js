// 활동 화면 공통: 표로 돌아가기, 터치·키보드로 끌어 놓기, 이름표, 화면 폭 맞춤
(function () {
    const style = document.createElement('style');
    style.textContent = 'canvas{max-width:100%;height:auto!important}[draggable="true"]{touch-action:none;user-select:none;cursor:grab}.picked{outline:4px solid #2563eb!important;outline-offset:2px}.to-matrix{display:inline-block;margin:8px;padding:10px 16px;border:2px solid #555;border-radius:999px;background:#fff;color:#222;font:700 15px/1.2 sans-serif;text-decoration:none;position:relative;z-index:5}:focus-visible{outline:3px solid #2563eb}'
        + 'body{flex-direction:column;align-items:center;justify-content:flex-start}.to-matrix{align-self:center;flex:none}#content-wrappper{width:100%;box-sizing:border-box}'
        + '@media (max-width:760px){#content-wrappper{padding:8px!important}#task-stage div{max-width:100%;box-sizing:border-box}#task-stage div[style*="display:flex"],#task-stage div[style*="display: flex"]{flex-wrap:wrap}#tree-container{justify-content:flex-start!important;overflow-x:auto}#task-stage h2{font-size:1.25rem}#scene{height:auto!important}}';
    document.head.appendChild(style);
    const back = document.querySelector('a[href="index.html"], [onclick*="index.html"]');
    if (!back) {
        const a = document.createElement('a');
        a.href = 'index.html';
        a.className = 'to-matrix';
        a.textContent = '← 표로 돌아가기';
        document.body.prepend(a);
    }
    // 내용이 채워지지 않은 머리글과 동작하지 않는 단추 치우기
    addEventListener('load', () => setTimeout(() => {
        const title = document.getElementById('task-title');
        if (title && title.textContent.trim() === 'Loading...') {
            title.closest('.hero')?.remove();
            document.querySelector('.task-header')?.remove();
        }
        const mission = document.getElementById('mission-text');
        if (mission && mission.textContent.includes('로딩 중')) mission.remove();
        if (typeof engine === 'undefined') document.querySelectorAll('[onclick^="engine."]').forEach(b => b.remove());
    }));
    if (document.getElementById('cat-template')) return; // 고양이 화면은 자체 조작이 있음

    let data = null, source = null, picked = null, press = null, swallow = false;
    const fire = (el, type, y, x) => {
        const ev = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data, clientX: x || 0, clientY: y || 0 });
        el.dispatchEvent(ev);
        return ev.defaultPrevented;
    };
    const unpick = () => { if (picked) picked.classList.remove('picked'); picked = null; };
    function drop(from, target, x, y) {
        data = new DataTransfer();
        source = from;
        fire(from, 'dragstart');
        const ok = fire(target, 'dragover', y, x);
        if (ok) fire(target, 'drop', y, x);
        if (from.isConnected) fire(from, 'dragend');
        return ok;
    }
    const prepare = () => {
        document.querySelectorAll('[draggable="true"]:not([tabindex])').forEach(e => { e.tabIndex = 0; e.setAttribute('role', 'button'); });
        document.querySelectorAll('.bucket:not([tabindex]), .slot-box:not([tabindex]), .grid-cell:not([tabindex]), .sort-item:not([tabindex])').forEach(e => { e.tabIndex = 0; });
        const lvl = document.getElementById('lvl-input');
        if (lvl) lvl.setAttribute('aria-label', '단계');
    };
    new MutationObserver(prepare).observe(document.body, { childList: true, subtree: true });
    prepare();

    // 손가락·펜으로 끌기 (마우스는 브라우저 기본 끌기를 씀)
    document.addEventListener('pointerdown', e => {
        swallow = false;
        const item = e.target.closest('[draggable="true"]');
        if (item && e.pointerType !== 'mouse') press = { item, x: e.clientX, y: e.clientY, moved: false };
    });
    document.addEventListener('pointermove', e => {
        if (!press) return;
        if (!press.moved && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8) {
            press.moved = true;
            unpick();
            press.item.classList.add('picked');
        }
    });
    const end = e => {
        if (press && press.moved) {
            press.item.classList.remove('picked');
            swallow = true;
            const t = e.type === 'pointerup' && document.elementFromPoint(e.clientX, e.clientY);
            if (t && t !== press.item) drop(press.item, t, e.clientX, e.clientY);
        }
        press = null;
    };
    document.addEventListener('pointerup', end);
    document.addEventListener('pointercancel', end);
    document.addEventListener('contextmenu', e => { if (e.target.closest('[draggable="true"]')) e.preventDefault(); });

    // 누르고(Enter) 놓을 곳 누르기
    document.addEventListener('click', e => {
        if (swallow) { swallow = false; e.stopPropagation(); return; }
        const item = e.target.closest('[draggable="true"]');
        if (picked && picked.isConnected && e.target !== picked) {
            const from = picked;
            const r = e.target.getBoundingClientRect();
            unpick();
            if (drop(from, e.target, r.left + 2, r.top + 2)) { e.stopPropagation(); return; }
        }
        // 누르면 바로 옮겨지는 조각은 고르지 않음
        if (item && !item.onclick && item !== picked) { unpick(); picked = item; item.classList.add('picked'); }
        else unpick();
    }, true);
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') unpick();
        if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[draggable="true"], .bucket, .slot-box, .grid-cell, .sort-item')) {
            e.preventDefault();
            e.target.click();
        }
    });
})();
