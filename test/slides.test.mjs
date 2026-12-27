import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const renderer = fileURLToPath(new URL('../skills/presentations/ay-slides/render.cjs', import.meta.url));

test('HTML preserves speaker text as data and can regenerate without the original plan', t => {
  const dir = mkdtempSync(join(tmpdir(), 'ay-slides-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const title = 'A </script> tag & a <b> element';
  writeFileSync(join(dir, 'plan.json'), JSON.stringify({ slides: [{ layout: 'cover', title }] }));
  for (const [input, output] of [['plan.json', 'first.html'], ['first.html', 'second.html']]) {
    const result = spawnSync(process.execPath, [renderer, input, output], { cwd: dir, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    const html = readFileSync(join(dir, output), 'utf8');
    assert.ok(!html.includes(title));
    const data = html.match(/<script id="ay-slides" type="application\/json">(.*?)<\/script>/);
    assert.ok(data);
    assert.equal(JSON.parse(data[1]).slides[0].title, title);
  }
});

test('rejects chart data that would silently drop a label', t => {
  const dir = mkdtempSync(join(tmpdir(), 'ay-slides-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const chart = { layout: 'chart', title: 'Counts', body: 'People', source: 'Sample',
    labels: ['Monday', 'Tuesday'], values: [12] };
  writeFileSync(join(dir, 'plan.json'), JSON.stringify({ slides: [chart] }));
  const result = spawnSync(process.execPath, [renderer, 'plan.json', 'deck.html'], { cwd: dir, encoding: 'utf8' });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Slide 1: .*matching labels/);
});
