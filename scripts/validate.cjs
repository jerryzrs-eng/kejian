#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');

function inspectHTML(html, label = 'HTML') {
  const fail = message => { throw new Error(`${label}: ${message}`); };
  if (!/^\s*<!doctype html>/i.test(html) || !/<html\b/i.test(html) || !/<\/html>\s*$/i.test(html)) fail('incomplete HTML document');
  if (/<!--\s*courseware:/.test(html) || /\/\*\s*@include\s/.test(html)) fail('unresolved build marker');
  const styles = [];
  let scriptCount = 0;
  const markup = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi, (_, attributes, body) => {
    if (/\bsrc\s*=/i.test(attributes)) fail('external script dependency');
    // JSON state is serialized into the document alongside the executable bundle.
    if (!/\btype\s*=\s*["']application\/(?:ld\+)?json["']/i.test(attributes)) {
      scriptCount++;
      try { new vm.Script(body, { filename: label }); } catch (error) { fail(`invalid JavaScript: ${error.message}`); }
    }
    return '';
  }).replace(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi, (_, body) => { styles.push(body); return ''; }).replace(/<!--([\s\S]*?)-->/g, '');
  if (scriptCount !== 1) fail(`expected one complete inline executable bundle, found ${scriptCount}`);
  if (/<(?:script|style)\b/i.test(markup)) fail('malformed script/style element');
  const tags = markup.match(/<[a-z][^>]*>/gi) || [];
  const inlineResource = value => /^(?:data:|#)/i.test(value.trim());
  const attribute = (tag, name) => {
    const match = tag.match(new RegExp(`(?:\\s|^)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
    return match && (match[1] ?? match[2] ?? match[3]);
  };
  for (const tag of tags) {
    const name = /^<([\w:-]+)/.exec(tag)[1].toLowerCase();
    if (name === 'base') fail('base URL is not allowed in an offline document');
    if (name === 'link' && /(?:stylesheet|preload|prefetch|modulepreload|icon|manifest)/i.test(attribute(tag, 'rel') || '')) {
      const href = attribute(tag, 'href'); if (href && !inlineResource(href)) fail(`external link resource: ${href}`);
    }
    for (const attr of ['src', 'poster', 'background', 'srcset']) {
      const value = attribute(tag, attr);
      if (value !== null && !inlineResource(value)) fail(`non-inline ${attr} resource: ${value}`);
    }
    if (name === 'object') {
      const value = attribute(tag, 'data'); if (value !== null && !inlineResource(value)) fail(`non-inline object resource: ${value}`);
    }
    if (['image', 'use', 'feimage'].includes(name)) {
      const value = attribute(tag, '(?:xlink:)?href'); if (value !== null && !inlineResource(value)) fail(`non-inline SVG resource: ${value}`);
    }
    const style = attribute(tag, 'style'); if (style !== null) styles.push(style);
  }
  for (const css of styles) {
    const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
    if (/@import\b/i.test(clean)) fail('CSS @import dependency');
    for (const match of clean.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)) {
      if (!inlineResource(match[2])) fail(`non-inline CSS resource: ${match[2]}`);
    }
  }
  return true;
}
function validate(requested = 'all') {
  const { ROOT, selected, sourcePath, render } = require('./build.cjs');
  for (const manifest of selected(requested)) {
    const file = path.join(ROOT, 'dist', `${manifest.id}.html`);
    if (!fs.existsSync(file)) throw new Error(`Missing build: dist/${manifest.id}.html (run npm run build first)`);
    const html = fs.readFileSync(file, 'utf8');
    inspectHTML(html, file);
    if (html !== render(manifest)) throw new Error(`Stale build: dist/${manifest.id}.html`);
    // A source manifest may document its historical original; build inputs must
    // remain in shared/ or this module's modules/<id>/src/, never read that original.
    for (const input of [manifest.template, ...manifest.styles, ...manifest.scripts]) {
      sourcePath(input, value => value.startsWith('shared/') || value.startsWith(`modules/${manifest.id}/src/`));
      if (input === manifest.original) throw new Error(`Build depends on historical original: ${input}`);
    }
    if (manifest.original) {
      const original = sourcePath(manifest.original);
      const originalBytes = fs.readFileSync(original);
      if (manifest.originalSha256 && createHash('sha256').update(originalBytes).digest('hex') !== manifest.originalSha256) {
        throw new Error(`Historical original differs from its baseline SHA-256: ${manifest.original}`);
      }
      // Compare against Git's tracked version, without fixing a historical SHA.
      // This protects checked-in originals even when the project adds new modules.
      let tracked;
      try { tracked = execFileSync('git', ['show', `HEAD:${manifest.original}`], { cwd: ROOT, maxBuffer: 8 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] }); }
      catch (error) { throw new Error(`Cannot verify tracked original ${manifest.original}: ${error.message}`); }
      if (!originalBytes.equals(tracked)) throw new Error(`Historical original was modified: ${manifest.original}`);
    }
    console.log(`VALID dist/${manifest.id}.html: inline, reproducible, original preserved`);
  }
}
// Export before the CLI runs: render() reuses inspectHTML while validate()
// loads build.cjs, so the public checker must already exist during that cycle.
module.exports = { inspectHTML, validate };
if (require.main === module) {
  try {
    if (process.argv.length > 3) throw new Error('Usage: node scripts/validate.cjs [module-id|all]');
    validate(process.argv[2] || 'all');
  } catch (error) { console.error(`Validation failed: ${error.message}`); process.exitCode = 1; }
}
