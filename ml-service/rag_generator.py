import os
import time
from google import genai
from google.genai import errors
from dotenv import load_dotenv

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

def generate_rag_answer(question, context_chunks, max_retries=5):
    context_text = "\n\n---\n\n".join(context_chunks)

    prompt = f"""You are an e-commerce store analytics assistant. A store owner is asking you a question about their products. Use ONLY the context below to answer - do not make up information that isn't in the context.

Context (relevant products and their customer reviews):
{context_text}

Store owner's question: {question}

Instructions:
- Answer directly and specifically, referencing actual product names and details from the context
- If the context doesn't contain enough information to answer confidently, say so clearly
- Keep the answer concise (3-5 sentences) and actionable, like advice from a knowledgeable store consultant
- Do not mention "the context" or "the provided information" - just answer naturally as if you know the store's data
"""

    for attempt in range(max_retries):
        try:
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt
            )
            return response.text.strip()

        except errors.ClientError as e:
            if "RESOURCE_EXHAUSTED" in str(e) or "429" in str(e):
                wait_time = 15 * (attempt + 1)
                print(f"Rate limited on chat generation. Waiting {wait_time}s before retry {attempt + 1}/{max_retries}...")
                time.sleep(wait_time)
                continue
            else:
                raise

    return "I'm having trouble generating an answer right now due to rate limits. Please try again in a moment."