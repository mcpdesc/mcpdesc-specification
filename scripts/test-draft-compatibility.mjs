import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { candidateSpecification } from './candidate-specification.mjs';
import { decodeDocumentSource, documentFormatForPath } from './decode-document.mjs';
import { validateDocument } from './validate-document.mjs';

const root = process.cwd();
const candidate = candidateSpecification(root);
if (!candidate.isDraft || candidate.version !== '0.9.1') {
  console.log('0.9.1 compatibility check skipped: draft is not active.');
  process.exit(0);
}

function filesUnder(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? filesUnder(file) : /\.(?:json|ya?ml)$/i.test(file) ? [file] : [];
  });
}

const sourceRoot = path.join(root, 'spec', '0.9.0');
const directories = ['examples', 'fixtures/expected-valid', 'fixtures/expected-warning'];
const schemaId = JSON.parse(fs.readFileSync(path.join(root, candidate.schemaPath), 'utf8')).$id;
let checked = 0;
for (const file of directories.flatMap((directory) => filesUnder(path.join(sourceRoot, directory)))) {
  const document = decodeDocumentSource(fs.readFileSync(file, 'utf8'), documentFormatForPath(file), file);
  if (document.mcpdesc !== '0.9.0') continue;
  document.mcpdesc = candidate.version;
  if (Object.hasOwn(document, '$schema')) {
    document.$schema = schemaId;
  }
  const errors = validateDocument(document).filter((diagnostic) => diagnostic.severity === 'error');
  assert.deepEqual(errors, [], `${path.relative(root, file)} must remain valid after retargeting`);
  checked += 1;
}
assert.ok(checked > 0, 'No 0.9.0 documents were checked');
console.log(`0.9.1 compatibility: ${checked} released 0.9.0 examples and valid fixtures remain valid after retargeting.`);