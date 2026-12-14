const SOCIAL_HOSTS = [
  'linkedin.com',
  'instagram.com',
  'facebook.com',
  'fb.com',
  'twitter.com',
  'x.com',
  'reddit.com',
  'youtube.com',
  'tiktok.com',
  'pinterest.com'
];

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_REGEX = /(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{3,4}[\s.-]?\d{3,5}/g;
const DOMAIN_REGEX = /\b(?:https?:\/\/)?(?:www\.)?([a-zA-Z0-9-]+\.(?:com|net|org|io|co|ae|uk|bd|in|de|fr|au|ca|sg|qa|sa|ai|app|biz|info))\b/gi;

function isSocialHost(hostname) {
  const lower = (hostname || '').toLowerCase();
  return SOCIAL_HOSTS.some(h => lower === h || lower.endsWith('.' + h));
}

function buildSerperQuery({ platform, niche, country, city }) {
  const cleanNiche = (niche || 'Business').trim();
  const cleanCity = city && !city.startsWith('All') ? city.split(',')[0].trim() : '';
  const locationStr = cleanCity ? `${cleanCity} ${country}` : (country || '');

  switch (platform) {
    case 'linkedin':
      return `site:linkedin.com/in/ "${cleanNiche}" "${locationStr}" ("@gmail.com" OR "@yahoo.com" OR "@outlook.com" OR "email" OR "whatsapp")`;
    case 'instagram':
      return `site:instagram.com "${cleanNiche}" "${locationStr}" ("@gmail.com" OR "DM" OR "contact" OR "whatsapp" OR "email")`;
    case 'facebook':
      return `site:facebook.com "${cleanNiche}" "${locationStr}" ("@gmail.com" OR "contact" OR "phone" OR "whatsapp")`;
    case 'twitter':
      return `(site:twitter.com OR site:x.com) "${cleanNiche}" "${locationStr}" ("@gmail.com" OR "email" OR "DM")`;
    case 'reddit':
      return `site:reddit.com ("looking for" OR "need" OR "hiring" OR "seeking") "${cleanNiche}" "${locationStr}"`;
    case 'maps':
      return `${cleanNiche} in ${locationStr}`.trim();
    case 'google':
    default:
      return `"${cleanNiche}" "${locationStr}" ("email" OR "@gmail.com" OR "contact" OR "phone")`;
  }
}

function extractEmails(text) {
  if (!text) return [];
  const matches = text.match(EMAIL_REGEX) || [];
  return [...new Set(matches.map(e => e.toLowerCase()))].filter(
    e => !e.endsWith('.png') && !e.endsWith('.jpg') && !e.endsWith('.jpeg')
  );
}

function extractPhones(text) {
  if (!text) return [];
  const matches = text.match(PHONE_REGEX) || [];
  const valid = [];
  for (const raw of matches) {
    const digits = raw.replace(/\D/g, '');
    // Filter out years, zip codes, or overly long numbers
    if (digits.length >= 8 && digits.length <= 15 && !/^(19|20)\d{2}$/.test(digits)) {
      valid.push(raw.trim());
    }
  }
  return [...new Set(valid)];
}

function extractWebsiteFromOrganic(link, snippet) {
  try {
    if (link) {
      const parsed = new URL(link);
      if (!isSocialHost(parsed.hostname)) {
        return parsed.origin;
      }
    }
  } catch (_) { }

  // Check if snippet mentions a non-social website domain
  if (snippet) {
    const matches = [...snippet.matchAll(DOMAIN_REGEX)];
    for (const m of matches) {
      const domain = m[1].toLowerCase();
      if (!isSocialHost(domain) && !domain.endsWith('gmail.com') && !domain.endsWith('yahoo.com') && !domain.endsWith('outlook.com')) {
        return `https://${domain}`;
      }
    }
  }

  return '';
}

function splitPersonName(fullName) {
  const cleaned = (fullName || '').replace(/[^\p{L}\s.'-]/gu, ' ').trim().replace(/\s+/g, ' ');
  if (!cleaned) return { firstName: '', lastName: '' };
  const parts = cleaned.split(' ');
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' ')
  };
}

function cleanTitleToBusiness(title) {
  if (!title) return '';
  return title
    .replace(/\s*[|•·-]\s*(LinkedIn|Instagram|Facebook|Twitter|X|Reddit).*$/i, '')
    .replace(/on Instagram:.*$/i, '')
    .trim();
}

function extractLeadFromPlace(item, { platform, location }) {
  return {
    id: 'lead_' + Math.random().toString(36).slice(2, 11),
    firstName: '',
    lastName: '',
    businessName: (item.title || '').trim(),
    primaryEmail: '',
    whatsappNumber: (item.phoneNumber || '').trim(),
    websiteUrl: (item.website || '').trim(),
    auditStatus: 'not_audited',
    healthScore: null,
    latestAuditId: null,
    platform,
    location: item.address || location,
    verified: true,
    extractedAt: new Date().toISOString()
  };
}

function extractLeadFromOrganic(item, { platform, location }) {
  const combined = `${item.title || ''} ${item.snippet || ''}`;
  const emails = extractEmails(combined);
  const phones = extractPhones(combined);
  const websiteUrl = extractWebsiteFromOrganic(item.link, item.snippet);

  let firstName = '';
  let lastName = '';
  let businessName = cleanTitleToBusiness(item.title);

  if (platform === 'linkedin' && item.title) {
    // Typical format: "Jane Doe - CEO - Acme Corp | LinkedIn"
    const segments = item.title.replace(/\s*\|\s*LinkedIn.*$/i, '').split(/\s+-\s+/);
    if (segments.length >= 1) {
      const nameParts = splitPersonName(segments[0]);
      firstName = nameParts.firstName;
      lastName = nameParts.lastName;
    }
    if (segments.length >= 3) {
      businessName = segments.slice(2).join(' - ').trim();
    } else if (segments.length === 2) {
      businessName = segments[1].trim();
    }
  } else if ((platform === 'instagram' || platform === 'twitter') && item.title) {
    // Typical format: "Name (@handle) • Instagram photos and videos"
    const nameMatch = item.title.match(/^([^(•|]+)/);
    if (nameMatch) {
      businessName = nameMatch[1].trim();
    }
  }

  return {
    id: 'lead_' + Math.random().toString(36).slice(2, 11),
    firstName,
    lastName,
    businessName: businessName || 'Unknown Business',
    primaryEmail: emails[0] || '',
    whatsappNumber: phones[0] || '',
    websiteUrl,
    auditStatus: 'not_audited',
    healthScore: null,
    latestAuditId: null,
    platform,
    location,
    verified: Boolean(emails[0] || phones[0] || websiteUrl),
    extractedAt: new Date().toISOString()
  };
}

async function callSerper(endpoint, apiKey, payload) {
  const res = await fetch(`https://google.serper.dev/${endpoint}`, {
    method: 'POST',
    headers: {
      'X-API-KEY': apiKey,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Serper API error (${res.status}): ${text || res.statusText}`);
  }

  return res.json();
}

async function enrichWithGemini(rawItems, { platform, location, apiKey, model }) {
  if (!apiKey || rawItems.length === 0) return null;

  const prompt = [
    'Extract B2B/business leads from the following real search results.',
    'Return ONLY a JSON array of objects with keys:',
    'firstName, lastName, businessName, primaryEmail, whatsappNumber, websiteUrl.',
    'Rules: Do NOT invent or guess emails, phone numbers, or websites that are not present in the input. Leave unknown fields as empty string "".',
    `Platform: ${platform}, Location: ${location}`,
    'Input:',
    JSON.stringify(rawItems.slice(0, 25))
  ].join('\n');

  const geminiModel = model || 'gemini-3.8-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' }
    })
  });

  if (!res.ok) {
    throw new Error(`Gemini API error (${res.status})`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;

  const parsed = JSON.parse(text);
  return Array.isArray(parsed) ? parsed : null;
}

function deduplicateLeads(leads) {
  const seen = new Set();
  const result = [];

  for (const lead of leads) {
    const key = (
      lead.primaryEmail ||
      lead.whatsappNumber ||
      `${(lead.businessName || '').toLowerCase()}|${(lead.websiteUrl || '').toLowerCase()}`
    ).trim();

    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(lead);
  }

  return result;
}

/**
 * Generates real leads via Serper API (/places or /search) and optional Gemini enrichment.
 */
async function generateRealLeads({
  platform = 'google',
  niche = 'Business',
  country = 'United States',
  city = '',
  count = 20,
  nonWebsiteOnly = false,
  requireEmail = false,
  requireWhatsapp = false
}) {
  const serperApiKey = process.env.SERPER_API_KEY;
  if (!serperApiKey) {
    throw new Error('SERPER_API_KEY is not configured in .env');
  }

  const targetCount = Math.min(Math.max(parseInt(count, 10) || 20, 1), 100);
  const query = buildSerperQuery({ platform, niche, country, city });
  const locationDisplay = city && !city.startsWith('All') ? `${city}, ${country}` : country;
  const isMaps = platform === 'maps';
  const endpoint = isMaps ? 'places' : 'search';
  const perPage = isMaps ? 20 : 10;
  const maxPages = Math.min(Math.ceil((targetCount * (nonWebsiteOnly ? 2 : 1)) / perPage), 6);

  const rawItems = [];
  for (let page = 1; page <= maxPages; page++) {
    const data = await callSerper(endpoint, serperApiKey, {
      q: query,
      page,
      num: perPage
    });
    const items = isMaps ? (data.places || []) : (data.organic || []);
    if (items.length === 0) break;
    rawItems.push(...items);
    if (rawItems.length >= targetCount * 2) break;
  }

  let extracted = [];
  let usedGemini = false;

  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey && !isMaps && rawItems.length > 0) {
    try {
      const aiLeads = await enrichWithGemini(rawItems, {
        platform,
        location: locationDisplay,
        apiKey: geminiKey,
        model: process.env.GEMINI_MODEL
      });
      if (aiLeads && aiLeads.length > 0) {
        usedGemini = true;
        extracted = aiLeads.map(item => ({
          id: 'lead_' + Math.random().toString(36).slice(2, 11),
          firstName: item.firstName || '',
          lastName: item.lastName || '',
          businessName: item.businessName || 'Unknown Business',
          primaryEmail: item.primaryEmail || '',
          whatsappNumber: item.whatsappNumber || '',
          websiteUrl: item.websiteUrl || '',
          auditStatus: 'not_audited',
          healthScore: null,
          latestAuditId: null,
          platform,
          location: locationDisplay,
          verified: Boolean(item.primaryEmail || item.whatsappNumber || item.websiteUrl),
          extractedAt: new Date().toISOString()
        }));
      }
    } catch (err) {
      console.warn('[LeadGenerator] Gemini enrichment failed, using deterministic parser:', err.message);
    }
  }

  if (extracted.length === 0) {
    extracted = rawItems.map(item =>
      isMaps
        ? extractLeadFromPlace(item, { platform, location: locationDisplay })
        : extractLeadFromOrganic(item, { platform, location: locationDisplay })
    );
  }

  let leads = deduplicateLeads(extracted);

  if (nonWebsiteOnly) {
    leads = leads.filter(l => !l.websiteUrl);
  }

  // Prioritize leads matching contact preferences without discarding all valid results if strict match is empty
  if (requireEmail || requireWhatsapp) {
    const strict = leads.filter(l => {
      if (requireEmail && !l.primaryEmail) return false;
      if (requireWhatsapp && !l.whatsappNumber) return false;
      return true;
    });
    if (strict.length > 0) {
      leads = strict;
    }
  }

  leads = leads.slice(0, targetCount);

  return {
    leads,
    meta: {
      query,
      platform,
      totalRawResults: rawItems.length,
      returnedCount: leads.length,
      usedGemini
    }
  };
}

module.exports = {
  generateRealLeads,
  buildSerperQuery
};

