// L075-regex-split: regex.split (DESIGN.md "Leaves").
// Expected outcomes match OPA v1.23.0 (v1/topdown/regex.go) over Go's regexp.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { rego } from '../src/index.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const EXAMPLES = JSON.parse(readFileSync(join(HERE, '..', 'examples', 'L075-regex-split.json'), 'utf8'));

const split = (pattern, value) => {
  const query = `x := regex.split(${JSON.stringify(pattern)}, ${JSON.stringify(value)})`;
  return JSON.parse(rego({ query }))[0].bindings.x;
};

test('all examples/L075-regex-split.json cases pass', () => {
  assert.equal(EXAMPLES.length, 7);
  for (const c of EXAMPLES) {
    const opts = { modules: c.modules ?? [], query: c.query, strict: c.strict === true };
    if (c.data !== undefined) opts.data = c.data;
    const rows = JSON.parse(rego(opts));
    assert.deepEqual(rows.map((r) => r.bindings), c.expect.result, c.id);
  }
});

test('regex.split: Go Split walk, empty matches included', () => {
  assert.deepEqual(split('', 'abc'), ['a', 'b', 'c']);
  assert.deepEqual(split('', ''), []);
  assert.deepEqual(split('a', ''), ['']);
  assert.deepEqual(split('a*', 'baab'), ['b', 'b']);
  assert.deepEqual(split('x*', 'axbxc'), ['a', 'b', 'c']);
  assert.deepEqual(split('^', 'abc'), ['abc']);
  assert.deepEqual(split('$', 'abc'), ['abc']);
  assert.deepEqual(split('[0-9]+', 'a1b22c'), ['a', 'b', 'c']);
  assert.deepEqual(split('é', 'aéb'), ['a', 'b']);
});

test('regex.split: a pattern Go refuses is the builtin error', () => {
  assert.throws(
    () => rego({ query: 'x := regex.split("[", "a")', strict: true }),
    (err) => err.code === 'eval_builtin_error'
      && err.message === 'regex.split: error parsing regexp: missing closing ]: `[`',
  );
});
