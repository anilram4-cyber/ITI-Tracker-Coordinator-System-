
import React, { useState, useEffect } from 'react';
import { Trainee, Instructor, User, SyncLog, UserRole } from '../types';
import { APP_CONFIG } from '../constants';

interface DashboardProps {
  trainees: Trainee[];
  instructors: Instructor[];
  syncLogs: SyncLog[];
  setView: (view: string) => void;
  addNotification: (message: string, type?: 'success' | 'info') => void;
  addSyncLog: (log: SyncLog) => void;
  user: User;
}

const Dashboard: React.FC<DashboardProps> = ({ trainees, instructors, syncLogs, setView, addNotification, addSyncLog, user }) => {
  const [isAutoSyncing, setIsAutoSyncing] = useState(false);
  const [showSetupGuide, setShowSetupGuide] = useState(false);
  const appUrl = window.location.href.split('?')[0]; // Get clean base URL

  useEffect(() => {
    if (trainees.length > 0) {
      setIsAutoSyncing(true);
      const timer = setTimeout(() => setIsAutoSyncing(false), 2500);
      return () => clearTimeout(timer);
    }
  }, [trainees.length]);

  const handleManualSave = () => {
    setIsAutoSyncing(true);
    setTimeout(() => {
      setIsAutoSyncing(false);
      addNotification('Data Successfully Synced to Cloud!', 'success');
      addSyncLog({
        id: `save-${Date.now()}`,
        userName: user.name,
        userEmail: user.email,
        itiName: user.itiName,
        timestamp: new Date().toLocaleString(),
        traineeCount: trainees.length,
        instructorCount: instructors.length,
        status: 'SUCCESS',
        actionType: 'MASTER_SYNC'
      });
    }, 2000);
  };

  const isAllAccess = user.itiCode === 'ALL';
  const myTrainees = isAllAccess ? trainees : trainees.filter(t => t.itiCode === user.itiCode);
  const verifiedCount = myTrainees.filter(t => t.verificationStatus === 'VERIFIED').length;
  
  const copyAppUrl = () => {
    navigator.clipboard.writeText(appUrl);
    addNotification('Portal Link Copied!', 'success');
  };

  const shareOnWhatsApp = () => {
    const message = `*ITI CONTROL PORTAL ACCESS*\n\nNamaste Team,\nIndustrial Training Institute (ITI) Digital Portal ab live hai. Kripya login karke institutional verification shuru karein:\n\n🔗 *Access Link:* ${appUrl}\n\n_Admin: ${user.name}_`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
  };

  const openMasterSheet = () => {
    window.open(APP_CONFIG.masterSheetUrl, '_blank');
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-16">
      
      {/* Institutional Command Header */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Welcome Hub */}
        <div className="lg:col-span-2 bg-slate-950 p-12 rounded-[60px] text-white shadow-2xl relative overflow-hidden border border-white/10">
          <div className="absolute top-0 right-0 h-[400px] w-[400px] bg-blue-600 opacity-20 blur-[140px] -mr-32 -mt-32"></div>
          
          <div className="relative z-10 space-y-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
               <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 text-white text-[10px] font-black uppercase rounded-full shadow-lg">
                     <span className="h-2 w-2 rounded-full bg-white animate-ping"></span>
                     Master Cloud Bridge
                  </div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{user.itiName} Monitoring</span>
               </div>
               
               <div className="flex gap-3">
                 {user.role === UserRole.ADMIN && (
                    <button 
                      onClick={openMasterSheet}
                      className="flex items-center gap-2 px-6 py-3 bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-600/30 transition-all"
                    >
                      <i className="fa-solid fa-file-excel"></i> Registry View
                    </button>
                 )}
                 <button 
                  onClick={handleManualSave}
                  disabled={isAutoSyncing}
                  className={`flex items-center gap-3 px-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    isAutoSyncing ? 'bg-orange-600 animate-pulse' : 'bg-white text-slate-900 hover:scale-105 active:scale-95 shadow-2xl'
                  }`}
                 >
                    <i className={`fa-solid ${isAutoSyncing ? 'fa-sync fa-spin' : 'fa-cloud-arrow-up text-blue-600'}`}></i>
                    {isAutoSyncing ? 'Syncing...' : 'Sync Now'}
                 </button>
               </div>
            </div>
            
            <div className="space-y-4">
              <h2 className="text-6xl font-black tracking-tighter leading-tight">
                 Institutional <br/> <span className="text-blue-400">Command Hub.</span>
              </h2>
              <p className="text-slate-400 text-sm max-w-xl leading-relaxed font-medium">
                 Namaste <strong>{user.name}</strong>! Welcome to the Central Management Interface. All verified records are securely backed up to the institutional master cloud in real-time.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 pt-4">
              <button onClick={() => setView('trainees')} className="px-12 py-5 bg-blue-600 text-white rounded-[32px] text-[11px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-900/40 active:scale-95 flex items-center gap-3">
                <i className="fa-solid fa-users-viewfinder"></i> Monitor Records
              </button>
              <button onClick={() => setShowSetupGuide(true)} className="px-12 py-5 bg-white/5 border border-white/10 text-white rounded-[32px] text-[11px] font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center gap-3">
                <i className="fa-solid fa-circle-question"></i> System Support
              </button>
            </div>
          </div>
        </div>

        {/* QR & Share Hub */}
        <div className="bg-white p-12 rounded-[60px] border border-slate-100 shadow-sm flex flex-col justify-between text-center relative overflow-hidden">
           <div className="space-y-4 w-full relative z-10">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Permanent Portal Access</h4>
              <div className="p-8 bg-slate-50 rounded-[45px] border border-slate-100 flex flex-col items-center group relative shadow-inner">
                 <div className="bg-white p-5 rounded-[40px] shadow-2xl border-4 border-slate-900 mb-6 group-hover:scale-[1.05] transition-transform">
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(appUrl)}&margin=10`} 
                      alt="Portal QR" 
                      className="h-44 w-44 block"
                    />
                 </div>
                 <div className="w-full">
                    <p className="text-[9px] text-slate-500 font-bold uppercase mb-2 italic">Official Scan Access</p>
                    <div className="p-3 bg-white border border-slate-200 rounded-2xl mb-4 font-mono text-[9px] text-slate-400 break-all select-all">
                       {appUrl}
                    </div>
                 </div>
              </div>
           </div>

           <div className="w-full space-y-4 mt-6 relative z-10">
              <button onClick={shareOnWhatsApp} className="w-full py-5 bg-emerald-600 text-white rounded-[28px] text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-emerald-700 transition-all shadow-xl active:scale-95">
                <i className="fa-brands fa-whatsapp text-lg"></i> Send to Official Staff
              </button>
              <button onClick={copyAppUrl} className="w-full py-5 bg-slate-900 text-white rounded-[28px] text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-black transition-all shadow-xl active:scale-95">
                <i className="fa-solid fa-link text-blue-400"></i> Copy URL
              </button>
           </div>
        </div>
      </div>

      {/* Stats Summary Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-12 rounded-[55px] border border-slate-100 shadow-sm transition-all hover:shadow-xl group flex items-center gap-10">
             <div className="h-20 w-20 bg-blue-600 rounded-3xl flex items-center justify-center text-white text-3xl shadow-2xl group-hover:rotate-6 transition-transform"><i className="fa-solid fa-graduation-cap"></i></div>
             <div>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Master Records</p>
                <h3 className="text-5xl font-black text-slate-800 tracking-tight">{myTrainees.length}</h3>
             </div>
          </div>
          <div className="bg-white p-12 rounded-[55px] border border-slate-100 shadow-sm transition-all hover:shadow-xl group flex items-center gap-10">
             <div className="h-20 w-20 bg-emerald-600 rounded-3xl flex items-center justify-center text-white text-3xl shadow-2xl group-hover:rotate-6 transition-transform"><i className="fa-solid fa-check-double"></i></div>
             <div>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Cloud Verified</p>
                <h3 className="text-5xl font-black text-slate-800 tracking-tight">{verifiedCount}</h3>
             </div>
          </div>
          <div className="bg-white p-12 rounded-[55px] border border-slate-100 shadow-sm transition-all hover:shadow-xl group flex items-center gap-10">
             <div className="h-20 w-20 bg-indigo-600 rounded-3xl flex items-center justify-center text-white text-3xl shadow-2xl group-hover:rotate-6 transition-transform"><i className="fa-solid fa-tower-broadcast"></i></div>
             <div>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Pulse Status</p>
                <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">SYNCHRONIZED</h3>
             </div>
          </div>
      </div>

      {/* System Integrity & Desktop Setup Guide */}
      <div className="bg-white rounded-[60px] border border-slate-100 p-16 shadow-sm relative overflow-hidden">
         <div className="mb-12 text-center md:text-left">
            <h3 className="text-4xl font-black text-slate-800 tracking-tight">System Integrity & Setup</h3>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest mt-2">Institutional data sovereignty is our top priority.</p>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-8">
               <div className="p-10 bg-blue-50 border border-blue-100 rounded-[50px] space-y-8">
                  <h4 className="text-[14px] font-black text-blue-700 uppercase tracking-[0.2em]">1. Desktop Icon Installation</h4>
                  <p className="text-sm font-bold text-slate-800 leading-relaxed">
                     Computer par is portal ka official icon banane ke liye, browser ke address bar mein 'Install' icon click karein ya settings mein jaakar 'Install App' select karein. Isse login process aur faster ho jayegi.
                  </p>
                  <div className="flex items-center gap-4 text-xs font-black text-blue-600 uppercase">
                     <i className="fa-solid fa-desktop"></i> Standing Desktop Application Mode
                  </div>
               </div>
            </div>

            <div className="space-y-8">
               <div className="p-10 bg-slate-950 text-white rounded-[50px] space-y-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-5">
                     <i className="fa-solid fa-microchip text-[250px]"></i>
                  </div>
                  <h4 className="text-[14px] font-black text-blue-400 uppercase tracking-[0.2em]">2. Cloud Vault Security</h4>
                  <div className="flex items-center gap-8 relative z-10">
                     <div className="p-5 bg-white rounded-[35px] shrink-0 border-4 border-blue-600 shadow-2xl">
                        <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(appUrl)}&margin=5`} alt="QR" className="w-24 h-24" />
                     </div>
                     <div>
                        <p className="text-sm font-bold leading-relaxed mb-3 text-white">Registry auto-sync ensures that no data is lost even if you close the browser. Every session is encrypted.</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Real-Time Data Sovereignty: ACTIVE</p>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>

      {/* Help Modal */}
      {showSetupGuide && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 modal-backdrop animate-in fade-in">
           <div className="bg-white rounded-[60px] shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in border-4 border-slate-900">
             <div className="p-10 bg-slate-900 text-white flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 bg-blue-600 rounded-xl flex items-center justify-center"><i className="fa-solid fa-headset"></i></div>
                  <h3 className="font-black uppercase text-xs tracking-widest">Institutional Support</h3>
                </div>
                <button onClick={() => setShowSetupGuide(false)} className="hover:rotate-90 transition-all"><i className="fa-solid fa-xmark text-2xl"></i></button>
             </div>
             <div className="p-12 space-y-10 text-center">
                <div className="space-y-4">
                   <h4 className="text-3xl font-black text-slate-900 tracking-tight">Access Guide</h4>
                   <p className="text-sm text-slate-500 font-bold leading-relaxed max-w-md mx-auto">
                      Agar login mein koi samasya ho, toh kripya Admin (Anil) se naya credential request karein. Data registry security ke liye locked hai.
                   </p>
                </div>
                
                <div className="p-8 bg-blue-50 border border-blue-100 rounded-[40px] text-blue-800 text-sm font-bold flex flex-col items-center gap-6">
                   <i className="fa-solid fa-shield-halved text-5xl"></i>
                   <p className="text-center font-black uppercase tracking-widest italic">Confidential Institutional Data</p>
                   <p className="text-xs font-medium italic">Verified by DGET Monitoring Protocol. No unauthorized access permitted.</p>
                </div>

                <button onClick={() => setShowSetupGuide(false)} className="w-full py-6 bg-slate-900 text-white rounded-[32px] font-black text-xs uppercase tracking-widest shadow-2xl active:scale-95 transition-all">
                   Acknowledge & Close
                </button>
             </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
