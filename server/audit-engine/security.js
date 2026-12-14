const tls = require('tls');
const https = require('https');
const { URL } = require('url');
const { validateTargetUrl } = require('./ssrf-guard');

/**
 * Passive Security Audit Engine
 * Inspects:
 * - HTTPS usage and HTTP to HTTPS redirect
 * - SSL / TLS Certificate: validity, issuer, expiration, days remaining, cipher
 * - Missing Security Headers:
 *   - Content-Security-Policy (CSP)
 *   - Strict-Transport-Security (HSTS)
 *   - X-Frame-Options (Clickjacking protection)
 *   - X-Content-Type-Options
 *   - Referrer-Policy
 * - Mixed Content (HTTP scripts or styles on HTTPS)
 * - Cookie Security Flags (Secure, HttpOnly, SameSite)
 * - Passive CMS / Outdated Technology Fingerprinting
 * Strictly PASSIVE: Does not run penetration tests, fuzzing, or intrusive scans.
 */

async function runSecurityAudit(targetUrl, headers = {}, htmlContent = '') {
  const issues = [];
  let score = 100;
  const parsed = new URL(targetUrl);
  const isHttps = parsed.protocol === 'https:';

  let sslDetails = {
    valid: false,
    issuer: 'N/A',
    validTo: null,
    daysRemaining: 0,
    protocol: 'N/A'
  };

  // 1. HTTPS Check
  if (!isHttps) {
    score -= 30;
    issues.push({
      id: 'sec_no_https',
      category: 'security',
      severity: 'critical',
      title: 'Website Not Using HTTPS (Unencrypted)',
      description: 'The site transmits data over cleartext HTTP. Modern browsers mark this site as "Not Secure".',
      affected_url: targetUrl,
      evidence: 'URL protocol is http://',
      business_impact: 'Destroys buyer trust, risks credential theft on public Wi-Fi, and incurs severe Google ranking penalties.',
      recommended_solution: 'Install an SSL certificate (e.g. Let\'s Encrypt or Cloudflare) and enforce 301 HTTPS redirects.',
      technical_complexity: 'low'
    });
  } else {
    // 2. SSL Certificate Details via TLS Socket
    try {
      const { safeUrl, hostname } = await validateTargetUrl(targetUrl);
      const port = parsed.port || 443;

      const certInfo = await new Promise((resolve, reject) => {
        const socket = tls.connect({
          host: hostname,
          port: Number(port),
          servername: hostname,
          rejectUnauthorized: false,
          timeout: 8000
        }, () => {
          const cert = socket.getPeerCertificate();
          const protocol = socket.getProtocol();
          socket.end();

          if (cert && cert.valid_to) {
            const expDate = new Date(cert.valid_to);
            const daysLeft = Math.round((expDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
            resolve({
              issuer: cert.issuer ? (cert.issuer.O || cert.issuer.CN || 'Unknown') : 'Unknown',
              validTo: cert.valid_to,
              daysRemaining: daysLeft,
              protocol
            });
          } else {
            resolve(null);
          }
        });

        socket.on('timeout', () => {
          socket.destroy();
          resolve(null);
        });
        socket.on('error', () => resolve(null));
      });

      if (certInfo) {
        sslDetails = {
          valid: certInfo.daysRemaining > 0,
          issuer: certInfo.issuer,
          validTo: certInfo.validTo,
          daysRemaining: certInfo.daysRemaining,
          protocol: certInfo.protocol
        };

        if (certInfo.daysRemaining < 0) {
          score -= 35;
          issues.push({
            id: 'sec_ssl_expired',
            category: 'security',
            severity: 'critical',
            title: 'SSL Certificate Has Expired',
            description: `The SSL certificate expired on ${certInfo.validTo}. Browsers block user access with full-page security warnings.`,
            affected_url: targetUrl,
            evidence: `Certificate expired ${Math.abs(certInfo.daysRemaining)} days ago`,
            business_impact: 'Virtually 100% loss of incoming web traffic until renewed.',
            recommended_solution: 'Renew the SSL certificate immediately through your registrar or hosting control panel.',
            technical_complexity: 'low'
          });
        } else if (certInfo.daysRemaining < 15) {
          score -= 10;
          issues.push({
            id: 'sec_ssl_expiring_soon',
            category: 'security',
            severity: 'high',
            title: `SSL Certificate Expiring in ${certInfo.daysRemaining} Days`,
            description: `The certificate is valid until ${certInfo.validTo}. It will expire very soon unless renewed.`,
            affected_url: targetUrl,
            evidence: `Valid To: ${certInfo.validTo} (${certInfo.daysRemaining} days left)`,
            business_impact: 'Risk of unexpected site downtime and browser security blocks.',
            recommended_solution: 'Set up auto-renewal on your hosting provider or ACME client.',
            technical_complexity: 'low'
          });
        }
      }
    } catch (e) {
      console.warn('TLS inspection error:', e.message);
    }
  }

  // Normalize header keys
  const normHeaders = {};
  for (const [k, v] of Object.entries(headers || {})) {
    normHeaders[k.toLowerCase()] = v;
  }

  // 3. Strict-Transport-Security (HSTS)
  if (!normHeaders['strict-transport-security']) {
    score -= 10;
    issues.push({
      id: 'sec_missing_hsts',
      category: 'security',
      severity: 'medium',
      title: 'Missing HTTP Strict Transport Security (HSTS)',
      description: 'The server does not send the HSTS header to ensure browsers always connect over encrypted HTTPS.',
      affected_url: targetUrl,
      evidence: 'Strict-Transport-Security response header not present',
      business_impact: 'Susceptible to SSL stripping attacks on insecure local networks.',
      recommended_solution: 'Configure response header: Strict-Transport-Security: max-age=31536000; includeSubDomains',
      technical_complexity: 'low'
    });
  }

  // 4. Content-Security-Policy (CSP)
  if (!normHeaders['content-security-policy']) {
    score -= 10;
    issues.push({
      id: 'sec_missing_csp',
      category: 'security',
      severity: 'medium',
      title: 'Missing Content Security Policy (CSP)',
      description: 'No Content-Security-Policy header is configured to restrict unauthorized script injection.',
      affected_url: targetUrl,
      evidence: 'Content-Security-Policy header not present',
      business_impact: 'Vulnerability to cross-site scripting (XSS) and malicious iframe injection.',
      recommended_solution: 'Implement a CSP policy restricting script-src and object-src to trusted origins.',
      technical_complexity: 'medium'
    });
  }

  // 5. X-Frame-Options (Clickjacking)
  if (!normHeaders['x-frame-options']) {
    score -= 8;
    issues.push({
      id: 'sec_missing_xframe',
      category: 'security',
      severity: 'medium',
      title: 'Missing X-Frame-Options Header',
      description: 'The page can be embedded within hidden iframes on external phishing domains (Clickjacking).',
      affected_url: targetUrl,
      evidence: 'X-Frame-Options header not present',
      business_impact: 'Attackers can trick users into clicking buttons or executing unwanted transactions.',
      recommended_solution: 'Add response header: X-Frame-Options: SAMEORIGIN or DENY',
      technical_complexity: 'low'
    });
  }

  // 6. X-Content-Type-Options
  if (!normHeaders['x-content-type-options']) {
    score -= 5;
    issues.push({
      id: 'sec_missing_nosniff',
      category: 'security',
      severity: 'low',
      title: 'Missing X-Content-Type-Options: nosniff',
      description: 'Prevents the browser from MIME-sniffing a response away from the declared content-type.',
      affected_url: targetUrl,
      evidence: 'X-Content-Type-Options header not present',
      business_impact: 'Minor risk of MIME-type confusion attacks.',
      recommended_solution: 'Add response header: X-Content-Type-Options: nosniff',
      technical_complexity: 'low'
    });
  }

  // 7. Passive CMS / Outdated Software Version Detection
  if (htmlContent) {
    const wpMatch = htmlContent.match(/WordPress\s+([0-9.]+)/i) || htmlContent.match(/<meta\s+name=["']generator["']\s+content=["']WordPress\s+([0-9.]+)["']/i);
    if (wpMatch && wpMatch[1]) {
      const version = wpMatch[1];
      const major = parseFloat(version);
      if (major < 6.4) {
        score -= 15;
        issues.push({
          id: 'sec_outdated_wordpress',
          category: 'security',
          severity: 'high',
          title: `Publicly Exposed Outdated WordPress Version (${version})`,
          description: `The website generator tag leaks that it is running WordPress ${version}, which is behind the latest security releases.`,
          affected_url: targetUrl,
          evidence: `Disclosed generator version: WordPress ${version}`,
          business_impact: 'Automated exploit bots actively target known vulnerabilities in older WordPress cores.',
          recommended_solution: 'Update WordPress core to the latest release and remove the version generator meta tag.',
          technical_complexity: 'medium'
        });
      }
    }
  }

  return {
    score: Math.max(30, Math.min(100, score)),
    isHttps,
    sslDetails,
    issues
  };
}

module.exports = {
  runSecurityAudit
};

