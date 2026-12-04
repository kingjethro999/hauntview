#!/usr/bin/env node
/**
 * src/cli/index.ts
 *
 * HauntView Command Line Interface entry point.
 */

import { Command } from 'commander';
import { VERSION } from '../version';
import { runHaunt } from './runner';
import { runCrawl } from './crawl-runner';
import { runSneak } from './sneak-runner';
import { runSetup } from './setup';
import { runDoctor } from './doctor';
import { runSelfUpdate } from './self-update';
import { registerProfileOptions, resolveProfilesFromCliOptions } from './profile-flags';

const program = new Command();

program
  .name('haunt')
  .description(
    'HauntView — Local-first website resilience, accessibility, and failure-mode testing engine'
  )
  .version(VERSION, '-v, --version', 'Output current HauntView version');

// Register direct profile flags and category tags (--mobile, --desktop, --a11y, --tag, etc.)
registerProfileOptions(program);

// Default run command: haunt <url>
program
  .argument('[url]', 'Target website URL to test (e.g. http://localhost:3000, https://example.com)')
  .option('-o, --output <formats>', 'Output formats (comma-separated: zip, html, md, json, sarif)')
  .option(
    '-d, --out-dir <path>',
    'Export destination directory (defaults to current directory or saved setting)'
  )
  .option(
    '-p, --profiles <ids>',
    'Comma-separated profile IDs to execute (default: all optimal profiles)'
  )
  .option('-c, --concurrency', 'Enable concurrent profile execution')
  .option('--no-concurrency', 'Force sequential profile execution')
  .option('-a, --concurrency-amount <n>', 'Maximum profiles running simultaneously (default: 2)')
  .option('--fail-on <level>', 'Quality gate severity threshold (error, warning, info, none)')
  .option('--max-errors <n>', 'Maximum allowed error findings before failing exit code')
  .option('--max-warnings <n>', 'Maximum allowed warning findings before failing exit code')
  .option('--min-score <n>', 'Minimum required Resilience Score (0-100)')
  .option('--retries <n>', 'Retry transient profile failures up to N times')
  .option('--config <path>', 'Path to hauntview.config.json or .hauntviewrc.json')
  .option('-i, --interactive', 'Prompt for output formats interactively')
  .option('-y, --yes', 'Non-interactive mode, skip prompts and use saved defaults')
  .action(async (url, options) => {
    if (!url) {
      program.help();
      return;
    }

    // Safety fallback: if invoked as root argument with a subcommand keyword
    if (url === 'self-update' || url === 'update' || url === 'upgrade') {
      await runSelfUpdate();
      return;
    }
    if (url === 'doctor') {
      runDoctor();
      return;
    }
    if (url === 'setup') {
      await runSetup(options);
      return;
    }

    const resolvedProfiles = resolveProfilesFromCliOptions(options);
    const runOptions = {
      ...options,
      profiles: resolvedProfiles,
    };

    await runHaunt(url, runOptions);
  });

// Setup command: haunt setup
program
  .command('setup')
  .description(
    'Interactive setup wizard to configure global defaults (export formats, destination, concurrency)'
  )
  .option('--show', 'Display current saved configuration without prompting')
  .option('--reset', 'Reset configuration to factory defaults')
  .action(async (options) => {
    await runSetup(options);
  });

// Doctor command: haunt doctor
program
  .command('doctor')
  .description(
    'Verify system environment, hardware capability heuristics, and Playwright browser installations'
  )
  .action(() => {
    runDoctor();
  });

// Self-update command: haunt self-update
program
  .command('self-update')
  .alias('update')
  .alias('upgrade')
  .description('Update HauntView to the latest GitHub Release')
  .action(async () => {
    await runSelfUpdate();
  });

// Crawl command: haunt crawl <url> (alias: prowl)
program
  .command('crawl <url>')
  .alias('prowl')
  .description(
    'Multi-page same-origin site crawler ("The Prowl") with site-wide resilience scoring'
  )
  .option('--max-pages <n>', 'Maximum pages to crawl (1-50, default: 10)')
  .option('--max-depth <n>', 'Maximum link depth from seed URL (0-5, default: 2)')
  .option(
    '--profiles <list>',
    'Comma-separated profile IDs or tag group names (e.g. a11y,browsers)'
  )
  .option('--include <patterns...>', 'Include only URLs matching regex/substring patterns')
  .option('--exclude <patterns...>', 'Exclude URLs matching regex/substring patterns')
  .option('--concurrency <n>', 'Profiles executed concurrently per page (default: 1)')
  .option(
    '--fail-on <level>',
    'Fail CI quality gate on severity threshold (error|warning|info|none)'
  )
  .option('--min-score <n>', 'Minimum required site resilience score (0-100)')
  .option('-o, --out <path>', 'Write crawl report to file (.json or .md)')
  .option('--json', 'Emit JSON crawl report to stdout')
  .action(async (url, options) => {
    await runCrawl(url, options);
  });

// Sneak command: haunt sneak <url>
program
  .command('sneak <url>')
  .description(
    'Stateful interactive browser session runner ("The Sneak") with live console/network deltas, assertions, and DOM audit'
  )
  .option(
    '--step <expr>',
    'Repeatable inline step (e.g. "fill:#email=a@b.com", "click:#submit", "assert:visible:#ok")',
    (val: string, prev: string[] = []) => prev.concat([val]),
    [] as string[]
  )
  .option('--script <file>', 'Path to a JSON array/object of SneakAction steps')
  .option('--browser <engine>', 'Browser engine (chromium|webkit|firefox|edge)', 'chromium')
  .option('--viewport <WxH>', 'Viewport size such as 390x844 or 1280x800')
  .option('--dark', 'Emulate prefers-color-scheme: dark')
  .option('--reduced-motion', 'Emulate prefers-reduced-motion: reduce')
  .option('--inspect', 'Output live DOM snapshot after steps')
  .option(
    '--audit',
    'Audit current interacted DOM for live console, network, a11y & overflow issues'
  )
  .option('--no-stop-on-failure', 'Continue remaining steps even after a failed assertion')
  .option('--json', 'Emit full structured JSON session feedback to stdout')
  .action(async (url, options) => {
    await runSneak(url, options);
  });

program.parseAsync(process.argv).catch((err) => {
  console.error(`\n✗ [haunt] Fatal error: ${(err as Error).message}\n`);
  process.exit(1);
});
