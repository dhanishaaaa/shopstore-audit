require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');

const app = express();
const prisma = new PrismaClient();

const pgPool = new Pool({ connectionString: process.env.DATABASE_URL });

app.use(cors());
app.use(express.json());

const FLASK_URL = "http://127.0.0.1:5001";

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Get all products
app.get('/api/products', async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: { seoScore: true }
    });
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Score a single product's SEO
app.post('/api/products/:id/score', async (req, res) => {
  const { id } = req.params;

  try {
    const product = await prisma.product.findUnique({ where: { id } });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const flaskResponse = await axios.post(`${FLASK_URL}/score-seo`, {
      title: product.title,
      description: product.description,
      category: product.category,
      price: product.price,
      imageCount: product.imageCount
    });

    const scoreData = flaskResponse.data;

    const seoScore = await prisma.sEOScore.upsert({
      where: { productId: id },
      update: {
        titleScore: scoreData.titleScore,
        descriptionScore: scoreData.descriptionScore,
        keywordScore: scoreData.keywordScore,
        readabilityScore: scoreData.readabilityScore,
        totalScore: scoreData.totalScore,
        recommendations: scoreData.recommendations
      },
      create: {
        productId: id,
        titleScore: scoreData.titleScore,
        descriptionScore: scoreData.descriptionScore,
        keywordScore: scoreData.keywordScore,
        readabilityScore: scoreData.readabilityScore,
        totalScore: scoreData.totalScore,
        recommendations: scoreData.recommendations
      }
    });

    res.json(seoScore);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to score product' });
  }
});

// Score all products at once
app.post('/api/products/score-all', async (req, res) => {
  try {
    const products = await prisma.product.findMany();
    const results = [];

    for (const product of products) {
      const flaskResponse = await axios.post(`${FLASK_URL}/score-seo`, {
        title: product.title,
        description: product.description,
        category: product.category,
        price: product.price,
        imageCount: product.imageCount
      });

      const scoreData = flaskResponse.data;

      const seoScore = await prisma.sEOScore.upsert({
        where: { productId: product.id },
        update: {
          titleScore: scoreData.titleScore,
          descriptionScore: scoreData.descriptionScore,
          keywordScore: scoreData.keywordScore,
          readabilityScore: scoreData.readabilityScore,
          totalScore: scoreData.totalScore,
          recommendations: scoreData.recommendations
        },
        create: {
          productId: product.id,
          titleScore: scoreData.titleScore,
          descriptionScore: scoreData.descriptionScore,
          keywordScore: scoreData.keywordScore,
          readabilityScore: scoreData.readabilityScore,
          totalScore: scoreData.totalScore,
          recommendations: scoreData.recommendations
        }
      });

      results.push({ title: product.title, totalScore: seoScore.totalScore });
    }

    res.json({ scored: results.length, results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to score products' });
  }
});

// Analyze sentiment/aspect for all reviews that haven't been analyzed yet.
app.post('/api/reviews/analyze-all', async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { sentiment: null }
    });

    if (reviews.length === 0) {
      return res.json({ message: 'All reviews already analyzed.', analyzed: 0, results: [] });
    }

    console.log(`Found ${reviews.length} unanalyzed review(s). Starting...`);
    const results = [];

    for (let i = 0; i < reviews.length; i++) {
      const review = reviews[i];

      const flaskResponse = await axios.post(`${FLASK_URL}/analyze-review`, {
        text: review.text
      });

      const { sentiment, aspect } = flaskResponse.data;

      await prisma.review.update({
        where: { id: review.id },
        data: {
          sentiment: sentiment,
          aspects: { primary: aspect }
        }
      });

      console.log(`[${i + 1}/${reviews.length}] "${review.text.slice(0, 40)}..." -> ${sentiment} / ${aspect}`);
      results.push({ text: review.text.slice(0, 50), sentiment, aspect });

      if (i < reviews.length - 1) {
        await sleep(13000);
      }
    }

    res.json({ analyzed: results.length, results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to analyze reviews' });
  }
});

// Aggregate aspect + sentiment counts for a single product
app.get('/api/products/:id/aspect-summary', async (req, res) => {
  const { id } = req.params;

  try {
    const product = await prisma.product.findUnique({
      where: { id },
      include: { reviews: true }
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const summary = buildAspectSummary(product.reviews);

    res.json({
      productId: product.id,
      title: product.title,
      totalReviews: product.reviews.length,
      ...summary
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to build aspect summary' });
  }
});

// Aggregate aspect + sentiment counts for ALL products at once
app.get('/api/products/aspect-summary-all', async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: { reviews: true }
    });

    const results = products.map(product => {
      const summary = buildAspectSummary(product.reviews);
      return {
        productId: product.id,
        title: product.title,
        totalReviews: product.reviews.length,
        ...summary
      };
    });

    res.json({ products: results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to build aspect summaries' });
  }
});

// Helper: takes an array of Review records and returns aspect + sentiment counts
function buildAspectSummary(reviews) {
  const aspectCounts = {};
  let positiveCount = 0;
  let negativeCount = 0;
  let neutralCount = 0;

  for (const review of reviews) {
    if (!review.sentiment) continue;

    if (review.sentiment === 'positive') positiveCount++;
    else if (review.sentiment === 'negative') negativeCount++;
    else neutralCount++;

    const aspect = review.aspects?.primary || 'other';
    if (!aspectCounts[aspect]) {
      aspectCounts[aspect] = { positive: 0, negative: 0, neutral: 0, total: 0 };
    }
    aspectCounts[aspect][review.sentiment] = (aspectCounts[aspect][review.sentiment] || 0) + 1;
    aspectCounts[aspect].total++;
  }

  const analyzedTotal = positiveCount + negativeCount + neutralCount;
  const negativePercent = analyzedTotal > 0
    ? Math.round((negativeCount / analyzedTotal) * 100)
    : 0;

  const sortedAspects = Object.entries(aspectCounts)
    .map(([aspect, counts]) => ({ aspect, ...counts }))
    .sort((a, b) => b.total - a.total);

  return {
    sentimentBreakdown: { positive: positiveCount, negative: negativeCount, neutral: neutralCount },
    negativePercent,
    aspectBreakdown: sortedAspects
  };
}

// Helper: build a text "content chunk" for embedding purposes.
function buildProductContent(product) {
  const reviewLines = product.reviews
    .map(r => `- (${r.rating}/5${r.sentiment ? `, ${r.sentiment}` : ''}) ${r.text}`)
    .join('\n');

  return `Product: ${product.title}
Category: ${product.category}
Price: ₹${product.price}
Description: ${product.description}

Customer reviews:
${reviewLines || 'No reviews yet.'}`;
}

// Generate and store embeddings for all products that don't have one yet.
app.post('/api/embeddings/generate-all', async (req, res) => {
  try {
    const products = await prisma.product.findMany({ include: { reviews: true } });

    const existing = await prisma.$queryRawUnsafe(
      `SELECT product_id FROM product_embeddings WHERE content_type = 'product'`
    );
    const existingIds = new Set(existing.map(row => row.product_id));

    const toProcess = products.filter(p => !existingIds.has(p.id));

    if (toProcess.length === 0) {
      return res.json({ message: 'All products already have embeddings.', generated: 0 });
    }

    console.log(`Found ${toProcess.length} product(s) needing embeddings. Starting...`);
    const results = [];

    for (let i = 0; i < toProcess.length; i++) {
      const product = toProcess[i];
      const content = buildProductContent(product);

      const flaskResponse = await axios.post(`${FLASK_URL}/generate-embedding`, {
        text: content
      });

      const { embedding } = flaskResponse.data;
      const vectorLiteral = `[${embedding.join(',')}]`;

      await prisma.$executeRawUnsafe(
        `INSERT INTO product_embeddings (product_id, content, content_type, embedding)
         VALUES ($1, $2, 'product', $3::vector)`,
        product.id,
        content,
        vectorLiteral
      );

      console.log(`[${i + 1}/${toProcess.length}] Embedded: ${product.title}`);
      results.push({ title: product.title });

      if (i < toProcess.length - 1) {
        await sleep(6000);
      }
    }

    res.json({ generated: results.length, results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate embeddings' });
  }
});

// Shared helper: given a question, returns the top matching product chunks.
async function retrieveMatches(question, limit = 3) {
  const flaskResponse = await axios.post(`${FLASK_URL}/generate-embedding`, {
    text: question
  });

  const { embedding } = flaskResponse.data;

  if (!Array.isArray(embedding) || embedding.length !== 768) {
    throw new Error('Received malformed embedding from ML service');
  }

  const vectorLiteral = `[${embedding.join(',')}]`;

  const query = `
    SELECT
      product_id,
      content,
      1 - (embedding <=> $1::vector) AS similarity
    FROM product_embeddings
    ORDER BY embedding <=> $1::vector
    LIMIT $2
  `;

  const { rows } = await pgPool.query(query, [vectorLiteral, limit]);
  return rows;
}

// Retrieve the most relevant product chunks for a given question (Day 9).
app.post('/api/retrieve', async (req, res) => {
  const { question, topK } = req.body;

  if (!question) {
    return res.status(400).json({ error: 'No question provided' });
  }

  let limit = parseInt(topK, 10);
  if (!Number.isInteger(limit) || limit < 1) limit = 3;
  if (limit > 10) limit = 10;

  try {
    const rows = await retrieveMatches(question, limit);

    res.json({
      question,
      matches: rows.map(r => ({
        productId: r.product_id,
        similarity: parseFloat(r.similarity.toFixed(4)),
        content: r.content
      }))
    });
  } catch (err) {
    console.error('ERROR in /api/retrieve:', err);
    res.status(500).json({ error: 'Failed to retrieve matches' });
  }
});

// The RAG chatbot endpoint (Day 10): retrieval + generation.
app.post('/api/chat', async (req, res) => {
  const { question, topK } = req.body;

  if (!question) {
    return res.status(400).json({ error: 'No question provided' });
  }

  let limit = parseInt(topK, 10);
  if (!Number.isInteger(limit) || limit < 1) limit = 3;
  if (limit > 10) limit = 10;

  try {
    const rows = await retrieveMatches(question, limit);

    if (rows.length === 0) {
      return res.json({
        question,
        answer: "I don't have any product data to answer that question yet.",
        sources: []
      });
    }

    const contextChunks = rows.map(r => r.content);

    const flaskResponse = await axios.post(`${FLASK_URL}/generate-answer`, {
      question,
      contextChunks
    });

    const { answer } = flaskResponse.data;

    await prisma.chatMessage.create({
      data: { role: 'user', content: question }
    });
    await prisma.chatMessage.create({
      data: { role: 'assistant', content: answer }
    });

    res.json({
      question,
      answer,
      sources: rows.map(r => ({
        productId: r.product_id,
        similarity: parseFloat(r.similarity.toFixed(4))
      }))
    });
  } catch (err) {
    console.error('ERROR in /api/chat:', err);
    res.status(500).json({ error: 'Failed to generate chat answer' });
  }
});

// Get chat history
app.get('/api/chat/history', async (req, res) => {
  try {
    const messages = await prisma.chatMessage.findMany({
      orderBy: { createdAt: 'asc' }
    });
    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch chat history' });
  }
});

// Helper: strips HTML tags from Shopify's body_html field, since product
// descriptions come back as raw HTML and our SEO scorer expects plain text.
function stripHtml(html) {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

// Helper: given any Shopify product page URL, builds the .json API URL.
function buildShopifyJsonUrl(inputUrl) {
  const url = new URL(inputUrl);
  let pathname = url.pathname;

  if (!pathname.endsWith('.json')) {
    pathname = pathname.replace(/\/$/, '') + '.json';
  }

  return `${url.protocol}//${url.host}${pathname}`;
}

// Scrape a single Shopify product by URL, then run it through the same
// SEO scorer used for seeded products. Does NOT save to the database -
// this is a live, one-off lookup for the demo.
app.post('/api/scrape-product', async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'No URL provided' });
  }

  let jsonUrl;
  try {
    jsonUrl = buildShopifyJsonUrl(url);
  } catch (err) {
    return res.status(400).json({ error: 'Invalid URL format' });
  }

  try {
    console.log(`Fetching Shopify product data from: ${jsonUrl}`);

    const shopifyResponse = await axios.get(jsonUrl, {
      timeout: 10000,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ShopStoreAudit/1.0)' }
    });

    const product = shopifyResponse.data.product;

    if (!product) {
      return res.status(404).json({ error: 'No product data found at this URL. Is this a valid Shopify product page?' });
    }

    const title = product.title || '';
    const description = stripHtml(product.body_html);
    const category = product.product_type || 'Uncategorized';
    const price = product.variants?.[0]?.price ? parseFloat(product.variants[0].price) : 0;
    const imageCount = product.images?.length || 0;

    const flaskResponse = await axios.post(`${FLASK_URL}/score-seo`, {
      title,
      description,
      category,
      price,
      imageCount
    });

    res.json({
      source: jsonUrl,
      product: { title, description, category, price, imageCount },
      seoScore: flaskResponse.data
    });
  } catch (err) {
    if (err.response) {
      console.error(`Shopify fetch failed with status ${err.response.status}`);
      return res.status(422).json({
        error: `Could not fetch product data (HTTP ${err.response.status}). This URL may not be a Shopify store, or the product may not exist.`
      });
    }
    console.error('ERROR in /api/scrape-product:', err.message);
    res.status(500).json({ error: 'Failed to scrape product. Check the URL and try again.' });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Backend running on http://127.0.0.1:${PORT}`);
});