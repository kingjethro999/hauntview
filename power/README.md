# HauntView — Kiro Power

Installable capability for Kiro to run 36 website resilience, accessibility, failure-mode, and multi-browser compatibility profiles, multi-page site crawls (`crawl-site`), and interactive stateful browser sessions (`sneak-*`) directly from conversational prompts.

## Installation

### Method 1: Install as a Kiro Power

1. Open Kiro IDE → **Powers** → **Add Custom Power**
2. Choose **Import power from GitHub** and paste: `https://github.com/kingjethro999/hauntview`
3. Once imported, simply ask Kiro in chat:
   > "Test my site on mobile and check for broken links on http://localhost:3000"

### Method 2: Configure Workspace MCP

Add the server entry to `.kiro/settings/mcp.json`:

```json
{
  "mcpServers": {
    "hauntview": {
      "type": "stdio",
      "command": "pnpm",
      "args": ["mcp"]
    }
  }
}
```

### Method 3: Official CLI (`haunt`)

Install from GitHub Releases via the hosted installer and run tests directly in your terminal or CI/CD pipelines:

```bash
# macOS / Linux / WSL
curl -fsSL https://hauntview.onrender.com/install.sh | sh

# Windows (PowerShell)
# irm https://hauntview.onrender.com/install.ps1 | iex

haunt http://localhost:3000
haunt crawl http://localhost:3000 --max-pages 10
haunt sneak http://localhost:3000 --step "click:#submit" --audit
```

### Method 4: Install as an AI Agent Skill (`npx skills`)

```bash
npx skills add kingjethro999/hauntview
```

### Method 5: Local Web Dashboard

Run the web dashboard locally:

```bash
pnpm install
pnpm dev
```

Visit [http://localhost:3000](http://localhost:3000) to use the Victorian Parlour interface.
