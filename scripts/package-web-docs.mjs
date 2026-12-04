import { access, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const workspace = fileURLToPath(new URL('..', import.meta.url));
const sourcePackage = resolve(workspace, 'projects/ngx-daisy');
const distribution = resolve(workspace, 'dist/ngx-daisy');
const repository = new URL('https://github.com/nkaredia/ngx-daisy/blob/main/');

// These consumer guides travel with the package. Historical audit artifacts stay in the source
// repository, so their links use the repository URL in the installed guides.
const guides = [
  'actions.md',
  'catalog.md',
  'daisyui-customization.md',
  'data-display.md',
  'data-inputs.md',
  'getting-started.md',
  'remaining-components.md',
  'subtle-contrast-adjustments.md',
  'web-accessibility.md',
];

const readmes = (await readdir(distribution, { recursive: true })).filter(
  (filename) => filename === 'README.md' || filename.endsWith(sep + 'README.md'),
);
if (!readmes.includes('README.md')) {
  throw new Error('Build @ngx-daisy/cdk before preparing its documentation.');
}

const packageTargets = new Map([
  ...readmes.map((filename) => [resolve(sourcePackage, filename), resolve(distribution, filename)]),
  ...guides.map((filename) => [
    resolve(workspace, 'docs', filename),
    resolve(distribution, 'docs', filename),
  ]),
  ...['THIRD_PARTY_NOTICES.md', 'LICENSE.phone-numbering-data.txt'].map((filename) => [
    resolve(sourcePackage, filename),
    resolve(distribution, filename),
  ]),
]);
const documents = [...packageTargets].filter(([source]) => source.endsWith('.md'));
const sourceLinks = new Set();

const urlPath = (filename) => filename.split(sep).map(encodeURIComponent).join('/');

const contents = await Promise.all(
  documents.map(async ([source, destination]) => {
    const markdown = await readFile(source, 'utf8');
    const rewritten = markdown.replace(/\]\((<[^>\n]+>|[^\s()]+)(?=[\s)])/g, (link, target) => {
      const plainTarget = target.startsWith('<') ? target.slice(1, -1) : target;
      if (/^(?:[a-z][a-z\d+.-]*:|[#/])/i.test(plainTarget)) return link;

      const [pathname] = plainTarget.split(/[?#]/, 1);
      const suffix = plainTarget.slice(pathname.length);
      const sourceTarget = resolve(dirname(source), decodeURIComponent(pathname));
      const packagedTarget = packageTargets.get(sourceTarget);
      if (packagedTarget)
        return '](' + urlPath(relative(dirname(destination), packagedTarget)) + suffix;

      const repositoryPath = relative(workspace, sourceTarget);
      if (repositoryPath.startsWith('..' + sep) || source.startsWith(sourcePackage + sep)) {
        throw new Error(
          `${relative(workspace, source)} links outside the package to ${plainTarget}.`,
        );
      }
      sourceLinks.add(sourceTarget);
      return '](' + new URL(urlPath(repositoryPath) + suffix, repository).href;
    });
    return [destination, rewritten];
  }),
);

await Promise.all([...sourceLinks].map((target) => access(target)));
await mkdir(resolve(distribution, 'docs'), { recursive: true });
await Promise.all(contents.map(([destination, markdown]) => writeFile(destination, markdown)));
console.log(`Prepared ${readmes.length} CDK READMEs and ${guides.length} packaged guides.`);
