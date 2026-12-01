import http from 'node:http';
import https from 'node:https';
import { performance } from 'node:perf_hooks';
import { isBlockedIp, resolveAndValidateHost } from '../utils/ssrfGuard.js';
import { validateAndNormalizeUrl } from '../utils/urlValidator.js';

const REQUEST_TIMEOUT_MS = 10000;
const MAX_REDIRECTS = 5;
const REDIRECT_STATUS_CODES = new Set([301, 302, 303, 307, 308]);

function classifyHttpStatus(code) {
  if (code >= 200 && code < 300) {
    return { category: '2xx Success', note: null };
  }
  if (code >= 300 && code < 400) {
    return {
      category: '3xx Redirect',
      note: `Website responded with HTTP ${code} redirect.`,
    };
  }
  if (code >= 400 && code < 500) {
    return {
      category: '4xx Client Error',
      note: `Server is reachable (UP), but returned HTTP ${code} client error.`,
    };
  }
  if (code >= 500) {
    return {
      category: '5xx Server Error',
      note: `Server is reachable (UP), but returned HTTP ${code} application error.`,
    };
  }
  return { category: 'HTTP Response', note: null };
}

function formatNetworkError(err) {
  if (!err) return 'Unknown network error.';
  if (err.code === 'REQUEST_TIMEOUT' || err.code === 'ETIMEDOUT') {
    return `Request timed out after ${REQUEST_TIMEOUT_MS / 1000} seconds.`;
  }
  if (err.code === 'ECONNREFUSED') {
    return 'Connection refused by the target server.';
  }
  if (err.code === 'ECONNRESET') {
    return 'Connection was reset by the target server.';
  }
  if (err.code === 'ENOTFOUND' || err.code === 'DNS_FAILED') {
    return err.message || 'Domain name could not be resolved.';
  }
  if (err.code === 'CERT_HAS_EXPIRED' || err.code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE') {
    return `SSL/TLS certificate verification failed (${err.code}).`;
  }
  return err.message || 'Failed to reach target website.';
}

async function performSingleRequest(targetUrl, remainingTimeoutMs) {
  const parsed = new URL(targetUrl);
  const validatedRecords = await resolveAndValidateHost(parsed.hostname);

  const client = parsed.protocol === 'https:' ? https : http;

  return new Promise((resolve, reject) => {
    let settled = false;
    const finishError = (err) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
    };

    const req = client.request(
      targetUrl,
      {
        method: 'GET',
        timeout: remainingTimeoutMs,
        headers: {
          'User-Agent': 'SitePulse-Monitor/1.0 (+https://sitepulse.local)',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          Connection: 'close',
        },
        lookup: (hostname, options, callback) => {
          const cb = typeof options === 'function' ? options : callback;
          const wantAll = typeof options === 'object' && options !== null && options.all;
          const requestedFamily =
            typeof options === 'object' && options !== null ? options.family : 0;

          const filtered = requestedFamily
            ? validatedRecords.filter((r) => r.family === requestedFamily)
            : validatedRecords;
          const candidates = filtered.length > 0 ? filtered : validatedRecords;

          for (const rec of candidates) {
            if (isBlockedIp(rec.address)) {
              const ssrfErr = new Error('Blocked private or restricted IP address.');
              ssrfErr.code = 'SSRF_BLOCKED';
              return cb(ssrfErr);
            }
          }

          if (wantAll) {
            return cb(null, candidates);
          }
          return cb(null, candidates[0].address, candidates[0].family);
        },
      },
      (res) => {
        if (!settled) {
          settled = true;
          const result = {
            statusCode: res.statusCode ?? null,
            statusMessage: res.statusMessage || '',
            location: res.headers.location || null,
          };
          res.destroy();
          resolve(result);
        }
      }
    );

    req.on('timeout', () => {
      const timeoutErr = new Error(`Request timed out after ${REQUEST_TIMEOUT_MS / 1000}s`);
      timeoutErr.code = 'REQUEST_TIMEOUT';
      req.destroy(timeoutErr);
    });

    req.on('error', finishError);
    req.end();
  });
}

export async function checkWebsiteAvailability(rawUrl) {
  const validation = validateAndNormalizeUrl(rawUrl);
  if (!validation.valid) {
    const err = new Error(validation.error);
    err.code = validation.code || 'INVALID_URL';
    throw err;
  }

  const start = performance.now();
  let currentUrl = validation.url;
  let redirectCount = 0;

  try {
    while (true) {
      const elapsed = performance.now() - start;
      const remainingTimeout = Math.max(1000, Math.round(REQUEST_TIMEOUT_MS - elapsed));
      if (elapsed >= REQUEST_TIMEOUT_MS) {
        const timeoutErr = new Error(`Request timed out after ${REQUEST_TIMEOUT_MS / 1000}s`);
        timeoutErr.code = 'REQUEST_TIMEOUT';
        throw timeoutErr;
      }

      const response = await performSingleRequest(currentUrl, remainingTimeout);

      if (
        response.statusCode &&
        REDIRECT_STATUS_CODES.has(response.statusCode) &&
        response.location
      ) {
        if (redirectCount >= MAX_REDIRECTS) {
          const loopErr = new Error(`Exceeded maximum of ${MAX_REDIRECTS} redirects.`);
          loopErr.code = 'TOO_MANY_REDIRECTS';
          throw loopErr;
        }

        let nextUrl;
        try {
          nextUrl = new URL(response.location, currentUrl).toString();
        } catch {
          const redirErr = new Error('Server returned an invalid redirect location.');
          redirErr.code = 'INVALID_REDIRECT';
          throw redirErr;
        }

        const nextValidation = validateAndNormalizeUrl(nextUrl);
        if (!nextValidation.valid) {
          const blockedErr = new Error(
            nextValidation.error || 'Redirect target blocked by security policy.'
          );
          blockedErr.code = nextValidation.code || 'SSRF_BLOCKED';
          throw blockedErr;
        }

        currentUrl = nextValidation.url;
        redirectCount += 1;
        continue;
      }

      const responseTimeMs = Math.max(1, Math.round(performance.now() - start));
      const { category, note } = classifyHttpStatus(response.statusCode || 0);

      return {
        url: validation.url,
        finalUrl: currentUrl,
        status: 'UP',
        reachable: true,
        statusCode: response.statusCode,
        statusText: response.statusMessage || '',
        httpCategory: category,
        statusNote: note,
        responseTimeMs,
        redirectCount,
        checkedAt: new Date().toISOString(),
        error: null,
      };
    }
  } catch (err) {
    const responseTimeMs = Math.max(1, Math.round(performance.now() - start));
    if (err.code === 'SSRF_BLOCKED') {
      throw err;
    }

    return {
      url: validation.url,
      finalUrl: currentUrl,
      status: 'DOWN',
      reachable: false,
      statusCode: null,
      statusText: '',
      httpCategory: 'Unreachable',
      statusNote: null,
      responseTimeMs,
      redirectCount,
      checkedAt: new Date().toISOString(),
      error: formatNetworkError(err),
    };
  }
}
