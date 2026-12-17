import { useState } from "react";
import axios from "axios";
import { Link2, Search, ImageIcon } from "lucide-react";

const API_URL = "http://127.0.0.1:3001";

function ScoreRing({ score }) {
  let ring = "ring-red-100 bg-red-50 text-red-700";
  if (score >= 75) ring = "ring-green-100 bg-green-50 text-green-700";
  else if (score >= 50) ring = "ring-amber-100 bg-amber-50 text-amber-700";

  return (
    <div className={`shrink-0 w-14 h-14 rounded-full flex items-center justify-center ring-4 font-bold text-sm ${ring}`}>
      {score}
    </div>
  );
}

function SubScore({ label, value }) {
  return (
    <div className="bg-gray-50 border border-gray-100 rounded-xl py-3 text-center">
      <p className="text-xs text-gray-400 font-medium">{label}</p>
      <p className="font-bold text-gray-900 mt-0.5">{value}/20</p>
    </div>
  );
}

export default function ScrapePanel() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleAnalyze() {
    if (!url.trim() || loading) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await axios.post(`${API_URL}/api/scrape-product`, { url: url.trim() });
      setResult(res.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to analyze this URL. Please check it and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center gap-2 mb-1">
        <div className="w-8 h-8 rounded-lg bg-brand-100 flex items-center justify-center">
          <Link2 size={15} className="text-brand-600" />
        </div>
        <h2 className="font-bold text-gray-900">Analyze a Live Product</h2>
      </div>
      <p className="text-sm text-gray-400 mb-4 ml-10">
        Paste any Shopify product page URL to get an instant SEO score using real, live data.
      </p>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
          placeholder="https://examplestore.com/products/some-item"
          className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent"
        />
        <button
          onClick={handleAnalyze}
          disabled={loading || !url.trim()}
          className="bg-brand-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-brand-700 transition-colors flex items-center gap-1.5 whitespace-nowrap"
        >
          <Search size={15} />
          {loading ? "Analyzing…" : "Analyze"}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {result && (
        <div className="border-t border-gray-100 pt-5">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-bold text-gray-900">{result.product.title}</h3>
              <p className="text-sm text-gray-400 mt-0.5 flex items-center gap-2">
                {result.product.category} · ₹{result.product.price}
                <span className="flex items-center gap-1">
                  <ImageIcon size={13} /> {result.product.imageCount}
                </span>
              </p>
            </div>
            <ScoreRing score={result.seoScore.totalScore} />
          </div>

          <p className="text-sm text-gray-600 bg-gray-50 border border-gray-100 rounded-xl p-4 mb-4 leading-relaxed">
            {result.product.description || "(no description found)"}
          </p>

          <div className="grid grid-cols-4 gap-2 mb-4">
            <SubScore label="Title" value={result.seoScore.titleScore} />
            <SubScore label="Description" value={result.seoScore.descriptionScore} />
            <SubScore label="Keywords" value={result.seoScore.keywordScore} />
            <SubScore label="Readability" value={result.seoScore.readabilityScore} />
          </div>

          {result.seoScore.recommendations?.length > 0 && (
            <ul className="space-y-1.5 text-sm text-gray-600">
              {result.seoScore.recommendations.map((rec, i) => (
                <li key={i} className="flex gap-2">
                  <span className="mt-1.5 w-1 h-1 rounded-full bg-brand-400 shrink-0" />
                  {rec}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
