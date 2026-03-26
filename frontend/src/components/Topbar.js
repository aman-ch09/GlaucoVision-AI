import React from 'react';
import { Search, Bell } from 'lucide-react';

export default function Topbar() {
  return (
    <div className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 flex items-center justify-between z-10 sticky top-0">
      
      {/* Search Bar */}
      <div className="flex items-center w-full max-w-md relative group">
        <Search size={18} className="absolute left-3 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
        {/* <input 
          type="text" 
          placeholder="Search patient ID or name..." 
          className="w-full pl-10 pr-4 py-2.5 bg-slate-100/50 border border-slate-200 focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-50 rounded-xl text-sm transition-all outline-none text-slate-700 placeholder:text-slate-400"
        /> */}
      </div>

      {/* Right Side Actions */}
      <div className="flex items-center gap-6">
        
        {/* API Status Badge
        <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-full shadow-sm">
          <div className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </div>
          {/* <span className="text-xs font-semibold text-emerald-700 tracking-wide">API Connected</span> */}
        {/* </div> */} 

        {/* Notifications */}
        <button className="relative p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-all">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 border-2 border-white rounded-full"></span>
        </button>
      </div>
    </div>
  );
}