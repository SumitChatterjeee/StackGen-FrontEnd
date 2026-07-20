import { useState, useEffect, useRef } from "react";
import { Send, FileText, Wrench, Bot, User, Loader2 } from "lucide-react";

const PHASE_COLORS = {
  start: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  planning: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  completed: "bg-green-500/10 text-green-400 border-green-500/20",
  error: "bg-red-500/10 text-red-400 border-red-500/20",
};

export default function ChatPanel({ chatMessages = [], isGenerating = false, onSendMessage }) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isGenerating) return;
    onSendMessage(input);
    setInput("");
  };

  // Auto scroll to bottom when new messages arrive or loading starts
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isGenerating]);

  const renderMessage = (msg, idx) => {
    // ============================
    // USER MESSAGE
    // ============================
    if (msg.role === "user") {
      return (
        <div
          key={idx}
          className="p-3.5 rounded-2xl w-fit max-w-[85%] text-sm sm:text-base leading-relaxed shadow-sm transition-all duration-200 bg-blue-600 text-white ml-auto rounded-tr-none"
        >
          <div className="flex items-center gap-2 mb-1">
            <User className="h-3.5 w-3.5 opacity-70" />
            <span className="text-[10px] font-semibold uppercase tracking-wider opacity-70">You</span>
          </div>
          {msg.content}
        </div>
      );
    }

    // ============================
    // TOOL MESSAGE
    // ============================
    if (msg.role === "tool") {
      return (
        <div
          key={idx}
          className="p-3.5 rounded-2xl w-fit max-w-[85%] text-sm sm:text-base leading-relaxed shadow-sm transition-all duration-200 bg-zinc-800/50 border border-zinc-700/50 text-zinc-300 mr-auto rounded-tl-none"
        >
          <div className="flex items-center gap-2 mb-1.5">
            <Wrench className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-400/80">
              {msg.name || "Tool"}
            </span>
            {msg.streaming && (
              <Loader2 className="h-3 w-3 text-amber-400 animate-spin ml-auto" />
            )}
          </div>
          {msg.args && (
            <div className="mb-1.5 text-[11px] text-zinc-500 font-mono">
              <span className="text-zinc-600">args: </span>
              {msg.args}
            </div>
          )}
          {msg.content && (
            <div className="text-zinc-400 text-xs font-mono whitespace-pre-wrap">
              {msg.content}
            </div>
          )}
        </div>
      );
    }

    // ============================
    // ASSISTANT MESSAGE
    // ============================
    if (msg.role === "assistant") {
      const phaseClass = PHASE_COLORS[msg.phase] || "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";

      return (
        <div
          key={idx}
          className="p-3.5 rounded-2xl w-fit max-w-[85%] text-sm sm:text-base leading-relaxed shadow-sm transition-all duration-200 bg-zinc-900 border border-zinc-800 text-zinc-100 mr-auto rounded-tl-none"
        >
          <div className="flex items-center gap-2 mb-1.5">
            <Bot className="h-3.5 w-3.5 text-blue-400" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-400/80">AI Builder</span>
            {msg.streaming && (
              <Loader2 className="h-3 w-3 text-blue-400 animate-spin ml-auto" />
            )}
          </div>
          {msg.phase && (
            <div className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider border mb-2 ${phaseClass}`}>
              {msg.phase}
            </div>
          )}
          {msg.content && (
            <div className="whitespace-pre-wrap">
              {msg.content}
            </div>
          )}
        </div>
      );
    }

    // ============================
    // FALLBACK
    // ============================
    return (
      <div
        key={idx}
        className="p-3.5 rounded-2xl w-fit max-w-[85%] text-sm sm:text-base leading-relaxed shadow-sm transition-all duration-200 bg-zinc-900 border border-zinc-800 text-zinc-100 mr-auto rounded-tl-none"
      >
        {msg.content}
      </div>
    );
  };

  return (
    <div className="
      h-full
      w-full
      bg-zinc-950
      border
      border-zinc-800
      rounded-2xl
      flex
      flex-col
      overflow-hidden
    ">
      {/* Header */}
      <div className="
        h-14
        border-b
        border-zinc-900
        flex
        items-center
        justify-between
        px-4
        flex-shrink-0
        bg-zinc-950
      ">
        {/* Left */}
        <h1 className="font-semibold text-white tracking-wide">
          AI Builder
        </h1>

        {/* Right */}
        <div className="flex items-center gap-3">
          {/* NotificationDropdown removed for now */}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-950/40 scrollbar-thin">
        {chatMessages.map((msg, idx) => renderMessage(msg, idx))}

        {/* Loading Indicator */}
        {isGenerating && (
          <div className="flex items-center gap-2 text-zinc-400 text-sm bg-zinc-900/50 border border-zinc-800/50 p-3.5 rounded-2xl rounded-tl-none w-fit mr-auto animate-pulse">
            <div className="flex gap-1.5 items-center">
              <span className="h-2 w-2 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.3s]" />
              <span className="h-2 w-2 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.15s]" />
              <span className="h-2 w-2 rounded-full bg-blue-500 animate-bounce" />
            </div>
            <span className="ml-2 text-xs font-medium tracking-wide">Generating your app...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-zinc-900 bg-zinc-950 flex-shrink-0">
        <div className="bg-zinc-900 border border-zinc-800 focus-within:border-zinc-700 focus-within:ring-1 focus-within:ring-zinc-700 rounded-2xl p-2 flex items-center gap-2 transition-all">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isGenerating}
            placeholder={isGenerating ? "AI is processing..." : "Describe your app..."}
            className="bg-transparent outline-none flex-1 px-3 text-sm text-white placeholder-zinc-500 disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={!input.trim() || isGenerating}
            className="bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white p-2 rounded-xl transition-all cursor-pointer flex items-center justify-center"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}