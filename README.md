# 🤖 Customer Support Response Generator

> **Full-Stack AI Application** | Azure OpenAI GPT-4.1 · Flask · React · Material UI

A prompt-based AI system that generates polite, professional, and enterprise-safe customer support responses automatically — built as a Week 4 assignment on **Prompt Engineering with Azure OpenAI**.

---

## 🚀 Live Demo Flow

```
User fills form (React UI)
    → Flask REST API receives the request
    → Prompt template is selected & variables injected
    → Azure OpenAI GPT-4.1 generates the response
    → Professional reply is displayed in the UI
```

---

## ✨ Features

- **3 Reusable Prompt Templates** — Billing, Technical, Delivery & Order Support
- **Parameterized Prompts** — dynamic injection of customer query, product name, tone, issue type, order ID
- **Enterprise Constraints** — no false promises, no customer blame, no legal advice, max 120 words
- **Formal / Friendly Tone Toggle** — switch response style instantly
- **Copy to Clipboard** — one-click copy of the generated response
- **Loading Skeletons** — smooth UX while waiting for the AI
- **Responsive Layout** — works on all screen sizes

---

## 🗂️ Project Structure

```
Customer_Support_Generator/
│
├── .env                        ← API credentials (NOT committed — see setup)
├── .gitignore
├── requirements.txt            ← Python dependencies
│
├── prompt_library.py           ← Part 1 & 2: Reusable prompt templates
├── api.py                      ← Part 3: Flask REST API backend
├── main.py                     ← CLI test runner
│
├── PROJECT_EXPLANATION.md      ← Full project deep-dive & interview guide
│
└── frontend/                   ← React + Vite + Material UI
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx            ← MUI theme + React root
        ├── App.jsx             ← Root component, state management
        └── components/
            ├── QueryForm.jsx        ← Input form
            └── ResponseDisplay.jsx  ← AI response card
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| AI Model | Azure OpenAI — GPT-4.1 |
| AI SDK | `openai` Python package |
| Backend | Flask (Python) |
| CORS | `flask-cors` |
| Env Security | `python-dotenv` |
| Frontend | React 18 + Vite 5 |
| UI Library | Material UI (MUI) v5 |
| HTTP Client | Axios |

---

## ⚙️ Setup & Run

### Prerequisites
- Python 3.10+
- Node.js 18+
- An Azure OpenAI resource with a deployed GPT model

### 1. Clone the Repository

```bash
git clone https://github.com/sweedalp/customer-support-response-generator.git
cd customer-support-response-generator
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```env
AZURE_OPENAI_API_KEY=your_api_key_here
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
AZURE_DEPLOYMENT_NAME=gpt-4.1
```

> ⚠️ **Never commit your `.env` file.** It is already in `.gitignore`.

### 3. Install Python Dependencies

```bash
pip install -r requirements.txt
```

### 4. Install Frontend Dependencies

```bash
cd frontend
npm install
cd ..
```

### 5. Run the Application

**Terminal 1 — Start Flask backend (port 5000):**
```bash
python api.py
```

**Terminal 2 — Start React frontend (port 5173):**
```bash
cd frontend
npm run dev
```

**Open in browser:** [http://localhost:5173](http://localhost:5173)

---

## 🔬 CLI Test (No Frontend Required)

To test all three prompt templates directly in the terminal:

```bash
python main.py
```

---

## 📋 Prompt Template Design

Each template follows the **ROLE → TASK → CONSTRAINTS** enterprise pattern:

```
ROLE:        "You are a Senior Billing Support Specialist at {product_name}."
TASK:        "Generate a polite, professional response to the customer's billing query."
CONSTRAINTS: 1. Tone must be {tone}
             2. Do NOT make false promises or guarantee refunds
             3. Do NOT blame the customer
             4. Do NOT provide legal or financial advice
             5. Response must NOT exceed 120 words
             6. Always end with one actionable next step
```

---

## 🎯 One-Line Interview Summary

> *"A full-stack AI application where a React frontend lets users select a support category and submit a customer query, which is sent to a Flask REST API that injects the query into an enterprise-grade, constraint-based prompt template and calls Azure OpenAI's GPT-4.1 to generate a professional, safe, and structured customer support reply."*

---

## 📖 Detailed Explanation

See [PROJECT_EXPLANATION.md](PROJECT_EXPLANATION.md) for a complete deep-dive covering:
- Full end-to-end project flow
- Python & React code walkthroughs
- Prompt engineering principles
- Difficulties faced & how they were solved
- Interview Q&A cheatsheet

---

## 👤 Author

**sweedalp** — Week 4 Assignment | Azure OpenAI Prompt Engineering
