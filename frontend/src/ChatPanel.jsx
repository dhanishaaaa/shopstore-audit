import { useState, useRef, useEffect } from "react";
import axios from "axios";
import { Send, Sparkles, User } from "lucide-react";

const API_URL = "http://127.0.0.1:3001";

export default function ChatPanel({ products }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Ask me anything about your store — e.g. \"which products have the worst feedback?\" or \"what should I fix first on my running shoes?\"",
      sources: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function getProductTitle(productId) {
    const product = products.find((p) => p.id === productId);
    return product ? product.title : "Unknown product";
  }

  async function handleSend() {
    const question = input.trim();
    if (!question || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setInput("");
    setLoading(true);

    try {
      const res = await axios.post(`${API_URL}/api/chat`, { question });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.data.answer, sources: res.data.sources || [] },
      ]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Something went wrong reaching the chatbot. Is the backend running?", sources: [] },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col h-[620px] overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-brand-50 to-white flex items-center gap-2">
        <div className="w-9 h-9 rounded-full bg-brand-600 flex items-center justify-center">
          <Sparkles size={16} className="text-white" />
        </div>
        <div>
          <h2 className="font-bold text-gray-900">Store Assistant</h2>
          <p className="text-xs text-gray-400">Grounded in your real product & review data</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            {msg.role === "assistant" && (
              <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles size={13} className="text-brand-600" />
              </div>
            )}
            <div
              className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-brand-600 text-white rounded-br-md"
                  : "bg-gray-50 border border-gray-100 text-gray-700 rounded-bl-md"
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>
              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-200 flex flex-wrap gap-1.5">
                  {msg.sources.map((s, j) => (
                    <span
                      key={j}
                      className="text-xs bg-white text-brand-700 px-2.5 py-1 rounded-full border border-brand-100 font-medium"
                    >
                      {getProductTitle(s.productId)}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {msg.role === "user" && (
              <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center shrink-0 mt-0.5">
                <User size={13} className="text-gray-500" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-2 justify-start">
            <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center shrink-0">
              <Sparkles size={13} className="text-brand-600 animate-pulse" />
            </div>
            <div className="bg-gray-50 border border-gray-100 text-gray-400 rounded-2xl rounded-bl-md px-4 py-3 text-sm">
              Thinking…
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="p-4 border-t border-gray-100 flex gap-2 bg-gray-50/50">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question about your store…"
          className="flex-1 border border-gray-200 bg-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent"
          disabled={loading}
        />
        <button
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className="bg-brand-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-brand-700 transition-colors flex items-center gap-1.5"
        >
          <Send size={15} />
          Send
        </button>
      </div>
    </div>
  );
}
