/* 书单页：搜索、分类筛选、想要标记（只做渲染与交互） */
(() => {
  'use strict';
  const BM = window.BM;
  const { $, data, esc, fmtPrice, on } = BM;

  BM.initBase();

  const state = { cat: 'all', keyword: '', showSold: false };

  function renderChips() {
    const all = ['all'].concat(BM.CATEGORIES);
    $('#chips').innerHTML = all.map((cat) => (
      `<button class="chip${state.cat === cat ? ' on' : ''}" data-cat="${esc(cat)}" type="button">${cat === 'all' ? '全部' : esc(cat)}</button>`
    )).join('');
  }

  function filtered() {
    const kw = state.keyword.trim().toLowerCase();
    return data.books.filter((b) => {
      if (b.sold && !state.showSold) return false;
      if (state.cat !== 'all' && b.cat !== state.cat) return false;
      if (kw && !`${b.title} ${b.author}`.toLowerCase().includes(kw)) return false;
      return true;
    });
  }

  function cardHtml(b) {
    const ci = Math.max(0, BM.CATEGORIES.indexOf(b.cat)) % 5;
    return `<article class="book${b.sold ? ' is-sold' : ''}" data-id="${esc(b.id)}">
      <div class="book-top">
        <div class="cover c${ci}">${esc(b.title.slice(0, 2))}</div>
        <div>
          <h3 class="book-title">${esc(b.title)}</h3>
          <p class="book-author">${esc(b.author)}</p>
        </div>
      </div>
      <div class="tags">
        <span class="tag">${esc(b.cat)}</span>
        <span class="tag">${esc(b.quality)}</span>${b.sold ? '<span class="tag sold">已售</span>' : ''}${b.want ? '<span class="tag wanted">想要</span>' : ''}
      </div>
      <p class="book-desc">${esc(b.desc || '暂无描述')}</p>
      <div class="book-foot">
        <span class="price">${fmtPrice(b.price)}</span>
        <button class="btn want${b.want ? ' on' : ''}" data-action="want" type="button">${b.want ? '已想要' : '想要'}</button>
      </div>
    </article>`;
  }

  function render() {
    const list = filtered();
    $('#count-line').textContent = `共 ${list.length} 本${state.showSold ? '（含已售）' : ''}`;
    const grid = $('#book-grid');
    grid.innerHTML = list.length
      ? list.map(cardHtml).join('')
      : '<p class="empty">没有找到符合条件的书，换个关键词或分类试试。</p>';
  }

  /* ---------- 事件 ---------- */
  $('#chips').addEventListener('click', (event) => {
    const chip = event.target.closest('.chip');
    if (!chip) return;
    state.cat = chip.dataset.cat;
    renderChips();
    render();
  });

  $('#search').addEventListener('input', (event) => {
    state.keyword = event.target.value;
    render();
  });

  $('#show-sold').addEventListener('change', (event) => {
    state.showSold = event.target.checked;
    render();
  });

  // 事件委托：卡片是整批重绘的，监听器只绑在网格上
  $('#book-grid').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-action="want"]');
    if (!btn) return;
    const id = btn.closest('.book').dataset.id;
    const want = BM.toggleWant(id);
    BM.toast(want ? '已加入“我想要”' : '已取消想要');
  });

  on('bookschange', render);
  on('prefschange', render);

  renderChips();
  render();
})();
