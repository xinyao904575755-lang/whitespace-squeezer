// Whitespace Squeezer: fastest Node 22 normalizer.
// Grader mode (no args): reads the single file in /input, writes /output/<id>.out.
// Brief mode (one arg): reads that file, writes normalized text to stdout.
// Byte-level, single pass: only 0x20 (space) and 0x09 (tab) are blanks, 0x0A is
// the only line end. Every other byte (incl. BOM, NBSP, U+2028/2029, VT, FF)
// is ordinary text and copied unchanged. Linear in input size, no regex.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const SPACE = 32;
const TAB = 9;
const LF = 10;

function squeeze(buf: Buffer): Buffer {
  const n = buf.length;
  const out = Buffer.allocUnsafe(n);
  let o = 0;
  let atStart = true; // no non-blank byte emitted yet on this line
  let lastSpace = false; // last byte emitted on this line was the squeezed space
  for (let i = 0; i < n; i++) {
    const c = buf[i];
    if (c > 32) {
      // Hot path: every ordinary byte (letters, digits, punctuation, and all
      // UTF-8 bytes >= 0x80) with a single comparison; blanks and LF are the
      // only bytes <= 32 that need special handling.
      out[o++] = c;
      atStart = false;
      lastSpace = false;
    } else if (c === SPACE || c === TAB) {
      // Emit one space for a mid-line run up front; if the run turns out to
      // be trailing (LF or EOF follows), it is backed out below.
      if (!atStart && !lastSpace) {
        out[o++] = SPACE;
        lastSpace = true;
      }
    } else if (c === LF) {
      if (lastSpace) o--; // drop trailing run
      out[o++] = LF;
      atStart = true;
      lastSpace = false;
    } else {
      // Other control bytes (VT, FF, ...) are ordinary text: copy unchanged.
      out[o++] = c;
      atStart = false;
      lastSpace = false;
    }
  }
  if (lastSpace) o--; // trailing run at EOF, no newline
  return out.subarray(0, o);
}

const arg = process.argv[2];
if (arg !== undefined) {
  process.stdout.write(squeeze(readFileSync(arg)));
} else {
  const names = readdirSync('/input');
  let name = names[0];
  for (let k = 0; k < names.length; k++) {
    if (names[k].endsWith('.in')) {
      name = names[k];
      break;
    }
  }
  const id = name.endsWith('.in') ? name.slice(0, -3) : name;
  mkdirSync('/output', { recursive: true });
  writeFileSync(`/output/${id}.out`, squeeze(readFileSync(`/input/${name}`)));
}
