#!/usr/bin/env node
/**
 * src/cli/index.ts
 *
 * HauntView Command Line Interface entry point.
 */

import { Command } from 'commander';
import { VERSION } from '../version';
import { runHaunt } from './runner';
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

program.parseAsync(process.argv).catch((err) => {
  console.error(`\n✗ [haunt] Fatal error: ${(err as Error).message}\n`);
  process.exit(1);
});
