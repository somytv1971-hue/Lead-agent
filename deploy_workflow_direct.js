const https = require('https');
const fs = require('fs');

const TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIyMzAxNDFmYS04YTUyLTRmZjYtOTcyZi02OGFjNDUyOTA1ZWQiLCJpc3MiOiJuOG4iLCJhdWQiOiJtY3Atc2VydmVyLWFwaSIsImp0aSI6IjBlMTEzNzNlLTk3NWYtNDU3NC05MWE4LTI4MmY1OGVlYWZjNiIsImlhdCI6MTc4Nzk5MDUyMX0.M8pDFJW5IIVL_UPb7cz5iJWEporK8zJSt36qagfbVzc';
const HOSTNAME = 'risuan20-gmail-com.sg-node8n.serverdoor.com';

async function callMcpTool(name, args) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'tools/call',
      params: {
        name: name,
        arguments: args
      }
    });

    const req = https.request({
      hostname: HOSTNAME,
      port: 443,
      path: '/mcp-server/http',
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + TOKEN,
        'Content-Type': 'application/json',
        'Accept': 'application/json, text/event-stream',
        'Content-Length': Buffer.byteLength(postData)
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const lines = data.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            resolve(JSON.parse(line.slice(6)));
          }
        }
        resolve(data);
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

async function main() {
  const sdkCode = `import { workflow, trigger, node, ifElse, merge, splitInBatches, newCredential, expr } from '@n8n/workflow-sdk';

const chatTrigger = trigger('When chat message received', '@n8n/n8n-nodes-langchain.chatTrigger', {
  typeVersion: 1.3,
  options: {}
}).output([{ chatInput: 'LinkedIn real estate agents in Dubai' }]);

const queryBuilder = node('Smart Query Builder', 'n8n-nodes-base.code', {
  typeVersion: 2,
  jsCode: \`const input = $input.first().json;
const rawPrompt = (input.chatInput || '').trim();

let detectedPlatform = 'google';
let isMapsQuery = false;
let isSocial = false;
let isReddit = false;
let cleanNiche = rawPrompt;

const lower = rawPrompt.toLowerCase();

if (lower.includes('linkedin') || lower.includes('linked in')) {
  detectedPlatform = 'linkedin';
  isSocial = true;
  cleanNiche = rawPrompt.replace(/linkedin/gi, '').replace(/linked in/gi, '').trim();
} else if (lower.includes('instagram') || lower.includes('insta')) {
  detectedPlatform = 'instagram';
  isSocial = true;
  cleanNiche = rawPrompt.replace(/instagram/gi, '').replace(/insta/gi, '').trim();
} else if (lower.includes('facebook') || lower.includes('fb')) {
  detectedPlatform = 'facebook';
  isSocial = true;
  cleanNiche = rawPrompt.replace(/facebook/gi, '').replace(/\\\\bfb\\\\b/gi, '').trim();
} else if (lower.includes('twitter') || lower.includes(' x ') || lower.endsWith(' x') || lower.includes('tweet')) {
  detectedPlatform = 'twitter';
  isSocial = true;
  cleanNiche = rawPrompt.replace(/twitter/gi, '').replace(/\\\\bx\\\\b/gi, '').trim();
} else if (lower.includes('reddit')) {
  detectedPlatform = 'reddit';
  isReddit = true;
  cleanNiche = rawPrompt.replace(/reddit/gi, '').trim();
} else if (lower.includes('map') || lower.includes('places') || lower.includes('near me') || lower.includes('local')) {
  detectedPlatform = 'maps';
  isMapsQuery = true;
  cleanNiche = rawPrompt.replace(/maps/gi, '').replace(/google maps/gi, '').trim();
}

let searchQuery = cleanNiche;
if (detectedPlatform === 'linkedin') {
  searchQuery = \\\`site:linkedin.com/in/ "\${cleanNiche}" ("@gmail.com" OR "@yahoo.com" OR "@outlook.com" OR "email" OR "contact" OR "phone")\\\`;
} else if (detectedPlatform === 'instagram') {
  searchQuery = \\\`site:instagram.com "\${cleanNiche}" ("@gmail.com" OR "DM" OR "contact" OR "whatsapp" OR "email")\\\`;
} else if (detectedPlatform === 'facebook') {
  searchQuery = \\\`site:facebook.com "\${cleanNiche}" ("@gmail.com" OR "contact" OR "phone" OR "whatsapp" OR "call")\\\`;
} else if (detectedPlatform === 'twitter') {
  searchQuery = \\\`(site:twitter.com OR site:x.com) "\${cleanNiche}" ("@gmail.com" OR "email" OR "DM" OR "contact")\\\`;
} else if (detectedPlatform === 'reddit') {
  searchQuery = \\\`site:reddit.com ("looking for" OR "need" OR "hiring" OR "recommend" OR "seeking") "\${cleanNiche}"\\\`;
} else if (detectedPlatform === 'google') {
  searchQuery = \\\`"\${cleanNiche}" ("email" OR "@gmail.com" OR "contact" OR "phone")\\\`;
}

return [{
  json: {
    originalPrompt: rawPrompt,
    cleanNiche: cleanNiche || rawPrompt,
    platform: detectedPlatform,
    isMapsQuery: isMapsQuery,
    isSocial: isSocial,
    isReddit: isReddit,
    searchQuery: searchQuery,
    createdAt: new Date().toISOString()
  }
}];\`
}).output([{ originalPrompt: 'LinkedIn real estate agents in Dubai', cleanNiche: 'real estate agents in Dubai', platform: 'linkedin', isMapsQuery: false, isSocial: true, isReddit: false, searchQuery: 'site:linkedin.com/in/ "real estate agents in Dubai" ("@gmail.com" OR "@yahoo.com" OR "@outlook.com" OR "email" OR "contact" OR "phone")', createdAt: '2026-08-30T14:00:00.000Z' }]);

const isMapsIf = ifElse('Is Maps Query?', {
  typeVersion: 2.2,
  conditions: {
    options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 },
    combinator: 'and',
    conditions: [
      {
        id: 'cond-maps',
        leftValue: expr('{{ $json.isMapsQuery }}'),
        operator: { type: 'boolean', operation: 'true', singleValue: true },
        rightValue: ''
      }
    ]
  }
});

const scrapeMaps = node('Scrape Google Maps API', 'n8n-nodes-base.httpRequest', {
  typeVersion: 4.2,
  method: 'POST',
  url: 'https://google.serper.dev/places',
  sendHeaders: true,
  headerParameters: {
    parameters: [
      { name: 'X-API-KEY', value: '1f50343fa57cc4f273eba14c55759eb7eceb35cf' },
      { name: 'Content-Type', value: 'application/json' }
    ]
  },
  sendBody: true,
  specifyBody: 'json',
  jsonBody: expr('{{ JSON.stringify({ q: $json.cleanNiche, num: 20 }) }}')
}).output([{ places: [{ title: 'Dubai Luxury Realty', address: 'Downtown Dubai', phoneNumber: '+97141234567', website: 'https://dubailuxury.ae', category: 'Real estate agency', rating: 4.8, ratingCount: 120 }] }]);

const processMaps = node('Process Maps Results', 'n8n-nodes-base.code', {
  typeVersion: 2,
  jsCode: \`const item = $input.first().json;
const places = item.places || [];
const original = $('Smart Query Builder').first().json;

return places.map(p => ({
  json: {
    rawTitle: p.title || '',
    rawSnippet: \\\`Address: \${p.address || ''} | Phone: \${p.phoneNumber || ''} | Category: \${p.category || ''} | Rating: \${p.rating || ''} (\${p.ratingCount || 0} reviews)\\\`,
    url: p.website || '',
    platform: 'Google Maps',
    phone: p.phoneNumber || '',
    address: p.address || '',
    category: p.category || '',
    rating: p.rating || null,
    searchQuery: original.originalPrompt
  }
}));\`
}).output([{ rawTitle: 'Dubai Luxury Realty', rawSnippet: 'Address: Downtown Dubai | Phone: +97141234567 | Category: Real estate agency | Rating: 4.8 (120 reviews)', url: 'https://dubailuxury.ae', platform: 'Google Maps', phone: '+97141234567', address: 'Downtown Dubai', category: 'Real estate agency', rating: 4.8, searchQuery: 'Dubai Luxury Realty' }]);

const setupPagination = node('Setup Pagination', 'n8n-nodes-base.code', {
  typeVersion: 2,
  jsCode: \`const queryData = $('Smart Query Builder').first().json;
const pages = [1, 2, 3];

return pages.map(page => ({
  json: {
    page: page,
    searchQuery: queryData.searchQuery,
    platform: queryData.platform,
    originalPrompt: queryData.originalPrompt
  }
}));\`
}).output([{ page: 1, searchQuery: 'site:linkedin.com/in/ "real estate agents in Dubai" ("@gmail.com" OR "@yahoo.com" OR "@outlook.com" OR "email" OR "contact" OR "phone")', platform: 'linkedin', originalPrompt: 'LinkedIn real estate agents in Dubai' }]);

const pageLoop = splitInBatches('Loop Over Search Pages', {
  typeVersion: 3,
  batchSize: 1
});

const serperSearch = node('Custom Google & Social Search API', 'n8n-nodes-base.httpRequest', {
  typeVersion: 4.2,
  method: 'POST',
  url: 'https://google.serper.dev/search',
  sendHeaders: true,
  headerParameters: {
    parameters: [
      { name: 'X-API-KEY', value: '1f50343fa57cc4f273eba14c55759eb7eceb35cf' },
      { name: 'Content-Type', value: 'application/json' }
    ]
  },
  sendBody: true,
  specifyBody: 'json',
  jsonBody: expr('{{ JSON.stringify({ q: $json.searchQuery, page: $json.page, num: 10 }) }}')
}).output([{ organic: [{ title: 'John Doe - Senior Property Broker - Apex Real Estate | LinkedIn', link: 'https://linkedin.com/in/johndoe-dubai', snippet: 'Top performing real estate consultant in Dubai Marina & Palm Jumeirah. Contact: john.doe@gmail.com | +971 50 123 4567', position: 1 }] }]);

const flattenSearch = node('Flatten Search Items', 'n8n-nodes-base.code', {
  typeVersion: 2,
  jsCode: \`const items = $input.all();
const queryMeta = $('Smart Query Builder').first().json;
const output = [];

for (const item of items) {
  const organic = item.json.organic || [];
  for (const r of organic) {
    output.push({
      json: {
        rawTitle: r.title || '',
        rawSnippet: r.snippet || '',
        url: r.link || '',
        platform: queryMeta.platform.toUpperCase(),
        searchQuery: queryMeta.originalPrompt,
        position: r.position || 0
      }
    });
  }
}

return output;\`
}).output([{ rawTitle: 'John Doe - Senior Property Broker', rawSnippet: 'Top performing real estate consultant in Dubai. Contact: john.doe@gmail.com', url: 'https://linkedin.com/in/johndoe-dubai', platform: 'LINKEDIN', searchQuery: 'LinkedIn real estate agents in Dubai', position: 1 }]);

const combineCandidates = merge('Combine All Candidates', {
  typeVersion: 3.2,
  mode: 'combine',
  combinationMode: 'multiplex'
});

const dedupCandidates = node('Deduplicate Candidate URLs', 'n8n-nodes-base.removeDuplicates', {
  typeVersion: 2,
  compare: 'selectedFields',
  fieldsToCompare: {
    fields: [{ fieldName: 'url' }]
  }
}).output([{ rawTitle: 'John Doe - Senior Property Broker', rawSnippet: 'Top performing real estate consultant in Dubai. Contact: john.doe@gmail.com', url: 'https://linkedin.com/in/johndoe-dubai', platform: 'LINKEDIN', searchQuery: 'LinkedIn real estate agents in Dubai' }]);

const prepAiPayload = node('Prepare AI Extraction Payload', 'n8n-nodes-base.code', {
  typeVersion: 2,
  jsCode: \`const items = $input.all();
const queryInfo = $('Smart Query Builder').first().json;

const candidatesList = items.map((item, idx) => {
  const j = item.json;
  return {
    id: idx + 1,
    platform: j.platform || queryInfo.platform,
    title: j.rawTitle,
    snippet: j.rawSnippet,
    url: j.url,
    knownPhone: j.phone || ''
  };
});

return [{
  json: {
    query: queryInfo.originalPrompt,
    targetPlatform: queryInfo.platform,
    candidates: candidatesList,
    totalCandidates: candidatesList.length
  }
}];\`
}).output([{ query: 'LinkedIn real estate agents in Dubai', targetPlatform: 'linkedin', candidates: [{ id: 1, platform: 'LINKEDIN', title: 'John Doe - Senior Property Broker', snippet: 'Top performing real estate consultant. Contact: john.doe@gmail.com', url: 'https://linkedin.com/in/johndoe-dubai', knownPhone: '' }], totalCandidates: 1 }]);

const geminiExtractor = node('Gemini AI Lead Extractor', 'n8n-nodes-base.httpRequest', {
  typeVersion: 4.2,
  method: 'POST',
  url: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',
  sendQuery: true,
  queryParameters: {
    parameters: [
      { name: 'key', value: expr("{{ $env.GEMINI_API_KEY || 'AIzaSy_YOUR_GEMINI_KEY' }}") }
    ]
  },
  sendHeaders: true,
  headerParameters: {
    parameters: [{ name: 'Content-Type', value: 'application/json' }]
  },
  sendBody: true,
  specifyBody: 'json',
  jsonBody: expr('{\\n  "contents": [\\n    {\\n      "parts": [\\n        {\\n          "text": "You are a world-class AI Lead Generation Specialist. Extract structured B2B/B2C leads from these search results.\\\\nUser Intent: " + $json.query + "\\\\nCandidates: " + JSON.stringify($json.candidates) + "\\\\n\\\\nReturn ONLY valid JSON matching: { \\\\"leads\\\\": [ { \\\\"firstName\\\\": \\\\"\\\\", \\\\"lastName\\\\": \\\\"\\\\", \\\\"jobTitle\\\\": \\\\"\\\\", \\\\"businessName\\\\": \\\\"\\\\", \\\\"primaryEmail\\\\": \\\\"\\\\", \\\\"whatsappNumber\\\\": \\\\"\\\\", \\\\"platform\\\\": \\\\"\\\\", \\\\"url\\\\": \\\\"\\\\", \\\\"description\\\\": \\\\"\\\\", \\\\"leadScore\\\\": 85 } ] }"\\n        }\\n      ]\\n    }\\n  ],\\n  "generationConfig": { "responseMimeType": "application/json", "temperature": 0.2 }\\n}')
}).onError('continueRegularOutput').output([{ candidates: [{ content: { parts: [{ text: '{"leads":[{"firstName":"John","lastName":"Doe","jobTitle":"Senior Property Broker","businessName":"Apex Real Estate","primaryEmail":"john.doe@gmail.com","whatsappNumber":"+971501234567","platform":"LinkedIn","url":"https://linkedin.com/in/johndoe-dubai","description":"Top performing real estate consultant in Dubai","leadScore":95}]}' }] } }] }]);

const formatLeads = node('Format & Normalize Leads', 'n8n-nodes-base.code', {
  typeVersion: 2,
  jsCode: \`const input = $input.first().json;
const originalQuery = $('Smart Query Builder').first().json.originalPrompt;
const candidates = $('Prepare AI Extraction Payload').first().json.candidates || [];

let extractedLeads = [];

try {
  if (input.candidates && input.candidates[0] && input.candidates[0].content) {
    const rawText = input.candidates[0].content.parts[0].text;
    const parsed = JSON.parse(rawText);
    if (parsed && Array.isArray(parsed.leads)) {
      extractedLeads = parsed.leads;
    }
  }
} catch (err) {
  console.log('AI Parsing fallback triggered:', err.message);
}

if (!extractedLeads || extractedLeads.length === 0) {
  extractedLeads = candidates.map(c => {
    const text = (c.title || '') + ' ' + (c.snippet || '');
    const emailMatch = text.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\\\.[a-zA-Z]{2,})/);
    const phoneMatch = text.match(/(\\\\+?[0-9]{1,4}[\\\\s-]?)?(\\\\(?[0-9]{2,5}\\\\)?[\\\\s-]?)?[0-9]{3,4}[\\\\s-]?[0-9]{3,4}/);
    
    let cleanTitle = (c.title || '').split(/[-|–•]/)[0].trim();
    let nameParts = cleanTitle.split(' ');
    let fName = nameParts[0] || '';
    let lName = nameParts.slice(1).join(' ') || '';

    return {
      firstName: fName,
      lastName: lName,
      jobTitle: '',
      businessName: cleanTitle,
      primaryEmail: emailMatch ? emailMatch[0] : '',
      whatsappNumber: phoneMatch ? phoneMatch[0] : (c.knownPhone || ''),
      platform: c.platform || 'WEB',
      url: c.url,
      description: c.snippet || '',
      leadScore: emailMatch ? 80 : 50
    };
  });
}

return extractedLeads.map(l => ({
  json: {
    'First Name': l.firstName || '',
    'Last Name': l.lastName || '',
    'Business Name': l.businessName || l.jobTitle || '',
    'Job Title': l.jobTitle || '',
    'Primary Email': l.primaryEmail || '',
    'Whatsapp number': l.whatsappNumber || '',
    'Platform': l.platform || 'General',
    'URL': l.url || '',
    'Description': l.description || '',
    'Lead Score': l.leadScore || 50,
    'Search Query': originalQuery,
    'Created Date': new Date().toISOString().split('T')[0]
  }
}));\`
}).output([{ 'First Name': 'John', 'Last Name': 'Doe', 'Business Name': 'Apex Real Estate', 'Job Title': 'Senior Property Broker', 'Primary Email': 'john.doe@gmail.com', 'Whatsapp number': '+971501234567', 'Platform': 'LinkedIn', 'URL': 'https://linkedin.com/in/johndoe-dubai', 'Description': 'Top performing real estate consultant in Dubai', 'Lead Score': 95, 'Search Query': 'LinkedIn real estate agents in Dubai', 'Created Date': '2026-08-30' }]);

const filterValid = ifElse('Filter Valid Leads', {
  typeVersion: 2.2,
  conditions: {
    options: { caseSensitive: false, leftValue: '', typeValidation: 'strict', version: 2 },
    combinator: 'or',
    conditions: [
      {
        id: 'cond-email',
        leftValue: expr("{{ $json['Primary Email'] }}"),
        operator: { type: 'string', operation: 'notEmpty', singleValue: true },
        rightValue: ''
      },
      {
        id: 'cond-phone',
        leftValue: expr("{{ $json['Whatsapp number'] }}"),
        operator: { type: 'string', operation: 'notEmpty', singleValue: true },
        rightValue: ''
      },
      {
        id: 'cond-url',
        leftValue: expr("{{ $json['URL'] }}"),
        operator: { type: 'string', operation: 'notEmpty', singleValue: true },
        rightValue: ''
      }
    ]
  }
});

const finalDedup = node('Final Deduplication', 'n8n-nodes-base.removeDuplicates', {
  typeVersion: 2,
  compare: 'selectedFields',
  fieldsToCompare: {
    fields: [{ fieldName: 'URL' }]
  }
}).output([{ 'First Name': 'John', 'Last Name': 'Doe', 'Business Name': 'Apex Real Estate', 'Primary Email': 'john.doe@gmail.com', 'Whatsapp number': '+971501234567', 'URL': 'https://linkedin.com/in/johndoe-dubai' }]);

const saveSheets = node('Append Leads to Google Sheets', 'n8n-nodes-base.googleSheets', {
  typeVersion: 4.7,
  operation: 'append',
  documentId: {
    __rl: true,
    mode: 'id',
    value: '10UKcmZPenW_8JjV6Tm0QDkyeT72mObLjexZwTpnKKls'
  },
  sheetName: {
    __rl: true,
    mode: 'list',
    value: 'gid=0'
  },
  columns: {
    mappingMode: 'autoMapInputData',
    value: {
      'First Name': expr("{{ $json['First Name'] }}"),
      'Last Name': expr("{{ $json['Last Name'] }}"),
      'Business Name': expr("{{ $json['Business Name'] }}"),
      'Primary Email': expr("{{ $json['Primary Email'] }}"),
      'Whatsapp number': expr("{{ $json['Whatsapp number'] }}")
    },
    matchingColumns: [],
    schema: [
      { id: 'First Name', displayName: 'First Name', type: 'string', required: false, display: true },
      { id: 'Last Name', displayName: 'Last Name', type: 'string', required: false, display: true },
      { id: 'Business Name', displayName: 'Business Name', type: 'string', required: false, display: true },
      { id: 'Primary Email', displayName: 'Primary Email', type: 'string', required: false, display: true },
      { id: 'Whatsapp number', displayName: 'Whatsapp number', type: 'string', required: false, display: true }
    ],
    attemptToConvertTypes: false,
    convertFieldsToString: false
  },
  credentials: {
    googleSheetsOAuth2Api: newCredential('Google Sheets account')
  }
}).onError('continueRegularOutput').output([{ success: true }]);

export default workflow('Multi-Platform AI Lead Generator (Google, LinkedIn, FB, Insta, X, Reddit)')
  .add(
    chatTrigger
      .to(queryBuilder)
      .to(
        isMapsIf
          .onTrue(scrapeMaps.to(processMaps).to(combineCandidates.input(0)))
          .onFalse(
            setupPagination.to(
              pageLoop
                .onEachBatch(serperSearch.to(flattenSearch))
                .to(combineCandidates.input(1))
            )
          )
      )
  )
  .add(
    combineCandidates
      .to(dedupCandidates)
      .to(prepAiPayload)
      .to(geminiExtractor)
      .to(formatLeads)
      .to(filterValid.onTrue(finalDedup.to(saveSheets)))
  );
`;

  console.log('Validating workflow SDK code with validate_workflow...');
  const val = await callMcpTool('validate_workflow', { code: sdkCode });
  console.log('Validation output:', JSON.stringify(val, null, 2));

  if (!val.result?.structuredContent?.errors?.length && !val.result?.content?.[0]?.text?.includes('error')) {
    console.log('\nCreating workflow in n8n via create_workflow_from_code...');
    const createRes = await callMcpTool('create_workflow_from_code', {
      code: sdkCode,
      name: 'Multi-Platform AI Lead Generator (Google, LinkedIn, FB, Insta, X, Reddit)',
      description: 'Autonomous AI lead generation workflow supporting LinkedIn, Instagram, Facebook, Twitter, Reddit, Google Search and Maps into Google Sheets.',
      versionName: 'Initial Multi-Platform AI Lead Generator',
      versionDescription: 'Complete workflow with smart query builder, Gemini AI extraction and Google Sheets export'
    });
    console.log('Creation response:', JSON.stringify(createRes, null, 2));
  }
}

main().catch(console.error);
