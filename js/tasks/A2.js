// A2 - Galaxy Zoo - Refactor
class TaskA2 {
    constructor() {
        this.container = document.getElementById('task-stage');
        this.init();
    }

    init() {
        this.container.innerHTML = `
            <div style="text-align:center; padding:10px;">
                <h2 style="font-family:'Jua'; color:#2d3436;">👽 외계인 분류 (Galaxy Zoo)</h2>
                <div style="margin-bottom:15px;">
                     Level: <input type="number" id="lvl-input" min="1" max="50" value="1" style="width:50px; text-align:center;">
                     <button id="new-btn" style="margin-left:10px;">🔄 새로운 문제</button>
                     <button id="help-btn" style="margin-left:5px;">?</button>
                </div>
                <div id="game-board"></div>
            </div>
        `;

        document.getElementById('lvl-input').onchange = (e) => {
            const val = parseInt(e.target.value);
            if (val >= 1 && val <= 50) this.loadLevel(val);
        };
        document.getElementById('new-btn').onclick = () => this.loadLevel(this.level || 1);
        document.getElementById('help-btn').onclick = () => this.showHelp();

        this.loadLevel(1);
    }

    showHelp() {
        const modal = document.createElement('div');
        modal.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.6); display:flex; justify-content:center; align-items:center; z-index:1000;";
        modal.innerHTML = `
            <div style="background:white; padding:30px; border-radius:15px; max-width:400px; text-align:center; box-shadow:0 10px 25px rgba(0,0,0,0.2); font-family:'Jua', sans-serif;">
                <h3 style="margin-top:0;">📖 게임 방법</h3>
                <p style="font-size:16px; line-height:1.6; color:#555;">
                    1. <b>Group A</b>와 <b>Group B</b>를 관찰하세요.<br>
                    2. 두 그룹을 구분하는 <b>공통된 규칙</b>(예: 눈 개수, 뿔 유무)을 찾으세요.<br>
                    3. 아래 버튼 중 정답이라고 생각되는 규칙을 누르세요.<br>
                </p>
                <button id="close-help" style="margin-top:20px; padding:10px 25px; background:#0984e3; color:white; border:none; border-radius:20px; cursor:pointer; font-weight:bold;">알겠어요!</button>
            </div>
        `;
        document.body.appendChild(modal);
        document.getElementById('close-help').onclick = () => modal.remove();
    }

    loadLevel(lvl) {
        this.level = lvl;
        const inp = document.getElementById('lvl-input');
        if (inp) inp.value = lvl;

        // Use standard level generation
        const data = A2_LEVELS.generate(lvl);
        this.rule = data.rule.key;
        this.ruleData = data.rule; // Store full rule object
        this.alienCount = data.alienCount || 3;
        this.featureDetails = data.featureDetails;

        this.renderGame();
    }

    renderGame() {
        const board = document.getElementById('game-board');
        board.innerHTML = '';
        const F = {
            eyes: ['눈의 개수', [1, 2, 3]],
            horns: ['뿔의 개수', [0, 1, 2]],
            color: ['몸 색깔', ['#a29bfe', '#55efc4', '#ffeaa7']],
            mouth: ['입 모양', ['😊', '😐', '☹️']]
        };
        const pick = list => list[Math.floor(Math.random() * list.length)];
        const keys = Object.keys(F);
        const rule = pick(keys);
        const va = pick(F[rule][1]);
        const vb = pick(F[rule][1].filter(v => v !== va));
        const n = Math.max(3, this.alienCount);
        const make = v => Array.from({ length: n }, () => {
            const o = {};
            keys.forEach(k => { o[k] = k === rule ? v : pick(F[k][1]); });
            return o;
        });
        const A = make(va), B = make(vb);
        // 규칙이 아닌 특징은 두 모둠에 겹치는 값이 꼭 있게 해서 답이 하나가 되도록 함
        keys.filter(k => k !== rule).forEach(k => { B[0][k] = A[0][k]; });

        const flex = document.createElement('div');
        flex.style.cssText = 'display:flex; justify-content:space-around; flex-wrap:wrap; gap:12px; margin-bottom:20px;';
        [['A', A, '#e17055'], ['B', B, '#0984e3']].forEach(([name, list, edge]) => {
            const box = document.createElement('div');
            box.style.cssText = `border:4px solid ${edge}; border-radius:15px; padding:15px; background:white; min-width:150px; max-width:340px;`;
            box.innerHTML = `<h3 style="margin:0 0 10px 0;">Group ${name}</h3>`;
            const wrap = document.createElement('div');
            wrap.style.cssText = 'display:flex; flex-wrap:wrap; gap:10px; justify-content:center;';
            list.sort(() => Math.random() - 0.5).forEach(o => wrap.appendChild(this.createAlien(o)));
            box.appendChild(wrap);
            flex.appendChild(box);
        });
        board.appendChild(flex);

        const opts = document.createElement('div');
        opts.innerHTML = '<h3>Q. 두 모둠을 나눈 기준은?</h3>';
        keys.forEach(k => {
            const btn = document.createElement('button');
            btn.innerText = F[k][0];
            btn.style.cssText = 'margin:5px; padding:10px 20px; font-size:16px; cursor:pointer;';
            btn.onclick = () => {
                if (k === rule) {
                    alert("정답입니다! 👏");
                    if (this.level < 50) this.loadLevel(this.level + 1);
                } else {
                    alert("틀렸습니다. 다시 살펴보세요.");
                }
            };
            opts.appendChild(btn);
        });
        board.appendChild(opts);
    }

    createAlien(o) {
        const el = document.createElement('div');
        el.style.cssText = `width:70px; height:80px; display:flex; flex-direction:column; align-items:center; justify-content:center; line-height:1.1; border:2px solid #333; border-radius:14px; background:${o.color};`;
        el.innerHTML = `<span style="font-size:13px; min-height:15px;">${'▲'.repeat(o.horns)}</span><span style="font-size:14px;">${'👁️'.repeat(o.eyes)}</span><span style="font-size:18px;">${o.mouth}</span>`;
        return el;
    }
}

window.onload = () => new TaskA2();
