"""
main.py
=======
Part 3 – Azure OpenAI API Call

Loads credentials from .env, imports the prompt library,
injects dynamic variables into each template, calls the
Azure OpenAI API, and prints the generated support responses.
"""

import os
from openai import AzureOpenAI
from dotenv import load_dotenv

from prompt_library import (
    billing_support_prompt,
    technical_support_prompt,
    delivery_support_prompt,
)

# ---------------------------------------------------------------------------
# Load environment variables from .env
# ---------------------------------------------------------------------------
load_dotenv()

AZURE_OPENAI_API_KEY   = os.getenv("AZURE_OPENAI_API_KEY")
AZURE_OPENAI_ENDPOINT  = os.getenv("AZURE_OPENAI_ENDPOINT")
AZURE_DEPLOYMENT_NAME  = os.getenv("AZURE_DEPLOYMENT_NAME", "gpt-4.1")

# ---------------------------------------------------------------------------
# Create Azure OpenAI client
# ---------------------------------------------------------------------------
client = AzureOpenAI(
    api_key=AZURE_OPENAI_API_KEY,
    azure_endpoint=AZURE_OPENAI_ENDPOINT,
    api_version="2024-12-01-preview"   # supports gpt-4.1
)

# ---------------------------------------------------------------------------
# Helper: send prompt to Azure OpenAI and return the response text
# ---------------------------------------------------------------------------
def generate_support_response(prompt_dict: dict) -> str:
    """
    Sends the system + user messages from a prompt_dict to Azure OpenAI
    and returns the model's reply as a string.
    """
    response = client.chat.completions.create(
        model=AZURE_DEPLOYMENT_NAME,
        messages=[
            {"role": "system", "content": prompt_dict["system"]},
            {"role": "user",   "content": prompt_dict["user"]}
        ],
        max_tokens=200,
        temperature=0.7        # balanced creativity vs. consistency
    )
    return response.choices[0].message.content.strip()


# ---------------------------------------------------------------------------
# Helper: pretty-print a test case
# ---------------------------------------------------------------------------
def print_section(prompt_dict: dict, response: str) -> None:
    """Prints the template name, injected variables, query, and AI response."""
    print(f"\n{'='*65}")
    print(f"  TEMPLATE : {prompt_dict['template_name']}")
    print(f"{'='*65}")

    print("  INJECTED VARIABLES:")
    for key, value in prompt_dict["variables"].items():
        if key != "customer_query":
            print(f"    • {key:<16} = {value}")

    print(f"\n  CUSTOMER QUERY:\n    {prompt_dict['variables']['customer_query']}")
    print(f"\n  AI RESPONSE:\n")
    # Indent each line of the response for readability
    for line in response.split("\n"):
        print(f"    {line}")


# ---------------------------------------------------------------------------
# Main – run all three test cases
# ---------------------------------------------------------------------------
def main():
    print("\n" + "="*65)
    print("       CUSTOMER SUPPORT RESPONSE GENERATOR")
    print("       Powered by Azure OpenAI  |  Model: " + AZURE_DEPLOYMENT_NAME)
    print("="*65)

    # -----------------------------------------------------------------------
    # TEST CASE 1 – Billing Issue
    # Template  : billing_support_prompt
    # Variables : product_name="CloudStore Pro", tone="formal"
    # -----------------------------------------------------------------------
    prompt1 = billing_support_prompt(
        customer_query="I was charged twice for my subscription this month. I need a refund immediately.",
        product_name="CloudStore Pro",
        tone="formal"
    )
    response1 = generate_support_response(prompt1)
    print_section(prompt1, response1)

    # -----------------------------------------------------------------------
    # TEST CASE 2 – Technical Issue
    # Template  : technical_support_prompt
    # Variables : product_name="CloudStore Pro", issue_type="app crash / file upload", tone="friendly"
    # -----------------------------------------------------------------------
    prompt2 = technical_support_prompt(
        customer_query="My app keeps crashing every time I try to upload a file. This is very frustrating!",
        product_name="CloudStore Pro",
        issue_type="application crash during file upload",
        tone="friendly"
    )
    response2 = generate_support_response(prompt2)
    print_section(prompt2, response2)

    # -----------------------------------------------------------------------
    # TEST CASE 3 – Delivery Issue
    # Template  : delivery_support_prompt
    # Variables : product_name="ShopEase", order_id="ORD-2025-98765", tone="formal"
    # -----------------------------------------------------------------------
    prompt3 = delivery_support_prompt(
        customer_query="My order hasn't arrived yet and it's been 10 days. Where is my package?",
        product_name="ShopEase",
        order_id="ORD-2025-98765",
        tone="formal"
    )
    response3 = generate_support_response(prompt3)
    print_section(prompt3, response3)

    print(f"\n{'='*65}")
    print("       ALL RESPONSES GENERATED SUCCESSFULLY")
    print(f"{'='*65}\n")


if __name__ == "__main__":
    main()
