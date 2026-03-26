import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Calendar, Activity, TrendingUp, FileText, Coffee, ShieldAlert, History } from 'lucide-react';
import FindDoctorButton from '../components/FindDoctorButton';

export default function PatientRecords() {
  const [searchQuery, setSearchQuery] = useState('');
  
  // Dynamic State
  const [patientData, setPatientData] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch data from backend on component mount
  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        const token = localStorage.getItem("token"); // Grab the secure login token
        const response = await axios.get("http://127.0.0.1:8000/api/records", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        
        setPatientData(response.data);
        
        // Auto-select the most recent scan if they have records
        if (response.data.records && response.data.records.length > 0) {
          setSelectedRecord(response.data.records[0]);
        }
      } catch (error) {
        console.error("Error fetching records:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPatientData();
  }, []);

  // 1. Loading UI
  if (loading) {
    return (
      <div className="h-full flex items-center justify-center text-slate-500 animate-pulse">
        Fetching your clinical records...
      </div>
    );
  }

  // 2. Empty State UI (If the user exists, but hasn't done any scans)
  if (!patientData || !patientData.records || patientData.records.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center animate-in fade-in">
        <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mb-4">
          <History size={32} />
        </div>
        <h2 className="text-xl font-bold text-slate-900">No Scans Found</h2>
        <p className="text-slate-500 mt-2 max-w-md">
          You haven't completed any retinal scans yet. Head over to the Retinal Scanner to establish your clinical baseline.
        </p>
      </div>
    );
  }

  // 3. Main Dashboard UI
  return (
    <div className="h-full flex flex-col animate-in fade-in duration-500">
      
      {/* Header & Search */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Patient Records</h1>
          <p className="text-slate-500 mt-1">Longitudinal tracking, AI analysis, and clinical histories.</p>
        </div>
        <div className="relative w-72">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search patient name..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200/80 rounded-xl text-sm focus:ring-4 focus:ring-blue-50 focus:border-blue-400 outline-none transition-all shadow-sm"
          />
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
        
        {/* LEFT COLUMN: Patient Profile & History List */}
        <div className="lg:col-span-4 flex flex-col gap-6 h-full">
          
          {/* Patient Profile Card */}
          <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xl font-bold border border-blue-100 shadow-sm uppercase">
                {patientData.name ? patientData.name.charAt(0) : 'U'}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 capitalize">{patientData.name}</h2>
                <p className="text-sm font-medium text-slate-500">ID: {patientData.id}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Age</p>
                <p className="text-sm font-medium text-slate-900">{patientData.age || '--'} Yrs</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">Blood Type</p>
                <p className="text-sm font-medium text-slate-900">{patientData.bloodType || 'Unknown'}</p>
              </div>
            </div>
          </div>

          {/* Scan History Timeline */}
          <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm flex-1 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-sm font-bold text-slate-900 flex items-center">
                <History size={16} className="mr-2 text-blue-600" /> Clinical History
              </h3>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {patientData.records.map((record) => (
                <div 
                  key={record.id}
                  onClick={() => setSelectedRecord(record)}
                  className={`p-4 rounded-xl cursor-pointer transition-all border ${
                    selectedRecord && selectedRecord.id === record.id 
                      ? 'bg-blue-50/50 border-blue-200 shadow-sm' 
                      : 'bg-white border-slate-100 hover:border-slate-300 hover:shadow-sm'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-sm font-bold text-slate-900">{record.type}</span>
                    <span className="text-xs font-medium text-slate-500 bg-white px-2 py-1 rounded-md border border-slate-100">
                      {record.date}
                    </span>
                  </div>
                  <div className="flex items-center text-xs font-medium">
                    <span className={`w-2 h-2 rounded-full mr-2 ${record.status === 'Normal' ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
                    <span className="text-slate-600 truncate">{record.result}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Detailed Report View */}
        {selectedRecord && (
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/60 shadow-sm flex flex-col overflow-hidden">
            
            {/* Report Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-end bg-slate-50/30">
              <div>
                <p className="text-sm font-semibold text-blue-600 mb-1 flex items-center">
                  <FileText size={16} className="mr-2" /> Session Report
                </p>
                <h2 className="text-2xl font-bold text-slate-900">{selectedRecord.type}</h2>
                <p className="text-sm text-slate-500 mt-1 flex items-center">
                  <Calendar size={14} className="mr-1.5" /> 
                  Conducted on {selectedRecord.date === "Recent Scan" ? new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : selectedRecord.date}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Confidence / AI Score</p>
                <p className="text-3xl font-extrabold text-slate-900">{selectedRecord.cdr}%</p>
              </div>
            </div>

            {/* Everything below the header scrolls together nicely */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col">

              {/* AI Comparison Banner (Warning State) */}
              {selectedRecord.status === 'Warning' && (
                <div className="mb-8 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/60 rounded-xl p-6 shadow-sm">
                  <div className="flex items-start">
                    <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 mr-4 mt-1">
                      <TrendingUp size={20} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-amber-900 mb-2">AI Progression Alert</h4>
                      <p className="text-sm text-amber-800 leading-relaxed">
                        {selectedRecord.aiAnalysis}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Normal AI Banner */}
              {selectedRecord.status === 'Normal' && (
                <div className="mb-8 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/60 rounded-xl p-6 shadow-sm">
                  <div className="flex items-start">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mr-4 mt-1">
                      <Activity size={20} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-emerald-900 mb-2">Clinical Assessment</h4>
                      <p className="text-sm text-emerald-800 leading-relaxed whitespace-pre-wrap">
                        {selectedRecord.aiAnalysis}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Diet & Precautions Grid (NOW BREATHABLE AND STRETCHY) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 flex-shrink-0">
                
                {/* Recommended Diet Card */}
                <div className="bg-white border border-slate-200 rounded-2xl flex flex-col shadow-sm">
                  <div className="p-5 border-b border-slate-100 bg-slate-50/50 rounded-t-2xl">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center">
                      <Coffee size={18} className="mr-2 text-blue-500" /> 
                      Recommended Diet
                    </h3>
                  </div>
                  <div className="p-6">
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {selectedRecord.diet}
                    </p>
                  </div>
                </div>

                {/* Precautions Card */}
                <div className="bg-white border border-slate-200 rounded-2xl flex flex-col shadow-sm">
                  <div className="p-5 border-b border-slate-100 bg-slate-50/50 rounded-t-2xl">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center">
                      <ShieldAlert size={18} className="mr-2 text-blue-500" /> 
                      Medical Precautions
                    </h3>
                  </div>
                  <div className="p-6">
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {selectedRecord.precautions}
                    </p>
                  </div>
                </div>
              </div>

              {/* Find Doctor Section */}
              <div className="border-t border-slate-100 pt-8 mt-auto">
                <h3 className="text-sm font-bold text-slate-900 mb-2">Need a Clinical Consultation?</h3>
                <p className="text-sm text-slate-500 mb-4 max-w-2xl">Allow location access to instantly find specialized eye care facilities and ophthalmologists near you.</p>
                <FindDoctorButton />
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}