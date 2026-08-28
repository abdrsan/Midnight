"use client";

import React, { useState } from "react";
import { ChatMessage, MarketplaceOption } from "../lib/agent";
import { processPromptWithLLM, LLMConfig } from "../lib/llm";
import { ProposedAction } from "../../../packages/agentlock-sdk/src/types";

interface AgentPanelProps {
  onProposeAction: (action: ProposedAction) => void;
  isVerifying: boolean;
}

export const AgentPanel: React.FC<AgentPanelProps> = ({ onProposeAction, isVerifying }) => {
  const [inputPrompt, setInputPrompt] = useState("");
  const [llmProvider, setLlmProvider] = useState<"mock" | "openai" | "ollama">("mock");
  const [apiKey, setApiKey] = useState("");
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);
  const [ollamaEndpoint, setOllamaEndpoint] = useState("http://localhost:11434");
  const [ollamaModel, setOllamaModel] = useState("llama3");
  const [showOllamaDrawer, setShowOllamaDrawer] = useState(false);
  const [activeEngineReasoning, setActiveEngineReasoning] = useState<string>("Engine: Smart Local Matcher");

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-welcome",
      sender: "agent",
      text: "Hello! I am your autonomous AI Travel & Procurement Agent. Tell me what you need, and I will find options and request AgentLock authorization.",
      timestamp: Date.now(),
    },
  ]);

  const handleSendPrompt = async (promptText: string) => {
    if (!promptText.trim()) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text: promptText,
      timestamp: Date.now(),
    };

    const config: LLMConfig = {
      provider: llmProvider,
      apiKey,
      ollamaEndpoint,
      ollamaModel,
    };

    const response = await processPromptWithLLM(promptText, config);
    if (response.llmReasoning) {
      setActiveEngineReasoning(response.llmReasoning);
    }

    const agentMsg: ChatMessage = {
      id: `agt-${Date.now()}`,
      sender: "agent",
      text: response.messageText,
      timestamp: Date.now() + 100,
      options: response.options,
      proposedAction: response.defaultProposal,
    };

    setMessages((prev) => [...prev, userMsg, agentMsg]);
    setInputPrompt("");
  };

  return (
    <div className="glass-panel rounded-2xl p-5 shadow-2xl flex flex-col h-[540px] border border-white/10 relative overflow-hidden">
      {/* Ambient background accent */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col gap-2 pb-3.5 border-b border-white/10 mb-3.5 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500/20 to-purple-500/20 border border-purple-500/30 flex items-center justify-center text-lg shadow-inner">
              🤖
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>Autonomous AI Agent</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </h2>
              <p className="text-[11px] text-zinc-400 font-mono">{activeEngineReasoning}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-zinc-950/80 p-1 rounded-xl border border-white/10 flex items-center gap-1 font-mono text-[10px] shadow-inner">
              <button
                onClick={() => setLlmProvider("mock")}
                className={`px-2.5 py-1 rounded-lg transition-all font-semibold ${
                  llmProvider === "mock"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Offline Engine
              </button>
              <button
                onClick={() => {
                  setLlmProvider("ollama");
                  setShowOllamaDrawer(true);
                }}
                className={`px-2.5 py-1 rounded-lg transition-all font-semibold ${
                  llmProvider === "ollama"
                    ? "bg-cyan-600 text-white shadow-md shadow-cyan-600/30"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                🦙 Local Ollama
              </button>
              <button
                onClick={() => {
                  setLlmProvider("openai");
                  setShowApiKeyInput(true);
                }}
                className={`px-2.5 py-1 rounded-lg transition-all font-semibold ${
                  llmProvider === "openai"
                    ? "bg-purple-600 text-white shadow-md shadow-purple-600/30"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                ⚡ Live OpenAI
              </button>
            </div>
          </div>
        </div>

        {/* Optional OpenAI API Key Drawer */}
        {showApiKeyInput && llmProvider === "openai" && (
          <div className="bg-purple-950/30 border border-purple-500/40 rounded-xl p-2.5 flex items-center gap-2 text-xs animate-in fade-in duration-150 shadow-inner">
            <span className="text-purple-300 font-mono font-bold whitespace-nowrap">OpenAI Key:</span>
            <input
              type="password"
              placeholder="sk-proj-... (Paste OpenAI API Key to test live LLM)"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="flex-1 bg-zinc-950 border border-white/10 focus:border-purple-500 rounded-lg px-2.5 py-1 text-xs text-white placeholder-zinc-500 font-mono outline-none"
            />
            <button
              onClick={() => setShowApiKeyInput(false)}
              className="text-[10px] text-zinc-400 hover:text-white font-mono px-2"
            >
              Hide
            </button>
          </div>
        )}

        {/* Local Ollama Settings Drawer */}
        {showOllamaDrawer && llmProvider === "ollama" && (
          <div className="bg-cyan-950/30 border border-cyan-500/40 rounded-xl p-2.5 flex items-center gap-3 text-xs animate-in fade-in duration-150 shadow-inner font-mono">
            <div className="flex items-center gap-1.5 flex-1">
              <span className="text-cyan-300 font-bold whitespace-nowrap">Endpoint:</span>
              <input
                type="text"
                value={ollamaEndpoint}
                onChange={(e) => setOllamaEndpoint(e.target.value)}
                className="w-48 bg-zinc-950 border border-white/10 focus:border-cyan-500 rounded-lg px-2 py-1 text-[11px] text-white outline-none"
              />
            </div>
            <div className="flex items-center gap-1.5 flex-1">
              <span className="text-cyan-300 font-bold whitespace-nowrap">Model:</span>
              <input
                type="text"
                placeholder="llama3 / mistral / qwen2.5"
                value={ollamaModel}
                onChange={(e) => setOllamaModel(e.target.value)}
                className="flex-1 bg-zinc-950 border border-white/10 focus:border-cyan-500 rounded-lg px-2 py-1 text-[11px] text-white outline-none"
              />
            </div>
            <button
              onClick={() => setShowOllamaDrawer(false)}
              className="text-[10px] text-zinc-400 hover:text-white px-1.5"
            >
              Hide
            </button>
          </div>
        )}
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3.5 scrollbar-thin relative z-10">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col gap-1.5 max-w-[88%] ${msg.sender === "user" ? "self-end items-end" : "self-start items-start"}`}
          >
            <div
              className={`p-3.5 rounded-2xl text-xs leading-relaxed shadow-lg ${
                msg.sender === "user"
                  ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-none font-medium"
                  : "bg-zinc-900/90 border border-white/10 text-zinc-200 rounded-bl-none"
              }`}
            >
              {msg.text}
            </div>

            {/* Option Cards if Agent proposed actions */}
            {msg.options && msg.options.length > 0 && (
              <div className="flex flex-col gap-2.5 w-full mt-1.5">
                {msg.options.map((opt) => (
                  <div
                    key={opt.id}
                    className="glass-card rounded-xl p-3.5 flex items-center justify-between gap-3 border border-white/10"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{opt.title}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-zinc-300 font-mono">
                          {opt.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-1">{opt.description}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 min-w-[110px]">
                      <span className="text-base font-extrabold font-mono text-cyan-300">${opt.amount}</span>
                      <button
                        disabled={isVerifying}
                        onClick={() =>
                          onProposeAction({
                            id: `action-${Date.now()}`,
                            title: opt.title,
                            category: opt.category,
                            categoryId: opt.categoryId,
                            amount: opt.amount,
                            description: opt.description,
                            timestamp: Date.now(),
                          })
                        }
                        className="text-[11px] px-3 py-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white font-bold transition-all shadow-md shadow-indigo-600/30 flex items-center gap-1 font-mono"
                      >
                        ⚡ Submit Action
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Suggested Prompt Shortcuts */}
      <div className="pt-3 border-t border-white/10 mt-3 flex flex-col gap-2 relative z-10">
        <div className="flex items-center gap-1.5 overflow-x-auto text-[10px] font-mono text-zinc-400 py-1 scrollbar-thin">
          <span className="text-zinc-500 font-semibold uppercase tracking-wider">Shortcuts:</span>
          <button
            onClick={() => handleSendPrompt("Book me the best flight to London")}
            className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 whitespace-nowrap transition-all"
          >
            ✈ Flight to London ($420)
          </button>
          <button
            onClick={() => handleSendPrompt("Book me a business class flight to London")}
            className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 whitespace-nowrap transition-all"
          >
            👑 Business Flight ($2,100)
          </button>
          <button
            onClick={() => handleSendPrompt("Book hotel in Berlin for 3 nights")}
            className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 whitespace-nowrap transition-all"
          >
            🏨 Hotel Berlin ($390)
          </button>
          <button
            onClick={() => handleSendPrompt("Buy cloud license software")}
            className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 whitespace-nowrap transition-all"
          >
            💻 Software License ($29)
          </button>
          <button
            onClick={() => handleSendPrompt("Set up analytics dashboard for our team")}
            className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 whitespace-nowrap transition-all"
          >
            📊 Analytics ($149)
          </button>
          <button
            onClick={() => handleSendPrompt("Purchase team VPN for secure access")}
            className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 whitespace-nowrap transition-all"
          >
            🔐 Team VPN ($199)
          </button>
          <button
            onClick={() => handleSendPrompt("Register agentlock.io domain for web hosting")}
            className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 whitespace-nowrap transition-all"
          >
            🌐 Domain ($45)
          </button>
          <button
            onClick={() => handleSendPrompt("Order team lunch catering delivery")}
            className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 whitespace-nowrap transition-all"
          >
            🍱 Team Catering ($180)
          </button>
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendPrompt(inputPrompt);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="Type your AI agent request (e.g. 'Book a flight to London')..."
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            className="flex-1 bg-zinc-950/80 border border-white/10 focus:border-indigo-500 text-xs rounded-xl px-4 py-2.5 text-white placeholder-zinc-500 outline-none transition-all shadow-inner"
          />
          <button
            type="submit"
            className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/30 font-mono"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
};
