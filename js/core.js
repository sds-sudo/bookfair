/* ==========================================================================
   校园二手书市 · 公共内核 core.js
   对外只暴露 window.BM：常量 / 工具 / 事件总线 / 存储 / 数据层 / 主题 / 提示
   页面模块只读 BM.data、只调 BM 方法、用 BM.on 监听事件
   ========================================================================== */
(() => {
  'use strict';

  /* ================= 一、常量 ================= */
  const KEYS = {
    BOOKS: 'bookfair.books.v1',
    THEME: 'bookfair.theme.v1',
    PREFS: 'bookfair.prefs.v1',
  };
  const CATEGORIES = ['教材', '文学', '考研', '计算机', '其他'];
  const QUALITIES = ['全新', '九成新', '八成新', '有笔记', '有磨损'];
  const PRICE_LIMIT = { min: 1, max: 999 };
  const DEFAULT_PREFS = { showSold: false };
  const STORE_NAME = '学号 1120242211 · 余永飞';

  /* ================= 二、工具 ================= */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const uid = () => `b_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const esc = (str) => String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
  const clampInt = (value, min, max, fallback) => {
    const n = Math.round(Number(value));
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
  };
  const fmtPrice = (n) => `¥${Number(n).toFixed(0)}`;

  /* ================= 三、事件总线（同标签页内页面模块之间通信）================= */
  function emit(name, detail) {
    window.dispatchEvent(new CustomEvent(`bm:${name}`, { detail }));
  }
  function on(name, fn) {
    window.addEventListener(`bm:${name}`, (event) => fn(event.detail));
  }

  /* ================= 四、存储封装 ================= */
  const storage = {
    read(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (err) {
        console.warn('[storage.read] 读取失败，使用默认值：', key, err);
        return fallback;
      }
    },
    write(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (err) {
        console.warn('[storage.write] 写入失败：', key, err);
        return false;
      }
    },
  };

  /* ================= 五、数据层 ================= */
  const data = {
    books: [],
    prefs: Object.assign({}, DEFAULT_PREFS),
    theme: 'light',
  };

  const isValidBook = (b) => b && typeof b === 'object'
    && typeof b.id === 'string' && typeof b.title === 'string' && typeof b.cat === 'string';

  function sanitizePrefs(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    return {
      showSold: src.showSold === true,
    };
  }

  /** 把表单/外部来的数据整理成一条合法的书 */
  function normalizeBook(input) {
    const title = String(input.title || '').trim().slice(0, 40);
    if (!title) return null;
    const price = clampInt(input.price, PRICE_LIMIT.min, PRICE_LIMIT.max, 10);
    return {
      id: uid(),
      title,
      author: String(input.author || '').trim().slice(0, 30) || '佚名',
      cat: CATEGORIES.includes(input.cat) ? input.cat : CATEGORIES[CATEGORIES.length - 1],
      quality: QUALITIES.includes(input.quality) ? input.quality : QUALITIES[1],
      price,
      desc: String(input.desc || '').trim().slice(0, 120),
      want: false,
      sold: false,
      mine: input.mine === true,
    };
  }

  function seedBooks() {
    const base = [
      { title: '高等数学（上册）', author: '同济大学数学系', cat: '教材', quality: '八成新', price: 25, desc: '大一用过一学期，重点章节有铅笔批注，无缺页。' },
      { title: '活着', author: '余华', cat: '文学', quality: '九成新', price: 18, desc: '只翻过一遍，几乎全新。' },
      { title: '考研英语词汇闪过', author: '张国静', cat: '考研', quality: '有笔记', price: 30, desc: '前 10 个单元有荧光笔划重点。' },
      { title: 'C Primer Plus', author: 'Stephen Prata', cat: '计算机', quality: '九成新', price: 45, desc: 'C 语言入门经典，附课后题答案小册子。' },
      { title: '数据结构（C 语言版）', author: '严蔚敏', cat: '教材', quality: '有磨损', price: 12, desc: '书角有些卷边，内容完好。' },
      { title: '围城', author: '钱钟书', cat: '文学', quality: '全新', price: 22, desc: '买重了，未拆封。' },
    ];
    return base.map((item) => Object.assign(normalizeBook(item), { mine: false }));
  }

  function saveBooks() {
    storage.write(KEYS.BOOKS, data.books);
    emit('bookschange');
  }

  function savePrefs() {
    storage.write(KEYS.PREFS, data.prefs);
    emit('prefschange');
  }

  function addBook(input) {
    const book = normalizeBook(input);
    if (!book) return null;
    book.mine = true;
    data.books.unshift(book);
    saveBooks();
    return book;
  }

  function removeBook(id) {
    const before = data.books.length;
    data.books = data.books.filter((b) => b.id !== id);
    if (data.books.length === before) return false;
    saveBooks();
    return true;
  }

  function toggleWant(id) {
    const book = data.books.find((b) => b.id === id);
    if (!book) return false;
    book.want = !book.want;
    saveBooks();
    return book.want;
  }

  function setSold(id, sold) {
    const book = data.books.find((b) => b.id === id);
    if (!book) return false;
    book.sold = sold === true;
    saveBooks();
    return true;
  }

  /* ================= 六、主题 ================= */
  function applyTheme(theme, persist = true) {
    const next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    data.theme = next;
    if (persist) {
      storage.write(KEYS.THEME, next);
      emit('themechange', next);
    }
  }

  /* ================= 七、轻提示 ================= */
  function toast(message, type = 'info') {
    let region = $('#toast-region');
    if (!region) {
      region = document.createElement('div');
      region.id = 'toast-region';
      document.body.appendChild(region);
    }
    const item = document.createElement('div');
    item.className = `toast ${type}`;
    item.textContent = message;
    region.appendChild(item);
    window.setTimeout(() => item.classList.add('leave'), 2200);
    window.setTimeout(() => item.remove(), 2600);
  }

  /* ================= 八、统一初始化 ================= */
  function initBase() {
    // 1) 读数据：没有就播种，脏数据过滤掉
    const savedBooks = storage.read(KEYS.BOOKS, null);
    if (Array.isArray(savedBooks)) {
      data.books = savedBooks.filter(isValidBook);
    } else {
      data.books = seedBooks();
      storage.write(KEYS.BOOKS, data.books);
    }
    data.prefs = sanitizePrefs(storage.read(KEYS.PREFS, null));

    // 2) 主题（读 localStorage，避免闪烁）
    applyTheme(storage.read(KEYS.THEME, 'light'), false);

    // 3) 顶栏：高亮当前导航、主题切换按钮、学号姓名
    const page = document.body.dataset.page;
    $$('.nav a').forEach((link) => {
      link.classList.toggle('is-active', link.dataset.nav === page);
    });
    const who = $('#who');
    if (who) who.textContent = STORE_NAME;
    const themeBtn = $('#theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        applyTheme(data.theme === 'dark' ? 'light' : 'dark', true);
      });
    }

    // 4) 跨标签页同步
    window.addEventListener('storage', (event) => {
      if (event.key === KEYS.BOOKS) {
        const value = storage.read(KEYS.BOOKS, []);
        data.books = Array.isArray(value) ? value.filter(isValidBook) : [];
        emit('bookschange');
      } else if (event.key === KEYS.PREFS) {
        data.prefs = sanitizePrefs(storage.read(KEYS.PREFS, null));
        emit('prefschange');
      } else if (event.key === KEYS.THEME) {
        applyTheme(storage.read(KEYS.THEME, 'light'), false);
      }
    });
  }

  /* ================= 九、对外接口 ================= */
  window.BM = {
    KEYS, CATEGORIES, QUALITIES, PRICE_LIMIT, DEFAULT_PREFS, STORE_NAME,
    $, $$, uid, esc, clampInt, fmtPrice,
    emit, on, storage,
    data, isValidBook, normalizeBook, addBook, removeBook, toggleWant, setSold, savePrefs,
    applyTheme, toast, initBase,
  };
})();
