#!/usr/bin/env node
'use strict';
// Dependency-free build. Runtime include files share a private closure; chapter
// scripts communicate with it only through Courseware.start's explicit API.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ROOT = path.resolve(__dirname, '..');
const ID = /^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/;
const READING_RESUME_STYLE = 'shared/ui/reading-resume.css';

function sourcePath(relative, allowed) {
  if (typeof relative !== 'string' || !relative || path.isAbsolute(relative)) throw new Error(`Expected a repository-relative path: ${relative}`);
  const absolute = path.resolve(ROOT, relative);
  const normalized = path.relative(ROOT, absolute).split(path.sep).join('/');
  if (normalized.startsWith('../') || normalized === '..' || !normalized) throw new Error(`Path leaves repository: ${relative}`);
  if (allowed && !allowed(normalized)) throw new Error(`Source is outside its allowed directory: ${relative}`);
  const real = fs.realpathSync(absolute);
  if (!real.startsWith(ROOT + path.sep)) throw new Error(`Symlink leaves repository: ${relative}`);
  if (!fs.statSync(real).isFile()) throw new Error(`Expected a file: ${relative}`);
  return real;
}
function read(relative, allowed) { return fs.readFileSync(sourcePath(relative, allowed), 'utf8'); }
function manifests() {
  const modulesDir = path.join(ROOT, 'modules');
  return fs.readdirSync(modulesDir, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && !entry.name.startsWith('.') && fs.existsSync(path.join(modulesDir, entry.name, 'src/module.json')))
    .map(entry => {
      const filename = `modules/${entry.name}/src/module.json`;
      const manifest = JSON.parse(read(filename));
      if (!ID.test(manifest.id) || manifest.id !== entry.name) throw new Error(`Invalid module id in ${filename}`);
      if (manifest.standalone !== undefined) {
        if (typeof manifest.standalone !== 'string' || path.posix.dirname(manifest.standalone) !== `modules/${manifest.id}` || !manifest.standalone.endsWith('.html')) {
          throw new Error(`Invalid standalone courseware source in ${filename}`);
        }
        return manifest;
      }
      for (const key of ['template', 'styles', 'scripts']) {
        if (key === 'template' ? typeof manifest[key] !== 'string' : !Array.isArray(manifest[key]) || manifest[key].some(item => typeof item !== 'string')) {
          throw new Error(`Invalid ${key} in ${filename}`);
        }
      }
      if (!manifest.config || typeof manifest.config !== 'object' || Array.isArray(manifest.config)) throw new Error(`Invalid config in ${filename}`);
      if (manifest.original != null && typeof manifest.original !== 'string') throw new Error(`Invalid original in ${filename}`);
      if (manifest.originalSha256 !== undefined && !/^[0-9a-f]{64}$/.test(manifest.originalSha256)) throw new Error(`Invalid originalSha256 in ${filename}`);
      return manifest;
    }).sort((a, b) => a.id.localeCompare(b.id, 'en'));
}
function selected(requested = 'all') {
  const all = manifests();
  if (!all.length) throw new Error('No modules/*/src/module.json manifests found');
  if (requested === 'all') return all;
  const module = all.find(item => item.id === requested);
  if (!module) throw new Error(`Unknown module: ${requested}. Available: ${all.map(item => item.id).join(', ')}`);
  return [module];
}
function expandIncludes(relative, stack = []) {
  if (!relative.startsWith('shared/')) throw new Error(`Runtime includes must be inside shared/: ${relative}`);
  if (stack.includes(relative)) throw new Error(`Circular runtime include: ${[...stack, relative].join(' -> ')}`);
  return read(relative, item => item.startsWith('shared/')).replace(/\/\*\s*@include\s+([^\s*]+)\s*\*\//g,
    (_, child) => expandIncludes(child, [...stack, relative]));
}
function substitute(html, marker, replacement) {
  if (html.split(marker).length !== 2) throw new Error(`Template must contain ${marker} exactly once`);
  return html.replace(marker, () => replacement);
}
function outputPath(id) {
  if (!ID.test(id)) throw new Error(`Invalid module id: ${id}`);
  const directory = path.join(ROOT, 'dist');
  fs.mkdirSync(directory, { recursive: true });
  if (fs.realpathSync(directory) !== directory) throw new Error('dist/ must not be a symlink');
  const filename = path.join(directory, `${id}.html`);
  if (fs.existsSync(filename) && fs.lstatSync(filename).isSymbolicLink()) throw new Error(`Output must not be a symlink: ${filename}`);
  return filename;
}
// The uploaded sc2.2 deck already embeds a working runtime. Insert only the
// shared hooks and editor so its navigation and chapter code stay intact.
function renderStandalone(manifest) {
  let html = read(manifest.standalone, item => item === manifest.standalone).replace(/\r\n/g, '\n');
  function insertBefore(anchor, text) { html = substitute(html, anchor, text + anchor); }
  insertBefore('</style>', read('shared/ui/course-text.css') + read('shared/ui/video.css') + read(READING_RESUME_STYLE) + '\n');
  insertBefore('/* ================= 舞台缩放 ================= */',
    `config.moduleId=${JSON.stringify(manifest.id)};\n${expandIncludes('shared/core/reading-position.js')}\n`);
  html = substitute(html, '  renderFooter();\n}\nfunction go(i,s){', '  renderFooter();\n  positionReadingResume();\n}\nfunction go(i,s){');
  insertBefore('applyStep();drawInk();closeTray();closeToc();closeThumbs();', 'rememberReadingPosition();');
  insertBefore('restoreInk();', 'var restoredReadingPage=restoreReadingPosition();\n');
  html = substitute(html, "slides[0].classList.add('active');\n", "slides[cur].classList.add('active');\n");
  html = substitute(html, 'checkDraft();',
    'checkDraft();\nif(restoredReadingPage!==null&&slides[cur]===restoredReadingPage) showReadingResume();');
  const start = html.indexOf('/* =====================================================================\n   v2 编辑器');
  const end = html.indexOf('/* ================= 公式：对话框', start);
  if (start < 0 || end < 0) throw new Error('Standalone editor boundaries missing');
  const editor = ['objects', 'video', 'editor-history', 'editor', 'navigation-input', 'ribbon-overflow']
    .map(name => expandIncludes(`shared/tools/${name}.js`)).join('\n');
  html = html.slice(0, start) + editor + '\n' + html.slice(end);
  html = substitute(html, '<span id="rPg">1 / 1</span>', '<button id="rPg" data-c="pageNav" title="页面导航" aria-controls="toc">1 / 1</button>');
  html = substitute(html, '<button data-a="add">＋ 给选中对象加动画</button>', '<button data-a="add">+动画</button>');
  html = substitute(html, "为选中对象添加“单击出现”动画", "为选中对象依次添加出现、消失动画");
  insertBefore('<button data-c="formula">', '<button data-c="tableMenu">表格 ▾</button><button data-c="video">视频</button>');
  insertBefore("    fx[a.id]=a.fx||'fade';if(!on) hide[a.id]=1;", "    if(a.kind==='exit'){if(on&&!E.on) hide[a.id]=1;return;}\n");
  insertBefore('  activities(cur).forEach(stopActivity);', '  if(i!==cur) pauseSlideVideos();\n');
  insertBefore("      presentation.mode='board'", '      pauseSlideVideos();\n');
  return html;
}
function renderModular(manifest) {
  const allowed = item => item.startsWith('shared/') || item.startsWith(`modules/${manifest.id}/src/`);
  let html = read(manifest.template, item => item.startsWith(`modules/${manifest.id}/src/`));
  const styles = [...manifest.styles, 'shared/ui/course-text.css', READING_RESUME_STYLE, 'shared/ui/video.css'].map(item => read(item, allowed)).join('\n');
  if (/<\/style\b/i.test(styles)) throw new Error('CSS contains a closing style tag');
  const runtime = expandIncludes('shared/core/runtime.js');
  let script = [runtime, ...manifest.scripts.map(item => read(item, allowed)),
    `Courseware.start(Object.assign(${JSON.stringify(manifest.config)}, {moduleId: ${JSON.stringify(manifest.id)}, createChapter: Courseware.chapters[${JSON.stringify(manifest.id)}]}));`
  ].join('\n');
  new vm.Script(script, { filename: `${manifest.id}.bundle.js` });
  script = script.replace(/<\/script/gi, '<\\/script');
  html = substitute(html, '<!-- courseware:styles -->', `<style>\n${styles}\n</style>`);
  html = substitute(html, '<!-- courseware:shell -->', read('shared/ui/shell.html'));
  html = substitute(html, '<!-- courseware:scripts -->', `<script>\n${script}\n</script>`);
  if (/<!--\s*courseware:/.test(html)) throw new Error('Unresolved courseware template marker');
  return html;
}
function render(manifest) {
  const html = manifest.standalone ? renderStandalone(manifest) : renderModular(manifest);
  const { inspectHTML } = require('./validate.cjs');
  inspectHTML(html, `${manifest.id}.html`);
  return html;
}
function build(requested = 'all') {
  return selected(requested).map(manifest => {
    const html = render(manifest);
    const filename = outputPath(manifest.id);
    fs.writeFileSync(filename, html, 'utf8');
    console.log(`BUILT dist/${manifest.id}.html (${Buffer.byteLength(html)} bytes)`);
    return filename;
  });
}
if (require.main === module) {
  try {
    if (process.argv.length > 3) throw new Error('Usage: node scripts/build.cjs [module-id|all]');
    build(process.argv[2] || 'all');
  } catch (error) { console.error(`Build failed: ${error.message}`); process.exitCode = 1; }
}
module.exports = { ROOT, ID, sourcePath, read, manifests, selected, expandIncludes, outputPath, render, build };
