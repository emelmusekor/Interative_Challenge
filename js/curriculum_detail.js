function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

function renderPage() {
    const id = getQueryParam('id');
    const data = curriculumData[id];
    const app = document.getElementById('app');

    if (!data) {
        app.innerHTML = '<div style="text-align:center; padding:50px;"><h2>데이터를 찾을 수 없습니다. (ID Error)</h2><a href="index.html" class="back-btn">돌아가기</a></div>';
        return;
    }

    // Color theme based on domain (Optional simple logic)
    let themeColor = '#5b4bc4';
    if (id.startsWith('A')) themeColor = '#1f6fa8'; // Vision
    if (id.startsWith('B')) themeColor = '#7d3c98'; // Logic
    if (id.startsWith('C')) themeColor = '#1b7f45'; // Data
    if (id.startsWith('D')) themeColor = '#a85608'; // Network
    if (id.startsWith('E')) themeColor = '#c0392b'; // System

    const gameButton = data.gameLink
        ? `<a href="${data.gameLink}" class="game-btn">▶ 화면에서 해 보기</a>`
        : "";
    // 아이콘 그림이 없는 칸은 글만 보여 줌
    const icon = data.iconPath
        ? `<div class="hero-icon"><svg viewBox="0 0 24 24"><path d="${data.iconPath}"/></svg></div>`
        : "";

    app.innerHTML = `
    <div class="nav-bar">
        <button class="back-btn" onclick="location.href='index.html'">← 표로 돌아가기</button>
        <div style="font-weight:bold; color:#ccc;">ID: ${data.id}</div>
    </div>

    <div class="hero" style="background: ${themeColor};">
        <div class="tags">
            <span class="tag">${data.domain}</span>
            <span class="tag">${data.process}</span>
        </div>
        ${icon}
        <h1>${data.term}</h1>
        <div class="sub-title">${data.childTerm}</div>
        <p style="margin:10px 0 0; font-size:1.1rem;">${data.summary}</p>
        ${gameButton}
    </div>

    <div class="section">
        <div class="section-title">🧐 무엇을 배우나요?</div>
        <div class="content-text">
            ${data.goal}
        </div>
    </div>

    <!-- Added Concept Section -->
    <div class="section concept-box">
        <div class="section-title" style="color:#2980b9;">💻 정보과학 개념 (Informatics Concept)</div>
        <div class="content-text">
            <strong>${data.concept.split(':')[0]}</strong><br>
            ${data.concept.split(':')[1] || ''}
        </div>
    </div>

    <!-- Difficulty Section Removed as per request -->

    <div class="section activity-box">
        <div class="section-title activity-header">교실에서 해 보기</div>
        <div class="content-text"><strong>${data.activity.title}</strong><br>${data.activity.desc}</div>
    </div>
`;
}

// Wait for data script to load if mostly synchronous usually fine, but ensure safety
window.onload = renderPage;
