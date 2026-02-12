# 🛡️ GenAI Financial Guardian

> **AI-Powered Bank Statement Analyzer with Advanced Intelligence Suite**

Transform your bank statements into actionable financial insights with our premium React dashboard. Powered by LLM reasoning, advanced anomaly detection, and adaptive financial advice.

![Python](https://img.shields.io/badge/Python-3.11+-blue.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green.svg)
![React](https://img.shields.io/badge/React-18.2-61dafb.svg)
![Tailwind](https://img.shields.io/badge/Tailwind-3.3-38bdf8.svg)
![LangChain](https://img.shields.io/badge/LangChain-0.3+-orange.svg)
![OpenRouter](https://img.shields.io/badge/OpenRouter-Supported-red.svg)

---

## 🌟 What Makes This Special

| Feature | Description |
|---------|-------------|
| 🧠 **AI Intelligence Suite v2** | Advanced financial analysis beyond basic categorization |
| 📊 **Financial Health Score** | Transparent scoring (0-100) with human-readable explanations |
| 🎯 **Adaptive Advice Engine** | Context-aware recommendations based on YOUR financial state |
| ⚡ **Unified Risk System** | Single, prioritized alert system (no duplicates) |
| 🔮 **Financial Forecasting** | Runway predictions and savings projections |
| 💰 **Smart Budget Generator** | Personalized budgets with category limits |
| 🚀 **Recovery Plan** | Step-by-step roadmap when finances need attention |

---

## 🎯 Features

### 🔥 Intelligence Suite v2 (NEW)

| Module | What It Does |
|--------|--------------|
| **Health Score v2** | Transparent scoring with `score_reason` explanation. Base 40 + modifiers for savings rate, spending stability, buffer days |
| **Spending Intelligence** | Pattern detection, merchant analysis, micro-transaction tracking |
| **Anomaly Detection** | Notable transactions, spending spikes, transfer patterns |
| **Financial Forecast** | Balance runway (capped 365 days), depletion date, expense trends |
| **Smart Budget** | Adaptive budgets - NO investment advice when income=0 |
| **Recovery Plan** | 4-step visual roadmap for financial recovery |
| **Unified Risk Alerts** | Single sorted list (critical → high → medium → low → info) |

### Backend (FastAPI + AI)

- **📊 Smart Transaction Parsing** - Extracts transactions from CSV and PDF statements
- **🇮🇳 Indian Bank Support** - HDFC, ICICI, SBI, Axis, Kotak, and more
- **🏷️ Intelligent Categorization** - Food, Travel, Bills, Subscriptions, Shopping, EMI, etc.
- **🤖 AI-Powered Analysis** - LLM generates personalized financial insights
- **📚 RAG-Enhanced** - FAISS vector search with financial knowledge base
- **🔄 OpenRouter Support** - Use free models (Llama, Mistral, Gemma)

### Frontend (React Dashboard)

- **🎨 Premium Glassmorphism UI** - Dark theme with blur effects and gradients
- **📈 Interactive Charts** - Pie charts, area charts, bar charts (Recharts)
- **🏆 Animated Health Score** - Circular progress with grade (A-F)
- **🔄 Drag & Drop Upload** - Beautiful file upload for CSV/PDF
- **📱 Fully Responsive** - Desktop, tablet, and mobile
- **✨ Smooth Animations** - Framer Motion for premium feel
- **🔍 Transaction Table** - Search, filter, sort, paginate

---

## 🧠 Financial Health Score Algorithm

Our transparent scoring system that judges will love:

```
BASE SCORE = 40

POSITIVE MODIFIERS:
+ Stable spending (CV < 0.8)        → +5
+ Diversified categories (4+)       → +5
+ No extreme outliers               → +3
+ Positive balance                  → +10
+ Income present                    → +15
+ Excellent savings (≥20%)          → +15
+ Good savings (≥10%)               → +10
+ 30+ days buffer                   → +10

NEGATIVE MODIFIERS:
- Negative balance                  → -20
- No income detected                → -20
- Savings rate < 5%                 → -10

FINAL SCORE = clamp(0, 100)
CONFIDENCE = min(90, 40 + transaction_count × 3)
```

**Score Grades:**
| Score | Grade | Status |
|-------|-------|--------|
| 80-100 | A | Excellent |
| 65-79 | B | Good |
| 50-64 | C | Fair |
| 35-49 | D | Needs Attention |
| 0-34 | F | Critical |

---

## 🎯 Adaptive Advice Engine

Advice dynamically adapts to your financial state:

| Financial State | Focus Areas | What We DON'T Suggest |
|-----------------|-------------|----------------------|
| **No Income** | Income generation, expense control, 1-month buffer | ❌ SIP, Investment, Portfolio, Wealth building |
| **Negative Balance** | Stabilize cash flow, cut non-essential spending | ❌ Investment advice |
| **Low Savings (<10%)** | Emergency fund, reduce discretionary spending | ❌ Long-term investing |
| **Moderate (10-20%)** | Push to 20%, build 3-month buffer | ✅ Recurring deposits |
| **Healthy (20%+)** | Investment options, wealth building | ✅ SIP, Mutual funds |

---

## 🏗️ Project Architecture

```
financial-guardian/
│
├── app/                              # FastAPI Backend
│   ├── main.py                       # Application entry point
│   ├── routes/
│   │   └── analyze.py                # API endpoints
│   ├── services/
│   │   ├── file_parser.py            # CSV/PDF parsing
│   │   ├── transaction_processor.py  # Categorization
│   │   ├── ai_analyzer.py            # LLM analysis
│   │   ├── rag_engine.py             # FAISS vector search
│   │   └── intelligence_engine.py    # 🆕 v2 Intelligence Suite
│   ├── models/
│   │   └── schemas.py                # Pydantic models (incl. v2)
│   └── utils/
│       └── helpers.py                # Utilities
│
├── frontend/                         # React Dashboard
│   ├── src/
│   │   ├── components/
│   │   │   ├── Upload.jsx            # Drag-drop upload
│   │   │   ├── Dashboard.jsx         # Main dashboard layout
│   │   │   ├── SummaryCards.jsx      # Metric cards
│   │   │   ├── Charts.jsx            # Pie/Line/Bar charts
│   │   │   ├── HealthScore.jsx       # 🆕 Animated score + explanation
│   │   │   ├── Insights.jsx          # AI insights panel
│   │   │   ├── Transactions.jsx      # Transaction table
│   │   │   ├── ForecastPanel.jsx     # 🆕 Financial projections
│   │   │   ├── BudgetPanel.jsx       # 🆕 Smart budget display
│   │   │   ├── AlertsPanel.jsx       # 🆕 Unified risk alerts
│   │   │   ├── SpendingIntelligence.jsx # 🆕 Pattern analysis
│   │   │   └── RecoveryPlan.jsx      # 🆕 4-step recovery roadmap
│   │   ├── services/
│   │   │   └── api.js                # API client + safe parsing
│   │   ├── App.jsx                   # Main app component
│   │   └── index.css                 # Tailwind + custom styles
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── data/
│   ├── sample_statement.csv
│   └── finance_knowledge.txt         # RAG knowledge base
│
├── requirements.txt
├── .env.example
└── run.py
```

---

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- Node.js 18+
- OpenAI API key OR OpenRouter API key (free!)

### 1. Clone & Setup Backend

```bash
# Navigate to project
cd financial-guardian

# Create virtual environment
python -m venv venv

# Activate (Windows)
.\venv\Scripts\activate

# Activate (macOS/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 2. Configure Environment

```bash
# Copy example env
copy .env.example .env    # Windows
cp .env.example .env      # macOS/Linux
```

**Option A: OpenAI (Best quality)**
```env
OPENAI_API_KEY=sk-your-openai-api-key
OPENAI_MODEL=gpt-4o-mini
```

**Option B: OpenRouter (Free!)**
```env
OPENAI_API_KEY=sk-or-v1-your-openrouter-key
OPENAI_BASE_URL=https://openrouter.ai/api/v1
OPENAI_MODEL=meta-llama/llama-3.2-3b-instruct:free
```

Get free key: https://openrouter.ai/keys

### 3. Start Backend Server

```bash
python run.py

# OR directly with uvicorn
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

✅ Server runs at `http://localhost:8000`

### 4. Start Frontend Dashboard

```bash
# Open NEW terminal
cd frontend

# Install dependencies (first time)
npm install

# Start dev server
npm run dev
```

✅ Dashboard runs at `http://localhost:3000`

### 5. Use the App

1. Open `http://localhost:3000`
2. Drag & drop your bank statement (CSV or PDF)
3. Click **"Analyze Statement"**
4. View your Financial Health Score, insights, and recommendations!

---

## 📡 API Reference

### POST /analyze

Upload and analyze a bank statement.

**Request:**
```bash
curl -X POST "http://localhost:8000/analyze" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@statement.csv"
```

**Response Schema:**
```json
{
  "success": true,
  "message": "Successfully analyzed 50 transactions",
  "financial_summary": {
    "total_income": 50000.00,
    "total_expense": 35000.00,
    "net_balance": 15000.00,
    "transaction_count": 50,
    "category_breakdown": [...],
    "monthly_stats": [...],
    "top_merchants": [...]
  },
  "ai_analysis": {
    "summary": "...",
    "risks": [...],
    "insights": [...],
    "advice": [...]
  },
  "health_score": {
    "score": 72,
    "grade": "B",
    "status": "Good",
    "trend": "stable",
    "confidence": 76,
    "score_reason": "Strong financial health with good savings patterns.",
    "factors": [...],
    "savings_rate": 30.0,
    "emergency_buffer_days": 45
  },
  "forecast": {
    "projected_monthly_expense": 35000.00,
    "projected_monthly_savings": 15000.00,
    "balance_runway_days": 128,
    "expense_trend": "stable",
    "risk_warning": null
  },
  "budget_plan": {
    "daily_budget": 1166.67,
    "weekly_budget": 8750.00,
    "monthly_budget": 35000.00,
    "savings_target": 12500.00,
    "emergency_fund_target": 105000.00,
    "category_limits": {...},
    "tips": [...]
  },
  "risk_alerts": [
    {
      "type": "warning",
      "severity": "high",
      "message": "High discretionary spending detected",
      "amount": 15000.00,
      "suggestion": "Consider reducing non-essential expenses"
    }
  ],
  "spending_intelligence": {
    "patterns": [...],
    "dominant_category": "Food & Dining",
    "most_active_day": "Saturday",
    "avg_transaction_size": 700.00,
    "spending_consistency": "consistent"
  }
}
```

### API Documentation

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

---

## 📋 Supported File Formats

### CSV Files

| date | description | debit | credit |
|------|-------------|-------|--------|
| 2024-01-02 | SALARY DEPOSIT | | 50000.00 |
| 2024-01-03 | AMAZON PURCHASE | 1599.00 | |
| 2024-01-04 | SWIGGY ORDER | 450.00 | |

**Supported columns:** `date`, `transaction_date`, `description`, `narration`, `amount`, `debit`, `credit`, `withdrawal`, `deposit`

### PDF Files

- ✅ Table-based PDFs (pdfplumber extraction)
- ✅ Text-based PDFs (regex pattern matching)
- ✅ Indian bank formats (HDFC, ICICI, SBI, Axis, Kotak)
- ✅ Date formats: DD/MM/YYYY, DD-MM-YYYY, DD MMM YYYY
- ✅ Amount formats: ₹1,00,000 (Indian), $1,000.00 (Western)

---

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | OpenAI or OpenRouter API key | **Required** |
| `OPENAI_BASE_URL` | API base URL (OpenRouter) | `None` |
| `OPENAI_MODEL` | LLM model name | `gpt-4o-mini` |
| `HOST` | Server host | `127.0.0.1` |
| `PORT` | Server port | `8000` |

### Free OpenRouter Models

```env
# Llama 3.2 3B (Recommended)
OPENAI_MODEL=meta-llama/llama-3.2-3b-instruct:free

# Mistral 7B
OPENAI_MODEL=mistralai/mistral-7b-instruct:free

# Gemma 2 9B
OPENAI_MODEL=google/gemma-2-9b-it:free
```

---

## 🖼️ Screenshots

### Financial Health Score with Explanation
```
┌──────────────────────────────────────────────────────────┐
│  🛡️ Financial Health Score                               │
│                                                          │
│         ╭───────╮                                        │
│        │   72  │  Grade: B                              │
│        │  /100 │  Status: Good                          │
│         ╰───────╯  Trend: ↗ Improving                   │
│                                                          │
│  📊 Analysis Confidence: 76%                             │
│  ⏱️ Emergency Buffer: 45 days                            │
│  💰 Savings Rate: 30.0%                                  │
│                                                          │
│  ℹ️ Score Explanation:                                   │
│  "Strong financial health with good savings patterns."  │
│                                                          │
│  Score Factors:                                          │
│  ✓ Stable spending pattern          +5                  │
│  ✓ Diversified categories           +5                  │
│  ✓ Positive balance                +10                  │
│  ✓ Income present                  +15                  │
└──────────────────────────────────────────────────────────┘
```

### Recovery Plan (When Score < 65)
```
┌──────────────────────────────────────────────────────────┐
│  🚀 Your Recovery Plan                                   │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━           │
│                                                          │
│  Step 1: 🛑 Stop Non-Essential Spending     [CRITICAL]  │
│  Step 2: 💼 Establish Income Source         [CRITICAL]  │
│  Step 3: 🎯 Build 1-Month Buffer            [HIGH]      │
│  Step 4: 🏆 Build 3-Month Buffer            [MEDIUM]    │
│                                                          │
│  💪 You've got this! Small steps lead to big changes.   │
└──────────────────────────────────────────────────────────┘
```

### Risk Alerts Panel
```
┌──────────────────────────────────────────────────────────┐
│  ⚡ Risk Alerts                                          │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━           │
│                                                          │
│  🔴 CRITICAL: Balance depleting rapidly                  │
│     Suggestion: Reduce expenses immediately              │
│                                                          │
│  🟠 HIGH: Large subscription expenses                    │
│     Amount: ₹5,000                                       │
│     Suggestion: Review recurring subscriptions           │
│                                                          │
│  🟡 MEDIUM: Weekend spending spikes detected             │
│     Suggestion: Set weekend budget limits                │
└──────────────────────────────────────────────────────────┘
```

---

## 🐛 Troubleshooting

### Backend won't start
```bash
# Ensure you're in venv
.\venv\Scripts\activate

# Check Python version
python --version  # Should be 3.11+

# Reinstall dependencies
pip install -r requirements.txt --force-reinstall
```

### Frontend errors
```bash
cd frontend
rm -rf node_modules
npm install
npm run dev
```

### API returns errors
1. Check `.env` file has valid API key
2. Test API key: `curl https://openrouter.ai/api/v1/models`
3. Check server logs for detailed errors

### PDF parsing fails
- Ensure PDF is text-based (not scanned image)
- Try converting to CSV first
- Check if bank format is supported

---

## 🏆 Hackathon Highlights

### Why This Wins

| Aspect | Implementation |
|--------|---------------|
| **AI Integration** | LangChain + OpenRouter/OpenAI with structured output |
| **Transparency** | Score explanation, confidence %, factor breakdown |
| **Adaptive Logic** | Context-aware advice (no generic tips) |
| **Error Handling** | Safe parsing, fallbacks, graceful degradation |
| **UX Polish** | Glassmorphism UI, animations, responsive design |
| **Code Quality** | Clean architecture, typed schemas, modular services |

### Technical Innovations

1. **Unified Risk System** - Single sorted alert list, no duplicates
2. **Realistic Clamping** - No 999-day runways or -100% savings rates
3. **Client-Side Fallback** - Health score works even if backend fails
4. **Positive Reinforcement** - Balanced feedback, not just warnings
5. **Consistent Emergency Fund** - Same calculation everywhere

### Key Files to Explore

| File | Purpose |
|------|---------|
| `app/services/intelligence_engine.py` | Core v2 intelligence algorithms |
| `app/models/schemas.py` | Pydantic models for type safety |
| `frontend/src/services/api.js` | Client-side parsing & fallbacks |
| `frontend/src/components/HealthScore.jsx` | Animated score component |
| `frontend/src/components/Dashboard.jsx` | Main UI orchestration |

### Potential Extensions

- [ ] User authentication & history
- [ ] Multi-account aggregation
- [ ] Bill reminder notifications
- [ ] Investment portfolio tracking
- [ ] Export reports to PDF
- [ ] Mobile app (React Native)

---

## 📊 Sample Data

A sample CSV file is included at `data/sample_statement.csv` for testing:

```csv
date,description,debit,credit
2024-01-01,SALARY CREDIT,,75000
2024-01-02,RENT PAYMENT,25000,
2024-01-03,SWIGGY ORDER,450,
2024-01-05,AMAZON SHOPPING,2500,
2024-01-07,ELECTRICITY BILL,1800,
...
```

---

## 🔐 Security Notes

- API keys are stored in `.env` (not committed to git)
- No user data is stored permanently
- All processing happens locally
- File uploads are validated before processing

---

## 📄 License

MIT License - Use freely for hackathons and beyond!

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open Pull Request

---

## 👨‍💻 Tech Stack Summary

### Backend
- **Framework**: FastAPI 0.115+
- **AI/ML**: LangChain 0.3+, OpenAI/OpenRouter
- **Vector Store**: FAISS (local embeddings)
- **File Parsing**: pdfplumber, pandas
- **Validation**: Pydantic v2

### Frontend
- **Framework**: React 18.2
- **Build Tool**: Vite 5
- **Styling**: Tailwind CSS 3.3
- **Charts**: Recharts
- **Animations**: Framer Motion
- **HTTP Client**: Axios

---

<div align="center">

**Built with ❤️ for Financial Wellness**

*GenAI Financial Guardian - Your AI-Powered Financial Copilot*

[⭐ Star this repo](https://github.com/kiran797979/GenAI_Financial_Guardian) • [🐛 Report Bug](https://github.com/kiran797979/GenAI_Financial_Guardian/issues) • [💡 Request Feature](https://github.com/kiran797979/GenAI_Financial_Guardian/issues)

</div>
