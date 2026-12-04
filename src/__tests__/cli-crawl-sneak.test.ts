import { execFileSync } from 'node:child_process';
import * as path from 'node:path';
import { resolveCrawlProfiles } from '../cli/crawl-runner';
import { parseInlineSneakStep, parseViewportOption } from '../cli/sneak-runner';

const ROOT_DIR = path.resolve(__dirname, '../..');
const CLI_BIN = path.join(ROOT_DIR, 'dist', 'cli.js');

describe('haunt crawl & sneak CLI helpers', () => {
  it('expands crawl profile lists and tag groups cleanly', () => {
    expect(resolveCrawlProfiles('desktop,browsers,desktop')).toEqual([
      'desktop',
      'browser-webkit',
      'browser-firefox',
      'browser-edge',
      'browser-legacy',
      'browser-mobile-safari',
      'browser-dark-mode',
      'browser-forced-colors',
      'browser-zoom-reflow',
      'browser-privacy-strict',
      'browser-print',
    ]);
    expect(resolveCrawlProfiles('')).toBeUndefined();
  });

  it('parses all inline sneak step expressions deterministically', () => {
    expect(parseInlineSneakStep('goto:https://example.com/login')).toEqual({
      type: 'goto',
      url: 'https://example.com/login',
    });
    expect(parseInlineSneakStep('click:#submit')).toEqual({
      type: 'click',
      selector: '#submit',
    });
    expect(parseInlineSneakStep('fill:#email=user@example.com')).toEqual({
      type: 'fill',
      selector: '#email',
      value: 'user@example.com',
    });
    expect(parseInlineSneakStep('type:#otp=123456')).toEqual({
      type: 'type',
      selector: '#otp',
      text: '123456',
    });
    expect(parseInlineSneakStep('press:Enter')).toEqual({ type: 'press', key: 'Enter' });
    expect(parseInlineSneakStep('press:#otp:Enter')).toEqual({
      type: 'press',
      selector: '#otp',
      key: 'Enter',
    });
    expect(parseInlineSneakStep('select:#country=NG')).toEqual({
      type: 'select',
      selector: '#country',
      values: 'NG',
    });
    expect(parseInlineSneakStep('hover:.menu-trigger')).toEqual({
      type: 'hover',
      selector: '.menu-trigger',
    });
    expect(parseInlineSneakStep('scroll:bottom')).toEqual({
      type: 'scroll',
      direction: 'bottom',
    });
    expect(parseInlineSneakStep('scroll:#pricing')).toEqual({
      type: 'scroll',
      selector: '#pricing',
    });
    expect(parseInlineSneakStep('wait:350')).toEqual({ type: 'wait', ms: 350 });
    expect(parseInlineSneakStep('wait:#toast')).toEqual({ type: 'wait', selector: '#toast' });
    expect(parseInlineSneakStep('assert:visible:#done')).toEqual({
      type: 'assert',
      assertion: 'visible',
      selector: '#done',
    });
    expect(parseInlineSneakStep('assert:hidden:#spinner')).toEqual({
      type: 'assert',
      assertion: 'hidden',
      selector: '#spinner',
    });
    expect(parseInlineSneakStep('assert:text:#msg=Order complete')).toEqual({
      type: 'assert',
      assertion: 'textContains',
      selector: '#msg',
      expected: 'Order complete',
    });
    expect(parseInlineSneakStep('assert:url:/checkout')).toEqual({
      type: 'assert',
      assertion: 'urlMatches',
      expected: '/checkout',
    });
    expect(parseInlineSneakStep('assert:no-console-errors')).toEqual({
      type: 'assert',
      assertion: 'noConsoleErrors',
    });
    expect(parseInlineSneakStep('assert:no-failed-requests')).toEqual({
      type: 'assert',
      assertion: 'noFailedRequests',
    });
    expect(parseInlineSneakStep('screenshot:checkout-end')).toEqual({
      type: 'screenshot',
      label: 'checkout-end',
    });
    expect(parseInlineSneakStep('snapshot')).toEqual({
      type: 'snapshot',
      includeText: true,
    });
  });

  it('rejects malformed sneak steps and viewports', () => {
    expect(() => parseInlineSneakStep('')).toThrow();
    expect(() => parseInlineSneakStep('fill:#email')).toThrow(/Invalid fill syntax/);
    expect(() => parseInlineSneakStep('teleport:#moon')).toThrow(/Unknown sneak step verb/);
    expect(parseViewportOption('390x844')).toEqual({ width: 390, height: 844 });
    expect(() => parseViewportOption('wide')).toThrow(/Invalid viewport/);
  });

  it('exposes crawl/prowl and sneak subcommands and flags in dist/cli.js help output', () => {
    const rootHelp = execFileSync(process.execPath, [CLI_BIN, '--help'], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
    });
    expect(rootHelp).toContain('crawl');
    expect(rootHelp).toContain('sneak');

    const crawlHelp = execFileSync(process.execPath, [CLI_BIN, 'crawl', '--help'], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
    });
    expect(crawlHelp).toContain('--max-pages');
    expect(crawlHelp).toContain('--max-depth');
    expect(crawlHelp).toContain('--fail-on');

    const sneakHelp = execFileSync(process.execPath, [CLI_BIN, 'sneak', '--help'], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
    });
    expect(sneakHelp).toContain('--step');
    expect(sneakHelp).toContain('--script');
    expect(sneakHelp).toContain('--audit');
    expect(sneakHelp).toContain('--inspect');
  });
});
