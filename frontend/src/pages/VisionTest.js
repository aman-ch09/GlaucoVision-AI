import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Monitor, Maximize, Play, Ruler, Eye as EyeIcon, Check, X } from 'lucide-react';

// The data structure for the eye chart
const snellenRows = [
  { row: 1, letters: 'E', acuity: '20/200', scale: 'text-8xl md:text-9xl tracking-normal' },
  { row: 2, letters: 'F P', acuity: '20/100', scale: 'text-6xl md:text-7xl tracking-[0.5em] ml-[0.5em]' },
  { row: 3, letters: 'T O Z', acuity: '20/70', scale: 'text-4xl md:text-5xl tracking-[0.6em] ml-[0.6em]' },
  { row: 4, letters: 'L P E D', acuity: '20/50', scale: 'text-2xl md:text-3xl tracking-[0.7em] ml-[0.7em]' },
  { row: 5, letters: 'P E C F D', acuity: '20/40', scale: 'text-xl md:text-2xl tracking-[0.8em] ml-[0.8em]' },
  { row: 6, letters: 'E D F C Z P', acuity: '20/30', scale: 'text-lg md:text-xl tracking-[0.9em] ml-[0.9em]' },
  { row: 7, letters: 'F E L O P Z D', acuity: '20/25', scale: 'text-base md:text-lg tracking-[1em] ml-[1em]' },
  { row: 8, letters: 'D E F P T E C', acuity: '20/20', scale: 'text-sm md:text-base tracking-[1.1em] ml-[1.1em]' },
];

export default function VisionTest() {
  const navigate = useNavigate();
  
  // Setup State
  const [activeEye, setActiveEye] = useState('OD');
  const [distance, setDistance] = useState(2.0);
  
  // Test Execution State
  const [isTestActive, setIsTestActive] = useState(false);
  const [currentRowIndex, setCurrentRowIndex] = useState(0);
  const [finalScore, setFinalScore] = useState(null);

  // --- Logic Handlers ---
  const startTest = () => {
    setIsTestActive(true);
    setCurrentRowIndex(0);
    setFinalScore(null);
  };

  const endTest = (score) => {
    setFinalScore(score);
    setIsTestActive(false);
  };

  const handlePass = () => {
    if (currentRowIndex < snellenRows.length - 1) {
      setCurrentRowIndex(prev => prev + 1);
    } else {
      endTest(snellenRows[currentRowIndex].acuity); // Passed the perfect 20/20 row
    }
  };

  const handleFail = () => {
    // If they fail the first row, they are worse than 20/200. Otherwise, score is the previous row.
    const score = currentRowIndex === 0 ? 'Worse than 20/200' : snellenRows[currentRowIndex - 1].acuity;
    endTest(score);
  };

  const currentRowData = snellenRows[currentRowIndex];

  return (
    <div className="h-full flex flex-col animate-in fade-in duration-500">
      
      {/* Header Area */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <button 
            onClick={() => navigate('/dashboard')}
            className="flex items-center text-sm font-medium text-slate-500 hover:text-blue-600 transition-colors mb-2"
          >
            <ArrowLeft size={16} className="mr-1" /> Back to Modules
          </button>
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Acuity Protocol</h1>
            {finalScore && (
              <span className="bg-emerald-100 text-emerald-800 text-sm font-bold px-3 py-1 rounded-full shadow-sm">
                Last Result: {activeEye} - {finalScore}
              </span>
            )}
          </div>
          <p className="text-slate-500 mt-1">Digital Snellen examination and visual acuity tracking.</p>
        </div>
      </div>

      {/* Conditionally Render Setup OR Active Test */}
      {!isTestActive ? (
        
        /* ==========================================
           1. SETUP VIEW (Left Preview + Right Controls)
           ========================================== */
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
          
          {/* Left Column: Display Preview */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/60 shadow-sm flex flex-col overflow-hidden relative">
            <div className="h-12 border-b border-slate-100 flex items-center justify-between px-4 bg-slate-50/50">
              <div className="flex items-center text-slate-500 text-sm font-medium">
                <Monitor size={16} className="mr-2" /> Display Preview
              </div>
              <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors">
                <Maximize size={16} />
              </button>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center p-8 bg-white opacity-50 blur-[1px]">
              <div className="text-center font-serif text-slate-900 select-none">
                {snellenRows.slice(0, 4).map((row, i) => (
                  <div key={i} className={`${row.scale} mb-6 leading-none`}>{row.letters}</div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Control Panel */}
          <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 flex flex-col">
            <h2 className="text-lg font-bold text-slate-900 mb-6">Test Calibration</h2>

            {/* Eye Selection */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-slate-700 mb-3 flex items-center">
                <EyeIcon size={16} className="mr-2 text-slate-400" /> Isolating Eye
              </label>
              <div className="flex p-1 bg-slate-100 rounded-xl">
                {['OD', 'OS', 'OU'].map((eye) => (
                  <button
                    key={eye}
                    onClick={() => setActiveEye(eye)}
                    className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-200 ${
                      activeEye === eye ? 'bg-white text-blue-700 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {eye === 'OD' ? 'Right (OD)' : eye === 'OS' ? 'Left (OS)' : 'Both (OU)'}
                  </button>
                ))}
              </div>
            </div>

            {/* Distance Calibration */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-slate-700 mb-3 flex items-center">
                <Ruler size={16} className="mr-2 text-slate-400" /> Screen Distance
              </label>
              <div className="flex items-center gap-4">
                <input 
                  type="range" min="1" max="6" step="0.5" value={distance} onChange={(e) => setDistance(e.target.value)}
                  className="flex-1 accent-blue-600 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer" 
                />
                <div className="w-20 text-right">
                  <span className="text-lg font-bold text-slate-900">{distance}</span>
                  <span className="text-xs font-medium text-slate-500 ml-1">m</span>
                </div>
              </div>
            </div>

            <div className="flex-1"></div>

            {/* ACTION BUTTON -> Triggers startTest() */}
            <button 
              onClick={startTest}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-bold flex items-center justify-center transition-colors shadow-sm shadow-blue-600/20 group"
            >
              <Play fill="currentColor" size={16} className="mr-2 group-hover:scale-110 transition-transform" />
              Initiate Protocol
            </button>
          </div>
        </div>

      ) : (

        /* ==========================================
           2. ACTIVE TEST VIEW (Full Screen Mode)
           ========================================== */
        <div className="flex-1 bg-white rounded-2xl border border-slate-200/60 shadow-lg flex flex-col overflow-hidden relative animate-in zoom-in-95 duration-300">
          
          {/* Active Test Header */}
          <div className="h-14 bg-slate-900 flex items-center justify-between px-6 text-white">
            <div className="flex items-center gap-4">
              <span className="flex items-center text-sm font-medium text-slate-300">
                <EyeIcon size={16} className="mr-2" /> Testing: {activeEye === 'OD' ? 'Right Eye' : activeEye === 'OS' ? 'Left Eye' : 'Both Eyes'}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
            </div>
            <div className="text-sm font-bold text-blue-400">
              Target Acuity: {currentRowData.acuity}
            </div>
          </div>

          {/* Massive Display Area */}
          <div className="flex-1 flex items-center justify-center p-8 bg-white">
            <div className={`font-serif text-slate-900 select-none ${currentRowData.scale} transition-all duration-500 ease-in-out`}>
              {currentRowData.letters}
            </div>
          </div>

          {/* Doctor Control Bar (Bottom) */}
          <div className="bg-slate-50 border-t border-slate-200/60 p-4 flex items-center justify-center gap-4">
            <button 
              onClick={handleFail}
              className="flex-1 max-w-xs py-4 px-6 bg-white border-2 border-slate-200 text-slate-700 hover:border-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl font-bold flex items-center justify-center transition-all group"
            >
              <X size={20} className="mr-2 group-hover:scale-110 transition-transform" />
              Failed Row / End
            </button>
            <button 
              onClick={handlePass}
              className="flex-1 max-w-xs py-4 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center justify-center transition-all shadow-md group"
            >
              <Check size={20} className="mr-2 group-hover:scale-110 transition-transform" />
              Patient Passed
            </button>
          </div>

        </div>
      )}
    </div>
  );
}