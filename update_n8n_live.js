const https = require('https');
const fs = require('fs');

const TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIyMzAxNDFmYS04YTUyLTRmZjYtOTcyZi02OGFjNDUyOTA1ZWQiLCJpc3MiOiJuOG4iLCJhdWQiOiJtY3Atc2VydmVyLWFwaSIsImp0aSI6IjBlMTEzNzNlLTk3NWYtNDU3NC05MWE4LTI4MmY1OGVlYWZjNiIsImlhdCI6MTc4Nzk5MDUyMX0.M8pDFJW5IIVL_UPb7cz5iJWEporK8zJSt36qagfbVzc';
const HOSTNAME = 'risuan20-gmail-com.sg-node8n.serverdoor.com';
const WORKFLOW_ID = 'P7OcRpGFVP7Lved7';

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

async function main() {
  console.log('1. Fetching current workflow details...');
  const currentDetails = await callMcpTool('get_workflow_details', { workflowId: WORKFLOW_ID, detailLevel: 'full' });
  const currentWf = JSON.parse(currentDetails.result.content[0].text).workflow;
  console.log(`Current workflow has ${currentWf.nodes.length} nodes.`);

  console.log('\n2. Reading new multi-platform workflow...');
  const newWf = JSON.parse(fs.readFileSync('multi_platform_ai_lead_workflow.json', 'utf8'));
  console.log(`New workflow has ${newWf.nodes.length} nodes.`);

  const operations = [];

  // Step A: Set Workflow Name & Description
  operations.push({
    type: 'setWorkflowMetadata',
    name: 'Multi-Platform AI Lead Generator (Google, LinkedIn, FB, Insta, X, Reddit)',
    description: 'Autonomous AI lead generator across LinkedIn, Instagram, Facebook, Twitter, Reddit, Google Maps, and Google Search with Gemini AI extraction.'
  });

  // Step B: Remove all current nodes
  for (const node of currentWf.nodes) {
    operations.push({
      type: 'removeNode',
      nodeName: node.name
    });
  }

  // Step C: Add all new nodes
  for (const n of newWf.nodes) {
    const nodePayload = {
      name: n.name,
      type: n.type,
      typeVersion: n.typeVersion,
      parameters: n.parameters,
      position: n.position
    };
    if (n.credentials) {
      nodePayload.credentials = n.credentials;
    }
    if (n.onError) {
      nodePayload.onError = n.onError;
    }
    operations.push({
      type: 'addNode',
      node: nodePayload
    });
  }

  // Step D: Add all new connections
  for (const [sourceNode, connGroup] of Object.entries(newWf.connections)) {
    if (connGroup.main) {
      connGroup.main.forEach((targets, sourceIndex) => {
        if (Array.isArray(targets)) {
          targets.forEach(t => {
            operations.push({
              type: 'addConnection',
              source: sourceNode,
              target: t.node,
              sourceIndex: sourceIndex,
              targetIndex: t.index || 0,
              connectionType: t.type || 'main'
            });
          });
        }
      });
    }
  }

  console.log(`\n3. Sending ${operations.length} atomic operations to update workflow ${WORKFLOW_ID}...`);
  const updateRes = await callMcpTool('update_workflow', {
    workflowId: WORKFLOW_ID,
    operations: operations,
    versionName: 'v2.0 Multi-Platform AI Lead Generator Upgrade',
    versionDescription: 'Upgraded to Multi-Platform AI Lead Generation with Smart Query Builder, Gemini AI Extraction, and Google Sheets integration.'
  });

  console.log('\n4. Update Response:');
  console.log(JSON.stringify(updateRes, null, 2));
}

main().catch(console.error);
