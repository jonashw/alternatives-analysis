// Tests for custom.js: pasted and linked criteria sets.  node --test toolkit/custom.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, check, fromFragment, fragmentText, toLink, toShortLink, toZ, fromZ, inflateRaw, markedAsLink, toBase64url, fromBase64url, storageKey, oldStorageKey, SAMPLE, LIMITS } from './custom.js';
import zlib from 'node:zlib';

const list = { title: 'Which site hurts most when down', criteria: [{ id: 'A', name: 'Site A' }, { id: 'B', name: 'Site B' }] };

test('the sample set is valid and round-trips through a link', () => {
  const got = check(SAMPLE);
  assert.deepEqual(got.errors, []);
  const link = toLink(got.data, 'https://alternatives.jonashw.dev/toolkit/requirements.html#old');
  assert.ok(link.startsWith('https://alternatives.jonashw.dev/toolkit/requirements.html?from=link#data='));
  assert.ok(!/[+/=]/.test(link.split('#data=')[1]), 'base64url, no padding');
  assert.deepEqual(fromFragment('#' + link.split('#')[1]).data, got.data);
});

test('base64url keeps non-English text', () => {
  const t = 'Café, 東京, emoji 🎉';
  assert.equal(fromBase64url(toBase64url(t)), t);
});

test('a link may carry JSON written out, percent-encoded or not', () => {
  const json = JSON.stringify(list);
  assert.deepEqual(fromFragment('#data=' + encodeURIComponent(json)).data, check(list).data);
  assert.equal(fragmentText('#data=' + json), json);
  assert.equal(fromFragment('#other=1'), null);
  assert.equal(fromFragment(''), null);
});

test('a pasted share link reads like the JSON', () => {
  const link = toLink(check(list).data, 'https://example.test/r.html');
  assert.deepEqual(read(link).data, check(list).data);
});

test('a cut-off link gives a plain error, not a crash', () => {
  const link = toLink(check(SAMPLE).data, 'https://example.test/r.html');
  const cut = fromFragment('#' + link.split('#')[1].slice(0, 60));
  assert.equal(cut.data, null);
  assert.ok(cut.errors.length);
});

test('a list needs only a title and criteria; scores there are left out with a note', () => {
  const got = check({ ...list, criteria: list.criteria.map(c => ({ ...c, scores: [1, 2] })) });
  assert.deepEqual(got.errors, []);
  assert.ok(got.data.criteria.every(c => !('scores' in c)));
  assert.equal(got.warnings.length, 1);
});

test('ids that would break answer text or the page are refused', () => {
  for (const id of ['A B', 'A,B', 'A>B', 'A=B', '', '__proto__', 'constructor', 'toString', 'x'.repeat(17), 7]) {
    const got = check({ title: 't', criteria: [{ id, name: 'one' }, { id: 'B', name: 'two' }] });
    assert.equal(got.data, null, JSON.stringify(id));
  }
  assert.equal(check({ title: 't', criteria: [{ id: 'A', name: 'x' }, { id: 'A', name: 'y' }] }).data, null);
});

test('only known fields are kept, so a set cannot reach other saved answers', () => {
  const got = check({ ...list, oldKey: 'rank-order-something-else', html: '<b>x</b>' });
  assert.ok(got.data && !('oldKey' in got.data) && !('html' in got.data));
  assert.equal(got.warnings.length, 2);
});

test('text stays text: markup is kept as typed for the page to show as text', () => {
  const got = check({ title: '<img src=x onerror=alert(1)>', criteria: [{ id: 'A', name: '<script>x</script>' }, { id: 'B', name: 'b' }] });
  assert.equal(got.data.criteria[0].name, '<script>x</script>');
});

test('scores must match the options, 0 to 5', () => {
  const base = { title: 't', alternatives: ['A one', 'B two'], criteria: [{ id: 'X', name: 'x', scores: [1, 2] }, { id: 'Y', name: 'y', scores: [3, 4] }] };
  assert.deepEqual(check(base).errors, []);
  assert.equal(check({ ...base, criteria: [{ id: 'X', name: 'x', scores: [1] }, base.criteria[1]] }).data, null);
  assert.equal(check({ ...base, criteria: [{ id: 'X', name: 'x', scores: [1, 9] }, base.criteria[1]] }).data, null);
  assert.equal(check({ ...base, criteria: [{ id: 'X', name: 'x', scores: [1, '2'] }, base.criteria[1]] }).data, null);
  assert.deepEqual(check({ ...base, criteria: [{ id: 'X', name: 'x', director: true }, base.criteria[1]] }).errors, []);
  assert.equal(check({ ...base, draftWeights: { NOPE: 10 } }).data, null);
});

test('limits hold', () => {
  const many = n => Array.from({ length: n }, (_, i) => ({ id: 'C' + i, name: 'criterion ' + i }));
  assert.ok(check({ title: 't', criteria: many(LIMITS.criteria) }).data);
  assert.equal(check({ title: 't', criteria: many(LIMITS.criteria + 1) }).data, null);
  assert.equal(check({ title: 'x'.repeat(LIMITS.text + 1), criteria: many(2) }).data, null);
  assert.equal(read('x'.repeat(LIMITS.json + 1)).data, null);
  assert.equal(read('not json').data, null);
  assert.equal(read('[1,2]').data, null);
});

test('a parent with parts is checked too', () => {
  const parts = { title: 'p', criteria: [{ id: 'L', name: 'lore' }, { id: 'D', name: 'delight', director: true }],
    mustHaves: [{ id: 'SAFE', name: 'safe' }],
    parts: [{ id: 'P1', name: 'one', alternatives: ['x', 'y'], scores: { L: [4, 3] }, mustHaves: { SAFE: [1, 0] } }, { id: 'P2', name: 'two', twoWay: true }] };
  assert.deepEqual(check(parts).errors, []);
  assert.equal(check({ ...parts, parts: [{ ...parts.parts[0], scores: { NOPE: [1, 1] } }] }).data, null);
  assert.equal(check({ ...parts, alternatives: ['a', 'b'] }).data, null);
});

test('saved answers are keyed to the set: same ids share, other ids do not', () => {
  const a = check(list).data;
  const reworded = check({ ...list, criteria: [{ id: 'A', name: 'Site A, reworded' }, list.criteria[1]] }).data;
  const other = check({ ...list, criteria: [{ id: 'A', name: 'Site A' }, { id: 'C', name: 'Site C' }] }).data;
  assert.equal(storageKey(a), storageKey(reworded));
  assert.notEqual(storageKey(a), storageKey(other));
  assert.ok(storageKey(a).startsWith('custom-'));
  // With a key, the key alone decides: the same decision with a requirement added keeps its answers.
  assert.equal(storageKey({ ...a, key: 'mine' }), 'custom-key-mine');
  assert.equal(storageKey({ ...other, key: 'mine' }), 'custom-key-mine');
  assert.ok(oldStorageKey({ ...a, key: 'mine' }).startsWith('custom-mine-'));
  assert.equal(oldStorageKey(a), storageKey(a));
});

test("the page's copy of custom.js matches custom.js", async () => {
  const { readFileSync } = await import('node:fs');
  const { engineIn, inlined } = await import('./inline.mjs');
  const page = readFileSync(new URL('./requirements.html', import.meta.url), 'utf8');
  const source = readFileSync(new URL('./custom.js', import.meta.url), 'utf8');
  assert.equal(engineIn(page, 'custom.js'), inlined(source, 'custom.js', 'Custom'), 'Run: node toolkit/inline.mjs');
});

test('the JSON Schema accepts the sample and names the same limits', async () => {
  const { readFileSync } = await import('node:fs');
  const schema = JSON.parse(readFileSync(new URL('./requirements.schema.json', import.meta.url), 'utf8'));
  assert.equal(schema.properties.criteria.maxItems, LIMITS.criteria);
  assert.equal(schema.$defs.text.maxLength, LIMITS.text);
  for (const k of Object.keys(SAMPLE)) assert.ok(k in schema.properties, k);
});

test('one decision can carry mustHaves with a result per alternative', () => {
  const base = { title: 't', alternatives: ['x', 'y'], criteria: [{ id: 'A', name: 'a', scores: [1, 2] }, { id: 'B', name: 'b', scores: [3, 4] }] };
  const ok = check({ ...base, mustHaves: [{ id: 'LEGAL', name: 'Meets the law', pass: [1, 0] }] });
  assert.deepEqual(ok.errors, []);
  assert.deepEqual(ok.data.mustHaves, [{ id: 'LEGAL', name: 'Meets the law', pass: [1, 0] }]);
  assert.ok(check({ ...base, mustHaves: [{ id: 'LEGAL', name: 'x', pass: [1] }] }).errors[0].includes('mustHaves[0].pass'));
  assert.ok(check({ title: 't', criteria: base.criteria.map(({ scores, ...c }) => c), mustHaves: [{ id: 'G', name: 'g' }] }).warnings.some(w => w.includes('"mustHaves"')));
});

test('a criterion may carry a small picture and the draft it came from', () => {
  const pic = 'data:image/png;base64,iVBORw0KGgo=';
  const set = { title: 'T', criteria: [{ id: 'A', name: 'Site A', image: pic }, { id: 'R2', name: 'Site B', image: 'https://example.test/b.png', fromDraft: 'NEW1' }] };
  const got = check(set);
  assert.deepEqual(got.errors, []);
  assert.equal(got.data.criteria[0].image, pic);
  assert.equal(got.data.criteria[1].fromDraft, 'NEW1');
  assert.ok(check({ ...set, criteria: [{ id: 'A', name: 'a', image: 'javascript:alert(1)' }, set.criteria[1]] }).errors.length, 'only https or data:image');
  assert.ok(check({ ...set, criteria: [{ id: 'A', name: 'a', image: 'http://example.test/a.png' }, set.criteria[1]] }).errors.length, 'no plain http');
  assert.ok(check({ ...set, criteria: [{ id: 'A', name: 'a', fromDraft: 'R1' }, set.criteria[1]] }).errors.length, 'a draft id looks like NEW1');
});

test('classifying helps: fall, deadline, floor, classify and other questions', () => {
  const set = { title: 'T', classify: true, questions: [{ id: 'STOP', text: 'Is a stopgap OK?', a: 'Yes', aMeans: 'the date leaves the decision', b: 'No', bMeans: 'the date stays in it' }],
    criteria: [{ id: 'A', name: 'a', fall: 'You lose a', without: 'Everything else works, but a is gone.', deadline: true, floor: 4 }, { id: 'B', name: 'b' }] };
  const got = check(set);
  assert.deepEqual(got.errors, []);
  assert.equal(got.data.classify, true);
  assert.deepEqual(got.data.questions[0].options[1], { id: 'b', label: 'No', means: 'the date stays in it' }, 'the two-answer form is read as two options');
  assert.equal(got.data.criteria[0].floor, 4);
  assert.equal(got.data.criteria[0].without, 'Everything else works, but a is gone.', 'the take-it-away scene is kept');
  assert.ok(check({ ...set, criteria: [{ id: 'A', name: 'a', without: 7 }, set.criteria[1]] }).errors.length, 'a scene must be text');
  const withStatus = check({ ...set, criteria: [{ id: 'A', name: 'a', status: 'mustHave' }, { id: 'B', name: 'b', status: 'none' }] });
  assert.deepEqual(withStatus.errors, []);
  assert.equal(withStatus.data.criteria[0].status, 'mustHave', 'the status in the decision record is kept');
  assert.ok(check({ ...set, criteria: [{ id: 'A', name: 'a', status: 'gate' }, set.criteria[1]] }).errors.length, 'only mustHave, want or none is a status');
  // Follow-ups, part two: anchors (score meanings in words), a threshold flag, what a must-have removes, and declared tensions.
  const more = check({ title: 't', classify: true, criteria: [
    { id: 'A', name: 'a', anchors: { 5: 'same day', 1: 'a week', 3: 'two days' }, threshold: true, removes: ['Option one'] }, { id: 'B', name: 'b' }],
    tensions: [{ id: 'T1', a: 'A', b: 'B', text: 'Which gives way?', options: [{ id: 'a', label: 'A', means: 'A wins' }, { id: 'b', label: 'B', means: 'B wins' }] }] });
  assert.deepEqual(more.errors, []);
  assert.deepEqual(Object.keys(more.data.criteria[0].anchors), ['1', '3', '5'], 'anchors are kept, lowest score first');
  assert.equal(more.data.criteria[0].threshold, true);
  assert.deepEqual(more.data.criteria[0].removes, ['Option one']);
  assert.equal(more.data.tensions[0].b, 'B');
  const bad = c => check({ title: 't', classify: true, criteria: [{ id: 'A', name: 'a', ...c }, { id: 'B', name: 'b' }] }).errors.length;
  assert.ok(bad({ anchors: { 3: 'only one' } }), 'anchors need at least two scores');
  assert.ok(bad({ anchors: { 0: 'none', 6: 'too many' } }), 'anchors are for scores 1 to 5');
  assert.ok(bad({ threshold: 'yes' }) && bad({ removes: [] }));
  assert.ok(check({ title: 't', classify: true, criteria: [{ id: 'A', name: 'a' }, { id: 'B', name: 'b' }],
    tensions: [{ id: 'T1', a: 'A', b: 'Z', text: 'x', options: [] }] }).errors.length >= 2, 'a tension names two criteria and offers answers');
  assert.ok(check({ ...set, criteria: [{ id: 'A', name: 'a', floor: 7 }, set.criteria[1]] }).errors.length);
  assert.ok(check({ ...set, classify: "yes" }).errors.length);
});

test('the older flag name "sort" is still read, and written back as "classify"', () => {
  const got = check({ title: 'T', sort: true, criteria: [{ id: 'A', name: 'a' }, { id: 'B', name: 'b' }] });
  assert.deepEqual(got.errors, []);
  assert.equal(got.data.classify, true);
  assert.equal(got.data.sort, undefined);
});

test('the older field names (gates, ownGates, ownGateResults) are read as must-haves', () => {
  const old = { title: 'T', criteria: [{ id: 'L', name: 'l' }, { id: 'M', name: 'm' }], gates: [{ id: 'SAFE', name: 'safe' }],
    parts: [{ id: 'P1', name: 'one', alternatives: ['x', 'y'], scores: { L: [4, 3] }, gates: { SAFE: [1, 0] },
      ownGates: [{ id: 'OWN', name: 'own' }], ownGateResults: { OWN: [1, 1] } }] };
  const got = check(old);
  assert.deepEqual(got.errors, []);
  assert.deepEqual(got.warnings, []);
  assert.deepEqual(got.data.mustHaves, [{ id: 'SAFE', name: 'safe' }]);
  assert.deepEqual(got.data.parts[0].mustHaves, { SAFE: [1, 0] });
  assert.deepEqual(got.data.parts[0].ownMustHaveResults, { OWN: [1, 1] });
  assert.equal(JSON.stringify(got.data).includes('ates'), false);
});

test('other questions: any number of answers, several at once, none of these, it\'s complicated', async () => {
  const { questionOf, pickedIn, toggled, questionAnswerText, isOpenAnswer, NONE, COMPLICATED } = await import('./custom.js');
  const q = { id: 'SHOW', text: 'How should I show it?', multi: true, options: [
    { id: 'PAGE', label: 'A page', means: 'I get a link' }, { id: 'PIC', label: 'A picture', means: 'I see it in the thread' }, { id: 'TXT', label: 'Text', means: 'plain words' }] };
  const set = { title: 'T', classify: true, questions: [q], criteria: [{ id: 'A', name: 'a' }, { id: 'B', name: 'b' }] };
  assert.deepEqual(check(set).errors, []);
  assert.equal(check(set).data.questions[0].multi, true);
  assert.ok(check({ ...set, questions: [{ ...q, options: [q.options[0]] }] }).errors.length, 'at least two answers');
  assert.ok(check({ ...set, questions: [{ ...q, options: [q.options[0], q.options[0]] }] }).errors.length, 'answer ids are used once');
  assert.ok(check({ ...set, questions: [{ ...q, options: [q.options[0], { id: '~none', label: 'x', means: 'y' }] }] }).errors.length, 'an id cannot look like a fixed answer');
  assert.ok(check({ ...set, questions: [{ ...q, noNone: 'yes' }] }).errors.length);
  // Several at once: kept in the question's order, whatever order they were picked in.
  assert.equal(toggled(q, null, 'PIC', true), 'PIC');
  assert.equal(toggled(q, 'PIC', 'PAGE', true), 'PAGE+PIC');
  assert.equal(toggled(q, 'PAGE+PIC', 'PAGE', false), 'PIC');
  assert.equal(toggled(q, 'PIC', 'PIC', false), null);
  assert.equal(toggled(q, NONE, 'TXT', true), 'TXT', 'picking a real answer replaces a fixed one');
  assert.deepEqual(pickedIn(q, COMPLICATED), []);
  // The record says how each answer reads.
  assert.equal(questionAnswerText(q, 'PAGE'), 'SHOW A page (I get a link)');
  assert.equal(questionAnswerText(q, 'PAGE+PIC'), "SHOW A page + A picture (I get a link; I see it in the thread). All of these apply: check they don't conflict.");
  assert.match(questionAnswerText(q, NONE), /^SHOW none of: A page, A picture, Text\. The offered answers don't fit/);
  assert.match(questionAnswerText(q, COMPLICATED, 'depends on the day'), /^SHOW it's complicated: \u201cdepends on the day\u201d\. Still open/);
  assert.match(questionAnswerText(q, COMPLICATED), /\(no note\)/);
  assert.equal(isOpenAnswer(COMPLICATED), true);
  assert.equal(isOpenAnswer(NONE), false);
  // The older form keeps its saved answers: "a" and "b" are the option ids.
  const old = questionOf({ id: 'STOP', text: 'OK?', a: 'Yes', aMeans: 'm1', b: 'No', bMeans: 'm2' });
  assert.equal(questionAnswerText(old, 'a'), 'STOP Yes (m1)');
});

test('a short link carries the set deflated after #z=, and is shorter than the #data= form', async () => {
  const data = check(SAMPLE).data, base = 'https://alternatives.jonashw.dev/toolkit/requirements.html?from=link#old';
  const short = await toShortLink(data, base), long = toLink(data, base);
  assert.ok(short.startsWith('https://alternatives.jonashw.dev/toolkit/requirements.html?from=link#z='));
  assert.ok(!/[+/=]/.test(short.split('#z=')[1]), 'base64url, no padding');
  assert.ok(short.length < long.length * 0.7, short.length + ' vs ' + long.length);
  assert.deepEqual(fromFragment('#' + short.split('#')[1]).data, data);
  assert.deepEqual(read(short).data, data, 'a pasted short link reads like the JSON');
});

test('#z= reads what Python and Node make with raw deflate, in any language', async () => {
  const t = JSON.stringify({ title: 'Café, 東京, emoji 🎉', criteria: [{ id: 'A', name: 'R1 one' }, { id: 'B', name: 'R2 two' }] });
  for (const level of [0, 1, 6, 9]) assert.equal(fromZ(zlib.deflateRawSync(Buffer.from(t), { level }).toString('base64url')), t);
  assert.equal(fromZ(await toZ(t)), t);
});

test('the inflater matches zlib on random data, every level and strategy', () => {
  for (let t = 0; t < 300; t++) {
    const len = Math.floor(Math.random() * 6000), alpha = 1 + Math.floor(Math.random() * 255), b = Buffer.alloc(len);
    for (let i = 0; i < len; i++) b[i] = Math.random() < 0.5 && i > 10 ? b[i - 1 - Math.floor(Math.random() * 10)] : Math.floor(Math.random() * alpha);
    const c = zlib.deflateRawSync(b, { level: [0, 1, 6, 9][t % 4], strategy: t % 4 });
    assert.deepEqual(Buffer.from(inflateRaw(c, 1e6)), b);
  }
});

test('a cut, damaged or oversized #z= part gives an error, not a crash or a hang', () => {
  const code = zlib.deflateRawSync(Buffer.from(JSON.stringify(SAMPLE))).toString('base64url');
  assert.equal(fromFragment('#z=' + code.slice(0, code.length / 2)).data, null);
  assert.equal(fromFragment('#z=AAAA').data, null);
  const bomb = zlib.deflateRawSync(Buffer.alloc(1e6, 32)).toString('base64url');
  assert.equal(fromFragment('#z=' + bomb).data, null);
});

test('the query marker tells a share link that lost its # part from a plain visit', () => {
  assert.equal(markedAsLink('?from=link'), true);
  assert.equal(markedAsLink('?example=parts&from=link'), true);
  assert.equal(markedAsLink(''), false);
  assert.equal(markedAsLink('?example=parts'), false);
});
