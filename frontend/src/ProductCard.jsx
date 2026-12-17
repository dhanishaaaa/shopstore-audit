import { TrendingDown, TrendingUp, ChevronDown } from "lucide-react";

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

function borderColor(score) {
  if (score >= 75) return "border-l-green-400";
  if (score >= 50) return "border-l-amber-400";
  return "border-l-red-400";
}

export default function ProductCard({ product, aspectSummary }) {
  const score = product.seoScore?.totalScore;
  const topAspect = aspectSummary?.aspectBreakdown?.[0];
  const negativePercent = aspectSummary?.negativePercent ?? 0;
  const hasComplaint = topAspect && topAspect.negative > 0;

  return (
    <div
      className={`bg-white rounded-2xl shadow-sm border border-gray-100 border-l-4 ${
        score !== undefined ? borderColor(score) : "border-l-gray-200"
      } p-5 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200`}
    >
      <div className="flex justify-between items-start gap-3 mb-4">
        <div className="min-w-0">
          <h3 className="font-bold text-gray-900 leading-snug truncate">{product.title}</h3>
          <p className="text-sm text-gray-400 mt-0.5">{product.category} · ₹{product.price}</p>
        </div>
        {score !== undefined && <ScoreRing score={score} />}
      </div>

      {aspectSummary && aspectSummary.totalReviews > 0 && (
        <div className="mb-3">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-500 font-medium">{aspectSummary.totalReviews} reviews</span>
            <span
              className={`flex items-center gap-1 font-semibold ${
                negativePercent >= 50 ? "text-red-600" : "text-emerald-600"
              }`}
            >
              {negativePercent >= 50 ? <TrendingDown size={14} /> : <TrendingUp size={14} />}
              {negativePercent}% negative
            </span>
          </div>

          {hasComplaint && (
            <div className="text-sm bg-rose-50 border border-rose-100 text-rose-800 rounded-xl px-3 py-2">
              <span className="font-semibold capitalize">{topAspect.aspect}</span> — {topAspect.negative} negative mention{topAspect.negative !== 1 ? "s" : ""}
            </div>
          )}
        </div>
      )}

      {score !== undefined && product.seoScore?.recommendations?.length > 0 && (
        <details className="group text-sm">
          <summary className="flex items-center gap-1 cursor-pointer text-brand-600 font-semibold list-none">
            <ChevronDown size={14} className="transition-transform group-open:rotate-180" />
            {product.seoScore.recommendations.length} recommendation{product.seoScore.recommendations.length !== 1 ? "s" : ""}
          </summary>
          <ul className="mt-2 space-y-1.5 text-gray-500 pl-1">
            {product.seoScore.recommendations.map((rec, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-brand-400 mt-1.5 w-1 h-1 rounded-full bg-brand-400 shrink-0" />
                {rec}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
