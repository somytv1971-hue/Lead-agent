const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');

const HEADERS = [
  'First Name',
  'Last Name',
  'Business Name',
  'Primary Email',
  'Whatsapp number',
  'Website URL',
  'Website Health Score',
  'Website Audit Status',
  'Category',
  'Location',
  'Synced At'
];

/**
 * Extract spreadsheet ID from a Google Sheets URL or return raw ID.
 */
function extractSpreadsheetId(input) {
  if (!input || typeof input !== 'string') return '';
  const trimmed = input.trim();
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : trimmed;
}

/**
 * Build GoogleAuth client from environment variables.
 */
function getGoogleAuth() {
  const scopes = ['https://www.googleapis.com/auth/spreadsheets'];

  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
    const credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
    return new google.auth.GoogleAuth({ credentials, scopes });
  }

  if (process.env.GOOGLE_SERVICE_ACCOUNT_PATH) {
    const keyFile = path.resolve(process.cwd(), process.env.GOOGLE_SERVICE_ACCOUNT_PATH);
    if (!fs.existsSync(keyFile)) {
      throw new Error(`Service account file not found at: ${keyFile}`);
    }
    return new google.auth.GoogleAuth({ keyFile, scopes });
  }

  if (process.env.GOOGLE_CLIENT_EMAIL && process.env.GOOGLE_PRIVATE_KEY) {
    return new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n')
      },
      scopes
    });
  }

  throw new Error(
    'Google Sheets credentials not configured. Set GOOGLE_SERVICE_ACCOUNT_PATH, GOOGLE_SERVICE_ACCOUNT_JSON, or GOOGLE_CLIENT_EMAIL + GOOGLE_PRIVATE_KEY in .env'
  );
}

/**
 * Append lead rows to Google Sheets, adding headers if the target sheet is empty.
 */
async function appendLeadsToSheet({ leads, sheetIdOrUrl, category = '', location = '', timestamp }) {
  if (!Array.isArray(leads) || leads.length === 0) {
    throw new Error('leads array is required and must not be empty');
  }

  const spreadsheetId = extractSpreadsheetId(sheetIdOrUrl || process.env.GOOGLE_SHEET_ID);
  if (!spreadsheetId) {
    throw new Error('Google Sheet ID or URL is required (set GOOGLE_SHEET_ID in .env or pass googleSheetUrl)');
  }

  const sheetTab = process.env.GOOGLE_SHEET_TAB || 'Sheet1';
  const auth = getGoogleAuth();
  const sheets = google.sheets({ version: 'v4', auth });

  // Check if header row exists
  const headerRes = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${sheetTab}!A1:K1`
  });

  const hasHeader = Array.isArray(headerRes.data.values) && headerRes.data.values.length > 0;
  const syncedAt = timestamp || new Date().toISOString();

  const rows = leads.map(l => [
    l['First Name'] || l.firstName || l.first_name || '',
    l['Last Name'] || l.lastName || l.last_name || '',
    l['Business Name'] || l.businessName || l.business_name || '',
    l['Primary Email'] || l.primaryEmail || l.primary_email || '',
    l['Whatsapp number'] || l['WhatsApp number'] || l.whatsappNumber || l.whatsapp_number || '',
    l['Website URL'] || l.websiteUrl || l.website_url || '',
    l['Website Health Score'] ?? (l.healthScore !== null && l.healthScore !== undefined ? String(l.healthScore) : ''),
    l['Website Audit Status'] || l.auditStatus || 'not_audited',
    category,
    location,
    syncedAt
  ]);

  const values = hasHeader ? rows : [HEADERS, ...rows];

  const appendRes = await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${sheetTab}!A1`,
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values }
  });

  return {
    spreadsheetId,
    appendedRows: rows.length,
    updatedRange: appendRes.data.updates?.updatedRange || ''
  };
}

module.exports = { appendLeadsToSheet, extractSpreadsheetId };

