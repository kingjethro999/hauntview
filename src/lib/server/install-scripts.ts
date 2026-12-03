/**
 * src/lib/server/install-scripts.ts
 *
 * Serves the canonical HauntView CLI installer scripts (install.sh / install.ps1)
 * from the repository root via Next.js Route Handlers:
 *   - GET /install      (auto-detects PowerShell vs POSIX shell via User-Agent or ?shell=)
 *   - GET /install.sh   (always serves install.sh)
 *   - GET /install.ps1  (always serves install.ps1)
 */

import fs from 'node:fs';
import path from 'node:path';

export type InstallerKind = 'sh' | 'ps1';

const SCRIPT_FILES: Record<InstallerKind, string> = {
  sh: 'install.sh',
  ps1: 'install.ps1',
};

/**
 * Determines whether to serve the PowerShell (`ps1`) or POSIX shell (`sh`)
 * installer based on explicit query parameters (`?shell=` / `?os=`) or the
 * incoming `User-Agent` header.
 */
export function detectInstallerKind(request: Request): InstallerKind {
  try {
    const url = new URL(request.url);
    const override = (url.searchParams.get('shell') ?? url.searchParams.get('os') ?? '')
      .trim()
      .toLowerCase();

    if (['ps1', 'powershell', 'pwsh', 'win', 'windows'].includes(override)) {
      return 'ps1';
    }
    if (['sh', 'bash', 'zsh', 'unix', 'linux', 'mac', 'macos', 'darwin'].includes(override)) {
      return 'sh';
    }
  } catch {
    // Ignore malformed URLs and fall back to User-Agent inspection.
  }

  const ua = request.headers.get('user-agent') ?? '';
  if (/powershell|pwsh/i.test(ua)) {
    return 'ps1';
  }

  return 'sh';
}

/**
 * Reads the canonical installer script from the repository root.
 */
export function readInstallerScript(kind: InstallerKind, rootDir?: string): string {
  if (rootDir) {
    const customPath = path.join(/*turbopackIgnore: true*/ rootDir, SCRIPT_FILES[kind]);
    return fs.readFileSync(/*turbopackIgnore: true*/ customPath, 'utf8');
  }
  const filePath =
    kind === 'ps1'
      ? path.join(process.cwd(), 'install.ps1')
      : path.join(process.cwd(), 'install.sh');
  return fs.readFileSync(filePath, 'utf8');
}

/**
 * Builds an HTTP Response suitable for piping directly to `sh` or `iex`.
 */
export function buildInstallerResponse(kind: InstallerKind, rootDir?: string): Response {
  const content = readInstallerScript(kind, rootDir);
  return new Response(content, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': `inline; filename="${SCRIPT_FILES[kind]}"`,
      'Cache-Control': 'public, max-age=300, s-maxage=300',
      'X-Content-Type-Options': 'nosniff',
      Vary: 'User-Agent',
    },
  });
}
