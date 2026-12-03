/**
 * GET /install.ps1
 *
 * Serves the canonical PowerShell installer for Windows.
 * Usage: `irm https://hauntview.onrender.com/install.ps1 | iex`
 */

import { buildInstallerResponse } from '@/src/lib/server/install-scripts';

export async function GET() {
  return buildInstallerResponse('ps1');
}
