/**
 * Target URL Safety and SSRF Prevention Layer
 * Validates external and local target URLs before Playwright navigation.
 */

import dns from 'node:dns/promises';
import ipaddr from 'ipaddr.js';
import { z } from 'zod';

export type DnsLookupFn = (hostname: string) => Promise<Array<{ address: string }>>;

export interface UrlSafetyOptions {
  allowLocal?: boolean;
  dnsLookup?: DnsLookupFn;
}

export interface UrlValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  error?: string;
}

export const TargetUrlSchema = z
  .string()
  .min(1, 'Target URL is required')
  .max(2048, 'URL exceeds maximum length of 2048 characters')
  .refine(
    (val) => {
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Only http:// and https:// protocols are supported' }
  )
  .refine(
    (val) => {
      try {
        const parsed = new URL(val);
        return !parsed.username && !parsed.password;
      } catch {
        return false;
      }
    },
    { message: 'URLs containing embedded credentials are not allowed' }
  );

/**
 * Checks if a parsed IP address is safe to contact.
 *
 * Rules (§4.7):
 * - Cloud metadata 169.254.169.254 is ALWAYS blocked regardless of any env or option.
 * - link-local (169.254.x.x), multicast, broadcast, unspecified, and carrierGradeNat
 *   are always blocked.
 * - Loopback (127.x / ::1) is allowed only when allowLocal === true.
 * - Private ranges (RFC 1918: 10.x, 172.16-31.x, 192.168.x) and unique-local IPv6
 *   (fc00::/7) are allowed only when HAUNT_ALLOW_PRIVATE=1 is set in the environment.
 * - All other addresses (public internet) are allowed.
 */
export function isSafeIp(ipString: string, allowLocal = true): boolean {
  if (!ipaddr.isValid(ipString)) {
    return false;
  }

  // Cloud metadata endpoint — unconditionally blocked (§4.7).
  if (ipString === '169.254.169.254') {
    return false;
  }

  const parsed = ipaddr.parse(ipString);

  // Unwrap IPv4-mapped IPv6 addresses (e.g. ::ffff:169.254.169.254, ::ffff:127.0.0.1)
  // because ipaddr.js classifies their range as 'ipv4Mapped' rather than the underlying IPv4 range.
  if (parsed.kind() === 'ipv6') {
    const ipv6 = parsed as ipaddr.IPv6;
    if (ipv6.isIPv4MappedAddress()) {
      return isSafeIp(ipv6.toIPv4Address().toString(), allowLocal);
    }
  }

  const range = parsed.range();

  // Always-blocked ranges regardless of any option or env variable.
  const alwaysBlockedRanges = [
    'linkLocal', // covers 169.254.0.0/16 (including cloud metadata)
    'multicast',
    'broadcast',
    'carrierGradeNat',
    'unspecified',
  ];

  if (alwaysBlockedRanges.includes(range)) {
    return false;
  }

  // Unique-local IPv6 (fc00::/7) — treat same as private (§4.7).
  if (parsed.kind() === 'ipv6') {
    const ipv6 = parsed as ipaddr.IPv6;
    // The first byte in fc00::/7 has the top 7 bits set to 1111110x.
    const firstByte = ipv6.parts[0] >> 8; // high byte of first 16-bit part
    const isUniqueLocal = (firstByte & 0xfe) === 0xfc;
    if (isUniqueLocal) {
      return process.env.HAUNT_ALLOW_PRIVATE === '1';
    }
  }

  // Loopback: 127.0.0.0/8 or ::1 — controlled by allowLocal.
  if (range === 'loopback') {
    return allowLocal;
  }

  // Private ranges (RFC 1918): 10.x, 172.16-31.x, 192.168.x — requires env gate.
  if (range === 'private') {
    return process.env.HAUNT_ALLOW_PRIVATE === '1';
  }

  // Public internet address — safe.
  return true;
}

/**
 * Validates target URL against safety policies.
 */
export function validateTargetUrl(
  input: string,
  options: UrlSafetyOptions = { allowLocal: true }
): UrlValidationResult {
  const allowLocal = options.allowLocal ?? true;

  // Schema validation
  const parsedZod = TargetUrlSchema.safeParse(input.trim());
  if (!parsedZod.success) {
    return {
      valid: false,
      error: parsedZod.error.issues[0]?.message || 'Invalid URL format',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(input.trim());
  } catch {
    return { valid: false, error: 'Could not parse URL' };
  }

  const hostname = parsed.hostname.toLowerCase();
  const rawHost =
    hostname.startsWith('[') && hostname.endsWith(']') ? hostname.slice(1, -1) : hostname;

  // Check for localhost or local domains
  const isLocalHostName =
    rawHost === 'localhost' ||
    rawHost.endsWith('.localhost') ||
    rawHost.endsWith('.local') ||
    rawHost.endsWith('.test');

  if (isLocalHostName) {
    if (!allowLocal) {
      return { valid: false, error: 'Localhost destinations are not allowed in this mode' };
    }
    return { valid: true, normalizedUrl: parsed.toString() };
  }

  // If hostname is an IP address (including bracketed IPv6 like [::1]), validate with ipaddr.js
  if (ipaddr.isValid(rawHost)) {
    if (!isSafeIp(rawHost, allowLocal)) {
      return {
        valid: false,
        error: `IP address ${rawHost} is blocked for safety reasons`,
      };
    }
  }

  return { valid: true, normalizedUrl: parsed.toString() };
}

/**
 * Async SSRF guard that resolves DNS A/AAAA records and verifies every resolved
 * IP address against `isSafeIp`, closing DNS rebinding and nip.io-style bypasses.
 */
export async function validateTargetUrlWithDns(
  input: string,
  options: UrlSafetyOptions = { allowLocal: true }
): Promise<UrlValidationResult> {
  const lexical = validateTargetUrl(input, options);
  if (!lexical.valid) {
    return lexical;
  }

  const allowLocal = options.allowLocal ?? true;
  const parsed = new URL(lexical.normalizedUrl || input.trim());
  const hostname = parsed.hostname.toLowerCase();
  const rawHost =
    hostname.startsWith('[') && hostname.endsWith(']') ? hostname.slice(1, -1) : hostname;

  const isLocalHostName =
    rawHost === 'localhost' ||
    rawHost.endsWith('.localhost') ||
    rawHost.endsWith('.local') ||
    rawHost.endsWith('.test');

  if (isLocalHostName || ipaddr.isValid(rawHost)) {
    return lexical;
  }

  const lookup: DnsLookupFn = options.dnsLookup ?? ((h) => dns.lookup(h, { all: true }));
  let records: Array<{ address: string }>;
  try {
    records = await lookup(rawHost);
  } catch {
    return { valid: false, error: `Could not resolve hostname ${rawHost}` };
  }

  if (!records || records.length === 0) {
    return { valid: false, error: `Could not resolve hostname ${rawHost}` };
  }

  for (const record of records) {
    if (!isSafeIp(record.address, allowLocal)) {
      return {
        valid: false,
        error: `Hostname ${rawHost} resolved to blocked IP address ${record.address}`,
      };
    }
  }

  return lexical;
}
