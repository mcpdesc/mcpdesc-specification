// Proposal 0038, Section 4.13. Rows and columns follow the same state order.
// Only primitive-list assertions vary. All other metadata is compatible.
const states = ['omitted', 'empty', 'populated-A', 'populated-B'];
const ok = 'success';
const presence = 'req-merge-primitive-presence';
const view = 'req-merge-equivalence';
const outcomes = {
  shared: [
    [ok, view, view, view],
    [view, ok, view, view],
    [view, view, ok, view],
    [view, view, view, ok]
  ],
  distinct: [
    [ok, presence, presence, presence],
    [presence, ok, ok, ok],
    [presence, ok, ok, ok],
    [presence, ok, ok, ok]
  ]
};

function input(version, collection, entry, state) {
  const document = {
    mcpdesc: '0.9.1',
    info: { name: 'merge-matrix', version: '1.0.0' },
    protocolVersions: [version]
  };
  if (state === 'empty') document[collection] = [];
  if (state === 'populated-A') document[collection] = [structuredClone(entry)];
  if (state === 'populated-B') document[collection] = [{ ...structuredClone(entry), description: 'Variant B' }];
  return document;
}

export function* primitiveListMergeCases() {
  const entries = {
    tools: { name: 'search', inputSchema: { type: 'object' } },
    resources: { name: 'resource', uri: 'test://resource' },
    resourceTemplates: { name: 'template', uriTemplate: 'test://resource/{id}' },
    prompts: { name: 'prompt' }
  };
  for (const [collection, entry] of Object.entries(entries)) {
    for (const [mode, table] of Object.entries(outcomes)) {
      const secondVersion = mode === 'shared' ? '2025-11-25' : '2026-07-28';
      for (const [i, left] of states.entries()) {
        for (const [j, right] of states.entries()) {
          yield {
            label: [collection, mode, left, right].join(' / '),
            expected: table[i][j],
            inputs: [
              input('2025-11-25', collection, entry, left),
              input(secondVersion, collection, entry, right)
            ]
          };
        }
      }
    }
  }
}
