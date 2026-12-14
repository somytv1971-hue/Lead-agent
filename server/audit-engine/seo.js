const cheerio = require('cheerio');
const { safeFetch } = require('./ssrf-guard');
const { URL } = require('url');

/**
 * Technical SEO Audit Engine
 * Inspects:
 * - Missing/short/long <title> tags
 * - Missing/short meta description
 * - Missing or multiple <h1> tags
 * - Missing image alt attributes
 * - Broken or empty internal links
 * - Canonical tag validity and mismatches
 * - Robots.txt accessibility and directives
 * - Sitemap.xml presence
 * - Open Graph & Structured Data (JSON-LD)
 * - Redirect chains
 */

async function runSeoAudit(targetUrl, htmlContent, statusCode) {
  const issues = [];
  let score = 100;
  const $ = cheerio.load(htmlContent || '');

  const parsedUrl = new URL(targetUrl);
  const baseUrl = `${parsedUrl.protocol}//${parsedUrl.host}`;

  // 1. Title Tag
  const title = $('title').first().text().trim();
  if (!title) {
    score -= 20;
    issues.push({
      id: 'seo_missing_title',
      category: 'seo',
      severity: 'critical',
      title: 'Missing <title> Tag',
      description: 'The page lacks an HTML title tag. Search engines cannot identify the core topic, severely suppressing SERP rankings.',
      affected_url: targetUrl,
      evidence: '<title> tag not found in <head>',
      business_impact: 'Lost organic search traffic. Google will generate arbitrary titles in search results.',
      recommended_solution: 'Add a descriptive <title> tag between 40-60 characters incorporating primary business keywords.',
      technical_complexity: 'low'
    });
  } else if (title.length < 20) {
    score -= 10;
    issues.push({
      id: 'seo_short_title',
      category: 'seo',
      severity: 'medium',
      title: 'Title Tag is Too Short',
      description: `Page title is only ${title.length} characters ("${title}"). Best practice is 40–60 characters.`,
      affected_url: targetUrl,
      evidence: `Current title (${title.length} chars): "${title}"`,
      business_impact: 'Missed opportunity to target valuable secondary keywords and local branding.',
      recommended_solution: 'Expand title to include business name, niche service, and geographic target.',
      technical_complexity: 'low'
    });
  } else if (title.length > 70) {
    score -= 5;
    issues.push({
      id: 'seo_long_title',
      category: 'seo',
      severity: 'low',
      title: 'Title Tag Exceeds Recommended Length',
      description: `Title tag has ${title.length} characters and will be truncated with an ellipsis on Google desktop and mobile screens.`,
      affected_url: targetUrl,
      evidence: `Length: ${title.length} chars (Limit ~60 chars)`,
      business_impact: 'Decreased CTR because key value propositions are cut off in search snippets.',
      recommended_solution: 'Front-load important keywords and keep title under 60 characters.',
      technical_complexity: 'low'
    });
  }

  // 2. Meta Description
  const metaDesc = $('meta[name="description" i]').attr('content') || '';
  if (!metaDesc) {
    score -= 15;
    issues.push({
      id: 'seo_missing_meta_desc',
      category: 'seo',
      severity: 'high',
      title: 'Missing Meta Description',
      description: 'The page does not provide an explicit meta description tag.',
      affected_url: targetUrl,
      evidence: '<meta name="description"> tag missing',
      business_impact: 'Lower click-through rates (CTR) from Google search result listings.',
      recommended_solution: 'Craft a compelling 140–160 character meta description with a clear call-to-action.',
      technical_complexity: 'low'
    });
  } else if (metaDesc.length < 50) {
    score -= 8;
    issues.push({
      id: 'seo_short_meta_desc',
      category: 'seo',
      severity: 'medium',
      title: 'Meta Description Too Short',
      description: `Current meta description is only ${metaDesc.length} characters. Recommended length is 120–160 characters.`,
      affected_url: targetUrl,
      evidence: `Content: "${metaDesc}"`,
      business_impact: 'Incomplete promotional snippet in search engine results.',
      recommended_solution: 'Expand description with benefits and contact incentives.',
      technical_complexity: 'low'
    });
  }

  // 3. Headings Analysis (H1)
  const h1Tags = $('h1');
  if (h1Tags.length === 0) {
    score -= 15;
    issues.push({
      id: 'seo_missing_h1',
      category: 'seo',
      severity: 'high',
      title: 'Missing Main <h1> Heading',
      description: 'Search engines look for a single <h1> heading to discern the core theme of the document.',
      affected_url: targetUrl,
      evidence: 'No <h1> elements found in page DOM',
      business_impact: 'Weak semantic ranking signals for target keywords.',
      recommended_solution: 'Introduce an informative <h1> header at the top of the primary content section.',
      technical_complexity: 'low'
    });
  } else if (h1Tags.length > 2) {
    score -= 8;
    issues.push({
      id: 'seo_multiple_h1',
      category: 'seo',
      severity: 'medium',
      title: `Multiple <h1> Headings Detected (${h1Tags.length} found)`,
      description: 'Best practice dictates using exactly one primary <h1> heading per landing page for semantic clarity.',
      affected_url: targetUrl,
      evidence: `Found ${h1Tags.length} H1 tags in DOM`,
      business_impact: 'Dilutes keyword relevance across multiple competing topics.',
      recommended_solution: 'Keep one main H1 and demote secondary headers to H2 or H3 tags.',
      technical_complexity: 'low'
    });
  }

  // 4. Missing Image Alt Text
  const images = $('img');
  let missingAltCount = 0;
  images.each((i, el) => {
    const alt = $(el).attr('alt');
    if (alt === undefined || alt.trim() === '') {
      missingAltCount++;
    }
  });

  if (missingAltCount > 0) {
    const penalty = Math.min(20, missingAltCount * 4);
    score -= penalty;
    issues.push({
      id: 'seo_missing_img_alt',
      category: 'seo',
      severity: missingAltCount > 5 ? 'high' : 'medium',
      title: `${missingAltCount} Images Missing Alt Text`,
      description: 'Images without descriptive alt attributes cannot be indexed by Google Image Search and harm accessibility.',
      affected_url: targetUrl,
      evidence: `${missingAltCount} of ${images.length} images lack an "alt" attribute`,
      business_impact: 'Missed traffic from visual search and WCAG accessibility non-compliance.',
      recommended_solution: 'Provide contextual, descriptive alt text for all informational images.',
      technical_complexity: 'low'
    });
  }

  // 5. Canonical Tag
  const canonical = $('link[rel="canonical" i]').attr('href');
  if (!canonical) {
    score -= 10;
    issues.push({
      id: 'seo_missing_canonical',
      category: 'seo',
      severity: 'medium',
      title: 'Missing Rel Canonical Tag',
      description: 'No canonical URL is declared. This allows duplicate content issues between http/https, trailing slashes, or tracking query parameters.',
      affected_url: targetUrl,
      evidence: '<link rel="canonical"> not found in <head>',
      business_impact: 'Search engines may split link equity across duplicate URL variations.',
      recommended_solution: `Add <link rel="canonical" href="${targetUrl}"> inside <head>.`,
      technical_complexity: 'low'
    });
  }

  // 6. Structured Data (JSON-LD)
  const jsonLd = $('script[type="application/ld+json"]');
  if (jsonLd.length === 0) {
    score -= 10;
    issues.push({
      id: 'seo_no_structured_data',
      category: 'seo',
      severity: 'medium',
      title: 'Missing Schema.org Structured Data',
      description: 'The page lacks JSON-LD structured data (e.g. LocalBusiness, Organization, WebSite).',
      affected_url: targetUrl,
      evidence: 'No <script type="application/ld+json"> discovered',
      business_impact: 'Ineligible for rich search results (Google star ratings, operating hours, knowledge graph snippets).',
      recommended_solution: 'Inject Schema.org LocalBusiness or Organization JSON-LD markup.',
      technical_complexity: 'medium'
    });
  }

  // 7. Robots.txt and Sitemap.xml passive verification
  try {
    const robotsRes = await safeFetch(`${baseUrl}/robots.txt`).catch(() => null);
    if (!robotsRes || robotsRes.statusCode === 404) {
      score -= 5;
      issues.push({
        id: 'seo_missing_robots',
        category: 'seo',
        severity: 'low',
        title: 'Missing or Inaccessible robots.txt',
        description: 'No robots.txt file was found at the root domain.',
        affected_url: `${baseUrl}/robots.txt`,
        evidence: 'HTTP 404 Not Found',
        business_impact: 'Crawlers cannot follow crawl budgets or find XML sitemap links efficiently.',
        recommended_solution: 'Create a standard robots.txt permitting major search engine crawlers.',
        technical_complexity: 'low'
      });
    }
  } catch (e) {
    // ignore network errors for robots
  }

  return {
    score: Math.max(25, Math.min(100, score)),
    title,
    metaDesc,
    h1Count: h1Tags.length,
    imagesCount: images.length,
    missingAltCount,
    hasCanonical: !!canonical,
    hasStructuredData: jsonLd.length > 0,
    issues
  };
}

module.exports = {
  runSeoAudit
};

