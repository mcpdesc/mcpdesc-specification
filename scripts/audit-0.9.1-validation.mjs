// Optional, release-specific comparison. Run from the specification repository.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'yaml';

const read = file => readFileSync(file, 'utf8');
assert.ok(process.argv[2], 'Pass validator 0.15.0-rc.2 standalone.js');
const url = pathToFileURL(resolve(process.argv[2]));
assert.equal(JSON.parse(read(new URL('package.json', url))).version, '0.15.0-rc.2');
const { validateMcpDescription: validate } = await import(url.href);
const root = 'spec/draft/';
const fixture = 'expected-valid/empty-primitive-attributes.json';
const source = JSON.parse(read(root + 'fixtures/' + fixture));
delete source.$schema;
const base = structuredClone(source);
const lists = ['tools', 'resources', 'resourceTemplates', 'prompts'];
const examples = 'mcpdesc.example.members';
const message = 'mcp.interaction-message.members';
const sampling = '/tools/1/interactionExamples/sampling/steps/0/request/';
const paths = new Map();
for (const [i, list] of lists.entries()) {
  const parent = '/' + list + '/0/';
  const type = ['tool', 'resource', 'resource', 'prompt'][i];
  paths.set(parent + 'icons', 'mcp.icon.members');
  for (const key of ['tags', 'elicitations']) paths.set(parent + key, 'mcpdesc.' + type + '.members');
  paths.set(parent + 'examples', examples);
  if (i >= 2) paths.set(parent + 'completionExamples', examples);
}
paths.set('/info/icons', 'mcp.icon.members');
paths.set('/tools/1/examples/resource-link/result/content/0/icons', 'mcp.icon.members');
paths.set('/tools/0/interactionExamples', 'mcpdesc.tool.interaction.members');
paths.set('/prompts/0/arguments', 'mcpdesc.prompt.members');
paths.set(sampling + 'tools', message);
paths.set(sampling + 'modelPreferences/hints', message);

function set(doc, path, value) {
  const parts = path.split('/').slice(1);
  const key = parts.pop();
  const obj = parts.reduce((v, k) => v[k], doc);
  const old = obj[key];
  if (value === undefined) delete obj[key];
  else obj[key] = value;
  return old;
}
function check(doc, expected, label) {
  const pair = ['0.9.0', '0.9.1-rc.1'].map(selector => {
    const result = validate({ ...structuredClone(doc), mcpdesc: selector.split('-')[0] }, { selector });
    assert.equal(result.selector, selector);
    return result;
  });
  assert.deepEqual(pair.map(r => r.valid), expected, label);
  return pair;
}
const args = '/transports/0/args';
for (const path of [...paths.keys(), args]) {
  assert.deepEqual(set(base, path), /[Ee]xamples$/.test(path) ? {} : [], path);
}
check(base, [true, true], 'baseline');
for (const name of lists) {
  const doc = structuredClone(base);
  delete doc[name];
  check(doc, [true, true], 'omit ' + name);
  paths.set('/' + name, 'mcpdesc.document.schema');
}
const rules = ['example', 'interaction', 'annotations', 'tool', 'resource', 'prompt'].flatMap(name =>
  parse(read(root + 'validation/rules/' + name + '.yaml')).rules);
for (const [path, rule] of paths) {
  const doc = structuredClone(base);
  set(doc, path, /[Ee]xamples$/.test(path) ? {} : []);
  const [before, after] = check(doc, [false, true], path);
  assert.deepEqual(before.diagnostics.map(d => [d.rule, d.code, '/' + d.path.join('/')]),
    [[rule, 'schema-validation', path]], path);
  assert.deepEqual(after.diagnostics, [], path);
  if ([examples, message, 'mcp.icon.members'].includes(rule) || path.endsWith('/tags') || path === '/prompts/0/arguments') {
    // Frozen validators use the combined ID. Resolve evidence in the draft catalog.
    const currentRule = rule !== examples ? rule : path.endsWith('/completionExamples')
      ? 'mcpdesc.completion-example.members' : 'mcpdesc.primitive-example.members';
    assert.ok(rules.find(r => r.id === currentRule).fixtures.some(f =>
      f.path === fixture && f.pointer === path && f.outcome === 'passes'), path);
  }
  console.log(path, rule, 'rejected -> accepted');
}
for (const [path, value] of [
  [args, []], ['/tags', []], ['/transports', []], ['/protocolVersions', []],
  ['/tools/0/icons', [{}]], ['/tools/0/examples', { 'bad name': source.tools[1].examples['resource-link'] }],
  ['/prompts/0/completionExamples', { bad: { $ref: '#/components/examples/x' } }],
  ['/resourceTemplates/0/completionExamples', { bad: { $ref: '#/components/examples/x' } }]
]) {
  const doc = structuredClone(base);
  set(doc, path, value);
  const allowed = path === args;
  check(doc, [allowed, allowed], path);
}
const git = (...params) => execFileSync('git', params, { encoding: 'utf8' });
for (const [suite, count] of [['valid', 24], ['warning', 22], ['invalid', 94]]) {
  const tree = '15d7fe8804dfa19abeeda704983ba35b12e75a5f:spec/0.9.0/fixtures/expected-' + suite;
  const files = git('ls-tree', '-r', '--name-only', tree).trim().split('\n').filter(f => f.endsWith('.json'));
  assert.equal(files.length, count);
  for (const name of files) {
    const doc = JSON.parse(git('show', tree + '/' + name));
    assert.equal(doc.mcpdesc, '0.9.0');
    delete doc.$schema;
    const valid = suite !== 'invalid';
    const [before, after] = check(doc, [valid, valid], name);
    if (valid) assert.deepEqual(after.diagnostics, before.diagnostics, name);
  }
  console.log(suite, count);
}
console.log('Verified', paths.size, 'relaxations, 13 controls and 140 historical fixtures.');
