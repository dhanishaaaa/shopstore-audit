# ShopStore Audit — API Reference

## Node backend (http://127.0.0.1:3001)

| Method | Endpoint | What it does |
|--------|----------|---------------|
| GET | `/health` | Health check |
| GET | `/api/products` | List all products with their SEO scores |
| POST | `/api/products/:id/score` | Score one product's SEO (calls Flask, saves to DB) |
| POST | `/api/products/score-all` | Score all products' SEO in one call |
| POST | `/api/reviews/analyze-all` | Sentiment/aspect analysis on unanalyzed reviews (13s delay per review, resumable) |
| GET | `/api/products/:id/aspect-summary` | Aspect + sentiment rollup for one product |
| GET | `/api/products/aspect-summary-all` | Aspect + sentiment rollup for all products |

## Flask ML service (http://127.0.0.1:5001)

| Method | Endpoint | What it does |
|--------|----------|---------------|
| GET | `/health` | Health check |
| POST | `/score-seo` | Rule-based SEO scoring (title/description/keywords/readability) |
| POST | `/analyze-review` | Gemini-based sentiment + aspect extraction for one review |

## Known constraints to remember

- Gemini free tier: 5 requests/minute — analyze-all has a 13s delay built in
- Supabase: use the **connection pooler URL** (port 6543) in `.env`, not the direct connection (port 5432) — direct connection has dropped mid-run before
- Prisma pinned to v6.19.3 — do NOT let npm auto-upgrade to v7/v8, it breaks `prisma init` and adds unwanted agent-skill folders

## Week 1 status: COMPLETE
All 15 products SEO-scored. All 49 reviews sentiment/aspect analyzed. Aggregation endpoint tested and confirmed working.

## Week 2 plan
- Day 8: pgvector setup + embedding generation
- Day 9: Retrieval logic (vector similarity search)
- Day 10: RAG chatbot endpoint (retrieval + Gemini generation)
- Day 11: Single-product-URL scraper (Shopify .json endpoint)
- Day 12: Frontend dashboard (product list, SEO scores, sentiment charts)
- Day 13: Frontend chatbot UI + full integration
- Day 14: Deploy (Vercel + Render + Supabase) + demo prep
