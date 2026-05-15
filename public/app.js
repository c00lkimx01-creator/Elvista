// Shared client logic for Elvista
(function () {
  if (location.pathname !== '/login.html' && localStorage.getItem('elvista_auth') !== '1') {
    location.href = '/login.html';
  }
})();

function qs(name) {
  return new URLSearchParams(location.search).get(name);
}

function videoCard(v) {
  const id = v.videoId || v.video_id;
  const title = v.title || '';
  const author = v.author || '';
  const thumb = (v.videoThumbnails && v.videoThumbnails.find(t => t.quality === 'medium' || t.quality === 'high')) || (v.videoThumbnails && v.videoThumbnails[0]);
  const thumbUrl = thumb ? thumb.url : `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
  return `
    <div class="card" onclick="location.href='/watch.html?v=${encodeURIComponent(id)}'">
      <img class="thumb" loading="lazy" src="${thumbUrl}" alt="" />
      <div class="meta">
        <div class="title">${escapeHtml(title)}</div>
        <div class="author">${escapeHtml(author)}</div>
      </div>
    </div>`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderNav(active) {
  return `
  <div class="topbar">
    <div class="nav">
      <a href="/home.html" class="brand">ELVISTA</a>
      <a href="/home.html" class="tab ${active==='home'?'active':''}">ホーム</a>
      <a href="/search.html?type=trending" class="tab ${active==='trending'?'active':''}">トレンド</a>
      <a href="/search.html?type=history" class="tab ${active==='history'?'active':''}">履歴</a>
      <a href="/search.html?type=subs" class="tab ${active==='subs'?'active':''}">登録チャンネル</a>
      <span class="spacer"></span>
    </div>
  </div>`;
}

function pushHistory(v) {
  try {
    const h = JSON.parse(localStorage.getItem('elvista_history') || '[]');
    const filtered = h.filter(x => x.videoId !== v.videoId);
    filtered.unshift({ videoId: v.videoId, title: v.title, author: v.author, videoThumbnails: v.videoThumbnails, ts: Date.now() });
    localStorage.setItem('elvista_history', JSON.stringify(filtered.slice(0, 60)));
  } catch {}
}

function getHistory() {
  try { return JSON.parse(localStorage.getItem('elvista_history') || '[]'); } catch { return []; }
}
