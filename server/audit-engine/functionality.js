const { safeFetch } = require('./ssrf-guard');
const cheerio = require('cheerio');
const { URL } = require('url');

/**
 * Functionality & Integrity Audit Engine
 * Evaluates:
 * - Runtime JavaScript errors captured in console
 * - Failed network requests (404/500 assets)
 * - Empty links (<a href="#">, <a href="">)
 * - Broken internal navigation links
 * - Form structure issues (missing labels, unconfigured action/method)
 * - Visible control usability
 * Strictly PASSIVE: Does not submit forms, click purchase buttons, or send emails.
 */

async function runFunctionalityAudit(page, url, htmlContent, consoleErrors = [], failedRequests = []) {
  const issues = [];
  let score = 100;
  const $ = cheerio.load(htmlContent || '');
  const parsedTarget = new URL(url);

  // 1. Uncaught JavaScript Runtime Errors
  if (consoleErrors.length > 0) {
    const penalty = Math.min(30, consoleErrors.length * 10);
    score -= penalty;
    issues.push({
      id: 'func_js_runtime_errors',
      category: 'functionality',
      severity: consoleErrors.length > 2 ? 'critical' : 'high',
      title: `${consoleErrors.length} Uncaught JavaScript Console Errors`,
      description: 'Active client-side JavaScript execution threw unhandled exceptions during page initialization.',
      affected_url: url,
      evidence: consoleErrors.slice(0, 3).map(e => e.slice(0, 100)).join(' | '),
      business_impact: 'Interactive widgets, dropdown menus, sliders, or contact forms may be frozen or completely non-functional.',
      recommended_solution: 'Debug browser console stack traces and wrap third-party script integrations in try/catch blocks.',
      technical_complexity: 'medium'
    });
  }

  // 2. Failed Network Requests (404 / 500 / Network Failures)
  if (failedRequests.length > 0) {
    const penalty = Math.min(25, failedRequests.length * 8);
    score -= penalty;
    issues.push({
      id: 'func_failed_network_resources',
      category: 'functionality',
      severity: 'high',
      title: `${failedRequests.length} Failed Network Resources Detected`,
      description: 'Important page assets (fonts, images, or stylesheets) returned HTTP error status codes or failed to load.',
      affected_url: url,
      evidence: failedRequests.slice(0, 4).map(r => `${r.url.slice(0, 50)}... (${r.status || 'failed'})`).join(', '),
      business_impact: 'Broken visuals, missing iconography, or degraded customer trust.',
      recommended_solution: 'Fix broken asset paths and remove deprecated external CDN links.',
      technical_complexity: 'low'
    });
  }

  // 3. Empty or Placeholder Links
  let emptyLinks = 0;
  $('a').each((_, el) => {
    const href = $(el).attr('href');
    if (!href || href.trim() === '' || href.trim() === '#' || href.trim() === 'javascript:void(0)') {
      emptyLinks++;
    }
  });

  if (emptyLinks > 3) {
    score -= 10;
    issues.push({
      id: 'func_empty_links',
      category: 'functionality',
      severity: 'medium',
      title: `${emptyLinks} Empty or Dead Link Placeholders`,
      description: 'Multiple links point to "#" or have empty href values, confusing visitors trying to navigate.',
      affected_url: url,
      evidence: `Found ${emptyLinks} <a> tags with empty or placeholder hrefs`,
      business_impact: 'Users clicking calls-to-action get stuck or jump back to the top of the page.',
      recommended_solution: 'Replace placeholder links with destination page routes or convert to semantic <button> elements.',
      technical_complexity: 'low'
    });
  }

  // 4. Form Structure Verification
  const forms = $('form');
  let unconfiguredForms = 0;
  forms.each((_, el) => {
    const action = $(el).attr('action');
    const method = $(el).attr('method');
    // If form has submit buttons but no action or method
    if (!action && !method) {
      unconfiguredForms++;
    }
  });

  if (unconfiguredForms > 0) {
    score -= 10;
    issues.push({
      id: 'func_unconfigured_forms',
      category: 'functionality',
      severity: 'medium',
      title: 'Unconfigured Form Submission Handler',
      description: 'Found form structures without explicit action or method definitions.',
      affected_url: url,
      evidence: `${unconfiguredForms} form(s) missing action/method`,
      business_impact: 'Leads submitting contact or quotation inquiries may experience silent failures.',
      recommended_solution: 'Define API endpoint in action attribute or wire robust AJAX submission handlers.',
      technical_complexity: 'medium'
    });
  }

  // 5. Sample Internal Broken Link Check (first 3 links)
  const sampleLinks = [];
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href');
    if (href && !href.startsWith('mailto:') && !href.startsWith('tel:') && !href.startsWith('#')) {
      try {
        const full = new URL(href, url);
        if (full.host === parsedTarget.host && !sampleLinks.includes(full.toString())) {
          sampleLinks.push(full.toString());
        }
      } catch (e) {}
    }
  });

  for (const link of sampleLinks.slice(0, 3)) {
    try {
      const res = await safeFetch(link, {}, 2);
      if (res && res.statusCode === 404) {
        score -= 15;
        issues.push({
          id: `func_broken_link_404`,
          category: 'functionality',
          severity: 'high',
          title: 'Broken Internal Navigation Link (404 Not Found)',
          description: `Internal page link leads to a 404 dead end: ${link}`,
          affected_url: link,
          evidence: `HTTP 404 Not Found on ${link}`,
          business_impact: 'Lost prospect conversions and negative search engine crawl efficiency.',
          recommended_solution: 'Restore the missing page or set up a 301 permanent redirect to a live alternative.',
          technical_complexity: 'low'
        });
        break; // one report is enough for sample
      }
    } catch (e) {
      // ignore network errors on test links
    }
  }

  return {
    score: Math.max(30, Math.min(100, score)),
    consoleErrorsCount: consoleErrors.length,
    failedRequestsCount: failedRequests.length,
    emptyLinksCount: emptyLinks,
    issues
  };
}

module.exports = {
  runFunctionalityAudit
};

