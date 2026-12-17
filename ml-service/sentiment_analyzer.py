import os
import json
import time
from google import genai
from google.genai import errors
from dotenv import load_dotenv

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

ASPECTS = ["size", "quality", "delivery", "comfort", "price", "durability", "packaging", "other"]

def analyze_review(review_text, max_retries=5):
    prompt = f"""You are analyzing an e-commerce product review. Given the review text below, respond ONLY with a valid JSON object (no markdown, no backticks, no explanation) in this exact format:

{{"sentiment": "positive" | "negative" | "neutral", "aspect": one of {ASPECTS}}}

Review: "{review_text}"

Rules:
- sentiment reflects the overall tone of the review
- aspect is the single most relevant topic the review is about (pick the closest match from the list, use "other" if none fit)
- Respond with ONLY the JSON object, nothing else
"""

    for attempt in range(max_retries):
        try:
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt
            )

            raw_text = response.text.strip()
            raw_text = raw_text.replace("```json", "").replace("```", "").strip()

            try:
                result = json.loads(raw_text)
                return {
                    "sentiment": result.get("sentiment", "neutral"),
                    "aspect": result.get("aspect", "other")
                }
            except json.JSONDecodeError:
                return {"sentiment": "neutral", "aspect": "other"}

        except errors.ClientError as e:
            if "RESOURCE_EXHAUSTED" in str(e) or "429" in str(e):
                wait_time = 15 * (attempt + 1)
                print(f"Rate limited. Waiting {wait_time}s before retry {attempt + 1}/{max_retries}...")
                time.sleep(wait_time)
                continue
            else:
                raise

    # If all retries exhausted, return a safe default instead of crashing
    print("Max retries exceeded for this review. Defaulting to neutral/other.")
    return {"sentiment": "neutral", "aspect": "other"}