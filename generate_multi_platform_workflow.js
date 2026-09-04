const fs = require('fs');
const path = require('path');

const SERPER_API_KEY = "1f50343fa57cc4f273eba14c55759eb7eceb35cf";
const GOOGLE_SHEETS_CRED_ID = "XABjsVa5b13EPjeW";
const GOOGLE_SHEETS_DOC_ID = "10UKcmZPenW_8JjV6Tm0QDkyeT72mObLjexZwTpnKKls";

const workflow = {
  id: "lead-ai-multi-platform-v1",
  name: "Multi-Platform AI Lead Generator (Google, LinkedIn, FB, Insta, X, Reddit)",
  active: false,
  nodes: [
    // 1. Trigger
    {
      parameters: {
        options: {}
      },
      id: "node-chat-trigger",
      name: "When chat message received",
      type: "@n8n/n8n-nodes-langchain.chatTrigger",
      position: [-600, 300],
      webhookId: "multi-platform-lead-chat",
      typeVersion: 1.3
    },

    // 2. Smart Platform Classifier & Query Builder
    {
      parameters: {
        jsCode: `// Multi-Platform Query Builder & Classifier
const input = $input.first().json;
const rawPrompt = (input.chatInput || '').trim();

let detectedPlatform = 'google';
let isMapsQuery = false;
let isSocial = false;
let isReddit = false;
let cleanNiche = rawPrompt;

const lower = rawPrompt.toLowerCase();

// Check for custom limit in prompt (default 3 pages / 30 leads)
let targetCount = 30;
const numMatch = rawPrompt.match(/\\b(10|20|30|40|50|60)\\b/);
if (numMatch) {
  targetCount = parseInt(numMatch[1], 10);
  cleanNiche = cleanNiche.replace(new RegExp('\\\\b' + numMatch[1] + '\\\\b', 'g'), '').trim();
}
const totalPages = Math.min(Math.max(Math.ceil(targetCount / 10), 1), 3);

if (lower.includes('linkedin') || lower.includes('linked in')) {
  detectedPlatform = 'linkedin';
  isSocial = true;
  cleanNiche = cleanNiche.replace(/linkedin/gi, '').replace(/linked in/gi, '').trim();
} else if (lower.includes('instagram') || lower.includes('insta')) {
  detectedPlatform = 'instagram';
  isSocial = true;
  cleanNiche = cleanNiche.replace(/instagram/gi, '').replace(/insta/gi, '').trim();
} else if (lower.includes('facebook') || lower.includes('fb')) {
  detectedPlatform = 'facebook';
  isSocial = true;
  cleanNiche = cleanNiche.replace(/facebook/gi, '').replace(/\\bfb\\b/gi, '').trim();
} else if (lower.includes('twitter') || lower.includes(' x ') || lower.endsWith(' x') || lower.includes('tweet')) {
  detectedPlatform = 'twitter';
  isSocial = true;
  cleanNiche = cleanNiche.replace(/twitter/gi, '').replace(/\\bx\\b/gi, '').trim();
} else if (lower.includes('reddit')) {
  detectedPlatform = 'reddit';
  isReddit = true;
  cleanNiche = cleanNiche.replace(/reddit/gi, '').trim();
} else if (lower.includes('map') || lower.includes('places') || lower.includes('near me') || lower.includes('local')) {
  detectedPlatform = 'maps';
  isMapsQuery = true;
  cleanNiche = cleanNiche.replace(/maps/gi, '').replace(/google maps/gi, '').trim();
}

// Clean up extra spaces/words like "find", "get", "leads"
cleanNiche = cleanNiche.replace(/^(find|get|scrape|collect|search for)\s+/i, '').trim();

// Construct Specialized Dork Queries
let searchQuery = cleanNiche;
if (detectedPlatform === 'linkedin') {
  searchQuery = 'site:linkedin.com/in/ "' + cleanNiche + '" ("@gmail.com" OR "@yahoo.com" OR "@outlook.com" OR "email" OR "contact" OR "phone")';
} else if (detectedPlatform === 'instagram') {
  searchQuery = 'site:instagram.com "' + cleanNiche + '" ("@gmail.com" OR "DM" OR "contact" OR "whatsapp" OR "email")';
} else if (detectedPlatform === 'facebook') {
  searchQuery = 'site:facebook.com "' + cleanNiche + '" ("@gmail.com" OR "contact" OR "phone" OR "whatsapp" OR "call")';
} else if (detectedPlatform === 'twitter') {
  searchQuery = '(site:twitter.com OR site:x.com) "' + cleanNiche + '" ("@gmail.com" OR "email" OR "DM" OR "contact")';
} else if (detectedPlatform === 'reddit') {
  searchQuery = 'site:reddit.com ("looking for" OR "need" OR "hiring" OR "recommend" OR "seeking") "' + cleanNiche + '"';
} else if (detectedPlatform === 'google') {
  searchQuery = '"' + cleanNiche + '" ("email" OR "@gmail.com" OR "contact" OR "phone")';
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
    totalPages: totalPages,
    targetCount: targetCount,
    createdAt: new Date().toISOString()
  }
}];`
      },
      id: "node-query-builder",
      name: "Smart Query Builder",
      type: "n8n-nodes-base.code",
      position: [-380, 300],
      typeVersion: 2
    },

    // 3. Routing Switch (Maps vs Search/Social)
    {
      parameters: {
        conditions: {
          options: {
            caseSensitive: true,
            leftValue: "",
            typeValidation: "strict",
            version: 2
          },
          combinator: "and",
          conditions: [
            {
              id: "cond-is-maps",
              operator: {
                type: "boolean",
                operation: "true",
                singleValue: true
              },
              leftValue: "={{ $json.isMapsQuery }}",
              rightValue: ""
            }
          ]
        },
        options: {}
      },
      id: "node-route-switch",
      name: "Is Maps Query?",
      type: "n8n-nodes-base.if",
      position: [-160, 300],
      typeVersion: 2.2
    },

    // 4A. Google Maps Places Search (Serper)
    {
      parameters: {
        method: "POST",
        url: "https://google.serper.dev/places",
        sendHeaders: true,
        headerParameters: {
          parameters: [
            {
              name: "X-API-KEY",
              value: SERPER_API_KEY
            },
            {
              name: "Content-Type",
              value: "application/json"
            }
          ]
        },
        sendBody: true,
        specifyBody: "json",
        jsonBody: "={{ JSON.stringify({ q: $json.cleanNiche, num: 20 }) }}",
        options: {}
      },
      id: "node-serper-maps",
      name: "Scrape Google Maps API",
      type: "n8n-nodes-base.httpRequest",
      position: [80, 160],
      typeVersion: 4.2
    },

    // 4A-2. Process Google Maps Candidates
    {
      parameters: {
        jsCode: `const item = $input.first().json;
const places = item.places || [];
const original = $('Smart Query Builder').first().json;

return places.map(p => ({
  json: {
    rawTitle: p.title || '',
    rawSnippet: \`Address: \${p.address || ''} | Phone: \${p.phoneNumber || ''} | Category: \${p.category || ''} | Rating: \${p.rating || ''} (\${p.ratingCount || 0} reviews)\`,
    url: p.website || '',
    platform: 'Google Maps',
    phone: p.phoneNumber || '',
    address: p.address || '',
    category: p.category || '',
    rating: p.rating || null,
    searchQuery: original.originalPrompt
  }
}));`
      },
      id: "node-process-maps",
      name: "Process Maps Results",
      type: "n8n-nodes-base.code",
      position: [300, 160],
      typeVersion: 2
    },

    // 4B. Pagination Setup for Multi-Page Search (3 Pages = 30 Leads)
    {
      parameters: {
        jsCode: `const queryData = $('Smart Query Builder').first().json;
const totalPages = queryData.totalPages || 3;
const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

return pages.map(page => ({
  json: {
    page: page,
    searchQuery: queryData.searchQuery,
    platform: queryData.platform,
    originalPrompt: queryData.originalPrompt
  }
}));`
      },
      id: "node-set-pagination",
      name: "Setup Pagination",
      type: "n8n-nodes-base.code",
      position: [80, 440],
      typeVersion: 2
    },

    // 4B-2. Split in Batches (Loop)
    {
      parameters: {
        batchSize: 1,
        options: {}
      },
      id: "node-page-loop",
      name: "Loop Over Search Pages",
      type: "n8n-nodes-base.splitInBatches",
      position: [280, 440],
      typeVersion: 3
    },

    // 4B-3. Serper Search API
    {
      parameters: {
        method: "POST",
        url: "https://google.serper.dev/search",
        sendHeaders: true,
        headerParameters: {
          parameters: [
            {
              name: "X-API-KEY",
              value: SERPER_API_KEY
            },
            {
              name: "Content-Type",
              value: "application/json"
            }
          ]
        },
        sendBody: true,
        specifyBody: "json",
        jsonBody: "={{ JSON.stringify({ q: $json.searchQuery, page: $json.page, num: 10 }) }}",
        options: {}
      },
      id: "node-serper-search",
      name: "Custom Google & Social Search API",
      type: "n8n-nodes-base.httpRequest",
      position: [480, 440],
      typeVersion: 4.2
    },

    // 4B-4. Flatten Search Results
    {
      parameters: {
        jsCode: `const items = $input.all();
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

return output;`
      },
      id: "node-flatten-search",
      name: "Flatten Search Items",
      type: "n8n-nodes-base.code",
      position: [700, 440],
      typeVersion: 2
    },

    // 5. Filter & Exclude Duplicates Before AI
    {
      parameters: {
        compare: "selectedFields",
        fieldsToCompare: "url",
        options: {}
      },
      id: "node-dedup-candidates",
      name: "Deduplicate Candidate URLs",
      type: "n8n-nodes-base.removeDuplicates",
      position: [950, 300],
      typeVersion: 2
    },

    // 6. Batch Preparation for Gemini AI Extraction
    {
      parameters: {
        jsCode: `const items = $input.all();
const queryInfo = $('Smart Query Builder').first().json;

// Prepare batch payload for Gemini AI to extract leads accurately in one go
const candidatesList = items.map((item, idx) => {
  const j = item.json;
  return {
    id: idx + 1,
    platform: j.platform || queryInfo.platform,
    title: j.rawTitle || '',
    snippet: j.rawSnippet || '',
    url: j.url || '',
    knownPhone: j.phone || ''
  };
});

const promptText = 'You are a world-class AI Lead Generation Specialist. Extract structured B2B/B2C leads from these search results.\\n\\nUser Intent: ' + (queryInfo.originalPrompt || '') + '\\nTarget Platform: ' + (queryInfo.platform || '') + '\\n\\nCandidates Data:\\n' + JSON.stringify(candidatesList) + '\\n\\nExtraction Rules:\\n1. Extract contact person (First Name, Last Name). If only a business name is present, extract First Name and Last Name from business owner or doctor or leave empty.\\n2. Business Name: The exact business or company name.\\n3. Primary Email: Extract any email address found in snippet, title, or bio.\\n4. Whatsapp Number / Phone: Use the knownPhone provided in candidates data or any phone number in snippet. Do NOT leave empty if knownPhone is provided!\\n\\nReturn ONLY a valid JSON object matching this schema:\\n{\\n  "leads": [\\n    {\\n      "firstName": "",\\n      "lastName": "",\\n      "jobTitle": "",\\n      "businessName": "",\\n      "primaryEmail": "",\\n      "whatsappNumber": ""\\n    }\\n  ]\\n}';

const geminiPayload = {
  contents: [
    {
      parts: [
        {
          text: promptText
        }
      ]
    }
  ],
  generationConfig: {
    responseMimeType: 'application/json',
    temperature: 0.2
  }
};

return [{
  json: {
    query: queryInfo.originalPrompt,
    targetPlatform: queryInfo.platform,
    candidates: candidatesList,
    totalCandidates: candidatesList.length,
    geminiPayload: geminiPayload
  }
}];`
      },
      id: "node-prep-ai-payload",
      name: "Prepare AI Extraction Payload",
      type: "n8n-nodes-base.code",
      position: [1180, 300],
      typeVersion: 2
    },

    // 7. Google Gemini AI Lead Extractor Node (HTTP API with Structured Schema)
    {
      parameters: {
        method: "POST",
        url: "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
        sendQuery: true,
        queryParameters: {
          parameters: [
            {
              name: "key",
              value: "AQ.Ab8RN6K_k-zoJD2EosD9K6RkFFHPlvrplWGPhWSwkXzeTpC4dg"
            }
          ]
        },
        sendHeaders: true,
        headerParameters: {
          parameters: [
            {
              name: "Content-Type",
              value: "application/json"
            }
          ]
        },
        sendBody: true,
        specifyBody: "json",
        jsonBody: "={{ JSON.stringify($json.geminiPayload) }}",
        options: {}
      },
      id: "node-gemini-extractor",
      name: "Gemini AI Lead Extractor",
      type: "n8n-nodes-base.httpRequest",
      position: [1400, 300],
      typeVersion: 4.2,
      onError: "continueRegularOutput",
      retryOnFail: true,
      maxTries: 3,
      waitBetweenTries: 2000
    },

    // 8. Format & Fallback Parser Node
    {
      parameters: {
        jsCode: `// Parse Gemini AI structured output with guaranteed contact mapping
const input = $input.first().json;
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

// Map each candidate and merge AI output + candidate phone/emails
return candidates.map((c, idx) => {
  const ai = extractedLeads[idx] || {};
  const text = (c.title || '') + ' ' + (c.snippet || '');
  const emailMatch = text.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})/);
  
  let fName = ai.firstName || '';
  let lName = ai.lastName || '';
  if (!fName && c.title && (c.title.startsWith('Dr.') || c.title.startsWith('Mr.') || c.title.includes('-'))) {
    const clean = c.title.replace(/^(Dr\.|Mr\.|Mrs\.|Ms\.|Prof\.)\\s+/i, '').split(/[-|–•]/)[0].trim();
    const parts = clean.split(/\\s+/);
    if (parts.length > 1) {
      fName = parts[0];
      lName = parts.slice(1).join(' ');
    }
  }

  const businessName = ai.businessName || c.title || '';
  const primaryEmail = ai.primaryEmail || (emailMatch ? emailMatch[0] : '');
  const whatsappNumber = ai.whatsappNumber || c.knownPhone || '';

  return {
    json: {
      "First Name": fName,
      "Last Name": lName,
      "Business Name": businessName,
      "Primary Email": primaryEmail,
      "Whatsapp number": whatsappNumber
    }
  };
});`
      },
      id: "node-format-leads",
      name: "Format & Normalize Leads",
      type: "n8n-nodes-base.code",
      position: [1620, 300],
      typeVersion: 2
    },

    // 9. Filter Empty or Invalid Rows
    {
      parameters: {
        conditions: {
          options: {
            caseSensitive: false,
            leftValue: "",
            typeValidation: "strict",
            version: 2
          },
          combinator: "or",
          conditions: [
            {
              id: "cond-has-email",
              operator: {
                type: "string",
                operation: "notEmpty",
                singleValue: true
              },
              leftValue: "={{ $json['Primary Email'] }}",
              rightValue: ""
            },
            {
              id: "cond-has-phone",
              operator: {
                type: "string",
                operation: "notEmpty",
                singleValue: true
              },
              leftValue: "={{ $json['Whatsapp number'] }}",
              rightValue: ""
            },
            {
              id: "cond-has-biz",
              operator: {
                type: "string",
                operation: "notEmpty",
                singleValue: true
              },
              leftValue: "={{ $json['Business Name'] }}",
              rightValue: ""
            }
          ]
        },
        options: {}
      },
      id: "node-filter-valid",
      name: "Filter Valid Leads",
      type: "n8n-nodes-base.if",
      position: [1840, 300],
      typeVersion: 2.2
    },

    // 10. Intelligent In-Memory Deduplication (Email, Phone, Business Name)
    {
      parameters: {
        jsCode: `// Multi-Field Deduplication Engine (Email, Phone, Business Name)
const items = $input.all();

const seenEmails = new Set();
const seenPhones = new Set();
const seenBusinesses = new Set();
const uniqueLeads = [];

for (const item of items) {
  const l = item.json || {};
  const email = (l['Primary Email'] || '').toString().trim().toLowerCase();
  const phone = (l['Whatsapp number'] || '').toString().replace(/\\D/g, '');
  const biz = (l['Business Name'] || '').toString().trim().toLowerCase();

  // Skip duplicate within the batch
  const isDuplicateEmail = email && seenEmails.has(email);
  const isDuplicatePhone = phone.length >= 7 && seenPhones.has(phone);
  const isDuplicateBiz = biz && seenBusinesses.has(biz);

  if (isDuplicateEmail || isDuplicatePhone || isDuplicateBiz) {
    continue; // Skip duplicate!
  }

  if (email) seenEmails.add(email);
  if (phone.length >= 7) seenPhones.add(phone);
  if (biz) seenBusinesses.add(biz);

  uniqueLeads.push(item);
}

return uniqueLeads;`
      },
      id: "node-dedup-leads",
      name: "Deduplicate Unique Leads",
      type: "n8n-nodes-base.code",
      position: [2060, 300],
      typeVersion: 2
    },

    // 11. Save to Google Sheets
    {
      parameters: {
        operation: "append",
        documentId: {
          __rl: true,
          mode: "id",
          value: GOOGLE_SHEETS_DOC_ID,
          cachedResultName: "Leads Database",
          cachedResultUrl: `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEETS_DOC_ID}/edit`
        },
        sheetName: {
          __rl: true,
          mode: "list",
          value: "gid=0",
          cachedResultName: "Sheet1",
          cachedResultUrl: `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEETS_DOC_ID}/edit#gid=0`
        },
        columns: {
          mappingMode: "autoMapInputData",
          value: {
            "First Name": "={{ $json['First Name'] }}",
            "Last Name": "={{ $json['Last Name'] }}",
            "Business Name": "={{ $json['Business Name'] }}",
            "Primary Email": "={{ $json['Primary Email'] }}",
            "Whatsapp number": "={{ $json['Whatsapp number'] }}"
          },
          matchingColumns: [],
          schema: [
            {
              id: "First Name",
              displayName: "First Name",
              type: "string",
              required: false,
              display: true
            },
            {
              id: "Last Name",
              displayName: "Last Name",
              type: "string",
              required: false,
              display: true
            },
            {
              id: "Business Name",
              displayName: "Business Name",
              type: "string",
              required: false,
              display: true
            },
            {
              id: "Primary Email",
              displayName: "Primary Email",
              type: "string",
              required: false,
              display: true
            },
            {
              id: "Whatsapp number",
              displayName: "Whatsapp number",
              type: "string",
              required: false,
              display: true
            }
          ],
          attemptToConvertTypes: false,
          convertFieldsToString: false
        },
        options: {}
      },
      id: "node-google-sheets",
      name: "Append Leads to Google Sheets",
      type: "n8n-nodes-base.googleSheets",
      position: [2280, 300],
      typeVersion: 4.5,
      credentials: {
        googleSheetsOAuth2Api: {
          id: GOOGLE_SHEETS_CRED_ID,
          name: "Google Sheets account"
        }
      }
    }
  ],
  connections: {
    "When chat message received": {
      main: [
        [
          {
            node: "Smart Query Builder",
            type: "main",
            index: 0
          }
        ]
      ]
    },
    "Smart Query Builder": {
      main: [
        [
          {
            node: "Is Maps Query?",
            type: "main",
            index: 0
          }
        ]
      ]
    },
    "Is Maps Query?": {
      main: [
        [
          {
            node: "Scrape Google Maps API",
            type: "main",
            index: 0
          }
        ],
        [
          {
            node: "Setup Pagination",
            type: "main",
            index: 0
          }
        ]
      ]
    },
    "Scrape Google Maps API": {
      main: [
        [
          {
            node: "Process Maps Results",
            type: "main",
            index: 0
          }
        ]
      ]
    },
    "Process Maps Results": {
      main: [
        [
          {
            node: "Deduplicate Candidate URLs",
            type: "main",
            index: 0
          }
        ]
      ]
    },
    "Setup Pagination": {
      main: [
        [
          {
            node: "Loop Over Search Pages",
            type: "main",
            index: 0
          }
        ]
      ]
    },
    "Loop Over Search Pages": {
      main: [
        [],
        [
          {
            node: "Custom Google & Social Search API",
            type: "main",
            index: 0
          }
        ]
      ]
    },
    "Custom Google & Social Search API": {
      main: [
        [
          {
            node: "Flatten Search Items",
            type: "main",
            index: 0
          }
        ]
      ]
    },
    "Flatten Search Items": {
      main: [
        [
          {
            node: "Loop Over Search Pages",
            type: "main",
            index: 0
          },
          {
            node: "Deduplicate Candidate URLs",
            type: "main",
            index: 0
          }
        ]
      ]
    },
    "Deduplicate Candidate URLs": {
      main: [
        [
          {
            node: "Prepare AI Extraction Payload",
            type: "main",
            index: 0
          }
        ]
      ]
    },
    "Prepare AI Extraction Payload": {
      main: [
        [
          {
            node: "Gemini AI Lead Extractor",
            type: "main",
            index: 0
          }
        ]
      ]
    },
    "Gemini AI Lead Extractor": {
      main: [
        [
          {
            node: "Format & Normalize Leads",
            type: "main",
            index: 0
          }
        ]
      ]
    },
    "Format & Normalize Leads": {
      main: [
        [
          {
            node: "Filter Valid Leads",
            type: "main",
            index: 0
          }
        ]
      ]
    },
    "Filter Valid Leads": {
      main: [
        [
          {
            node: "Deduplicate Unique Leads",
            type: "main",
            index: 0
          }
        ]
      ]
    },
    "Deduplicate Unique Leads": {
      main: [
        [
          {
            node: "Append Leads to Google Sheets",
            type: "main",
            index: 0
          }
        ]
      ]
    }
  },
  settings: {
    executionOrder: "v1",
    availableInMCP: true
  }
};

fs.writeFileSync(
  path.join(__dirname, 'multi_platform_ai_lead_workflow.json'),
  JSON.stringify(workflow, null, 2),
  'utf8'
);

console.log('Successfully generated clean multi_platform_ai_lead_workflow.json');
