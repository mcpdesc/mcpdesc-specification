import assert from 'node:assert/strict';
import { checkManifest, checkCoverage, checkHistory, checkTransitions, entries, validGroup } from './rule-changes.mjs';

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
