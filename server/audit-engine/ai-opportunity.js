/**
 * AI Service Opportunity Detection & Client Outreach Engine
 * Examines actual detected issues and maps them to concrete commercial services:
 * - Website Redesign
 * - Responsive Design Fix
 * - Website Speed Optimization
 * - Technical SEO
 * - Accessibility Improvement
 * - Frontend Bug Fixing
 * - WordPress Maintenance
 * - Security Configuration
 *
 * Generates an Executive Summary and an outreach email using verified audit findings.
 */

function detectServiceOpportunities(auditResult) {
  const { scores = {}, issues = [], targetUrl, lead = {} } = auditResult;
  const opportunities = [];

  const issuesByCategory = {
    performance: issues.filter(i => i.category === 'performance'),
    seo: issues.filter(i => i.category === 'seo'),
    mobile: issues.filter(i => i.category === 'mobile'),
    accessibility: issues.filter(i => i.category === 'accessibility'),
    functionality: issues.filter(i => i.category === 'functionality'),
    security: issues.filter(i => i.category === 'security')
  };

  // 1. Website Redesign
  if ((scores.mobile < 65 || scores.performance < 60) && issues.length > 5) {
    opportunities.push({
      service: 'Complete Website Redesign & Modernization',
      category: 'Design & UX',
      priority: 'High',
      estimatedValue: '$2,500 - $6,000',
      reasoning: 'Legacy layout with multiple mobile rendering and performance bottlenecks.',
      pitchPoint: 'Upgrade to a high-converting modern Jamstack or responsive design to recover lost customer traffic.'
    });
  }

  // 2. Responsive Design Fix
  if (issuesByCategory.mobile.some(i => i.title.includes('Overflow') || i.severity === 'critical')) {
    opportunities.push({
      service: 'Mobile & Tablet Responsive Layout Fix',
      category: 'Mobile UX',
      priority: 'Critical',
      estimatedValue: '$500 - $1,500',
      reasoning: 'Horizontal scrolling and viewport clipping on smartphones directly impair mobile buyers.',
      pitchPoint: 'Eliminate awkward horizontal scrolling and ensure seamless touch responsiveness across all iPhone and Android devices.'
    });
  }

  // 3. Website Speed Optimization
  if (scores.performance < 75 || issuesByCategory.performance.length > 0) {
    opportunities.push({
      service: 'Core Web Vitals & Speed Optimization',
      category: 'Performance',
      priority: scores.performance < 60 ? 'High' : 'Medium',
      estimatedValue: '$800 - $2,200',
      reasoning: `Performance score is ${scores.performance}/100 with excessive payloads or render-blocking scripts.`,
      pitchPoint: 'Cut load times in half, achieve 90+ Google PageSpeed scores, and boost conversion rates by up to 20%.'
    });
  }

  // 4. Technical SEO
  if (scores.seo < 80 || issuesByCategory.seo.length > 0) {
    opportunities.push({
      service: 'Technical SEO & On-Page Optimization',
      category: 'SEO',
      priority: 'High',
      estimatedValue: '$1,000 - $3,000',
      reasoning: 'Missing meta tags, heading hierarchy gaps, and missing Schema.org structured data suppress organic search reach.',
      pitchPoint: 'Implement rich snippets, complete metadata, and schema markup to outrank local competitors on Google.'
    });
  }

  // 5. Accessibility Improvement
  if (issuesByCategory.accessibility.length > 0) {
    opportunities.push({
      service: 'ADA & WCAG 2.1 AA Accessibility Remediation',
      category: 'Accessibility',
      priority: 'Medium',
      estimatedValue: '$750 - $2,000',
      reasoning: `${issuesByCategory.accessibility.length} accessibility violation(s) discovered via axe-core evaluation.`,
      pitchPoint: 'Protect your business from ADA legal liability and ensure full usability for disabled users.'
    });
  }

  // 6. Frontend Bug Fixing
  if (issuesByCategory.functionality.some(i => i.title.includes('JavaScript') || i.title.includes('Broken'))) {
    opportunities.push({
      service: 'Frontend Bug Fixing & JavaScript Stabilization',
      category: 'Engineering',
      priority: 'High',
      estimatedValue: '$400 - $1,200',
      reasoning: 'Active runtime console exceptions or broken navigation links degrade website credibility.',
      pitchPoint: 'Resolve runtime console exceptions, restore broken internal links, and ensure contact forms never drop inquiries.'
    });
  }

  // 7. Security Configuration
  if (scores.security < 80 || issuesByCategory.security.length > 0) {
    opportunities.push({
      service: 'Website Security Hardening & Header Configuration',
      category: 'Security',
      priority: scores.security < 60 ? 'Critical' : 'Medium',
      estimatedValue: '$600 - $1,500',
      reasoning: 'Missing essential security headers (CSP, HSTS, X-Frame-Options) or expiring SSL certificate.',
      pitchPoint: 'Enforce enterprise-grade security headers, protect against clickjacking, and secure visitor sessions.'
    });
  }

  return opportunities;
}

function generateExecutiveSummary(auditResult) {
  const targetUrl = auditResult.targetUrl || auditResult.target_url || 'the website';
  const { businessName, overallScore, scores = {}, issues = [] } = auditResult;
  const criticalCount = issues.filter(i => i.severity === 'critical').length;
  const highCount = issues.filter(i => i.severity === 'high').length;

  return `Executive Summary for ${businessName || targetUrl}:
Our automated technical audit evaluated ${targetUrl} across 6 performance and quality benchmarks. The website achieved an Overall Health Score of ${overallScore}/100. 

While the site is operational, our engines identified ${issues.length} specific technical issue(s) (${criticalCount} Critical, ${highCount} High Priority). The most pressing areas for attention are in ${scores.mobile < 75 ? 'Mobile Responsiveness' : 'Core Web Vitals'} and ${scores.seo < 80 ? 'Technical SEO' : 'Security Hardening'}. 

Addressing these verified findings will directly improve organic search visibility, lower mobile bounce rates, and increase digital inquiries.`;
}

function generateOutreachEmail(auditResult) {
  const targetUrl = auditResult.targetUrl || auditResult.target_url || 'your website';
  const { lead = {}, businessName, overallScore, issues = [] } = auditResult;
  const recipientName = lead.firstName || 'Business Owner';
  const biz = businessName || lead.businessName || 'your business';

  // Highlight top 2 verified issues
  const topIssues = issues.slice(0, 2);
  const issueBulletPoints = topIssues.map(i => `• ${i.title}: ${i.description}`).join('\n');

  return `Subject: Quick technical note regarding ${biz}'s website

Hi ${recipientName},

I was reviewing ${biz}'s online presence at ${targetUrl} and ran an automated technical health check on your site.

Overall, your site scored ${overallScore}/100. However, I noticed a couple of technical items that are likely impacting your Google rankings and mobile visitor conversions:

${issueBulletPoints || '• Performance & Mobile responsiveness bottlenecks delaying page load times.'}

We put together a full, complimentary Website Health & Diagnostics Report covering your Core Web Vitals, SEO structure, and security configurations.

Would you be open to a quick 5-minute chat this week to review the findings and see how you can easily resolve these?

Best regards,

Growth & Technical Architecture Team
LeadAgent AI`;
}

module.exports = {
  detectServiceOpportunities,
  generateExecutiveSummary,
  generateOutreachEmail
};
