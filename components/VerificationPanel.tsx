
import React, { useState, useMemo, useEffect } from 'react';
import { Trainee, Instructor } from '../types';
// Added missing import for MasterRegistry
import { MasterRegistry } from '../data/maharashtraData';

interface VerificationPanelProps {
  trainees: Trainee[];
  instructors: Instructor[];
  setTrainees: React.Dispatch<React.SetStateAction<Trainee[]>>;
  addNotification: (message: string, type?: 'success' | 'info') => void;
}

const VerificationPanel: React.FC<VerificationPanelProps> = ({ trainees, instructors, setTrainees, addNotification }) => {
  const [selectedTrainee, setSelectedTrainee] = useState<Trainee | null>(null);
  const [docType, setDocType] = useState('');
  const [selectedInstructorId, setSelectedInstructorId] = useState('');
  const [manualInstructorName, setManualInstructorName] = useState('');
  const [manualInstructorPhone, setManualInstructorPhone] = useState('');
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [activeTab, setActiveTab] = useState<'queue' | 'pending-messages'>('queue');
  
  const [previewMsg, setPreviewMsg] = useState<{ text: string, recipient: string, traineeId: string } | null>(null);

  const pendingTrainees = trainees.filter(t => t.verificationStatus !== 'VERIFIED');
  const verifiedButNotMessaged = trainees.filter(t => t.verificationStatus === 'VERIFIED' && !t.docVerified);

  const relevantInstructors = useMemo(() => {
    if (!selectedTrainee) return [];
    const tTrade = String(selectedTrainee.tradeCode).trim().replace(/^0+/, '');
    const tITI = String(selectedTrainee.itiCode).trim().toUpperCase();
    return instructors.filter(i => {
      const iTrade = String(i.tradeCode).trim().replace(/^0+/, '');
      const iITI = String(i.itiCode).trim().toUpperCase();
      return iTrade === tTrade && iITI === tITI && i.status === 'ACTIVE';
    });
  }, [selectedTrainee, instructors]);

  useEffect(() => {
    if (selectedTrainee) {
      if (relevantInstructors.length === 1) {
        setSelectedInstructorId(relevantInstructors[0].id);
      } else {
        setSelectedInstructorId('');
      }
    }
  }, [selectedTrainee, relevantInstructors]);

  const getDocOptions = (trainee: Trainee) => {
    const options = ["Standard Trainee Self-Declaration (Physical)"];
    if (trainee.apprenticeship === 'Yes') {
      options.push("NAPS/NATS Apprenticeship Portal Profile Screenshot", "Official Apprenticeship Contract Letter", "Industrial Training Joining Report", "Stipend Credit Proof (Bank Statement)", "Daily Attendance Register (Verified Copy)");
    }
    if (trainee.employment === 'Yes') {
      options.push("Corporate Offer / Appointment Letter", "Monthly Salary Slip (Last 3 Months)", "EPF / ESI Contribution Statement", "Company Identity Card (Active)", "Employer Experience/Joining Certificate");
    }
    if (trainee.selfEmployment === 'Yes') {
      options.push("UDYAM Registration Certificate", "Shop & Establishment License (Shop Act)", "Business GST Registration / PAN Card", "Trade License / Municipal Permission", "Business Bank Account Statement & Visiting Card");
    }
    if (trainee.higherEducation === 'Yes') {
      options.push("College Admission Fee Receipt (Current Sem)", "University Bonafide Certificate", "Institutional Identity Card (Valid)", "Degree / Diploma Admission Letter", "Migration / Enrollment Evidence");
    }
    return Array.from(new Set(options));
  };

  const initiateReview = () => {
    if (!selectedTrainee || !docType || !isConfirmed) {
      addNotification('Complete all checks before review', 'info');
      return;
    }
    let instructorName = '';
    let instructorPhone = '';
    if (selectedInstructorId === 'manual') {
      instructorName = manualInstructorName;
      instructorPhone = manualInstructorPhone;
    } else {
      const inst = instructors.find(i => i.id === selectedInstructorId);
      if (inst) {
        instructorName = inst.employeeName;
        instructorPhone = inst.contactNumber;
      }
    }
    if (!instructorName || !instructorPhone) {
      addNotification('Instructor details required.', 'info');
      return;
    }
    const waMsg = `*ITI OFFICIAL PLACEMENT VERIFICATION*\n\n*TRAINEE:* ${selectedTrainee.traineeName}\n*ROLL:* ${selectedTrainee.rollNo}\n*TRADE:* ${selectedTrainee.tradeName} (${selectedTrainee.tradeCode})\n*INSTITUTE:* ${selectedTrainee.itiName}\n\n✅ *STATUS:* VERIFIED\n👨‍🏫 *AUTHORIZED BY:* ${instructorName}\n📄 *EVIDENCE:* ${docType}\n📅 *TIMESTAMP:* ${new Date().toLocaleString()}`;
    setPreviewMsg({ text: waMsg, recipient: instructorPhone, traineeId: selectedTrainee.id });
  };

  const handleFinalConfirm = (sendNow: boolean) => {
    if (!previewMsg) return;
    setTrainees(prev => prev.map(t => t.id === previewMsg.traineeId ? { 
      ...t, 
      verificationStatus: 'VERIFIED', 
      docVerified: sendNow, // If sendNow is true, we consider the message "dispatched/verified"
      verificationDocType: docType,
      approvalDate: new Date().toISOString() 
    } : t));
    
    if (sendNow) {
      window.open(`https://wa.me/91${previewMsg.recipient}?text=${encodeURIComponent(previewMsg.text)}`, '_blank');
      addNotification('Verification confirmed and WhatsApp dispatched.', 'success');
    } else {
      addNotification('Verification saved. Message queued for later release.', 'info');
    }
    setPreviewMsg(null);
    setSelectedTrainee(null);
    setDocType('');
    setIsConfirmed(false);
  };

  const releaseBatch = (tId: string) => {
    const t = trainees.find(x => x.id === tId);
    if (!t) return;
    const waMsg = `*ITI RE-DISPATCH VERIFICATION*\n\n*TRAINEE:* ${t.traineeName}\n*ROLL:* ${t.rollNo}\n*TRADE:* ${t.tradeName} (${t.tradeCode})\n*INSTITUTE:* ${t.itiName}\n\n✅ *STATUS:* VERIFIED\n📄 *EVIDENCE:* ${t.verificationDocType || 'Physical'}\n📅 *TIMESTAMP:* ${new Date().toLocaleString()}`;
    // Find matching instructor to get phone number
    // Fixed: Now properly using MasterRegistry from imported data/maharashtraData.ts
    const inst = instructors.find(i => MasterRegistry.normalize(i.itiCode) === MasterRegistry.normalize(t.itiCode) && i.tradeCode === t.tradeCode);
    const phone = inst?.contactNumber || '91';
    window.open(`https://wa.me/91${phone}?text=${encodeURIComponent(waMsg)}`, '_blank');
    setTrainees(prev => prev.map(x => x.id === tId ? { ...x, docVerified: true } : x));
    addNotification('Queued message released successfully.');
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
        <div className="flex items-center gap-5">
           <div className="h-14 w-14 bg-emerald-600 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg">
              <i className="fa-solid fa-shield-check"></i>
           </div>
           <div>
              <h3 className="text-xl font-black text-slate-800 tracking-tight">Verification Command Center</h3>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-0.5">DGET Master Audit Compliance</p>
           </div>
        </div>
        <div className="flex bg-slate-100 p-1.5 rounded-2xl">
          <button onClick={() => setActiveTab('queue')} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'queue' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-500'}`}>Verify Queue ({pendingTrainees.length})</button>
          <button onClick={() => setActiveTab('pending-messages')} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'pending-messages' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-500'}`}>Pending Dispatch ({verifiedButNotMessaged.length})</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {activeTab === 'queue' ? (
          <>
            <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-2 custom-scrollbar">
              {pendingTrainees.length === 0 ? (
                <div className="bg-white p-20 rounded-[40px] text-center border border-slate-100 shadow-sm opacity-60">
                  <i className="fa-solid fa-circle-check text-4xl text-emerald-500 mb-4"></i>
                  <p className="text-sm font-bold text-slate-800">Verification Queue Empty</p>
                </div>
              ) : (
                pendingTrainees.map(t => (
                  <div key={t.id} onClick={() => setSelectedTrainee(t)} className={`p-6 bg-white rounded-[32px] border transition-all cursor-pointer hover:shadow-lg ${selectedTrainee?.id === t.id ? 'border-blue-600 ring-4 ring-blue-500/10' : 'border-slate-100'}`}>
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-black text-slate-800 text-sm uppercase">{t.traineeName}</h4>
                        <p className="text-[10px] text-slate-500 font-bold mt-1">{t.itiName}</p>
                        <div className="flex gap-2 mt-3">
                           <span className="bg-slate-900 text-white px-3 py-0.5 rounded-lg text-[8px] font-black uppercase">{t.tradeName}</span>
                           <span className="bg-blue-600 text-white px-3 py-0.5 rounded-lg text-[8px] font-black uppercase">CODE: {t.tradeCode}</span>
                        </div>
                      </div>
                      <i className="fa-solid fa-chevron-right text-slate-200"></i>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="bg-white rounded-[40px] border border-slate-100 p-10 shadow-sm h-fit sticky top-24">
              {!selectedTrainee ? (
                <div className="text-center py-32 opacity-20 flex flex-col items-center">
                   <i className="fa-solid fa-user-shield text-7xl mb-6"></i>
                   <p className="text-[10px] font-black uppercase tracking-[0.2em]">Select Trainee to Begin</p>
                </div>
              ) : (
                <div className="space-y-8 animate-in slide-in-from-right-4">
                  <div className="pb-6 border-b border-slate-100">
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Active Selection</p>
                     <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight">{selectedTrainee.traineeName}</h3>
                     <div className="flex flex-wrap gap-2 mt-3">
                        <span className="text-[10px] font-bold text-blue-600 uppercase bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">Trade: {selectedTrainee.tradeCode}</span>
                        <span className="text-[10px] font-bold text-emerald-600 uppercase bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100">ITI: {selectedTrainee.itiCode}</span>
                     </div>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Verifying Officer</label>
                      <select 
                        value={selectedInstructorId}
                        onChange={e => setSelectedInstructorId(e.target.value)}
                        className="w-full px-5 py-4 border bg-slate-50 border-slate-200 rounded-[24px] text-sm font-bold outline-none focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none"
                      >
                        <option value="">-- Select Instructor --</option>
                        {relevantInstructors.map(inst => (
                          <option key={inst.id} value={inst.id}>{inst.employeeName}</option>
                        ))}
                        <option value="manual">Enter Manually</option>
                      </select>
                    </div>

                    {selectedInstructorId === 'manual' && (
                      <div className="p-6 bg-slate-50 rounded-[35px] border border-slate-200 space-y-4 shadow-inner">
                        <div className="grid grid-cols-2 gap-4">
                          <input value={manualInstructorName} onChange={e => setManualInstructorName(e.target.value)} className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold outline-none" placeholder="Officer Name" />
                          <input value={manualInstructorPhone} onChange={e => setManualInstructorPhone(e.target.value)} className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold outline-none" placeholder="WhatsApp No" />
                        </div>
                      </div>
                    )}

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Evidence Document</label>
                      <select value={docType} onChange={e => setDocType(e.target.value)} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-[24px] text-sm font-bold outline-none focus:ring-4 focus:ring-blue-500/10 shadow-inner transition-all">
                        <option value="">-- Select Verified Document --</option>
                        {getDocOptions(selectedTrainee).map(opt => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                    </div>

                    <label className={`flex items-start gap-4 p-6 rounded-[35px] border cursor-pointer transition-all ${isConfirmed ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-100'}`}>
                      <input type="checkbox" checked={isConfirmed} onChange={e => setIsConfirmed(e.target.checked)} className="h-6 w-6 rounded-lg text-blue-600" />
                      <span className="text-[10px] text-slate-500 leading-relaxed font-bold italic">Official Verification Check: I have sighted and confirmed the placement evidence.</span>
                    </label>
                  </div>

                  <button 
                    onClick={initiateReview}
                    disabled={!isConfirmed || !docType}
                    className={`w-full py-6 rounded-[28px] font-black text-sm uppercase transition-all shadow-2xl flex items-center justify-center gap-3 ${
                      isConfirmed && docType ? 'bg-slate-900 text-white hover:bg-black' : 'bg-slate-200 text-slate-400'
                    }`}
                  >
                    <i className="fa-solid fa-stamp"></i> Review Authorization
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="lg:col-span-2 space-y-4 max-h-[75vh] overflow-y-auto pr-2 custom-scrollbar">
            {verifiedButNotMessaged.length === 0 ? (
              <div className="bg-white p-20 rounded-[40px] text-center border border-slate-100 shadow-sm opacity-60">
                <i className="fa-solid fa-check-double text-4xl text-blue-500 mb-4"></i>
                <p className="text-sm font-bold text-slate-800">No Pending Dispatches</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {verifiedButNotMessaged.map(t => (
                  <div key={t.id} className="p-8 bg-white rounded-[40px] border border-slate-100 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="font-black text-slate-800 uppercase text-sm tracking-tight">{t.traineeName}</h4>
                          <p className="text-[10px] text-slate-400 font-bold tracking-widest">VERIFIED AT {new Date(t.approvalDate || '').toLocaleDateString()}</p>
                        </div>
                        <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[9px] font-black uppercase border border-emerald-100">Status Ready</span>
                      </div>
                      <p className="text-xs text-slate-500 mb-6 italic leading-relaxed">Evidence: {t.verificationDocType}</p>
                    </div>
                    <button onClick={() => releaseBatch(t.id)} className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-900/10 flex items-center justify-center gap-3 active:scale-95 transition-all">
                      <i className="fa-solid fa-paper-plane"></i> Send Now
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {previewMsg && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 modal-backdrop animate-in fade-in">
          <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-xl overflow-hidden border-4 border-slate-900 animate-in zoom-in">
            <div className="p-8 bg-slate-900 text-white flex justify-between items-center">
              <div>
                <h3 className="font-black text-xs uppercase tracking-widest">Verification Dispatch Option</h3>
                <p className="text-[9px] text-slate-400 font-bold">Select how to finalize this record</p>
              </div>
              <button onClick={() => setPreviewMsg(null)}><i className="fa-solid fa-xmark"></i></button>
            </div>
            <div className="p-10 space-y-8">
              <div className="bg-slate-50 p-8 rounded-3xl border text-xs font-bold text-slate-600 whitespace-pre-wrap leading-loose shadow-inner max-h-[30vh] overflow-y-auto italic">
                {previewMsg.text}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button 
                  onClick={() => handleFinalConfirm(true)} 
                  className="py-6 bg-emerald-600 text-white rounded-[28px] font-black text-xs uppercase shadow-xl hover:bg-emerald-700 active:scale-95 transition-all flex flex-col items-center gap-1"
                >
                  <i className="fa-solid fa-paper-plane text-lg mb-1"></i>
                  Send WhatsApp Now
                </button>
                <button 
                  onClick={() => handleFinalConfirm(false)} 
                  className="py-6 bg-slate-900 text-white rounded-[28px] font-black text-xs uppercase shadow-xl hover:bg-black active:scale-95 transition-all flex flex-col items-center gap-1"
                >
                  <i className="fa-solid fa-clock text-lg mb-1 text-blue-400"></i>
                  Verify Only (Later)
                </button>
              </div>
              <p className="text-center text-[9px] text-slate-400 font-bold uppercase tracking-widest">"Verify Only" will queue the message for batch release.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VerificationPanel;
