#!/usr/bin/env node
/**
 * scripts/package-cli-release.mjs
 *
 * Packages the standalone HauntView CLI release archives for GitHub Releases:
 *   - release-artifacts/hauntview-cli-<tag>.tar.gz  (macOS / Linux / WSL)
 *   - release-artifacts/hauntview-cli-<tag>.zip     (Windows PowerShell)
 *   - release-artifacts/install.sh
 *   - release-artifacts/install.ps1
 *   - release-artifacts/SHA256SUMS.txt
 *
 * Includes only the compiled dist/cli.js bundle and a slim CLI-only package.json
 * with the exact runtime dependencies required by the CLI (zero Next.js/React bloat).
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SCRIPT_DIR, '..');
const OUT_DIR = path.join(ROOT, 'release-artifacts');

/**
 * Runtime dependencies imported by dist/cli.js (externalized in scripts/build-cli.mjs).
 */
const CLI_RUNTIME_DEPS = [
  '@inquirer/prompts',
  'better-sqlite3',
  'commander',
  'ipaddr.js',
  'jszip',
  'p-limit',
  'pixelmatch',
  'playwright',
  'pngjs',
  'zod',
];

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

function addDirectoryToZip(zip, dirPath, zipPrefix) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    const relPath = zipPrefix ? `${zipPrefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      addDirectoryToZip(zip, fullPath, relPath);
    } else if (entry.isFile()) {
      zip.file(relPath, fs.readFileSync(fullPath));
    }
  }
}

async function main() {
  // 1. Read version from VERSION (single source of truth)
  const rawVersion = fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim();
  const tag = rawVersion.startsWith('v') ? rawVersion : `v${rawVersion}`;
  const semver = tag.slice(1);

  // 2. Ensure dist/cli.js is freshly built
  execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'build-cli.mjs')], {
    cwd: ROOT,
    stdio: 'inherit',
  });

  // 3. Prepare clean output and staging directories
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  const stageParent = path.join(OUT_DIR, '.stage');
  const stageRoot = path.join(stageParent, 'hauntview-cli');
  fs.mkdirSync(path.join(stageRoot, 'dist'), { recursive: true });
  fs.mkdirSync(path.join(stageRoot, 'scripts'), { recursive: true });

  // 4. Build slim CLI-only package.json from root package.json
  const rootPkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const cliDeps = {};
  for (const dep of CLI_RUNTIME_DEPS) {
    const spec = rootPkg.dependencies?.[dep];
    if (!spec) {
      throw new Error(`Missing CLI dependency "${dep}" in root package.json`);
    }
    cliDeps[dep] = spec;
  }

  const cliPkg = {
    name: 'hauntview',
    version: semver,
    type: 'module',
    description: rootPkg.description,
    license: 'MIT',
    repository: {
      type: 'git',
      url: 'https://github.com/kingjethro999/hauntview.git',
    },
    homepage: 'https://hauntview.onrender.com',
    bin: {
      haunt: 'dist/cli.js',
      hauntview: 'dist/cli.js',
    },
    engines: rootPkg.engines,
    dependencies: cliDeps,
  };

  fs.writeFileSync(
    path.join(stageRoot, 'package.json'),
    `${JSON.stringify(cliPkg, null, 2)}\n`,
    'utf8'
  );

  // 5. Copy compiled CLI bundle and supporting metadata files
  fs.copyFileSync(path.join(ROOT, 'dist', 'cli.js'), path.join(stageRoot, 'dist', 'cli.js'));
  fs.chmodSync(path.join(stageRoot, 'dist', 'cli.js'), 0o755);
  fs.copyFileSync(path.join(ROOT, 'VERSION'), path.join(stageRoot, 'VERSION'));
  fs.copyFileSync(path.join(ROOT, 'LICENSE'), path.join(stageRoot, 'LICENSE'));
  fs.copyFileSync(path.join(ROOT, 'README.md'), path.join(stageRoot, 'README.md'));
  fs.copyFileSync(
    path.join(ROOT, 'scripts', 'postinstall.mjs'),
    path.join(stageRoot, 'scripts', 'postinstall.mjs')
  );

  // 6. Create .tar.gz archive (Unix / macOS / WSL)
  const tarName = `hauntview-cli-${tag}.tar.gz`;
  const tarPath = path.join(OUT_DIR, tarName);
  execFileSync('tar', ['-czf', tarPath, '-C', stageParent, 'hauntview-cli'], {
    stdio: 'inherit',
  });

  // 7. Create .zip archive (Windows PowerShell Expand-Archive)
  const zipName = `hauntview-cli-${tag}.zip`;
  const zipPath = path.join(OUT_DIR, zipName);
  const zip = new JSZip();
  addDirectoryToZip(zip, stageRoot, 'hauntview-cli');
  const zipBuffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });
  fs.writeFileSync(zipPath, zipBuffer);

  // 8. Copy installer scripts alongside archives
  const installerFiles = [];
  for (const scriptName of ['install.sh', 'install.ps1']) {
    const src = path.join(ROOT, scriptName);
    if (fs.existsSync(src)) {
      const dest = path.join(OUT_DIR, scriptName);
      fs.copyFileSync(src, dest);
      installerFiles.push(scriptName);
    }
  }

  // 9. Remove staging directory before generating checksums
  fs.rmSync(stageParent, { recursive: true, force: true });

  // 10. Generate SHA256SUMS.txt
  const checksumTargets = [tarName, zipName, ...installerFiles];
  const checksumLines = checksumTargets.map((name) => {
    const digest = sha256File(path.join(OUT_DIR, name));
    return `${digest}  ${name}`;
  });
  fs.writeFileSync(path.join(OUT_DIR, 'SHA256SUMS.txt'), `${checksumLines.join('\n')}\n`, 'utf8');

  console.log(`\n✓ Packaged HauntView CLI release artifacts for ${tag} in release-artifacts/:`);
  for (const name of [...checksumTargets, 'SHA256SUMS.txt']) {
    const sizeKb = (fs.statSync(path.join(OUT_DIR, name)).size / 1024).toFixed(1);
    console.log(`  - ${name} (${sizeKb} KB)`);
  }
}

main().catch((err) => {
  console.error(`✗ Failed to package CLI release: ${err.message}`);
  process.exit(1);
});
