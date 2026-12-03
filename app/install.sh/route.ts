/**
 * GET /install.sh
 *
 * Serves the canonical POSIX shell installer for macOS, Linux, and WSL.
 * Usage: `curl -fsSL https://hauntview.onrender.com/install.sh | sh`
 */

import { buildInstallerResponse } from '@/src/lib/server/install-scripts';

export async function GET() {
  return buildInstallerResponse('sh');
}
