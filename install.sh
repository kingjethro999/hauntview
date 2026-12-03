#!/bin/sh
# HauntView CLI Installer (macOS / Linux / WSL)
#
# Usage:
#   curl -fsSL https://hauntview.onrender.com/install.sh | sh
#   curl -fsSL https://hauntview.onrender.com/install | sh
#
# Pin a specific release:
#   HAUNTVIEW_VERSION=v0.3.2 curl -fsSL https://hauntview.onrender.com/install.sh | sh
#
# Optional environment variables:
#   HAUNTVIEW_VERSION          Release tag to install (default: latest)
#   HAUNTVIEW_INSTALL_DIR      Install location (default: ~/.hauntview/cli)
#   HAUNTVIEW_BIN_DIR          Directory for `haunt` / `hauntview` shims (default: ~/.local/bin)
#   HAUNTVIEW_REPO             GitHub repo slug (default: kingjethro999/hauntview)
#   HAUNTVIEW_NO_MODIFY_PATH   Set to 1 to skip editing shell rc files
#   SKIP_PLAYWRIGHT_INSTALL    Set to 1 to skip installing Playwright Chromium

set -eu

REPO="${HAUNTVIEW_REPO:-kingjethro999/hauntview}"
INSTALL_DIR="${HAUNTVIEW_INSTALL_DIR:-$HOME/.hauntview/cli}"
BIN_DIR="${HAUNTVIEW_BIN_DIR:-$HOME/.local/bin}"
REQUESTED_VERSION="${HAUNTVIEW_VERSION:-}"
NO_MODIFY_PATH="${HAUNTVIEW_NO_MODIFY_PATH:-0}"
SKIP_BROWSERS="${SKIP_PLAYWRIGHT_INSTALL:-0}"
MIN_NODE_MAJOR=22
MIN_NODE_MINOR=12

# Parse optional CLI arguments (e.g. curl ... | sh -s -- --version v0.3.2 --no-browsers)
while [ "$#" -gt 0 ]; do
  case "$1" in
    -v|--version)
      shift
      if [ "$#" -eq 0 ]; then
        printf 'Error: --version requires a value (e.g. v0.3.2)\n' >&2
        exit 1
      fi
      REQUESTED_VERSION="$1"
      ;;
    --no-browsers|--skip-browsers)
      SKIP_BROWSERS=1
      ;;
    --no-modify-path)
      NO_MODIFY_PATH=1
      ;;
    --dir|--install-dir)
      shift
      INSTALL_DIR="$1"
      ;;
    --bin-dir)
      shift
      BIN_DIR="$1"
      ;;
    -h|--help)
      cat <<'EOF'
HauntView CLI Installer (macOS / Linux / WSL)

Usage:
  curl -fsSL https://hauntview.onrender.com/install.sh | sh
  curl -fsSL https://hauntview.onrender.com/install.sh | sh -s -- [options]

Options:
  -v, --version <tag>   Install a specific release tag (e.g. v0.3.2)
  --dir <path>          Install directory (default: ~/.hauntview/cli)
  --bin-dir <path>      Shim binary directory (default: ~/.local/bin)
  --no-browsers         Skip automatic Playwright Chromium installation
  --no-modify-path      Do not modify shell profile files (~/.bashrc, ~/.zshrc, etc.)
  -h, --help            Show this help message
EOF
      exit 0
      ;;
    *)
      printf 'Unknown option: %s\n' "$1" >&2
      exit 1
      ;;
  esac
  shift
done

# Color helpers (only when stdout is a TTY)
if [ -t 1 ] && [ -z "${NO_COLOR:-}" ]; then
  BOLD=$(printf '\033[1m')
  DIM=$(printf '\033[2m')
  GREEN=$(printf '\033[32m')
  YELLOW=$(printf '\033[33m')
  RED=$(printf '\033[31m')
  ORANGE=$(printf '\033[38;5;208m')
  RESET=$(printf '\033[0m')
else
  BOLD=""
  DIM=""
  GREEN=""
  YELLOW=""
  RED=""
  ORANGE=""
  RESET=""
fi

info()  { printf '%s==>%s %s\n' "$ORANGE" "$RESET" "$1"; }
ok()    { printf '%s✓%s %s\n' "$GREEN" "$RESET" "$1"; }
warn()  { printf '%s!%s %s\n' "$YELLOW" "$RESET" "$1" >&2; }
fail()  { printf '%s✗%s %s\n' "$RED" "$RESET" "$1" >&2; exit 1; }

need_cmd() {
  command -v "$1" >/dev/null 2>&1
}

download_file() {
  url="$1"
  dest="$2"
  if need_cmd curl; then
    curl -fsSL --retry 3 --retry-delay 1 "$url" -o "$dest"
  elif need_cmd wget; then
    wget -qO "$dest" "$url"
  else
    fail "Either 'curl' or 'wget' is required to download HauntView."
  fi
}

check_node() {
  if ! need_cmd node; then
    fail "Node.js >= ${MIN_NODE_MAJOR}.${MIN_NODE_MINOR} is required, but 'node' was not found.
    Install Node.js 22 LTS from https://nodejs.org or via nvm/fnm, then re-run this installer."
  fi

  node_ver=$(node -v 2>/dev/null | sed 's/^v//')
  node_major=$(printf '%s' "$node_ver" | cut -d. -f1)
  node_minor=$(printf '%s' "$node_ver" | cut -d. -f2)

  if [ -z "$node_major" ] || [ "$node_major" -lt "$MIN_NODE_MAJOR" ] || \
     { [ "$node_major" -eq "$MIN_NODE_MAJOR" ] && [ "${node_minor:-0}" -lt "$MIN_NODE_MINOR" ]; }; then
    fail "Node.js >= ${MIN_NODE_MAJOR}.${MIN_NODE_MINOR}.0 is required (found v${node_ver}).
    Please upgrade Node.js (e.g. 'nvm install 22' or https://nodejs.org) and re-run."
  fi

  if ! need_cmd npm; then
    fail "'npm' is required to install HauntView CLI runtime dependencies (it normally ships with Node.js)."
  fi

  if ! need_cmd tar; then
    fail "'tar' is required to extract the HauntView release archive."
  fi

  ok "Found Node.js v${node_ver} and npm"
}

resolve_version() {
  if [ -n "$REQUESTED_VERSION" ]; then
    case "$REQUESTED_VERSION" in
      v*) printf '%s' "$REQUESTED_VERSION" ;;
      *)  printf 'v%s' "$REQUESTED_VERSION" ;;
    esac
    return
  fi

  # Method 1: Follow GitHub's /releases/latest redirect (avoids unauthenticated API rate limits)
  if need_cmd curl; then
    effective_url=$(curl -fsSLI -o /dev/null -w '%{url_effective}' "https://github.com/${REPO}/releases/latest" 2>/dev/null || true)
    tag=$(printf '%s' "$effective_url" | sed -n 's|.*/releases/tag/\([^/?#]*\).*|\1|p')
    if [ -n "$tag" ]; then
      printf '%s' "$tag"
      return
    fi
  fi

  # Method 2: GitHub Releases API fallback
  api_tmp=$(mktemp)
  if download_file "https://api.github.com/repos/${REPO}/releases/latest" "$api_tmp" 2>/dev/null; then
    tag=$(sed -n 's/.*"tag_name"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$api_tmp" | head -n 1)
    rm -f "$api_tmp"
    if [ -n "$tag" ]; then
      printf '%s' "$tag"
      return
    fi
  else
    rm -f "$api_tmp"
  fi

  fail "Could not determine the latest HauntView release from https://github.com/${REPO}/releases.
    Check your network connection or pin a version with HAUNTVIEW_VERSION=v0.3.2."
}

verify_checksum() {
  archive_path="$1"
  archive_name="$2"
  sums_path="$3"

  expected=$(awk -v target="$archive_name" '$2 == target { print $1; exit }' "$sums_path")
  if [ -z "$expected" ]; then
    warn "No checksum entry found for ${archive_name}; skipping verification."
    return
  fi

  actual=""
  if need_cmd sha256sum; then
    actual=$(sha256sum "$archive_path" | awk '{ print $1 }')
  elif need_cmd shasum; then
    actual=$(shasum -a 256 "$archive_path" | awk '{ print $1 }')
  else
    warn "Neither sha256sum nor shasum found; skipping checksum verification."
    return
  fi

  if [ "$actual" != "$expected" ]; then
    fail "SHA-256 checksum mismatch for ${archive_name}!
    Expected: ${expected}
    Actual:   ${actual}"
  fi
  ok "Verified SHA-256 checksum"
}

add_to_path_rc() {
  rc_file="$1"
  export_line="$2"

  if [ -f "$rc_file" ] && grep -F "$BIN_DIR" "$rc_file" >/dev/null 2>&1; then
    return 1
  fi

  mkdir -p "$(dirname "$rc_file")"
  printf '\n# HauntView CLI\n%s\n' "$export_line" >> "$rc_file"
  return 0
}

ensure_path() {
  case ":$PATH:" in
    *":$BIN_DIR:"*)
      return
      ;;
  esac

  if [ "$NO_MODIFY_PATH" = "1" ]; then
    warn "${BIN_DIR} is not in your PATH. Add it manually:"
    printf '    export PATH="%s:$PATH"\n' "$BIN_DIR"
    return
  fi

  shell_name=$(basename "${SHELL:-sh}")
  updated_rc=""

  case "$shell_name" in
    zsh)
      rc="${ZDOTDIR:-$HOME}/.zshrc"
      if add_to_path_rc "$rc" "export PATH=\"${BIN_DIR}:\$PATH\""; then
        updated_rc="$rc"
      fi
      ;;
    bash)
      if [ -f "$HOME/.bashrc" ]; then
        rc="$HOME/.bashrc"
      else
        rc="$HOME/.bash_profile"
      fi
      if add_to_path_rc "$rc" "export PATH=\"${BIN_DIR}:\$PATH\""; then
        updated_rc="$rc"
      fi
      ;;
    fish)
      rc="${XDG_CONFIG_HOME:-$HOME/.config}/fish/config.fish"
      if add_to_path_rc "$rc" "fish_add_path \"${BIN_DIR}\""; then
        updated_rc="$rc"
      fi
      ;;
    *)
      rc="$HOME/.profile"
      if add_to_path_rc "$rc" "export PATH=\"${BIN_DIR}:\$PATH\""; then
        updated_rc="$rc"
      fi
      ;;
  esac

  if [ -n "$updated_rc" ]; then
    ok "Added ${BIN_DIR} to PATH in ${updated_rc}"
    printf '    %sRun:%s source "%s"  (or open a new terminal)\n' "$DIM" "$RESET" "$updated_rc"
  else
    warn "Add ${BIN_DIR} to your PATH to run 'haunt' directly:"
    printf '    export PATH="%s:$PATH"\n' "$BIN_DIR"
  fi
}

main() {
  printf '\n%sHauntView CLI Installer%s\n' "$BOLD" "$RESET"
  printf '%sSee what breaks before your users do.%s\n\n' "$DIM" "$RESET"

  check_node

  info "Resolving HauntView release from GitHub (${REPO})..."
  TAG=$(resolve_version)
  ok "Target release: ${TAG}"

  ARCHIVE_NAME="hauntview-cli-${TAG}.tar.gz"
  BASE_URL="https://github.com/${REPO}/releases/download/${TAG}"
  ARCHIVE_URL="${BASE_URL}/${ARCHIVE_NAME}"
  SUMS_URL="${BASE_URL}/SHA256SUMS.txt"

  TMP_DIR=$(mktemp -d 2>/dev/null || mktemp -d -t hauntview-install)
  cleanup() {
    rm -rf "$TMP_DIR"
  }
  trap cleanup EXIT INT TERM

  info "Downloading ${ARCHIVE_NAME}..."
  if ! download_file "$ARCHIVE_URL" "${TMP_DIR}/${ARCHIVE_NAME}"; then
    fail "Failed to download ${ARCHIVE_URL}.
    Verify that release ${TAG} exists at https://github.com/${REPO}/releases."
  fi

  if download_file "$SUMS_URL" "${TMP_DIR}/SHA256SUMS.txt" 2>/dev/null; then
    verify_checksum "${TMP_DIR}/${ARCHIVE_NAME}" "$ARCHIVE_NAME" "${TMP_DIR}/SHA256SUMS.txt"
  else
    warn "SHA256SUMS.txt not found for ${TAG}; continuing without checksum verification."
  fi

  info "Extracting release archive..."
  tar -xzf "${TMP_DIR}/${ARCHIVE_NAME}" -C "$TMP_DIR"

  STAGE_DIR="${TMP_DIR}/hauntview-cli"
  if [ ! -f "${STAGE_DIR}/dist/cli.js" ]; then
    fail "Release archive is missing dist/cli.js."
  fi

  info "Installing CLI runtime dependencies..."
  (
    cd "$STAGE_DIR"
    npm install --omit=dev --no-audit --no-fund >/dev/null 2>&1 || \
      npm install --omit=dev --no-audit --no-fund
  )
  ok "Runtime dependencies installed"

  # Atomically replace existing installation
  mkdir -p "$(dirname "$INSTALL_DIR")"
  BACKUP_DIR="${INSTALL_DIR}.bak.$$"
  if [ -d "$INSTALL_DIR" ]; then
    mv "$INSTALL_DIR" "$BACKUP_DIR"
  fi
  if ! mv "$STAGE_DIR" "$INSTALL_DIR"; then
    if [ -d "$BACKUP_DIR" ]; then
      mv "$BACKUP_DIR" "$INSTALL_DIR"
    fi
    fail "Failed to move HauntView into ${INSTALL_DIR}."
  fi
  rm -rf "$BACKUP_DIR"

  # Install Playwright Chromium (best-effort)
  if [ "$SKIP_BROWSERS" = "1" ]; then
    warn "Skipping Playwright browser installation (SKIP_PLAYWRIGHT_INSTALL=1)."
  else
    info "Ensuring Playwright Chromium browser is installed..."
    if "${INSTALL_DIR}/node_modules/.bin/playwright" install chromium; then
      ok "Playwright Chromium ready"
    else
      warn "Playwright Chromium install was deferred; run 'haunt doctor' or 'npx playwright install chromium' later."
    fi
  fi

  # Write executable shims for both `haunt` and `hauntview`
  mkdir -p "$BIN_DIR"
  for cmd_name in haunt hauntview; do
    shim="${BIN_DIR}/${cmd_name}"
    cat > "$shim" <<EOF
#!/bin/sh
exec node "${INSTALL_DIR}/dist/cli.js" "\$@"
EOF
    chmod 755 "$shim"
  done
  ok "Installed shims: ${BIN_DIR}/haunt and ${BIN_DIR}/hauntview"

  ensure_path

  INSTALLED_VER=$("${BIN_DIR}/haunt" --version 2>/dev/null || printf '%s' "$TAG")
  printf '\n%s✓ HauntView v%s installed successfully!%s\n\n' "$GREEN$BOLD" "${INSTALLED_VER#v}" "$RESET"
  printf '  Next steps:\n'
  printf '    haunt doctor               Verify Node, browsers, and hardware limits\n'
  printf '    haunt setup                Configure default formats and concurrency\n'
  printf '    haunt https://example.com  Run resilience rites against a site\n\n'
  printf '  Install the HauntView AI agent skill (Kiro, Claude Code, Cursor, Codex, etc.):\n'
  printf '    npx skills add %s\n\n' "$REPO"
}

main
