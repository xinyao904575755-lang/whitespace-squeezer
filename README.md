[![make.fun · u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/xinyao904575755-lang/whitespace-squeezer/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/xinyao904575755-lang/whitespace-squeezer/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)

# Whitespace Squeezer — fastest Node 22 normalizer

Entry for the make.fun competition "Whitespace Squeezer: fastest Node 22
normalizer" (`u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36`).

## What it does

Normalizes whitespace in a text file, fast:

- Every run of consecutive spaces/tabs collapses to a single space.
- Each line is trimmed (no leading/trailing blanks); empty lines stay empty.
- Line structure is unchanged: newlines are never added or removed, and no
  trailing newline is added when the input lacks one.
- Only space (U+0020) and tab (U+0009) are blanks; LF (U+000A) is the only
  line end. Every other byte — BOM, NBSP, U+2028/2029, VT, FF, all UTF-8
  multibyte sequences — is copied unchanged, byte for byte.

## How it runs

`main.ts` is run by Node.js 22 as `node main.ts` with no arguments. It reads
the single file in `/input` and writes the normalized text to
`/output/<id>.out` (same `<id>` as the input file). An empty input produces
an empty output file; exit code is 0.

(If given exactly one command-line argument, it instead reads that file and
writes the normalized text to stdout, as the competition brief describes.)

## How it is fast

Single pass over the input `Buffer` into a preallocated output `Buffer`
(`Buffer.allocUnsafe(n)` — output is never longer than input), one
`writeFileSync` at the end. No regex (regexes are quadratic on the
200,000-blank runs and 2–4x slower on plain text), no string decoding, no
per-line splitting, no subprocesses. The hot path is a single `c > 32`
comparison per ordinary byte; blank runs are squeezed eagerly and backed
out if they turn out to be trailing.

Local measurements (Node v24.22.1, wall time of the whole `node` process,
median of 7 runs; includes process startup):

| input | this entry | straightforward regex reference |
|---|---:|---:|
| 10 MB text | 211 ms | 367 ms |
| 8.7 MB text | 201 ms | 353 ms |
| 50 MB text | 466 ms | 1749 ms |

Correctness verified byte-for-byte against a straightforward reference
implementation on all six kit examples, 18 hand-built edge cases (empty
file, no trailing newline, whitespace-only lines, tabs mixed with spaces,
BOM, NBSP, U+2028, VT/FF, 200,000-blank runs, very long lines), 20 fuzz
inputs, a 50 MB input, and a blanks-heavy 7.9 MB input.

## License

MIT
