#!/usr/bin/env node
'use strict';
// Build and run the same baseline validation for an existing or a new chapter.
try {
  if (process.argv.length > 3) throw new Error('Usage: node scripts/check.cjs [module-id|all]');
  const id = process.argv[2] || 'all';
  require('./build.cjs').build(id);
  require('./validate.cjs').validate(id);
} catch (error) { console.error(error.message); process.exitCode = 1; }
