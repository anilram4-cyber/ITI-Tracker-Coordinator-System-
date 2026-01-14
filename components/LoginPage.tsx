
import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { APP_CONFIG } from '../constants';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') setDeferredPrompt(null);
    } else {
      alert("Desktop Icon Installation:\n1. Browser menu (⋮) par click karein.\n2. 'Install App' ya 'Add to Home Screen' select karein.\n\nIsse aapke computer par ITI Tracker ka official icon ban jayega.");
    }
  };

  const handleCopyLink = () => {
    const stableUrl = window.location.origin + window.location.pathname;
    navigator.clipboard.writeText(stableUrl);
    alert("Official Link Copy Ho Gayi! Ab ise WhatsApp par share kar sakte hain.");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const inputEmail = email.trim().toLowerCase();
    const allUsers: User[] = JSON.parse(localStorage.getItem('iti_users') || '[]');
    
    // Admin check
    if (inputEmail === APP_CONFIG.adminEmail.toLowerCase() && password === APP_CONFIG.defaultPassword) {
      onLogin({
        id: 'ADMIN001',
        name: 'Master Admin (Anil)',
        email: APP_CONFIG.adminEmail,
        mobile: '8698398865',
        role: UserRole.ADMIN,
        itiCode: 'ALL',
        itiName: 'Regional Master Office',
        status: 'Active'
      });
      return;
    }

    const foundUser = allUsers.find(u => u.email.toLowerCase() === inputEmail && u.password === password);
    
    if (foundUser) {
      onLogin(foundUser);
    } else {
      setError('Invalid ID or Password. Kripya details check karein.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050810] p-4 font-sans relative overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute inset-0 pointer-events-none">
         <div className="absolute top-[-20%] left-[-10%] w-[1000px] h-[1000px] bg-blue-600/10 rounded-full blur-[180px]"></div>
         <div className="absolute bottom-[-10%] right-[-10%] w-[800px] h-[800px] bg-indigo-600/5 rounded-full blur-[150px]"></div>
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[60px] shadow-[0_50px_120px_rgba(0,0,0,0.6)] overflow-hidden relative z-10 border border-white/10">
        
        {/* Left Section: Professional Welcome Board */}
        <div className="bg-[#0f172a] p-16 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 blur-[100px] -mr-40 -mt-40"></div>
          
          <div className="relative z-10 space-y-12">
            <div className="flex items-center gap-5">
              <div className="h-16 w-16 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl flex items-center justify-center shadow-[0_15px_40px_rgba(37,99,235,0.4)] border border-white/20">
                <i className="fa-solid fa-building-columns text-3xl"></i>
              </div>
              <div>
                <h1 className="text-2xl font-black tracking-tighter uppercase text-white">ITI CLOUD</h1>
                <p className="text-blue-400 text-[10px] font-black uppercase tracking-[0.5em]">Institutional Mastery</p>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-5xl font-black leading-[1.05] tracking-tight">
                Institutional <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">Digital Gateway</span>
              </h2>
              <p className="text-slate-400 text-sm font-semibold tracking-wide uppercase max-w-sm">
                Advanced Governance, Monitoring & <br/> Placement Analytics Hub.
              </p>
            </div>

            <div className="space-y-8 pt-4">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 border-b border-white/5 pb-3">Platform Core Benefits</p>
              
              <div className="grid grid-cols-1 gap-6">
                 <div className="flex items-start gap-5 group">
                    <div className="h-12 w-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400 border border-blue-500/20 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-xl">
                       <i className="fa-solid fa-cloud-bolt text-lg"></i>
                    </div>
                    <div>
                       <h4 className="text-sm font-black uppercase tracking-tight">Master Cloud Sync</h4>
                       <p className="text-[11px] text-slate-500 leading-relaxed font-medium">100% data integrity with automated Google Drive synchronization.</p>
                    </div>
                 </div>

                 <div className="flex items-start gap-5 group">
                    <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20 group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-xl">
                       <i className="fa-solid fa-shield-halved text-lg"></i>
                    </div>
                    <div>
                       <h4 className="text-sm font-black uppercase tracking-tight">Automated Compliance</h4>
                       <p className="text-[11px] text-slate-500 leading-relaxed font-medium">Smart verification logic that meets institutional DGET standards.</p>
                    </div>
                 </div>

                 <div className="flex items-start gap-5 group">
                    <div className="h-12 w-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-400 border border-orange-500/20 group-hover:bg-orange-600 group-hover:text-white transition-all shadow-xl">
                       <i className="fa-solid fa-chart-line text-lg"></i>
                    </div>
                    <div>
                       <h4 className="text-sm font-black uppercase tracking-tight">Placement Analytics</h4>
                       <p className="text-[11px] text-slate-500 leading-relaxed font-medium">AI-driven reporting for student employment and higher education trends.</p>
                    </div>
                 </div>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-white/5 flex items-center justify-between">
             <div className="flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic">Registry Status: LIVE & SECURE</p>
             </div>
             <p className="text-[10px] font-bold text-slate-600 uppercase tracking-tighter">System v{APP_CONFIG.version}</p>
          </div>
        </div>

        {/* Right Section: Direct Access Form */}
        <div className="bg-white p-16 flex flex-col justify-center relative">
          <form onSubmit={handleSubmit} className="w-full max-w-sm mx-auto space-y-10 animate-in fade-in slide-in-from-right-8 duration-700">
            <div className="space-y-2">
              <h3 className="text-4xl font-black text-slate-900 tracking-tighter">Staff Login.</h3>
              <p className="text-xs text-slate-400 font-black uppercase tracking-[0.2em]">Enter Official Credentials</p>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-5 rounded-2xl text-[10px] font-black uppercase border border-red-100 animate-bounce flex items-center gap-3">
                <i className="fa-solid fa-circle-exclamation text-lg"></i> {error}
              </div>
            )}

            <div className="space-y-5">
              <div className="relative group">
                <i className="fa-solid fa-user absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors"></i>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Official Email Address"
                  className="w-full pl-14 pr-8 py-5 bg-slate-50 border border-slate-200 rounded-[35px] focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 outline-none transition-all font-bold text-slate-800 shadow-inner"
                  required
                />
              </div>
              <div className="relative group">
                <i className="fa-solid fa-lock absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors"></i>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Security Password"
                  className="w-full pl-14 pr-8 py-5 bg-slate-50 border border-slate-200 rounded-[35px] focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 outline-none transition-all font-bold text-slate-800 shadow-inner"
                  required
                />
              </div>
            </div>

            <div className="space-y-6">
              <button 
                type="submit"
                className="w-full bg-[#0f172a] hover:bg-black text-white font-black py-6 rounded-[40px] shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-4 uppercase text-xs tracking-widest group"
              >
                Access Dashboard <i className="fa-solid fa-arrow-right text-[10px] text-blue-400 group-hover:translate-x-1 transition-transform"></i>
              </button>
              
              <div className="pt-10 border-t border-slate-100 flex flex-col items-center gap-8">
                <div className="text-center space-y-2">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">One-Tap Setup</p>
                   <button 
                    type="button"
                    onClick={handleInstall}
                    className="px-8 py-4 bg-blue-600 text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl shadow-blue-900/20 flex items-center gap-3 active:scale-95 transition-all"
                   >
                     <i className="fa-solid fa-mobile-screen-button"></i> Create Desktop Symbol
                   </button>
                </div>

                <div className="text-center space-y-4">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">QR Scan Access</p>
                  <div className="p-3 bg-white border-4 border-slate-900 rounded-[40px] shadow-2xl hover:scale-[1.05] transition-transform">
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(window.location.origin + window.location.pathname)}&margin=10`} 
                      alt="Portal QR" 
                      className="h-40 w-40 block"
                    />
                  </div>
                  <button 
                    type="button"
                    onClick={handleCopyLink}
                    className="px-6 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full text-[9px] font-black uppercase tracking-widest transition-all"
                  >
                     <i className="fa-solid fa-copy"></i> Copy Access URL
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
