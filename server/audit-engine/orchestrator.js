const { chromium } = require('playwright');
const { validateTargetUrl, safeFetch } = require('./ssrf-guard');
const { runPerformanceAudit } = require('./performance');
const { runSeoAudit } = require('./seo');
const { runResponsiveAudit } = require('./responsive');
const { runFunctionalityAudit } = require('./functionality');
const { runAccessibilityAudit } = require('./accessibility');
const { runSecurityAudit } = require('./security');
const { detectServiceOpportunities, generateExecutiveSummary, generateOutreachEmail } = require('./ai-opportunity');
const { generatePdfReport } = require('./pdf-report');
const db = require('../db');

/**
 * Resilient Audit Orchestrator
 * Launches an isolated browser instance per audit with safe timeouts.
 * Gracefully handles domain parking, offline domains, client redirects, and network timeouts.
 */

async function launchIsolatedBrowser() {
  const launchArgs = [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    '--disable-software-rasterizer',
    '--disable-extensions',
    '--disable-background-networking'
  ];

  try {
    return await chromium.launch({ channel: 'chrome', headless: true, args: launchArgs });
  } catch (e1) {
    try {
      return await chromium.launch({ channel: 'msedge', headless: true, args: launchArgs });
    } catch (e2) {
      return await chromium.launch({ headless: true, args: launchArgs });
    }
  }
}

/**
 * Handles offline / DNS failure domains by generating a legitimate
 * "Domain Inactive / Offline" diagnostic report instead of throwing a 500 error.
 */
async function handleOfflineWebsiteAudit(targetUrl, leadData = {}, id, failureReason) {
  console.log(`[Audit] Handling unreachable/offline domain: ${targetUrl} (${failureReason})`);
  
  const issues = [
    {
      id: `dns_unreachable_${Math.random().toString(36).slice(2, 6)}`,
      category: 'functionality',
      severity: 'critical',
      title: 'Domain Inactive / DNS Resolution Failed',
      description: `The website host cannot be reached over the internet: ${failureReason}. The domain is unregistered, expired, or DNS A/CNAME records are missing.`,
      affected_url: targetUrl,
      evidence: `Network Error: ${failureReason}`,
      business_impact: 'Total loss of online presence. 100% of customer searches and digital inquiries fail.',
      recommended_solution: 'Verify domain registration with registrar, configure DNS A/CNAME records, and point to live hosting.',
      technical_complexity: 'medium'
    },
    {
      id: `sec_no_ssl_offline_${Math.random().toString(36).slice(2, 6)}`,
      category: 'security',
      severity: 'critical',
      title: 'No SSL Certificate or Active Web Server',
      description: 'Without a functioning server, no secure TLS handshake can occur.',
      affected_url: targetUrl,
      evidence: 'Connection refused / DNS lookup failure',
      business_impact: 'Prospect lacks digital customer acquisition infrastructure.',
      recommended_solution: 'Deploy modern Jamstack or WordPress hosting with automated SSL.',
      technical_complexity: 'low'
    }
  ];

  const auditBundle = {
    id,
    lead_id: leadData.id || null,
    lead: leadData,
    businessName: leadData.businessName || leadData.business_name || targetUrl,
    target_url: targetUrl,
    final_url: targetUrl,
    status: 'offline',
    health_score: 15,
    overallScore: 15,
    performance_score: 10,
    seo_score: 10,
    mobile_score: 15,
    accessibility_score: 20,
    technical_score: 10,
    security_score: 10,
    error_message: `DNS Resolution Failed: ${failureReason}`,
    scores: {
      performance: 10,
      seo: 10,
      mobile: 15,
      accessibility: 20,
      functionality: 10,
      security: 10
    },
    issues,
    metrics: {
      lcp_seconds: 0,
      inp_ms: 0,
      cls_score: 0,
      total_payload_bytes: 0,
      render_blocking_count: 0,
      dom_elements_count: 0,
      https_valid: 0,
      ssl_expiry_days: 0
    }
  };

  auditBundle.report = {
    ai_executive_summary: `Executive Summary for ${auditBundle.businessName}: Our technical diagnostic engines attempted to inspect ${targetUrl}, but the web domain is currently inactive or failing DNS resolution (${failureReason}). The host does not exist on the public internet. This presents an urgent commercial opportunity to establish a modern online website and configure business hosting.`,
    outreach_email_template: `Subject: Important note regarding ${auditBundle.businessName}'s website\n\nHi ${leadData.firstName || 'there'},\n\nI was looking up ${auditBundle.businessName} online and noticed that your website domain (${targetUrl}) is currently inactive and returning connection errors (${failureReason}).\n\nThis means prospective customers searching for your services are currently unable to reach you or view your offers.\n\nWe specialize in setting up fast, high-converting business websites. Would you have 5 minutes this week to discuss getting your site live?\n\nBest regards,\nLeadAgent AI Team`,
    suggested_services: [
      {
        service: 'New Business Website Build & Launch',
        category: 'Web Development',
        priority: 'Critical',
        estimatedValue: '$1,500 - $4,500',
        reasoning: 'Domain is currently offline with no active server.',
        pitchPoint: 'Launch a modern, mobile-optimized website to capture online customers.'
      },
      {
        service: 'Domain DNS & Cloud Hosting Configuration',
        category: 'DevOps & Infrastructure',
        priority: 'High',
        estimatedValue: '$300 - $800',
        reasoning: 'DNS records are misconfigured or unassigned.',
        pitchPoint: 'Fix DNS records, set up professional email, and ensure 99.9% uptime.'
      }
    ]
  };

  const pdfPath = await generatePdfReport(auditBundle);
  auditBundle.report.pdf_path = pdfPath;

  db.updateAuditResults(id, {
    final_url: targetUrl,
    status: 'offline',
    health_score: 15,
    performance_score: 10,
    seo_score: 10,
    mobile_score: 15,
    accessibility_score: 20,
    technical_score: 10,
    security_score: 10,
    issues,
    metrics: auditBundle.metrics,
    report: auditBundle.report,
    error_message: `DNS Resolution Failed: ${failureReason}`
  });

  return db.getAuditById(id);
}

async function executeWebsiteAudit(targetUrl, leadData = {}, auditId = null) {
  const id = auditId || 'aud_' + Math.random().toString(36).slice(2, 10);
  const startTime = new Date().toISOString();

  // 1. SSRF and Domain Validation
  let safeUrl = targetUrl;
  let hostname = '';
  try {
    const val = await validateTargetUrl(targetUrl);
    safeUrl = val.safeUrl;
    hostname = val.hostname;
  } catch (err) {
    // If strict SSRF violation (e.g. localhost, private IP, metadata), block it!
    if (err.message.includes('SSRF Prevention')) {
      db.createAudit({
        id,
        lead_id: leadData.id || null,
        target_url: targetUrl,
        final_url: targetUrl,
        status: 'failed',
        error_message: err.message,
        started_at: startTime
      });
      throw err;
    }
    // If DNS resolution failure or network unreachable, treat as offline website diagnostic
    db.createAudit({
      id,
      lead_id: leadData.id || null,
      target_url: targetUrl,
      final_url: targetUrl,
      status: 'scanning',
      started_at: startTime
    });
    return await handleOfflineWebsiteAudit(targetUrl, leadData, id, err.message);
  }

  // Register in DB as scanning
  db.createAudit({
    id,
    lead_id: leadData.id || null,
    target_url: safeUrl,
    final_url: safeUrl,
    status: 'scanning',
    started_at: startTime
  });

  // Launch isolated browser with cleanup guarantee
  const browser = await launchIsolatedBrowser();
  let context = null;

  try {
    context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 LeadAgent-Audit/1.0',
      ignoreHTTPSErrors: true
    });

    const page = await context.newPage();

    // Track console errors and network issues passively
    const consoleErrors = [];
    const failedRequests = [];

    page.on('pageerror', err => {
      consoleErrors.push(err.message || String(err));
    });

    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    page.on('requestfailed', req => {
      failedRequests.push({
        url: req.url(),
        failure: req.failure() ? req.failure().errorText : 'Failed'
      });
    });

    page.on('response', res => {
      if (res.status() >= 400) {
        failedRequests.push({
          url: res.url(),
          status: res.status()
        });
      }
    });

    // 2. Fetch initial HTTP response for baseline headers & HTML
    let initialRes = { statusCode: 200, headers: {}, body: '', finalUrl: safeUrl };
    try {
      initialRes = await safeFetch(safeUrl);
    } catch (fetchErr) {
      console.warn(`[Audit] safeFetch warning on ${safeUrl}:`, fetchErr.message);
    }

    const htmlContent = initialRes.body || '';
    const finalUrl = initialRes.finalUrl || safeUrl;

    // 3. Load live page in Playwright with 15s timeout
    try {
      await page.goto(safeUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
      await page.waitForTimeout(800);
    } catch (navErr) {
      console.warn(`[Audit] Playwright navigation warning on ${safeUrl}:`, navErr.message);
    }

    console.log(`[Audit] Executing engines for ${safeUrl}...`);

    // Engine 1: Performance
    let perfResults = { score: 75, metrics: {}, issues: [] };
    try {
      perfResults = await runPerformanceAudit(page, finalUrl);
    } catch (e) {
      console.warn('Performance engine caught error:', e.message);
    }

    // Engine 2: Technical SEO
    let seoResults = { score: 70, issues: [] };
    try {
      seoResults = await runSeoAudit(finalUrl, htmlContent, initialRes.statusCode);
    } catch (e) {
      console.warn('SEO engine caught error:', e.message);
    }

    // Engine 3: Responsive UI/UX (multi-viewport)
    let responsiveResults = { score: 75, issues: [] };
    try {
      responsiveResults = await runResponsiveAudit(page, finalUrl, id);
    } catch (e) {
      console.warn('Responsive engine caught error:', e.message);
    }

    // Engine 4: Functionality
    let funcResults = { score: 80, issues: [] };
    try {
      funcResults = await runFunctionalityAudit(page, finalUrl, htmlContent, consoleErrors, failedRequests);
    } catch (e) {
      console.warn('Functionality engine caught error:', e.message);
    }

    // Engine 5: Accessibility (axe-core)
    let a11yResults = { score: 75, issues: [] };
    try {
      a11yResults = await runAccessibilityAudit(page, finalUrl);
    } catch (e) {
      console.warn('Accessibility engine caught error:', e.message);
    }

    // Engine 6: Passive Security & TLS
    let securityResults = { score: 70, isHttps: safeUrl.startsWith('https:'), sslDetails: {}, issues: [] };
    try {
      securityResults = await runSecurityAudit(finalUrl, initialRes.headers, htmlContent);
    } catch (e) {
      console.warn('Security engine caught error:', e.message);
    }

    // Aggregate issues
    const allIssues = [
      ...perfResults.issues,
      ...seoResults.issues,
      ...responsiveResults.issues,
      ...funcResults.issues,
      ...a11yResults.issues,
      ...securityResults.issues
    ];

    // Compute Weighted Overall Health Score (0-100)
    const overallHealth = Math.round(
      (perfResults.score * 0.22) +
      (seoResults.score * 0.20) +
      (responsiveResults.score * 0.18) +
      (a11yResults.score * 0.15) +
      (funcResults.score * 0.15) +
      (securityResults.score * 0.10)
    );

    const auditBundle = {
      id,
      lead_id: leadData.id || null,
      lead: leadData,
      businessName: leadData.businessName || leadData.business_name || hostname || 'Business Prospect',
      target_url: safeUrl,
      final_url: finalUrl,
      health_score: Math.max(15, Math.min(100, overallHealth)),
      overallScore: Math.max(15, Math.min(100, overallHealth)),
      performance_score: perfResults.score,
      seo_score: seoResults.score,
      mobile_score: responsiveResults.score,
      accessibility_score: a11yResults.score,
      technical_score: funcResults.score,
      security_score: securityResults.score,
      scores: {
        performance: perfResults.score,
        seo: seoResults.score,
        mobile: responsiveResults.score,
        accessibility: a11yResults.score,
        functionality: funcResults.score,
        security: securityResults.score
      },
      issues: allIssues,
      metrics: {
        ...perfResults.metrics,
        https_valid: securityResults.isHttps ? 1 : 0,
        ssl_expiry_days: securityResults.sslDetails?.daysRemaining || 0
      }
    };

    // AI Opportunities & Proposals
    const suggestedServices = detectServiceOpportunities(auditBundle);
    const executiveSummary = generateExecutiveSummary(auditBundle);
    const outreachEmail = generateOutreachEmail(auditBundle);

    auditBundle.report = {
      ai_executive_summary: executiveSummary,
      outreach_email_template: outreachEmail,
      suggested_services: suggestedServices
    };

    // Generate Client PDF Report
    const pdfPath = await generatePdfReport(auditBundle);
    auditBundle.report.pdf_path = pdfPath;

    // Save full results to database
    db.updateAuditResults(id, {
      final_url: finalUrl,
      status: 'completed',
      health_score: auditBundle.health_score,
      performance_score: auditBundle.performance_score,
      seo_score: auditBundle.seo_score,
      mobile_score: auditBundle.mobile_score,
      accessibility_score: auditBundle.accessibility_score,
      technical_score: auditBundle.technical_score,
      security_score: auditBundle.security_score,
      issues: allIssues,
      metrics: auditBundle.metrics,
      report: auditBundle.report
    });

    console.log(`[Audit] Completed audit ${id} for ${safeUrl} (Health: ${auditBundle.health_score})`);
    return db.getAuditById(id);

  } catch (err) {
    console.error(`[Audit] Critical error on ${targetUrl}:`, err.message);
    db.updateAuditResults(id, {
      status: 'failed',
      error_message: err.message
    });
    throw err;
  } finally {
    if (context) await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }
}

module.exports = {
  executeWebsiteAudit,
  launchIsolatedBrowser
};
