const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {render, palettes} = require('./scene.js');

test('a seed can be reproduced', () => {
  assert.equal(render({seed:'lake'}), render({seed:'lake'}));
  assert.notEqual(render({seed:'lake'}), render({seed:'pine'}));
});
test('all colorways emit self-contained vector art', () => {
  for (const theme of Object.keys(palettes)) {
    const s = render({theme});
    assert.match(s,/^<svg .*viewBox="0 0 1600 450"/);
    assert.doesNotMatch(s,/NaN|Infinity|undefined|href="https?:|<script/i);
    assert.ok(s.includes(palettes[theme][0]));
  }
});
test('untrusted captions stay text', () => {
  const s=render({title:'</text><script>alert(1)',subtitle:'A & B'});
  assert.ok(s.includes('&lt;script&gt;') && s.includes('A &amp; B'));
  assert.ok(!s.includes('<script>'));
});
test('unknown palette and out-of-range radii fall back safely', () => {
  assert.equal(render({theme:'constructor'}),render({theme:'wisteria'}));
  assert.equal(render({moon:999}),render({moon:119}));
  assert.equal(render({moon:-7}),render({moon:34}));
});
test('turning stars off does not move the mountains', () => {
  const landscape = stars => render({stars}).split('fill="url(#moonlight)"/>')[1];
  assert.equal(landscape(true),landscape(false));
  assert.notEqual(render({gate:true}),render({gate:false}));
});
test('the published example can be regenerated', () => {
  const art = render({seed:'Crimson',theme:'ember',moon:96,gate:false});
  const saved = fs.readFileSync(path.join(__dirname, 'example.svg'), 'utf8');
  // GitHub's editor may append a single line ending to a text file.
  assert.equal(saved.replace(/\r?\n$/, ''), art);
});
