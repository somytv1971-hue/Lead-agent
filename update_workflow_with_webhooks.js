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
  console.log('1. Fetching current workflow details from n8n...');
  const currentDetails = await callMcpTool('get_workflow_details', { workflowId: WORKFLOW_ID, detailLevel: 'full' });
  const currentWf = JSON.parse(currentDetails.result.content[0].text).workflow;
  console.log(`Current workflow has ${currentWf.nodes.length} nodes.`);

  // Prepare new nodes
  const newWf = JSON.parse(fs.readFileSync('multi_platform_ai_lead_workflow.json', 'utf8'));

  // Add Sync Leads Webhook
  const syncWebhookNode = {
    id: "node-sync-webhook",
    name: "Sync Leads Webhook",
    type: "n8n-nodes-base.webhook",
    typeVersion: 2,
    position: [1800, 500],
    parameters: {
      httpMethod: "POST",
      path: "sync-sheets",
      responseMode: "onReceived",
      options: {}
    }
  };

  const splitIncomingNode = {
    id: "node-split-incoming",
    name: "Split Incoming Leads",
    type: "n8n-nodes-base.code",
    typeVersion: 2,
    position: [2040, 500],
    parameters: {
      jsCode: `const body = $input.first().json.body || $input.first().json;
const leads = body.leads || (Array.isArray(body) ? body : [body]);

if (!Array.isArray(leads) || leads.length === 0) {
  return [{ json: body }];
}

return leads.map(l => ({
  json: {
    "First Name": l["First Name"] || l.firstName || '',
    "Last Name": l["Last Name"] || l.lastName || '',
    "Business Name": l["Business Name"] || l.businessName || '',
    "Primary Email": l["Primary Email"] || l.primaryEmail || '',
    "Whatsapp number": l["Whatsapp number"] || l.whatsappNumber || ''
  }
}));`
    }
  };

  const nodesToAdd = [...newWf.nodes, syncWebhookNode, splitIncomingNode];
  
  const connections = { ...newWf.connections };
  connections["Sync Leads Webhook"] = {
    main: [[{ node: "Split Incoming Leads", type: "main", index: 0 }]]
  };
  connections["Split Incoming Leads"] = {
    main: [[{ node: "Append Leads to Google Sheets", type: "main", index: 0 }]]
  };

  const operations = [];

  // Metadata
  operations.push({
    type: 'setWorkflowMetadata',
    name: 'Multi-Platform AI Lead Generator (Google, LinkedIn, FB, Insta, X, Reddit)',
    description: 'Autonomous AI lead generator across LinkedIn, Instagram, Facebook, Twitter, Reddit, Google Maps, and Google Search with Gemini AI extraction and direct Webhook sync.'
  });

  // Remove existing nodes
  for (const node of currentWf.nodes) {
    operations.push({
      type: 'removeNode',
      nodeName: node.name
    });
  }

  // Add new nodes
  for (const n of nodesToAdd) {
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

  // Add connections
  for (const [sourceNode, connGroup] of Object.entries(connections)) {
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

  console.log(`\n2. Updating workflow with ${operations.length} operations...`);
  const updateRes = await callMcpTool('update_workflow', {
    workflowId: WORKFLOW_ID,
    operations: operations,
    versionName: 'v2.1 Add Live Sync Webhook',
    versionDescription: 'Added POST /webhook/sync-sheets endpoint for direct live Google Sheets synchronization.'
  });
  console.log('Update result:', JSON.stringify(updateRes, null, 2));

  console.log('\n3. Publishing workflow...');
  const pubRes = await callMcpTool('publish_workflow', { workflowId: WORKFLOW_ID });
  console.log('Publish result:', JSON.stringify(pubRes, null, 2));
}

main().catch(console.error);
