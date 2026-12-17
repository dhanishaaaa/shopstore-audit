# ShopStore Audit

AI-powered e-commerce store intelligence system. It scores product listings for SEO, analyzes customer review sentiment, and answers questions about a store through a RAG chatbot.

## Features
* Rule-based SEO scoring (title, description, keywords, readability)
* Review sentiment and aspect extraction with Gemini
* Vector embeddings and similarity search with pgvector
* RAG chatbot grounded in product and review data
* Live Shopify product URL analyzer
* React dashboard with charts, chat, and URL analysis

## Tech Stack
* Frontend: React, Vite, Tailwind CSS, Recharts
* Backend: Node.js, Express, Prisma, pg
* ML service: Python, Flask, Google Gemini API
* Database: PostgreSQL with pgvector (Supabase)

## Project Structure
* frontend/    React dashboard
* backend/     Express API and Prisma schema
* ml-service/  Flask service for SEO scoring, sentiment, embeddings, RAG

## Setup
1. Copy backend/.env.example to backend/.env and fill in DATABASE_URL
2. Copy ml-service/.env.example to ml-service/.env and fill in GEMINI_API_KEY
3. Backend: cd backend, npm install, npx prisma db push, node index.js
4. ML service: cd ml-service, python -m venv venv, venv\Scripts\activate, pip install flask python-dotenv google-genai, python app.py
5. Frontend: cd frontend, npm install, npm run dev

## Notes
* Prisma is pinned to v6 (newer versions change the init flow)
* pgvector similarity queries use the pg driver directly, because Prisma raw queries returned truncated results through the Supabase pooler
* Gemini free tier allows 5 requests per minute, so batch jobs include delays and retries
