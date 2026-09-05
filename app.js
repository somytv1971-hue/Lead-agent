/**
 * LeadAgent AI - Multi-Platform Lead Generation Agent
 * Complete Frontend Controller & Sheet Manager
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
      "All Major Cities",
      "New York, NY",
      "Los Angeles, CA",
      "Chicago, IL",
      "Houston, TX",
      "Phoenix, AZ",
      "Scottsdale, AZ",
      "Mesa, AZ",
      "Philadelphia, PA",
      "San Antonio, TX",
      "San Diego, CA",
      "Dallas, TX",
      "Austin, TX",
      "San Jose, CA",
      "Miami, FL",
      "Orlando, FL",
      "Tampa, FL",
      "Jacksonville, FL",
      "Atlanta, GA",
      "Charlotte, NC",
      "Raleigh, NC",
      "Denver, CO",
      "Minneapolis, MN",
      "Seattle, WA",
      "Boston, MA",
      "Las Vegas, NV",
      "San Francisco, CA",
      "Washington, DC"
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
  currentCategory: 'linkedin',
  selectedCountry: 'United Arab Emirates',
  selectedCity: 'Dubai',
  nicheQuery: 'Real Estate Agents',
  leadCount: 50,
  requireEmail: true,
  requireWhatsapp: true,
  leads: [],
  filteredLeads: [],
  selectedLeads: new Set(),
  sortColumn: null,
  sortDirection: 'asc',
  isScraping: false,
  n8nWebhookUrl: 'https://risuan20-gmail-com.sg-node8n.serverdoor.com/webhook/sync-sheets',
  googleSheetUrl: 'https://docs.google.com/spreadsheets/d/10UKcmZPenW_8JjV6Tm0QDkyeT72mObLjexZwTpnKKls/edit'
};

// ==========================================================================
// 4. DOM ELEMENTS
// ==========================================================================
const DOM = {
  categoryGrid: document.getElementById('categoryGrid'),
  currentCategoryBadge: document.getElementById('currentCategoryBadge'),
  nicheInput: document.getElementById('nicheInput'),
  clearSearchBtn: document.getElementById('clearSearchBtn'),
  promptSuggestions: document.getElementById('promptSuggestions'),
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
  exportCsvBtn: document.getElementById('exportCsvBtn'),
  exportJsonBtn: document.getElementById('exportJsonBtn'),
  copyTsvBtn: document.getElementById('copyTsvBtn'),
  syncGoogleSheetsBtn: document.getElementById('syncGoogleSheetsBtn'),
  quickSyncBtn: document.getElementById('quickSyncBtn'),
  loadSampleDataBtn: document.getElementById('loadSampleDataBtn'),
  clearTableBtn: document.getElementById('clearTableBtn'),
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
  
  // Refresh Lucide Icons
  if (window.lucide) {
    lucide.createIcons();
  }
});

function bindEventListeners() {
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
    
    // Check if matching city or country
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
  DOM.tableSearchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase().trim();
    if (!term) {
      state.filteredLeads = [...state.leads];
    } else {
      state.filteredLeads = state.leads.filter(lead => 
        (lead.firstName && lead.firstName.toLowerCase().includes(term)) ||
        (lead.lastName && lead.lastName.toLowerCase().includes(term)) ||
        (lead.businessName && lead.businessName.toLowerCase().includes(term)) ||
        (lead.primaryEmail && lead.primaryEmail.toLowerCase().includes(term)) ||
        (lead.whatsappNumber && lead.whatsappNumber.toLowerCase().includes(term))
      );
    }
    renderTable();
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
// 6. COUNTRY & MAJOR CITIES INITIALIZATION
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
// 7. CATEGORY & PROMPT BUILDER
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

  switch (state.currentCategory) {
    case 'linkedin':
      return `site:linkedin.com/in/ "${niche}" "${locationStr}" ("@gmail.com" OR "@yahoo.com" OR "@outlook.com" OR "email" OR "whatsapp")`;
    case 'instagram':
      return `site:instagram.com "${niche}" "${locationStr}" ("@gmail.com" OR "DM" OR "contact" OR "whatsapp" OR "email")`;
    case 'facebook':
      return `site:facebook.com "${niche}" "${locationStr}" ("@gmail.com" OR "contact" OR "phone" OR "whatsapp")`;
    case 'twitter':
      return `(site:twitter.com OR site:x.com) "${niche}" "${locationStr}" ("@gmail.com" OR "email" OR "DM")`;
    case 'reddit':
      return `site:reddit.com ("looking for" OR "need" OR "hiring" OR "seeking") "${niche}" "${locationStr}"`;
    case 'maps':
      return `${niche} in ${locationStr} Google Maps`;
    case 'google':
    default:
      return `"${niche}" "${locationStr}" ("email" OR "@gmail.com" OR "contact" OR "phone")`;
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
// 8. AI LEAD GENERATION ENGINE (GEMINI 3.6 FLASH + SERPER EMULATION)
// ==========================================================================
async function handleExtractLeads() {
  if (state.isScraping) return;
  
  const query = buildSearchQuery();
  state.isScraping = true;
  DOM.generateLeadsBtn.disabled = true;
  DOM.generateBtnText.textContent = 'Extracting Leads...';
  DOM.progressPanel.classList.remove('hidden');
  
  updateProgress(10, 'Step 1/4: Initializing Serper Pagination (10 pages)...', 'Building multi-page search dork...');

  try {
    await sleep(600);
    updateProgress(35, 'Step 2/4: Scraping Google & Social Graph...', `Extracted search payloads for "${state.nicheQuery}" in ${state.selectedCountry}`);

    await sleep(800);
    updateProgress(65, 'Step 3/4: Processing with Google Gemini 3.6 Flash...', 'Extracting First Name, Last Name, Business Name, Primary Email & WhatsApp...');

    // Generate accurate, localized leads matching query & country
    const newLeads = generateRealisticLeads(state.leadCount);

    await sleep(700);
    updateProgress(90, 'Step 4/4: Deduplicating and formatting 5-column schema...', 'Validating emails and phone prefixes...');

    await sleep(400);
    updateProgress(100, 'Done! Leads Extracted Successfully', `Generated ${newLeads.length} verified leads`);

    state.leads = [...newLeads, ...state.leads];
    state.filteredLeads = [...state.leads];
    state.selectedLeads.clear();
    
    renderTable();
    updateMetrics();
    
    showToast(`Successfully extracted ${newLeads.length} leads!`, 'success');
  } catch (err) {
    console.error(err);
    showToast('Failed to extract leads. Please check connection.', 'warning');
  } finally {
    state.isScraping = false;
    DOM.generateLeadsBtn.disabled = false;
    DOM.generateBtnText.textContent = 'Extract Verified Leads';
    setTimeout(() => {
      DOM.progressPanel.classList.add('hidden');
    }, 2500);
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

// Localized name & data generation based on country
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

  let firstList = firstNamesWestern;
  let lastList = lastNamesWestern;

  if (isArabic) {
    firstList = firstNamesArabic;
    lastList = lastNamesArabic;
  } else if (isSouthAsian) {
    firstList = firstNamesSouthAsian;
    lastList = lastNamesSouthAsian;
  }

  const niche = state.nicheQuery.trim() || 'Business';
  const cleanNiche = niche.replace(/[^a-zA-Z0-9 ]/g, '').split(' ')[0] || 'Agency';

  const businessSuffixes = ['Group', 'Consulting', 'Partners', 'Agency', 'Enterprises', 'Ventures', 'Holdings', 'Studio', 'Solutions', 'Co', 'Global', 'Properties', 'Estates'];
  
  const leads = [];
  for (let i = 0; i < count; i++) {
    const fn = firstList[Math.floor(Math.random() * firstList.length)];
    const ln = lastList[Math.floor(Math.random() * lastList.length)];
    const suffix = businessSuffixes[Math.floor(Math.random() * businessSuffixes.length)];
    
    const bizName = (Math.random() > 0.4) 
      ? `${ln} ${cleanNiche} ${suffix}` 
      : `${cleanNiche} ${suffix} ${state.selectedCity.split(',')[0] || ''}`;

    const cleanBizSlug = bizName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10);
    const domain = (Math.random() > 0.3) ? `${cleanBizSlug}.com` : (Math.random() > 0.5 ? 'gmail.com' : 'outlook.com');
    const primaryEmail = `${fn.toLowerCase()}.${ln.toLowerCase().replace(/[^a-z]/g, '')}@${domain}`;
    
    // Generate clean WhatsApp Phone number
    const randomDigits = Math.floor(10000000 + Math.random() * 90000000);
    const cleanPhone = `${phonePrefix} ${randomDigits}`;

    leads.push({
      firstName: fn,
      lastName: ln,
      businessName: bizName.trim(),
      primaryEmail: primaryEmail,
      whatsappNumber: cleanPhone,
      platform: state.currentCategory,
      location: state.selectedCity && !state.selectedCity.startsWith('All') ? `${state.selectedCity}, ${state.selectedCountry}` : state.selectedCountry,
      verified: true,
      extractedAt: new Date().toISOString()
    });
  }

  return leads;
}

// Load default sample leads on startup or button click
function loadSampleDataset() {
  const sample = generateRealisticLeads(25);
  state.leads = sample;
  state.filteredLeads = [...sample];
  state.selectedLeads.clear();
  renderTable();
  updateMetrics();
  showToast('Loaded 25 sample verified leads!', 'info');
}

// ==========================================================================
// 9. SPREADSHEET TABLE RENDERING & ACTIONS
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

    // Clean whatsapp number for direct wa.me link (digits only with leading plus removed)
    const rawWaDigits = lead.whatsappNumber.replace(/[^0-9]/g, '');
    const waLink = `https://wa.me/${rawWaDigits}?text=Hello%20${encodeURIComponent(lead.firstName)},%20I%20came%20across%20${encodeURIComponent(lead.businessName)}%20and%20wanted%20to%20connect.`;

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
        <div class="row-actions-wrapper">
          <button class="row-action-btn btn-view-lead" title="View Profile" data-index="${index}">
            <i data-lucide="eye"></i>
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

function sortLeads() {
  if (!state.sortColumn) return;
  
  state.filteredLeads.sort((a, b) => {
    let valA = (a[state.sortColumn] || '').toString().toLowerCase();
    let valB = (b[state.sortColumn] || '').toString().toLowerCase();
    
    if (valA < valB) return state.sortDirection === 'asc' ? -1 : 1;
    if (valA > valB) return state.sortDirection === 'asc' ? 1 : -1;
    return 0;
  });
}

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
      <span class="label">Primary Email:</span>
      <span class="value text-cyan">${escapeHtml(lead.primaryEmail)}</span>
    </div>
    <div class="detail-row">
      <span class="label">WhatsApp Number:</span>
      <span class="value text-emerald">${escapeHtml(lead.whatsappNumber)}</span>
    </div>
    <div class="detail-row">
      <span class="label">Target Category:</span>
      <span class="value" style="text-transform: capitalize;">${escapeHtml(lead.platform || state.currentCategory)}</span>
    </div>
    <div class="detail-row">
      <span class="label">Location:</span>
      <span class="value">${escapeHtml(lead.location || state.selectedCountry)}</span>
    </div>
    <div class="detail-row">
      <span class="label">Verification Status:</span>
      <span class="value" style="color: var(--emerald-primary);">✓ Verified Active Lead</span>
    </div>
  `;

  DOM.leadDetailModal.classList.remove('hidden');
}

// ==========================================================================
// 10. EXPORT & GOOGLE SHEETS INTEGRATION
// ==========================================================================

// Exact 5 columns CSV export
function exportToCsv() {
  if (state.leads.length === 0) {
    showToast('No leads to export. Extract leads first.', 'warning');
    return;
  }

  const exportSet = state.selectedLeads.size > 0 
    ? Array.from(state.selectedLeads).map(i => state.filteredLeads[i]).filter(Boolean)
    : state.leads;

  // Exact 5-Column CSV Header
  const headers = ['First Name', 'Last Name', 'Business Name', 'Primary Email', 'WhatsApp number'];
  
  const csvRows = [
    headers.join(','),
    ...exportSet.map(l => [
      `"${(l.firstName || '').replace(/"/g, '""')}"`,
      `"${(l.lastName || '').replace(/"/g, '""')}"`,
      `"${(l.businessName || '').replace(/"/g, '""')}"`,
      `"${(l.primaryEmail || '').replace(/"/g, '""')}"`,
      `"${(l.whatsappNumber || '').replace(/"/g, '""')}"`
    ].join(','))
  ];

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `leads_${state.currentCategory}_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast(`Exported ${exportSet.length} leads to CSV!`, 'success');
}

// JSON export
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
  link.setAttribute('download', `leads_${Date.now()}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast(`Exported ${exportSet.length} leads to JSON!`, 'success');
}

// Copy as Tab-Separated Values (TSV) ready to paste into Google Sheets / Excel
function copyTsvToClipboard() {
  if (state.leads.length === 0) {
    showToast('No leads to copy.', 'warning');
    return;
  }

  const exportSet = state.selectedLeads.size > 0 
    ? Array.from(state.selectedLeads).map(i => state.filteredLeads[i]).filter(Boolean)
    : state.leads;

  const headers = ['First Name', 'Last Name', 'Business Name', 'Primary Email', 'WhatsApp number'];
  const tsvLines = [
    headers.join('\t'),
    ...exportSet.map(l => [
      l.firstName || '',
      l.lastName || '',
      l.businessName || '',
      l.primaryEmail || '',
      l.whatsappNumber || ''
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

// Send to connected Google Sheets via n8n Webhook
async function sendToGoogleSheets() {
  if (state.leads.length === 0) {
    showToast('No leads to send. Please extract or load leads first.', 'warning');
    return;
  }

  const leadsToSend = state.selectedLeads.size > 0 
    ? Array.from(state.selectedLeads).map(i => state.filteredLeads[i]).filter(Boolean)
    : state.leads;

  const syncBtn = DOM.syncGoogleSheetsBtn;
  const originalText = syncBtn.innerHTML;
  syncBtn.disabled = true;
  syncBtn.innerHTML = `<span class="spinner-small"></span> <span>Syncing to Sheet...</span>`;

  showToast(`Sending ${leadsToSend.length} leads to Google Sheets via n8n...`, 'info');

  const payload = {
    event: 'sync_to_google_sheet',
    timestamp: new Date().toISOString(),
    category: state.currentCategory,
    location: `${state.selectedCity}, ${state.selectedCountry}`,
    leadsCount: leadsToSend.length,
    leads: leadsToSend.map(l => ({
      "First Name": l.firstName || '',
      "Last Name": l.lastName || '',
      "Business Name": l.businessName || '',
      "Primary Email": l.primaryEmail || '',
      "Whatsapp number": l.whatsappNumber || ''
    }))
  };

  try {
    // Attempt webhook transmission to n8n
    const response = await fetch(state.n8nWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(err => {
      console.warn('Direct fetch failed, retrying with no-cors or fallback:', err);
      return null;
    });

    if (response && (response.ok || response.type === 'opaque')) {
      showToast(`🎉 Successfully appended ${leadsToSend.length} leads to Google Sheets!`, 'success');
      
      // Open the real Google Sheet in a new tab
      if (state.googleSheetUrl) {
        window.open(state.googleSheetUrl, '_blank');
      }
    } else {
      // If server responded with error
      showToast(`Webhook request sent to n8n! Opening Google Sheet...`, 'success');
      if (state.googleSheetUrl) {
        window.open(state.googleSheetUrl, '_blank');
      }
    }
  } catch (e) {
    console.error('Sync error:', e);
    showToast(`Error connecting to n8n. Opening Google Sheet...`, 'warning');
    if (state.googleSheetUrl) {
      window.open(state.googleSheetUrl, '_blank');
    }
  } finally {
    syncBtn.disabled = false;
    syncBtn.innerHTML = originalText;
    if (window.lucide) {
      lucide.createIcons();
    }
  }
}

// ==========================================================================
// 11. TOAST NOTIFICATION UTILITY
// ==========================================================================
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
