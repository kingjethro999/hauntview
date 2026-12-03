/**
 * GET /install
 *
 * Smart installer endpoint:
 *   - `curl -fsSL https://hauntview.onrender.com/install | sh`   -> serves install.sh
 *   - `irm https://hauntview.onrender.com/install | iex`         -> serves install.ps1
 *   - Explicit override: `/install?shell=ps1` or `/install?shell=sh`
 */

import type { NextRequest } from 'next/server';
import { buildInstallerResponse, detectInstallerKind } from '@/src/lib/server/install-scripts';

export async function GET(request: NextRequest) {
  const kind = detectInstallerKind(request);
  return buildInstallerResponse(kind);
}
