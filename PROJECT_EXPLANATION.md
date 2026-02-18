# Customer Support Response Generator — Complete Project Explanation

> **Interview-Ready Deep Dive** | Week 4 Assignment | Azure OpenAI + Flask + React + MUI

---

## One-Line Interview Summary

> *"I built a full-stack AI application where a React frontend lets users select a support category and submit a customer query, which is sent to a Flask REST API that injects the query into an enterprise-grade, constraint-based prompt template and calls Azure OpenAI's GPT-4.1 to generate a professional, safe, and structured customer support reply — all with reusable, parameterized prompts that enforce tone, word limits, and safety rules."*

---

## Table of Contents

1. [What Is This Project?](#1-what-is-this-project)
2. [Tech Stack — What Was Used & Why](#2-tech-stack--what-was-used--why)
3. [Full Project Flow (End-to-End)](#3-full-project-flow-end-to-end)
4. [Python Code Deep Dive](#4-python-code-deep-dive)
   - [prompt_library.py](#41-prompt_librarypy--the-brain)
   - [api.py](#42-apipy--the-bridge)
   - [main.py](#43-mainpy--the-cli-tester)
5. [Frontend Deep Dive](#5-frontend-deep-dive)
   - [Component Architecture](#51-component-architecture)
   - [QueryForm.jsx](#52-queryformjsx)
   - [ResponseDisplay.jsx](#53-responsedisplayjsx)
6. [How the Prompt Engineering Works](#6-how-the-prompt-engineering-works)
7. [Difficulties Faced & How They Were Solved](#7-difficulties-faced--how-they-were-solved)
8. [Interview Q&A Cheatsheet](#8-interview-qa-cheatsheet)

---

## 1. What Is This Project?

A **full-stack AI application** that automates customer support replies using Azure OpenAI (GPT-4.1).

Instead of a human agent typing the same polite responses repeatedly, this system:

1. Takes the customer's raw complaint or query as input
2. Injects it into a carefully engineered prompt template
3. Sends it to GPT-4.1 via the Azure OpenAI API
4. Returns a professional, constrained, enterprise-safe reply

**Real-world analogy:** Think of it as an AI-powered email draft tool that a customer support team can use to generate replies to hundreds of queries instantly — all following company tone and safety policies.

---

## 2. Tech Stack — What Was Used & Why

| Layer | Technology | Why This? |
|---|---|---|
| **AI Model** | Azure OpenAI — GPT-4.1 | Enterprise-grade LLM, hosted on Microsoft Azure, safe for business use |
| **AI SDK** | `openai` Python package | Official SDK to communicate with OpenAI/Azure OpenAI APIs |
| **Backend** | Flask (Python) | Lightweight web framework — perfect for building REST APIs quickly |
| **CORS Handler** | `flask-cors` | Allows the React app (port 5173) to talk to Flask (port 5000) — browsers block this by default |
| **Env Management** | `python-dotenv` | Keeps API keys out of code — loads them from a `.env` file |
| **Frontend** | React + Vite | React for UI components; Vite for ultra-fast development server |
| **UI Library** | Material UI (MUI) | Google Material Design components — professional look with zero custom CSS |
| **HTTP Client** | Axios | Makes API calls from React to Flask cleanly with promise-based syntax |
| **Proxy** | Vite proxy config | Routes `/api/` calls from React → Flask so we don't hardcode ports |

---

## 3. Full Project Flow (End-to-End)

```
User fills form in Browser (React)
        │
        │  HTTP POST /api/generate  (JSON payload)
        ▼
  Flask API  (api.py  — port 5000)
        │
        │  Picks the right prompt template
        │  Injects variables (query, product name, tone...)
        ▼
  prompt_library.py
        │
        │  Returns a structured { system, user } message dict
        ▼
  Flask sends the messages to Azure OpenAI
        │
        │  Azure OpenAI (GPT-4.1) processes the prompt
        ▼
  Flask receives the AI response
        │
        │  Returns JSON { template, variables, response }
        ▼
  React renders the response in the UI card
        │
        ▼
  User sees a polished, professional support reply
```

**Two servers always run in parallel:**

| Server | Command | Port | Role |
|---|---|---|---|
| Flask | `python api.py` | `5000` | Handles AI logic, talks to Azure |
| Vite/React | `npm run dev` | `5173` | Serves the browser UI |

---

## 4. Python Code Deep Dive

### 4.1 `prompt_library.py` — The Brain

This file is the **heart of the assignment**. It implements *Part 1 (Prompt Library)* and *Part 2 (Parameterization)*.

#### What is Prompt Engineering?

Prompt engineering is the practice of **designing the instructions you give to an AI model** so it behaves exactly how you want. A bad prompt gives vague or unreliable output. A good, structured prompt gives consistent, enterprise-safe responses every time.

#### Structure of Every Prompt Template

Every template function follows the same pattern:

```python
def billing_support_prompt(customer_query, product_name, tone="formal") -> dict:
```

It returns a Python dictionary with:

```python
{
    "template_name": "Billing Support",
    "variables": { ... },   # what was injected — used for display
    "system": "...",        # instructions FOR the AI (its role + rules)
    "user": "..."           # the actual customer query (sent by the "user")
}
```

#### Why Two Separate Messages? (system vs user)

Azure OpenAI (and all GPT models) use a **chat format** with three roles:

| Role | Who Is It? | Purpose |
|---|---|---|
| `system` | You (the developer) | Sets the AI's personality, role, and strict rules |
| `user` | The end user | The actual question or input |
| `assistant` | The AI | The response generated |

**Example — system message:**
```
You are a Senior Billing Support Specialist at CloudStore Pro.

TASK: Generate a polite, professional response to the customer's billing query.

CONSTRAINTS:
1. Tone must be formal
2. Do NOT make false promises or guarantee refunds
3. Do NOT blame the customer
4. Do NOT provide legal or financial advice
5. Max 120 words
```

**Example — user message:**
```
Customer Query: I was charged twice for my subscription this month.
```

The AI sees both and produces a reply that respects every constraint.

#### Parameterization — How Variables Are Injected

Python **f-strings** are used for variable injection, just like mail merge in Word:

```python
# Static (hardcoded) version — BAD for reuse
"You are a support agent at CloudStore Pro."

# Parameterized version — GOOD, reusable
f"You are a support agent at {product_name}."
```

This means the **same template** can serve:
- CloudStore Pro's billing team
- ShopEase's delivery team  
- Any other company just by passing a different `product_name`

#### The Three Templates

| Function | Issue Type | Unique Variable |
|---|---|---|
| `billing_support_prompt()` | Billing / charges | — |
| `technical_support_prompt()` | App crashes, bugs | `issue_type` |
| `delivery_support_prompt()` | Late / missing orders | `order_id` |

---

### 4.2 `api.py` — The Bridge

This file connects the React frontend to Azure OpenAI. It is a **REST API** built with Flask.

#### What is Flask?

Flask is a Python web framework. In simple terms, it lets you write:

```python
@app.route("/api/generate", methods=["POST"])
def generate():
    # code that runs when someone calls POST /api/generate
```

Any client (browser, mobile app, curl) can now call this URL and get a response.

#### What is CORS and Why Is It Needed?

```python
from flask_cors import CORS
CORS(app)
```

**CORS = Cross-Origin Resource Sharing.**

Browsers have a built-in security rule: *"A webpage from port 5173 cannot call an API on port 5000 unless that server explicitly allows it."*

Without `CORS(app)`, every request from React → Flask would be blocked by the browser with an error like:
> `Access to XMLHttpRequest at 'http://localhost:5000' from origin 'http://localhost:5173' has been blocked by CORS policy`

`flask-cors` adds the necessary HTTP headers to tell the browser: *"This API is safe to call from any origin."*

#### The Azure OpenAI Client

```python
client = AzureOpenAI(
    api_key=os.getenv("AZURE_OPENAI_API_KEY"),
    azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT"),
    api_version="2024-12-01-preview"
)
```

- `api_key` — authenticates our request to Azure
- `azure_endpoint` — the unique URL of our Azure OpenAI resource
- `api_version` — Azure requires specifying which API version to use (unlike OpenAI.com)

#### The `/api/generate` Endpoint — Step by Step

```python
@app.route("/api/generate", methods=["POST"])
def generate():
    data = request.get_json()          # Step 1: read JSON body from React
    template = data.get("template")   # Step 2: which template was selected?

    # Step 3: build the prompt with injected variables
    if template == "billing":
        prompt_dict = billing_support_prompt(...)
    elif template == "technical":
        prompt_dict = technical_support_prompt(...)
    elif template == "delivery":
        prompt_dict = delivery_support_prompt(...)

    # Step 4: send to Azure OpenAI
    response_text = call_openai(prompt_dict)

    # Step 5: send the result back to React as JSON
    return jsonify({ "response": response_text, ... })
```

#### Why `.env` for API Keys?

```python
load_dotenv()
AZURE_OPENAI_API_KEY = os.getenv("AZURE_OPENAI_API_KEY")
```

**Never hardcode API keys in code.** If you push your code to GitHub with a hardcoded key, anyone can use it and rack up huge charges on your account. The `.env` file stays local and is added to `.gitignore`.

---

### 4.3 `main.py` — The CLI Tester

This is a **command-line testing tool** — used before the frontend was built. It demonstrates that the Python backend works standalone.

```python
prompt1 = billing_support_prompt(
    customer_query="I was charged twice...",
    product_name="CloudStore Pro",
    tone="formal"
)
response1 = generate_support_response(prompt1)
print(response1)
```

It serves as a **proof of concept** and is useful for debugging prompts without needing the browser open.

---

## 5. Frontend Deep Dive

The frontend is built with **React + Vite + Material UI**.

### 5.1 Component Architecture

```
App.jsx                          ← Root: holds all state (result, loading, error)
  │
  ├── QueryForm.jsx              ← Left panel: user inputs form
  │     ├── Template Selector    ← 3 clickable cards (Billing / Technical / Delivery)
  │     ├── Customer Query       ← Multiline text field
  │     ├── Product Name         ← Text input
  │     ├── Issue Type           ← Dropdown (only for Technical)
  │     ├── Order ID             ← Text input (only for Delivery)
  │     ├── Tone Selector        ← Radio buttons (Formal / Friendly)
  │     └── Submit Button        ← Calls POST /api/generate
  │
  └── ResponseDisplay.jsx        ← Right panel: shows AI response
        ├── Loading Skeleton     ← Shown while waiting for API
        ├── Empty State          ← Shown before first submission
        ├── Error Alert          ← Shown if API call fails
        └── Result Card          ← Template name, variables, query echo, AI reply, word count, copy button
```

### 5.2 `QueryForm.jsx`

**State management (React `useState`):**

```javascript
const [template, setTemplate]           = useState('billing')   // which template
const [customerQuery, setCustomerQuery] = useState('')           // the complaint text
const [tone, setTone]                   = useState('formal')     // formal or friendly
// ... etc
```

**Conditional rendering** — fields appear/disappear based on selected template:

```jsx
{template === 'technical' && (
  <Select ...>  {/* Issue Type dropdown — only for Technical */}
)}

{template === 'delivery' && (
  <TextField ... />  {/* Order ID — only for Delivery */}
)}
```

This keeps the form clean and relevant to what the user actually needs.

**The API call using Axios:**

```javascript
const { data } = await axios.post('/api/generate', {
    template,
    customer_query: customerQuery,
    product_name: productName,
    tone,
    issue_type: issueType,
    order_id: orderId
})
onResult(data)   // lift state up to App.jsx → passed to ResponseDisplay
```

Note: `/api/generate` — no hostname — the Vite proxy automatically forwards this to `http://localhost:5000/api/generate`.

### 5.3 `ResponseDisplay.jsx`

Three distinct **UI states**:

| State | What the User Sees |
|---|---|
| `loading = true` | Animated skeleton lines + spinner — "Generating via Azure OpenAI..." |
| `error != null` | Red MUI Alert with the error message |
| `result != null` | Full response card with chips, query echo, AI response, word count |

The **copy button** uses the browser Clipboard API:

```javascript
navigator.clipboard.writeText(result.response)
```

---

## 6. How the Prompt Engineering Works

This is the **core skill being tested** in this assignment.

#### Why Constraints Matter

Without constraints, GPT might:
- Promise a full refund (legal liability)
- Say "that's your fault for not reading the terms" (customer blame)
- Respond in 500 words (unusable for support tickets)
- Give financial or legal advice (compliance violation)

With constraints in the system prompt, all of these are prevented **automatically** for every query.

#### The ROLE → TASK → CONSTRAINTS Pattern

```
ROLE:       "You are a Senior Billing Support Specialist at {product_name}."
            ↳ Gives the AI an identity and context

TASK:       "Generate a polite, professional response to the customer's billing query."
            ↳ Clear single objective — no ambiguity

CONSTRAINTS: 1. Tone must be {tone}
             2. Do NOT make false promises
             3. Do NOT blame the customer
             4. Do NOT give legal/financial advice
             5. Max 120 words
             6. End with one actionable next step
            ↳ Hard rules the model must follow
```

This pattern makes the prompt behave like an **enterprise AI component**, not a casual chatbot.

---

## 7. Difficulties Faced & How They Were Solved

### Problem 1 — `ModuleNotFoundError: No module named 'flask_cors'`

**What happened:** Even after running `pip install flask-cors`, the module wasn't found because the terminal had a different Python environment active than the one where the packages were installed.

**Root cause:** Windows can have multiple Python installations, and `pip` might install to Python 3.11 while `python.exe` points to Python 3.14.

**Fix:** Explicitly used the full path to the correct Python executable:
```powershell
C:/Users/HP/AppData/Local/Programs/Python/Python314/python.exe -m pip install flask-cors
```
Using `-m pip` ensures pip uses the **same Python that will run the script**.

---

### Problem 2 — React Cannot Talk to Flask (CORS Error)

**What happened:** The React app (port 5173) tried to call Flask (port 5000). The browser blocked it.

**Fix 1 — flask-cors on the backend:**
```python
from flask_cors import CORS
CORS(app)   # adds "Access-Control-Allow-Origin: *" header to all responses
```

**Fix 2 — Vite proxy so the browser never sees a cross-origin request:**
```javascript
// vite.config.js
server: {
  proxy: {
    '/api': { target: 'http://localhost:5000', changeOrigin: true }
  }
}
```
Now React calls `/api/generate` (same origin — no CORS) and Vite forwards it to Flask.

---

### Problem 3 — API Version Mismatch for GPT-4.1

**What happened:** Azure OpenAI requires a specific `api_version` parameter. Older versions don't support newer models like `gpt-4.1`.

**Fix:** Used `api_version="2024-12-01-preview"` which supports GPT-4.1.

---

### Problem 4 — Hardcoded Credentials

**What happened:** API keys and endpoints needed to be used in code, but hardcoding them is a security risk.

**Fix:** Used `python-dotenv` to load from `.env`:
```python
load_dotenv()
key = os.getenv("AZURE_OPENAI_API_KEY")
```
The `.env` file stays on the developer's machine and is never committed to Git.

---

### Problem 5 — Prompt Responses Varying Too Much

**What happened:** Without constraints, GPT gave inconsistent response lengths and sometimes made promises.

**Fix:** Added strict numbered constraints inside the system prompt:
- `"Response must NOT exceed 120 words"`
- `"Do NOT make false promises or guarantee refunds"`
- `"Always end with one actionable next step"`

This is the core concept of **prompt engineering for enterprise systems**.

---

## 8. Interview Q&A Cheatsheet

**Q: What is the difference between a system message and a user message?**  
> The system message is written by the developer and defines the AI's role, task, and constraints — it's never shown to the end user. The user message is the actual input from the customer. Together they form the full context the model uses to generate a response.

**Q: Why use Flask instead of just calling Azure OpenAI from React directly?**  
> Never expose API keys to the browser — any user can open DevTools and steal the key. Flask acts as a secure middle layer: React calls Flask, Flask calls Azure (with the key stored safely on the server), and returns only the response.

**Q: What is CORS and why was it needed?**  
> CORS (Cross-Origin Resource Sharing) is a browser security mechanism that blocks a web page on one port from calling an API on a different port. We solved it two ways: `flask-cors` adds the right HTTP headers server-side, and the Vite proxy routes API calls through the same port as the frontend so the browser never sees a cross-origin request at all.

**Q: What is prompt engineering?**  
> Prompt engineering is the practice of carefully designing the input to an AI model — including role definition, task description, and hard constraints — so it produces consistent, safe, and appropriate outputs for a specific use case.

**Q: How are prompts reusable across different companies or products?**  
> By using Python f-strings to parameterize the prompts. Variables like `{product_name}`, `{tone}`, and `{customer_query}` are injected at runtime, so the same template serves any company without code changes.

**Q: What is the purpose of `temperature=0.7` in the API call?**  
> Temperature controls creativity. `0` = deterministic and repetitive. `1` = very creative but unpredictable. `0.7` gives balanced, slightly varied but still professional responses — ideal for customer support.

**Q: Why was Vite used instead of Create React App?**  
> Vite is significantly faster — it uses native ES modules and only transpiles code on demand. It also has a built-in proxy feature that simplifies local development with a separate backend.

---

*End of Project Explanation*
