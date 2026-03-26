import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Eye, ShieldCheck } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [isLoginMode, setIsLoginMode] = useState(true);
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // NEW: Added state for Date of Birth
  const [dateOfBirth, setDateOfBirth] = useState(""); 
  const [authError, setAuthError] = useState("");

  const handleAuth = async () => {
    setAuthError("");
    try {
      if (!isLoginMode) {
        // Register Route - Now includes date_of_birth
        await axios.post("http://localhost:8000/auth/register", {
          name: name,
          email: email,
          password: password,
          date_of_birth: dateOfBirth 
        });
      }
      
      // Login Route (Requires 'name' in our current Pydantic schema, so we pass a dummy if logging in)
      const response = await axios.post("http://localhost:8000/auth/login", {
        name: isLoginMode ? "LoginUser" : name,
        email: email,
        password: password
      });

      // Save Token and Redirect to Dashboard
      localStorage.setItem("token", response.data.access_token);
      navigate("/dashboard", { replace: true });
      
    } catch (err) {
      console.error("Auth Error Object:", err.response?.data);
      
      const errorData = err.response?.data?.detail;

      // Case 1: Multiple validation errors (Array)
      if (Array.isArray(errorData)) {
        // Extract the message from the first error in the list
        // We use .msg because FastAPI error objects always have a 'msg' key
        setAuthError(errorData[0]?.msg || "Validation error occurred");
      } 
      // Case 2: Single validation error (Object)
      else if (typeof errorData === 'object' && errorData !== null) {
        setAuthError(errorData.msg || "An error occurred");
      } 
      // Case 3: Simple string error
      else if (typeof errorData === 'string') {
        setAuthError(errorData);
      } 
      // Case 4: Fallback for generic network errors
      else {
        setAuthError("Authentication failed. Please check your connection.");
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Background Graphic */}
      <div className="absolute top-0 w-full h-96 bg-slate-900 skew-y-3 origin-top-left -z-10" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="w-full max-w-md bg-white rounded-2xl clinical-shadow border border-slate-100 p-8 shadow-xl"
      >
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
            <Eye className="w-8 h-8" />
          </div>
        </div>
        <h2 className="text-2xl font-semibold text-center text-slate-900 mb-2">GlaucoVision AI</h2>
        <p className="text-center text-slate-500 text-sm mb-6">
          {isLoginMode ? "Clinical Portal Authentication" : "Register New Medical Account"}
        </p>

        {authError && (
          <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium text-center">
            {authError}
          </div>
        )}

        <div className="space-y-4">
          {!isLoginMode && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Full Name</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all" />
              </div>
              
              {/* NEW: Date of Birth Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Date of Birth</label>
                <input 
                  type="date" 
                  value={dateOfBirth} 
                  onChange={e => setDateOfBirth(e.target.value)} 
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-slate-700" 
                />
              </div>
            </>
          )}
          
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}  className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all" />
          </div>
          
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Secure Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all" />
          </div>
          
          <button onClick={handleAuth} className="w-full mt-2 bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-md">
            <ShieldCheck size={18} /> {isLoginMode ? "Authenticate Session" : "Create Account"}
          </button>
        </div>

        <div className="mt-6 text-center">
           <button onClick={() => { setIsLoginMode(!isLoginMode); setAuthError(""); }} className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors">
              {isLoginMode ? "Need an account? Register here." : "Already have an account? Log in."}
           </button>
        </div>
      </motion.div>
      
      <p className="mt-8 text-xs text-slate-400 font-medium tracking-wide">SECURE 256-BIT ENCRYPTION • MEDICAL GRADE</p>
    </div>
  );
}