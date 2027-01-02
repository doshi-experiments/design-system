// Point a consumer's package-lock.json at a new release tarball by editing only
// the design system's own values. Running npm instead rewrites the whole file its
// own way: npm 11 drops nested optional entries and toggles `peer` flags, and
// npm 10, which the sites build with, then refuses the lockfile in `npm ci`.
import {isDeepStrictEqual} from 'node:util';
import {createHash} from 'node:crypto';

// What npm copies from a package's manifest into its lockfile entry.
const manifestFields = ['dependencies', 'peerDependencies', 'peerDependenciesMeta', 'optionalDependencies',
  'bundleDependencies', 'bundledDependencies', 'acceptDependencies', 'funding', 'engines', 'os', 'cpu', 'libc',
  'license', 'bin', 'deprecated', 'workspaces'];
// What the edit replaces, and what npm derives from the consumer's own tree.
const entryFields = ['version', 'resolved', 'integrity', 'dev', 'optional', 'devOptional', 'peer'];
const rootSections = ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'];

const present = value => value && (typeof value !== 'object' || Object.keys(value).length > 0) ? value : undefined;
const differing = (keys, left, right) => keys.filter(key => !isDeepStrictEqual(present(left[key]), present(right[key])));

export const integrityOf = tarball => `sha512-${createHash('sha512').update(tarball).digest('base64')}`;

// The [start, end) of the value at a key path in valid JSON text, or null.
function valueSpan(text, path) {
  let at = 0;
  const space = () => {while (/\s/.test(text.charAt(at))) at++;};
  const string = () => {
    const start = at++;
    while (text[at] !== '"') at += text[at] === '\\' ? 2 : 1;
    return JSON.parse(text.slice(start, ++at));
  };
  const skip = () => {
    if (text[at] === '"') {string(); return;}
    if (!'{['.includes(text[at])) {while (/[^\s,\]}]/.test(text.charAt(at))) at++; return;}
    let depth = 0;
    do {
      if (text[at] === '"') {string(); continue;}
      if ('{['.includes(text[at])) depth++;
      if (']}'.includes(text[at])) depth--;
      at++;
    } while (depth);
  };
  space();
  for (const key of path) {
    if (text[at] !== '{') return null;
    at++;
    for (;;) {
      space();
      if (text[at] === '}') return null;
      const name = string();
      space(); at++; space(); // the colon
      if (name === key) break;
      skip(); space();
      if (text[at] === ',') at++;
    }
  }
  const start = at;
  skip();
  return [start, at];
}

/**
 * Returns {text} with the edited lockfile, or {reasons} when the dependency tree
 * may have changed and npm has to resolve it.
 */
export function updateLockfile(text, {name, manifest, consumer, section, spec, integrity}) {
  const lock = JSON.parse(text);
  const root = lock.packages[''], path = `node_modules/${name}`, entry = lock.packages[path];
  const reasons = [];

  const hasInstallScript = ['preinstall', 'install', 'postinstall'].some(script => manifest.scripts?.[script]) || undefined;
  const license = manifest.license?.type || manifest.license;
  const fields = new Set([...manifestFields, 'hasInstallScript', ...Object.keys(entry)]);
  const changed = differing([...fields].filter(key => !entryFields.includes(key)), entry, {...manifest, license, hasInstallScript});
  if (changed.length) reasons.push(`the release's ${changed.join(', ')} differ from the locked entry`);

  const drifted = root ? differing(rootSections, root, consumer) : ['root entry'];
  if (drifted.length) reasons.push(`package.json and package-lock.json already disagree on ${drifted.join(', ')}`);

  const edits = [
    [['packages', '', section, name], spec],
    [['packages', path, 'version'], manifest.version],
    [['packages', path, 'resolved'], spec],
    [['packages', path, 'integrity'], integrity],
  ];
  // lockfileVersion 2 repeats the entry in a section for npm 6.
  if (lock.dependencies) edits.push([['dependencies', name, 'version'], spec], [['dependencies', name, 'integrity'], integrity]);
  const missing = edits.filter(([keys]) => typeof keys.reduce((value, key) => value?.[key], lock) !== 'string');
  if (missing.length && !drifted.length) reasons.push(`package-lock.json has no ${missing.map(([keys]) => keys.filter(Boolean).join(' > ')).join(', ')}`);
  if (reasons.length) return {reasons};

  let result = text;
  for (const [keys, value] of edits) {
    const [start, end] = valueSpan(result, keys);
    result = result.slice(0, start) + JSON.stringify(value) + result.slice(end);
    keys.slice(0, -1).reduce((parent, key) => parent[key], lock)[keys.at(-1)] = value;
  }
  if (!isDeepStrictEqual(JSON.parse(result), lock)) throw new Error('Editing package-lock.json changed more than the design system entry.');
  return {text: result};
}
