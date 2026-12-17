from flask import Flask, request, jsonify
from seo_scorer import calculate_seo_score
from sentiment_analyzer import analyze_review
from embedding_generator import generate_embedding
from rag_generator import generate_rag_answer

app = Flask(__name__)

@app.route("/health")
def health():
    return {"status": "ok"}

@app.route("/score-seo", methods=["POST"])
def score_seo():
    data = request.get_json()

    title = data.get("title", "")
    description = data.get("description", "")
    category = data.get("category", "")
    price = data.get("price", 0)
    image_count = data.get("imageCount", 0)

    result = calculate_seo_score(title, description, category, price, image_count)
    return jsonify(result)

@app.route("/analyze-review", methods=["POST"])
def analyze_review_route():
    data = request.get_json()
    review_text = data.get("text", "")

    if not review_text:
        return jsonify({"error": "No review text provided"}), 400

    result = analyze_review(review_text)
    return jsonify(result)

@app.route("/generate-embedding", methods=["POST"])
def generate_embedding_route():
    data = request.get_json()
    text = data.get("text", "")

    if not text:
        return jsonify({"error": "No text provided"}), 400

    embedding = generate_embedding(text)

    if embedding is None:
        return jsonify({"error": "Failed to generate embedding"}), 500

    return jsonify({"embedding": embedding})

@app.route("/generate-answer", methods=["POST"])
def generate_answer_route():
    data = request.get_json()
    question = data.get("question", "")
    context_chunks = data.get("contextChunks", [])

    if not question:
        return jsonify({"error": "No question provided"}), 400

    if not context_chunks:
        return jsonify({"error": "No context chunks provided"}), 400

    answer = generate_rag_answer(question, context_chunks)
    return jsonify({"answer": answer})

if __name__ == "__main__":
    app.run(port=5001, debug=True)