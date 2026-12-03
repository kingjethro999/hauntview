/**
 * Tests for hosted CLI installer endpoints, self-update semver comparison,
 * and the Agent Skills package under skills/hauntview/.
 */

import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from '@jest/globals';
import { buildInstallerResponse, detectInstallerKind } from '../lib/server/install-scripts';
import { compareSemver } from '../cli/self-update';

const ROOT = process.cwd();

describe('Hosted CLI installer script delivery', () => {
  test('detects PowerShell user agents and serves ps1', () => {
    const req1 = new Request('https://hauntview.onrender.com/install', {
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1',
      },
    });
    expect(detectInstallerKind(req1)).toBe('ps1');

    const req2 = new Request('https://hauntview.onrender.com/install', {
      headers: { 'user-agent': 'PowerShell/7.4.6' },
    });
    expect(detectInstallerKind(req2)).toBe('ps1');
  });

  test('detects curl / Unix user agents and serves sh', () => {
    const req = new Request('https://hauntview.onrender.com/install', {
      headers: { 'user-agent': 'curl/8.7.1' },
    });
    expect(detectInstallerKind(req)).toBe('sh');
  });

  test('honors explicit shell/os query overrides', () => {
    const psReq = new Request('https://hauntview.onrender.com/install?shell=ps1', {
      headers: { 'user-agent': 'curl/8.7.1' },
    });
    expect(detectInstallerKind(psReq)).toBe('ps1');

    const winReq = new Request('https://hauntview.onrender.com/install?os=windows', {
      headers: { 'user-agent': 'curl/8.7.1' },
    });
    expect(detectInstallerKind(winReq)).toBe('ps1');

    const shReq = new Request('https://hauntview.onrender.com/install?shell=sh', {
      headers: { 'user-agent': 'PowerShell/7.4.6' },
    });
    expect(detectInstallerKind(shReq)).toBe('sh');
  });

  test('serves install.sh with text/plain content type and POSIX shebang', async () => {
    const res = buildInstallerResponse('sh', ROOT);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/plain');
    expect(res.headers.get('content-disposition')).toContain('install.sh');
    const body = await res.text();
    expect(body.startsWith('#!/bin/sh')).toBe(true);
    expect(body).toContain('kingjethro999/hauntview');
    expect(body).toContain('hauntview-cli-');
  });

  test('serves install.ps1 with text/plain content type and PowerShell cmdlets', async () => {
    const res = buildInstallerResponse('ps1', ROOT);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/plain');
    expect(res.headers.get('content-disposition')).toContain('install.ps1');
    const body = await res.text();
    expect(body).toContain('[CmdletBinding()]');
    expect(body).toContain('kingjethro999/hauntview');
    expect(body).toContain('Expand-Archive');
  });
});

describe('Self-update semver comparison', () => {
  test('compares semver strings with and without v prefix', () => {
    expect(compareSemver('0.3.2', '0.3.1')).toBeGreaterThan(0);
    expect(compareSemver('v1.0.0', '0.99.9')).toBeGreaterThan(0);
    expect(compareSemver('v0.3.1', '0.3.1')).toBe(0);
    expect(compareSemver('0.1.9', '0.3.1')).toBeLessThan(0);
  });
});

describe('HauntView Agent Skill package (npx skills add)', () => {
  test('skills/hauntview/SKILL.md has valid frontmatter and referenced docs', () => {
    const skillPath = path.join(ROOT, 'skills', 'hauntview', 'SKILL.md');
    expect(fs.existsSync(skillPath)).toBe(true);
    const content = fs.readFileSync(skillPath, 'utf8');

    expect(content.startsWith('---\n')).toBe(true);
    expect(content).toMatch(/^name:\s+hauntview$/m);
    expect(content).toMatch(/^description:\s+.+/m);
    expect(content).toContain('npx skills add kingjethro999/hauntview');
    expect(content).toContain('https://hauntview.onrender.com/install.sh');
    expect(content).toContain('https://hauntview.onrender.com/install.ps1');

    expect(fs.existsSync(path.join(ROOT, 'skills', 'hauntview', 'references', 'profiles.md'))).toBe(
      true
    );
    expect(
      fs.existsSync(path.join(ROOT, 'skills', 'hauntview', 'references', 'cli-and-mcp.md'))
    ).toBe(true);
  });

  test('root plugin.json and mcp.json are valid Agent Plugins / Kiro Power manifests', () => {
    const pluginPath = path.join(ROOT, 'plugin.json');
    const mcpPath = path.join(ROOT, 'mcp.json');
    expect(fs.existsSync(pluginPath)).toBe(true);
    expect(fs.existsSync(mcpPath)).toBe(true);

    const plugin = JSON.parse(fs.readFileSync(pluginPath, 'utf8'));
    expect(plugin.$schema).toBe('https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
    expect(plugin.name).toBe('hauntview');
    expect(Array.isArray(plugin.keywords)).toBe(true);

    const mcp = JSON.parse(fs.readFileSync(mcpPath, 'utf8'));
    expect(mcp.$schema).toBe('https://agent-plugins.org/schemas/1.0.0/mcp.schema.json');
    expect(mcp.mcpServers.hauntview).toEqual({
      type: 'streamable-http',
      url: 'https://hauntview.onrender.com/api/mcp',
    });
  });
});
