import { useState, useEffect } from "react";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { LayoutGrid, MessageCircle, Link2, Sparkles } from "lucide-react";
import ProductCard from "./ProductCard";
import ChatPanel from "./ChatPanel";
import ScrapePanel from "./ScrapePanel";

const API_URL = "http://127.0.0.1:3001";

const TABS = [
  { id: "Dashboard", icon: LayoutGrid },
  { id: "Store Assistant", icon: MessageCircle },
  { id: "Analyze URL", icon: Link2 },
];

function scoreColor(score) {
  if (score >= 75) return "#16a34a";
  if (score >= 50) return "#d97706";
  return "#dc2626";
}

function App() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [products, setProducts] = useState([]);
  const [aspectSummaries, setAspectSummaries] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [productsRes, summariesRes] = await Promise.all([
          axios.get(`${API_URL}/api/products`),
          axios.get(`${API_URL}/api/products/aspect-summary-all`),
        ]);

        setProducts(productsRes.data);

        const summaryMap = {};
        summariesRes.data.products.forEach((s) => {
          summaryMap[s.productId] = s;
        });
        setAspectSummaries(summaryMap);
      } catch (err) {
        console.error(err);
        setError("Could not connect to the backend. Is it running on port 3001?");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const chartData = [...products]
    .filter((p) => p.seoScore)
    .sort((a, b) => a.seoScore.totalScore - b.seoScore.totalScore)
    .map((p) => ({
      name: p.title.length > 18 ? p.title.slice(0, 18) + "…" : p.title,
      score: p.seoScore.totalScore,
    }));

  const avgScore = products.length
    ? Math.round(products.reduce((sum, p) => sum + (p.seoScore?.totalScore || 0), 0) / products.length)
    : 0;

  const totalNegative = Object.values(aspectSummaries).reduce(
    (sum, s) => sum + (s.sentimentBreakdown?.negative || 0),
    0
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3 text-brand-700">
          <Sparkles className="animate-pulse" size={22} />
          <p className="font-medium">Loading dashboard…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 max-w-md text-center shadow-sm">
          <p className="text-red-700 font-medium">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header banner */}
      <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-brand-500 text-white">
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-8">
          <div className="flex items-center gap-2 text-brand-100 text-sm font-medium mb-2">
            <Sparkles size={16} />
            AI-Powered Store Intelligence
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">ShopStore Audit</h1>
          <p className="text-brand-100 mt-1">SEO scoring, sentiment analysis, and a store assistant — all in one place.</p>

          <div className="flex gap-8 mt-6">
            <div>
              <p className="text-2xl font-bold">{products.length}</p>
              <p className="text-brand-100 text-sm">Products tracked</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{avgScore}<span className="text-base font-medium text-brand-100">/100</span></p>
              <p className="text-brand-100 text-sm">Avg SEO score</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{totalNegative}</p>
              <p className="text-brand-100 text-sm">Negative mentions</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 md:px-10">
        {/* Tab nav */}
        <nav className="flex gap-1 -mt-6 mb-8 bg-white rounded-xl p-1.5 border border-gray-100 w-fit shadow-md relative z-10">
          {TABS.map(({ id, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === id
                  ? "bg-brand-600 text-white shadow-sm"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
              }`}
            >
              <Icon size={16} />
              {id}
            </button>
          ))}
        </nav>

        <div className="pb-12">
          {activeTab === "Dashboard" && (
            <>
              <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
                <h2 className="font-bold text-gray-900 mb-1">SEO Score by Product</h2>
                <p className="text-sm text-gray-400 mb-4">Lowest scoring listings shown first — fix these for the biggest impact</p>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12, fill: "#9ca3af" }} />
                    <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 12, fill: "#4b5563" }} />
                    <Tooltip
                      contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb", fontSize: 13 }}
                    />
                    <Bar dataKey="score" radius={[0, 6, 6, 0]}>
                      {chartData.map((entry, i) => (
                        <Cell key={i} fill={scoreColor(entry.score)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </section>

              <section>
                <h2 className="font-bold text-gray-900 mb-4">Products <span className="text-gray-400 font-medium">({products.length})</span></h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      aspectSummary={aspectSummaries[product.id]}
                    />
                  ))}
                </div>
              </section>
            </>
          )}

          {activeTab === "Store Assistant" && <ChatPanel products={products} />}

          {activeTab === "Analyze URL" && <ScrapePanel />}
        </div>
      </div>
    </div>
  );
}

export default App;
