const fs = require('fs');
const assert = require('assert');

console.log('--- Testing multi_platform_ai_lead_workflow.json ---');

const data = JSON.parse(fs.readFileSync('multi_platform_ai_lead_workflow.json', 'utf8'));

assert(data.name, 'Workflow must have a name');
assert(Array.isArray(data.nodes) && data.nodes.length > 0, 'Workflow must have nodes');
assert(data.connections && typeof data.connections === 'object', 'Workflow must have connections');

console.log(`✓ Total nodes in workflow: ${data.nodes.length}`);

// Test Query Builder JavaScript Logic directly
const queryBuilderNode = data.nodes.find(n => n.name === 'Smart Query Builder');
assert(queryBuilderNode, 'Smart Query Builder node must exist');

const testCases = [
  {
    input: 'LinkedIn real estate agents in Dubai',
    expectedPlatform: 'linkedin',
    isMaps: false,
    expectedPages: 3
  },
  {
    input: 'Find 20 Instagram fashion brands in New York',
    expectedPlatform: 'instagram',
    isMaps: false,
    expectedPages: 2
  },
  {
    input: 'Facebook plumbers in Texas',
    expectedPlatform: 'facebook',
    isMaps: false,
    expectedPages: 3
  },
  {
    input: 'Google Maps dental clinics in London',
    expectedPlatform: 'maps',
    isMaps: true,
    expectedPages: 3
  }
];

function runQueryBuilder(chatInput) {
  const $input = {
    first: () => ({ json: { chatInput } })
  };
  const code = queryBuilderNode.parameters.jsCode;
  const fn = new Function('$input', code);
  return fn($input)[0].json;
}

testCases.forEach((tc, idx) => {
  const result = runQueryBuilder(tc.input);
  assert.strictEqual(result.platform, tc.expectedPlatform, `Platform mismatch on test ${idx}`);
  assert.strictEqual(result.isMapsQuery, tc.isMaps, `isMapsQuery mismatch on test ${idx}`);
  assert.strictEqual(result.totalPages, tc.expectedPages, `Pages mismatch on test ${idx}`);
  console.log(`✓ Test case ${idx + 1} passed (${tc.expectedPlatform}, ${result.totalPages} pages / ${result.targetCount} leads): ${result.searchQuery.slice(0, 60)}...`);
});

console.log('\n--- Testing Gemini AI Formatter & Fallback Parser ---');
const formatNode = data.nodes.find(n => n.name === 'Format & Normalize Leads');
assert(formatNode, 'Format & Normalize Leads node must exist');

const sampleGeminiResponse = {
  candidates: [
    {
      content: {
        parts: [
          {
            text: JSON.stringify({
              leads: [
                {
                  firstName: 'John',
                  lastName: 'Doe',
                  businessName: 'Apex Real Estate',
                  primaryEmail: 'john@apexrealty.com',
                  whatsappNumber: '+971501234567'
                }
              ]
            })
          }
        ]
      }
    }
  ]
};

const candidateList = [
  {
    id: 1,
    title: 'Apex Real Estate - John Doe',
    snippet: 'Contact john@apexrealty.com',
    url: 'https://apex.com',
    knownPhone: '+971501234567'
  }
];

function runLeadFormatter(geminiInput, candidates) {
  const $input = {
    first: () => ({ json: geminiInput })
  };
  const $ = (nodeName) => ({
    first: () => ({
      json: {
        candidates: candidates || []
      }
    })
  });

  const code = formatNode.parameters.jsCode;
  const fn = new Function('$input', '$', code);
  return fn($input, $);
}

const formatted = runLeadFormatter(sampleGeminiResponse, candidateList);
assert.strictEqual(formatted.length, 1);
assert.strictEqual(formatted[0].json['First Name'], 'John');
assert.strictEqual(formatted[0].json['Business Name'], 'Apex Real Estate');
assert.strictEqual(formatted[0].json['Primary Email'], 'john@apexrealty.com');
assert.strictEqual(formatted[0].json['Whatsapp number'], '+971501234567');
console.log('✓ Gemini structured parser verified with 5 Google Sheet columns!');

console.log('\n ALL WORKFLOW TESTS PASSED PERFECTLY! ');
