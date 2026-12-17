import re

def score_title(title):
    score = 20
    issues = []
    length = len(title)

    if length < 15:
        score -= 8
        issues.append("Title is too short — add more descriptive detail (aim for 40-60 characters).")
    elif length > 70:
        score -= 5
        issues.append("Title is too long — trim to under 70 characters for better display in search results.")

    word_count = len(title.split())
    if word_count < 3:
        score -= 6
        issues.append("Title is too generic — add specifics like material, use case, or key feature.")

    generic_words = ["item", "product", "thing", "stuff"]
    if any(w in title.lower() for w in generic_words):
        score -= 4
        issues.append("Title contains generic filler words — replace with specific product attributes.")

    return max(score, 0), issues


def score_description(description):
    score = 20
    issues = []
    length = len(description)

    if length < 50:
        score -= 12
        issues.append("Description is very sparse — add material, use case, sizing, and key benefits.")
    elif length < 120:
        score -= 6
        issues.append("Description is short — consider adding more detail to improve SEO ranking.")

    sentence_count = len(re.split(r'[.!?]+', description.strip())) - 1
    if sentence_count < 2:
        score -= 4
        issues.append("Description reads as a single fragment — expand into full sentences.")

    return max(score, 0), issues


def score_keywords(title, description, category):
    score = 20
    issues = []
    combined = (title + " " + description).lower()

    category_lower = category.lower()
    if category_lower not in combined:
        score -= 5
        issues.append(f"Neither title nor description mentions the category '{category}' — consider including it naturally.")

    material_keywords = ["cotton", "leather", "steel", "aluminum", "ceramic", "wool", "silk", "rubber", "plastic", "wood", "wireless", "bluetooth", "waterproof"]
    use_case_keywords = ["running", "gym", "office", "outdoor", "travel", "casual", "workout", "daily", "party", "music", "calls", "noise cancellation"]

    has_material = any(k in combined for k in material_keywords)
    has_use_case = any(k in combined for k in use_case_keywords)

    if not has_material:
        score -= 4
        issues.append("No material keywords found — mentioning material (e.g. cotton, steel) helps both SEO and buyer confidence.")
    if not has_use_case:
        score -= 4
        issues.append("No use-case keywords found — mentioning when/how it's used helps match buyer search intent.")

    return max(score, 0), issues


def score_readability(description):
    score = 20
    issues = []

    words = description.split()
    if len(words) == 0:
        return 0, ["Description is empty."]

    avg_word_length = sum(len(w) for w in words) / len(words)
    if avg_word_length > 7:
        score -= 5
        issues.append("Language is complex — simplify wording for easier scanning.")

    sentences = re.split(r'[.!?]+', description.strip())
    sentences = [s for s in sentences if s.strip()]
    if sentences:
        avg_sentence_length = len(words) / len(sentences)
        if avg_sentence_length > 25:
            score -= 5
            issues.append("Sentences are too long — break into shorter, scannable sentences.")

    return max(score, 0), issues


def calculate_seo_score(title, description, category, price, image_count):
    title_score, title_issues = score_title(title)
    desc_score, desc_issues = score_description(description)
    keyword_score, keyword_issues = score_keywords(title, description, category)
    readability_score, readability_issues = score_readability(description)

    if image_count < 3:
        keyword_issues.append(f"Only {image_count} image(s) — listings with 3+ images typically convert better.")

    total = title_score + desc_score + keyword_score + readability_score

    recommendations = title_issues + desc_issues + keyword_issues + readability_issues
    if not recommendations:
        recommendations = ["Listing looks solid — no major issues detected."]

    return {
        "titleScore": title_score,
        "descriptionScore": desc_score,
        "keywordScore": keyword_score,
        "readabilityScore": readability_score,
        "totalScore": total,
        "recommendations": recommendations
    }