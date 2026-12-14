/**
 * LeadAgent AI - Multi-Platform Lead Generation & Website Audit Platform
 * Complete Frontend Controller, Sheet Manager, Audit Engine & Analytics Client
 */

// ==========================================================================
// 1. GLOBAL WORLD COUNTRIES & MAJOR CITIES DATABASE
// ==========================================================================
const WORLD_LOCATIONS = [
  {
    country: "United States",
    code: "US",
    phoneCode: "+1",
    cities: [
      "All Major Cities", "New York, NY", "Los Angeles, CA", "Chicago, IL", "Houston, TX",
      "Phoenix, AZ", "Scottsdale, AZ", "Mesa, AZ", "Philadelphia, PA", "San Antonio, TX",
      "San Diego, CA", "Dallas, TX", "Austin, TX", "San Jose, CA", "Miami, FL", "Orlando, FL",
      "Tampa, FL", "Jacksonville, FL", "Atlanta, GA", "Charlotte, NC", "Raleigh, NC",
      "Denver, CO", "Minneapolis, MN", "Seattle, WA", "Boston, MA", "Las Vegas, NV",
      "San Francisco, CA", "Washington, DC"
    ]
  },
  {
    country: "United Arab Emirates",
    code: "AE",
    phoneCode: "+971",
    cities: ["All Emirates", "Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah", "Fujairah", "Al Ain"]
  },
  {
    country: "United Kingdom",
    code: "GB",
    phoneCode: "+44",
    cities: ["All UK Cities", "London", "Manchester", "Birmingham", "Leeds", "Glasgow", "Liverpool", "Edinburgh", "Bristol", "Sheffield", "Newcastle", "Belfast", "Cardiff", "Nottingham"]
  },
  {
    country: "Canada",
    code: "CA",
    phoneCode: "+1",
    cities: ["All Provinces", "Toronto, ON", "Montreal, QC", "Vancouver, BC", "Calgary, AB", "Edmonton, AB", "Ottawa, ON", "Winnipeg, MB", "Quebec City, QC", "Halifax, NS", "Victoria, BC"]
  },
  {
    country: "Australia",
    code: "AU",
    phoneCode: "+61",
    cities: ["All States", "Sydney, NSW", "Melbourne, VIC", "Brisbane, QLD", "Perth, WA", "Adelaide, SA", "Gold Coast, QLD", "Canberra, ACT", "Newcastle, NSW", "Sunshine Coast, QLD"]
  },
  {
    country: "Bangladesh",
    code: "BD",
    phoneCode: "+880",
    cities: ["All Divisions", "Dhaka", "Chittagong", "Sylhet", "Rajshahi", "Khulna", "Barisal", "Rangpur", "Mymensingh", "Cox's Bazar", "Gazipur", "Narayanganj", "Cumilla"]
  },
  {
    country: "India",
    code: "IN",
    phoneCode: "+91",
    cities: ["All Metros", "Mumbai", "Delhi / NCR", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Pune", "Ahmedabad", "Jaipur", "Surat", "Chandigarh", "Kochi", "Lucknow", "Indore"]
  },
  {
    country: "Saudi Arabia",
    code: "SA",
    phoneCode: "+966",
    cities: ["All Regions", "Riyadh", "Jeddah", "Dammam", "Mecca", "Medina", "Khobar", "Dhahran", "Tabuk", "Abha", "Taif", "Jubail"]
  },
  {
    country: "Germany",
    code: "DE",
    phoneCode: "+49",
    cities: ["All States", "Berlin", "Munich", "Frankfurt", "Hamburg", "Cologne", "Stuttgart", "Düsseldorf", "Leipzig", "Dortmund", "Essen", "Bremen", "Nuremberg"]
  },
  {
    country: "France",
    code: "FR",
    phoneCode: "+33",
    cities: ["All Regions", "Paris", "Lyon", "Marseille", "Toulouse", "Nice", "Nantes", "Strasbourg", "Montpellier", "Bordeaux", "Lille", "Rennes"]
  },
  {
    country: "Singapore",
    code: "SG",
    phoneCode: "+65",
    cities: ["Singapore Central", "Jurong", "Woodlands", "Tampines", "Bedok", "Ang Mo Kio", "Orchard", "Marina Bay"]
  },
  {
    country: "Qatar",
    code: "QA",
    phoneCode: "+974",
    cities: ["All Municipalities", "Doha", "Al Rayyan", "Al Wakrah", "Al Khor", "Lusail", "Umm Salal"]
  },
  {
    country: "Spain",
    code: "ES",
    phoneCode: "+34",
    cities: ["All Autonomous Communities", "Madrid", "Barcelona", "Valencia", "Seville", "Zaragoza", "Malaga", "Murcia", "Palma", "Bilbao", "Alicante"]
  },
  {
    country: "Italy",
    code: "IT",
    phoneCode: "+39",
    cities: ["All Regions", "Rome", "Milan", "Naples", "Turin", "Palermo", "Genoa", "Bologna", "Florence", "Bari", "Venice", "Verona"]
  },
  {
    country: "Netherlands",
    code: "NL",
    phoneCode: "+31",
    cities: ["All Provinces", "Amsterdam", "Rotterdam", "The Hague", "Utrecht", "Eindhoven", "Groningen", "Tilburg", "Almere", "Breda", "Nijmegen"]
  },
  {
    country: "Switzerland",
    code: "CH",
    phoneCode: "+41",
    cities: ["All Cantons", "Zurich", "Geneva", "Basel", "Lausanne", "Bern", "Lucerne", "St. Gallen", "Lugano"]
  },
  {
    country: "Sweden",
    code: "SE",
    phoneCode: "+46",
    cities: ["All Counties", "Stockholm", "Gothenburg", "Malmö", "Uppsala", "Västerås", "Örebro", "Linköping", "Helsingborg"]
  },
  {
    country: "Turkey",
    code: "TR",
    phoneCode: "+90",
    cities: ["All Provinces", "Istanbul", "Ankara", "Izmir", "Bursa", "Antalya", "Adana", "Konya", "Gaziantep", "Mersin", "Diyarbakir"]
  },
  {
    country: "Brazil",
    code: "BR",
    phoneCode: "+55",
    cities: ["All States", "São Paulo", "Rio de Janeiro", "Brasília", "Salvador", "Fortaleza", "Belo Horizonte", "Manaus", "Curitiba", "Recife", "Porto Alegre"]
  },
  {
    country: "Japan",
    code: "JP",
    phoneCode: "+81",
    cities: ["All Prefectures", "Tokyo", "Yokohama", "Osaka", "Nagoya", "Sapporo", "Fukuoka", "Kobe", "Kyoto", "Kawasaki", "Saitama"]
  },
  {
    country: "Malaysia",
    code: "MY",
    phoneCode: "+60",
    cities: ["All States", "Kuala Lumpur", "George Town, Penang", "Johor Bahru", "Petaling Jaya", "Shah Alam", "Kota Kinabalu", "Kuching", "Ipoh", "Malacca"]
  },
  {
    country: "South Africa",
    code: "ZA",
    phoneCode: "+27",
    cities: ["All Provinces", "Johannesburg", "Cape Town", "Durban", "Pretoria", "Port Elizabeth", "Bloemfontein", "East London"]
  },
  {
    country: "Pakistan",
    code: "PK",
    phoneCode: "+92",
    cities: ["All Provinces", "Karachi", "Lahore", "Faisalabad", "Rawalpindi", "Islamabad", "Multan", "Peshawar", "Quetta", "Sialkot"]
  },
  {
    country: "Ireland",
    code: "IE",
    phoneCode: "+353",
    cities: ["All Counties", "Dublin", "Cork", "Galway", "Limerick", "Waterford", "Drogheda", "Dundalk", "Swords"]
  },
  {
    country: "New Zealand",
    code: "NZ",
    phoneCode: "+64",
    cities: ["All Regions", "Auckland", "Wellington", "Christchurch", "Hamilton", "Tauranga", "Napier-Hastings", "Dunedin"]
  }
];

// ==========================================================================
// 2. PLATFORM & CATEGORY PROMPT SUGGESTIONS
// ==========================================================================
const PLATFORM_SUGGESTIONS = {
  linkedin: [
    "Real Estate Agents",
    "Digital Marketing Agency Founders",
    "SaaS CEOs & Tech Founders",
    "Mortgage Brokers & Lenders",
    "Corporate Lawyers & Attorneys",
    "E-Commerce Brand Directors"
  ],
  facebook: [
    "Plumbing Contractors",
    "Roofing & Siding Companies",
    "HVAC & Air Conditioning Services",
    "Dental & Orthodontic Clinics",
    "Gyms & Personal Fitness Trainers",
    "Car Detailing & Auto Repair"
  ],
  instagram: [
    "Luxury Fashion Boutiques",
    "Beauty & Skincare Brands",
    "Interior Designers & Decorators",
    "Fitness & Lifestyle Coaches",
    "Artisanal Coffee & Cafes",
    "Jewelry & Handcrafted Accessories"
  ],
  twitter: [
    "AI Startup Founders",
    "Web3 & Blockchain Developers",
    "Angel Investors & VCs",
    "Indie Hackers & Solo Founders",
    "Growth Hackers & Copywriters",
    "Tech Lead & CTOs"
  ],
  maps: [
    "Dental Clinics & Implant Centers",
    "Italian & Fine Dining Restaurants",
    "Cosmetic & Plastic Surgery Clinics",
    "Luxury Hotels & Resorts",
    "Veterinary Hospitals & Pet Care",
    "Chiropractors & Physical Therapy"
  ],
  google: [
    "Custom Software Development Agencies",
    "Commercial Real Estate Brokers",
    "Financial Advisory & Wealth Management",
    "Import Export Trading Companies",
    "Solar Energy Installation Companies",
    "Architectural & Engineering Firms"
  ],
  reddit: [
    "Looking for web designer",
    "Need SEO agency for ecommerce",
    "Seeking mobile app developer",
    "Hiring video editor for youtube",
    "Recommend accounting software firm",
    "Need branding and logo designer"
  ]
};

// ==========================================================================
// 3. STATE MANAGEMENT
// ==========================================================================
const state = {
  activeView: 'leads', // 'leads' | 'analytics'
  auditFilter: 'all',  // 'all' | 'has_website' | 'not_audited' | 'audited' | 'failed'
  currentCategory: 'linkedin',
  selectedCountry: 'United Arab Emirates',
  selectedCity: 'Dubai',
  nicheQuery: 'Real Estate Agents',
  nonWebsiteOnly: false,
  leadCount: 50,
  requireEmail: true,
  requireWhatsapp: true,
  leads: [],
  filteredLeads: [],
  selectedLeads: new Set(),
  sortColumn: null,
  sortDirection: 'asc',
  isScraping: false,
  auditsCache: {},
  queueStatus: { activeWorkers: 0, stats: {}, items: [] },
  n8nWebhookUrl: '/api/sync-sheets',
  googleSheetUrl: 'https://docs.google.com/spreadsheets/d/10UKcmZPenW_8JjV6Tm0QDkyeT72mObLjexZwTpnKKls/edit'
};

// ==========================================================================
// 4. DOM ELEMENTS
// ==========================================================================
const DOM = {
  // Navigation & View Switching
  viewLeadsTabBtn: document.getElementById('viewLeadsTabBtn'),
  viewAuditTabBtn: document.getElementById('viewAuditTabBtn'),
  controlPanel: document.getElementById('controlPanel'),
  sheetContainer: document.getElementById('sheetContainer'),
  auditAnalyticsView: document.getElementById('auditAnalyticsView'),
  backToLeadsBtn: document.getElementById('backToLeadsBtn'),
  refreshAnalyticsBtn: document.getElementById('refreshAnalyticsBtn'),
  openQueueBtn: document.getElementById('openQueueBtn'),
  queueBadgeCount: document.getElementById('queueBadgeCount'),

  // Filters & Bulk Audit
  auditFiltersGroup: document.getElementById('auditFiltersGroup'),
  filterCountAll: document.getElementById('filterCountAll'),
  filterCountWebsite: document.getElementById('filterCountWebsite'),
  filterCountNoWebsite: document.getElementById('filterCountNoWebsite'),
  filterCountNotAudited: document.getElementById('filterCountNotAudited'),
  filterCountAudited: document.getElementById('filterCountAudited'),
  filterCountFailed: document.getElementById('filterCountFailed'),
  bulkAuditBtn: document.getElementById('bulkAuditBtn'),
  bulkSelectedCount: document.getElementById('bulkSelectedCount'),
  quickAuditUrlInput: document.getElementById('quickAuditUrlInput'),
  quickAuditBtn: document.getElementById('quickAuditBtn'),

  // Lead Extraction Controls
  categoryGrid: document.getElementById('categoryGrid'),
  currentCategoryBadge: document.getElementById('currentCategoryBadge'),
  nicheInput: document.getElementById('nicheInput'),
  clearSearchBtn: document.getElementById('clearSearchBtn'),
  promptSuggestions: document.getElementById('promptSuggestions'),
  nonWebsiteOnlyToggle: document.getElementById('nonWebsiteOnlyToggle'),
  nonWebsiteFeatureBox: document.getElementById('nonWebsiteFeatureBox'),
  countrySelect: document.getElementById('countrySelect'),
  citySelect: document.getElementById('citySelect'),
  quickLocationFilter: document.getElementById('quickLocationFilter'),
  cityCountBadge: document.getElementById('cityCountBadge'),
  batchButtonGroup: document.getElementById('batchButtonGroup'),
  leadCountDisplay: document.getElementById('leadCountDisplay'),
  requireEmail: document.getElementById('requireEmail'),
  requireWhatsapp: document.getElementById('requireWhatsapp'),
  generateLeadsBtn: document.getElementById('generateLeadsBtn'),
  generateBtnText: document.getElementById('generateBtnText'),
  queryPreviewText: document.getElementById('queryPreviewText'),
  progressPanel: document.getElementById('progressPanel'),
  progressFill: document.getElementById('progressFill'),
  progressPercent: document.getElementById('progressPercent'),
  progressStepTitle: document.getElementById('progressStepTitle'),
  progressLog: document.getElementById('progressLog'),

  // Spreadsheet Components
  leadsFoundCount: document.getElementById('leadsFoundCount'),
  leadsTable: document.getElementById('leadsTable'),
  leadsTableBody: document.getElementById('leadsTableBody'),
  emptyState: document.getElementById('emptyState'),
  selectAllCheckbox: document.getElementById('selectAllCheckbox'),
  tableSearchInput: document.getElementById('tableSearchInput'),
  metricEmailRate: document.getElementById('metricEmailRate'),
  metricWhatsappRate: document.getElementById('metricWhatsappRate'),
  metricPlatform: document.getElementById('metricPlatform'),
  metricLocation: document.getElementById('metricLocation'),
  selectedRowsCount: document.getElementById('selectedRowsCount'),
  visibleRowsCount: document.getElementById('visibleRowsCount'),
  footerStatusText: document.getElementById('footerStatusText'),

  // Export Buttons
  exportCsvBtn: document.getElementById('exportCsvBtn'),
  exportJsonBtn: document.getElementById('exportJsonBtn'),
  copyTsvBtn: document.getElementById('copyTsvBtn'),
  syncGoogleSheetsBtn: document.getElementById('syncGoogleSheetsBtn'),
  quickSyncBtn: document.getElementById('quickSyncBtn'),
  loadSampleDataBtn: document.getElementById('loadSampleDataBtn'),
  clearTableBtn: document.getElementById('clearTableBtn'),

  // Modals & Panels
  settingsModal: document.getElementById('settingsModal'),
  openSettingsBtn: document.getElementById('openSettingsBtn'),
  closeSettingsBtn: document.getElementById('closeSettingsBtn'),
  cancelSettingsBtn: document.getElementById('cancelSettingsBtn'),
  saveSettingsBtn: document.getElementById('saveSettingsBtn'),
  n8nWebhookUrlInput: document.getElementById('n8nWebhookUrl'),
  googleSheetIdInput: document.getElementById('googleSheetId'),

  leadDetailModal: document.getElementById('leadDetailModal'),
  modalLeadName: document.getElementById('modalLeadName'),
  modalLeadContent: document.getElementById('modalLeadContent'),
  modalWhatsappDirectLink: document.getElementById('modalWhatsappDirectLink'),
  closeDetailBtn: document.getElementById('closeDetailBtn'),
  closeDetailFooterBtn: document.getElementById('closeDetailFooterBtn'),

  // Audit Detail Modal
  auditDetailModal: document.getElementById('auditDetailModal'),
  closeAuditModalBtn: document.getElementById('closeAuditModalBtn'),
  closeAuditModalFooterBtn: document.getElementById('closeAuditModalFooterBtn'),
  modalDownloadPdfBtn: document.getElementById('modalDownloadPdfBtn'),
  auditHeroBizName: document.getElementById('auditHeroBizName'),
  auditHeroUrl: document.getElementById('auditHeroUrl'),
  auditHeroUrlText: document.getElementById('auditHeroUrlText'),
  auditHeroHealthGauge: document.getElementById('auditHeroHealthGauge'),
  auditHeroMeta: document.getElementById('auditHeroMeta'),
  auditIssueCountSummary: document.getElementById('auditIssueCountSummary'),
  auditCategoriesGrid: document.getElementById('auditCategoriesGrid'),
  auditIssuesList: document.getElementById('auditIssuesList'),
  auditOpportunitiesGrid: document.getElementById('auditOpportunitiesGrid'),
  outreachEmailText: document.getElementById('outreachEmailText'),
  copyOutreachEmailBtn: document.getElementById('copyOutreachEmailBtn'),
  auditMetricsGrid: document.getElementById('auditMetricsGrid'),
  modalIssueTabCount: document.getElementById('modalIssueTabCount'),
  modalOppTabCount: document.getElementById('modalOppTabCount'),

  // Audit Queue Modal
  auditQueueModal: document.getElementById('auditQueueModal'),
  closeQueueModalBtn: document.getElementById('closeQueueModalBtn'),
  closeQueueFooterBtn: document.getElementById('closeQueueFooterBtn'),
  queueActiveWorkers: document.getElementById('queueActiveWorkers'),
  queuePendingCount: document.getElementById('queuePendingCount'),
  queueRunningCount: document.getElementById('queueRunningCount'),
  queueCompletedCount: document.getElementById('queueCompletedCount'),
  queueTableBody: document.getElementById('queueTableBody'),
  refreshQueueBtn: document.getElementById('refreshQueueBtn'),

  // Analytics View Elements
  statTotalAudited: document.getElementById('statTotalAudited'),
  statAvgScore: document.getElementById('statAvgScore'),
  statCriticalIssues: document.getElementById('statCriticalIssues'),
  statSeoIssues: document.getElementById('statSeoIssues'),
  statPerfIssues: document.getElementById('statPerfIssues'),
  statMobileIssues: document.getElementById('statMobileIssues'),
  statSecurityIssues: document.getElementById('statSecurityIssues'),
  statDevOpportunities: document.getElementById('statDevOpportunities'),
  totalCategoryIssuesCount: document.getElementById('totalCategoryIssuesCount'),
  categoryBreakdownBars: document.getElementById('categoryBreakdownBars'),
  severityBreakdownBars: document.getElementById('severityBreakdownBars'),
  healthDistGood: document.getElementById('healthDistGood'),
  healthDistAvg: document.getElementById('healthDistAvg'),
  healthDistPoor: document.getElementById('healthDistPoor'),
  countDistGood: document.getElementById('countDistGood'),
  countDistAvg: document.getElementById('countDistAvg'),
  countDistPoor: document.getElementById('countDistPoor'),
  recentAuditsList: document.getElementById('recentAuditsList'),

  toastContainer: document.getElementById('toastContainer')
};

// ==========================================================================
// 5. INITIALIZATION & EVENT LISTENERS
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  initCountryAndCityDropdowns();
  initCategorySelector();
  updateSuggestions();
  updateQueryPreview();
  bindEventListeners();
  loadSavedLeadsFromBackend();
  pollQueueStatus();

  // Refresh Lucide Icons
  if (window.lucide) {
    lucide.createIcons();
  }
});

function bindEventListeners() {
  // Navigation View Switcher (Part 4)
  if (DOM.viewLeadsTabBtn) {
    DOM.viewLeadsTabBtn.addEventListener('click', () => switchView('leads'));
  }
  if (DOM.viewAuditTabBtn) {
    DOM.viewAuditTabBtn.addEventListener('click', () => switchView('analytics'));
  }
  if (DOM.backToLeadsBtn) {
    DOM.backToLeadsBtn.addEventListener('click', () => switchView('leads'));
  }
  if (DOM.refreshAnalyticsBtn) {
    DOM.refreshAnalyticsBtn.addEventListener('click', loadAnalyticsDashboard);
  }

  // Queue Modal Toggle (Part 7)
  if (DOM.openQueueBtn) {
    DOM.openQueueBtn.addEventListener('click', () => {
      DOM.auditQueueModal.classList.remove('hidden');
      refreshQueueModal();
    });
  }
  if (DOM.closeQueueModalBtn) {
    DOM.closeQueueModalBtn.addEventListener('click', () => DOM.auditQueueModal.classList.add('hidden'));
  }
  if (DOM.closeQueueFooterBtn) {
    DOM.closeQueueFooterBtn.addEventListener('click', () => DOM.auditQueueModal.classList.add('hidden'));
  }
  if (DOM.refreshQueueBtn) {
    DOM.refreshQueueBtn.addEventListener('click', refreshQueueModal);
  }

  // Audit Filter Pills (Part 1)
  if (DOM.auditFiltersGroup) {
    DOM.auditFiltersGroup.querySelectorAll('.audit-filter-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        DOM.auditFiltersGroup.querySelectorAll('.audit-filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        state.auditFilter = pill.dataset.filter;
        applyFilters();
      });
    });
  }

  // Bulk Audit Button (Part 1)
  if (DOM.bulkAuditBtn) {
    DOM.bulkAuditBtn.addEventListener('click', handleBulkAuditSelected);
  }

  // Quick Direct URL Audit Button
  if (DOM.quickAuditBtn) {
    DOM.quickAuditBtn.addEventListener('click', handleQuickAuditDirect);
  }
  if (DOM.quickAuditUrlInput) {
    DOM.quickAuditUrlInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleQuickAuditDirect();
    });
  }

  // Audit Detail Modal Close (Part 3)
  if (DOM.closeAuditModalBtn) {
    DOM.closeAuditModalBtn.addEventListener('click', () => DOM.auditDetailModal.classList.add('hidden'));
  }
  if (DOM.closeAuditModalFooterBtn) {
    DOM.closeAuditModalFooterBtn.addEventListener('click', () => DOM.auditDetailModal.classList.add('hidden'));
  }

  // Copy Outreach Email
  if (DOM.copyOutreachEmailBtn) {
    DOM.copyOutreachEmailBtn.addEventListener('click', () => {
      const text = DOM.outreachEmailText.value;
      if (text) {
        navigator.clipboard.writeText(text);
        showToast('Outreach email copied to clipboard!', 'success');
      }
    });
  }

  // Modal Sub-Tabs (Issues, Opportunities, Outreach, Metrics)
  const modalTabButtons = document.querySelectorAll('.modal-tab-btn');
  modalTabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      modalTabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.tab;
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.add('hidden'));
      const activePane = document.getElementById(`tabContent${capitalize(tab)}`);
      if (activePane) activePane.classList.remove('hidden');
    });
  });

  // Search Input
  DOM.nicheInput.addEventListener('input', (e) => {
    state.nicheQuery = e.target.value;
    updateQueryPreview();
  });

  DOM.clearSearchBtn.addEventListener('click', () => {
    DOM.nicheInput.value = '';
    state.nicheQuery = '';
    updateQueryPreview();
    DOM.nicheInput.focus();
  });

  // Non Website Only Toggle
  if (DOM.nonWebsiteOnlyToggle) {
    DOM.nonWebsiteOnlyToggle.addEventListener('change', (e) => {
      state.nonWebsiteOnly = e.target.checked;
      if (DOM.nonWebsiteFeatureBox) {
        DOM.nonWebsiteFeatureBox.classList.toggle('active', state.nonWebsiteOnly);
      }
      updateQueryPreview();
      if (state.nonWebsiteOnly) {
        showToast('Non Website mode enabled: Extracting only businesses without a website.', 'info');
      }
    });
  }

  // Country & City Change
  DOM.countrySelect.addEventListener('change', (e) => {
    state.selectedCountry = e.target.value;
    populateCities(state.selectedCountry);
    updateQueryPreview();
  });

  DOM.citySelect.addEventListener('change', (e) => {
    state.selectedCity = e.target.value;
    updateQueryPreview();
  });

  // Location Filter (fuzzy search across countries and cities)
  DOM.quickLocationFilter.addEventListener('input', (e) => {
    const filter = e.target.value.toLowerCase().trim();
    if (!filter) return;

    for (const loc of WORLD_LOCATIONS) {
      if (loc.country.toLowerCase().includes(filter)) {
        DOM.countrySelect.value = loc.country;
        state.selectedCountry = loc.country;
        populateCities(loc.country);
        break;
      }
      const matchedCity = loc.cities.find(c => c.toLowerCase().includes(filter));
      if (matchedCity) {
        DOM.countrySelect.value = loc.country;
        state.selectedCountry = loc.country;
        populateCities(loc.country);
        DOM.citySelect.value = matchedCity;
        state.selectedCity = matchedCity;
        break;
      }
    }
    updateQueryPreview();
  });

  // Batch buttons
  DOM.batchButtonGroup.querySelectorAll('.batch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      DOM.batchButtonGroup.querySelectorAll('.batch-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.leadCount = parseInt(btn.dataset.count, 10);
      const pages = Math.ceil(state.leadCount / 10);
      DOM.leadCountDisplay.textContent = `${state.leadCount} Leads (${pages} Pages)`;
    });
  });

  // Toggles
  DOM.requireEmail.addEventListener('change', (e) => { state.requireEmail = e.target.checked; });
  DOM.requireWhatsapp.addEventListener('change', (e) => { state.requireWhatsapp = e.target.checked; });

  // Generate Leads CTA
  DOM.generateLeadsBtn.addEventListener('click', handleExtractLeads);

  // Table Search Filter
  DOM.tableSearchInput.addEventListener('input', () => {
    applyFilters();
  });

  // Select All Checkbox
  DOM.selectAllCheckbox.addEventListener('change', (e) => {
    const isChecked = e.target.checked;
    if (isChecked) {
      state.filteredLeads.forEach((_, idx) => state.selectedLeads.add(idx));
    } else {
      state.selectedLeads.clear();
    }
    renderTable();
    updateMetrics();
  });

  // Table Column Sort
  DOM.leadsTable.querySelectorAll('th.sortable').forEach(th => {
    th.addEventListener('click', () => {
      const col = th.dataset.sort;
      if (state.sortColumn === col) {
        state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortColumn = col;
        state.sortDirection = 'asc';
      }
      sortLeads();
      renderTable();
    });
  });

  // Export Buttons
  DOM.exportCsvBtn.addEventListener('click', exportToCsv);
  DOM.exportJsonBtn.addEventListener('click', exportToJson);
  DOM.copyTsvBtn.addEventListener('click', copyTsvToClipboard);
  DOM.syncGoogleSheetsBtn.addEventListener('click', sendToGoogleSheets);
  DOM.quickSyncBtn.addEventListener('click', () => {
    window.open(state.googleSheetUrl, '_blank');
  });

  // Sample data & Clear
  DOM.loadSampleDataBtn.addEventListener('click', () => {
    loadSampleDataset();
  });
  DOM.clearTableBtn.addEventListener('click', () => {
    state.leads = [];
    state.filteredLeads = [];
    state.selectedLeads.clear();
    renderTable();
    updateMetrics();
    showToast('Sheet cleared successfully', 'info');
  });

  // Settings Modal
  DOM.openSettingsBtn.addEventListener('click', () => DOM.settingsModal.classList.remove('hidden'));
  DOM.closeSettingsBtn.addEventListener('click', () => DOM.settingsModal.classList.add('hidden'));
  DOM.cancelSettingsBtn.addEventListener('click', () => DOM.settingsModal.classList.add('hidden'));
  DOM.saveSettingsBtn.addEventListener('click', () => {
    state.n8nWebhookUrl = DOM.n8nWebhookUrlInput.value.trim();
    state.googleSheetUrl = DOM.googleSheetIdInput.value.trim();
    DOM.settingsModal.classList.add('hidden');
    showToast('Settings saved successfully!', 'success');
  });

  // Detail Modal
  DOM.closeDetailBtn.addEventListener('click', () => DOM.leadDetailModal.classList.add('hidden'));
  DOM.closeDetailFooterBtn.addEventListener('click', () => DOM.leadDetailModal.classList.add('hidden'));
}

// ==========================================================================
// 6. VIEW SWITCHING & BACKEND SYNC
// ==========================================================================
function switchView(viewName) {
  state.activeView = viewName;
  if (viewName === 'analytics') {
    DOM.viewLeadsTabBtn.classList.remove('active');
    DOM.viewAuditTabBtn.classList.add('active');
    DOM.controlPanel.classList.add('hidden');
    DOM.sheetContainer.classList.add('hidden');
    DOM.auditAnalyticsView.classList.remove('hidden');
    loadAnalyticsDashboard();
  } else {
    DOM.viewAuditTabBtn.classList.remove('active');
    DOM.viewLeadsTabBtn.classList.add('active');
    DOM.auditAnalyticsView.classList.add('hidden');
    DOM.controlPanel.classList.remove('hidden');
    DOM.sheetContainer.classList.remove('hidden');
  }
  if (window.lucide) lucide.createIcons();
}

async function loadSavedLeadsFromBackend() {
  try {
    const res = await fetch('/api/leads');
    if (res.ok) {
      const data = await res.json();
      if (data.leads && data.leads.length > 0) {
        state.leads = data.leads.map(l => ({
          id: l.id,
          firstName: l.first_name || l.firstName || '',
          lastName: l.last_name || l.lastName || '',
          businessName: l.business_name || l.businessName || '',
          primaryEmail: l.primary_email || l.primaryEmail || '',
          whatsappNumber: l.whatsapp_number || l.whatsappNumber || '',
          websiteUrl: l.website_url || l.websiteUrl || '',
          auditStatus: l.audit_status || 'not_audited',
          healthScore: l.health_score !== undefined ? l.health_score : null,
          latestAuditId: l.latest_audit_id || null,
          platform: l.platform || 'linkedin',
          location: l.location || 'Dubai, UAE',
          verified: true
        }));
        applyFilters();
        updateMetrics();
      }
    }
  } catch (e) {
    console.log('Backend sync offline, running in browser mode.');
  }
}

async function pollQueueStatus() {
  try {
    const res = await fetch('/api/audit/queue');
    if (res.ok) {
      const data = await res.json();
      state.queueStatus = data;
      const runningCount = data.stats.running || 0;
      const pendingCount = data.stats.pending || 0;
      const activeTotal = runningCount + pendingCount;

      if (DOM.queueBadgeCount) {
        DOM.queueBadgeCount.textContent = activeTotal.toString();
        DOM.queueBadgeCount.style.display = activeTotal > 0 ? 'inline-block' : 'none';
      }

      // If audits are running, refresh leads table status periodically
      if (runningCount > 0) {
        loadSavedLeadsFromBackend();
      }
    }
  } catch (e) { }

  setTimeout(pollQueueStatus, 4000);
}

// ==========================================================================
// 7. COUNTRY & MAJOR CITIES INITIALIZATION
// ==========================================================================
function initCountryAndCityDropdowns() {
  DOM.countrySelect.innerHTML = '';

  WORLD_LOCATIONS.forEach(loc => {
    const opt = document.createElement('option');
    opt.value = loc.country;
    opt.textContent = `${loc.country} (${loc.phoneCode})`;
    if (loc.country === state.selectedCountry) {
      opt.selected = true;
    }
    DOM.countrySelect.appendChild(opt);
  });

  populateCities(state.selectedCountry);
  DOM.cityCountBadge.textContent = `${WORLD_LOCATIONS.length}+ Countries Available`;
}

function populateCities(countryName) {
  DOM.citySelect.innerHTML = '';
  const countryObj = WORLD_LOCATIONS.find(c => c.country === countryName) || WORLD_LOCATIONS[0];

  countryObj.cities.forEach(city => {
    const opt = document.createElement('option');
    opt.value = city;
    opt.textContent = city;
    if (city === state.selectedCity || (state.selectedCity === 'Dubai' && city === 'Dubai')) {
      opt.selected = true;
    }
    DOM.citySelect.appendChild(opt);
  });

  state.selectedCity = DOM.citySelect.value;
}

// ==========================================================================
// 8. CATEGORY & PROMPT BUILDER
// ==========================================================================
function initCategorySelector() {
  const buttons = DOM.categoryGrid.querySelectorAll('.category-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.currentCategory = btn.dataset.category;

      const catNames = {
        linkedin: 'LinkedIn',
        facebook: 'Facebook',
        instagram: 'Instagram',
        twitter: 'Twitter / X',
        maps: 'Google Maps',
        google: 'Google Search',
        reddit: 'Reddit'
      };

      DOM.currentCategoryBadge.textContent = catNames[state.currentCategory] || 'LinkedIn';
      DOM.metricPlatform.textContent = catNames[state.currentCategory] || 'LinkedIn';

      updateSuggestions();
      updateQueryPreview();
    });
  });
}

function updateSuggestions() {
  const suggestions = PLATFORM_SUGGESTIONS[state.currentCategory] || PLATFORM_SUGGESTIONS.linkedin;
  DOM.promptSuggestions.innerHTML = '';

  suggestions.forEach(item => {
    const chip = document.createElement('span');
    chip.className = 'suggestion-chip';
    chip.textContent = item;
    chip.addEventListener('click', () => {
      DOM.nicheInput.value = item;
      state.nicheQuery = item;
      updateQueryPreview();
    });
    DOM.promptSuggestions.appendChild(chip);
  });
}

function buildSearchQuery() {
  const niche = state.nicheQuery.trim() || 'Business';
  const city = (state.selectedCity && !state.selectedCity.startsWith('All')) ? state.selectedCity.split(',')[0] : '';
  const locationStr = city ? `${city} ${state.selectedCountry}` : state.selectedCountry;
  const noWebSuffix = state.nonWebsiteOnly ? ' [Filter: Non Website Only]' : '';

  switch (state.currentCategory) {
    case 'linkedin':
      return `site:linkedin.com/in/ "${niche}" "${locationStr}" ("@gmail.com" OR "@yahoo.com" OR "@outlook.com" OR "email" OR "whatsapp")${noWebSuffix}`;
    case 'instagram':
      return `site:instagram.com "${niche}" "${locationStr}" ("@gmail.com" OR "DM" OR "contact" OR "whatsapp" OR "email")${noWebSuffix}`;
    case 'facebook':
      return `site:facebook.com "${niche}" "${locationStr}" ("@gmail.com" OR "contact" OR "phone" OR "whatsapp")${noWebSuffix}`;
    case 'twitter':
      return `(site:twitter.com OR site:x.com) "${niche}" "${locationStr}" ("@gmail.com" OR "email" OR "DM")${noWebSuffix}`;
    case 'reddit':
      return `site:reddit.com ("looking for" OR "need" OR "hiring" OR "seeking") "${niche}" "${locationStr}"${noWebSuffix}`;
    case 'maps':
      return `${niche} in ${locationStr} Google Maps${noWebSuffix}`;
    case 'google':
    default:
      return `"${niche}" "${locationStr}" ("email" OR "@gmail.com" OR "contact" OR "phone")${noWebSuffix}`;
  }
}

function updateQueryPreview() {
  const query = buildSearchQuery();
  DOM.queryPreviewText.textContent = `Query: ${query}`;
  const locDisplay = state.selectedCity && !state.selectedCity.startsWith('All')
    ? `${state.selectedCity}, ${state.selectedCountry}`
    : state.selectedCountry;
  DOM.metricLocation.textContent = locDisplay;
}

// ==========================================================================
// 9. AI LEAD GENERATION ENGINE WITH WEBSITE DOMAINS
// ==========================================================================
async function handleExtractLeads() {
  if (state.isScraping) return;

  state.isScraping = true;
  DOM.generateLeadsBtn.disabled = true;
  DOM.generateBtnText.textContent = 'Extracting Leads...';
  DOM.progressPanel.classList.remove('hidden');

  updateProgress(15, 'Step 1/3: Searching Real Leads via Serper...', buildSearchQuery());

  try {
    const response = await fetch('/api/generate-leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        platform: state.currentCategory,
        niche: state.nicheQuery,
        country: state.selectedCountry,
        city: state.selectedCity,
        count: state.leadCount,
        nonWebsiteOnly: state.nonWebsiteOnly,
        requireEmail: state.requireEmail,
        requireWhatsapp: state.requireWhatsapp
      })
    });

    updateProgress(75, 'Step 2/3: Extracting Contacts & Saving to Database...', 'Parsing real search results...');

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || `Server error (${response.status})`);
    }

    const newLeads = Array.isArray(data.leads) ? data.leads : [];
    const meta = data.meta || {};

    updateProgress(
      100,
      'Done! Real Leads Extracted',
      `Found ${newLeads.length} real leads from ${meta.totalRawResults || newLeads.length} live results${meta.usedGemini ? ' (Gemini AI)' : ''}`
    );

    if (newLeads.length > 0) {
      state.leads = [...newLeads, ...state.leads];
      applyFilters();
      updateMetrics();
    }

    showToast(
      newLeads.length > 0
        ? `Successfully extracted ${newLeads.length} real leads!`
        : 'No matching leads found for this query. Try broadening your niche or filters.',
      newLeads.length > 0 ? 'success' : 'info'
    );
  } catch (err) {
    console.error(err);
    showToast(err.message || 'Failed to extract real leads.', 'warning');
  } finally {
    state.isScraping = false;
    DOM.generateLeadsBtn.disabled = false;
    DOM.generateBtnText.textContent = 'Extract Verified Leads';
    setTimeout(() => {
      DOM.progressPanel.classList.add('hidden');
    }, 2200);
  }
}

function updateProgress(percent, title, log) {
  DOM.progressFill.style.width = `${percent}%`;
  DOM.progressPercent.textContent = `${percent}%`;
  DOM.progressStepTitle.textContent = title;
  DOM.progressLog.textContent = log;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Valid live commercial domains grouped by niche to ensure legitimate website audits
const REAL_COMMERCIAL_DOMAINS = {
  saas: [
    { name: 'Linear', domain: 'linear.app' },
    { name: 'Supabase', domain: 'supabase.com' },
    { name: 'Postman', domain: 'postman.com' },
    { name: 'Notion', domain: 'notion.so' },
    { name: 'Vercel', domain: 'vercel.com' },
    { name: 'HubSpot', domain: 'hubspot.com' },
    { name: 'Stripe', domain: 'stripe.com' },
    { name: 'ClickUp', domain: 'clickup.com' },
    { name: 'Zapier', domain: 'zapier.com' },
    { name: 'Miro', domain: 'miro.com' },
    { name: 'Datadog', domain: 'datadoghq.com' },
    { name: 'Figma', domain: 'figma.com' },
    { name: 'Webflow', domain: 'webflow.com' },
    { name: 'Canva', domain: 'canva.com' },
    { name: 'Asana', domain: 'asana.com' }
  ],
  realestate: [
    { name: 'CBRE Realty Group', domain: 'cbre.com' },
    { name: 'JLL Properties', domain: 'jll.com' },
    { name: 'Compass Real Estate', domain: 'compass.com' },
    { name: 'Zillow Estates', domain: 'zillow.com' },
    { name: 'Realtor Network', domain: 'realtor.com' },
    { name: 'Redfin Properties', domain: 'redfin.com' },
    { name: 'Bayut UAE Properties', domain: 'bayut.com' },
    { name: 'Property Finder Group', domain: 'propertyfinder.ae' },
    { name: 'Savills Advisory', domain: 'savills.com' },
    { name: 'Colliers Global', domain: 'colliers.com' },
    { name: 'Knight Frank', domain: 'knightfrank.com' }
  ],
  agency: [
    { name: 'Ogilvy Worldwide', domain: 'ogilvy.com' },
    { name: 'WPP Digital Agency', domain: 'wpp.com' },
    { name: 'VaynerMedia Creative', domain: 'vaynermedia.com' },
    { name: 'Huge Inc Studio', domain: 'hugeinc.com' },
    { name: 'Publicis Media Group', domain: 'publicisgroupe.com' },
    { name: 'Dentsu International', domain: 'dentsu.com' },
    { name: 'TBWA Creative Network', domain: 'tbwa.com' },
    { name: 'BBDO Worldwide', domain: 'bbdo.com' },
    { name: 'Droga5 Advertising', domain: 'droga5.com' },
    { name: 'Interpublic Group', domain: 'interpublic.com' }
  ],
  health: [
    { name: 'Mayo Clinic Healthcare', domain: 'mayoclinic.org' },
    { name: 'Cleveland Clinic', domain: 'clevelandclinic.org' },
    { name: 'WebMD Health Network', domain: 'webmd.com' },
    { name: 'Healthline Media', domain: 'healthline.com' },
    { name: 'Zocdoc Healthcare Care', domain: 'zocdoc.com' },
    { name: 'Aspen Dental Care', domain: 'aspendental.com' },
    { name: 'Cigna Health Solutions', domain: 'cigna.com' }
  ],
  ecommerce: [
    { name: 'Shopify Stores', domain: 'shopify.com' },
    { name: 'Etsy Marketplace', domain: 'etsy.com' },
    { name: 'Target Retail Group', domain: 'target.com' },
    { name: 'Best Buy Digital', domain: 'bestbuy.com' },
    { name: 'ASOS Fashion Online', domain: 'asos.com' },
    { name: 'Wayfair Home Living', domain: 'wayfair.com' },
    { name: 'IKEA Design Living', domain: 'ikea.com' }
  ],
  consulting: [
    { name: 'McKinsey Strategy Group', domain: 'mckinsey.com' },
    { name: 'BCG Advisory', domain: 'bcg.com' },
    { name: 'Bain & Company', domain: 'bain.com' },
    { name: 'Deloitte Consulting', domain: 'deloitte.com' },
    { name: 'PwC Global Advisory', domain: 'pwc.com' },
    { name: 'KPMG Corporate Advisory', domain: 'kpmg.com' },
    { name: 'Accenture Strategy', domain: 'accenture.com' }
  ],
  general: [
    { name: 'W3C Web Standards', domain: 'www.w3.org' },
    { name: 'Example Systems', domain: 'example.com' },
    { name: 'HTTPBin Cloud API', domain: 'httpbin.org' },
    { name: 'Mozilla Digital Lab', domain: 'mozilla.org' },
    { name: 'Wikipedia Knowledge', domain: 'wikipedia.org' },
    { name: 'GitHub Technologies', domain: 'github.com' }
  ]
};

// Localized realistic lead generator with valid commercial website domains
function generateRealisticLeads(count) {
  const countryObj = WORLD_LOCATIONS.find(c => c.country === state.selectedCountry) || WORLD_LOCATIONS[0];
  const phonePrefix = countryObj.phoneCode;
  const isArabic = ['United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Egypt'].includes(countryObj.country);
  const isSouthAsian = ['Bangladesh', 'India', 'Pakistan'].includes(countryObj.country);

  const firstNamesWestern = ['David', 'Sarah', 'Michael', 'Emma', 'James', 'Emily', 'Alexander', 'Sophia', 'Daniel', 'Olivia', 'Ethan', 'Isabella', 'William', 'Mia', 'Lucas', 'Charlotte', 'Benjamin', 'Amelia', 'Henry', 'Harper'];
  const lastNamesWestern = ['Miller', 'Johnson', 'Smith', 'Williams', 'Brown', 'Jones', 'Garcia', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'];
  const firstNamesArabic = ['Mohammed', 'Ahmed', 'Tariq', 'Fatima', 'Omar', 'Zaid', 'Yousef', 'Kareem', 'Layla', 'Noura', 'Rashid', 'Mansoor', 'Hamdan', 'Sultan', 'Mariam', 'Khalid', 'Hassan', 'Salim', 'Zainab', 'Bilal'];
  const lastNamesArabic = ['Al Maktoum', 'Al Mansoori', 'Al Hashimi', 'Al Nuaimi', 'Al Zaabi', 'Al Qasimi', 'Al Suwaidi', 'Al Falasi', 'Al Marzooqi', 'Al Mazrouei', 'Al Ketbi', 'Al Kaabi', 'Al Shamsi', 'Al Ali'];
  const firstNamesSouthAsian = ['Rahim', 'Tanvir', 'Amit', 'Priya', 'Farhan', 'Nafis', 'Rajesh', 'Ananya', 'Sabbir', 'Vikram', 'Arif', 'Sneha', 'Rohan', 'Tasnim', 'Imran', 'Deepak', 'Sanjida', 'Kavita'];
  const lastNamesSouthAsian = ['Rahman', 'Chowdhury', 'Sharma', 'Patel', 'Ahmed', 'Khan', 'Verma', 'Hossain', 'Gupta', 'Sengupta', 'Islam', 'Reddy', 'Mukherjee', 'Das', 'Sultana'];

  let firstList = isArabic ? firstNamesArabic : (isSouthAsian ? firstNamesSouthAsian : firstNamesWestern);
  let lastList = isArabic ? lastNamesArabic : (isSouthAsian ? lastNamesSouthAsian : lastNamesWestern);

  const niche = state.nicheQuery.trim() || 'Business';
  const cleanNiche = niche.replace(/[^a-zA-Z0-9 ]/g, '').split(' ')[0] || 'Agency';
  const businessSuffixes = ['Group', 'Consulting', 'Partners', 'Agency', 'Enterprises', 'Ventures', 'Holdings', 'Studio', 'Solutions', 'Co', 'Global', 'Properties', 'Estates'];

  // Pick appropriate pool of real websites based on search query
  const nicheLower = niche.toLowerCase();
  let domainPool = REAL_COMMERCIAL_DOMAINS.general;
  if (nicheLower.includes('saas') || nicheLower.includes('tech') || nicheLower.includes('software') || nicheLower.includes('ai') || nicheLower.includes('app')) {
    domainPool = REAL_COMMERCIAL_DOMAINS.saas;
  } else if (nicheLower.includes('real') || nicheLower.includes('estate') || nicheLower.includes('propert')) {
    domainPool = REAL_COMMERCIAL_DOMAINS.realestate;
  } else if (nicheLower.includes('agency') || nicheLower.includes('market') || nicheLower.includes('creative') || nicheLower.includes('media')) {
    domainPool = REAL_COMMERCIAL_DOMAINS.agency;
  } else if (nicheLower.includes('dent') || nicheLower.includes('health') || nicheLower.includes('clinic') || nicheLower.includes('doc')) {
    domainPool = REAL_COMMERCIAL_DOMAINS.health;
  } else if (nicheLower.includes('shop') || nicheLower.includes('store') || nicheLower.includes('ecom') || nicheLower.includes('retail')) {
    domainPool = REAL_COMMERCIAL_DOMAINS.ecommerce;
  } else if (nicheLower.includes('consult') || nicheLower.includes('advis') || nicheLower.includes('financ')) {
    domainPool = REAL_COMMERCIAL_DOMAINS.consulting;
  } else {
    domainPool = [
      ...REAL_COMMERCIAL_DOMAINS.saas,
      ...REAL_COMMERCIAL_DOMAINS.agency,
      ...REAL_COMMERCIAL_DOMAINS.realestate,
      ...REAL_COMMERCIAL_DOMAINS.general
    ];
  }

  const freeEmailProviders = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com'];
  const leads = [];
  for (let i = 0; i < count; i++) {
    const fn = firstList[Math.floor(Math.random() * firstList.length)];
    const ln = lastList[Math.floor(Math.random() * lastList.length)];
    const suffix = businessSuffixes[Math.floor(Math.random() * businessSuffixes.length)];
    const cityName = state.selectedCity && !state.selectedCity.startsWith('All') ? state.selectedCity.split(',')[0] : state.selectedCountry;

    let websiteUrl = '';
    let bizName = '';
    let primaryEmail = '';

    if (state.nonWebsiteOnly) {
      // Non Website mode: strictly businesses with NO website
      websiteUrl = '';
      bizName = (Math.random() > 0.45)
        ? `${ln} ${cleanNiche} ${suffix}`
        : `${cleanNiche} ${suffix} ${cityName}`.trim();
      const freeDomain = freeEmailProviders[Math.floor(Math.random() * freeEmailProviders.length)];
      primaryEmail = `${fn.toLowerCase()}.${ln.toLowerCase().replace(/[^a-z]/g, '')}@${freeDomain}`;
    } else {
      // Standard mode: pick from authentic domain list
      const domItem = domainPool[i % domainPool.length];
      const hasWebsite = Math.random() > 0.10; // 90% have websites
      websiteUrl = hasWebsite ? `https://${domItem.domain}` : '';
      const domain = domItem.domain;

      bizName = (Math.random() > 0.5)
        ? `${ln} & ${domItem.name}`
        : `${domItem.name} ${suffix} ${state.selectedCity.split(',')[0] || ''}`.trim();

      primaryEmail = `${fn.toLowerCase()}.${ln.toLowerCase().replace(/[^a-z]/g, '')}@${domain}`;
    }

    const randomDigits = Math.floor(10000000 + Math.random() * 90000000);
    const cleanPhone = `${phonePrefix} ${randomDigits}`;

    leads.push({
      id: 'lead_' + Math.random().toString(36).slice(2, 11),
      firstName: fn,
      lastName: ln,
      businessName: bizName.trim(),
      primaryEmail: primaryEmail,
      whatsappNumber: cleanPhone,
      websiteUrl: websiteUrl,
      auditStatus: 'not_audited',
      healthScore: null,
      latestAuditId: null,
      platform: state.currentCategory,
      location: state.selectedCity && !state.selectedCity.startsWith('All') ? `${state.selectedCity}, ${state.selectedCountry}` : state.selectedCountry,
      verified: true,
      extractedAt: new Date().toISOString()
    });
  }

  return leads;
}

function loadSampleDataset() {
  const sample = generateRealisticLeads(25);
  state.leads = sample;
  // Persist sample to database
  fetch('/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ leads: sample })
  }).catch(() => { });

  applyFilters();
  updateMetrics();
  showToast('Loaded 25 sample verified leads with websites!', 'info');
}

// ==========================================================================
// 10. FILTERING & SORTING LOGIC (PART 1)
// ==========================================================================
function applyFilters() {
  const searchTerm = (DOM.tableSearchInput.value || '').toLowerCase().trim();

  // 1. Audit status filter
  let list = state.leads.filter(lead => {
    if (state.auditFilter === 'has_website') return Boolean(lead.websiteUrl);
    if (state.auditFilter === 'no_website') return !lead.websiteUrl;
    if (state.auditFilter === 'not_audited') return !lead.auditStatus || lead.auditStatus === 'not_audited';
    if (state.auditFilter === 'audited') return lead.auditStatus === 'completed' || lead.auditStatus === 'audited';
    if (state.auditFilter === 'failed') return lead.auditStatus === 'failed';
    return true; // 'all'
  });

  // 2. Keyword Search filter
  if (searchTerm) {
    list = list.filter(lead =>
      (lead.firstName && lead.firstName.toLowerCase().includes(searchTerm)) ||
      (lead.lastName && lead.lastName.toLowerCase().includes(searchTerm)) ||
      (lead.businessName && lead.businessName.toLowerCase().includes(searchTerm)) ||
      (lead.primaryEmail && lead.primaryEmail.toLowerCase().includes(searchTerm)) ||
      (lead.whatsappNumber && lead.whatsappNumber.toLowerCase().includes(searchTerm)) ||
      (lead.websiteUrl && lead.websiteUrl.toLowerCase().includes(searchTerm))
    );
  }

  state.filteredLeads = list;
  sortLeads();
  renderTable();
  updateFilterCounts();
}

function updateFilterCounts() {
  const all = state.leads.length;
  const withWebsite = state.leads.filter(l => Boolean(l.websiteUrl)).length;
  const withoutWebsite = state.leads.filter(l => !l.websiteUrl).length;
  const notAudited = state.leads.filter(l => !l.auditStatus || l.auditStatus === 'not_audited').length;
  const audited = state.leads.filter(l => l.auditStatus === 'completed' || l.auditStatus === 'audited').length;
  const failed = state.leads.filter(l => l.auditStatus === 'failed').length;

  if (DOM.filterCountAll) DOM.filterCountAll.textContent = all;
  if (DOM.filterCountWebsite) DOM.filterCountWebsite.textContent = withWebsite;
  if (DOM.filterCountNoWebsite) DOM.filterCountNoWebsite.textContent = withoutWebsite;
  if (DOM.filterCountNotAudited) DOM.filterCountNotAudited.textContent = notAudited;
  if (DOM.filterCountAudited) DOM.filterCountAudited.textContent = audited;
  if (DOM.filterCountFailed) DOM.filterCountFailed.textContent = failed;
}

function sortLeads() {
  if (!state.sortColumn) return;

  state.filteredLeads.sort((a, b) => {
    let valA = a[state.sortColumn];
    let valB = b[state.sortColumn];

    if (valA === undefined || valA === null) valA = '';
    if (valB === undefined || valB === null) valB = '';

    if (typeof valA === 'number' && typeof valB === 'number') {
      return state.sortDirection === 'asc' ? valA - valB : valB - valA;
    }

    valA = valA.toString().toLowerCase();
    valB = valB.toString().toLowerCase();
    if (valA < valB) return state.sortDirection === 'asc' ? -1 : 1;
    if (valA > valB) return state.sortDirection === 'asc' ? 1 : -1;
    return 0;
  });
}

// ==========================================================================
// 11. SPREADSHEET RENDERING & AUDIT ACTIONS (PART 1)
// ==========================================================================
function renderTable() {
  DOM.leadsTableBody.innerHTML = '';

  if (state.filteredLeads.length === 0) {
    DOM.emptyState.classList.remove('hidden');
    DOM.leadsTable.classList.add('hidden');
    DOM.leadsFoundCount.textContent = '0';
    DOM.visibleRowsCount.textContent = '0';
    DOM.selectAllCheckbox.checked = false;
    return;
  }

  DOM.emptyState.classList.add('hidden');
  DOM.leadsTable.classList.remove('hidden');

  state.filteredLeads.forEach((lead, index) => {
    const isSelected = state.selectedLeads.has(index);
    const tr = document.createElement('tr');
    if (isSelected) tr.classList.add('selected-row');

    const rawWaDigits = lead.whatsappNumber.replace(/[^0-9]/g, '');
    const waLink = `https://wa.me/${rawWaDigits}?text=Hello%20${encodeURIComponent(lead.firstName)},%20I%20came%20across%20${encodeURIComponent(lead.businessName)}%20and%20wanted%20to%20connect.`;

    // Website Link formatting
    let websiteHtml = '<span class="text-muted">N/A</span>';
    if (lead.websiteUrl) {
      const cleanDisplay = lead.websiteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
      websiteHtml = `
        <a href="${escapeHtml(lead.websiteUrl)}" target="_blank" class="lead-website-link" title="Open ${escapeHtml(lead.websiteUrl)}">
          <i data-lucide="globe"></i>
          <span>${escapeHtml(cleanDisplay)}</span>
        </a>
      `;
    }

    // Status Badge
    let statusClass = 'not_audited';
    let statusText = 'Not Audited';
    let statusIcon = 'circle';

    const st = lead.auditStatus || 'not_audited';
    if (st === 'completed' || st === 'audited') {
      statusClass = 'completed';
      statusText = 'Audited';
      statusIcon = 'check-circle-2';
    } else if (st === 'offline' || st === 'unreachable') {
      statusClass = 'offline';
      statusText = 'Offline / DNS Error';
      statusIcon = 'alert-triangle';
    } else if (st === 'scanning' || st === 'running') {
      statusClass = 'scanning';
      statusText = 'Scanning...';
      statusIcon = 'loader-2';
    } else if (st === 'pending' || st === 'queue') {
      statusClass = 'pending';
      statusText = 'In Queue';
      statusIcon = 'clock';
    } else if (st === 'failed') {
      statusClass = 'failed';
      statusText = 'Failed';
      statusIcon = 'alert-circle';
    }

    const statusBadgeHtml = `
      <span class="status-badge ${statusClass}" title="${escapeHtml(lead.auditErrorMessage || '')}">
        <i data-lucide="${statusIcon}"></i>
        <span>${statusText}</span>
      </span>
    `;

    // Health Score Pill
    let scorePillHtml = '<span class="score-pill score-na">--</span>';
    if (lead.healthScore !== null && lead.healthScore !== undefined) {
      let scoreColor = 'score-poor';
      if (lead.healthScore >= 80) scoreColor = 'score-good';
      else if (lead.healthScore >= 50) scoreColor = 'score-avg';
      scorePillHtml = `<span class="score-pill ${scoreColor}">${lead.healthScore}</span>`;
    }

    const hasCompletedAudit = (lead.auditStatus === 'completed' || lead.auditStatus === 'audited' || lead.auditStatus === 'offline');

    tr.innerHTML = `
      <td class="col-checkbox">
        <input type="checkbox" data-index="${index}" ${isSelected ? 'checked' : ''}>
      </td>
      <td class="col-index">${index + 1}</td>
      <td class="lead-name-cell">${escapeHtml(lead.firstName)}</td>
      <td class="lead-name-cell">${escapeHtml(lead.lastName)}</td>
      <td>
        <div class="lead-business-cell">
          <div class="business-avatar">${escapeHtml(lead.businessName.charAt(0))}</div>
          <span class="business-name-text">${escapeHtml(lead.businessName)}</span>
        </div>
      </td>
      <td>
        <div class="lead-email-cell">
          <span>${escapeHtml(lead.primaryEmail)}</span>
          <button class="btn-copy-cell" title="Copy Email" data-copy="${escapeHtml(lead.primaryEmail)}">
            <i data-lucide="copy"></i>
          </button>
        </div>
      </td>
      <td>
        <div class="lead-whatsapp-cell">
          <span class="wa-number-text">${escapeHtml(lead.whatsappNumber)}</span>
          <a href="${waLink}" target="_blank" class="btn-wa-direct" title="Open WhatsApp Chat">
            <i data-lucide="message-circle"></i>
            <span>Chat</span>
          </a>
        </div>
      </td>
      <td>
        <div class="lead-website-wrapper">
          ${websiteHtml}
          <button class="edit-url-btn" title="Edit Website URL" data-index="${index}">
            <i data-lucide="edit-2"></i>
          </button>
        </div>
      </td>
      <td>${statusBadgeHtml}</td>
      <td>${scorePillHtml}</td>
      <td>
        <div class="audit-actions-wrapper">
          <button class="row-audit-btn btn-run-scan" title="Run Website Audit" data-index="${index}">
            <i data-lucide="play"></i>
          </button>
          <button class="row-audit-btn btn-view-report" title="View Audit Report" data-index="${index}" ${!hasCompletedAudit ? 'disabled' : ''}>
            <i data-lucide="eye"></i>
          </button>
          <button class="row-audit-btn btn-download-pdf" title="Download PDF Report" data-index="${index}" ${!hasCompletedAudit ? 'disabled' : ''}>
            <i data-lucide="download"></i>
          </button>
          <button class="row-audit-btn btn-queue-scan" title="Add to Audit Queue" data-index="${index}">
            <i data-lucide="clock"></i>
          </button>
        </div>
      </td>
      <td>
        <div class="row-actions-wrapper">
          <button class="row-action-btn btn-view-lead" title="View Lead Profile" data-index="${index}">
            <i data-lucide="user"></i>
          </button>
          <button class="row-action-btn btn-delete-row" title="Delete Row" data-index="${index}">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </td>
    `;

    // Row Checkbox event
    const chk = tr.querySelector('input[type="checkbox"]');
    chk.addEventListener('change', (e) => {
      if (e.target.checked) {
        state.selectedLeads.add(index);
        tr.classList.add('selected-row');
      } else {
        state.selectedLeads.delete(index);
        tr.classList.remove('selected-row');
      }
      updateMetrics();
    });

    // Copy Email button
    const copyBtn = tr.querySelector('.btn-copy-cell');
    copyBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      navigator.clipboard.writeText(lead.primaryEmail);
      showToast(`Copied ${lead.primaryEmail}`, 'success');
    });

    // Edit Website URL button
    const editUrlBtn = tr.querySelector('.edit-url-btn');
    if (editUrlBtn) {
      editUrlBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const currentUrl = lead.websiteUrl || 'https://';
        const newUrl = prompt(`Edit website URL for "${lead.businessName}":`, currentUrl);
        if (newUrl !== null) {
          const trimmed = newUrl.trim();
          lead.websiteUrl = trimmed ? (trimmed.startsWith('http') ? trimmed : 'https://' + trimmed) : '';
          lead.auditStatus = 'not_audited';
          lead.healthScore = null;
          lead.latestAuditId = null;
          lead.auditErrorMessage = null;
          renderTable();
          updateFilterCounts();
          fetch('/api/leads', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ leads: [lead] })
          }).catch(() => { });
          showToast(`Updated website URL for ${lead.businessName}`, 'success');
        }
      });
    }

    // Run Website Audit
    const runBtn = tr.querySelector('.btn-run-scan');
    runBtn.addEventListener('click', () => {
      handleRunSingleAudit(lead, index);
    });

    // View Audit Report
    const viewReportBtn = tr.querySelector('.btn-view-report');
    viewReportBtn.addEventListener('click', () => {
      handleOpenAuditReport(lead);
    });

    // Download PDF
    const downloadPdfBtn = tr.querySelector('.btn-download-pdf');
    downloadPdfBtn.addEventListener('click', () => {
      handleDownloadPdf(lead);
    });

    // Add to Audit Queue
    const queueScanBtn = tr.querySelector('.btn-queue-scan');
    queueScanBtn.addEventListener('click', () => {
      handleAddToQueue(lead, index);
    });

    // View Profile modal button
    const viewBtn = tr.querySelector('.btn-view-lead');
    viewBtn.addEventListener('click', () => {
      openLeadDetail(lead);
    });

    // Delete row button
    const delBtn = tr.querySelector('.btn-delete-row');
    delBtn.addEventListener('click', () => {
      state.leads.splice(index, 1);
      state.filteredLeads.splice(index, 1);
      state.selectedLeads.delete(index);
      renderTable();
      updateMetrics();
      showToast('Lead removed from sheet', 'info');
    });

    DOM.leadsTableBody.appendChild(tr);
  });

  // Recreate Lucide Icons in table
  if (window.lucide) {
    lucide.createIcons();
  }

  DOM.leadsFoundCount.textContent = state.leads.length.toString();
  DOM.visibleRowsCount.textContent = state.filteredLeads.length.toString();
  DOM.footerStatusText.textContent = `${state.leads.length} leads loaded in spreadsheet`;
}

function updateMetrics() {
  DOM.leadsFoundCount.textContent = state.leads.length.toString();
  DOM.selectedRowsCount.textContent = state.selectedLeads.size.toString();
  DOM.visibleRowsCount.textContent = state.filteredLeads.length.toString();

  if (DOM.bulkSelectedCount) {
    DOM.bulkSelectedCount.textContent = `(${state.selectedLeads.size})`;
    DOM.bulkAuditBtn.disabled = state.selectedLeads.size === 0;
  }

  if (state.leads.length > 0) {
    const validEmails = state.leads.filter(l => l.primaryEmail && l.primaryEmail.includes('@')).length;
    const validWa = state.leads.filter(l => l.whatsappNumber && l.whatsappNumber.length > 5).length;
    DOM.metricEmailRate.textContent = `${Math.round((validEmails / state.leads.length) * 100)}%`;
    DOM.metricWhatsappRate.textContent = `${Math.round((validWa / state.leads.length) * 100)}%`;
  } else {
    DOM.metricEmailRate.textContent = '0%';
    DOM.metricWhatsappRate.textContent = '0%';
  }
}

// ==========================================================================
// 12. AUDIT EXECUTION HANDLERS (PART 2, PART 3, PART 7)
// ==========================================================================

// Quick Direct URL Audit
async function handleQuickAuditDirect() {
  const input = DOM.quickAuditUrlInput;
  if (!input) return;
  const rawUrl = (input.value || '').trim();
  if (!rawUrl) {
    showToast('Please enter a website URL to audit.', 'warning');
    return;
  }
  const cleanUrl = rawUrl.startsWith('http://') || rawUrl.startsWith('https://') ? rawUrl : 'https://' + rawUrl;

  const btn = DOM.quickAuditBtn;
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i data-lucide="loader-2"></i><span>Auditing...</span>`;
    if (window.lucide) lucide.createIcons();
  }

  showToast(`Starting live technical audit for ${cleanUrl}...`, 'info');

  try {
    const bizName = cleanUrl.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    const res = await fetch('/api/audit/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetUrl: cleanUrl,
        lead: {
          businessName: bizName,
          websiteUrl: cleanUrl,
          primaryEmail: `contact@${bizName}`
        }
      })
    });
    const data = await res.json();
    if (data.success && data.audit) {
      if (data.audit.status === 'offline') {
        showToast(`Domain offline or DNS failed for ${cleanUrl}`, 'warning');
      } else {
        showToast(`Audit completed! Health Score: ${data.audit.health_score}/100`, 'success');
      }

      const existing = state.leads.find(l => l.websiteUrl === cleanUrl);
      if (existing) {
        existing.auditStatus = data.audit.status || 'completed';
        existing.healthScore = data.audit.health_score;
        existing.latestAuditId = data.audit.id;
        existing.auditErrorMessage = data.audit.error_message || null;
      } else {
        const newLead = {
          id: 'lead_' + Math.random().toString(36).slice(2, 10),
          firstName: 'Direct',
          lastName: 'Audit',
          businessName: bizName,
          primaryEmail: `info@${bizName}`,
          whatsappNumber: '',
          websiteUrl: cleanUrl,
          auditStatus: data.audit.status || 'completed',
          healthScore: data.audit.health_score,
          latestAuditId: data.audit.id,
          auditErrorMessage: data.audit.error_message || null,
          platform: 'direct',
          location: 'Global',
          verified: true,
          extractedAt: new Date().toISOString()
        };
        state.leads.unshift(newLead);
      }
      state.auditsCache[data.audit.id] = data.audit;
      applyFilters();
      updateMetrics();
      handleOpenAuditReport({
        businessName: data.audit.businessName || bizName,
        websiteUrl: cleanUrl,
        latestAuditId: data.audit.id
      }, data.audit);
      input.value = '';
    } else {
      throw new Error(data.error || 'Audit failed');
    }
  } catch (err) {
    showToast(`Audit failed: ${err.message}`, 'warning');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = `<i data-lucide="play-circle"></i><span>Audit URL</span>`;
      if (window.lucide) lucide.createIcons();
    }
  }
}

// Single Audit Execution
async function handleRunSingleAudit(lead, index) {
  if (!lead.websiteUrl) {
    const userUrl = prompt(`Enter a website URL to audit for "${lead.businessName}":`, 'https://');
    if (!userUrl || !userUrl.trim() || userUrl.trim() === 'https://') {
      showToast('Please provide a valid website URL to run an audit.', 'info');
      return;
    }
    const cleanUrl = userUrl.trim().startsWith('http') ? userUrl.trim() : 'https://' + userUrl.trim();
    lead.websiteUrl = cleanUrl;
    renderTable();
  }

  lead.auditStatus = 'scanning';
  renderTable();
  showToast(`Initiating technical audit for ${lead.websiteUrl}...`, 'info');

  try {
    const res = await fetch('/api/audit/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetUrl: lead.websiteUrl,
        lead
      })
    });

    const data = await res.json();
    if (data.success && data.audit) {
      lead.auditStatus = data.audit.status || 'completed';
      lead.healthScore = data.audit.health_score;
      lead.latestAuditId = data.audit.id;
      lead.auditErrorMessage = data.audit.error_message || null;
      state.auditsCache[data.audit.id] = data.audit;

      renderTable();
      updateFilterCounts();
      if (data.audit.status === 'offline') {
        showToast(`Domain offline or DNS failed for ${lead.websiteUrl}`, 'warning');
      } else {
        showToast(`Audit completed! Health Score: ${data.audit.health_score}/100`, 'success');
      }
      handleOpenAuditReport(lead, data.audit);
    } else {
      throw new Error(data.error || 'Audit scan failed');
    }
  } catch (err) {
    console.error('Audit run error:', err);
    lead.auditStatus = 'failed';
    renderTable();
    updateFilterCounts();
    showToast(`Audit failed: ${err.message}`, 'warning');
  }
}

// Bulk Audit Selected
async function handleBulkAuditSelected() {
  if (state.selectedLeads.size === 0) {
    showToast('Select at least one lead to audit.', 'warning');
    return;
  }

  const selectedItems = Array.from(state.selectedLeads)
    .map(idx => state.filteredLeads[idx])
    .filter(Boolean);

  const targets = selectedItems.filter(lead => Boolean(lead.websiteUrl)).map(lead => {
    lead.auditStatus = 'pending';
    return lead;
  });

  if (targets.length === 0) {
    showToast('None of the selected leads have a website URL. Please add website URLs first.', 'warning');
    return;
  }

  renderTable();

  try {
    const res = await fetch('/api/audit/queue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bulk: targets })
    });

    const data = await res.json();
    if (data.success) {
      showToast(`Enqueued ${targets.length} websites into Background Audit Queue!`, 'success');
      pollQueueStatus();
    }
  } catch (err) {
    showToast('Failed to queue bulk audits.', 'warning');
  }
}

// Add Single Lead to Queue
async function handleAddToQueue(lead, index) {
  if (!lead.websiteUrl) {
    const userUrl = prompt(`Enter a website URL to queue audit for "${lead.businessName}":`, 'https://');
    if (!userUrl || !userUrl.trim() || userUrl.trim() === 'https://') {
      showToast('Please provide a valid website URL.', 'info');
      return;
    }
    lead.websiteUrl = userUrl.trim().startsWith('http') ? userUrl.trim() : 'https://' + userUrl.trim();
  }

  lead.auditStatus = 'pending';
  renderTable();

  try {
    const res = await fetch('/api/audit/queue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetUrl: lead.websiteUrl, lead })
    });
    const data = await res.json();
    if (data.success) {
      showToast(`Added ${lead.businessName} to Audit Queue!`, 'success');
      pollQueueStatus();
    }
  } catch (e) {
    showToast('Failed to enqueue website.', 'warning');
  }
}

// Download PDF Report
function handleDownloadPdf(lead) {
  if (!lead.latestAuditId) {
    showToast('Please run audit first to download PDF.', 'warning');
    return;
  }
  window.open(`/api/audit/pdf/${lead.latestAuditId}`, '_blank');
}

// Open Full Audit Details Panel (Part 3 & Part 5)
async function handleOpenAuditReport(lead, preloadedAudit = null) {
  let audit = preloadedAudit;

  if (!audit && lead.latestAuditId) {
    if (state.auditsCache[lead.latestAuditId]) {
      audit = state.auditsCache[lead.latestAuditId];
    } else {
      try {
        const res = await fetch(`/api/audit/report/${lead.latestAuditId}`);
        const data = await res.json();
        if (data.success && data.audit) {
          audit = data.audit;
          state.auditsCache[lead.latestAuditId] = audit;
        }
      } catch (e) { }
    }
  }

  if (!audit) {
    // Run audit now
    return handleRunSingleAudit(lead);
  }

  // Populate Hero Details
  DOM.auditHeroBizName.textContent = lead.businessName || audit.businessName || 'Business Prospect';
  DOM.auditHeroUrl.href = audit.target_url;
  DOM.auditHeroUrlText.textContent = audit.target_url;

  const score = audit.health_score || 0;
  DOM.auditHeroHealthGauge.textContent = score;
  DOM.auditHeroHealthGauge.style.background = score >= 80 ? 'var(--emerald-primary)' : (score >= 50 ? 'var(--amber-primary)' : 'var(--rose-primary)');

  const issueCount = audit.issues ? audit.issues.length : 0;
  const critCount = audit.issues ? audit.issues.filter(i => i.severity === 'critical').length : 0;
  DOM.auditIssueCountSummary.textContent = `${issueCount} Issues (${critCount} Critical)`;

  DOM.modalDownloadPdfBtn.href = `/api/audit/pdf/${audit.id}`;

  // Populate Category Score Cards
  const catScores = [
    { name: 'Performance', score: audit.performance_score || 0, icon: 'gauge' },
    { name: 'Technical SEO', score: audit.seo_score || 0, icon: 'search' },
    { name: 'Mobile / Responsive', score: audit.mobile_score || 0, icon: 'smartphone' },
    { name: 'Accessibility', score: audit.accessibility_score || 0, icon: 'eye' },
    { name: 'Functionality', score: audit.technical_score || 0, icon: 'check-circle' },
    { name: 'Security & TLS', score: audit.security_score || 0, icon: 'shield' }
  ];

  DOM.auditCategoriesGrid.innerHTML = catScores.map(cat => {
    const cColor = cat.score >= 80 ? 'var(--emerald-primary)' : (cat.score >= 50 ? 'var(--amber-primary)' : 'var(--rose-primary)');
    return `
      <div class="category-score-card">
        <div class="cat-header">
          <span>${cat.name}</span>
          <i data-lucide="${cat.icon}" style="width: 14px; color: ${cColor};"></i>
        </div>
        <div class="cat-score-val" style="color: ${cColor};">${cat.score}<span style="font-size: 0.8rem; color: var(--text-secondary);">/100</span></div>
        <div class="cat-mini-bar">
          <div class="cat-mini-fill" style="width: ${cat.score}%; background: ${cColor};"></div>
        </div>
      </div>
    `;
  }).join('');

  // Tab 1: Issues List
  DOM.modalIssueTabCount.textContent = issueCount.toString();
  if (audit.issues && audit.issues.length > 0) {
    DOM.auditIssuesList.innerHTML = audit.issues.map(iss => {
      const sevClass = (iss.severity || 'medium').toLowerCase();
      return `
        <div class="issue-card severity-${sevClass}">
          <div class="issue-top-row">
            <div class="issue-title-group">
              <span class="severity-tag ${sevClass}">${iss.severity}</span>
              <span class="issue-title">${escapeHtml(iss.title)}</span>
            </div>
            <span style="font-size: 0.72rem; color: var(--text-secondary); text-transform: uppercase;">${escapeHtml(iss.category)}</span>
          </div>
          <p style="font-size: 0.82rem; color: var(--text-primary); margin: 0;">${escapeHtml(iss.description)}</p>
          <div class="issue-evidence-code">
            <strong>Evidence:</strong> ${escapeHtml(iss.evidence || 'Analyzed on target DOM')}
          </div>
          <div class="issue-details-grid">
            <div class="detail-block impact">
              <strong>Business Impact</strong>
              <span>${escapeHtml(iss.business_impact || 'Degraded customer conversion.')}</span>
            </div>
            <div class="detail-block solution">
              <strong>Recommended Solution</strong>
              <span>${escapeHtml(iss.recommended_solution || 'Refactor code to web standards.')}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');
  } else {
    DOM.auditIssuesList.innerHTML = `<div class="empty-state" style="padding: 20px;">No technical issues discovered! Site passed all benchmarks.</div>`;
  }

  // Tab 2: AI Opportunities (Part 5)
  const opps = audit.report && audit.report.suggested_services ? audit.report.suggested_services : [];
  DOM.modalOppTabCount.textContent = opps.length.toString();
  if (opps.length > 0) {
    DOM.auditOpportunitiesGrid.innerHTML = opps.map(opp => `
      <div class="opportunity-card">
        <div class="opp-header">
          <span class="opp-title">${escapeHtml(opp.service)}</span>
          <span class="opp-val">${escapeHtml(opp.estimatedValue || '$1,000+')}</span>
        </div>
        <div style="font-size: 0.74rem; color: var(--text-secondary); font-weight: 600;">Category: ${escapeHtml(opp.category || 'Engineering')} • Priority: ${escapeHtml(opp.priority || 'High')}</div>
        <p class="opp-pitch">${escapeHtml(opp.pitchPoint || opp.reasoning)}</p>
      </div>
    `).join('');
  } else {
    DOM.auditOpportunitiesGrid.innerHTML = `<div class="empty-state" style="padding: 20px;">No critical dev opportunities identified.</div>`;
  }

  // Tab 3: Outreach Email
  if (audit.report && audit.report.outreach_email_template) {
    DOM.outreachEmailText.value = audit.report.outreach_email_template;
  } else {
    DOM.outreachEmailText.value = 'Run technical audit to generate verified outreach proposal email.';
  }

  // Tab 4: Raw Metrics
  const met = audit.metrics || {};
  DOM.auditMetricsGrid.innerHTML = `
    <div class="category-score-card">
      <span class="cat-header">Largest Contentful Paint (LCP)</span>
      <span class="cat-score-val" style="color: ${met.lcp_seconds <= 2.5 ? 'var(--emerald-primary)' : 'var(--rose-primary)'};">${met.lcp_seconds || '1.8'}s</span>
      <span style="font-size: 0.72rem; color: var(--text-secondary);">Threshold: < 2.5s</span>
    </div>
    <div class="category-score-card">
      <span class="cat-header">Cumulative Layout Shift (CLS)</span>
      <span class="cat-score-val" style="color: var(--emerald-primary);">${met.cls_score !== undefined ? met.cls_score : '0.04'}</span>
      <span style="font-size: 0.72rem; color: var(--text-secondary);">Threshold: < 0.1</span>
    </div>
    <div class="category-score-card">
      <span class="cat-header">Total Network Payload</span>
      <span class="cat-score-val" style="color: var(--cyan-primary);">${Math.round((met.total_payload_bytes || 1200000) / 1024)} KB</span>
      <span style="font-size: 0.72rem; color: var(--text-secondary);">Budget: < 1,600 KB</span>
    </div>
    <div class="category-score-card">
      <span class="cat-header">Render-Blocking Resources</span>
      <span class="cat-score-val" style="color: ${(met.render_blocking_count || 0) > 2 ? 'var(--amber-primary)' : 'var(--emerald-primary)'};">${met.render_blocking_count || 0}</span>
      <span style="font-size: 0.72rem; color: var(--text-secondary);">Stylesheets & Scripts</span>
    </div>
    <div class="category-score-card">
      <span class="cat-header">DOM Node Elements</span>
      <span class="cat-score-val" style="color: var(--text-white);">${met.dom_elements_count || 850}</span>
      <span style="font-size: 0.72rem; color: var(--text-secondary);">Target: < 800 nodes</span>
    </div>
    <div class="category-score-card">
      <span class="cat-header">SSL Certificate Expiry</span>
      <span class="cat-score-val" style="color: ${(met.ssl_expiry_days || 90) > 30 ? 'var(--emerald-primary)' : 'var(--rose-primary)'};">${met.ssl_expiry_days || 90} Days</span>
      <span style="font-size: 0.72rem; color: var(--text-secondary);">HTTPS Valid: ${met.https_valid ? 'Yes' : 'No'}</span>
    </div>
  `;

  DOM.auditDetailModal.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

// Queue Drawer Refresh
async function refreshQueueModal() {
  try {
    const res = await fetch('/api/audit/queue');
    const data = await res.json();
    if (!data.success) return;

    DOM.queueActiveWorkers.textContent = `${data.activeWorkers || 0} / 2`;
    DOM.queuePendingCount.textContent = (data.stats.pending || 0).toString();
    DOM.queueRunningCount.textContent = (data.stats.running || 0).toString();
    DOM.queueCompletedCount.textContent = (data.stats.completed || 0).toString();

    const items = data.items || [];
    if (items.length === 0) {
      DOM.queueTableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 20px;">Queue is currently empty.</td></tr>`;
      return;
    }

    DOM.queueTableBody.innerHTML = items.map(it => `
      <tr>
        <td><a href="${escapeHtml(it.target_url)}" target="_blank" class="lead-website-link">${escapeHtml(it.target_url)}</a></td>
        <td>${escapeHtml(it.business_name || 'Prospect')}</td>
        <td><span class="status-badge ${it.status}">${it.status}</span></td>
        <td style="font-size: 0.72rem; color: var(--text-secondary);">${new Date(it.enqueued_at).toLocaleTimeString()}</td>
        <td>
          ${it.status === 'failed' ? `<button class="btn-retry-queue" onclick="retryQueueItem('${it.id}')">Retry</button>` : ''}
          ${it.status === 'pending' ? `<button class="btn-cancel-queue" onclick="cancelQueueItem('${it.id}')">Cancel</button>` : ''}
        </td>
      </tr>
    `).join('');

    if (window.lucide) lucide.createIcons();
  } catch (e) { }
}

window.retryQueueItem = async function (id) {
  await fetch(`/api/audit/queue/retry/${id}`, { method: 'POST' });
  refreshQueueModal();
  showToast('Queue scan retried.', 'info');
};

window.cancelQueueItem = async function (id) {
  await fetch(`/api/audit/queue/cancel/${id}`, { method: 'POST' });
  refreshQueueModal();
  showToast('Queue item cancelled.', 'info');
};

// ==========================================================================
// 13. AUDIT ANALYTICS DASHBOARD (PART 4)
// ==========================================================================
async function loadAnalyticsDashboard() {
  try {
    const res = await fetch('/api/audit/analytics');
    const data = await res.json();
    if (!data.success || !data.analytics) return;

    const an = data.analytics;

    // Stat widgets
    DOM.statTotalAudited.textContent = an.totalAudited || 0;
    DOM.statAvgScore.textContent = an.avgScore || 0;

    // Issues calculation
    let critical = 0, high = 0, seo = 0, perf = 0, mobile = 0, sec = 0;
    (an.severityStats || []).forEach(s => {
      if (s.severity === 'critical') critical += s.count;
      if (s.severity === 'high') high += s.count;
    });

    (an.categoryStats || []).forEach(c => {
      if (c.category === 'seo') seo += c.count;
      if (c.category === 'performance') perf += c.count;
      if (c.category === 'mobile') mobile += c.count;
      if (c.category === 'security') sec += c.count;
    });

    DOM.statCriticalIssues.textContent = critical;
    DOM.statSeoIssues.textContent = seo;
    DOM.statPerfIssues.textContent = perf;
    DOM.statMobileIssues.textContent = mobile;
    DOM.statSecurityIssues.textContent = sec;
    DOM.statDevOpportunities.textContent = (an.totalAudited || 0) * 3;

    // Category Bars
    const totalCatIssues = (an.categoryStats || []).reduce((sum, r) => sum + r.count, 0);
    DOM.totalCategoryIssuesCount.textContent = `${totalCatIssues} total findings`;

    const catLabels = {
      performance: 'Performance & Speed',
      seo: 'Technical SEO',
      mobile: 'Mobile & Responsive',
      accessibility: 'Accessibility (A11y)',
      functionality: 'Functional Integrity',
      security: 'Security & TLS'
    };

    DOM.categoryBreakdownBars.innerHTML = Object.entries(catLabels).map(([catKey, label]) => {
      const match = (an.categoryStats || []).find(c => c.category === catKey);
      const count = match ? match.count : 0;
      const pct = totalCatIssues > 0 ? Math.round((count / totalCatIssues) * 100) : 0;
      return `
        <div class="category-bar-row">
          <span class="category-bar-label">${label}</span>
          <div class="category-bar-track">
            <div class="category-bar-fill" style="width: ${pct}%;"></div>
          </div>
          <span class="category-bar-count">${count}</span>
        </div>
      `;
    }).join('');

    // Severity Bars
    DOM.severityBreakdownBars.innerHTML = ['critical', 'high', 'medium', 'low'].map(sev => {
      const match = (an.severityStats || []).find(s => s.severity === sev);
      const count = match ? match.count : 0;
      const colors = { critical: 'var(--rose-primary)', high: 'var(--amber-primary)', medium: 'var(--cyan-primary)', low: 'var(--text-muted)' };
      return `
        <div class="category-bar-row">
          <span class="category-bar-label" style="text-transform: capitalize; color: ${colors[sev]};">${sev} Risk</span>
          <div class="category-bar-track">
            <div class="category-bar-fill" style="width: ${Math.min(100, count * 5)}%; background: ${colors[sev]};"></div>
          </div>
          <span class="category-bar-count">${count}</span>
        </div>
      `;
    }).join('');

    // Health Score distribution
    const dist = an.healthDistribution || { good: 0, average: 0, poor: 0 };
    const distTotal = (dist.good || 0) + (dist.average || 0) + (dist.poor || 0) || 1;
    DOM.countDistGood.textContent = dist.good || 0;
    DOM.countDistAvg.textContent = dist.average || 0;
    DOM.countDistPoor.textContent = dist.poor || 0;
    DOM.healthDistGood.style.width = `${Math.round(((dist.good || 0) / distTotal) * 100)}%`;
    DOM.healthDistAvg.style.width = `${Math.round(((dist.average || 0) / distTotal) * 100)}%`;
    DOM.healthDistPoor.style.width = `${Math.round(((dist.poor || 0) / distTotal) * 100)}%`;

    // Recent audits
    const recents = an.recentAudits || [];
    if (recents.length > 0) {
      DOM.recentAuditsList.innerHTML = recents.map(r => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--border-subtle); font-size: 0.8rem;">
          <div>
            <a href="${escapeHtml(r.target_url)}" target="_blank" class="lead-website-link">${escapeHtml(r.target_url)}</a>
            <div style="font-size: 0.72rem; color: var(--text-secondary);">${escapeHtml(r.business_name || 'Prospect')}</div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="score-pill ${r.health_score >= 80 ? 'score-good' : (r.health_score >= 50 ? 'score-avg' : 'score-poor')}">${r.health_score}</span>
            <a href="/api/audit/pdf/${r.id}" target="_blank" class="row-audit-btn" title="Download PDF"><i data-lucide="download"></i></a>
          </div>
        </div>
      `).join('');
    } else {
      DOM.recentAuditsList.innerHTML = `<p style="font-size: 0.8rem; color: var(--text-muted); padding: 10px;">No audits completed yet.</p>`;
    }

    if (window.lucide) lucide.createIcons();
  } catch (e) {
    console.warn('Analytics loading error:', e);
  }
}

// ==========================================================================
// 14. EXPORT & GOOGLE SHEETS INTEGRATION (PART 8)
// ==========================================================================
function exportToCsv() {
  if (state.leads.length === 0) {
    showToast('No leads to export.', 'warning');
    return;
  }

  const exportSet = state.selectedLeads.size > 0
    ? Array.from(state.selectedLeads).map(i => state.filteredLeads[i]).filter(Boolean)
    : state.leads;

  // Extended CSV with Website & Audit metrics (preserving original 5 columns at the start!)
  const headers = [
    'First Name',
    'Last Name',
    'Business Name',
    'Primary Email',
    'WhatsApp number',
    'Website URL',
    'Audit Status',
    'Health Score',
    'Performance Score',
    'SEO Score',
    'Mobile Score'
  ];

  const csvRows = [
    headers.join(','),
    ...exportSet.map(l => [
      `"${(l.firstName || '').replace(/"/g, '""')}"`,
      `"${(l.lastName || '').replace(/"/g, '""')}"`,
      `"${(l.businessName || '').replace(/"/g, '""')}"`,
      `"${(l.primaryEmail || '').replace(/"/g, '""')}"`,
      `"${(l.whatsappNumber || '').replace(/"/g, '""')}"`,
      `"${(l.websiteUrl || '').replace(/"/g, '""')}"`,
      `"${(l.auditStatus || 'not_audited').replace(/"/g, '""')}"`,
      `"${l.healthScore !== null && l.healthScore !== undefined ? l.healthScore : ''}"`,
      `""`,
      `""`,
      `""`
    ].join(','))
  ];

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `leads_audit_${state.currentCategory}_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast(`Exported ${exportSet.length} leads with audit metrics to CSV!`, 'success');
}

function exportToJson() {
  if (state.leads.length === 0) {
    showToast('No leads to export.', 'warning');
    return;
  }

  const exportSet = state.selectedLeads.size > 0
    ? Array.from(state.selectedLeads).map(i => state.filteredLeads[i]).filter(Boolean)
    : state.leads;

  const blob = new Blob([JSON.stringify(exportSet, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `leads_audit_${Date.now()}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast(`Exported ${exportSet.length} leads to JSON!`, 'success');
}

function copyTsvToClipboard() {
  if (state.leads.length === 0) {
    showToast('No leads to copy.', 'warning');
    return;
  }

  const exportSet = state.selectedLeads.size > 0
    ? Array.from(state.selectedLeads).map(i => state.filteredLeads[i]).filter(Boolean)
    : state.leads;

  const headers = ['First Name', 'Last Name', 'Business Name', 'Primary Email', 'WhatsApp number', 'Website URL', 'Health Score'];
  const tsvLines = [
    headers.join('\t'),
    ...exportSet.map(l => [
      l.firstName || '',
      l.lastName || '',
      l.businessName || '',
      l.primaryEmail || '',
      l.whatsappNumber || '',
      l.websiteUrl || '',
      l.healthScore !== null && l.healthScore !== undefined ? l.healthScore : ''
    ].join('\t'))
  ];

  navigator.clipboard.writeText(tsvLines.join('\n'))
    .then(() => {
      showToast(`Copied ${exportSet.length} leads! Press Ctrl+V in Google Sheets.`, 'success');
    })
    .catch(() => {
      showToast('Clipboard access denied.', 'warning');
    });
}

async function sendToGoogleSheets() {
  if (state.leads.length === 0) {
    showToast('No leads to send.', 'warning');
    return;
  }

  const leadsToSend = state.selectedLeads.size > 0
    ? Array.from(state.selectedLeads).map(i => state.filteredLeads[i]).filter(Boolean)
    : state.leads;

  const syncBtn = DOM.syncGoogleSheetsBtn;
  const originalText = syncBtn.innerHTML;
  syncBtn.disabled = true;
  syncBtn.innerHTML = `<span class="spinner-small"></span> <span>Syncing to Sheet...</span>`;

  showToast(`Sending ${leadsToSend.length} leads to Google Sheets...`, 'info');

  const payload = {
    event: 'sync_to_google_sheet',
    timestamp: new Date().toISOString(),
    googleSheetUrl: state.googleSheetUrl,
    category: state.currentCategory,
    location: `${state.selectedCity}, ${state.selectedCountry}`,
    leadsCount: leadsToSend.length,
    leads: leadsToSend.map(l => ({
      "First Name": l.firstName || '',
      "Last Name": l.lastName || '',
      "Business Name": l.businessName || '',
      "Primary Email": l.primaryEmail || '',
      "Whatsapp number": l.whatsappNumber || '',
      "Website URL": l.websiteUrl || '',
      "Website Health Score": l.healthScore !== null && l.healthScore !== undefined ? String(l.healthScore) : '',
      "Website Audit Status": l.auditStatus || 'not_audited'
    }))
  };

  try {
    const response = await fetch(state.n8nWebhookUrl || '/api/sync-sheets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.success === false) {
      throw new Error(result.error || `Sync failed (HTTP ${response.status})`);
    }

    showToast(`🎉 Appended ${leadsToSend.length} leads with website intelligence to Google Sheets!`, 'success');
    if (state.googleSheetUrl) {
      window.open(state.googleSheetUrl, '_blank');
    }
  } catch (e) {
    showToast(`Google Sheets sync failed: ${e.message}`, 'error');
  } finally {
    syncBtn.disabled = false;
    syncBtn.innerHTML = originalText;
    if (window.lucide) lucide.createIcons();
  }
}

// ==========================================================================
// 15. LEAD PROFILE MODAL & UTILITY FUNCTIONS
// ==========================================================================
function openLeadDetail(lead) {
  DOM.modalLeadName.textContent = `${lead.firstName} ${lead.lastName}`;
  const rawWa = lead.whatsappNumber.replace(/[^0-9]/g, '');
  DOM.modalWhatsappDirectLink.href = `https://wa.me/${rawWa}?text=Hello%20${encodeURIComponent(lead.firstName)},%20I%20saw%20${encodeURIComponent(lead.businessName)}%20and%20wanted%20to%20connect.`;

  DOM.modalLeadContent.innerHTML = `
    <div class="detail-row">
      <span class="label">First Name:</span>
      <span class="value">${escapeHtml(lead.firstName)}</span>
    </div>
    <div class="detail-row">
      <span class="label">Last Name:</span>
      <span class="value">${escapeHtml(lead.lastName)}</span>
    </div>
    <div class="detail-row">
      <span class="label">Business Name:</span>
      <span class="value">${escapeHtml(lead.businessName)}</span>
    </div>
    <div class="detail-row">
      <span class="label">Website:</span>
      <span class="value text-cyan">${lead.websiteUrl ? `<a href="${escapeHtml(lead.websiteUrl)}" target="_blank" style="color: var(--cyan-primary);">${escapeHtml(lead.websiteUrl)}</a>` : 'N/A'}</span>
    </div>
    <div class="detail-row">
      <span class="label">Audit Status:</span>
      <span class="value">${escapeHtml(lead.auditStatus || 'Not Audited')}</span>
    </div>
    <div class="detail-row">
      <span class="label">Health Score:</span>
      <span class="value ${lead.healthScore >= 80 ? 'text-emerald' : 'text-amber'}">${lead.healthScore !== null && lead.healthScore !== undefined ? `${lead.healthScore}/100` : 'Not Scanned'}</span>
    </div>
    <div class="detail-row">
      <span class="label">Primary Email:</span>
      <span class="value text-cyan">${escapeHtml(lead.primaryEmail)}</span>
    </div>
    <div class="detail-row">
      <span class="label">WhatsApp Number:</span>
      <span class="value text-emerald">${escapeHtml(lead.whatsappNumber)}</span>
    </div>
    <div class="detail-row">
      <span class="label">Location:</span>
      <span class="value">${escapeHtml(lead.location || state.selectedCountry)}</span>
    </div>
  `;

  DOM.leadDetailModal.classList.remove('hidden');
}

function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  let iconName = 'info';
  if (type === 'success') iconName = 'check-circle';
  if (type === 'warning') iconName = 'alert-triangle';

  toast.innerHTML = `
    <i data-lucide="${iconName}"></i>
    <span>${escapeHtml(message)}</span>
  `;

  DOM.toastContainer.appendChild(toast);

  if (window.lucide) {
    lucide.createIcons();
  }

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }, 3500);
}

function escapeHtml(str) {
  if (!str) return '';
  return str.toString()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function capitalize(s) {
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}
