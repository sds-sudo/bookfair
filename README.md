# 校园二手书市

前端开发实验八（综合实验）项目：校园里同学之间转手二手书的静态站点。

- 书单页 `index.html`：搜索、分类筛选、只显示在售、想要
- 发布页 `publish.html`：发布一本二手书（带表单校验）
- 我的页 `mine.html`：我发布的（标记已售 / 删除）+ 我想要的（取消想要）

## 架构

- 页面层：3 个 HTML，只写结构；`body[data-page]` 标明当前页面
- 页面模块层：`js/index.js`、`js/publish.js`、`js/mine.js`，只做渲染与交互
- 公共内核：`js/core.js`，对外只暴露 `window.BM`（常量 / 事件总线 / 存储 / 数据层 / 主题 / 提示 / 初始化）
- 持久化：`localStorage` 三个键（`bookfair.books.v1`、`bookfair.prefs.v1`、`bookfair.theme.v1`）

## 本地预览

```bash
# 在仓库根目录执行（或直接双击 index.html 也可以，但建议走 http）
python -m http.server 8126 --bind 127.0.0.1
# 浏览器打开 http://127.0.0.1:8126/index.html
```

## 部署（GitHub Pages）

1. 在 GitHub 新建一个 Public 仓库（例如 `bookfair`）。
2. 把本地仓库推上去：

```bash
git remote add origin https://github.com/<你的用户名>/bookfair.git
git push -u origin main
```

3. 仓库 Settings → Pages → Branch 选 `main`、目录选 `/ (root)` → Save。
4. 等约 1 分钟，访问 `https://<你的用户名>.github.io/bookfair/`。

其他静态托管（Netlify 拖拽文件夹、Vercel 导入仓库、Nginx 静态目录）原理相同：
整个目录就是部署产物，没有构建步骤和依赖。

## 数据说明

所有数据保存在使用者自己的浏览器 localStorage 里，不会上传到服务器；
换域名/浏览器打开会从初始的 6 本示例书重新开始，这是正常现象。
