import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, mkdir, writeFile, readFile, readdir, rm, symlink, lstat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve, dirname, relative} from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {createHash} from 'node:crypto';
import {planRollout, applyRollout, parseArguments, localPath, compareVersions} from '../scripts/rollout.mjs';
import {readRelease, writeRelease} from '../scripts/sync.mjs';

const exec = promisify(execFile);
const packageName = '@doshi-experiments/design-system';
const json = async (path, value) => writeFile(path, JSON.stringify(value, null, 2) + '\n');
async function tree(root) {
  const result = {};
  async function visit(directory) {
    for (const item of await readdir(directory, {withFileTypes: true})) {
      if (item.name === '.git') continue;
      const path = resolve(directory, item.name);
      if (item.isDirectory()) await visit(path);
      else result[relative(root, path)] = createHash('sha256').update(await readFile(path)).digest('hex');
    }
  }
  await visit(root);
  return result;
}
async function fixture(t) {
  const root = await mkdtemp(resolve(tmpdir(), 'ds-rollout-test-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  const source = resolve(root, 'source'), workspace = resolve(root, 'workspace');
  await mkdir(resolve(source, 'scripts'), {recursive: true});
  await mkdir(resolve(source, 'dist/fonts'), {recursive: true});
  await mkdir(resolve(source, 'dist/felt'), {recursive: true});
  await writeFile(resolve(source, 'scripts/build.mjs'), '// Fixture build: assets already generated.\n');
  const pkg = {name: packageName, version: '0.1.0', private: true, files: ['dist']};
  await json(resolve(source, 'package.json'), pkg);
  for (const name of ['tokens.css', 'tokens.js', 'tokens.json', 'theme.js', 'metadata.js', 'site.js', 'site-contract.js', 'prepaint.js', 'fonts/host-grotesk-latin.woff2', 'fonts/host-grotesk-latin-ext.woff2', 'fonts/host-grotesk-OFL.txt', 'fonts/host-grotesk-source.txt', 'felt/fibre-light.svg', 'felt/fibre-dark.svg']) await writeFile(resolve(source, 'dist', name), `old ${name}`);
  const snapshotRoot = resolve(workspace, 'static-app');
  const appRoot = resolve(workspace, 'react-app');
  const appPackage = resolve(appRoot, 'ingest/frontend');
  await mkdir(snapshotRoot, {recursive: true});
  await mkdir(resolve(appPackage, 'vendor'), {recursive: true});
  await writeRelease(resolve(snapshotRoot, 'public/design-system'), await readRelease(source));
  const snapshotPath = resolve(snapshotRoot, 'public/design-system');
  const previous = JSON.parse(await readFile(resolve(snapshotPath, 'release.json')));
  for (const name of ['fonts/hanken-grotesk.ttf', 'fonts/hanken-grotesk-OFL.txt']) {
    const bytes = Buffer.from(`old managed ${name}`);
    await writeFile(resolve(snapshotPath, name), bytes);
    previous.files[name] = createHash('sha256').update(bytes).digest('hex');
  }
  await json(resolve(snapshotPath, 'release.json'), previous);
  await writeFile(resolve(snapshotPath, 'fonts/consumer-note.txt'), 'Unmanaged consumer content');
  const {stdout} = await exec('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', resolve(appPackage, 'vendor')], {cwd: source});
  const packed = JSON.parse(stdout)[0];
  const dependency = `file:vendor/${packed.filename}`;
  const app = {name: 'test-consumer', version: '1.0.0', dependencies: {[packageName]: dependency}};
  await json(resolve(appPackage, 'package.json'), app);
  await json(resolve(appPackage, 'package-lock.json'), {name: app.name, version: app.version, lockfileVersion: 3, requires: true, packages: {'': app, [`node_modules/${packageName}`]: {version: pkg.version, resolved: dependency, integrity: packed.integrity}}});
  await writeFile(resolve(appRoot, 'Dockerfile'), `COPY ingest/frontend/vendor/${packed.filename} /app/vendor/\n`);
  for (const cwd of [snapshotRoot, appRoot]) {
    await exec('git', ['init', '--quiet'], {cwd});
    await exec('git', ['add', '.'], {cwd});
    await exec('git', ['-c', 'user.name=Rollout tests', '-c', 'user.email=tests@example.invalid', 'commit', '--quiet', '-m', 'Fixture'], {cwd});
  }
  pkg.version = '0.2.0';
  await json(resolve(source, 'package.json'), pkg);
  await writeFile(resolve(source, 'dist/tokens.css'), 'new shared tokens');
  const manifest = {schemaVersion: 1, packageName, consumers: [
    {id: 'static-app', directory: 'static-app', snapshot: 'public/design-system'},
    {id: 'react-app', directory: 'react-app', packageDirectory: 'ingest/frontend', tarballDirectory: 'vendor', references: ['Dockerfile']},
  ]};
  await json(resolve(source, 'rollout.json'), manifest);
  return {source, workspace, snapshotRoot, appRoot, appPackage, manifest, options: {source, workspace}};
}

test('planning is read-only and supports a selected nested React package', async t => {
  const f = await fixture(t);
  const before = await tree(f.workspace);
  const plan = await planRollout({...f.options, only: 'react-app'});
  assert.equal(plan.plans.length, 1);
  assert.equal(plan.plans[0].packagePath, f.appPackage);
  assert.equal(plan.plans[0].versions[0], '0.1.0');
  assert.deepEqual(await tree(f.workspace), before);
  await assert.rejects(planRollout({...f.options, only: 'typo'}), /Unknown consumer/);
});

test('one rollout synchronizes snapshots, nested package locks, tarballs, and Docker references', async t => {
  const f = await fixture(t);
  await applyRollout(await planRollout(f.options), {offline: true});
  const metadata = JSON.parse(await readFile(resolve(f.snapshotRoot, 'public/design-system/release.json')));
  assert.equal(metadata.version, '0.2.0');
  assert.equal(await readFile(resolve(f.snapshotRoot, 'public/design-system/tokens.css'), 'utf8'), 'new shared tokens');
  for (const name of ['fonts/hanken-grotesk.ttf', 'fonts/hanken-grotesk-OFL.txt']) await assert.rejects(readFile(resolve(f.snapshotRoot, 'public/design-system', name)), {code: 'ENOENT'});
  assert.equal(await readFile(resolve(f.snapshotRoot, 'public/design-system/fonts/consumer-note.txt'), 'utf8'), 'Unmanaged consumer content');
  const packageJSON = JSON.parse(await readFile(resolve(f.appPackage, 'package.json')));
  const lock = JSON.parse(await readFile(resolve(f.appPackage, 'package-lock.json')));
  const expected = 'file:vendor/doshi-experiments-design-system-0.2.0.tgz';
  assert.equal(packageJSON.dependencies[packageName], expected);
  assert.equal(lock.packages[''].dependencies[packageName], expected);
  assert.equal(lock.packages[`node_modules/${packageName}`].version, '0.2.0');
  assert.match(lock.packages[`node_modules/${packageName}`].integrity, /^sha512-/);
  assert.deepEqual(await readdir(resolve(f.appPackage, 'vendor')), ['doshi-experiments-design-system-0.2.0.tgz']);
  assert.match(await readFile(resolve(f.appRoot, 'Dockerfile'), 'utf8'), /0\.2\.0\.tgz/);
  const before = await tree(f.workspace);
  await applyRollout(await planRollout({...f.options, allowDirty: true}), {offline: true});
  assert.deepEqual(await tree(f.workspace), before, 'same release can be reapplied without changing content');
});

test('preflight rejects dirty checkouts and downgrades before any consumer writes', async t => {
  const f = await fixture(t);
  await writeFile(resolve(f.appRoot, 'notes.txt'), 'existing user work');
  const before = await tree(f.workspace);
  await assert.rejects(planRollout(f.options), /has local changes/);
  const plan = await planRollout({...f.options, allowDirty: true});
  assert.equal(plan.plans[1].dirty, true);
  await json(resolve(f.source, 'package.json'), {name: packageName, version: '0.0.9'});
  await assert.rejects(planRollout({...f.options, allowDirty: true}), /refusing to downgrade/);
  assert.deepEqual(await tree(f.workspace), before);
});

test('a failed npm resolution rolls back every consumer, preserving existing local work', async t => {
  const f = await fixture(t);
  const path = resolve(f.appPackage, 'package.json');
  const pkg = JSON.parse(await readFile(path));
  pkg.dependencies.missing = 'file:missing-package.tgz';
  await json(path, pkg);
  const before = await tree(f.workspace);
  await assert.rejects(applyRollout(await planRollout({...f.options, allowDirty: true}), {offline: true}), /Consumer files were restored/);
  assert.deepEqual(await tree(f.workspace), before);
});

test('existing release versions cannot silently acquire changed artifacts', async t => {
  const f = await fixture(t);
  await applyRollout(await planRollout(f.options), {offline: true});
  const before = await tree(f.workspace);
  await writeFile(resolve(f.source, 'dist/tokens.css'), 'changed without a version bump');
  await assert.rejects(applyRollout(await planRollout({...f.options, allowDirty: true}), {offline: true}), /Bump the shared package version/);
  assert.deepEqual(await tree(f.workspace), before);
  await assert.rejects(applyRollout(await planRollout({...f.options, allowDirty: true, only: 'react-app'}), {offline: true}), /different tarball/);
  assert.deepEqual(await tree(f.workspace), before);
  await writeFile(resolve(f.source, 'dist/tokens.css'), 'new shared tokens');
  const metadataPath = resolve(f.snapshotRoot, 'public/design-system/release.json');
  const metadata = JSON.parse(await readFile(metadataPath));
  const obsoleteName = 'fonts/retired-at-same-version.txt';
  await writeFile(resolve(f.snapshotRoot, 'public/design-system', obsoleteName), 'same-version artifact');
  metadata.files[obsoleteName] = createHash('sha256').update('same-version artifact').digest('hex');
  await json(metadataPath, metadata);
  const withObsoleteAsset = await tree(f.workspace);
  await assert.rejects(applyRollout(await planRollout({...f.options, allowDirty: true}), {offline: true}), /different snapshot manifest.*Bump the shared package version/);
  assert.deepEqual(await tree(f.workspace), withObsoleteAsset);
});

test('manifest paths reject traversal and escaping symlinks', async t => {
  const f = await fixture(t);
  await assert.rejects(localPath(f.workspace, '../outside'), /escapes/);
  await assert.rejects(localPath(f.workspace, '/tmp'), /relative path/);
  await symlink(f.source, resolve(f.snapshotRoot, 'escape'));
  await assert.rejects(localPath(f.snapshotRoot, 'escape/dist/tokens.css'), /Symlink escapes/);
  f.manifest.consumers[0].directory = '../source';
  await json(resolve(f.source, 'rollout.json'), f.manifest);
  await assert.rejects(planRollout(f.options), /escapes/);
});

test('obsolete snapshot assets reject traversal and symlinks before consumer writes', async t => {
  const f = await fixture(t);
  const metadataPath = resolve(f.snapshotRoot, 'public/design-system/release.json');
  const metadata = JSON.parse(await readFile(metadataPath));
  metadata.files['../outside.txt'] = 'untrusted path';
  await json(metadataPath, metadata);
  let before = await tree(f.workspace);
  await assert.rejects(applyRollout(await planRollout({...f.options, allowDirty: true}), {offline: true}), /escapes its snapshot/);
  assert.deepEqual(await tree(f.workspace), before);
  delete metadata.files['../outside.txt'];
  await symlink(f.source, resolve(f.snapshotRoot, 'public/design-system/escape'));
  metadata.files['escape/package.json'] = 'untrusted symlink';
  await json(metadataPath, metadata);
  // tree() does not follow directory symlinks; capture only the manifest and
  // an application-owned file to confirm validation cannot remove the target.
  const sourceBefore = await readFile(resolve(f.source, 'package.json'));
  const manifestBefore = await readFile(metadataPath);
  await assert.rejects(applyRollout(await planRollout({...f.options, allowDirty: true}), {offline: true}), /symlink escapes its snapshot/);
  assert.deepEqual(await readFile(resolve(f.source, 'package.json')), sourceBefore);
  assert.deepEqual(await readFile(metadataPath), manifestBefore);
  delete metadata.files['escape/package.json'];
  const linkedAsset = resolve(f.snapshotRoot, 'public/design-system/fonts/retired-link.txt');
  await symlink('consumer-note.txt', linkedAsset);
  metadata.files['fonts/retired-link.txt'] = 'internal symlink';
  await json(metadataPath, metadata);
  await assert.rejects(applyRollout(await planRollout({...f.options, allowDirty: true}), {offline: true}), /cannot be a symlink/);
  assert.equal((await lstat(linkedAsset)).isSymbolicLink(), true);
  assert.equal(await readFile(resolve(f.snapshotRoot, 'public/design-system/fonts/consumer-note.txt'), 'utf8'), 'Unmanaged consumer content');
});

test('CLI arguments and version ordering fail clearly', () => {
  assert.deepEqual(parseArguments([]), {apply: false, allowDirty: false, offline: false});
  assert.equal(parseArguments(['--apply', '--allow-dirty', '--offline', '--only', 'finance']).only, 'finance');
  assert.throws(() => parseArguments(['--workspace']), /Missing value/);
  assert.throws(() => parseArguments(['--publish']), /Unknown option/);
  assert.equal(compareVersions('0.10.0', '0.9.0'), 1);
  assert.equal(compareVersions('1.0.0', '1.0.0'), 0);
  assert.throws(() => compareVersions('1.0.0-beta', '1.0.0'), /stable/);
});

// A lockfile npm 11 would rewrite: nested optional entries, `peer` flags, tabs,
// an inline array and no final newline.
async function crowdLock(f, {appPackage = f.appPackage, edit = () => {}} = {}) {
  const path = resolve(appPackage, 'package-lock.json');
  const lock = JSON.parse(await readFile(path));
  const own = lock.packages[`node_modules/${packageName}`];
  delete lock.packages[`node_modules/${packageName}`];
  Object.assign(lock.packages, {
    'node_modules/@example/oxide-wasm': {version: '4.0.0', resolved: 'https://registry.example.invalid/oxide-wasm.tgz', integrity: own.integrity, cpu: ['wasm32'], dev: true, optional: true, bundleDependencies: ['@emnapi/core']},
    'node_modules/@example/oxide-wasm/node_modules/@emnapi/core': {version: '1.0.0', dev: true, inBundle: true, optional: true},
    [`node_modules/${packageName}`]: own,
    'node_modules/zed': {version: own.version, resolved: 'https://registry.example.invalid/zed.tgz', integrity: own.integrity, peer: true, funding: 'A "quoted" \\\\ {brace'},
  });
  edit(lock);
  const text = JSON.stringify(lock, null, '\t').replace(/\[\s+"wasm32"\s+\]/, '[ "wasm32" ]');
  await writeFile(path, text);
  return {path, text, own};
}
const integrity = bytes => `sha512-${createHash('sha512').update(bytes).digest('base64')}`;
// Replace the consumer's own values, each found by its position after the entry's key.
function expectedLock(text, own, next) {
  const at = text.indexOf(`"node_modules/${packageName}"`);
  const head = text.slice(0, at).replaceAll(own.resolved, next.resolved);
  let tail = text.slice(at);
  for (const key of ['version', 'resolved', 'integrity']) tail = tail.replace(`"${key}": "${own[key]}"`, `"${key}": "${next[key]}"`);
  return head + tail;
}

test('unchanged metadata edits only the design system entry, leaving every other byte alone', async t => {
  const f = await fixture(t);
  const {path, text, own} = await crowdLock(f);
  const {warnings} = await applyRollout(await planRollout({...f.options, allowDirty: true}), {offline: true});
  assert.deepEqual(warnings, []);
  const resolved = 'file:vendor/doshi-experiments-design-system-0.2.0.tgz';
  const tarball = await readFile(resolve(f.appPackage, resolved.slice(5)));
  const after = await readFile(path, 'utf8');
  assert.equal(after, expectedLock(text, own, {version: '0.2.0', resolved, integrity: integrity(tarball)}));
  const changed = after.split('\n').filter((line, index) => line !== text.split('\n')[index]);
  assert.equal(changed.length, 4, 'the root spec, version, resolved and integrity');
});

test('a tarball beside package.json, a dev dependency and lockfile version 2 are edited in place', async t => {
  const f = await fixture(t);
  const root = f.appPackage, old = 'doshi-experiments-design-system-0.1.0.tgz', next = 'doshi-experiments-design-system-0.2.0.tgz';
  await writeFile(resolve(root, old), await readFile(resolve(root, 'vendor', old)));
  const pkg = JSON.parse(await readFile(resolve(root, 'package.json')));
  delete pkg.dependencies;
  pkg.devDependencies = {[packageName]: `file:${old}`};
  await json(resolve(root, 'package.json'), pkg);
  const {path} = await crowdLock(f, {edit: lock => {
    const own = lock.packages[`node_modules/${packageName}`];
    Object.assign(own, {resolved: `file:${old}`, dev: true});
    lock.lockfileVersion = 2;
    lock.packages[''] = pkg;
    lock.dependencies = {[packageName]: {version: own.resolved, integrity: own.integrity, dev: true}, zed: {version: own.version, integrity: own.integrity}};
  }});
  const before = JSON.parse(await readFile(path));
  // The repository root as the package directory, as the public sites have it.
  await exec('git', ['init', '--quiet'], {cwd: root});
  f.manifest.consumers = [{id: 'site', directory: 'react-app/ingest/frontend', packageDirectory: '.', tarballDirectory: '.'}];
  await json(resolve(f.source, 'rollout.json'), f.manifest);
  const {warnings} = await applyRollout(await planRollout({...f.options, allowDirty: true}), {offline: true});
  assert.deepEqual(warnings, []);
  const sha = integrity(await readFile(resolve(root, next)));
  before.packages[''].devDependencies[packageName] = `file:${next}`;
  Object.assign(before.packages[`node_modules/${packageName}`], {version: '0.2.0', resolved: `file:${next}`, integrity: sha});
  Object.assign(before.dependencies[packageName], {version: `file:${next}`, integrity: sha});
  assert.deepEqual(JSON.parse(await readFile(path)), before);
  await assert.rejects(readFile(resolve(root, old)), {code: 'ENOENT'});
});

test('changed metadata goes through npm and warns to check the lockfile with npm 10', async t => {
  const f = await fixture(t);
  const source = JSON.parse(await readFile(resolve(f.source, 'package.json')));
  await json(resolve(f.source, 'package.json'), {...source, engines: {node: '>=18'}, peerDependencies: {react: '^19.0.0'}, peerDependenciesMeta: {react: {optional: true}}});
  const {warnings} = await applyRollout(await planRollout(f.options), {offline: true});
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /^react-app: .*peerDependencies, peerDependenciesMeta, engines differ/);
  assert.ok(warnings[0].includes('npx -y npm@10.9.2 ci') && warnings[0].endsWith(f.appPackage));
  const entry = JSON.parse(await readFile(resolve(f.appPackage, 'package-lock.json'))).packages[`node_modules/${packageName}`];
  assert.equal(entry.version, '0.2.0');
  assert.deepEqual(entry.engines, {node: '>=18'});
  assert.deepEqual(entry.peerDependencies, {react: '^19.0.0'});
});

test('metadata a release drops also goes through npm', async t => {
  const f = await fixture(t);
  await crowdLock(f, {edit: lock => {
    for (const key of Object.keys(lock.packages)) if (key && !key.endsWith(packageName)) delete lock.packages[key];
    lock.packages[`node_modules/${packageName}`].engines = {node: '>=16'};
  }});
  const {warnings} = await applyRollout(await planRollout({...f.options, allowDirty: true}), {offline: true});
  assert.match(warnings[0], /engines differ/);
  assert.equal(JSON.parse(await readFile(resolve(f.appPackage, 'package-lock.json'))).packages[`node_modules/${packageName}`].engines, undefined);
});
