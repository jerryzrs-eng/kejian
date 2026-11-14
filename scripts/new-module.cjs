#!/usr/bin/env node
'use strict';
// Create source files, never derive a new chapter from a historical HTML file.
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const ID = /^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/;
const RESERVED = new Set(['all', 'shared', 'scripts', 'dist', 'tests', 'references', 'docs', 'modules', 'node-modules']);
const COMPONENTS = new Set(['lab-panel', 'plot']);
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function options(args) {
  const id = args.shift();
  if (!id || !ID.test(id) || RESERVED.has(id)) {
    throw new Error('请使用独立章节目录名，例如 sc3.5-modern-physics；不能包含斜杠或覆盖公共目录。');
  }
  let title = id, components = [];
  while (args.length) {
    const flag = args.shift(), value = args.shift();
    if (!['--title', '--with'].includes(flag) || !value || value.startsWith('--')) {
      throw new Error('用法：node scripts/new-module.cjs <章节目录> [--title 标题] [--with lab-panel,plot]');
    }
    if (flag === '--title') title = value;
    else components = [...new Set(value.split(',').map(item => item.trim()).filter(Boolean))];
  }
  if (!title.trim()) throw new Error('标题不能为空。');
  for (const component of components) if (!COMPONENTS.has(component)) throw new Error(`未知可选组件：${component}；可用：lab-panel,plot`);
  return { id, title, components };
}

function createModule({ id, title, components = [] }) {
  if (typeof id !== 'string' || !ID.test(id) || path.basename(id) !== id || RESERVED.has(id)) throw new Error('无效的章节目录名。');
  if (typeof title !== 'string' || !title.trim()) throw new Error('标题不能为空。');
  if (!Array.isArray(components)) throw new Error('可选组件必须为数组。');
  for (const component of components) if (!COMPONENTS.has(component)) throw new Error(`未知可选组件：${component}`);
  const directory = path.join(ROOT, 'modules', id);
  // mkdir without recursive atomically rejects existing files, directories and
  // symlinks, so initialization can never overwrite existing chapter work.
  // modules/ is the shared container; create it idempotently before the module.
  fs.mkdirSync(path.join(ROOT, 'modules'), { recursive: true });
  fs.mkdirSync(directory);
  try {
    fs.mkdirSync(path.join(directory, 'src'));
    const prefix = `modules/${id}/src/`, safeTitle = escapeHTML(title);
    const scripts = [];
    if (components.length) scripts.push('shared/graphics/primitives.js');
    if (components.includes('plot')) scripts.push('shared/graphics/plot.js');
    if (components.includes('lab-panel')) scripts.push('shared/ui/lab-panel.js');
    scripts.push(prefix + 'chapter.js');
    const manifest = {
      id,
      template: prefix + 'content.html',
      styles: [
        'shared/ui/base.css', 'shared/ui/formula.css',
        'shared/ui/presentation.css', 'shared/ui/editor.css',
        ...(components.includes('lab-panel') ? ['shared/ui/lab-panel.css'] : []),
        ...(components.includes('plot') ? ['shared/graphics/plot.css'] : []),
        prefix + 'styles.css'
      ],
      scripts,
      config: { contentSelector: '[data-course-content]', legacyTextSelector: null }
    };
    fs.writeFileSync(path.join(directory, 'src/module.json'), JSON.stringify(manifest, null, 2) + '\n');
    fs.writeFileSync(path.join(directory, 'src/content.html'), `<!DOCTYPE html>
<html lang="zh-CN"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="sjbz-doc" content="${escapeHTML(id)}-v1">
<meta name="sjbz-rev" content="0">
<title>${safeTitle}</title>
<!-- courseware:styles -->
</head><body>
<div id="stage"><div id="slides">
<section class="slide" data-sid="intro" data-title="${safeTitle}" data-anim="[]">
  <div data-course-content class="custom-content"><p>这里可以放置本章独立的模拟、图像或交互。</p></div>
  <div class="layer">
    <div class="obj" data-kind="text" data-id="o1" style="left:96px;top:96px;width:1728px"><div class="txt"><h1>${safeTitle}</h1><p>在编辑模式中修改文字，或直接编辑本章源码。</p></div></div>
  </div>
</section>
<section class="slide" data-sid="explore" data-title="自由探索" data-anim='[{"id":"o3","fx":"fade","with":false}]'>
  <div data-course-content class="custom-content"><p>本章的物理模型与交互由 chapter.js 独立实现。</p></div>
  <div class="layer">
    <div class="obj" data-kind="text" data-id="o2" style="left:96px;top:96px;width:1728px"><div class="txt"><h1>自由探索</h1></div></div>
    <div class="obj" data-kind="text" data-id="o3" style="left:96px;top:280px;width:1728px"><div class="txt"><p>这一段在下一步出现。页面布局和揭示方式可以独立设计。</p></div></div>
  </div>
</section>
</div>
<!-- courseware:shell -->
</div>
<!-- courseware:scripts -->
</body></html>
`);
    fs.writeFileSync(path.join(directory, 'src/chapter.js'), `// 本章的模型、变量语义、页面交互均在这里独立维护。
// api: $ / $$ 查询，go(index, step) 导航（step 数字或 'end'），indexOf(sid) 查找页面。
// mount 在启动、复制页面、恢复草稿时调用；不要查找其他页面或修改公共框架。
Courseware.chapters[${JSON.stringify(id)}] = function (api) {
  'use strict';
  return {
    mount: function (slide) {
      // 可返回活动对象数组：{ tick(dt), stop(), reveal(on), onStep(state), dispose() }。
      // 各方法可省略；onStep 的 state 含 page/index/step/editing，dispose 在永久删页时清理资源。
      // 事件可绑定到本页的 [data-course-content]；共享核心不规定任何物理状态。
      return [];
    }
  };
};
`);
    fs.writeFileSync(path.join(directory, 'src/styles.css'), `/* 本章自由设计页面布局；编辑器用色不代表物理变量语义。 */
:root {
  --bg:#e5e7eb; --paper:#fafafa; --card:#f0f0f0; --grid:rgba(0,0,0,.04);
  --ink:#222; --ink2:#666; --line:#d5d5d5; --wire:#333;
  --bar:rgba(250,250,250,.96); --btn:#e8e8e8; --btnh:#ddd;
  --shadow:0 10px 30px rgba(0,0,0,.15);
  --pen-red:#d52b38; --pen-blue:#2364b4;
  --fs:40px; --fs-sub:30px; --fs-title:54px; --fs-small:34px;
  color-scheme:light;
}
:root[data-theme="dark"] {
  --bg:#111; --paper:#1b1b1b; --card:#282828; --grid:rgba(255,255,255,.04);
  --ink:#eee; --ink2:#bbb; --line:#444; --wire:#ddd;
  --bar:rgba(27,27,27,.96); --btn:#333; --btnh:#444;
  --pen-red:#ff8181; --pen-blue:#8fc8ff;
  color-scheme:dark;
}
@media(prefers-color-scheme:dark) {
  :root:not([data-theme="light"]) {
    --bg:#111; --paper:#1b1b1b; --card:#282828; --grid:rgba(255,255,255,.04);
    --ink:#eee; --ink2:#bbb; --line:#444; --wire:#ddd;
    --bar:rgba(27,27,27,.96); --btn:#333; --btnh:#444;
    --pen-red:#ff8181; --pen-blue:#8fc8ff;
    color-scheme:dark;
  }
}
.custom-content { position:absolute; inset:560px 96px 96px; font-size:40px; color:var(--ink2); }
.obj h1 { margin:0 0 28px; font-size:64px; line-height:1.25; }
.obj p { margin:0 0 24px; }
`);
    return directory;
  } catch (error) {
    // We created this previously nonexistent directory ourselves. Keep any
    // partial source for diagnosis instead of deleting potentially useful work.
    error.message += `（已创建的源码保留在 ${directory}）`;
    throw error;
  }
}

if (require.main === module) {
  try {
    const parsed = options(process.argv.slice(2));
    createModule(parsed);
    console.log(`CREATED modules/${parsed.id}/src/`);
    console.log(`构建：npm run build -- ${parsed.id}`);
    console.log(`验证：npm run validate -- ${parsed.id}`);
    console.log(`离线交付：dist/${parsed.id}.html`);
  } catch (error) { console.error(`初始化失败：${error.message}`); process.exitCode = 1; }
}
module.exports = { options, createModule };
