require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const db = require('./server/db');
const { executeWebsiteAudit } = require('./server/audit-engine/orchestrator');
const { auditQueue } = require('./server/audit-engine/queue');
const { appendLeadsToSheet } = require('./server/sheets');
const { generateRealLeads } = require('./server/lead-generator');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Ensure directories exist
['reports', 'screenshots'].forEach(dir => {
  const dPath = path.join(__dirname, dir);
  if (!fs.existsSync(dPath)) fs.mkdirSync(dPath, { recursive: true });
});

// Serve static assets
app.use(express.static(path.join(__dirname)));
app.use('/reports', express.static(path.join(__dirname, 'reports')));
app.use('/screenshots', express.static(path.join(__dirname, 'screenshots')));

// -------------------------------------------------------------
// 1. LEADS API
// -------------------------------------------------------------
app.get('/api/leads', (req, res) => {
  try {
    const leads = db.getAllLeads();
    res.json({ success: true, leads });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/leads', (req, res) => {
  try {
    const { leads = [] } = req.body;
    if (Array.isArray(leads)) {
      leads.forEach(l => {
        if (!l.id) l.id = 'lead_' + Math.random().toString(36).slice(2, 10);
        db.saveLead(l);
      });
    }
    res.json({ success: true, count: leads.length });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/generate-leads', async (req, res) => {
  try {
    const {
      platform = 'google',
      niche = 'Business',
      country = 'United States',
      city = '',
      count = 20,
      nonWebsiteOnly = false,
      requireEmail = false,
      requireWhatsapp = false
    } = req.body || {};

    const result = await generateRealLeads({
      platform,
      niche,
      country,
      city,
      count,
      nonWebsiteOnly,
      requireEmail,
      requireWhatsapp
    });

    if (Array.isArray(result.leads)) {
      result.leads.forEach(l => db.saveLead(l));
    }

    res.json({ success: true, ...result });
  } catch (err) {
    console.error('[API /api/generate-leads] Error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// 2. WEBSITE AUDIT TRIGGER & STATUS
// -------------------------------------------------------------
app.post('/api/audit/run', async (req, res) => {
  try {
    const { targetUrl, lead = {} } = req.body;
    if (!targetUrl) {
      return res.status(400).json({ success: false, error: 'targetUrl is required' });
    }

    // Save lead if provided
    if (lead && (lead.businessName || lead.business_name || lead.primaryEmail)) {
      if (!lead.id) lead.id = 'lead_' + Math.random().toString(36).slice(2, 10);
      lead.websiteUrl = targetUrl;
      db.saveLead(lead);
    }

    const audit = await executeWebsiteAudit(targetUrl, lead);
    res.json({ success: true, audit });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/audit/report/:id', (req, res) => {
  try {
    const audit = db.getAuditById(req.params.id);
    if (!audit) {
      return res.status(404).json({ success: false, error: 'Audit report not found' });
    }
    res.json({ success: true, audit });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/audit/pdf/:id', (req, res) => {
  try {
    const audit = db.getAuditById(req.params.id);
    if (!audit || !audit.report || !audit.report.pdf_path) {
      return res.status(404).json({ success: false, error: 'PDF report not found for this audit' });
    }
    const absPath = path.join(__dirname, audit.report.pdf_path);
    if (fs.existsSync(absPath)) {
      res.download(absPath, `Website_Audit_${audit.business_name || 'Report'}.pdf`);
    } else {
      res.status(404).json({ success: false, error: 'PDF file missing from disk' });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// 3. AUDIT QUEUE MANAGEMENT
// -------------------------------------------------------------
app.post('/api/audit/queue', (req, res) => {
  try {
    const { targetUrl, lead = {}, bulk = [] } = req.body;
    if (Array.isArray(bulk) && bulk.length > 0) {
      const queueIds = auditQueue.enqueueBulk(bulk);
      return res.json({ success: true, queuedCount: queueIds.length, queueIds });
    }

    if (!targetUrl) {
      return res.status(400).json({ success: false, error: 'targetUrl or bulk array required' });
    }

    const queueId = auditQueue.enqueue(targetUrl, lead);
    res.json({ success: true, queueId });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/audit/queue', (req, res) => {
  try {
    const status = auditQueue.getQueueStatus();
    res.json({ success: true, ...status });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/audit/queue/retry/:id', (req, res) => {
  try {
    auditQueue.retry(req.params.id);
    res.json({ success: true, message: 'Scan retried' });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

app.post('/api/audit/queue/cancel/:id', (req, res) => {
  try {
    auditQueue.cancel(req.params.id);
    res.json({ success: true, message: 'Scan cancelled' });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// 4. AUDIT ANALYTICS DASHBOARD API
// -------------------------------------------------------------
app.get('/api/audit/analytics', (req, res) => {
  try {
    const analytics = db.getAnalyticsSummary();
    res.json({ success: true, analytics });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// 5. EXPORT WITH AUDIT FIELDS
// -------------------------------------------------------------
app.post('/api/audit/export', (req, res) => {
  try {
    const { leads = [], includeAudit = true, format = 'csv' } = req.body;

    // Build data rows
    const enriched = leads.map(l => {
      const audit = l.website_url ? db.getAuditByUrlOrLead(l.website_url, l.id) : null;
      const base = {
        "First Name": l.firstName || l.first_name || '',
        "Last Name": l.lastName || l.last_name || '',
        "Business Name": l.businessName || l.business_name || '',
        "Primary Email": l.primaryEmail || l.primary_email || '',
        "WhatsApp number": l.whatsappNumber || l.whatsapp_number || ''
      };

      if (includeAudit) {
        base["Website URL"] = l.websiteUrl || l.website_url || '';
        base["Audit Status"] = audit ? audit.status : 'Not Audited';
        base["Health Score"] = audit ? audit.health_score : 'N/A';
        base["Performance Score"] = audit ? audit.performance_score : 'N/A';
        base["SEO Score"] = audit ? audit.seo_score : 'N/A';
        base["Mobile Score"] = audit ? audit.mobile_score : 'N/A';
        base["Total Issues"] = audit && audit.issues ? audit.issues.length : 0;
        base["Critical Issues"] = audit && audit.issues ? audit.issues.filter(i => i.severity === 'critical').length : 0;
        base["Suggested Services"] = audit && audit.report && audit.report.suggested_services
          ? audit.report.suggested_services.map(s => s.service).join('; ')
          : '';
        base["Audit Report URL"] = audit && audit.report && audit.report.pdf_path
          ? `http://localhost:${PORT}${audit.report.pdf_path}`
          : '';
      }

      return base;
    });

    if (format === 'json') {
      return res.json({ success: true, data: enriched });
    }

    // CSV format
    if (enriched.length === 0) {
      return res.send('');
    }

    const headers = Object.keys(enriched[0]);
    const csvLines = [
      headers.join(','),
      ...enriched.map(row => headers.map(h => `"${(row[h] !== undefined ? String(row[h]) : '').replace(/"/g, '""')}"`).join(','))
    ];

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=leads_audit_export_${Date.now()}.csv`);
    res.send(csvLines.join('\n'));

  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// -------------------------------------------------------------
// 6. GOOGLE SHEETS SYNC API (Replaces n8n webhook)
// -------------------------------------------------------------
app.post('/api/sync-sheets', async (req, res) => {
  try {
    const { leads = [], googleSheetUrl, sheetId, category = '', location = '', timestamp } = req.body;
    const result = await appendLeadsToSheet({
      leads,
      sheetIdOrUrl: googleSheetUrl || sheetId,
      category,
      location,
      timestamp
    });
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// Update package.json scripts if needed and start server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(` LeadAgent AI - Full Stack Platform Active`);
  console.log(` Local URL: http://localhost:${PORT}`);
  console.log(`====================================================`);
});

