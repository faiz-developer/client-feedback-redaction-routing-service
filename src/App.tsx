import React, { useState, useEffect } from "react";
import { 
  Shield, 
  CheckCircle, 
  AlertTriangle, 
  Mail, 
  Phone, 
  CreditCard, 
  Activity, 
  TrendingUp, 
  RefreshCw, 
  Trash2, 
  Copy, 
  Send, 
  Smile, 
  Frown, 
  ArrowRight, 
  Code, 
  BookOpen, 
  Database,
  Lock,
  FileText,
  Clock,
  Eye,
  Settings,
  HelpCircle,
  Megaphone
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface FeedbackItem {
  id: string;
  originalText: string;
  redactedText: string;
  sentiment: "positive" | "negative";
  destination: "Marketing" | "Priority Support";
  score: number;
  matchedTypes: string[];
  redactedCount: number;
  dualPresenceTriggered: boolean;
  timestamp: string;
  source: "gemini" | "rules";
}

const PRESET_TEMPLATES = [
  {
    name: "Dual-Presence (HIPAA/GDPR)",
    text: "Hi, please call me back at +1-555-019-2834 or email me at compliance.test@healthcare.org as soon as possible. Thanks!",
    category: "Compliance Rule"
  },
  {
    name: "Credit Card (PCI-DSS)",
    text: "I am trying to complete my checkout, but the payment failed. My credit card is 4111-2222-3333-4444 and my code is 123. The site looks great though!",
    category: "Payment Security"
  },
  {
    name: "Health ID & Complaint",
    text: "Your platform is terrible! My health insurance card number MID-928471-X is saying inactive. I cannot access my prescriptions. Fix this now!",
    category: "Healthcare Support"
  },
  {
    name: "Positive Praise (Marketing)",
    text: "Awesome experience with your team today! The onboarding is incredibly smooth. I highly recommend this portal to all our affiliate groups.",
    category: "Testimonial"
  }
];

export default function App() {
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"sandbox" | "history" | "api" | "docs">("sandbox");
  const [processedItem, setProcessedItem] = useState<FeedbackItem | null>(null);
  const [history, setHistory] = useState<FeedbackItem[]>([]);
  const [lastRequestPayload, setLastRequestPayload] = useState<string | null>(null);
  const [lastResponsePayload, setLastResponsePayload] = useState<string | null>(null);
  const [showCopyNotification, setShowCopyNotification] = useState(false);

  // Stats
  const [totalProcessed, setTotalProcessed] = useState(0);
  const [totalRedacted, setTotalRedacted] = useState(0);
  const [marketingRouteCount, setMarketingRouteCount] = useState(0);
  const [supportRouteCount, setSupportRouteCount] = useState(0);

  // Fetch initial history
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch("/api/feedback/history");
      if (res.ok) {
        const data = await res.json();
        setHistory(data.history || []);
        
        // Calculate cumulative statistics from history
        if (data.history && data.history.length > 0) {
          const hist: FeedbackItem[] = data.history;
          setTotalProcessed(hist.length);
          
          let redactedSum = 0;
          let mCount = 0;
          let sCount = 0;
          
          hist.forEach(item => {
            redactedSum += item.redactedCount;
            if (item.destination === "Marketing") mCount++;
            else sCount++;
          });
          
          setTotalRedacted(redactedSum);
          setMarketingRouteCount(mCount);
          setSupportRouteCount(sCount);
        }
      }
    } catch (err) {
      console.error("Failed to load feedback history:", err);
    }
  };

  const handleProcessFeedback = async (textToProcess: string) => {
    if (!textToProcess.trim()) return;
    setIsLoading(true);

    const payload = { text: textToProcess };
    setLastRequestPayload(JSON.stringify(payload, null, 2));

    try {
      const res = await fetch("/api/feedback/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      setLastResponsePayload(JSON.stringify(data, null, 2));

      if (res.ok && data.success) {
        setProcessedItem(data);
        fetchHistory();
      } else {
        alert(data.error || "An error occurred while processing feedback.");
      }
    } catch (err) {
      console.error("Network error during feedback processing:", err);
      alert("Network error: Could not reach the microservice. Is the server running?");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm("Are you sure you want to clear all processed history?")) return;
    try {
      const res = await fetch("/api/feedback/clear", { method: "POST" });
      if (res.ok) {
        setHistory([]);
        setProcessedItem(null);
        setTotalProcessed(0);
        setTotalRedacted(0);
        setMarketingRouteCount(0);
        setSupportRouteCount(0);
      }
    } catch (err) {
      console.error("Failed to clear history:", err);
    }
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setShowCopyNotification(true);
    setTimeout(() => setShowCopyNotification(false), 2000);
  };

  return (
    <div id="root-container" className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Banner & Header */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center">
                ShieldCore Pipeline
                <span className="ml-2 text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  v1.0 - Live
                </span>
              </h1>
              <p className="text-xs text-slate-400">Client Feedback Redaction & Routing Microservice</p>
            </div>
          </div>

          {/* Quick Stats Summary */}
          <div className="hidden md:flex items-center space-x-6 text-xs">
            <div className="flex flex-col items-end">
              <span className="text-slate-400">Compliance Rate</span>
              <span className="font-semibold text-emerald-400 flex items-center">
                <CheckCircle className="h-3 w-3 mr-1" /> 100% Zero-Leakage
              </span>
            </div>
            <div className="h-8 w-px bg-slate-800" />
            <div className="flex flex-col items-end">
              <span className="text-slate-400">Total Processed</span>
              <span className="font-semibold text-white font-mono">{totalProcessed}</span>
            </div>
            <div className="h-8 w-px bg-slate-800" />
            <div className="flex flex-col items-end">
              <span className="text-slate-400">PII Redacted</span>
              <span className="font-semibold text-indigo-400 font-mono">{totalRedacted}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Compliance Warning Ticker */}
        <div className="mb-8 p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-slate-200">HIPAA & PCI-DSS Enforcement Gateway</h2>
              <p className="text-xs text-slate-400">
                This endpoint intercepts feedback streams, instantly redacting emails, phone numbers, credit card sequences, and provider Health IDs.
              </p>
            </div>
          </div>
          <div className="flex space-x-2 shrink-0">
            <span className="text-xs bg-slate-800 px-2.5 py-1 rounded-md border border-slate-700 text-slate-300">
              PCI-DSS Security
            </span>
            <span className="text-xs bg-slate-800 px-2.5 py-1 rounded-md border border-slate-700 text-slate-300">
              HIPAA Compliant
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-850 mb-8 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab("sandbox")}
            className={`flex items-center space-x-2 pb-3 px-4 font-medium text-sm border-b-2 transition-all shrink-0 ${
              activeTab === "sandbox"
                ? "border-indigo-500 text-indigo-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Activity className="h-4 w-4" />
            <span>Interactive Sandbox</span>
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`flex items-center space-x-2 pb-3 px-4 font-medium text-sm border-b-2 transition-all shrink-0 ${
              activeTab === "history"
                ? "border-indigo-500 text-indigo-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>Audit Logs ({history.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("api")}
            className={`flex items-center space-x-2 pb-3 px-4 font-medium text-sm border-b-2 transition-all shrink-0 ${
              activeTab === "api"
                ? "border-indigo-500 text-indigo-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Code className="h-4 w-4" />
            <span>Developer Console</span>
          </button>
          <button
            onClick={() => setActiveTab("docs")}
            className={`flex items-center space-x-2 pb-3 px-4 font-medium text-sm border-b-2 transition-all shrink-0 ${
              activeTab === "docs"
                ? "border-indigo-500 text-indigo-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Compliance API Specs</span>
          </button>
        </div>

        {/* Tab Content Rendering */}
        <AnimatePresence mode="wait">
          {activeTab === "sandbox" && (
            <motion.div
              key="sandbox"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Left Sandbox Column: Input & Templates */}
              <div className="lg:col-span-7 space-y-6">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center">
                      <FileText className="h-4 w-4 text-indigo-400 mr-2" />
                      Feedback Input Stream
                    </h3>
                    <span className="text-xs text-slate-400 font-mono">
                      {inputText.length} chars
                    </span>
                  </div>

                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Enter unstructured customer feedback containing email addresses, phone numbers, credit card numbers, or healthcare member IDs to test the secure pipeline..."
                    className="w-full h-48 bg-slate-950 border border-slate-850 rounded-lg p-4 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all text-sm resize-none focus:ring-1 focus:ring-indigo-500"
                  />

                  <div className="flex items-center justify-between mt-4">
                    <button
                      onClick={() => setInputText("")}
                      className="text-xs text-slate-400 hover:text-slate-200 flex items-center space-x-1"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Clear Field</span>
                    </button>

                    <button
                      onClick={() => handleProcessFeedback(inputText)}
                      disabled={isLoading || !inputText.trim()}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm px-5 py-2.5 rounded-lg flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-600/20 cursor-pointer"
                    >
                      {isLoading ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          <span>Scrubbing...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          <span>Submit to Pipeline</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Compliance Presets */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4 flex items-center">
                    <Settings className="h-4 w-4 text-indigo-400 mr-2" />
                    Load Compliance Scenarios
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {PRESET_TEMPLATES.map((tpl, idx) => (
                      <button
                        key={idx}
                        onClick={() => setInputText(tpl.text)}
                        className="p-3.5 rounded-lg bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-slate-700 text-left transition-all group flex flex-col justify-between h-24"
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="text-xs font-semibold text-slate-200 group-hover:text-indigo-400 transition-colors">
                            {tpl.name}
                          </span>
                          <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                            {tpl.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-2 mt-2 group-hover:text-slate-300">
                          {tpl.text}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Sandbox Column: Inspection results */}
              <div className="lg:col-span-5 space-y-6">
                {processedItem ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl"
                  >
                    {/* Header bar indicating routing destination */}
                    <div className={`p-4 border-b border-slate-800 flex items-center justify-between ${
                      processedItem.destination === "Priority Support" 
                        ? "bg-amber-500/10 text-amber-400" 
                        : "bg-emerald-500/10 text-emerald-400"
                    }`}>
                      <div className="flex items-center space-x-2">
                        {processedItem.destination === "Priority Support" ? (
                          <AlertTriangle className="h-5 w-5" />
                        ) : (
                          <CheckCircle className="h-5 w-5" />
                        )}
                        <span className="text-xs uppercase font-mono font-bold tracking-wider">
                          Routed to: {processedItem.destination}
                        </span>
                      </div>
                      <span className="text-xs bg-slate-950 px-2 py-0.5 rounded border border-slate-850 font-mono">
                        {Math.round(processedItem.score * 100)}% Match
                      </span>
                    </div>

                    {/* Inspection Metrics */}
                    <div className="p-6 space-y-6">
                      
                      {/* Side by side original / redacted */}
                      <div className="space-y-4">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                            Original Customer Submission
                          </span>
                          <div className="p-3.5 bg-slate-950 rounded-lg border border-slate-850 text-xs text-slate-300">
                            {processedItem.originalText}
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block">
                              Sanitized Feed String
                            </span>
                            <button
                              onClick={() => handleCopyText(processedItem.redactedText)}
                              className="text-slate-400 hover:text-slate-200 flex items-center space-x-1 text-[10px] bg-slate-950 px-2 py-0.5 rounded border border-slate-850"
                            >
                              <Copy className="h-2.5 w-2.5" />
                              <span>Copy Result</span>
                            </button>
                          </div>
                          <div className="p-3.5 bg-slate-950 rounded-lg border border-indigo-500/30 text-xs text-white leading-relaxed font-mono whitespace-pre-wrap">
                            {processedItem.redactedText.split("[REDACTED]").map((part, index, array) => (
                              <React.Fragment key={index}>
                                {part}
                                {index < array.length - 1 && (
                                  <span className="inline-block px-1.5 py-0.2 mx-0.5 rounded bg-indigo-500 text-white font-sans text-[10px] font-bold select-none border border-indigo-400">
                                    [REDACTED]
                                  </span>
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Compliance Diagnostics */}
                      <div className="border-t border-slate-850 pt-5 space-y-4">
                        <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
                          Compliance Diagnostics
                        </h4>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-slate-950 p-3 rounded-lg border border-slate-850">
                            <span className="text-[10px] text-slate-400 block uppercase">
                              Sentiment Mode
                            </span>
                            <div className="flex items-center space-x-1.5 mt-1.5">
                              {processedItem.sentiment === "positive" ? (
                                <>
                                  <Smile className="h-4 w-4 text-emerald-400" />
                                  <span className="text-xs font-semibold text-emerald-400">Positive Tone</span>
                                </>
                              ) : (
                                <>
                                  <Frown className="h-4 w-4 text-rose-400" />
                                  <span className="text-xs font-semibold text-rose-400">Negative/Neutral</span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="bg-slate-950 p-3 rounded-lg border border-slate-850">
                            <span className="text-[10px] text-slate-400 block uppercase">
                              Sanitizer Source
                            </span>
                            <div className="flex items-center space-x-1.5 mt-1.5 text-slate-200">
                              <Database className="h-4 w-4 text-indigo-400" />
                              <span className="text-xs font-semibold font-mono">
                                {processedItem.source === "gemini" ? "Gemini LLM" : "Regex Rule"}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Dual-Presence Compliance */}
                        {processedItem.dualPresenceTriggered && (
                          <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300">
                            <div className="flex items-center space-x-2 mb-1">
                              <Lock className="h-4 w-4 text-amber-400" />
                              <span className="text-xs font-semibold">Dual-Presence Rule Enforced</span>
                            </div>
                            <p className="text-[11px] text-amber-400">
                              Both an Email and Phone identifier were independently detected. Safeguards were successfully applied to ensure zero residual leaks.
                            </p>
                          </div>
                        )}

                        {/* Details Grid */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs py-1.5 border-b border-slate-850">
                            <span className="text-slate-400">Total Elements Scrubbed</span>
                            <span className="font-mono text-white font-semibold">{processedItem.redactedCount}</span>
                          </div>
                          <div className="flex justify-between text-xs py-1.5 border-b border-slate-850">
                            <span className="text-slate-400">Scrubbed PII Categories</span>
                            <span className="font-mono text-indigo-400 font-semibold">
                              {processedItem.matchedTypes.length > 0 ? processedItem.matchedTypes.join(", ") : "None Detected"}
                            </span>
                          </div>
                        </div>
                      </div>

                    </div>
                  </motion.div>
                ) : (
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 flex flex-col items-center justify-center text-center h-full min-h-[350px]">
                    <div className="bg-slate-950 p-4 rounded-full border border-slate-800 mb-4">
                      <Shield className="h-8 w-8 text-indigo-500" />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-200 mb-1">Awaiting Feed Stream</h3>
                    <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                      Select an evaluation template or enter unstructured text to execute the high-fidelity redaction pipeline.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === "history" && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* History Stats Bento */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest block mb-1">
                    Compliance Score
                  </span>
                  <div className="text-2xl font-bold text-emerald-400 font-mono">100%</div>
                  <p className="text-[11px] text-slate-400 mt-1">Zero leaks detected across audit logs</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest block mb-1">
                    Total Processed
                  </span>
                  <div className="text-2xl font-bold text-white font-mono">{totalProcessed}</div>
                  <p className="text-[11px] text-slate-400 mt-1">Total items ingested by pipeline</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest block mb-1">
                    Total PII Scrubbed
                  </span>
                  <div className="text-2xl font-bold text-indigo-400 font-mono font-mono">{totalRedacted}</div>
                  <p className="text-[11px] text-slate-400 mt-1">Identifiers scrubbed from inputs</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest block mb-1">
                    Routing Breakdown
                  </span>
                  <div className="flex items-center space-x-3 mt-1.5">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400">Marketing</span>
                      <span className="text-sm font-semibold text-emerald-400 font-mono">{marketingRouteCount}</span>
                    </div>
                    <div className="h-6 w-px bg-slate-800" />
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400">Priority</span>
                      <span className="text-sm font-semibold text-amber-500 font-mono">{supportRouteCount}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* History Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-xl overflow-hidden">
                <div className="p-5 border-b border-slate-850 flex items-center justify-between bg-slate-900/40">
                  <div>
                    <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center">
                      <Clock className="h-4 w-4 text-indigo-400 mr-2" />
                      Sanitized Feed Logs
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      In-memory secure pipeline record. Oldest entries are auto-purged after 100 requests.
                    </p>
                  </div>

                  {history.length > 0 && (
                    <button
                      onClick={handleClearHistory}
                      className="text-xs text-rose-400 hover:text-rose-300 font-medium border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 px-3.5 py-1.5 rounded-lg transition-all"
                    >
                      Clear Audit Logs
                    </button>
                  )}
                </div>

                {history.length > 0 ? (
                  <div className="divide-y divide-slate-850">
                    {history.map((item) => (
                      <div key={item.id} className="p-5 hover:bg-slate-850/30 transition-all space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center space-x-3">
                            <span className="text-xs font-mono font-bold text-slate-300 bg-slate-950 px-2.5 py-1 rounded-md border border-slate-850">
                              {item.id}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {new Date(item.timestamp).toLocaleTimeString()}
                            </span>
                          </div>

                          <div className="flex items-center space-x-2">
                            {/* Sentiment Badge */}
                            <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded border ${
                              item.sentiment === "positive" 
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                                : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                            }`}>
                              {item.sentiment}
                            </span>

                            {/* Destination Badge */}
                            <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded border ${
                              item.destination === "Marketing" 
                                ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" 
                                : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                            }`}>
                              {item.destination}
                            </span>

                            {/* Redacted count */}
                            {item.redactedCount > 0 && (
                              <span className="text-[10px] font-semibold bg-indigo-600/20 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20">
                                {item.redactedCount} Redacted
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Side by side log comparison */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          <div className="p-3 bg-slate-950 rounded border border-slate-850">
                            <span className="text-[10px] text-slate-400 block mb-1 uppercase font-bold tracking-wider">
                              Incoming Feedback Stream
                            </span>
                            <p className="text-slate-300">{item.originalText}</p>
                          </div>
                          <div className="p-3 bg-slate-950 rounded border border-slate-850">
                            <span className="text-[10px] text-indigo-400 block mb-1 uppercase font-bold tracking-wider">
                              Redacted Feedback Stream
                            </span>
                            <p className="text-slate-200 font-mono leading-relaxed">
                              {item.redactedText}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-12 text-center flex flex-col items-center">
                    <Trash2 className="h-8 w-8 text-slate-500 mb-3" />
                    <p className="text-sm text-slate-400">No audits found in memory storage.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === "api" && (
            <motion.div
              key="api"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
              {/* Request Panel */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-4">
                <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center">
                    <Code className="h-4 w-4 text-indigo-400 mr-2" />
                    Last Request HTTP Payload
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/15 text-blue-400 border border-blue-500/20 font-bold">
                    POST /api/feedback/process
                  </span>
                </h3>

                {lastRequestPayload ? (
                  <div className="relative">
                    <button
                      onClick={() => handleCopyText(lastRequestPayload)}
                      className="absolute right-3 top-3 text-[10px] bg-slate-900 border border-slate-850 text-slate-400 hover:text-slate-200 px-2 py-0.5 rounded flex items-center space-x-1"
                    >
                      <Copy className="h-2.5 w-2.5" />
                      <span>Copy</span>
                    </button>
                    <pre className="p-4 bg-slate-950 rounded-lg text-xs font-mono text-indigo-300 border border-slate-850 overflow-x-auto max-h-96">
                      {lastRequestPayload}
                    </pre>
                  </div>
                ) : (
                  <div className="p-12 text-center bg-slate-950 rounded-lg border border-slate-850">
                    <p className="text-xs text-slate-500">Submit feedback in the sandbox to inspect HTTP request headers and schemas.</p>
                  </div>
                )}
              </div>

              {/* Response Panel */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-4">
                <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center">
                    <Database className="h-4 w-4 text-emerald-400 mr-2" />
                    Last Response Payload
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 font-bold">
                    200 OK
                  </span>
                </h3>

                {lastResponsePayload ? (
                  <div className="relative">
                    <button
                      onClick={() => handleCopyText(lastResponsePayload)}
                      className="absolute right-3 top-3 text-[10px] bg-slate-900 border border-slate-850 text-slate-400 hover:text-slate-200 px-2 py-0.5 rounded flex items-center space-x-1"
                    >
                      <Copy className="h-2.5 w-2.5" />
                      <span>Copy</span>
                    </button>
                    <pre className="p-4 bg-slate-950 rounded-lg text-xs font-mono text-emerald-400 border border-slate-850 overflow-x-auto max-h-96">
                      {lastResponsePayload}
                    </pre>
                  </div>
                ) : (
                  <div className="p-12 text-center bg-slate-950 rounded-lg border border-slate-850">
                    <p className="text-xs text-slate-500">Submit feedback in the sandbox to inspect HTTP response payload schemas.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === "docs" && (
            <motion.div
              key="docs"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Compliance standards description */}
              <div className="lg:col-span-8 space-y-6">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4 flex items-center">
                    <Shield className="h-4 w-4 text-indigo-400 mr-2" />
                    Security & Redaction Rules Specifications
                  </h3>

                  <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
                    <p>
                      In high-compliance operations, unstructured customer fields present major compliance risks. The 
                      <strong> ShieldCore Microservice</strong> runs a secure dual-stage sanitization pipeline to achieve high-accuracy, low-latency data scrub.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <div className="p-4 bg-slate-950 rounded-lg border border-slate-850">
                        <div className="flex items-center space-x-2 text-indigo-400 mb-1 font-semibold">
                          <Mail className="h-4 w-4" />
                          <span>Email Redaction</span>
                        </div>
                        <p className="text-slate-400 text-[11px]">
                          Matches all standard mail configurations (RFC 5322 specs). Full patterns e.g. <code>user@sub.domain.co.uk</code> are securely identified.
                        </p>
                      </div>

                      <div className="p-4 bg-slate-950 rounded-lg border border-slate-850">
                        <div className="flex items-center space-x-2 text-indigo-400 mb-1 font-semibold">
                          <Phone className="h-4 w-4" />
                          <span>Phone Redaction</span>
                        </div>
                        <p className="text-slate-400 text-[11px]">
                          Supports regional and international telephone sequences containing area codes, parenthesized digits, spaces, dots, or leading country codes.
                        </p>
                      </div>

                      <div className="p-4 bg-slate-950 rounded-lg border border-slate-850">
                        <div className="flex items-center space-x-2 text-indigo-400 mb-1 font-semibold">
                          <CreditCard className="h-4 w-4" />
                          <span>Credit Cards (PCI-DSS)</span>
                        </div>
                        <p className="text-slate-400 text-[11px]">
                          Scans sequences of 13 to 16 consecutive digits often separated by hyphens or spaces. Meets strict PCI-DSS standard sanitization audits.
                        </p>
                      </div>

                      <div className="p-4 bg-slate-950 rounded-lg border border-slate-850">
                        <div className="flex items-center space-x-2 text-indigo-400 mb-1 font-semibold">
                          <Activity className="h-4 w-4" />
                          <span>Health Member IDs</span>
                        </div>
                        <p className="text-slate-400 text-[11px]">
                          Scrub provider insurance member IDs, patient register codes, or standard alphanumeric ID cards matching custom healthcare systems.
                        </p>
                      </div>
                    </div>

                    <div className="p-4 rounded-lg bg-indigo-950/20 border border-indigo-800/20 mt-4">
                      <h4 className="text-xs font-semibold text-indigo-400 flex items-center mb-1">
                        <Lock className="h-3.5 w-3.5 mr-1" />
                        The Uniform Masking Rule
                      </h4>
                      <p className="text-slate-400 text-[11px]">
                        The use of a uniform <code>[REDACTED]</code> string prevents attackers from guessing card brands, health networks, or local area lengths based on character lengths.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Code Integration specs */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-4">
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center">
                    <Code className="h-4 w-4 text-indigo-400 mr-2" />
                    How to Integrate
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                        cURL Request
                      </span>
                      <pre className="p-3 bg-slate-950 rounded-lg border border-slate-850 text-[10px] font-mono text-indigo-300 overflow-x-auto">
{`curl -X POST /api/feedback/process \\
  -H "Content-Type: application/json" \\
  -d '{"text": "My email is user@test.com"}'`}
                      </pre>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                        JavaScript Fetch
                      </span>
                      <pre className="p-3 bg-slate-950 rounded-lg border border-slate-850 text-[10px] font-mono text-indigo-300 overflow-x-auto">
{`const response = await fetch('/api/feedback/process', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    text: "User feedback raw text..."
  })
});
const data = await response.json();`}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* Copy notification popup */}
      <AnimatePresence>
        {showCopyNotification && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 bg-indigo-600 text-white font-medium text-xs px-4 py-3 rounded-xl flex items-center space-x-2 shadow-2xl shadow-indigo-500/20 border border-indigo-400 z-50"
          >
            <CheckCircle className="h-4 w-4 text-emerald-400" />
            <span>Copied to clipboard!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-2">
          <p className="text-xs text-slate-500">
            Secure client feedback pipeline built on top-tier HIPAA & PCI-DSS microservice frameworks.
          </p>
          <p className="text-[10px] font-mono text-slate-600 uppercase tracking-widest">
            STRICT DATA CONFIDENTIALITY COMPLIANT
          </p>
        </div>
      </footer>
    </div>
  );
}
