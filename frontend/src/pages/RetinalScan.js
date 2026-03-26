import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload, AlertTriangle, CheckCircle2, 
  RefreshCw, FileDown, MessageSquare, Terminal, X, Send, Bot
} from 'lucide-react';

export default function RetinalScan() {
  const navigate = useNavigate();
  const [step, setStep] = useState("upload"); // 'upload', 'scanning', 'results'
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [results, setResults] = useState(null);

  const handleFileUpload = (selectedFile) => {
    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
    setStep("scanning");
  };

  const resetScan = () => {
    setFile(null);
    setPreviewUrl("");
    setResults(null);
    setStep("upload");
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-12 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Retinal AI Scanner</h1>
          <p className="text-sm text-slate-500">Deep neural network fundus analysis</p>
        </div>
        <button 
          onClick={() => navigate('/dashboard')} 
          className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
        >
          Close Scanner
        </button>
      </div>

      {/* Dynamic Content Area */}
      <AnimatePresence mode="wait">
        {step === "upload" && <UploadZone key="upload" onUpload={handleFileUpload} />}
        {step === "scanning" && <ScanningState key="scan" file={file} previewUrl={previewUrl} onComplete={(data) => { setResults(data); setStep("results"); }} />}
        {step === "results" && results && <AnalysisDashboard key="results" results={results} previewUrl={previewUrl} onReset={resetScan} />}
      </AnimatePresence>
    </motion.div>
  );
}

// ==========================================
// 1. UPLOAD ZONE
// ==========================================
function UploadZone({ onUpload }) {
  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files?.[0]) onUpload(e.dataTransfer.files[0]);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
      <label 
        onDragOver={e => e.preventDefault()} 
        onDrop={handleDrop}
        htmlFor="fundus-upload"
        className="group relative w-full h-[500px] bg-white rounded-3xl border-2 border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50/50 transition-all duration-300 flex flex-col items-center justify-center cursor-pointer overflow-hidden clinical-shadow"
      >
        <div className="p-5 rounded-2xl bg-blue-50 text-blue-600 mb-6 group-hover:scale-110 transition-transform duration-500">
          <Upload size={32} />
        </div>
        <h3 className="text-xl font-semibold text-slate-900 mb-2">Drag & Drop Fundus Image</h3>
        <p className="text-slate-500 text-sm mb-6">Supports high-resolution JPG, PNG, or DICOM exports.</p>
        <div className="px-6 py-2.5 rounded-full bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors">
          Browse Local Files
        </div>
      </label>
      <input id="fundus-upload" type="file" className="hidden" accept="image/*" onChange={e => { if (e.target.files?.[0]) onUpload(e.target.files[0]); }} />
    </motion.div>
  );
}

// ==========================================
// 2. SCANNING STATE
// ==========================================
function ScanningState({ file, previewUrl, onComplete }) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("Initializing neural weights...");
  const requestSent = useRef(false);

  useEffect(() => {
    const runAnalysis = async () => {
      // 1. Block the duplicate API call, but DON'T block the animations below!
      if (requestSent.current) return; 
      requestSent.current = true;
      
      const formData = new FormData();
      formData.append("file", file);

      try {
        const token = localStorage.getItem("token");
        const response = await axios.post("http://127.0.0.1:8000/api/scan", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
                "Authorization": `Bearer ${token}` 
            }
        });
        
        // 2. Safely trigger the completion transition
        setTimeout(() => onComplete(response.data), 1000); 
      } catch (error) {
        console.error(error);
        alert("Backend connection failed.");
        onComplete(null);
      }
    };

    runAnalysis();

    // 3. UI Animations (These will now run perfectly)
    const texts = ["Extracting vessel map...", "Analyzing cup-to-disc ratio...", "Generating clinical report..."];
    let i = 0;
    const txtInterval = setInterval(() => { if(i < texts.length) setStatus(texts[i++]); }, 1500);
    const progInterval = setInterval(() => { setProgress(old => (old < 95 ? old + 2 : 95)); }, 100);

    return () => { 
        clearInterval(txtInterval); 
        clearInterval(progInterval); 
    };
  }, [file]); // We removed onComplete from here so it doesn't cause infinite loops

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center h-[500px] bg-white rounded-3xl clinical-shadow border border-slate-100">
      <div className="relative w-64 h-64 rounded-2xl overflow-hidden shadow-inner mb-10 border border-slate-200">
        <img src={previewUrl} alt="Scanning" className="w-full h-full object-cover opacity-60 grayscale" />
        <motion.div 
          className="absolute left-0 right-0 h-24 bg-gradient-to-b from-transparent to-blue-500/30 border-b-2 border-blue-500" 
          animate={{ top: ["-20%", "100%"] }} 
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }} 
        />
      </div>
      <div className="w-full max-w-md px-6">
        <div className="flex justify-between items-end mb-2">
          <p className="text-sm font-semibold text-blue-600">{status}</p>
          <p className="text-xs font-bold text-slate-400">{progress}%</p>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <motion.div className="h-full bg-blue-600" animate={{ width: `${progress}%` }} transition={{ ease: "easeOut" }} />
        </div>
      </div>
    </motion.div>
  );
}
// ==========================================
// 3. ANALYSIS DASHBOARD
// ==========================================
function AnalysisDashboard({ results, previewUrl, onReset }) {
  const [chatOpen, setChatOpen] = useState(false);
  const isGlaucoma = results.diagnosis_class === "Glaucoma";
  const theme = isGlaucoma ? "rose" : "emerald";

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Left Column: Image Viewer */}
      <div className="lg:col-span-1 h-[500px] bg-slate-900 rounded-3xl p-2 relative overflow-hidden group">
        <ImageViewer original={previewUrl} processed={results.vessel_image} />
      </div>

      {/* Right Column: Data & Controls */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-6 h-48">
          
          {/* Diagnostic Result Card */}
          <div className="bg-white rounded-3xl p-6 clinical-shadow border border-slate-100 flex flex-col justify-center items-center relative overflow-hidden">
            <div className={`absolute top-0 w-full h-1.5 bg-${theme}-500`} />
            <span className="text-xs font-bold tracking-widest uppercase text-slate-400 mb-2">Confidence Score</span>
            <span className="text-5xl font-bold text-slate-900 tracking-tight">{results.confidence.toFixed(1)}%</span>
            <div className={`mt-4 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-${theme}-50 text-${theme}-600 border border-${theme}-200 flex items-center gap-2`}>
              {isGlaucoma ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}
              {results.diagnosis_class} DETECTED
            </div>
          </div>

          {/* Action Buttons */}
          <div className="bg-white rounded-3xl p-5 clinical-shadow border border-slate-100 flex flex-col justify-center gap-3">
            <button onClick={() => window.open("http://127.0.0.1:8000/api/download-report")} className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-slate-700 text-sm font-medium">
              <span>Export Medical Report</span> <FileDown size={16} />
            </button>
            <button onClick={() => setChatOpen(true)} className="w-full flex items-center justify-between p-3 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 transition-colors text-blue-700 text-sm font-medium">
              <span>Consult AI Assistant</span> <MessageSquare size={16} />
            </button>
            <button onClick={onReset} className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-slate-700 text-sm font-medium">
              <span>Run New Scan</span> <RefreshCw size={16} />
            </button>
          </div>
        </div>

        {/* LLM Report Terminal */}
        <div className="flex-1 bg-slate-50 rounded-3xl border border-slate-200 overflow-hidden flex flex-col h-[296px]">
          <div className="px-6 py-3 border-b border-slate-200 flex items-center gap-2 bg-white">
            <Terminal size={16} className="text-slate-400" />
            <span className="text-xs font-bold tracking-widest uppercase text-slate-500">Clinical Summary Generation</span>
          </div>
          <div className="p-6 flex-1 overflow-y-auto">
             <TypewriterText text={results.clinical_assessment || results.doctor_report} />
          </div>
        </div>
      </div>

      {/* Hidden Chat Component */}
      <ChatTerminal isOpen={chatOpen} onClose={() => setChatOpen(false)} diagnosis={results.diagnosis_class} confidence={results.confidence} />
    </motion.div>
  );
}

// ==========================================
// HELPERS & SUB-COMPONENTS
// ==========================================

function ImageViewer({ original, processed }) {
  const [mode, setMode] = useState("rgb");
  return (
    <>
      <img src={mode === "rgb" ? original : `data:image/png;base64,${processed}`} alt="Retinal Scan" className="w-full h-full object-cover rounded-2xl" />
      <div className="absolute bottom-6 left-0 right-0 flex justify-center">
        <div className="bg-white/10 backdrop-blur-md p-1.5 rounded-full flex gap-1 border border-white/20">
          <button onClick={() => setMode("rgb")} className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${mode === "rgb" ? "bg-white text-slate-900 shadow-md" : "text-white hover:bg-white/10"}`}>RGB Fundus</button>
          <button onClick={() => setMode("vessel")} className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${mode === "vessel" ? "bg-white text-slate-900 shadow-md" : "text-white hover:bg-white/10"}`}>Vessel Map</button>
        </div>
      </div>
    </>
  );
}

function TypewriterText({ text }) {
  const [display, setDisplay] = useState("");
  useEffect(() => {
    let i = 0;
    setDisplay("");
    if (!text) return;
    const timer = setInterval(() => {
      if (i < text.length) { setDisplay(prev => prev + text.charAt(i)); i++; } 
      else clearInterval(timer);
    }, 15);
    return () => clearInterval(timer);
  }, [text]);
  return <p className="font-mono text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">{display}<span className="animate-pulse text-blue-500">_</span></p>;
}

function ChatTerminal({ isOpen, onClose, diagnosis, confidence }) {
  const [messages, setMessages] = useState([{ id: 1, role: "assistant", content: "I am your clinical AI assistant. How can I help clarify this report?" }]);
  const [input, setInput] = useState("");
  const endRef = useRef(null);

  useEffect(() => { if(isOpen) endRef.current?.scrollIntoView({behavior: "smooth"}); }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setMessages(prev => [...prev, { id: Date.now(), role: "user", content: userMsg }]);
    setInput("");
    
    try {
      const token = localStorage.getItem("token"); // Get auth token
      
      // Request updated to /api/chat WITH token attached
      const response = await axios.post("http://127.0.0.1:8000/api/chat", {
        message: userMsg, 
        context_diagnosis: diagnosis, 
        context_confidence: confidence.toString(), 
        language: "English"
      }, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      
      setMessages(prev => [...prev, { id: Date.now() + 1, role: "assistant", content: response.data.reply }]);
    } catch (e) { 
      setMessages(prev => [...prev, { id: Date.now() + 1, role: "assistant", content: "Error connecting to AI service." }]); 
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="fixed bottom-8 right-8 w-96 z-50 rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col h-[550px] clinical-shadow">
      <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-100 text-blue-600"><Bot size={16} /></div>
          <span className="text-sm font-bold text-slate-800">Clinical Assistant</span>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 bg-white p-1 rounded-md border border-slate-200"><X size={16}/></button>
      </div>
      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-white">
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed ${m.role === "user" ? "bg-blue-600 text-white rounded-tr-sm shadow-md shadow-blue-600/20" : "bg-slate-50 text-slate-700 rounded-tl-sm border border-slate-100"}`}>
                {m.content}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2">
        <input type="text" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSend()} placeholder="Ask a clinical question..." className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all shadow-sm" />
        <button onClick={handleSend} className="p-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-md shadow-blue-600/20"><Send size={18} /></button>
      </div>
    </motion.div>
  );
}