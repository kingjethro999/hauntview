# HauntView CLI Installer (Windows PowerShell)
#
# Usage:
#   irm https://hauntview.onrender.com/install.ps1 | iex
#   irm https://hauntview.onrender.com/install | iex
#
# Pin a specific release:
#   $env:HAUNTVIEW_VERSION = "v0.3.2"; irm https://hauntview.onrender.com/install.ps1 | iex
#
# Optional environment variables:
#   HAUNTVIEW_VERSION          Release tag to install (default: latest)
#   HAUNTVIEW_INSTALL_DIR      Install directory (default: %LOCALAPPDATA%\HauntView\cli)
#   HAUNTVIEW_BIN_DIR          Shim directory added to User PATH (default: %LOCALAPPDATA%\HauntView\bin)
#   HAUNTVIEW_REPO             GitHub repo slug (default: kingjethro999/hauntview)
#   HAUNTVIEW_NO_MODIFY_PATH   Set to 1 to skip modifying User PATH
#   SKIP_PLAYWRIGHT_INSTALL    Set to 1 to skip installing Playwright Chromium

[CmdletBinding()]
param(
  [string]$Version = $env:HAUNTVIEW_VERSION,
  [string]$InstallDir = $(if ($env:HAUNTVIEW_INSTALL_DIR) { $env:HAUNTVIEW_INSTALL_DIR } else { Join-Path $env:LOCALAPPDATA 'HauntView\cli' }),
  [string]$BinDir = $(if ($env:HAUNTVIEW_BIN_DIR) { $env:HAUNTVIEW_BIN_DIR } else { Join-Path $env:LOCALAPPDATA 'HauntView\bin' }),
  [string]$Repo = $(if ($env:HAUNTVIEW_REPO) { $env:HAUNTVIEW_REPO } else { 'kingjethro999/hauntview' }),
  [switch]$NoBrowsers = ($env:SKIP_PLAYWRIGHT_INSTALL -eq '1'),
  [switch]$NoModifyPath = ($env:HAUNTVIEW_NO_MODIFY_PATH -eq '1')
)

$ErrorActionPreference = 'Stop'

# Ensure TLS 1.2 for Windows PowerShell 5.1
try {
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
} catch {
  # Ignore on newer .NET runtimes that manage TLS automatically
}

function Write-Info([string]$Message) {
  Write-Host "==> " -ForegroundColor DarkYellow -NoNewline
  Write-Host $Message
}

function Write-Ok([string]$Message) {
  Write-Host "[OK] " -ForegroundColor Green -NoNewline
  Write-Host $Message
}

function Write-Warn([string]$Message) {
  Write-Host "[!] " -ForegroundColor Yellow -NoNewline
  Write-Host $Message
}

function Fail([string]$Message) {
  Write-Host "[ERR] " -ForegroundColor Red -NoNewline
  Write-Host $Message
  exit 1
}

function Assert-NodeAndNpm {
  $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
  if (-not $nodeCmd) {
    Fail "Node.js >= 22.12.0 is required, but 'node' was not found. Install Node.js 22 LTS from https://nodejs.org (or 'winget install OpenJS.NodeJS.LTS') and re-run."
  }

  $rawVer = (& node -v).Trim() -replace '^v', ''
  $parts = $rawVer.Split('.')
  $major = [int]$parts[0]
  $minor = if ($parts.Length -gt 1) { [int]$parts[1] } else { 0 }

  if ($major -lt 22 -or ($major -eq 22 -and $minor -lt 12)) {
    Fail "Node.js >= 22.12.0 is required (found v$rawVer). Please upgrade Node.js from https://nodejs.org and re-run."
  }

  $npmCmd = Get-Command npm -ErrorAction SilentlyContinue
  if (-not $npmCmd) {
    Fail "'npm' is required to install HauntView CLI runtime dependencies."
  }

  Write-Ok "Found Node.js v$rawVer and npm"
}

function Resolve-ReleaseTag([string]$Requested, [string]$RepoSlug) {
  if (-not [string]::IsNullOrWhiteSpace($Requested)) {
    $clean = $Requested.Trim()
    if ($clean.StartsWith('v')) { return $clean }
    return "v$clean"
  }

  # Method 1: Follow GitHub's /releases/latest redirect (avoids unauthenticated API rate limits)
  try {
    $req = [System.Net.HttpWebRequest]::Create("https://github.com/$RepoSlug/releases/latest")
    $req.Method = 'HEAD'
    $req.AllowAutoRedirect = $true
    $req.UserAgent = 'HauntView-Installer'
    $resp = $req.GetResponse()
    $finalUri = $resp.ResponseUri.AbsoluteUri
    $resp.Close()
    if ($finalUri -match '/releases/tag/([^/?#]+)') {
      return $Matches[1]
    }
  } catch {
    # Fall through to API
  }

  # Method 2: GitHub Releases API fallback
  try {
    $release = Invoke-RestMethod -Uri "https://api.github.com/repos/$RepoSlug/releases/latest" -Headers @{ 'User-Agent' = 'HauntView-Installer' }
    if ($release.tag_name) {
      return [string]$release.tag_name
    }
  } catch {
    # Handled below
  }

  Fail "Could not determine the latest HauntView release from https://github.com/$RepoSlug/releases. Check your internet connection or set `$env:HAUNTVIEW_VERSION = 'v0.3.2'."
}

function Verify-Checksum([string]$ArchivePath, [string]$ArchiveName, [string]$SumsPath) {
  $line = Get-Content $SumsPath | Where-Object { $_ -match "\s+$([regex]::Escape($ArchiveName))$" } | Select-Object -First 1
  if (-not $line) {
    Write-Warn "No checksum entry found for $ArchiveName; skipping verification."
    return
  }

  $expected = ($line -split '\s+')[0].ToLowerInvariant()
  $actual = (Get-FileHash -Path $ArchivePath -Algorithm SHA256).Hash.ToLowerInvariant()
  if ($actual -ne $expected) {
    Fail "SHA-256 checksum mismatch for $ArchiveName!`n  Expected: $expected`n  Actual:   $actual"
  }
  Write-Ok "Verified SHA-256 checksum"
}

function Add-ToUserPath([string]$Dir) {
  $currentUserPath = [Environment]::GetEnvironmentVariable('Path', 'User')
  $entries = @()
  if ($currentUserPath) {
    $entries = $currentUserPath.Split(';') | Where-Object { -not [string]::IsNullOrWhiteSpace($_) }
  }

  $normalizedTarget = $Dir.TrimEnd('\').ToLowerInvariant()
  $alreadyPresent = $false
  foreach ($entry in $entries) {
    if ($entry.TrimEnd('\').ToLowerInvariant() -eq $normalizedTarget) {
      $alreadyPresent = $true
      break
    }
  }

  if (-not $alreadyPresent) {
    $newUserPath = if ($currentUserPath) { "$currentUserPath;$Dir" } else { $Dir }
    [Environment]::SetEnvironmentVariable('Path', $newUserPath, 'User')
    Write-Ok "Added $Dir to User PATH"
  }

  # Also update current process PATH so `haunt` works immediately in this shell
  $procEntries = ($env:Path -split ';') | ForEach-Object { $_.TrimEnd('\').ToLowerInvariant() }
  if ($procEntries -notcontains $normalizedTarget) {
    $env:Path = "$Dir;$env:Path"
  }
}

Write-Host ""
Write-Host "HauntView CLI Installer (Windows)" -ForegroundColor White
Write-Host "See what breaks before your users do." -ForegroundColor DarkGray
Write-Host ""

Assert-NodeAndNpm

Write-Info "Resolving HauntView release from GitHub ($Repo)..."
$tag = Resolve-ReleaseTag -Requested $Version -RepoSlug $Repo
Write-Ok "Target release: $tag"

$archiveName = "hauntview-cli-$tag.zip"
$baseUrl = "https://github.com/$Repo/releases/download/$tag"
$archiveUrl = "$baseUrl/$archiveName"
$sumsUrl = "$baseUrl/SHA256SUMS.txt"

$tempDir = Join-Path ([System.IO.Path]::GetTempPath()) ("hauntview-install-" + [System.Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

try {
  $archivePath = Join-Path $tempDir $archiveName
  $sumsPath = Join-Path $tempDir 'SHA256SUMS.txt'

  Write-Info "Downloading $archiveName..."
  try {
    Invoke-WebRequest -Uri $archiveUrl -OutFile $archivePath -UseBasicParsing -Headers @{ 'User-Agent' = 'HauntView-Installer' }
  } catch {
    Fail "Failed to download $archiveUrl. Verify that release $tag exists at https://github.com/$Repo/releases."
  }

  try {
    Invoke-WebRequest -Uri $sumsUrl -OutFile $sumsPath -UseBasicParsing -Headers @{ 'User-Agent' = 'HauntView-Installer' }
    Verify-Checksum -ArchivePath $archivePath -ArchiveName $archiveName -SumsPath $sumsPath
  } catch {
    Write-Warn "SHA256SUMS.txt not found for $tag; continuing without checksum verification."
  }

  Write-Info "Extracting release archive..."
  $extractDir = Join-Path $tempDir 'extracted'
  Expand-Archive -Path $archivePath -DestinationPath $extractDir -Force

  $stageDir = Join-Path $extractDir 'hauntview-cli'
  if (-not (Test-Path (Join-Path $stageDir 'dist\cli.js'))) {
    Fail "Release archive is missing dist\cli.js."
  }

  Write-Info "Installing CLI runtime dependencies..."
  Push-Location $stageDir
  try {
    & npm install --omit=dev --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) {
      Fail "npm install failed with exit code $LASTEXITCODE."
    }
  } finally {
    Pop-Location
  }
  Write-Ok "Runtime dependencies installed"

  # Atomically swap into $InstallDir
  $parentDir = Split-Path -Parent $InstallDir
  if ($parentDir -and -not (Test-Path $parentDir)) {
    New-Item -ItemType Directory -Path $parentDir -Force | Out-Null
  }

  $backupDir = "$InstallDir.bak.$([System.Guid]::NewGuid().ToString('N').Substring(0,8))"
  if (Test-Path $InstallDir) {
    Move-Item -Path $InstallDir -Destination $backupDir -Force
  }
  try {
    Move-Item -Path $stageDir -Destination $InstallDir -Force
    if (Test-Path $backupDir) {
      Remove-Item -Path $backupDir -Recurse -Force -ErrorAction SilentlyContinue
    }
  } catch {
    if (Test-Path $backupDir) {
      Move-Item -Path $backupDir -Destination $InstallDir -Force
    }
    Fail "Failed to install HauntView into $InstallDir: $($_.Exception.Message)"
  }

  # Install Playwright Chromium (best-effort)
  if ($NoBrowsers) {
    Write-Warn "Skipping Playwright browser installation."
  } else {
    Write-Info "Ensuring Playwright Chromium browser is installed..."
    $pwBin = Join-Path $InstallDir 'node_modules\.bin\playwright.cmd'
    if (Test-Path $pwBin) {
      & $pwBin install chromium
      if ($LASTEXITCODE -eq 0) {
        Write-Ok "Playwright Chromium ready"
      } else {
        Write-Warn "Playwright Chromium install was deferred; run 'haunt doctor' later."
      }
    }
  }

  # Create .cmd and .ps1 shims for both `haunt` and `hauntview`
  if (-not (Test-Path $BinDir)) {
    New-Item -ItemType Directory -Path $BinDir -Force | Out-Null
  }

  $cliEntry = Join-Path $InstallDir 'dist\cli.js'
  foreach ($cmdName in @('haunt', 'hauntview')) {
    $cmdShim = "@echo off`r`nnode `"$cliEntry`" %*`r`n"
    Set-Content -Path (Join-Path $BinDir "$cmdName.cmd") -Value $cmdShim -Encoding ASCII -NoNewline

    $psShim = "& node `"$cliEntry`" @args`r`nexit `$LASTEXITCODE`r`n"
    Set-Content -Path (Join-Path $BinDir "$cmdName.ps1") -Value $psShim -Encoding UTF8 -NoNewline
  }
  Write-Ok "Installed shims in $BinDir (haunt, hauntview)"

  if (-not $NoModifyPath) {
    Add-ToUserPath -Dir $BinDir
  } else {
    Write-Warn "Skipped PATH modification. Add $BinDir to your PATH manually."
  }

  $installedVer = (& (Join-Path $BinDir 'haunt.cmd') --version 2>$null)
  if (-not $installedVer) { $installedVer = $tag }
  $installedVer = ($installedVer.Trim() -replace '^v', '')

  Write-Host ""
  Write-Host "[OK] HauntView v$installedVer installed successfully!" -ForegroundColor Green
  Write-Host ""
  Write-Host "  Next steps:"
  Write-Host "    haunt doctor               Verify Node, browsers, and hardware limits"
  Write-Host "    haunt setup                Configure default formats and concurrency"
  Write-Host "    haunt https://example.com  Run resilience rites against a site"
  Write-Host ""
  Write-Host "  Install the HauntView AI agent skill (Kiro, Claude Code, Cursor, Codex, etc.):"
  Write-Host "    npx skills add $Repo"
  Write-Host ""
} finally {
  if (Test-Path $tempDir) {
    Remove-Item -Path $tempDir -Recurse -Force -ErrorAction SilentlyContinue
  }
}
