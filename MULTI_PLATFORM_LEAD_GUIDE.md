# 🚀 Multi-Platform AI Lead Generation Agent (Guide & Documentation)

Welcome to the **Multi-Platform AI Lead Generation Agent** for n8n! This workflow extracts verified business and decision-maker leads across **LinkedIn, Facebook, Instagram, Twitter (X), Reddit, Google Search, and Google Maps** directly into **Google Sheets** in batches of **up to 100+ leads per search**.

---

## 📁 Workflow Files

| File | Description |
| :--- | :--- |
| **[`multi_platform_ai_lead_workflow.json`](file:///d:/New%20Volume/Local%20Disk/n8n/Lead%20agent/multi_platform_ai_lead_workflow.json)** | Complete, ready-to-import n8n workflow file with 10-page deep pagination & Gemini 3.6 Flash. |
| **[`test_workflow_logic.js`](file:///d:/New%20Volume/Local%20Disk/n8n/Lead%20agent/test_workflow_logic.js)** | Unit test suite validating query builder, routing, and AI fallback parsers. |

---

## 🌟 Key Features

1. **Deep Search Pagination (100 Leads per Search):**
   - Automatically loops through **10 pages of search results** by default, retrieving up to 100 leads per query.
2. **Google Gemini 3.6 Flash AI Extraction:**
   - Extracts:
     - `First Name` & `Last Name` (Decision Maker / Doctor / Owner)
     - `Business Name` (Company / Brand)
     - `Primary Email` (Clean, verified email)
     - `Whatsapp number` (Direct contact / mobile / phone)
3. **Exact 5-Column Google Sheets Output:**
   - Appends cleanly into your Google Sheets columns:
     1. `First Name`
     2. `Last Name`
     3. `Business Name`
     4. `Primary Email`
     5. `Whatsapp number`

---

## 💬 Sample Prompts (High Volume 50 - 100+ Leads)

### 1. LinkedIn Leads (100 Leads)
```text
LinkedIn real estate agents in Dubai
Find 100 LinkedIn marketing agency founders in New York
```

### 2. Instagram Brands (100 Leads)
```text
Instagram luxury fashion boutique stores USA
Instagram fitness coaches in Australia
```

### 3. Facebook Leads (100 Leads)
```text
Facebook plumbing contractors in Texas
Facebook dental clinics in Toronto
```

### 4. Twitter / X Leads (100 Leads)
```text
Twitter AI startup founders
Twitter web3 developers
```

### 5. Reddit Intent Buyers (100 Leads)
```text
Reddit looking for web designer
Reddit need SEO agency
```

### 6. Google Maps (Local Businesses)
```text
Google Maps Italian restaurants in Chicago
Google Maps dental clinics in London
```
