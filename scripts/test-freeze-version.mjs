import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { assembleSpecification } from './draft-assembly.mjs';

const root = process.cwd();
if (!fs.existsSync(path.join(root, 'spec', 'draft')) || !fs.existsSync(path.join(root, 'schemas', 'draft.json'))) {
  console.log('Stable version freeze tests skipped: no active draft.');
  process.exit(0);
}

const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'mcpdesc-stable-freeze-'));
const copy = (relative) => {
  const destination = path.join(temporaryRoot, relative);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.cpSync(path.join(root, relative), destination, { recursive: true });
};
const read = (relative) => fs.readFileSync(path.join(temporaryRoot, relative), 'utf8');
const draft = JSON.parse(fs.readFileSync(path.join(root, 'specification-status.json'), 'utf8')).draft;
const version = draft.version;
const releaseDate = '2027-01-15';

try {
  for (const relative of [
    'specification-status.json',
    'schemas/latest.json',
    'schemas/draft.json',
    `schemas/mcp-description/${version}.json`,
    'spec/draft',
    'scripts/freeze-version.mjs',
    'scripts/draft-assembly.mjs',
    'scripts/prepare-release-candidate.mjs',
    'scripts/canonical-json.mjs',
    'scripts/assemble-draft.mjs'
  ]) copy(relative);

  if (draft.status !== 'release-candidate') {
    execFileSync(process.execPath, ['scripts/prepare-release-candidate.mjs', '1', draft.snapshotDate], {
      cwd: temporaryRoot, stdio: 'pipe'
    });
  }
  execFileSync(
    process.execPath,
    ['scripts/freeze-version.mjs', version, releaseDate],
    { cwd: temporaryRoot, stdio: 'pipe' }
  );

  const status = JSON.parse(read('specification-status.json'));
  const latest = JSON.parse(read('schemas/latest.json'));
  const schema = JSON.parse(read(`schemas/mcp-description/${version}.json`));
  const frontMatter = read(`spec/${version}/sections/00-front-matter.md`);

  assert.equal(status.stable.version, version);
  assert.equal(status.stable.releaseTag, `v${version}`);
  assert.equal(status.stable.releaseDate, releaseDate);
  assert.equal('draft' in status, false);
  assert.equal(latest['mcp-description'], version);
  assert.equal(schema.$id, `https://mcpdesc.org/schema/mcp-description/${version}.json`);
  assert.equal(schema.description, `MCP Description ${version}.`);
  assert.match(frontMatter, /^status: Stable release$/m);
  assert.ok(frontMatter.includes(`release-tag: v${version}`));
  assert.match(frontMatter, /^released: true$/m);
  assert.ok(frontMatter.includes(`date: ${releaseDate}`));
  assert.ok(fs.existsSync(path.join(temporaryRoot, `spec/${version}/mcp-description.md`)));
  assert.ok(fs.existsSync(path.join(temporaryRoot, `spec/${version}/PROPOSALS.md`)));
  assert.equal(fs.existsSync(path.join(temporaryRoot, 'spec/draft')), false);
  assert.equal(fs.existsSync(path.join(temporaryRoot, 'schemas/draft.json')), false);
  assert.ok(read(`spec/${version}/mcp-description.md`).includes(`https://mcpdesc.org/schema/mcp-description/${version}.json`));
  assert.ok(!read(`spec/${version}/mcp-description.md`).includes(`https://mcpdesc.org/schema/mcp-description/${version}-rc.`));
  assert.equal(
    read(`spec/${version}/mcp-description.md`),
    assembleSpecification(temporaryRoot, version).content
  );
} finally {
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}

console.log('Stable version freeze tests passed.');