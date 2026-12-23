"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "bot";
  text: string;
}

const INITIAL_MESSAGE: Message = {
  role: "bot",
  text: "Сайн байна уу! 👋\nSISPro, SISOne болон USG Ochloo Express хүргэлтийн талаар танд юугаар туслах вэ?",
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Анх хуудас нээгдэхэд header-ийг дээш нь нуухгүй байх
    if (messages.length > 1 || loading) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, loading]);

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: data.reply || data.error || "Хариу авахад алдаа гарлаа.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: "Сүлжээний алдаа гарлаа. Дахин оролдоно уу." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    if (loading) return;
    setMessages([INITIAL_MESSAGE]);
    setInput("");
  };

  const quickQuestions = [
    "💳 Standard багцын үнэ?",
    "🚚 Хүргэлтийн үнэ ба хуваарь?",
    "📦 SISOne дангаар нь авч болох уу?",
  ];

  return (
    <main className="relative h-[100dvh] w-full bg-[#0b0f19] text-zinc-100 flex items-center justify-center sm:p-6 overflow-hidden">
      {/* Ambient Background Glows (зөвхөн том дэлгэц дээр) */}
      <div className="hidden sm:block pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-indigo-600/20 blur-[120px]" />
      <div className="hidden sm:block pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-cyan-500/20 blur-[120px]" />

      {/* Chat Card */}
      <div className="relative w-full h-full sm:max-w-2xl sm:h-[85vh] bg-zinc-900/90 sm:bg-zinc-900/75 backdrop-blur-xl sm:border sm:border-white/10 sm:rounded-3xl sm:shadow-[0_20px_60px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden">
        {/* Header */}
        <header className="shrink-0 px-4 py-3.5 sm:px-5 sm:py-4 border-b border-white/10 flex items-center justify-between bg-zinc-900">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-2xl bg-gradient-to-br from-indigo-500 via-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <span className="text-base sm:text-lg">🤖</span>
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-semibold text-white tracking-tight truncate">
                SISPro & Ochloo Туслах
              </h1>
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-emerald-400">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                24/7 Онлайн AI дэмжлэг
              </div>
            </div>
          </div>

          <button
            onClick={resetChat}
            title="Шинэ чат эхлүүлэх"
            className="shrink-0 text-xs text-zinc-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-xl transition cursor-pointer"
          >
            Шинээр
          </button>
        </header>

        {/* Messages */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex items-end gap-2.5 ${
                m.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {m.role === "bot" && (
                <div className="w-7 h-7 shrink-0 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center text-xs shadow">
                  ✦
                </div>
              )}
              <div
                className={`max-w-[85%] sm:max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap shadow-sm ${
                  m.role === "user"
                    ? "bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-br-sm"
                    : "bg-zinc-800/90 text-zinc-100 rounded-bl-sm border border-white/10"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-end gap-2.5 justify-start">
              <div className="w-7 h-7 shrink-0 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center text-xs shadow">
                ✦
              </div>
              <div className="bg-zinc-800/90 border border-white/10 px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:-0.3s]" />
                <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce [animation-delay:-0.15s]" />
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick Questions */}
        <div className="shrink-0 px-3 sm:px-4 py-2 border-t border-white/5 flex gap-2 overflow-x-auto">
          {quickQuestions.map((q) => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              disabled={loading}
              className="shrink-0 text-xs bg-white/5 hover:bg-indigo-500/20 hover:border-indigo-400/40 text-zinc-200 px-3 py-1.5 rounded-full border border-white/10 transition cursor-pointer disabled:opacity-40"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="shrink-0 p-3 sm:p-4 border-t border-white/10 flex items-center gap-2 bg-zinc-900"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Асуултаа энд бичнэ үү..."
            className="flex-1 min-w-0 bg-zinc-800/80 border border-white/10 rounded-2xl px-4 py-2.5 sm:py-3 text-sm text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-400 transition"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="shrink-0 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 disabled:opacity-40 text-white text-sm font-medium px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl shadow-lg shadow-indigo-500/20 transition cursor-pointer"
          >
            Илгээх
          </button>
        </form>
      </div>
    </main>
  );
}
