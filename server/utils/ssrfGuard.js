import net from 'node:net';
import dns from 'node:dns/promises';

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  'metadata.google.internal',
  'metadata',
  '169.254.169.254',
]);

const BLOCKED_HOSTNAME_SUFFIXES = [
  '.localhost',
  '.local',
  '.internal',
  '.localdomain',
  '.home.arpa',
];

function ipv4ToInt(ip) {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) {
    return null;
  }
  return ((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3];
}

function inCidr4(ipInt, networkStr, prefix) {
  const netInt = ipv4ToInt(networkStr);
  if (ipInt === null || netInt === null) return false;
  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  return (ipInt & mask) === (netInt & mask);
}

export function isBlockedIpv4(ip) {
  const ipInt = ipv4ToInt(ip);
  if (ipInt === null) return true;

  const blockedRanges = [
    ['0.0.0.0', 8],          // "This" network / unspecified
    ['10.0.0.0', 8],         // Private RFC1918
    ['100.64.0.0', 10],      // Carrier-grade NAT RFC6598
    ['127.0.0.0', 8],        // Loopback
    ['169.254.0.0', 16],     // Link-local / cloud metadata
    ['172.16.0.0', 12],      // Private RFC1918
    ['192.0.0.0', 24],       // IETF Protocol Assignments
    ['192.0.2.0', 24],       // TEST-NET-1
    ['192.88.99.0', 24],     // 6to4 Relay Anycast
    ['192.168.0.0', 16],     // Private RFC1918
    ['198.18.0.0', 15],      // Benchmarking
    ['198.51.100.0', 24],    // TEST-NET-2
    ['203.0.113.0', 24],     // TEST-NET-3
    ['224.0.0.0', 4],        // Multicast
    ['240.0.0.0', 4],        // Reserved / Broadcast
  ];

  return blockedRanges.some(([network, prefix]) => inCidr4(ipInt, network, prefix));
}

function expandIpv6(ip) {
  const cleanIp = ip.split('%')[0].toLowerCase();
  if (cleanIp.includes('.')) {
    const lastColon = cleanIp.lastIndexOf(':');
    const ipv4Part = cleanIp.slice(lastColon + 1);
    const parts = ipv4Part.split('.').map(Number);
    if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) {
      return null;
    }
    const hex1 = ((parts[0] << 8) | parts[1]).toString(16);
    const hex2 = ((parts[2] << 8) | parts[3]).toString(16);
    return expandIpv6(`${cleanIp.slice(0, lastColon)}:${hex1}:${hex2}`);
  }

  const halves = cleanIp.split('::');
  if (halves.length > 2) return null;

  const left = halves[0] ? halves[0].split(':').filter(Boolean) : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(':').filter(Boolean) : [];
  const missing = 8 - (left.length + right.length);
  if (missing < 0 || (halves.length === 1 && left.length !== 8)) return null;

  const full = [
    ...left,
    ...Array(halves.length === 2 ? missing : 0).fill('0'),
    ...right,
  ];
  if (full.length !== 8) return null;

  return full.map((group) => parseInt(group, 16));
}

export function isBlockedIpv6(ip) {
  const groups = expandIpv6(ip);
  if (!groups) return true;

  const isAllZero = groups.every((g) => g === 0);
  if (isAllZero) return true; // :: unspecified

  const isLoopback = groups.slice(0, 7).every((g) => g === 0) && groups[7] === 1;
  if (isLoopback) return true; // ::1 loopback

  // IPv4-mapped IPv6 ::ffff:0:0/96
  const isV4Mapped =
    groups.slice(0, 5).every((g) => g === 0) && groups[5] === 0xffff;
  if (isV4Mapped) {
    const v4 = [
      (groups[6] >> 8) & 0xff,
      groups[6] & 0xff,
      (groups[7] >> 8) & 0xff,
      groups[7] & 0xff,
    ].join('.');
    return isBlockedIpv4(v4);
  }

  // Unique local addresses fc00::/7
  if ((groups[0] & 0xfe00) === 0xfc00) return true;

  // Link-local fe80::/10
  if ((groups[0] & 0xffc0) === 0xfe80) return true;

  // Site-local fec0::/10 (deprecated)
  if ((groups[0] & 0xffc0) === 0xfec0) return true;

  // Multicast ff00::/8
  if ((groups[0] & 0xff00) === 0xff00) return true;

  // Documentation 2001:db8::/32
  if (groups[0] === 0x2001 && groups[1] === 0x0db8) return true;

  return false;
}

export function isBlockedIp(ip) {
  const version = net.isIP(ip);
  if (version === 4) return isBlockedIpv4(ip);
  if (version === 6) return isBlockedIpv6(ip);
  return true;
}

export function isBlockedHostname(hostname) {
  const normalized = hostname.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!normalized) return true;
  if (BLOCKED_HOSTNAMES.has(normalized)) return true;
  if (BLOCKED_HOSTNAME_SUFFIXES.some((suffix) => normalized.endsWith(suffix))) {
    return true;
  }
  if (net.isIP(normalized)) {
    return isBlockedIp(normalized);
  }
  return false;
}

export async function resolveAndValidateHost(hostname) {
  const cleanHost = hostname.trim().toLowerCase().replace(/^\[|\]$/g, '');

  if (isBlockedHostname(cleanHost)) {
    const err = new Error(
      'Access to localhost, private, or internal network addresses is blocked for security.'
    );
    err.code = 'SSRF_BLOCKED';
    throw err;
  }

  if (net.isIP(cleanHost)) {
    return [{ address: cleanHost, family: net.isIP(cleanHost) }];
  }

  let records;
  try {
    records = await dns.lookup(cleanHost, { all: true, verbatim: true });
  } catch (lookupErr) {
    const err = new Error(`DNS resolution failed for "${cleanHost}": ${lookupErr.code || lookupErr.message}`);
    err.code = 'DNS_FAILED';
    throw err;
  }

  if (!records || records.length === 0) {
    const err = new Error(`No DNS records found for "${cleanHost}".`);
    err.code = 'DNS_FAILED';
    throw err;
  }

  for (const record of records) {
    if (isBlockedIp(record.address)) {
      const err = new Error(
        'Target hostname resolves to a private or restricted IP address (SSRF protection).'
      );
      err.code = 'SSRF_BLOCKED';
      throw err;
    }
  }

  return records;
}
