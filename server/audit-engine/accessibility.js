const axeCore = require('axe-core');

/**
 * Accessibility Audit Engine
 * Injects axe-core into the evaluated DOM to run genuine WCAG 2.1 AA / Section 508 tests.
 * Detects:
 * - Missing accessible names (buttons, links)
 * - Missing form labels (<label for="...">)
 * - Color contrast violations (< 4.5:1 ratio)
 * - Missing alt text on informative images
 * - Heading hierarchy skipping
 * - Keyboard accessibility (tabindex > 0)
 * - Invalid ARIA roles and attributes
 */

async function runAccessibilityAudit(page, url) {
  const issues = [];
  let score = 100;
  let violations = [];

  try {
    // Inject axe-core source into browser page
    await page.evaluate(axeCore.source);

    // Run axe audit with WCAG 2.1 AA tag configuration
    const results = await page.evaluate(async () => {
      // @ts-ignore
      return await window.axe.run(document, {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice']
        }
      });
    });

    violations = results.violations || [];

    for (const v of violations) {
      // Map impact to severity
      let severity = 'medium';
      let penalty = 8;
      if (v.impact === 'critical') {
        severity = 'critical';
        penalty = 18;
      } else if (v.impact === 'serious') {
        severity = 'high';
        penalty = 12;
      } else if (v.impact === 'moderate') {
        severity = 'medium';
        penalty = 8;
      } else {
        severity = 'low';
        penalty = 4;
      }

      score -= penalty;

      const nodesSummary = (v.nodes || [])
        .slice(0, 3)
        .map(n => n.target ? n.target.join(' ') : (n.html || ''))
        .join(', ');

      issues.push({
        id: `a11y_${v.id}`,
        category: 'accessibility',
        severity,
        title: v.help || v.id,
        description: v.description || 'Accessibility standard violation detected.',
        affected_url: url,
        evidence: `Rule: ${v.id} | Affected Elements: ${nodesSummary.slice(0, 120)}`,
        business_impact: 'Prevents visually impaired and motor-disabled visitors from interacting; exposes business to ADA digital compliance lawsuits.',
        recommended_solution: v.helpUrl ? `Review accessibility guidance: ${v.helpUrl}` : 'Update markup with semantic HTML tags and appropriate ARIA attributes.',
        technical_complexity: severity === 'critical' ? 'medium' : 'low'
      });
    }

  } catch (err) {
    console.error('Accessibility evaluation error:', err.message);
  }

  return {
    score: Math.max(30, Math.min(100, score)),
    violationsCount: violations.length,
    issues
  };
}

module.exports = {
  runAccessibilityAudit
};

