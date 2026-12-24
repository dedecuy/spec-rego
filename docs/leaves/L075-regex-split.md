# L075-regex-split: `regex.split`

Implements `regex.split(pattern, value)` matching OPA v1.23.0
(`v1/topdown/regex.go`, `builtinRegexSplit`) over Go's `regexp`.

## Semantics

- Operands 1 and 2 must be strings, checked in order.
- The pattern is compiled by L073's RE2 engine; a pattern Go refuses raises
  `eval_builtin_error: regex.split: error parsing regexp: <Go's message>`.
- The value is cut at the non-overlapping matches as Go's `Regexp.Split`
  with `n = -1` walks them, empty matches included: a match ending at 0
  contributes no leading piece (so an empty pattern splits into the
  characters, and `""` on `""` is `[]`), the tail after the last match is a
  piece only when the last match did not start at the value's end, and a
  non-empty pattern on an empty value is `[""]`.
