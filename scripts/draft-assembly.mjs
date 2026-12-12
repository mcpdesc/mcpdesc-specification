import fs from 'node:fs';
import path from 'node:path';

export function assembleSpecification(root, versionDirectory = 'draft') {
  const sectionDir = path.join(root, 'spec', versionDirectory, 'sections');
  if (!fs.existsSync(sectionDir)) throw new Error('spec/draft/sections does not exist');

  const sections = fs.readdirSync(sectionDir)
    .filter((filename) => /^\d{2}-.+\.md$/.test(filename))
    .sort();
  if (sections.length === 0) throw new Error('no numbered draft sections found');

  const content = sections
    .map((filename) => fs.readFileSync(path.join(sectionDir, filename), 'utf8').trimEnd())
    .join('\n\n')
    .replaceAll('../../implementations.md', '../implementations.md')
    .replaceAll('../PROPOSALS.md', 'PROPOSALS.md')
    .replaceAll('../examples/', 'examples/')
    .replaceAll('../fixtures/', 'fixtures/')
    .replaceAll('../validation/', 'validation/')
    .replace(/\.\.\/\.\.\/(?=\d+\.\d+\.\d+\/)/g, '../')
    .replaceAll('../../../schemas/', '../../schemas/');

  return { content: `${content}\n`, sections };
}

export function assembleDraft(root) {
  return assembleSpecification(root);
}