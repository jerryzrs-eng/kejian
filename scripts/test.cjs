#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
const legacy = [
  'editor-regression.cjs', 'element-tools-regression.cjs', 'scene-regression.cjs', 'timeline-regression.cjs',
  'momentum-regression.cjs', 'vibration-waves-regression.cjs', 'light-regression.cjs', 'electromagnetism-examples-regression.cjs'
];
const migrated = [
  ['momentum-regression.cjs', 'sc1.1-momentum-conservation'],
  ['vibration-waves-regression.cjs', 'sc1.2-3-vibration-waves'],
  ['light-regression.cjs', 'sc1.4-light'],
  ['electromagnetism-examples-regression.cjs', 'c3.13-electromagnetism']
];
function run(file, extra = {}) {
  console.log(`\nTEST ${file}${extra.COURSEWARE_FILE ? ` → ${path.relative(ROOT, extra.COURSEWARE_FILE)}` : ''}`);
  const env = { ...process.env, ...extra };
  if (!env.CHROMIUM_PATH && fs.existsSync('/usr/bin/chromium')) env.CHROMIUM_PATH = '/usr/bin/chromium';
  if (!Object.hasOwn(extra, 'COURSEWARE_FILE')) delete env.COURSEWARE_FILE;
  const result = spawnSync(process.execPath, [path.join(ROOT, 'tests', file)], { cwd: ROOT, env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${file} failed (exit ${result.status}${result.signal ? `, ${result.signal}` : ''})`);
}
try {
  const mode = process.argv[2] || '--all';
  if (process.argv.length > 3 || !['--all', '--legacy', '--migrated'].includes(mode)) throw new Error('Usage: node scripts/test.cjs [--all|--legacy|--migrated]');
  if (mode !== '--migrated') for (const file of legacy) run(file);
  if (mode !== '--legacy') {
    require('./build.cjs').build();
    require('./validate.cjs').validate();
    for (const name of ['physics', 'sequence', 'browser']) {
      const file = 'modules/sc2.1-magnetic-forces/tests/' + name + '.cjs';
      const env = { ...process.env };
      if (!env.CHROMIUM_PATH && fs.existsSync('/usr/bin/chromium')) env.CHROMIUM_PATH = '/usr/bin/chromium';
      console.log('\nTEST ' + file);
      const result = spawnSync(process.execPath, [file], { cwd: ROOT, env, stdio: 'inherit' });
      if (result.error) throw result.error;
      if (result.status !== 0) throw new Error('sc2.1 ' + name + ' failed');
    }
    for (const [file, module] of migrated) run(file, { COURSEWARE_FILE: path.join(ROOT, 'dist', `${module}.html`) });
    for (const file of ['embedded-deletion.cjs', 'table-regression.cjs', 'animation-exits.cjs', 'navigation-input.cjs', 'video-regression.cjs', 'build-regression.cjs', 'framework-regression.cjs', 'presentation-tools.cjs', 'ribbon-overflow.cjs', 'editor-formatting.cjs', 'reading-position.cjs', 'migration-parity.cjs']) run(file);
  }
  console.log('\nAll requested regression scripts passed.');
} catch (error) { console.error(`Tests failed: ${error.message}`); process.exitCode = 1; }
