"""
api.py
======
Flask REST API backend for the Customer Support Response Generator.
Exposes a single POST /api/generate endpoint that the React frontend calls.
"""

import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from openai import AzureOpenAI
from dotenv import load_dotenv

from prompt_library import (
    billing_support_prompt,
    technical_support_prompt,
    delivery_support_prompt,
)

# ---------------------------------------------------------------------------
# Setup
# ---------------------------------------------------------------------------
load_dotenv()

app = Flask(__name__)
CORS(app)   # allow requests from the React dev server (localhost:5173)

client = AzureOpenAI(
    api_key=os.getenv("AZURE_OPENAI_API_KEY"),
    azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT"),
    api_version="2024-12-01-preview"
)
DEPLOYMENT = os.getenv("AZURE_DEPLOYMENT_NAME", "gpt-4.1")


# ---------------------------------------------------------------------------
# Helper
# ---------------------------------------------------------------------------
def call_openai(prompt_dict: dict) -> str:
    response = client.chat.completions.create(
        model=DEPLOYMENT,
        messages=[
            {"role": "system", "content": prompt_dict["system"]},
            {"role": "user",   "content": prompt_dict["user"]}
        ],
        max_tokens=200,
        temperature=0.7
    )
    return response.choices[0].message.content.strip()


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@app.route("/api/generate", methods=["POST"])
def generate():
    """
    Expected JSON body:
    {
        "template":       "billing" | "technical" | "delivery",
        "customer_query": "...",
        "product_name":   "...",
        "tone":           "formal" | "friendly",
        "issue_type":     "..."      (required for technical),
        "order_id":       "..."      (optional for delivery)
    }
    """
    data = request.get_json(force=True)

    template       = data.get("template", "billing")
    customer_query = data.get("customer_query", "").strip()
    product_name   = data.get("product_name", "Our Company").strip()
    tone           = data.get("tone", "formal")
    issue_type     = data.get("issue_type", "general issue").strip()
    order_id       = data.get("order_id", "N/A").strip()

    if not customer_query:
        return jsonify({"error": "customer_query is required"}), 400

    if template == "billing":
        prompt_dict = billing_support_prompt(customer_query, product_name, tone)
    elif template == "technical":
        prompt_dict = technical_support_prompt(customer_query, product_name, issue_type, tone)
    elif template == "delivery":
        prompt_dict = delivery_support_prompt(customer_query, product_name, order_id, tone)
    else:
        return jsonify({"error": f"Unknown template: {template}"}), 400

    try:
        response_text = call_openai(prompt_dict)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

    return jsonify({
        "template":  prompt_dict["template_name"],
        "variables": prompt_dict["variables"],
        "response":  response_text
    })


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "model": DEPLOYMENT})


# ---------------------------------------------------------------------------
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
