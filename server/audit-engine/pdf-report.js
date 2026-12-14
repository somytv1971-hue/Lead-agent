const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

/**
 * Client PDF Report Generator
 * Generates an executive-ready, multi-page technical report:
 * - Cover branding and LeadAgent AI styling
 * - Business Name, Target URL, Audit Date
 * - Overall Health Score gauge & Category breakdown
 * - Detailed list of verified issues (Severity, Evidence, Impact, Solution)
 * - AI Service Opportunities
 * - Outreach proposal notes
 */

async function generatePdfReport(auditData) {
  const reportsDir = path.join(__dirname, '..', '..', 'reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  const filename = `audit_report_${auditData.id}.pdf`;
  const filePath = path.join(reportsDir, filename);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 40,
      info: {
        Title: `Website Audit Report - ${auditData.businessName || auditData.target_url}`,
        Author: 'LeadAgent AI'
      }
    });

    const writeStream = fs.createWriteStream(filePath);
    doc.pipe(writeStream);

    // --- Header Banner ---
    doc.rect(0, 0, 595.28, 90).fill('#060913');

    doc.fillColor('#06b6d4').fontSize(22).font('Helvetica-Bold')
       .text('LeadAgent AI', 40, 25);
    doc.fillColor('#94a3b8').fontSize(10).font('Helvetica')
       .text('WEBSITE AUDIT & DEVELOPMENT INTELLIGENCE REPORT', 40, 52);

    const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    doc.fillColor('#cbd5e1').fontSize(10)
       .text(`Audit Date: ${dateStr}`, 400, 35, { align: 'right' });

    doc.moveDown(4);

    // --- Target Information Box ---
    doc.roundedRect(40, 110, 515, 75, 8).fill('#0c1222');
    doc.rect(40, 110, 515, 75).stroke('#1e293b');

    doc.fillColor('#f8fafc').fontSize(14).font('Helvetica-Bold')
       .text(auditData.businessName || 'Business Prospect', 55, 122);
    doc.fillColor('#06b6d4').fontSize(10).font('Helvetica')
       .text(auditData.target_url, 55, 142);
    doc.fillColor('#94a3b8').fontSize(9)
       .text(`Contact: ${auditData.lead?.primary_email || 'N/A'} | ${auditData.lead?.whatsapp_number || 'N/A'}`, 55, 160);

    // Score Badge Box
    const scoreColor = auditData.health_score >= 80 ? '#10b981' : (auditData.health_score >= 50 ? '#f59e0b' : '#f43f5e');
    doc.roundedRect(450, 120, 90, 55, 6).fill(scoreColor);
    doc.fillColor('#ffffff').fontSize(22).font('Helvetica-Bold')
       .text(`${auditData.health_score}`, 450, 130, { width: 90, align: 'center' });
    doc.fontSize(8).font('Helvetica')
       .text('HEALTH SCORE', 450, 155, { width: 90, align: 'center' });

    // --- Category Scores Bar ---
    doc.moveDown(6);
    let currentY = 205;
    doc.fillColor('#0f172a').fontSize(12).font('Helvetica-Bold')
       .text('Category Benchmark Scores', 40, currentY);

    currentY += 20;
    const categories = [
      { name: 'Performance', score: auditData.performance_score || 0 },
      { name: 'Technical SEO', score: auditData.seo_score || 0 },
      { name: 'Mobile / Responsive', score: auditData.mobile_score || 0 },
      { name: 'Accessibility (A11y)', score: auditData.accessibility_score || 0 },
      { name: 'Functionality', score: auditData.technical_score || 0 },
      { name: 'Security & TLS', score: auditData.security_score || 0 }
    ];

    categories.forEach((cat, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 40 + (col * 265);
      const y = currentY + (row * 35);

      doc.roundedRect(x, y, 250, 28, 4).fill('#f1f5f9');
      doc.fillColor('#334155').fontSize(9).font('Helvetica-Bold')
         .text(cat.name, x + 10, y + 9);
      
      const catColor = cat.score >= 80 ? '#059669' : (cat.score >= 50 ? '#d97706' : '#e11d48');
      doc.fillColor(catColor).fontSize(11).font('Helvetica-Bold')
         .text(`${cat.score}/100`, x + 180, y + 8, { width: 60, align: 'right' });
    });

    currentY += 120;

    // --- Executive Summary ---
    doc.roundedRect(40, currentY, 515, 65, 6).fill('#f8fafc');
    doc.rect(40, currentY, 515, 65).stroke('#cbd5e1');
    doc.fillColor('#0f172a').fontSize(10).font('Helvetica-Bold')
       .text('Executive Summary', 55, currentY + 10);
    doc.fillColor('#475569').fontSize(8.5).font('Helvetica')
       .text(auditData.report?.ai_executive_summary || 'Comprehensive website analysis completed.', 55, currentY + 25, { width: 485, lineGap: 2 });

    currentY += 80;

    // --- Detected Issues Section ---
    doc.fillColor('#0f172a').fontSize(12).font('Helvetica-Bold')
       .text(`Verified Technical Findings (${auditData.issues?.length || 0} Issues Detected)`, 40, currentY);

    currentY += 18;
    const issues = auditData.issues || [];

    for (let i = 0; i < Math.min(issues.length, 6); i++) {
      const issue = issues[i];
      if (currentY > 700) {
        doc.addPage();
        currentY = 40;
      }

      const badgeColor = issue.severity === 'critical' ? '#e11d48' : (issue.severity === 'high' ? '#ea580c' : '#2563eb');

      doc.roundedRect(40, currentY, 515, 65, 4).fill('#ffffff');
      doc.rect(40, currentY, 515, 65).stroke('#e2e8f0');

      // Severity tag
      doc.roundedRect(48, currentY + 8, 55, 14, 3).fill(badgeColor);
      doc.fillColor('#ffffff').fontSize(7.5).font('Helvetica-Bold')
         .text(issue.severity.toUpperCase(), 48, currentY + 11, { width: 55, align: 'center' });

      // Title & Category
      doc.fillColor('#0f172a').fontSize(9.5).font('Helvetica-Bold')
         .text(issue.title, 110, currentY + 9, { width: 430 });

      // Evidence & Impact
      doc.fillColor('#64748b').fontSize(8).font('Helvetica')
         .text(`Evidence: ${issue.evidence || issue.description}`, 48, currentY + 28, { width: 495, lineGap: 1 });
      doc.fillColor('#0284c7').fontSize(8).font('Helvetica-Bold')
         .text(`Recommended Solution: ${issue.recommended_solution}`, 48, currentY + 46, { width: 495 });

      currentY += 72;
    }

    // --- AI Recommended Services ---
    if (auditData.report?.suggested_services && auditData.report.suggested_services.length > 0) {
      if (currentY > 660) {
        doc.addPage();
        currentY = 40;
      }
      currentY += 10;
      doc.fillColor('#0f172a').fontSize(12).font('Helvetica-Bold')
         .text('High-Value Development Opportunities', 40, currentY);

      currentY += 18;
      auditData.report.suggested_services.slice(0, 3).forEach(svc => {
        doc.roundedRect(40, currentY, 515, 45, 4).fill('#f0fdf4');
        doc.rect(40, currentY, 515, 45).stroke('#bbf7d0');

        doc.fillColor('#166534').fontSize(9.5).font('Helvetica-Bold')
           .text(svc.service, 52, currentY + 8);
        doc.fillColor('#059669').fontSize(9).font('Helvetica-Bold')
           .text(svc.estimatedValue || 'Custom Proposal', 400, currentY + 8, { width: 140, align: 'right' });
        doc.fillColor('#374151').fontSize(8).font('Helvetica')
           .text(svc.pitchPoint || svc.reasoning, 52, currentY + 24, { width: 490 });

        currentY += 52;
      });
    }

    // Footer on last page
    doc.fillColor('#94a3b8').fontSize(8)
       .text('Report powered by LeadAgent AI • Confidential Client Assessment', 40, 790, { align: 'center', width: 515 });

    doc.end();

    writeStream.on('finish', () => {
      resolve(`/reports/${filename}`);
    });
    writeStream.on('error', reject);
  });
}

module.exports = {
  generatePdfReport
};

