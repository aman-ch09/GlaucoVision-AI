import React, { useState } from 'react';
// Cleaned imports: Only what is actually used
import { ChevronLeft, CreditCard, Monitor, Smartphone } from 'lucide-react';

// --- MEDICAL MATH (RECALIBRATED FOR 1 METER) ---
// Snellen 20/20 letter subtends 5 arc-minutes.
// Formula: Height = Distance * tan(5') 
// At 1 Meter (1000mm): 20/20 Height = ~1.45mm
// At 40 cm (400mm): 20/20 Height = ~0.58mm 

const LEVELS = [
  { label: "20/200", factor: 10, estimate: "High Myopia (>-2.5 D)" },
  { label: "20/100", factor: 5, estimate: "Moderate Myopia (-2.0 D)" },
  { label: "20/70", factor: 3.5, estimate: "Mild Myopia (-1.5 D)" },
  { label: "20/50", factor: 2.5, estimate: "Low Myopia (-1.0 D)" }, 
  { label: "20/40", factor: 2.0, estimate: "Borderline (-0.75 D)" },
  { label: "20/30", factor: 1.5, estimate: "Slight Blur (-0.50 D)" },
  { label: "20/20", factor: 1.0, estimate: "Perfect Vision (0.00 D)" },
  { label: "20/15", factor: 0.75, estimate: "Superior Vision" }
];

const getLetters = () => {
  const chars = "CDHKNORSVZ"; 
  return Array(5).fill("").map(() => chars[Math.floor(Math.random() * chars.length)]).join(" ");
};

export default function VisionTest({ onBack }) {
  // States
  const [step, setStep] = useState("mode"); // mode -> calibration -> instructions -> test -> result
  const [device, setDevice] = useState("laptop"); // laptop (1m) or phone (40cm)
  const [cardPixels, setCardPixels] = useState(300); // Slider value
  const [pixelsPerMm, setPixelsPerMm] = useState(0);
  
  const [levelIndex, setLevelIndex] = useState(0); // 0 = 20/200
  const [currentLetters, setCurrentLetters] = useState("E");

  // --- LOGIC ---

  const selectMode = (mode) => {
    setDevice(mode);
    setStep("calibration");
  };

  const finishCalibration = () => {
    // ID Card is 85.6mm wide
    setPixelsPerMm(cardPixels / 85.6);
    setStep("instructions");
  };

  const startTest = () => {
    setLevelIndex(0); // Start Big
    setCurrentLetters(getLetters());
    setStep("test");
  };

  const handleAnswer = (correct) => {
    if (correct) {
      if (levelIndex < LEVELS.length - 1) {
        setLevelIndex(levelIndex + 1); // Go Smaller
        setCurrentLetters(getLetters());
      } else {
        setStep("result"); // Finished all (20/15)
      }
    } else {
      // Failed current level. Result is PREVIOUS level.
      setLevelIndex(Math.max(0, levelIndex - 1));
      setStep("result");
    }
  };

  // --- RENDERERS ---

  // 1. SELECT MODE
  if (step === "mode") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8 p-6 text-center">
        <div>
            <h2 className="text-3xl font-bold text-white mb-2">Select Device</h2>
            <p className="text-slate-400">This determines the testing distance.</p>
        </div>
        <div className="flex gap-6">
            <button onClick={() => selectMode("laptop")} className="p-6 bg-slate-900/50 border border-white/10 rounded-xl hover:border-[#22d3ee] hover:bg-[#22d3ee]/10 transition-all group">
                <Monitor size={48} className="text-white group-hover:text-[#22d3ee] mb-4 mx-auto"/>
                <h3 className="text-white font-bold">LAPTOP / PC</h3>
                <p className="text-xs text-slate-400 mt-2">Distance: 1 Meter</p>
                <p className="text-[10px] text-[#22d3ee] mt-1">Recalibrated for accuracy</p>
            </button>
            <button onClick={() => selectMode("phone")} className="p-6 bg-slate-900/50 border border-white/10 rounded-xl hover:border-[#a78bfa] hover:bg-[#a78bfa]/10 transition-all group">
                <Smartphone size={48} className="text-white group-hover:text-[#a78bfa] mb-4 mx-auto"/>
                <h3 className="text-white font-bold">PHONE</h3>
                <p className="text-xs text-slate-400 mt-2">Distance: 40 cm</p>
                <p className="text-[10px] text-[#a78bfa] mt-1">Reading Check Only</p>
            </button>
        </div>
        <button onClick={onBack} className="text-slate-500 hover:text-white flex items-center gap-2 mt-4"><ChevronLeft size={16}/> Back</button>
      </div>
    );
  }

  // 2. CALIBRATION
  if (step === "calibration") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 p-6 text-center">
        <h2 className="text-2xl font-bold text-white">Screen Calibration</h2>
        <p className="text-slate-400 text-sm max-w-md">Place a standard credit/ID card against the screen. Adjust the slider until the blue box matches the card width EXACTLY.</p>
        
        <div className="relative bg-blue-500/20 border-2 border-blue-400 rounded-lg flex items-center justify-center" style={{ width: `${cardPixels}px`, height: `${cardPixels/1.58}px` }}>
            <CreditCard className="text-blue-300 opacity-50" />
            <span className="absolute -top-6 text-xs text-blue-300">Match Width</span>
        </div>

        <div className="w-64">
            <input type="range" min="100" max="600" value={cardPixels} onChange={(e)=>setCardPixels(Number(e.target.value))} className="w-full accent-[#22d3ee]"/>
        </div>

        <button onClick={finishCalibration} className="px-8 py-3 bg-[#22d3ee] text-black font-bold rounded-full hover:bg-[#22d3ee]/90">CONFIRM SIZE</button>
      </div>
    );
  }

  // 3. INSTRUCTIONS
  if (step === "instructions") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 p-6 text-center">
        <h2 className="text-2xl font-bold text-white">Setup Instructions</h2>
        <div className="bg-slate-900/50 p-6 rounded-xl border border-white/10 text-left space-y-4 max-w-md">
            <p className="text-white flex gap-3"><span className="text-[#22d3ee] font-bold">1.</span> {device === "laptop" ? "Step back 1 METER (approx 3.3 feet)." : "Hold phone 40cm (16 inches) away."}</p>
            <p className="text-white flex gap-3"><span className="text-[#22d3ee] font-bold">2.</span> Cover one eye with your hand.</p>
            <p className="text-white flex gap-3"><span className="text-[#22d3ee] font-bold">3.</span> Remove glasses if checking for prescription.</p>
        </div>
        <button onClick={startTest} className="px-8 py-3 bg-[#34d399] text-black font-bold rounded-full hover:bg-[#34d399]/90">I AM READY</button>
      </div>
    );
  }

  // 4. TEST
  if (step === "test") {
    // Calculate Height in Pixels
    // Base 20/20 Height at 1m = 1.45mm
    // Base 20/20 Height at 40cm = 0.58mm
    const baseMm = device === "laptop" ? 1.45 : 0.58;
    const letterHeightMm = baseMm * LEVELS[levelIndex].factor;
    const letterHeightPx = letterHeightMm * pixelsPerMm;

    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-12 p-6 text-center">
        <div className="bg-white p-12 rounded-xl min-w-[300px] flex items-center justify-center">
            {/* lineHeight: 1 ensures the div doesn't add extra height */}
            <h1 className="font-sans font-black text-black leading-none tracking-[0.5em]" style={{ fontSize: `${letterHeightPx}px` }}>
                {currentLetters}
            </h1>
        </div>
        
        <div className="space-y-4">
            <p className="text-slate-400 text-sm font-mono">LEVEL {levelIndex + 1} / {LEVELS.length}</p>
            <p className="text-white text-lg font-bold">Can you read this line?</p>
            <div className="flex gap-4 justify-center">
                <button onClick={() => handleAnswer(false)} className="px-6 py-3 border border-rose-500 text-rose-500 rounded-lg hover:bg-rose-500/10">NO / BLURRY</button>
                <button onClick={() => handleAnswer(true)} className="px-6 py-3 bg-emerald-500 text-black rounded-lg hover:bg-emerald-400">YES / CLEAR</button>
            </div>
        </div>
      </div>
    );
  }

  // 5. RESULT
  if (step === "result") {
    const result = LEVELS[levelIndex];
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 p-6 text-center">
        <div className="w-24 h-24 rounded-full bg-[#22d3ee]/20 flex items-center justify-center border-2 border-[#22d3ee] text-[#22d3ee] text-2xl font-bold">
            {result.label}
        </div>
        <div>
            <h2 className="text-3xl font-bold text-white">Vision Estimate</h2>
            <p className="text-xl text-[#22d3ee] mt-2">{result.estimate}</p>
        </div>
        <p className="text-slate-400 text-xs max-w-sm">Note: If you tested without glasses, this is your estimated prescription. If you tested with glasses, this is your current visual acuity.</p>
        
        <div className="flex gap-4">
            <button onClick={onBack} className="px-6 py-3 border border-white/20 text-white rounded-lg hover:bg-white/5">DASHBOARD</button>
            <button onClick={() => setStep("mode")} className="px-6 py-3 bg-[#22d3ee] text-black rounded-lg hover:bg-[#22d3ee]/80">RETEST</button>
        </div>
      </div>
    );
  }
}