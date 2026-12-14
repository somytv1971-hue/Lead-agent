const { EventEmitter } = require('events');
const db = require('../db');
const { executeWebsiteAudit } = require('./orchestrator');

/**
 * Background Audit Queue Manager
 * Features:
 * - Single and bulk website scan enqueueing
 * - Concurrency control (max 2 parallel scans)
 * - States: pending, running, completed, failed, cancelled
 * - Retry failed scans
 * - Cancel pending scans
 * - Rate limiting and delay pacing
 */

class AuditQueueManager extends EventEmitter {
  constructor(concurrency = 2) {
    super();
    this.concurrency = concurrency;
    this.activeWorkers = 0;
    this.isProcessing = false;
  }

  enqueue(targetUrl, leadData = {}, priority = 1) {
    const queueId = 'queue_' + Math.random().toString(36).slice(2, 10);
    const stmt = db.db.prepare(`
      INSERT INTO audit_queue (id, target_url, lead_id, lead_data_json, status, priority, enqueued_at)
      VALUES (?, ?, ?, ?, 'pending', ?, datetime('now'))
    `);
    stmt.run(queueId, targetUrl, leadData.id || null, JSON.stringify(leadData), priority);

    this.emit('item_enqueued', { queueId, targetUrl });
    this.processNext();
    return queueId;
  }

  enqueueBulk(items = []) {
    const queueIds = [];
    const insert = db.db.transaction((list) => {
      for (const item of list) {
        const qId = 'queue_' + Math.random().toString(36).slice(2, 10);
        db.db.prepare(`
          INSERT INTO audit_queue (id, target_url, lead_id, lead_data_json, status, priority, enqueued_at)
          VALUES (?, ?, ?, ?, 'pending', 1, datetime('now'))
        `).run(qId, item.websiteUrl || item.target_url, item.id || null, JSON.stringify(item));
        queueIds.push(qId);
      }
    });
    insert(items);
    this.processNext();
    return queueIds;
  }

  async processNext() {
    if (this.activeWorkers >= this.concurrency) return;

    // Fetch next pending item ordered by priority desc, enqueued_at asc
    const item = db.db.prepare(`
      SELECT * FROM audit_queue WHERE status = 'pending' ORDER BY priority DESC, enqueued_at ASC LIMIT 1
    `).get();

    if (!item) return;

    this.activeWorkers++;

    // Mark as running
    db.db.prepare(`
      UPDATE audit_queue SET status = 'running', processed_at = datetime('now') WHERE id = ?
    `).run(item.id);

    this.emit('status_change', { id: item.id, status: 'running', targetUrl: item.target_url });

    try {
      const leadData = item.lead_data_json ? JSON.parse(item.lead_data_json) : {};
      const auditResult = await executeWebsiteAudit(item.target_url, leadData);

      db.db.prepare(`
        UPDATE audit_queue SET status = 'completed' WHERE id = ?
      `).run(item.id);

      this.emit('audit_completed', { queueId: item.id, audit: auditResult });
    } catch (err) {
      console.error(`[Queue] Failed processing item ${item.id}:`, err.message);
      db.db.prepare(`
        UPDATE audit_queue SET status = 'failed', error_message = ?, retries = retries + 1 WHERE id = ?
      `).run(err.message, item.id);
      this.emit('audit_failed', { queueId: item.id, error: err.message });
    } finally {
      this.activeWorkers--;
      // Pacing delay between jobs to respect resources
      setTimeout(() => this.processNext(), 800);
    }
  }

  retry(queueId) {
    const item = db.db.prepare('SELECT * FROM audit_queue WHERE id = ?').get(queueId);
    if (!item) throw new Error('Queue item not found');

    db.db.prepare(`
      UPDATE audit_queue SET status = 'pending', error_message = NULL WHERE id = ?
    `).run(queueId);

    this.processNext();
    return { success: true };
  }

  cancel(queueId) {
    const item = db.db.prepare('SELECT * FROM audit_queue WHERE id = ?').get(queueId);
    if (!item) throw new Error('Queue item not found');
    if (item.status === 'running') throw new Error('Cannot cancel a currently running scan');

    db.db.prepare(`
      UPDATE audit_queue SET status = 'cancelled' WHERE id = ?
    `).run(queueId);

    return { success: true };
  }

  getQueueStatus() {
    const stats = db.db.prepare(`
      SELECT status, count(*) as count FROM audit_queue GROUP BY status
    `).all();

    const items = db.db.prepare(`
      SELECT q.*, l.business_name, l.primary_email 
      FROM audit_queue q
      LEFT JOIN leads l ON l.id = q.lead_id
      ORDER BY q.enqueued_at DESC LIMIT 50
    `).all();

    return {
      activeWorkers: this.activeWorkers,
      stats: stats.reduce((acc, row) => ({ ...acc, [row.status]: row.count }), {}),
      items
    };
  }
}

const auditQueue = new AuditQueueManager(2);

module.exports = {
  auditQueue
};

