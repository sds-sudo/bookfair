/* 我的页：我发布的（标记已售 / 删除）+ 我想要的（取消想要） */
(() => {
  'use strict';
  const BM = window.BM;
  const { $, data, esc, fmtPrice, on } = BM;

  BM.initBase();

  function mineRow(b) {
    return `<div class="mine-item" data-id="${esc(b.id)}">
      <div>
        <p class="book-title">${esc(b.title)}
          <span class="tag">${esc(b.cat)}</span>
          <span class="tag">${esc(b.quality)}</span>${b.sold ? '<span class="tag sold">已售</span>' : ''}
        </p>
        <p class="meta">${esc(b.author)} · ${fmtPrice(b.price)}</p>
      </div>
      <div class="actions">
        <button class="btn" data-action="sold" type="button">${b.sold ? '恢复在售' : '标记已售'}</button>
        <button class="btn danger" data-action="remove" type="button">删除</button>
      </div>
    </div>`;
  }

  function wantRow(b) {
    return `<div class="mine-item" data-id="${esc(b.id)}">
      <div>
        <p class="book-title">${esc(b.title)}
          <span class="tag">${esc(b.cat)}</span>
          <span class="tag">${esc(b.quality)}</span>${b.sold ? '<span class="tag sold">已售</span>' : ''}
        </p>
        <p class="meta">${esc(b.author)} · ${fmtPrice(b.price)}</p>
      </div>
      <div class="actions">
        <button class="btn" data-action="unwant" type="button">取消想要</button>
      </div>
    </div>`;
  }

  function renderMine() {
    const list = data.books.filter((b) => b.mine);
    $('#mine-count').textContent = `${list.length} 本`;
    $('#mine-list').innerHTML = list.length
      ? list.map(mineRow).join('')
      : '<p class="empty">还没有发布过二手书，去“发布”页试试。</p>';
  }

  function renderWant() {
    const list = data.books.filter((b) => b.want);
    $('#want-count').textContent = `${list.length} 本`;
    $('#want-list').innerHTML = list.length
      ? list.map(wantRow).join('')
      : '<p class="empty">还没有标记想要的书，去书单里点“想要”。</p>';
  }

  function render() {
    renderMine();
    renderWant();
  }

  document.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-action]');
    if (!btn) return;
    const item = btn.closest('.mine-item');
    if (!item) return;
    const id = item.dataset.id;

    if (btn.dataset.action === 'sold') {
      const book = data.books.find((b) => b.id === id);
      if (!book) return;
      BM.setSold(id, !book.sold);
      BM.toast(book.sold ? '已标记为售出' : '已恢复在售');
    } else if (btn.dataset.action === 'remove') {
      BM.removeBook(id);
      BM.toast('已删除这本书');
    } else if (btn.dataset.action === 'unwant') {
      BM.toggleWant(id);
      BM.toast('已取消想要');
    }
  });

  on('bookschange', render);
  render();
})();
