// Local audit only. Run from the repository root.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { isDeepStrictEqual as same } from 'node:util';
import { parse } from 'yaml';

const read = p => readFileSync(p, 'utf8');
import { candidateSpecification } from '../../scripts/candidate-specification.mjs';
import { checkManifest } from '../../scripts/rule-changes.mjs';
import { posix } from 'node:path';
const candidate = candidateSpecification();
const folder = candidate.specificationRoot + '/validation/rule-changes/';
const files = new Map(readdirSync(folder).map(f => [f, parse(read(folder + f))]));
const manifest = checkManifest(files, readdirSync(candidate.specificationRoot + '/proposal-snapshots'));
const data = {
  baseline: manifest.baseline.snapshot,
  target: candidate.version, stage: candidate.isDraft ? 'draft' : 'stable',
  groups: manifest.origins.map(o => files.get(o.file))
};
const json = version => JSON.parse(read(`schemas/mcp-description/${version}.json`));
function catalog(version) {
  const dir = `spec/${version}/validation/rules/`;
  const records = readdirSync(dir).filter(f => f.endsWith('.yaml')).flatMap(f => parse(read(dir + f)).rules);
  const map = new Map(records.map(r => [r.id, r]));
  assert.equal(map.size, records.length);
  return map;
}
const old = catalog(data.baseline), now = catalog(candidate.directory);
const before = json(data.baseline), after = json(data.target);
const sections = candidate.specificationRoot + '/sections/';
const text = readdirSync(sections).filter(f => f.endsWith('.md')).map(f => read(sections + f)).join('\n');
const events = [], history = new Map(), predecessor = new Map(), pointers = new Set();
for (const group of data.groups) {
  assert.ok(Boolean(group.proposal) !== Boolean(group.maintenance));
  const origin = group.proposal ?? group.maintenance;
  if (group.proposal) assert.ok(readdirSync(candidate.specificationRoot + '/proposal-snapshots').some(f => f.startsWith(origin + '-')));
  for (const e of group.events) {
    const id = e.rule;
    assert.ok(now.has(id), id);
    const entries = history.get(id) ?? [];
    assert.ok(!entries.some(x => x.origin === origin), id);
    const event = { ...e, origin };
    entries.push(event);
    history.set(id, entries);
    events.push(event);
    assert.ok(e.summary && e.changes.length);
    assert.equal(e.lifecycle, !old.has(id) ? 'introduced' :
      now.get(id).status === 'retired' && old.get(id).status !== 'retired' ? 'retired' : 'modified', id);
    for (const next of e.replacedBy ?? []) {
      assert.ok(e.lifecycle === 'retired' && now.has(next) && !old.has(next) && !predecessor.has(next), next);
      predecessor.set(next, id);
    }
    for (const anchor of e.requirements ?? []) assert.ok(text.includes(`id="${anchor}"`), anchor);
    for (const pointer of e.schema ?? []) {
      assert.ok(!pointers.has(pointer), pointer);
      pointers.add(pointer);
      const resolve = schema => pointer.slice(2).split('/').reduce((obj, key) => obj[key], schema);
      assert.ok(['minItems', 'minProperties'].some(key => resolve(before)[key] === 1 && !(key in resolve(after))), pointer);
    }
  }
}
for (const id of old.keys()) assert.ok(now.has(id), `Missing retirement record: ${id}`);
for (const [id, r] of now) {
  if (!same(old.get(id), r)) assert.ok(history.has(id), `Missing event: ${id}`);
}
function checkMinima(node, pointer = '#') {
  if (!node || typeof node !== 'object') return;
  for (const [key, child] of Object.entries(node)) {
    if (['minItems','minProperties'].includes(key) && child === 1) {
      const current = pointer.split('/').slice(1).reduce((obj,k) => obj?.[k], after);
      if (current?.[key] === undefined && !pointer.endsWith('/properties/elicitations'))
        assert.ok(pointers.has(pointer), pointer);
    }
    checkMinima(child, pointer + '/' + key);
  }
}
checkMinima(before);
for (const [id, entries] of history) {
  const prior = old.get(id), current = now.get(id);
  const tags = new Set(entries.flatMap(e => e.changes));
  if (predecessor.has(id)) assert.ok(tags.has('split'), id);
  if (!prior) continue;
  for (const [field, tag] of Object.entries({
    summary: 'editorial', description: 'editorial', fixtures: 'evidence', specification: 'reference'
  })) {
    if (!same(prior[field], current[field])) assert.ok(tags.has(tag), id + ' missing ' + tag);
  }
}
const code = str => '`' + str + '`';
const labels = { introduced: 'New', retired: 'Retired', modified: 'Updated' };
const version = data.target + ' ' + data.stage;
const ids = [...history.keys()].sort();
const newest = id => [...history.get(id)].reverse();
const types = e => e.changes.map(t => t[0].toUpperCase() + t.slice(1)).join(' · ');
const link = id => '[' + code(id) + '](#' + id.replaceAll('.', '') + ')';
function origin(e, full = false) {
  const item = manifest.origins.find(o => o.id === e.origin);
  const title = item.type === 'maintenance' ? item.title : item.id + (full ? ' — ' + item.title : '');
  return '[' + title + '](../../' + posix.join(folder, item.source ?? item.file) + ')';
}
function requirement(anchor) {
  const file = readdirSync(sections).find(f => f.endsWith('.md') && read(sections + f).includes('id="' + anchor + '"'));
  assert.ok(file, anchor);
  return '[' + code(anchor) + '](../../' + sections + file + '#' + anchor + ')';
}
const lines = ['# Validation rule changelog', '', '## ' + version, '',
  `Compared with ${data.baseline} · ${history.size} rules · ${events.length} events`, '',
  '[Model](README.md) · [Source events](../../' + folder + 'manifest.yaml) · Elicitations excluded.', '',
  '### Origins', '', '| Introduced | Origin | Impact | Events |', '|---|---|---|---|'];
for (const item of [...manifest.origins].reverse()) {
  lines.push(`| ${item.introducedOn} | ${origin({origin:item.id}, true)} | ${item.summary} | ${files.get(item.file).events.length} |`);
}
lines.push('');
for (const [state, label] of Object.entries(labels)) {
  const rows = ids.flatMap(newest).filter(e => e.lifecycle === state);
  const count = new Set(rows.map(e => e.rule)).size;
  lines.push(`### ${label} (${count})`, '', '| Rule | Change | Origin | Type of changes |', '|---|---|---|---|');
  for (const e of rows) lines.push(`| ${link(e.rule)} | ${label} | ${origin(e)} | ${types(e)} |`);
  lines.push('');
}
lines.push('## Changelog details', '');
for (const id of ids) {
  const a = old.get(id), b = now.get(id);
  lines.push('### ' + id, '', '*' + b.title + '*', '', '#### ' + version, '');
  for (const e of newest(id)) {
    const card = [`**${labels[e.lifecycle]}** · ${origin(e,true)}`, '', '**' + e.summary + '**'];
    if (e.replacedBy) card.push('', 'Replaced by ' + e.replacedBy.map(link).join(' and ') + '.');
    if (predecessor.has(id)) card.push('', 'Split from ' + link(predecessor.get(id)) + '.');
    if (e.schema) {
      card.push('', `| Schema location | ${data.baseline} | ${version} |`, '|---|---|---|');
      for (const pointer of e.schema) {
        const node = pointer.slice(2).split('/').reduce((obj,k) => obj[k], before);
        const key = 'minItems' in node ? 'minItems' : 'minProperties';
        card.push(`| ${code(pointer)} | ${code(key + ': ' + node[key])} | Removed |`);
      }
    }
    if (e.diagnostic) card.push('', '**Diagnostic impact** — ' + e.diagnostic);
    if (e.compatibility) card.push('', '**Compatibility** — ' + e.compatibility);
    card.push('', '**Type of changes** · ' + types(e));
    if (e.requirements) card.push('', '**Requirements** · ' + e.requirements.map(requirement).join(' · '));
    lines.push(...card.map(l => l ? '> ' + l : '>'), '', '---', '');
  }
  if (a) {
    const fields = Object.keys({...a,...b}).filter(k => !same(a[k],b[k]));
    lines.push('**Catalog record changes** · ' + (fields.map(code).join(', ') || 'None'), '');
    if (fields.includes('fixtures')) {
      const count = (x,y) => x.fixtures.filter(f => !y.fixtures.some(g => same(f,g))).length;
      lines.push(`Fixture citations · +${count(b,a)} / −${count(a,b)}`, '');
    }
    lines.push('#### ' + data.baseline, '', '> **New** · First stable catalog publication.', '');
  }
  lines.push('[Back to summary](#validation-rule-changelog)', '');
}
const output = lines.join('\n').trimEnd() + '\n';
const preview = new URL('preview.md', import.meta.url);
if (process.argv.includes('--check')) {
  const anchors = new Set(lines.filter(l => l.startsWith('#')).map(l =>
    l.replace(/^#+ /, '').toLowerCase().replaceAll('.', '').replaceAll(' ', '-')));
  const links = [...output.matchAll(/\]\(([^)]+)\)/g)];
  for (const [, href] of links) {
    const [path, anchor] = href.split('#');
    if (!path) assert.ok(anchors.has(anchor), href);
    else {
      const file = path.endsWith('/') ? readdirSync(new URL(path, preview)).join() : read(new URL(path, preview));
      if (anchor) assert.ok(file.includes(`id="${anchor}"`), href);
    }
  }
  assert.ok(read(preview) === output, 'Regenerate the changelog preview.');
  console.log(`Verified ${history.size} rules, ${events.length} events, ${pointers.size} schema locations and ${links.length} links.`);
} else {
  process.stdout.write(output);
}
