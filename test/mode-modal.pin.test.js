// The vendored shared/mode-modal files (ModeModal.jsx, mode-modal.css) match mode-modal.sha256 byte for byte. They come from
// curtismu7/AI-DEMO-Standalone shared/mode-modal: change them there, re-pin, re-vendor; never edit them here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'mode-modal');

test('vendored mode-modal matches mode-modal.sha256 byte for byte, and the pin lists exactly the two shared files', () => {
  const pins = fs.readFileSync(path.join(DIR, 'mode-modal.sha256'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split(/\s+/));
  assert.deepEqual(pins.map(([, f]) => f).sort(), ['ModeModal.jsx', 'mode-modal.css']);
  for (const [hash, file] of pins) assert.equal(createHash('sha256').update(fs.readFileSync(path.join(DIR, file))).digest('hex'), hash, `${file} differs from mode-modal.sha256`);
});
