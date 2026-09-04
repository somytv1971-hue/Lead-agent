const https = require('https');

const TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIyMzAxNDFmYS04YTUyLTRmZjYtOTcyZi02OGFjNDUyOTA1ZWQiLCJpc3MiOiJuOG4iLCJhdWQiOiJtY3Atc2VydmVyLWFwaSIsImp0aSI6IjBlMTEzNzNlLTk3NWYtNDU3NC05MWE4LTI4MmY1OGVlYWZjNiIsImlhdCI6MTc4Nzk5MDUyMX0.M8pDFJW5IIVL_UPb7cz5iJWEporK8zJSt36qagfbVzc';
const HOSTNAME = 'risuan20-gmail-com.sg-node8n.serverdoor.com';

async function callMcpTool(name, args) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'tools/call',
      params: { name, arguments: args }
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

async function run() {
  const sdkCode = `import { workflow, trigger, node, ifElse, merge, splitInBatches, nextBatch, newCredential, expr } from '@n8n/workflow-sdk';

const chatTrigger = trigger({
  type: '@n8n/n8n-nodes-langchain.chatTrigger',
  version: 1.3,
  config: {
    name: 'When chat message received',
    parameters: {
      options: {}
    }
  }
});

const queryBuilder = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Smart Query Builder',
    parameters: {
      jsCode: "const input = $input.first().json;\\nconst rawPrompt = (input.chatInput || '').trim();\\n\\nlet detectedPlatform = 'google';\\nlet isMapsQuery = false;\\nlet isSocial = false;\\nlet isReddit = false;\\nlet cleanNiche = rawPrompt;\\n\\nconst lower = rawPrompt.toLowerCase();\\n\\nif (lower.includes('linkedin') || lower.includes('linked in')) {\\n  detectedPlatform = 'linkedin';\\n  isSocial = true;\\n  cleanNiche = rawPrompt.replace(/linkedin/gi, '').replace(/linked in/gi, '').trim();\\n} else if (lower.includes('instagram') || lower.includes('insta')) {\\n  detectedPlatform = 'instagram';\\n  isSocial = true;\\n  cleanNiche = rawPrompt.replace(/instagram/gi, '').replace(/insta/gi, '').trim();\\n} else if (lower.includes('facebook') || lower.includes('fb')) {\\n  detectedPlatform = 'facebook';\\n  isSocial = true;\\n  cleanNiche = rawPrompt.replace(/facebook/gi, '').replace(/\\\\bfb\\\\b/gi, '').trim();\\n} else if (lower.includes('twitter') || lower.includes(' x ') || lower.endsWith(' x') || lower.includes('tweet')) {\\n  detectedPlatform = 'twitter';\\n  isSocial = true;\\n  cleanNiche = rawPrompt.replace(/twitter/gi, '').replace(/\\\\bx\\\\b/gi, '').trim();\\n} else if (lower.includes('reddit')) {\\n  detectedPlatform = 'reddit';\\n  isReddit = true;\\n  cleanNiche = rawPrompt.replace(/reddit/gi, '').trim();\\n} else if (lower.includes('map') || lower.includes('places') || lower.includes('near me') || lower.includes('local')) {\\n  detectedPlatform = 'maps';\\n  isMapsQuery = true;\\n  cleanNiche = rawPrompt.replace(/maps/gi, '').replace(/google maps/gi, '').trim();\\n}\\n\\nlet searchQuery = cleanNiche;\\nif (detectedPlatform === 'linkedin') {\\n  searchQuery = 'site:linkedin.com/in/ \\\"' + cleanNiche + '\\\" (\\\"@gmail.com\\\" OR \\\"@yahoo.com\\\" OR \\\"@outlook.com\\\" OR \\\"email\\\" OR \\\"contact\\\" OR \\\"phone\\\")';\\n} else if (detectedPlatform === 'instagram') {\\n  searchQuery = 'site:instagram.com \\\"' + cleanNiche + '\\\" (\\\"@gmail.com\\\" OR \\\"DM\\\" OR \\\"contact\\\" OR \\\"whatsapp\\\" OR \\\"email\\\")';\\n} else if (detectedPlatform === 'facebook') {\\n  searchQuery = 'site:facebook.com \\\"' + cleanNiche + '\\\" (\\\"@gmail.com\\\" OR \\\"contact\\\" OR \\\"phone\\\" OR \\\"whatsapp\\\" OR \\\"call\\\")';\\n} else if (detectedPlatform === 'twitter') {\\n  searchQuery = '(site:twitter.com OR site:x.com) \\\"' + cleanNiche + '\\\" (\\\"@gmail.com\\\" OR \\\"email\\\" OR \\\"DM\\\" OR \\\"contact\\\")';\\n} else if (detectedPlatform === 'reddit') {\\n  searchQuery = 'site:reddit.com (\\\"looking for\\\" OR \\\"need\\\" OR \\\"hiring\\\" OR \\\"recommend\\\" OR \\\"seeking\\\") \\\"' + cleanNiche + '\\\"';\\n} else if (detectedPlatform === 'google') {\\n  searchQuery = '\\\"' + cleanNiche + '\\\" (\\\"email\\\" OR \\\"@gmail.com\\\" OR \\\"contact\\\" OR \\\"phone\\\")';\\n}\\n\\nreturn [{\\n  json: {\\n    originalPrompt: rawPrompt,\\n    cleanNiche: cleanNiche || rawPrompt,\\n    platform: detectedPlatform,\\n    isMapsQuery: isMapsQuery,\\n    isSocial: isSocial,\\n    isReddit: isReddit,\\n    searchQuery: searchQuery,\\n    createdAt: new Date().toISOString()\\n  }\\n}];"
    }
  }
});

const isMapsIf = ifElse({
  type: 'n8n-nodes-base.if',
  version: 2.2,
  config: {
    name: 'Is Maps Query?',
    parameters: {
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
    }
  }
});

const scrapeMaps = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.2,
  config: {
    name: 'Scrape Google Maps API',
    parameters: {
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
    }
  }
});

const processMaps = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Process Maps Results',
    parameters: {
      jsCode: "const item = $input.first().json;\\nconst places = item.places || [];\\nconst original = $('Smart Query Builder').first().json;\\n\\nreturn places.map(p => ({\\n  json: {\\n    rawTitle: p.title || '',\\n    rawSnippet: 'Address: ' + (p.address || '') + ' | Phone: ' + (p.phoneNumber || '') + ' | Category: ' + (p.category || '') + ' | Rating: ' + (p.rating || '') + ' (' + (p.ratingCount || 0) + ' reviews)',\\n    url: p.website || '',\\n    platform: 'Google Maps',\\n    phone: p.phoneNumber || '',\\n    address: p.address || '',\\n    category: p.category || '',\\n    rating: p.rating || null,\\n    searchQuery: original.originalPrompt\\n  }\\n}));"
    }
  }
});

const setupPagination = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Setup Pagination',
    parameters: {
      jsCode: "const queryData = $('Smart Query Builder').first().json;\\nconst pages = [1, 2, 3];\\n\\nreturn pages.map(page => ({\\n  json: {\\n    page: page,\\n    searchQuery: queryData.searchQuery,\\n    platform: queryData.platform,\\n    originalPrompt: queryData.originalPrompt\\n  }\\n}));"
    }
  }
});

const pageLoop = splitInBatches({
  type: 'n8n-nodes-base.splitInBatches',
  version: 3,
  config: {
    name: 'Loop Over Search Pages',
    parameters: {
      batchSize: 1
    }
  }
});

const serperSearch = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.2,
  config: {
    name: 'Custom Google & Social Search API',
    parameters: {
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
    }
  }
});

const flattenSearch = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Flatten Search Items',
    parameters: {
      jsCode: "const items = $input.all();\\nconst queryMeta = $('Smart Query Builder').first().json;\\nconst output = [];\\n\\nfor (const item of items) {\\n  const organic = item.json.organic || [];\\n  for (const r of organic) {\\n    output.push({\\n      json: {\\n        rawTitle: r.title || '',\\n        rawSnippet: r.snippet || '',\\n        url: r.link || '',\\n        platform: queryMeta.platform.toUpperCase(),\\n        searchQuery: queryMeta.originalPrompt,\\n        position: r.position || 0\\n      }\\n    });\\n  }\\n}\\n\\nreturn output;"
    }
  }
});

const combineCandidates = merge({
  type: 'n8n-nodes-base.merge',
  version: 3.2,
  config: {
    name: 'Combine All Candidates',
    parameters: {
      mode: 'combine',
      combinationMode: 'multiplex'
    }
  }
});

const dedupCandidates = node({
  type: 'n8n-nodes-base.removeDuplicates',
  version: 2,
  config: {
    name: 'Deduplicate Candidate URLs',
    parameters: {
      compare: 'selectedFields',
      fieldsToCompare: 'url'
    }
  }
});

const prepAiPayload = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Prepare AI Extraction Payload',
    parameters: {
      jsCode: "const items = $input.all();\\nconst queryInfo = $('Smart Query Builder').first().json;\\n\\nconst candidatesList = items.map((item, idx) => {\\n  const j = item.json;\\n  return {\\n    id: idx + 1,\\n    platform: j.platform || queryInfo.platform,\\n    title: j.rawTitle,\\n    snippet: j.rawSnippet,\\n    url: j.url,\\n    knownPhone: j.phone || ''\\n  };\\n});\\n\\nreturn [{\\n  json: {\\n    query: queryInfo.originalPrompt,\\n    targetPlatform: queryInfo.platform,\\n    candidates: candidatesList,\\n    totalCandidates: candidatesList.length\\n  }\\n}];"
    }
  }
});

const geminiExtractor = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.2,
  config: {
    name: 'Gemini AI Lead Extractor',
    parameters: {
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
      jsonBody: expr('{\\n  \"contents\": [\\n    {\\n      \"parts\": [\\n        {\\n          \"text\": \"You are a world-class AI Lead Generation Specialist. Extract structured B2B/B2C leads from these search results.\\\\nUser Intent: \" + $json.query + \"\\\\nCandidates: \" + JSON.stringify($json.candidates) + \"\\\\n\\\\nReturn ONLY valid JSON matching: { \\\\\"leads\\\\\": [ { \\\\\"firstName\\\\\": \\\\\"\\\\\", \\\\\"lastName\\\\\": \\\\\"\\\\\", \\\\\"jobTitle\\\\\": \\\\\"\\\\\", \\\\\"businessName\\\\\": \\\\\"\\\\\", \\\\\"primaryEmail\\\\\": \\\\\"\\\\\", \\\\\"whatsappNumber\\\\\": \\\\\"\\\\\", \\\\\"platform\\\\\": \\\\\"\\\\\", \\\\\"url\\\\\": \\\\\"\\\\\", \\\\\"description\\\\\": \\\\\"\\\\\", \\\\\"leadScore\\\\\": 85 } ] }\"\\n        }\\n      ]\\n    }\\n  ],\\n  \"generationConfig\": { \"responseMimeType\": \"application/json\", \"temperature\": 0.2 }\\n}')
    },
    onError: 'continueRegularOutput'
  }
});

const formatLeads = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Format & Normalize Leads',
    parameters: {
      jsCode: "const input = $input.first().json;\\nconst originalQuery = $('Smart Query Builder').first().json.originalPrompt;\\nconst candidates = $('Prepare AI Extraction Payload').first().json.candidates || [];\\n\\nlet extractedLeads = [];\\n\\ntry {\\n  if (input.candidates && input.candidates[0] && input.candidates[0].content) {\\n    const rawText = input.candidates[0].content.parts[0].text;\\n    const parsed = JSON.parse(rawText);\\n    if (parsed && Array.isArray(parsed.leads)) {\\n      extractedLeads = parsed.leads;\\n    }\\n  }\\n} catch (err) {\\n  console.log('AI Parsing fallback triggered:', err.message);\\n}\\n\\nif (!extractedLeads || extractedLeads.length === 0) {\\n  extractedLeads = candidates.map(c => {\\n    const text = (c.title || '') + ' ' + (c.snippet || '');\\n    const emailMatch = text.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\\\.[a-zA-Z]{2,})/);\\n    const phoneMatch = text.match(/(\\\\+?[0-9]{1,4}[\\\\s-]?)?(\\\\(?[0-9]{2,5}\\\\)?[\\\\s-]?)?[0-9]{3,4}[\\\\s-]?[0-9]{3,4}/);\\n    \\n    let cleanTitle = (c.title || '').split(/[-|–•]/)[0].trim();\\n    let nameParts = cleanTitle.split(' ');\\n    let fName = nameParts[0] || '';\\n    let lName = nameParts.slice(1).join(' ') || '';\\n\\n    return {\\n      firstName: fName,\\n      lastName: lName,\\n      jobTitle: '',\\n      businessName: cleanTitle,\\n      primaryEmail: emailMatch ? emailMatch[0] : '',\\n      whatsappNumber: phoneMatch ? phoneMatch[0] : (c.knownPhone || ''),\\n      platform: c.platform || 'WEB',\\n      url: c.url,\\n      description: c.snippet || '',\\n      leadScore: emailMatch ? 80 : 50\\n    };\\n  });\\n}\\n\\nreturn extractedLeads.map(l => ({\\n  json: {\\n    'First Name': l.firstName || '',\\n    'Last Name': l.lastName || '',\\n    'Business Name': l.businessName || l.jobTitle || '',\\n    'Job Title': l.jobTitle || '',\\n    'Primary Email': l.primaryEmail || '',\\n    'Whatsapp number': l.whatsappNumber || '',\\n    'Platform': l.platform || 'General',\\n    'URL': l.url || '',\\n    'Description': l.description || '',\\n    'Lead Score': l.leadScore || 50,\\n    'Search Query': originalQuery,\\n    'Created Date': new Date().toISOString().split('T')[0]\\n  }\\n}));"
    }
  }
});

const filterValid = ifElse({
  type: 'n8n-nodes-base.if',
  version: 2.2,
  config: {
    name: 'Filter Valid Leads',
    parameters: {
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
    }
  }
});

const finalDedup = node({
  type: 'n8n-nodes-base.removeDuplicates',
  version: 2,
  config: {
    name: 'Final Deduplication',
    parameters: {
      compare: 'selectedFields',
      fieldsToCompare: 'URL'
    }
  }
});

const saveSheets = node({
  type: 'n8n-nodes-base.googleSheets',
  version: 4.7,
  config: {
    name: 'Append Leads to Google Sheets',
    parameters: {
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
      }
    },
    credentials: {
      googleSheetsOAuth2Api: newCredential('Google Sheets account')
    },
    onError: 'continueRegularOutput'
  }
});

export default workflow('multi-platform-ai-lead-v1', 'Multi-Platform AI Lead Generator (Google, LinkedIn, FB, Insta, X, Reddit)')
  .add(
    chatTrigger
      .to(queryBuilder)
      .to(
        isMapsIf
          .onTrue(scrapeMaps.to(processMaps).to(combineCandidates.input(0)))
          .onFalse(
            setupPagination.to(
              pageLoop
                .onDone(combineCandidates.input(1))
                .onEachBatch(serperSearch.to(flattenSearch).to(nextBatch(pageLoop)))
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

  console.log('Validating with validate_workflow...');
  const val = await callMcpTool('validate_workflow', { code: sdkCode });
  console.log('Validate result:', JSON.stringify(val, null, 2));

  if (!val.result?.structuredContent?.errors?.length && !val.result?.content?.[0]?.text?.includes('error')) {
    console.log('\nCreating workflow in n8n...');
    const created = await callMcpTool('create_workflow_from_code', {
      code: sdkCode,
      name: 'Multi-Platform AI Lead Generator (Google, LinkedIn, FB, Insta, X, Reddit)',
      description: 'Autonomous AI lead generation workflow for LinkedIn, Instagram, Facebook, Twitter, Reddit, Google Maps, and Google Search.',
      versionName: 'v1.0 Multi-Platform AI Lead Generator',
      versionDescription: 'Initial release with multi-platform dorking, Serper API, Gemini AI extraction and Google Sheets sync'
    });
    console.log('Created result:', JSON.stringify(created, null, 2));
  }
}

run().catch(console.error);
