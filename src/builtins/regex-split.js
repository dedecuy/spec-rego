// L075-regex-split: regex.split. Its row is in DESIGN.md "Leaves".
//
// OPA's builtinRegexSplit (topdown/regex.go) over Go's regexp: the pattern is
// compiled by L073's engine (regexOf, so a pattern Go refuses is the
// eval_builtin_error `regex.split: error parsing regexp: ...`), and the value
// is cut at the non-overlapping matches as Go's Regexp.Split with n = -1
// walks them, empty matches included: a match that ends at 0 contributes no
// leading piece (an empty pattern splits into the characters), the tail
// after the last match is a piece only when the last match did not start at
// the value's end, and a non-empty pattern on an empty value is [""].

import { operandOf } from '../core/operands.js';
import { defineBuiltin } from '../core/registry.js';
import { arrayOf } from '../core/value.js';
import { regexOf } from './re2.js';

function regexSplit([pattern, value]) {
  const name = 'regex.split';
  operandOf(name, 1, pattern, 'string');
  operandOf(name, 2, value, 'string');
  const compiled = regexOf(name, pattern);
  if (pattern.length > 0 && value.length === 0) return arrayOf(['']);
  const parts = [];
  let beg = 0;
  let end = 0;
  for (const match of compiled.all(value, -1)) {
    end = match[0];
    if (match[1] !== 0) parts.push(value.slice(beg, end));
    beg = match[1];
  }
  if (end !== value.length) parts.push(value.slice(beg));
  return arrayOf(parts);
}

defineBuiltin('regex.split', { fn: regexSplit });
