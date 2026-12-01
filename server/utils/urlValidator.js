import net from 'node:net';
import { isBlockedHostname } from './ssrfGuard.js';

export function validateAndNormalizeUrl(rawInput) {
  if (typeof rawInput !== 'string') {
    return { valid: false, error: 'Website URL must be a string.' };
  }

  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter a website URL.' };
  }

  if (/\s/.test(trimmed)) {
    return { valid: false, error: 'URL cannot contain spaces.' };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: 'Invalid URL format. Include http:// or https:// (e.g. https://google.com).',
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: false,
      error: 'Only HTTP and HTTPS protocols are supported.',
    };
  }

  if (parsed.username || parsed.password) {
    return {
      valid: false,
      error: 'URLs containing embedded credentials are not allowed.',
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!hostname) {
    return { valid: false, error: 'URL must contain a valid domain or host.' };
  }

  const bareHost = hostname.replace(/^\[|\]$/g, '');
  if (!net.isIP(bareHost) && !bareHost.includes('.')) {
    if (isBlockedHostname(bareHost)) {
      return {
        valid: false,
        code: 'SSRF_BLOCKED',
        error: 'Access to localhost or internal hostnames is blocked for security.',
      };
    }
    return {
      valid: false,
      error: 'Please enter a valid domain name (e.g. https://google.com).',
    };
  }

  if (isBlockedHostname(bareHost)) {
    return {
      valid: false,
      code: 'SSRF_BLOCKED',
      error:
        'Access to localhost, private, or internal network addresses is blocked for security (SSRF protection).',
    };
  }

  return {
    valid: true,
    url: parsed.toString(),
    hostname: bareHost,
  };
}
