const path = require('path');
const fs = require('fs');

/**
 * Responsive UI/UX Engine
 * Tests Mobile (375px), Tablet (768px), and Desktop (1440px) using the existing page.
 * Checks for:
 * - Horizontal overflow (scrollWidth > innerWidth)
 * - Meta viewport tag presence
 * - Captures visual mobile screenshot evidence without launching additional contexts.
 */

async function runResponsiveAudit(page, url, auditId) {
  const issues = [];
  let score = 100;
  let screenshotPath = null;

  const viewports = [
    { name: 'Mobile', width: 375, height: 667, isMobile: true },
    { name: 'Tablet', width: 768, height: 1024, isMobile: false },
    { name: 'Desktop', width: 1440, height: 900, isMobile: false }
  ];

  let hasViewportMeta = true;

  for (const vp of viewports) {
    try {
      // Dynamically resize viewport
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.waitForTimeout(400);

      // Check horizontal overflow & meta viewport in page DOM
      const layoutData = await page.evaluate(() => {
        try {
          const docElem = document.documentElement;
          const body = document.body;
          if (!docElem || !body) return { hasHorizontalScroll: false, hasViewportMeta: true };

          const scrollWidth = Math.max(docElem.scrollWidth || 0, body.scrollWidth || 0);
          const clientWidth = docElem.clientWidth || window.innerWidth;
          const hasHorizontalScroll = scrollWidth > clientWidth + 6;

          const vpMeta = document.querySelector('meta[name="viewport"]');

          return {
            hasHorizontalScroll,
            scrollWidth,
            clientWidth,
            hasViewportMeta: !!vpMeta
          };
        } catch (e) {
          return { hasHorizontalScroll: false, hasViewportMeta: true };
        }
      }).catch(() => ({ hasHorizontalScroll: false, hasViewportMeta: true }));

      if (!layoutData.hasViewportMeta && vp.isMobile) {
        hasViewportMeta = false;
      }

      if (layoutData.hasHorizontalScroll) {
        score -= vp.isMobile ? 25 : 15;
        issues.push({
          id: `responsive_overflow_${vp.name.toLowerCase()}`,
          category: 'mobile',
          severity: vp.isMobile ? 'critical' : 'high',
          title: `Horizontal Layout Overflow on ${vp.name} (${vp.width}px)`,
          description: `Page content exceeds screen width by ${layoutData.scrollWidth - layoutData.clientWidth}px, forcing an awkward horizontal scroll bar.`,
          affected_url: url,
          evidence: `Screen width: ${layoutData.clientWidth}px | Document scroll width: ${layoutData.scrollWidth}px`,
          business_impact: 'Frustrating mobile user experience leading to immediate visitor bounce.',
          recommended_solution: 'Set max-width: 100% on container elements and avoid hardcoded pixel widths.',
          technical_complexity: 'medium'
        });
      }

      // Save mobile screenshot for visual evidence
      if (vp.isMobile && !screenshotPath) {
        try {
          const ssDir = path.join(__dirname, '..', '..', 'screenshots');
          if (!fs.existsSync(ssDir)) fs.mkdirSync(ssDir, { recursive: true });
          const filename = `audit_${auditId}_mobile.jpg`;
          const filePath = path.join(ssDir, filename);
          await page.screenshot({ path: filePath, type: 'jpeg', quality: 75, fullPage: false });
          screenshotPath = `/screenshots/${filename}`;
        } catch (e) {
          // ignore screenshot error
        }
      }

    } catch (err) {
      console.warn(`Responsive check caught on ${vp.name}:`, err.message);
    }
  }

  // Restore desktop viewport
  try {
    await page.setViewportSize({ width: 1280, height: 800 });
  } catch (e) {}

  // Check missing meta viewport
  if (!hasViewportMeta) {
    score -= 20;
    issues.push({
      id: 'responsive_missing_meta_viewport',
      category: 'mobile',
      severity: 'critical',
      title: 'Missing <meta name="viewport"> Tag',
      description: 'Without a viewport meta tag, mobile browsers render the site at desktop scale (980px), making text unreadably microscopic.',
      affected_url: url,
      evidence: '<meta name="viewport"> not found in <head>',
      business_impact: 'Google flags site as non-mobile-friendly, incurring ranking penalties.',
      recommended_solution: 'Add <meta name="viewport" content="width=device-width, initial-scale=1.0"> to document head.',
      technical_complexity: 'low'
    });
  }

  return {
    score: Math.max(30, Math.min(100, score)),
    screenshotPath,
    issues
  };
}

module.exports = {
  runResponsiveAudit
};
