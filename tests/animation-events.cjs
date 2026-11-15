'use strict';
// Shared animation events: real editor controls, offline documents and fresh saved copies.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { manifests } = require('../scripts/build.cjs');
const protocol = process.env.COURSEWARE_PROTOCOL || 'file';
assert(['file', 'http'].includes(protocol));
const output = fs.mkdtempSync(path.join(os.tmpdir(), 'kejian-animation-events-'));
const documents = new Map();
function lessonURL(file) {
  if (protocol === 'file') return pathToFileURL(file).href;
  const url = 'http://courseware.invalid/' + encodeURIComponent(file);
  documents.set(url, file);
  return url;
}
async function makeContext(browser, issues) {
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, acceptDownloads: true });
  await context.setOffline(true);
  await context.addInitScript(() => { window.showSaveFilePicker = undefined; });
  if (protocol === 'http') await context.route('http://courseware.invalid/**', route => {
    const file = documents.get(route.request().url());
    return file ? route.fulfill({ contentType: 'text/html;charset=utf-8', body: fs.readFileSync(file) }) : route.abort();
  });
  context.on('page', page => {
    page.on('pageerror', error => issues.errors.push(error.message));
    page.on('request', request => {
      if (/^(?:https?|wss?):/i.test(request.url()) && !documents.has(request.url())) issues.external.push(request.url());
    });
    page.on('dialog', dialog => dialog.type() === 'beforeunload' ? dialog.accept() : dialog.dismiss());
  });
  return context;
}
const active = page => page.locator('#slides > .slide.active');
const object = (page, text) => active(page).locator('.obj').filter({ hasText: text });
const rows = page => page.locator('#alist .arow');
async function command(page, name, allowDisabled = false) {
  const button = page.locator('#ribbon [data-c="' + name + '"]');
  if (!await button.isVisible()) {
    const more = button.locator('xpath=ancestor::*[contains(concat(" ",normalize-space(@class)," ")," rrow ")]').locator('.r-more');
    if (await more.count()) await more.click();
    else await page.locator('#rMore1').click();
  }
  if (allowDisabled && await button.isDisabled()) return false;
  await button.click();
  return true;
}
async function timeline(page) {
  return active(page).evaluate(slide => slide._anim.map(item => ({ id: item.id, action: item.action || 'enter', with: !!item.with })));
}
async function insertText(page, text) {
  await command(page, 'text');
  await page.keyboard.insertText(text);
  await page.keyboard.press('Escape');
  return object(page, text).getAttribute('data-id');
}
async function attemptMove(page, index, direction) {
  const button = rows(page).nth(index).locator('[data-a="' + direction + '"]');
  if (!await button.isDisabled()) await button.click();
}
async function changeTogether(page, index, together) {
  // Also exercise the mutation guard when the invalid option is disabled in the UI.
  await rows(page).nth(index).locator('[data-f="with"]').evaluate((select, value) => {
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }, together ? '1' : '0');
}
async function assertObjectVisibility(page, text, visible) {
  const target = object(page, text);
  assert.equal(await target.evaluate(el => el.classList.contains('a-hide')), !visible, text + ' target state');
  await target.waitFor({ state: visible ? 'visible' : 'hidden' });
}
async function saveCopy(page, filename) {
  const pending = page.waitForEvent('download');
  await command(page, 'save');
  const target = path.join(output, filename);
  await (await pending).saveAs(target);
  return target;
}
async function checkEditor(browser, manifest) {
  const issues = { errors: [], external: [] };
  const context = await makeContext(browser, issues);
  const page = await context.newPage();
  const markerA = '动画对象A-' + manifest.id;
  const markerB = '动画对象B-' + manifest.id;
  try {
    await page.goto(lessonURL(path.resolve('dist', manifest.id + '.html')));
    const originalPages = await page.locator('#slides > .slide').count();
    await page.keyboard.press('End');
    await page.locator('#bEdit').click();
    await command(page, 'pageMenu');
    await page.locator('#pop [data-p="addPage"]').click();
    await command(page, 'del'); // Drop the generated heading so the fixture has only A and B.
    const sid = await active(page).getAttribute('data-sid');
    const idA = await insertText(page, markerA);
    await command(page, 'anim');
    assert.deepEqual(await timeline(page), [{ id: idA, action: 'enter', with: false }]);
    await command(page, 'anim');
    const pair = [{ id: idA, action: 'enter', with: false }, { id: idA, action: 'exit', with: false }];
    assert.deepEqual(await timeline(page), pair);
    assert.equal(await rows(page).count(), 2);
    await command(page, 'anim', true);
    assert.deepEqual(await timeline(page), pair, 'The same Add button cannot add a third event');
    assert.match(await rows(page).nth(0).textContent(), /出现/);
    assert.match(await rows(page).nth(1).textContent(), /消失/);
    await assertObjectVisibility(page, markerA, true);

    await command(page, 'play');
    assert.equal(await page.locator('#dots .dot').count(), 2, 'A final exit counts as its own step');
    await assertObjectVisibility(page, markerA, false);
    await page.locator('#bNext').click(); await assertObjectVisibility(page, markerA, true);
    assert.equal(await active(page).getAttribute('data-sid'), sid);
    await page.locator('#bNext').click(); await assertObjectVisibility(page, markerA, false);
    assert.equal(await active(page).getAttribute('data-sid'), sid, 'The exit executes before changing pages');
    await page.locator('#bPrev').click(); await assertObjectVisibility(page, markerA, true);
    await page.locator('#bPrev').click(); await assertObjectVisibility(page, markerA, false);
    await page.keyboard.press('End'); await assertObjectVisibility(page, markerA, false);
    await page.keyboard.press('Home'); await page.keyboard.press('End');
    await assertObjectVisibility(page, markerA, false);
    await page.locator('#bEdit').click(); await assertObjectVisibility(page, markerA, true);

    await attemptMove(page, 1, 'up');
    assert.deepEqual(await timeline(page), pair, 'Exit cannot move above its enter');
    await attemptMove(page, 0, 'down');
    assert.deepEqual(await timeline(page), pair, 'Enter cannot move below its exit');
    await changeTogether(page, 1, true);
    assert.deepEqual(await timeline(page), pair, 'An exit cannot share its enter step');

    await rows(page).nth(1).locator('[data-a="del"]').click();
    assert.deepEqual(await timeline(page), pair.slice(0, 1));
    await command(page, 'undo'); assert.deepEqual(await timeline(page), pair);
    await command(page, 'redo'); assert.deepEqual(await timeline(page), pair.slice(0, 1));
    await command(page, 'undo');
    await rows(page).nth(0).locator('[data-a="del"]').click();
    assert.deepEqual(await timeline(page), [], 'Deleting enter also removes its dependent exit');
    assert.equal(await object(page, markerA).count(), 1, 'Removing animation never removes the object');
    await command(page, 'undo'); assert.deepEqual(await timeline(page), pair);

    const idB = await insertText(page, markerB);
    await command(page, 'anim');
    await attemptMove(page, 2, 'up');
    assert.deepEqual((await timeline(page)).map(event => event.id), [idA, idB, idA]);
    await changeTogether(page, 2, true); // B enters as A exits.
    const simultaneous = await timeline(page);
    assert.equal(simultaneous[2].with, true);
    await changeTogether(page, 1, true);
    assert.deepEqual(await timeline(page), simultaneous, 'Changing the preceding row cannot merge enter and exit steps');
    await rows(page).nth(1).locator('[data-a="del"]').click();
    assert.deepEqual(await timeline(page), pair, 'Deleting a group leader preserves the remaining exit step');
    assert.equal(await object(page, markerB).count(), 1, 'Deleting B entrance retains B itself');
    await command(page, 'undo'); assert.deepEqual(await timeline(page), simultaneous);
    await rows(page).nth(1).locator('.aname').click(); await command(page, 'del');
    assert.deepEqual(await timeline(page), pair, 'Deleting an object also preserves remaining event group boundaries');
    assert.equal(await object(page, markerB).count(), 0);
    await command(page, 'undo'); assert.deepEqual(await timeline(page), simultaneous);
    await rows(page).nth(1).locator('.aname').click(); // Select B without clicking through overlapping objects.
    await command(page, 'anim');
    const bothPairs = await timeline(page);
    assert.deepEqual(bothPairs.map(event => event.action), ['enter', 'enter', 'exit', 'exit']);
    assert.equal(bothPairs[3].id, idB);
    await command(page, 'anim', true);
    assert.deepEqual(await timeline(page), bothPairs);

    await command(page, 'play');
    assert.equal(await page.locator('#dots .dot').count(), 3);
    await assertObjectVisibility(page, markerA, false); await assertObjectVisibility(page, markerB, false);
    await page.locator('#bNext').click();
    await assertObjectVisibility(page, markerA, true); await assertObjectVisibility(page, markerB, false);
    await page.locator('#bNext').click();
    await assertObjectVisibility(page, markerA, false); await assertObjectVisibility(page, markerB, true);
    await page.locator('#bNext').click();
    await assertObjectVisibility(page, markerA, false); await assertObjectVisibility(page, markerB, false);
    await page.locator('#bPrev').click();
    await assertObjectVisibility(page, markerA, false); await assertObjectVisibility(page, markerB, true);
    await page.locator('#bEdit').click();
    await rows(page).nth(3).locator('[data-a="del"]').click(); // Retain two steps for the persistence test.

    await command(page, 'pageMenu'); await page.locator('#pop [data-p="dupPage"]').click();
    assert.equal(await page.locator('#slides > .slide').count(), originalPages + 2);
    const duplicated = await timeline(page);
    const copyA = await object(page, markerA).getAttribute('data-id');
    assert.notEqual(copyA, idA);
    assert.deepEqual(duplicated.filter(event => event.id === copyA).map(event => event.action), ['enter', 'exit']);
    await page.reload();
    await page.locator('#notice.show').waitFor(); await page.locator('#nYes').click();
    await page.keyboard.press('End');
    await assertObjectVisibility(page, markerA, false); await assertObjectVisibility(page, markerB, true);
    await page.locator('#bEdit').click();
    assert.equal(await rows(page).count(), 3, 'Draft recovery retains both event types and grouping');
    const saved = await saveCopy(page, manifest.id + '-events.html');

    const fresh = await makeContext(browser, issues);
    try {
      const copy = await fresh.newPage(); await copy.goto(lessonURL(saved));
      await copy.keyboard.press('End');
      await assertObjectVisibility(copy, markerA, false); await assertObjectVisibility(copy, markerB, true);
      await copy.locator('#bEdit').click();
      await rows(copy).nth(1).locator('.aname').click(); await command(copy, 'anim');
      assert.equal(await rows(copy).count(), 4, 'Saved lessons can add the second event and remain editable');
      const savedAgain = await saveCopy(copy, manifest.id + '-events-again.html');
      const second = await makeContext(browser, issues);
      try {
        const reopened = await second.newPage(); await reopened.goto(lessonURL(savedAgain)); await reopened.keyboard.press('End');
        await assertObjectVisibility(reopened, markerA, false); await assertObjectVisibility(reopened, markerB, false);
        await reopened.locator('#bPrev').click(); await assertObjectVisibility(reopened, markerB, true);
      } finally { await second.close(); }
    } finally { await fresh.close(); }
    assert.deepEqual(issues.errors, [], 'No browser errors');
    assert.deepEqual(issues.external, [], 'No external resource requests');
    console.log('PASS ' + manifest.id + ': enter/exit cap, standalone final exit, reverse/jump, grouping/reorder guards, deletion/undo, page copy, draft and two offline saves');
  } catch (error) {
    await page.screenshot({ path: path.join(output, manifest.id + '-failure.png') }).catch(() => {});
    throw error;
  } finally { await context.close(); }
}
async function checkLegacy(browser, manifest) {
  const issues = { errors: [], external: [] };
  const original = fs.readFileSync(path.resolve('dist', manifest.id + '.html'), 'utf8');
  for (const mode of ['enter-only', 'out', 'data-out', 'out-with-tags']) {
    const events = [{ id: 'legacy-animation-probe', fx: 'appear', with: false, out: 2 }];
    if (mode === 'enter-only') delete events[0].out;
    if (mode === 'out-with-tags') events.push({ id: '@tags', with: false });
    const section = mode === 'data-out'
      ? '<section class="slide" data-sid="legacy-animation" data-title="旧退出"><div class="left"><div data-step="1" data-out="2">旧退出测试</div></div><div class="layer"></div></section>'
      : '<section class="slide" data-sid="legacy-animation" data-title="旧退出" data-anim=\'' + JSON.stringify(events) + '\'><div class="layer"><div class="obj" data-kind="text" data-id="legacy-animation-probe" style="left:80px;top:80px;width:600px"><div class="txt">旧退出测试</div></div></div></section>';
    const html = original.replace(/<section\b[^>]*>[\s\S]*?<\/section>/i, section);
    assert.notEqual(html, original);
    const filename = path.join(output, manifest.id + '-legacy-' + mode + '.html'); fs.writeFileSync(filename, html);
    const context = await makeContext(browser, issues);
    try {
      const page = await context.newPage(); await page.goto(lessonURL(filename));
      if (mode === 'enter-only') {
        assert.equal(await page.locator('#dots .dot').count(), 1);
        await page.locator('#bEdit').click(); await rows(page).nth(0).locator('.aname').click();
        await command(page, 'anim');
        assert.deepEqual((await timeline(page)).map(event => event.action), ['enter', 'exit'], 'Existing legacy enter accepts a second exit animation');
        const pair = await timeline(page); await command(page, 'anim', true); assert.deepEqual(await timeline(page), pair);
        await command(page, 'play');
      }
      assert.equal(await page.locator('#dots .dot').count(), 2, mode + ' preserves the standalone exit step');
      await assertObjectVisibility(page, '旧退出测试', false);
      await page.locator('#bNext').click(); await assertObjectVisibility(page, '旧退出测试', true);
      await page.locator('#bNext').click(); await assertObjectVisibility(page, '旧退出测试', false);
      assert.equal(await active(page).getAttribute('data-sid'), 'legacy-animation');
      await page.locator('#bPrev').click(); await assertObjectVisibility(page, '旧退出测试', true);
      await page.locator('#bEdit').click();
      const migrated = await timeline(page);
      assert.deepEqual(migrated.filter(event => event.id !== '@tags').map(event => event.action), ['enter', 'exit']);
      if (mode === 'out-with-tags') assert.equal(migrated.filter(event => event.id === '@tags').length, 1);
    } finally { await context.close(); }
  }
  assert.deepEqual(issues.errors, []); assert.deepEqual(issues.external, []);
  console.log('PASS ' + manifest.id + ': legacy enter append, out/data-out migration, exit-only final step and @tags compatibility');
}
(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium' });
  const failures = [];
  try {
    for (const manifest of manifests()) {
      try { await checkEditor(browser, manifest); await checkLegacy(browser, manifest); }
      catch (error) { failures.push(manifest.id); console.error('FAIL ' + manifest.id + ':', error); }
    }
  } finally { await browser.close(); }
  console.log('Animation event artifacts: ' + output);
  if (failures.length) throw new Error('Animation event regression failed: ' + failures.join(', '));
})().catch(error => { console.error(error); process.exitCode = 1; });
