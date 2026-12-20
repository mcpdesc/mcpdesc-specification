import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { isDeepStrictEqual as same } from 'node:util';
import addFormats from 'ajv-formats';
import Ajv from 'ajv/dist/2020.js';
import { parse } from 'yaml';
import { candidateSpecification } from './candidate-specification.mjs';

const read = path => fs.readFileSync(path, 'utf8');
const candidate = candidateSpecification();
const root = candidate.specificationRoot;
const dir = root + '/validation/rule-changes';
const ajv = new Ajv({ strict: false, allErrors: true });
addFormats(ajv);
const schema = JSON.parse(read(dir + '.schema.json'));
ajv.addSchema(schema, 'rule-changes');
export const validGroup = ajv.getSchema('rule-changes');
const validManifest = ajv.getSchema('rule-changes#/$defs/manifest');

export function checkManifest(groups, snapshots) {
  const manifest = groups.get('manifest.yaml');
  assert.ok(validManifest(manifest), ajv.errorsText(validManifest.errors));
  const pending = new Set(groups.keys());
  pending.delete('manifest.yaml');
  let last = '';
  for (const {file, type, id, introducedOn, source} of manifest.origins) {
    assert.ok(pending.delete(file), 'Missing or duplicate contribution ' + file);
    assert.equal(groups.get(file)[type], id, 'Origin mismatch ' + file);
    assert.ok(last <= introducedOn, 'Out of order ' + file);
    last = introducedOn;
    if (type === 'proposal') {
      assert.ok(snapshots.some(name => name.startsWith(id + '-') &&
        source === '../../proposal-snapshots/' + name), 'Invalid proposal source ' + file);
    }
  }
  assert.equal(pending.size, 0, 'Unlisted contributions: ' + [...pending].join(', '));
  return manifest;
}

function files(folder, revision) {
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
  const paths = revision
    ? git('ls-tree', '-r', '--name-only', revision, '--', folder).split('\n').filter(Boolean)
    : fs.readdirSync(folder).map(name => folder + '/' + name);
  return paths.map(path => {
    assert.ok(path.endsWith('.yaml'), path);
    return [path.slice(folder.length + 1), parse(revision ? git('show', revision + ':' + path) : read(path))];
  });
}
function rules(folder, revision) {
  return new Map(files(folder + '/validation/rules', revision)
    .flatMap(([, file]) => file.rules.map(rule => [rule.id, rule])));
}
export function entries(groups) {
  const result = new Map();
  for (const [file, group] of groups) {
    if (file === 'manifest.yaml') continue;
    assert.ok(validGroup(group), file + ': ' + ajv.errorsText(validGroup.errors));
    const key = group.proposal ?? 'maintenance-' + group.maintenance;
    assert.equal(file, key + '.yaml');
    for (const event of group.events) {
      const id = file + ':' + event.rule;
      assert.ok(!result.has(id), 'Duplicate event ' + id);
      result.set(id, event);
    }
  }
  return result;
}
// These labels describe observable edits, independently of their semantic impact.
const fieldLabels = {
  title: 'editorial',
  description: 'editorial',
  summary: 'editorial',
  specification: 'reference',
  sources: 'reference',
  fixtures: 'evidence'
};

export function checkCoverage(previous, current, events, existing = new Map(), withdrawn = new Set()) {
  for (const id of previous.keys()) assert.ok(current.has(id) || withdrawn.has(id), 'Missing retirement record ' + id);
  const updated = new Map();
  for (const [key, event] of events) {
    if (same(existing.get(key), event)) continue;
    const contributions = updated.get(event.rule) ?? [];
    contributions.push(event);
    updated.set(event.rule, contributions);
  }
  for (const [key, event] of existing) {
    if (events.has(key) || !same(previous.get(event.rule), current.get(event.rule))) continue;
    const origin = key.split(':')[0];
    if (withdrawn.has(event.rule) && ![...events.keys()].some(k => k.startsWith(origin + ':'))) continue;
    // A correction can move an effect into an existing event for the same rule.
    // Require one revised destination to carry the whole effect.
    const transferred = updated.get(event.rule)?.some(target =>
      target.lifecycle === event.lifecycle &&
      event.changes.every(label => target.changes.includes(label)) &&
      (event.schema ?? []).every(pointer => target.schema?.includes(pointer)) &&
      (event.replacedBy ?? []).every(id => target.replacedBy?.includes(id)));
    assert.ok(transferred, 'Removed event without a corresponding rule change or complete reassignment: ' + key);
  }
  for (const [id, record] of current) {
    const prior = previous.get(id);
    if (withdrawn.has(id) || same(prior, record)) continue;
    const contributions = updated.get(id);
    assert.ok(contributions, 'Missing new or revised event for ' + id);
    if (!prior) continue;
    const labels = new Set(contributions.flatMap(event => event.changes));
    for (const [field, label] of Object.entries(fieldLabels)) {
      if (!same(prior[field], record[field])) {
        assert.ok(labels.has(label), `${id}: changed ${field} requires "${label}" on a new or revised event`);
      }
    }
  }
}

// Compare existing schema locations only. A removed property or a new type
// needs semantic review, not an inferred relaxation of its former minimum.
export function checkMinima(before, after, events) {
  const cited = new Set([...events.values()].flatMap(event => event.schema ?? []).map(decodeURIComponent));
  function visit(left, right, path) {
    if (!left || !right || typeof left !== 'object' || typeof right !== 'object') return;
    for (const key of ['minItems', 'minProperties']) {
      if (left[key] > 0 && !Object.hasOwn(right, key)) {
        assert.ok(cited.has(path), `Missing schema history for removed ${key} at ${path}`);
      }
    }
    for (const key of Object.keys(left)) {
      if (Object.hasOwn(right, key)) {
        const token = key.replaceAll('~', '~0').replaceAll('/', '~1');
        visit(left[key], right[key], path + '/' + token);
      }
    }
  }
  visit(before, after, '#');
}

export function checkTransitions(previous, current, events) {
  const replacements = new Map();
  for (const [key, event] of events) {
    assert.ok(current.has(event.rule), 'Unknown rule ' + key);
    if (event.replacedBy) {
      assert.equal(event.lifecycle, 'retired', key);
      for (const id of event.replacedBy) assert.ok(current.has(id), 'Unknown successor ' + id);
      replacements.set(event.rule, event.replacedBy);
    }
  }
  for (const id of current.keys()) {
    const states = [...events.values()].filter(e => e.rule === id).map(e => e.lifecycle);
    assert.equal(states.filter(s => s === 'introduced').length, Number(!previous.has(id)), id + ' introduction');
    const wasRetired = previous.get(id)?.status === 'retired';
    const retired = current.get(id).status === 'retired';
    assert.ok(!wasRetired || retired, 'Retired ID reused ' + id);
    assert.equal(states.filter(s => s === 'retired').length, Number(retired && !wasRetired), id + ' retirement');
  }
  const visit = (id, path) => {
    assert.ok(!path.includes(id), 'Replacement cycle ' + id);
    for (const next of replacements.get(id) ?? []) visit(next, [...path, id]);
  };
  for (const id of replacements.keys()) visit(id, []);
}
export function checkHistory(base) {
  const groups = new Map(files(dir));
  const snapshots = fs.readdirSync(root + '/proposal-snapshots');
  const {baseline} = checkManifest(groups, snapshots);
  const version = baseline.snapshot;
  if (candidate.isDraft) assert.equal(version, candidate.stableVersion);
  assert.notEqual(version, candidate.version);
  const previous = rules('spec/' + version);
  const current = rules(root);
  const events = entries(groups);
  const text = fs.readdirSync(root + '/sections').filter(f => f.endsWith('.md')).map(f => read(root + '/sections/' + f)).join('\n');
  const schemas = [version, candidate.version].map(v => JSON.parse(read('schemas/mcp-description/' + v + '.json')));
  for (const e of events.values()) {
    for (const id of e.requirements ?? []) assert.ok(text.includes(`id="${id}"`), 'Missing requirement ' + id);
    for (const pointer of e.schema ?? []) {
      assert.match(pointer, /^#\//);
      const keys = decodeURIComponent(pointer.slice(2)).split('/').map(k => k.replaceAll('~1','/').replaceAll('~0','~'));
      assert.ok(schemas.some(s => keys.reduce((v,k) => v && Object.hasOwn(v,k) ? v[k] : undefined, s) !== undefined), pointer);
    }
  }
  checkCoverage(previous, current, events);
  checkMinima(schemas[0], schemas[1], events);
  checkTransitions(previous, current, events);
  if (base) {
    assert.match(base, /^[a-f0-9]{7,40}$/);
    const prior = rules(root, base);
    if (prior.size) {
      const priorFiles = new Map(files(dir, base));
      const priorEvents = entries(priorFiles);
      const withdrawn = new Set();
      for (const [key, event] of priorEvents) {
        const name = key.split(':')[0];
        if (!groups.has(name) && /^\d{4}\.yaml$/.test(name)) {
          if (same(previous.get(event.rule), current.get(event.rule))) withdrawn.add(event.rule);
          assert.ok(!snapshots.some(f => f.startsWith(name.slice(0,4) + '-')), 'Missing contribution ' + name);
        }
      }
      checkCoverage(prior, current, events, priorEvents, withdrawn);
    }
  }
  console.log(`Rule history: ${events.size} events, ${groups.size - 1} origins since ${version}.`);
}
