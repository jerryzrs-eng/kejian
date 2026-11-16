#!/usr/bin/env node
'use strict';
// Build and run the same baseline validation for an existing or a new chapter.
try {
  if (process.argv.length > 3) throw new Error('Usage: node scripts/check.cjs [module-id|all]');
  const id = process.argv[2] || 'all';
  require('./build.cjs').build(id);
  require('./validate.cjs').validate(id);
  const { ROOT, selected } = require('./build.cjs');
  for (const manifest of selected(id)) for (const file of manifest.checks || []) {
    if (!file.startsWith('modules/' + manifest.id + '/tests/') || file.includes('..'))
      throw new Error('Invalid chapter check path: ' + file);
    const result = require('node:child_process').spawnSync(process.execPath, [file], { cwd: ROOT, stdio: 'inherit' });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error('Chapter check failed: ' + file);
  }
} catch (error) { console.error(error.message); process.exitCode = 1; }
