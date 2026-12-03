/**
 * src/cli/self-update.ts
 *
 * Implements `haunt self-update` — checks GitHub Releases for the latest version
 * of HauntView and invokes the official cross-platform installer (install.sh / install.ps1).
 */

import { execSync, spawnSync } from 'node:child_process';
import { VERSION } from '../version';

const GITHUB_REPO = process.env.HAUNTVIEW_REPO || 'kingjethro999/hauntview';
const HOSTED_INSTALL_BASE = 'https://hauntview.onrender.com';
const RAW_INSTALL_BASE = `https://raw.githubusercontent.com/${GITHUB_REPO}/main`;

/**
 * Compares two numeric SemVer strings (e.g. "0.3.2" vs "0.3.1").
 * Returns >0 if a > b, <0 if a < b, 0 if equal.
 */
export function compareSemver(a: string, b: string): number {
  const pa = a
    .replace(/^v/, '')
    .split('.')
    .map((n) => Number.parseInt(n, 10) || 0);
  const pb = b
    .replace(/^v/, '')
    .split('.')
    .map((n) => Number.parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < len; i++) {
    const da = pa[i] ?? 0;
    const db = pb[i] ?? 0;
    if (da !== db) return da > db ? 1 : -1;
  }
  return 0;
}

/**
 * Fetches the latest release version from GitHub Releases.
 * Uses the /releases/latest redirect first (no API rate limit), then falls back to the API.
 */
export async function fetchLatestGitHubVersion(repo = GITHUB_REPO): Promise<string | null> {
  // 1. Redirect probe (avoids 60 req/hr unauthenticated GitHub API rate limit)
  try {
    const res = await fetch(`https://github.com/${repo}/releases/latest`, {
      method: 'HEAD',
      redirect: 'follow',
      signal: AbortSignal.timeout(10_000),
      headers: { 'User-Agent': `hauntview-cli/${VERSION}` },
    });
    const match = /\/releases\/tag\/v?([^/?#]+)/.exec(res.url);
    if (match?.[1]) {
      return match[1].trim();
    }
  } catch {
    // Fall through to GitHub Releases API
  }

  // 2. GitHub Releases API fallback
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
      signal: AbortSignal.timeout(10_000),
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': `hauntview-cli/${VERSION}`,
      },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { tag_name?: string };
    if (data.tag_name) {
      return data.tag_name.trim().replace(/^v/, '');
    }
  } catch {
    return null;
  }

  return null;
}

export async function runSelfUpdate(): Promise<void> {
  console.log(`\n👻 HauntView self-update`);
  console.log(`   Current version: v${VERSION}`);

  process.stdout.write(`   Checking GitHub Releases (${GITHUB_REPO})...`);
  const latest = await fetchLatestGitHubVersion(GITHUB_REPO);

  if (latest === null) {
    console.log(' (unreachable)\n');
    console.warn(
      '✗ Could not reach GitHub Releases. Check your internet connection and try again.'
    );
    process.exit(1);
  }

  console.log(` latest is v${latest}`);

  if (compareSemver(latest, VERSION) <= 0) {
    console.log('\n✓ You are already on the latest version. Nothing to do.\n');
    return;
  }

  const targetTag = `v${latest}`;
  const isWin = process.platform === 'win32';
  console.log(`\n   Updating v${VERSION} → ${targetTag}...\n`);

  const env = {
    ...process.env,
    HAUNTVIEW_VERSION: targetTag,
    HAUNTVIEW_REPO: GITHUB_REPO,
  };

  if (isWin) {
    const psCmd = `try { irm ${HOSTED_INSTALL_BASE}/install.ps1 | iex } catch { irm ${RAW_INSTALL_BASE}/install.ps1 | iex }`;
    const shell = spawnSync('pwsh', ['-NoProfile', '-Command', psCmd], {
      stdio: 'inherit',
      env,
    });
    if (shell.error) {
      const winPs = spawnSync('powershell', ['-NoProfile', '-Command', psCmd], {
        stdio: 'inherit',
        env,
      });
      if (winPs.status !== 0) {
        console.error('\n✗ Update failed. Run manually in PowerShell:');
        console.error(`     irm ${HOSTED_INSTALL_BASE}/install.ps1 | iex\n`);
        process.exit(1);
      }
    } else if (shell.status !== 0) {
      console.error('\n✗ Update failed. Run manually in PowerShell:');
      console.error(`     irm ${HOSTED_INSTALL_BASE}/install.ps1 | iex\n`);
      process.exit(1);
    }
    return;
  }

  const shCmd = `(curl -fsSL ${HOSTED_INSTALL_BASE}/install.sh || curl -fsSL ${RAW_INSTALL_BASE}/install.sh) | sh`;
  try {
    execSync(shCmd, { stdio: 'inherit', env });
  } catch {
    console.error('\n✗ Update failed. Run manually:');
    console.error(`     curl -fsSL ${HOSTED_INSTALL_BASE}/install.sh | sh\n`);
    process.exit(1);
  }
}
