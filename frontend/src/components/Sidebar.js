import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Activity, Eye, Users, Settings, LogOut } from 'lucide-react';

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // State to hold the dynamic user info
  const [userName, setUserName] = useState("Loading...");
  const [userInitials, setUserInitials] = useState("--");

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Retinal Scanner', path: '/dashboard/scan', icon: Activity },
    { name: 'Acuity Protocol', path: '/dashboard/vision', icon: Eye },
    { name: 'Patient Records', path: '/dashboard/patients', icon: Users },
    { name: 'System Config', path: '/dashboard/settings', icon: Settings },
  ];

  // Decode the token to get the user's info when the sidebar loads
  useEffect(() => {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        // Decode the middle part of the JWT token (the payload)
        const payloadBase64 = token.split('.')[1];
        const decodedPayload = JSON.parse(atob(payloadBase64));
        
        // Extract the email from the 'sub' field
        const email = decodedPayload.sub;
        
        // Format the email into a nice display name (e.g. 'doctor@mail.com' -> 'Doctor')
        const namePart = email.split('@')[0];
        const formattedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
        
        setUserName(formattedName);
        setUserInitials(formattedName.substring(0, 2).toUpperCase());
      }
    } catch (error) {
      console.error("Error decoding user token:", error);
      setUserName("Clinical Staff");
      setUserInitials("CS");
    }
  }, []);

  // Securely log the user out
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  return (
    <div className="w-64 bg-[#f8fafc] flex flex-col h-full border-r border-slate-200 font-sans z-20">
      
      {/* Brand / Logo Area */}
      <div className="h-20 flex items-center px-6 border-b border-slate-100">
        <div className="w-8 h-8 bg-blue-50 rounded-xl flex items-center justify-center mr-3 border border-blue-100 shadow-sm">
          <Eye className="text-blue-600" size={18} />
        </div>
        <span className="text-slate-900 font-extrabold text-lg tracking-tight">GlaucoVision</span>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-6 flex flex-col gap-1.5 px-3 overflow-y-auto">
        <div className="px-3 mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Main Menu
        </div>
        
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center px-3 py-2.5 rounded-xl transition-all duration-200 group relative ${
                isActive 
                  ? 'bg-white shadow-sm border border-slate-200/60 text-blue-700 font-bold' 
                  : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-900 font-medium border border-transparent'
              }`}
            >
              {/* The elegant left accent bar for active states */}
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-2/3 bg-blue-600 rounded-r-full shadow-sm" />
              )}
              
              <Icon 
                size={18} 
                className={`mr-3 transition-colors ${
                  isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'
                }`} 
              />
              <span className="text-sm">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Profile Footer */}
      <div className="p-4 border-t border-slate-100">
        <div className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-200/50 transition-colors cursor-pointer mb-2">
          <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-bold text-sm shrink-0 uppercase">
            {userInitials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-900 truncate">{userName}</p>
            <p className="text-xs text-slate-500 font-medium truncate">Active Session</p>
          </div>
        </div>
        
        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
        >
          <LogOut size={16} />
          End Session
        </button>
      </div>
      
    </div>
  );
}