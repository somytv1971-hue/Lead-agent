const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '..', 'leadagent.db');
const db = new Database(dbPath);

// Enable WAL mode for high concurrency and performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize schema
db.exec(`
  -- Leads table
  CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY,
    tenant_id TEXT DEFAULT 'default',
    first_name TEXT,
    last_name TEXT,
    business_name TEXT,
    primary_email TEXT,
    whatsapp_number TEXT,
    website_url TEXT,
    platform TEXT,
    location TEXT,
    verified INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
  );

  -- Website Audits table
  CREATE TABLE IF NOT EXISTS website_audits (
    id TEXT PRIMARY KEY,
    lead_id TEXT,
    target_url TEXT NOT NULL,
    final_url TEXT,
    status TEXT DEFAULT 'pending', -- pending, scanning, completed, failed
    health_score INTEGER DEFAULT 0,
    performance_score INTEGER DEFAULT 0,
    seo_score INTEGER DEFAULT 0,
    mobile_score INTEGER DEFAULT 0,
    accessibility_score INTEGER DEFAULT 0,
    technical_score INTEGER DEFAULT 0,
    security_score INTEGER DEFAULT 0,
    started_at TEXT,
    completed_at TEXT,
    error_message TEXT,
    FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE SET NULL
  );

  -- Audit Issues table
  CREATE TABLE IF NOT EXISTS audit_issues (
    id TEXT PRIMARY KEY,
    audit_id TEXT NOT NULL,
    category TEXT NOT NULL, -- performance, seo, mobile, accessibility, functionality, security
    severity TEXT NOT NULL, -- critical, high, medium, low
    title TEXT NOT NULL,
    description TEXT,
    affected_url TEXT,
    evidence TEXT,
    screenshot_path TEXT,
    business_impact TEXT,
    recommended_solution TEXT,
    technical_complexity TEXT, -- low, medium, high
    FOREIGN KEY (audit_id) REFERENCES website_audits(id) ON DELETE CASCADE
  );

  -- Audit Metrics table
  CREATE TABLE IF NOT EXISTS audit_metrics (
    id TEXT PRIMARY KEY,
    audit_id TEXT UNIQUE NOT NULL,
    lcp_seconds REAL,
    inp_ms REAL,
    cls_score REAL,
    total_payload_bytes INTEGER,
    render_blocking_count INTEGER,
    dom_elements_count INTEGER,
    https_valid INTEGER DEFAULT 0,
    ssl_expiry_days INTEGER,
    raw_metrics_json TEXT,
    FOREIGN KEY (audit_id) REFERENCES website_audits(id) ON DELETE CASCADE
  );

  -- Audit Pages scanned
  CREATE TABLE IF NOT EXISTS audit_pages (
    id TEXT PRIMARY KEY,
    audit_id TEXT NOT NULL,
    url TEXT NOT NULL,
    status_code INTEGER,
    load_time_ms INTEGER,
    page_title TEXT,
    meta_description TEXT,
    FOREIGN KEY (audit_id) REFERENCES website_audits(id) ON DELETE CASCADE
  );

  -- Audit Reports & AI Proposals
  CREATE TABLE IF NOT EXISTS audit_reports (
    id TEXT PRIMARY KEY,
    audit_id TEXT UNIQUE NOT NULL,
    pdf_path TEXT,
    ai_executive_summary TEXT,
    outreach_email_template TEXT,
    suggested_services_json TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (audit_id) REFERENCES website_audits(id) ON DELETE CASCADE
  );

  -- Background Audit Queue
  CREATE TABLE IF NOT EXISTS audit_queue (
    id TEXT PRIMARY KEY,
    target_url TEXT NOT NULL,
    lead_id TEXT,
    lead_data_json TEXT,
    status TEXT DEFAULT 'pending', -- pending, running, completed, failed, cancelled
    priority INTEGER DEFAULT 1,
    retries INTEGER DEFAULT 0,
    error_message TEXT,
    enqueued_at TEXT DEFAULT (datetime('now')),
    processed_at TEXT
  );

  -- Lead Audit Relations
  CREATE TABLE IF NOT EXISTS lead_audit_relations (
    id TEXT PRIMARY KEY,
    lead_id TEXT NOT NULL,
    audit_id TEXT NOT NULL,
    website_url TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
    FOREIGN KEY (audit_id) REFERENCES website_audits(id) ON DELETE CASCADE
  );

  -- Indexes for rapid lookups
  CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(primary_email);
  CREATE INDEX IF NOT EXISTS idx_leads_url ON leads(website_url);
  CREATE INDEX IF NOT EXISTS idx_audits_url ON website_audits(target_url);
  CREATE INDEX IF NOT EXISTS idx_audits_lead ON website_audits(lead_id);
  CREATE INDEX IF NOT EXISTS idx_issues_audit ON audit_issues(audit_id);
  CREATE INDEX IF NOT EXISTS idx_queue_status ON audit_queue(status);
`);

module.exports = {
  db,
  // Helper queries
  saveLead: (lead) => {
    const stmt = db.prepare(`
      INSERT INTO leads (id, tenant_id, first_name, last_name, business_name, primary_email, whatsapp_number, website_url, platform, location, verified)
      VALUES (@id, @tenant_id, @first_name, @last_name, @business_name, @primary_email, @whatsapp_number, @website_url, @platform, @location, @verified)
      ON CONFLICT(id) DO UPDATE SET
        website_url = excluded.website_url,
        first_name = excluded.first_name,
        last_name = excluded.last_name,
        business_name = excluded.business_name,
        primary_email = excluded.primary_email,
        whatsapp_number = excluded.whatsapp_number
    `);
    stmt.run({
      id: lead.id,
      tenant_id: lead.tenant_id || 'default',
      first_name: lead.firstName || lead.first_name || '',
      last_name: lead.lastName || lead.last_name || '',
      business_name: lead.businessName || lead.business_name || '',
      primary_email: lead.primaryEmail || lead.primary_email || '',
      whatsapp_number: lead.whatsappNumber || lead.whatsapp_number || '',
      website_url: lead.websiteUrl || lead.website_url || '',
      platform: lead.platform || '',
      location: lead.location || '',
      verified: lead.verified ? 1 : 0
    });
  },

  getAllLeads: () => {
    return db.prepare(`
      SELECT l.*, a.id as latest_audit_id, a.status as audit_status, a.health_score, a.performance_score, a.seo_score, a.mobile_score, a.accessibility_score, a.technical_score, a.security_score
      FROM leads l
      LEFT JOIN website_audits a ON a.id = (
        SELECT id FROM website_audits 
        WHERE lead_id = l.id 
           OR rtrim(target_url, '/') = rtrim(l.website_url, '/')
           OR rtrim(final_url, '/') = rtrim(l.website_url, '/')
        ORDER BY started_at DESC LIMIT 1
      )
      ORDER BY l.created_at DESC
    `).all();
  },

  getAuditById: (id) => {
    const audit = db.prepare('SELECT * FROM website_audits WHERE id = ?').get(id);
    if (!audit) return null;
    const issues = db.prepare("SELECT * FROM audit_issues WHERE audit_id = ? ORDER BY CASE severity WHEN 'critical' THEN 1 WHEN 'high' THEN 2 WHEN 'medium' THEN 3 ELSE 4 END").all(id);
    const metrics = db.prepare('SELECT * FROM audit_metrics WHERE audit_id = ?').get(id);
    const pages = db.prepare('SELECT * FROM audit_pages WHERE audit_id = ?').all(id);
    const report = db.prepare('SELECT * FROM audit_reports WHERE audit_id = ?').get(id);
    const lead = audit.lead_id ? db.prepare('SELECT * FROM leads WHERE id = ?').get(audit.lead_id) : null;
    return {
      ...audit,
      lead,
      issues,
      metrics,
      pages,
      report: report ? {
        ...report,
        suggested_services: report.suggested_services_json ? JSON.parse(report.suggested_services_json) : []
      } : null
    };
  },

  getAuditByUrlOrLead: (url, leadId) => {
    let stmt;
    if (leadId) {
      stmt = db.prepare('SELECT id FROM website_audits WHERE lead_id = ? ORDER BY started_at DESC LIMIT 1');
      const row = stmt.get(leadId);
      if (row) return module.exports.getAuditById(row.id);
    }
    if (url) {
      stmt = db.prepare('SELECT id FROM website_audits WHERE target_url = ? ORDER BY started_at DESC LIMIT 1');
      const row = stmt.get(url);
      if (row) return module.exports.getAuditById(row.id);
    }
    return null;
  },

  createAudit: (audit) => {
    const stmt = db.prepare(`
      INSERT INTO website_audits (id, lead_id, target_url, final_url, status, health_score, performance_score, seo_score, mobile_score, accessibility_score, technical_score, security_score, started_at)
      VALUES (@id, @lead_id, @target_url, @final_url, @status, @health_score, @performance_score, @seo_score, @mobile_score, @accessibility_score, @technical_score, @security_score, @started_at)
    `);
    stmt.run({
      id: audit.id,
      lead_id: audit.lead_id || null,
      target_url: audit.target_url,
      final_url: audit.final_url || audit.target_url,
      status: audit.status || 'scanning',
      health_score: audit.health_score || 0,
      performance_score: audit.performance_score || 0,
      seo_score: audit.seo_score || 0,
      mobile_score: audit.mobile_score || 0,
      accessibility_score: audit.accessibility_score || 0,
      technical_score: audit.technical_score || 0,
      security_score: audit.security_score || 0,
      started_at: audit.started_at || new Date().toISOString()
    });
  },

  updateAuditResults: (id, data) => {
    const updateStmt = db.prepare(`
      UPDATE website_audits SET
        final_url = @final_url,
        status = @status,
        health_score = @health_score,
        performance_score = @performance_score,
        seo_score = @seo_score,
        mobile_score = @mobile_score,
        accessibility_score = @accessibility_score,
        technical_score = @technical_score,
        security_score = @security_score,
        completed_at = @completed_at,
        error_message = @error_message
      WHERE id = @id
    `);

    updateStmt.run({
      id,
      final_url: data.final_url || null,
      status: data.status || 'completed',
      health_score: data.health_score || 0,
      performance_score: data.performance_score || 0,
      seo_score: data.seo_score || 0,
      mobile_score: data.mobile_score || 0,
      accessibility_score: data.accessibility_score || 0,
      technical_score: data.technical_score || 0,
      security_score: data.security_score || 0,
      completed_at: new Date().toISOString(),
      error_message: data.error_message || null
    });

    // Save Issues
    if (Array.isArray(data.issues)) {
      db.prepare('DELETE FROM audit_issues WHERE audit_id = ?').run(id);
      const issueStmt = db.prepare(`
        INSERT INTO audit_issues (id, audit_id, category, severity, title, description, affected_url, evidence, screenshot_path, business_impact, recommended_solution, technical_complexity)
        VALUES (@id, @audit_id, @category, @severity, @title, @description, @affected_url, @evidence, @screenshot_path, @business_impact, @recommended_solution, @technical_complexity)
      `);
      const insertMany = db.transaction((issues) => {
        let i = 0;
        for (const iss of issues) {
          i++;
          issueStmt.run({
            id: `iss_${id}_${i}_${Math.random().toString(36).slice(2, 8)}`,
            audit_id: id,
            category: iss.category || 'general',
            severity: iss.severity || 'medium',
            title: iss.title,
            description: iss.description || '',
            affected_url: iss.affected_url || data.final_url || '',
            evidence: iss.evidence || '',
            screenshot_path: iss.screenshot_path || null,
            business_impact: iss.business_impact || '',
            recommended_solution: iss.recommended_solution || '',
            technical_complexity: iss.technical_complexity || 'medium'
          });
        }
      });
      insertMany(data.issues);
    }

    // Save Metrics
    if (data.metrics) {
      db.prepare(`
        INSERT OR REPLACE INTO audit_metrics (id, audit_id, lcp_seconds, inp_ms, cls_score, total_payload_bytes, render_blocking_count, dom_elements_count, https_valid, ssl_expiry_days, raw_metrics_json)
        VALUES (@id, @audit_id, @lcp_seconds, @inp_ms, @cls_score, @total_payload_bytes, @render_blocking_count, @dom_elements_count, @https_valid, @ssl_expiry_days, @raw_metrics_json)
      `).run({
        id: 'met_' + id,
        audit_id: id,
        lcp_seconds: data.metrics.lcp_seconds || 0,
        inp_ms: data.metrics.inp_ms || 0,
        cls_score: data.metrics.cls_score || 0,
        total_payload_bytes: data.metrics.total_payload_bytes || 0,
        render_blocking_count: data.metrics.render_blocking_count || 0,
        dom_elements_count: data.metrics.dom_elements_count || 0,
        https_valid: data.metrics.https_valid ? 1 : 0,
        ssl_expiry_days: data.metrics.ssl_expiry_days || 0,
        raw_metrics_json: JSON.stringify(data.metrics)
      });
    }

    // Save Report
    if (data.report) {
      db.prepare(`
        INSERT OR REPLACE INTO audit_reports (id, audit_id, pdf_path, ai_executive_summary, outreach_email_template, suggested_services_json)
        VALUES (@id, @audit_id, @pdf_path, @ai_executive_summary, @outreach_email_template, @suggested_services_json)
      `).run({
        id: 'rep_' + id,
        audit_id: id,
        pdf_path: data.report.pdf_path || null,
        ai_executive_summary: data.report.ai_executive_summary || '',
        outreach_email_template: data.report.outreach_email_template || '',
        suggested_services_json: JSON.stringify(data.report.suggested_services || [])
      });
    }
  },

  getAnalyticsSummary: () => {
    const totalAudited = db.prepare("SELECT count(*) as count FROM website_audits WHERE status = 'completed'").get().count;
    const avgScore = db.prepare("SELECT round(avg(health_score)) as avg_score FROM website_audits WHERE status = 'completed'").get().avg_score || 0;
    
    const severityStats = db.prepare(`
      SELECT severity, count(*) as count FROM audit_issues GROUP BY severity
    `).all();

    const categoryStats = db.prepare(`
      SELECT category, count(*) as count FROM audit_issues GROUP BY category
    `).all();

    const healthDistribution = db.prepare(`
      SELECT 
        SUM(CASE WHEN health_score >= 80 THEN 1 ELSE 0 END) as good,
        SUM(CASE WHEN health_score >= 50 AND health_score < 80 THEN 1 ELSE 0 END) as average,
        SUM(CASE WHEN health_score < 50 THEN 1 ELSE 0 END) as poor
      FROM website_audits WHERE status = 'completed'
    `).get() || { good: 0, average: 0, poor: 0 };

    const recentAudits = db.prepare(`
      SELECT a.*, l.business_name, l.primary_email 
      FROM website_audits a 
      LEFT JOIN leads l ON l.id = a.lead_id 
      WHERE a.status = 'completed' 
      ORDER BY a.completed_at DESC LIMIT 10
    `).all();

    return {
      totalAudited,
      avgScore,
      severityStats,
      categoryStats,
      healthDistribution,
      recentAudits
    };
  }
};
