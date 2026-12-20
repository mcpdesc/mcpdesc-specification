import assert from 'node:assert/strict';
import { checkMinima, checkManifest, checkCoverage, checkHistory, checkTransitions, entries, validGroup } from './rule-changes.mjs';

const event = { rule: 'a', lifecycle: 'modified', changes: ['reference'], summary: 'Update citation.' };
const group = { proposal: '0037', events: [event] };
assert.ok(validGroup(group));
assert.ok(!validGroup({ ...group, maintenance: 'also' }));
assert.ok(!validGroup({ ...group, events: [{...event, changes: ['typo']}] }));
const old = new Map([['a', { specification: 'old' }]]);
const now = new Map([['a', { specification: 'new' }]]);
const existing = new Map([['0037:a', event]]);
assert.throws(() => checkCoverage(old, now, existing, existing), /Missing new/);
checkCoverage(old, now, new Map([...existing, ['0038:a', event]]), existing);
checkCoverage(old, now, new Map([['0037:a', {...event, summary: 'Correct anchor.'}]]), existing);
// A previous proposal already mentions this rule and the right label.
// It cannot justify a different proposal's unclassified change.
for (const [field, label] of Object.entries({
  title: 'editorial', summary: 'editorial', description: 'editorial',
  specification: 'reference', sources: 'reference', fixtures: 'evidence'
})) {
  const prior = new Map([['0037:a', { ...event, changes: [label] }]]);
  const next = new Map([['a', { specification: 'old', [field]: 'revised' }]]);
  const contribution = new Map([...prior, ['0039:a', { ...event, changes: ['behavior'] }]]);
  assert.throws(() => checkCoverage(old, next, contribution, prior), new RegExp(field + ' requires "' + label));
  contribution.get('0039:a').changes.push(label);
  checkCoverage(old, next, contribution, prior);
  checkCoverage(old, next, prior); // Full release comparison uses all origins.
}
const schemaBefore = { properties: { elicitations: { minItems: 1 }, examples: { minProperties: 1 } } };
const schemaAfter = { properties: { elicitations: {}, examples: {} } };
const arrayEvent = { schema: ['#/properties/elicitations'] };
assert.throws(() => checkMinima(schemaBefore, schemaAfter, []), /minItems.*elicitations/);
assert.throws(() => checkMinima(schemaBefore, schemaAfter, [arrayEvent]), /minProperties.*examples/);
checkMinima(schemaBefore, schemaAfter, [arrayEvent, { schema: ['#/properties/examples'] }]);

const split = new Map([['a',{status:'retired'}], ['b',{}], ['c',{}]]);
const changes = new Map([
  ['a',{rule:'a', lifecycle:'retired', replacedBy:['b','c']}],
  ['b',{rule:'b', lifecycle:'introduced'}], ['c',{rule:'c', lifecycle:'introduced'}],
  ['later',{rule:'b', lifecycle:'modified'}]
]);
checkTransitions(old, split, changes);
changes.get('a').replacedBy = ['x'];
assert.throws(() => checkTransitions(old, split, changes), /Unknown successor/);
changes.get('a').replacedBy = ['a'];
assert.throws(() => checkTransitions(old, split, changes), /cycle/);
assert.throws(() => entries([['0037.yaml', {...group, events: [event, event]}]]), /Duplicate event/);
assert.throws(() => entries([['0038.yaml', group]]), error =>
  error.code === 'ERR_ASSERTION' && error.actual === '0038.yaml' && error.expected === '0037.yaml');
assert.throws(() => checkCoverage(old, old, new Map([['0037:b', {...event, rule:'b'}]]), existing), /Removed event/);
checkCoverage(now, old, new Map(), existing, new Set(['a']));

// Correct an attribution without changing the catalog. Resource and Resource
// Template share one rule, so both schema locations must move together.
const moved = { ...event, changes: ['relaxation'], schema: ['#/resource', '#/template'] };
const source = new Map([['0039:a', moved], ['0039:b', { ...event, rule: 'b' }]]);
const prior = new Map([...source, ['0037:a', event]]);
const destination = { ...moved, changes: ['reference', 'relaxation'], schema: ['#/tags', ...moved.schema] };
const transfer = (target, base = prior) => checkCoverage(old, old,
  new Map([['0039:b', source.get('0039:b')], ['0037:a', target]]), base);
transfer(destination);
transfer(destination, source);
assert.throws(() => transfer(destination, new Map([...source, ['0037:a', destination]])), /Removed event/);
assert.throws(() => transfer({ ...destination, schema: ['#/resource'] }), /Removed event/);
assert.throws(() => transfer({ ...destination, changes: ['reference'] }), /Removed event/);
assert.throws(() => transfer({ ...destination, lifecycle: 'introduced' }), /Removed event/);
assert.throws(() => checkCoverage(old, old, new Map(), existing), /Removed event/);
const origin = { type: 'proposal', id: '0037', title: 'Test', summary: 'Test',
  introducedOn: '2026-12-07', file: '0037.yaml', source: '../../proposal-snapshots/0037-test.md' };
const maintenance = { type: 'maintenance', id: 'init', title: 'Init', summary: 'Initialize',
  introducedOn: '2026-12-06', file: 'maintenance-init.yaml' };
const verify = origins => checkManifest(new Map([
  ['manifest.yaml', { baseline: { snapshot: '0.9.0' }, origins }],
  [origin.file, group], [maintenance.file, {maintenance: 'init', events: [event]}]
]), ['0037-test.md']);
verify([maintenance, origin]);
assert.throws(() => verify([origin]), /Unlisted/);
assert.throws(() => verify([origin, maintenance]), /Out of order/);
assert.throws(() => verify([maintenance, origin, origin]), /duplicate/);
assert.throws(() => verify([maintenance, {...origin, introducedOn: '2026-02-30'}]), /date/);
assert.throws(() => verify([maintenance, {...origin, source: '../wrong'}]), /Invalid proposal/);
assert.throws(() => verify([maintenance, {...origin, id: '0042'}]), /Origin mismatch/);
assert.throws(() => verify([{...maintenance, summary: ''}, origin]), /pattern/);
checkHistory(process.argv[2]);
