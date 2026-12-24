/* 发布页：分类/成色下拉从内核常量生成，提交后写入数据层并跳到“我的” */
(() => {
  'use strict';
  const BM = window.BM;
  const { $, esc } = BM;

  BM.initBase();

  // 选项直接来自 core.js 的常量：以后内核里加一个分类，这里自动多一个选项
  $('#cat').innerHTML = BM.CATEGORIES.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
  $('#quality').innerHTML = BM.QUALITIES.map((q) => `<option value="${esc(q)}">${esc(q)}</option>`).join('');

  $('#publish-form').addEventListener('submit', (event) => {
    event.preventDefault();

    const title = $('#title').value.trim();
    if (!title) {
      BM.toast('请填写书名', 'error');
      $('#title').focus();
      return;
    }

    const price = Number($('#price').value);
    if (!Number.isFinite(price) || price < BM.PRICE_LIMIT.min || price > BM.PRICE_LIMIT.max) {
      BM.toast(`价格应在 ${BM.PRICE_LIMIT.min}～${BM.PRICE_LIMIT.max} 元之间`, 'error');
      $('#price').focus();
      return;
    }

    const book = BM.addBook({
      title,
      author: $('#author').value,
      price,
      cat: $('#cat').value,
      quality: $('#quality').value,
      desc: $('#desc').value,
    });
    if (!book) {
      BM.toast('发布失败，请检查填写内容', 'error');
      return;
    }

    BM.toast('发布成功，已出现在书单里', 'success');
    window.setTimeout(() => { window.location.href = 'mine.html'; }, 600);
  });
})();
