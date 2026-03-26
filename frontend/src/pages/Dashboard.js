import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Bot, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function DashboardHome() {
  const navigate = useNavigate();

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Diagnostic Modules</h1>
        <p className="text-slate-500 text-sm">Select a protocol to initiate a new examination.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
        {/* Retinal Scanner Card */}
        <div 
          onClick={() => navigate('/dashboard/scan')} 
          className="group bg-white rounded-2xl p-6 border border-slate-200 clinical-shadow cursor-pointer hover:border-blue-400 hover:shadow-lg transition-all duration-300"
        >
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Activity size={24} />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Retinal AI Scanner</h3>
          <p className="text-slate-500 text-sm leading-relaxed mb-6">Deep neural network analysis of fundus imagery for Glaucoma detection and cup-to-disc ratio mapping.</p>
          <div className="flex items-center text-sm font-semibold text-blue-600">
            Initiate Protocol <ChevronRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Vision Test Card */}
        <div 
          onClick={() => navigate('/dashboard/vision')} 
          className="group bg-white rounded-2xl p-6 border border-slate-200 clinical-shadow cursor-pointer hover:border-indigo-400 hover:shadow-lg transition-all duration-300"
        >
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Bot size={24} />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Acuity Protocol</h3>
          <p className="text-slate-500 text-sm leading-relaxed mb-6">Mathematically calibrated digital Snellen examination for Myopia and visual acuity tracking.</p>
          <div className="flex items-center text-sm font-semibold text-indigo-600">
            Initiate Protocol <ChevronRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}