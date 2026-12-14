const dns = require('dns').promises;
const ipaddr = require('ipaddr.js');
const http = require('http');
const https = require('https');
const { URL } = require('url');

/**
 * SSRF & DNS Rebinding Security Guard
 * Validates URLs and protects against scanning private networks, localhost,
 * cloud metadata endpoints (169.254.169.254, fd00:ec2::254), and loopbacks.
 */

// Disallowed IP ranges
function isDisallowedIp(ipString) {
  try {
    const addr = ipaddr.parse(ipString);
    const range = addr.range();

    // Block private, loopback, linkLocal, multicast, broadcast, carrierGradeNat, etc.
    const blockedRanges = [
      'loopback',           // 127.0.0.0/8, ::1
      'private',            // 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, fc00::/7
      'linkLocal',          // 169.254.0.0/16, fe80::/10 (AWS/GCP metadata!)
      'uniqueLocal',        // IPv6 fc00::/7
      'carrierGradeNat',    // 100.64.0.0/10
      'unspecified',        // 0.0.0.0, ::
      'broadcast',          // 255.255.255.255
      'multicast',          // 224.0.0.0/4, ff00::/8
      'reserved'            // Reserved for future use
    ];

    if (blockedRanges.includes(range)) {
      return true;
    }

    // Special metadata IP checks
    if (ipString === '169.254.169.254' || ipString === '169.254.170.2') {
      return true;
    }

    return false;
  } catch (err) {
    // If not a valid IP, treat as disallowed for safety
    return true;
  }
}

/**
 * Validates a target URL before connection.
 * Resolves all DNS records and ensures no IP is private or metadata-bound.
 */
async function validateTargetUrl(rawUrl) {
  let parsedUrl;
  try {
    // Auto-prefix protocol if missing
    let target = rawUrl.trim();
    if (!target.startsWith('http://') && !target.startsWith('https://')) {
      target = 'https://' + target;
    }
    parsedUrl = new URL(target);
  } catch (e) {
    throw new Error(`Invalid URL format: ${rawUrl}`);
  }

  // Only allow HTTP and HTTPS
  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    throw new Error(`Forbidden protocol: ${parsedUrl.protocol}. Only http and https are permitted.`);
  }

  const hostname = parsedUrl.hostname.toLowerCase();

  // Deny explicit localhost names and known internal hostnames
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname.endsWith('.corp') ||
    hostname === 'metadata.google.internal' ||
    hostname === 'instance-data'
  ) {
    throw new Error(`SSRF Prevention: Access to internal host '${hostname}' is strictly forbidden.`);
  }

  // Resolve hostname DNS records to check all underlying IPs
  let addresses = [];
  try {
    addresses = await dns.lookup(hostname, { all: true });
  } catch (dnsErr) {
    throw new Error(`DNS resolution failed for host '${hostname}': ${dnsErr.message}`);
  }

  if (!addresses || addresses.length === 0) {
    throw new Error(`No DNS records found for host '${hostname}'`);
  }

  // Validate each IP
  for (const record of addresses) {
    if (isDisallowedIp(record.address)) {
      throw new Error(`SSRF Prevention: Host '${hostname}' resolved to disallowed/private IP '${record.address}'`);
    }
  }

  return {
    valid: true,
    safeUrl: parsedUrl.toString(),
    hostname,
    resolvedIps: addresses.map(a => a.address)
  };
}

/**
 * Safe fetcher that validates DNS and enforces SSRF protection across redirects
 */
async function safeFetch(targetUrl, options = {}, maxRedirects = 5) {
  let currentUrl = targetUrl;
  let redirectsCount = 0;

  while (redirectsCount <= maxRedirects) {
    const { safeUrl, hostname, resolvedIps } = await validateTargetUrl(currentUrl);

    const protocol = safeUrl.startsWith('https') ? https : http;
    const clientOptions = {
      ...options,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 LeadAgent-Audit/1.0',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        ...(options.headers || {})
      },
      timeout: 15000
    };

    const response = await new Promise((resolve, reject) => {
      const req = protocol.get(safeUrl, clientOptions, (res) => {
        // Check for redirects
        if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
          const redirectUrl = new URL(res.headers.location, safeUrl).toString();
          res.resume(); // discard body
          return resolve({ isRedirect: true, location: redirectUrl, statusCode: res.statusCode });
        }

        let data = '';
        res.setEncoding('utf8');
        res.on('data', chunk => {
          data += chunk;
          // Prevent memory exhaustion: limit body to 5MB
          if (data.length > 5 * 1024 * 1024) {
            req.destroy(new Error('Response payload exceeds 5MB limit'));
          }
        });
        res.on('end', () => {
          resolve({
            isRedirect: false,
            statusCode: res.statusCode,
            headers: res.headers,
            body: data,
            finalUrl: safeUrl
          });
        });
      });

      req.on('timeout', () => {
        req.destroy(new Error('Connection timed out'));
      });
      req.on('error', reject);
    });

    if (response.isRedirect) {
      currentUrl = response.location;
      redirectsCount++;
      if (redirectsCount > maxRedirects) {
        throw new Error('Too many redirects encountered (max 5)');
      }
      continue;
    }

    return response;
  }
}

module.exports = {
  validateTargetUrl,
  isDisallowedIp,
  safeFetch
};

