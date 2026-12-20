import assert from 'node:assert/strict';
import { stringify } from 'yaml';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { decodeDocumentSource } from './decode-document.mjs';
import { candidateSpecification } from './candidate-specification.mjs';
import { validateDocument } from './validate-document.mjs';

const { specificationRoot } = candidateSpecification();
const fixtureRoot = path.join(process.cwd(), specificationRoot, 'serialization-fixtures');
const readFixture = (relative) => fs.readFileSync(path.join(fixtureRoot, relative), 'utf8');

const yamlDocument = decodeDocumentSource(
  readFixture('equivalent/document.yaml'),
  'yaml',
  'equivalent/document.yaml'
);
const jsonDocument = decodeDocumentSource(
  readFixture('equivalent/document.json'),
  'json',
  'equivalent/document.json'
);
assert.deepEqual(yamlDocument, jsonDocument);
assert.deepEqual(validateDocument(yamlDocument), validateDocument(jsonDocument));

// Conversion preserves the decoded model, even for merge-equivalent forms.
const attributesPath = path.join(specificationRoot, 'fixtures/expected-valid/empty-primitive-attributes.json');
const attributes = JSON.parse(fs.readFileSync(attributesPath, 'utf8'));
const asYaml = decodeDocumentSource(stringify(attributes), 'yaml', 'attributes.yaml');
assert.deepEqual(asYaml, attributes);
assert.deepEqual(decodeDocumentSource(JSON.stringify(asYaml), 'json', attributesPath), attributes);

const presenceYaml = decodeDocumentSource(
  `mcpdesc: ${candidateSpecification().version}\ninfo: {name: lists, version: 1.0.0, icons: []}\nprotocolVersions: ["2026-07-28"]\ntransports: [{type: stdio, command: server, args: []}]\ntools: []\nresources: []\nresourceTemplates: []\nprompts: []\nsecurity: []\n`,
  'yaml',
  'primitive-lists.yaml'
);
const presenceJson = decodeDocumentSource(JSON.stringify(presenceYaml), 'json', 'primitive-lists.json');
assert.deepEqual(presenceJson, presenceYaml);
assert.deepEqual(presenceJson.info.icons, []);
assert.deepEqual(presenceJson.transports[0].args, []);
for (const collection of ['tools', 'resources', 'resourceTemplates', 'prompts', 'security']) {
  assert.deepEqual(presenceJson[collection], []);
}
assert.deepEqual(validateDocument(presenceJson).filter((diagnostic) => diagnostic.severity === 'error'), []);

for (const spelling of ['.inf', '+.inf', '-.inf', '.NaN', '+.NAN', '-.nan', '1e400']) {
  assert.throws(
    () => decodeDocumentSource(`value: ${spelling}\n`, 'yaml', 'non-finite.yaml'),
    /finite/,
    spelling
  );
  assert.deepEqual(
    decodeDocumentSource(`value: "${spelling}"\n`, 'yaml', 'quoted-string.yaml'),
    { value: spelling }
  );
}

const integratedSource = fs.readFileSync(
  path.join(process.cwd(), specificationRoot, 'fixtures', 'expected-valid', 'integrated-draft2-features.yaml'),
  'utf8'
);
const integratedYamlDocument = decodeDocumentSource(
  integratedSource,
  'yaml',
  'expected-valid/integrated-draft2-features.yaml'
);
const integratedJsonDocument = decodeDocumentSource(
  JSON.stringify(integratedYamlDocument),
  'json',
  'integrated-draft2-features.json'
);
assert.deepEqual(integratedYamlDocument, integratedJsonDocument);
assert.equal('transports' in integratedJsonDocument, false);
assert.deepEqual(integratedJsonDocument.security, [{ 'api-key': [] }]);
assert.deepEqual(integratedJsonDocument.tools[0].security, []);
const integratedDiagnostics = validateDocument(integratedYamlDocument);
assert.deepEqual(integratedDiagnostics, []);
assert.deepEqual(validateDocument(integratedYamlDocument), integratedDiagnostics);
assert.deepEqual(validateDocument(integratedJsonDocument), integratedDiagnostics);

assert.throws(
  () => decodeDocumentSource(`components:
  schemas:
    Input: &shared
      type: object
    Duplicate: *shared
`, 'yaml', 'component-alias.yaml'),
  /YAML aliases are not supported/
);

for (const filename of fs.readdirSync(path.join(fixtureRoot, 'expected-invalid'))) {
  const relative = `expected-invalid/${filename}`;
  assert.throws(
    () => decodeDocumentSource(readFixture(relative), 'yaml', relative),
    SyntaxError,
    relative
  );
}

assert.deepEqual(
  decodeDocumentSource(
    readFixture('expected-valid/scalars-and-ordinary-merge-key.yaml'),
    'yaml',
    'expected-valid/scalars-and-ordinary-merge-key.yaml'
  ),
  {
    value: { '<<': { a: 1 } },
    scalars: [true, false, null, 0, -12, 1.5, 6.02e23, '2026-08-25', '.nan']
  }
);

const exampleDir = path.join(process.cwd(), specificationRoot, 'examples');
for (const filename of fs.readdirSync(exampleDir).filter((name) => /\.ya?ml$/i.test(name))) {
  const source = fs.readFileSync(path.join(exampleDir, filename), 'utf8');
  decodeDocumentSource(source, 'yaml', `${specificationRoot}/examples/${filename}`);
}

console.log('Serialization tests passed.');