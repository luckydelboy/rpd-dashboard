"use client";

import { useState, useRef, useEffect } from "react";

interface ClientOption {
  id: string;
  name: string;
  desc: string;
}

interface AutomationOption {
  id: string;
  name: string;
  description: string;
  icon: string;
  estimatedTime: string;
}

const clients: ClientOption[] = [
  { id: "native-pet", name: "Native Pet", desc: "Pet supplements — Clean Breath, The Daily, Allergy Chews" },
  { id: "tao-clean", name: "TAO Clean", desc: "Premium sonic toothbrush — UMMA Diamond Brush" },
];

const automations: AutomationOption[] = [
  {
    id: "brief-generator",
    name: "Brief Generator",
    description: "3 grounded yapper scripts from A.D.A.P.T. + client data",
    icon: "✏️",
    estimatedTime: "~60s",
  },
  {
    id: "iteration-finder",
    name: "Iteration Finder",
    description: "Hook rotations, angle swaps, format variations on winners",
    icon: "🔄",
    estimatedTime: "~45s",
  },
  {
    id: "comment-mining",
    name: "Comment Mining",
    description: "Objections, golden nuggets, and ad-ready language from VOC",
    icon: "🔍",
    estimatedTime: "~60s",
  },
  {
    id: "brief-qa",
    name: "Brief QA Bot",
    description: "25-point checklist: A.D.A.P.T. + Golden Rules + Pre-Hook",
    icon: "✅",
    estimatedTime: "~30s",
  },
  {
    id: "avatar-deep-dive",
    name: "Avatar Deep Dive",
    description: "5-category avatar build + sub-avatars mapped to angles",
    icon: "👥",
    estimatedTime: "~90s",
  },
];

type AppState = "select" | "generating" | "done" | "error";

export default function Dashboard() {
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [selectedAutomation, setSelectedAutomation] = useState<string | null>(null);
  const [appState, setAppState] = useState<AppState>("select");
  const [output, setOutput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [copied, setCopied] = useState(false);
  const outputRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (appState === "generating") {
      timerRef.current = setInterval(() => {
        setElapsed((e) => e + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [appState]);

  useEffect(() => {
    if (outputRef.current && appState === "generating") {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [output, appState]);

  async function handleRun() {
    if (!selectedClient || !selectedAutomation) return;

    setAppState("generating");
    setOutput("");
    setErrorMsg("");
    setElapsed(0);

    try {
      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientSlug: selectedClient,
          automationId: selectedAutomation,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Request failed");
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No response stream");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.type === "text") {
                setOutput((prev) => prev + data.text);
              } else if (data.type === "done") {
                setAppState("done");
              } else if (data.type === "error") {
                setErrorMsg(data.error);
                setAppState("error");
              }
            } catch {
              // skip
            }
          }
        }
      }

      setAppState((s) => (s === "generating" ? "done" : s));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong");
      setAppState("error");
    }
  }

  function handleReset() {
    setSelectedAutomation(null);
    setAppState("select");
    setOutput("");
    setErrorMsg("");
    setElapsed(0);
    setCopied(false);
  }

  function handleCopy() {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleDownload() {
    try {
      const res = await fetch("/api/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          output,
          clientName,
          automationName,
        }),
      });

      if (!res.ok) throw new Error("Download failed");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = res.headers.get("Content-Disposition")?.split("filename=")[1]?.replace(/"/g, "") || "output.docx";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      alert("Download failed — try copying instead.");
    }
  }

  const clientName = clients.find((c) => c.id === selectedClient)?.name || "";
  const automationName = automations.find((a) => a.id === selectedAutomation)?.name || "";

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-[#1a1a1a] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-pink-600 flex items-center justify-center text-sm font-bold text-white">
            R
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-wide text-white">RPD CREATIVE DASHBOARD</h1>
            <p className="text-[10px] text-[#666] uppercase tracking-widest">Roly Poly Digital</p>
          </div>
        </div>
        {selectedClient && (
          <button
            onClick={() => {
              setSelectedClient(null);
              handleReset();
            }}
            className="text-xs px-3 py-1.5 rounded-full bg-[#1a1a1a] border border-[#333] hover:border-[#555] transition-colors text-[#aaa]"
          >
            {clientName} ✕
          </button>
        )}
      </header>

      <main className="flex-1 flex flex-col items-center px-6 py-12 max-w-3xl mx-auto w-full">
        {/* Step 1: Client Selection */}
        {!selectedClient && (
          <div className="w-full">
            <h2 className="text-3xl font-bold mb-2 text-white">Pick a client</h2>
            <p className="text-[#777] text-sm mb-10">
              Select the client you want to generate creative for.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {clients.map((client) => (
                <button
                  key={client.id}
                  onClick={() => setSelectedClient(client.id)}
                  className="group p-6 rounded-xl border border-[#222] bg-[#111] hover:border-orange-500/30 hover:bg-[#161616] transition-all text-left"
                >
                  <h3 className="text-lg font-semibold text-white group-hover:text-orange-400 transition-colors">
                    {client.name}
                  </h3>
                  <p className="text-xs text-[#666] mt-2 leading-relaxed">
                    {client.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Automation Selection */}
        {selectedClient && appState === "select" && (
          <div className="w-full">
            <h2 className="text-3xl font-bold mb-2 text-white">What do you need?</h2>
            <p className="text-[#777] text-sm mb-10">
              Choose an automation to run for <span className="text-orange-400">{clientName}</span>.
            </p>
            <div className="grid gap-3">
              {automations.map((auto) => (
                <button
                  key={auto.id}
                  onClick={() => setSelectedAutomation(auto.id === selectedAutomation ? null : auto.id)}
                  className={`group p-5 rounded-xl border text-left transition-all ${
                    selectedAutomation === auto.id
                      ? "border-orange-500/40 bg-orange-500/5"
                      : "border-[#222] bg-[#111] hover:border-[#333] hover:bg-[#161616]"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xl w-8 text-center">{auto.icon}</span>
                      <div>
                        <h3 className={`font-semibold transition-colors ${
                          selectedAutomation === auto.id ? "text-orange-400" : "text-white group-hover:text-white"
                        }`}>
                          {auto.name}
                        </h3>
                        <p className="text-xs text-[#888] mt-0.5">
                          {auto.description}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] text-[#555] whitespace-nowrap ml-4 mt-1">
                      {auto.estimatedTime}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {selectedAutomation && (
              <div className="mt-8 flex justify-center">
                <button
                  onClick={handleRun}
                  className="px-8 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-pink-600 text-white font-semibold hover:shadow-lg hover:shadow-orange-500/20 transition-all text-sm"
                >
                  Run {automations.find((a) => a.id === selectedAutomation)?.name} →
                </button>
              </div>
            )}
          </div>
        )}

        {/* Generating / Output State */}
        {(appState === "generating" || appState === "done" || appState === "error") && (
          <div className="w-full">
            {/* Status Bar */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-2 h-2 rounded-full ${
                    appState === "generating"
                      ? "bg-orange-500 animate-pulse"
                      : appState === "done"
                      ? "bg-green-500"
                      : "bg-red-500"
                  }`}
                />
                <span className="text-sm font-medium text-white">
                  {appState === "generating"
                    ? `Running ${automationName}...`
                    : appState === "done"
                    ? `${automationName} complete`
                    : "Error"}
                </span>
                <span className="text-xs text-[#555]">
                  {appState === "generating" ? `${elapsed}s` : `${elapsed}s total`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {appState === "done" && (
                  <>
                    <button
                      onClick={handleDownload}
                      className="text-xs px-3 py-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-pink-600 text-white font-medium hover:shadow-lg hover:shadow-orange-500/20 transition-all"
                    >
                      Download .docx
                    </button>
                    <button
                      onClick={handleCopy}
                      className="text-xs px-3 py-1.5 rounded-lg border border-[#333] hover:border-orange-500/30 transition-colors text-[#aaa]"
                    >
                      {copied ? "Copied!" : "Copy all"}
                    </button>
                  </>
                )}
                <button
                  onClick={handleReset}
                  className="text-xs px-3 py-1.5 rounded-lg border border-[#333] hover:border-[#555] transition-colors text-[#aaa]"
                >
                  ← Back
                </button>
              </div>
            </div>

            {/* Client + Automation tag */}
            <div className="flex items-center gap-2 mb-4">
              <span className="text-[10px] px-2 py-1 rounded bg-[#1a1a1a] text-[#888] border border-[#222]">
                {clientName}
              </span>
              <span className="text-[10px] px-2 py-1 rounded bg-orange-500/10 text-orange-400 border border-orange-500/20">
                {automationName}
              </span>
            </div>

            {/* Error */}
            {appState === "error" && (
              <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/5 mb-4">
                <p className="text-sm text-red-400">{errorMsg}</p>
                <button
                  onClick={handleRun}
                  className="mt-3 text-xs px-4 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 transition-colors"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Output */}
            <div
              ref={outputRef}
              className="rounded-xl border border-[#222] bg-[#0d0d0d] p-6 min-h-[400px] max-h-[70vh] overflow-y-auto"
            >
              {output ? (
                <pre className="text-sm text-[#ccc] leading-relaxed whitespace-pre-wrap font-sans">
                  {output}
                </pre>
              ) : appState === "generating" ? (
                <div className="flex items-center justify-center h-40 text-[#555] text-sm">
                  <span className="animate-pulse">
                    Loading frameworks → pulling client context → generating...
                  </span>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1a1a1a] px-6 py-3 text-center">
        <p className="text-[10px] text-[#333] uppercase tracking-widest">
          Powered by A.D.A.P.T. + Greatest Hits + Yapper Guide
        </p>
      </footer>
    </div>
  );
}
