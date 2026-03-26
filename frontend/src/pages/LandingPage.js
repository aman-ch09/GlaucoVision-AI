import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, ShieldCheck, Activity, Bot, ArrowRight, BrainCircuit } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans selection:bg-blue-500/30">
      
      {/* Public Navbar */}
      <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Eye className="w-6 h-6" />
            </div>
            <span className="text-xl font-semibold text-slate-900 tracking-tight">
              GlaucoVision <span className="font-light italic text-blue-600">AI</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
           
            <button 
              onClick={() => navigate('/login')} 
              className="px-5 py-2.5 text-sm font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-2"
            >
              Get Started <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="pt-32 pb-16 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="text-center max-w-3xl mx-auto mb-20 mt-12"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold tracking-widest uppercase mb-6">
              <BrainCircuit size={14} /> Next-Generation Diagnostic AI
            </div>
            <h1 className="text-5xl md:text-7xl font-bold text-slate-900 tracking-tight leading-tight mb-8">
              Clinical precision, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                powered by deep learning.
              </span>
            </h1>
            <p className="text-lg text-slate-500 mb-10 leading-relaxed max-w-2xl mx-auto">
              Equip your practice with state-of-the-art neural networks. Instantly analyze retinal fundus imagery for Glaucoma markers and administer digital acuity protocols.
            </p>
            <div className="flex items-center justify-center gap-4">
              <button 
                onClick={() => navigate('/login')} 
                className="px-8 py-4 text-base font-medium bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 flex items-center gap-2"
              >
                Access Platform <ArrowRight size={18} />
              </button>
            </div>
          </motion.div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24">
            <FeatureCard 
              icon={Activity} 
              title="Retinal AI Analysis" 
              desc="Upload fundus imagery for instant neural network screening. Detect Glaucoma markers with high confidence and extract detailed vessel maps."
            />
            <FeatureCard 
              icon={Bot} 
              title="LLM Medical Summaries" 
              desc="Automatically generate localized, clinical-grade medical reports using Llama-3 integrations tailored for your patient's native language."
            />
            <FeatureCard 
              icon={ShieldCheck} 
              title="Secure Patient Records" 
              desc="Enterprise-grade architecture with JWT authentication and PostgreSQL to securely maintain your diagnostic history and patient data."
            />
          </div>
        </div>
      </main>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, desc }) {
  return (
    <div className="bg-white p-8 rounded-3xl border border-slate-200 clinical-shadow hover:-translate-y-1 transition-transform duration-300">
      <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-6 text-blue-600">
        <Icon size={24} />
      </div>
      <h3 className="text-xl font-semibold text-slate-900 mb-3">{title}</h3>
      <p className="text-slate-500 leading-relaxed text-sm">{desc}</p>
    </div>
  );
}