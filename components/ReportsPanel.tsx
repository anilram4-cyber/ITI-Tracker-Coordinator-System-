
import React, { useState } from 'react';
import { Trainee, Instructor, User, SyncLog } from '../types';
import { analyzeData } from '../services/geminiService';
import * as XLSX from 'xlsx';

interface ReportsPanelProps {
  trainees: Trainee[];
  instructors: Instructor[];
  user: User;
  addSyncLog: (log: SyncLog) => void;
  addNotification: (message: string, type?: 'success' | 'info') => void;
}

const ReportsPanel: React.FC<ReportsPanelProps> = ({ trainees, instructors, user, addSyncLog, addNotification }) => {
  const [aiInsight, setAiInsight] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const [recipientName, setRecipientName] = useState('');
  const [recipientContact, setRecipientContact] = useState('');
  const [reportType, setReportType] = useState<'Email' | 'WhatsApp'>('WhatsApp');
  const [previewReport, setPreviewReport] = useState<{ text: string, recipient: string } | null>(null);

  const stats = {
    total: trainees.length,
    verified: trainees.filter(t => t.verificationStatus === 'VERIFIED').length,
    employment: trainees.filter(t => t.employment === 'Yes').length,
    apprenticeship: trainees.filter(t => t.apprenticeship === 'Yes').length,
    selfEmp: trainees.filter(t => t.selfEmployment === 'Yes').length,
    higherEdu: trainees.filter(t => t.higherEducation === 'Yes').length,
  };

  const generateAiInsight = async () => {
    setIsAnalyzing(true);
    const summary = `System Audit: Total Trainees ${stats.total}, Verified ${stats.verified}, Employment ${stats.employment}, Apprentice ${stats.apprenticeship}. Instructors: ${instructors.length}. Reporting ITI: ${user.itiName}`;
    const insight = await analyzeData(summary, "Generate a concise executive summary for the Principal/Director regarding current placement and verification status.");
    setAiInsight(insight || '');
    setIsAnalyzing(false);
  };

  const handleDownloadExcel = () => {
    const workbook = XLSX.utils.book_new();
    const tWs = XLSX.utils.json_to_sheet(trainees);
    XLSX.utils.book_append_sheet(workbook, tWs, "Trainees_Master");
    const iWs = XLSX.utils.json_to_sheet(instructors);
    XLSX.utils.book_append_sheet(workbook, iWs, "Staff_Master");
    XLSX.writeFile(workbook, `ITI_FULL_REPORT_${user.itiCode}_${Date.now()}.xlsx`);
    
    addSyncLog({
      id: `log-${Date.now()}`,
      userName: user.name,
      userEmail: user.email,
      itiName: user.itiName,
      timestamp: new Date().toLocaleString(),
      traineeCount: trainees.length,
      instructorCount: instructors.length,
      status: 'SUCCESS',
      actionType: 'REPORT_EXPORT'
    });
    addNotification('Full institutional report downloaded.');
  };

  const initiateBroadcast = () => {
    if (!recipientName || !recipientContact) {
      alert("Please enter Recipient Name and Contact details.");
      return;
    }

    const text = `*ITI INSTITUTIONAL STATUS REPORT*\n*ITI:* ${user.itiName}\n*Recipient:* ${recipientName}\n*Operator:* ${user.name}\n*Date:* ${new Date().toLocaleString()}\n\n📊 *TRAINEE DATABASE*\n- Total Count: ${stats.total}\n- Verified: ${stats.verified}\n\n💼 *PLACEMENT BREAKDOWN*\n- Employment: ${stats.employment}\n- Apprenticeship: ${stats.apprenticeship}\n- Self-Emp: ${stats.selfEmp}\n- Higher Edu: ${stats.higherEdu}\n\n🎓 *STAFFING*\n- Active Faculty: ${instructors.length}\n\n_Audit Trail: Request logged by ${user.name} at ${new Date().toLocaleTimeString()}_`;
    
    setPreviewReport({ text, recipient: recipientContact });
  };

  const confirmBroadcast = () => {
    if (previewReport) {
      if (reportType === 'WhatsApp') {
        const waUrl = `https://wa.me/91${previewReport.recipient}?text=${encodeURIComponent(previewReport.text)}`;
        window.open(waUrl, '_blank');
      } else {
        const mailUrl = `mailto:${previewReport.recipient}?subject=ITI Institutional Report - ${user.itiName}&body=${encodeURIComponent(previewReport.text)}`;
        window.open(mailUrl, '_blank');
      }
      
      addSyncLog({
        id: `log-${Date.now()}`,
        userName: user.name,
        userEmail: user.email,
        itiName: user.itiName,
        timestamp: new Date().toLocaleString(),
        traineeCount: stats.total,
        instructorCount: instructors.length,
        status: 'SUCCESS',
        actionType: 'REPORT_EXPORT'
      });
      
      setPreviewReport(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      {/* Principal's Command Center */}
      <div className="bg-slate-950 rounded-[40px] p-10 text-white shadow-2xl relative overflow-hidden flex flex-col lg:flex-row justify-between items-center gap-10">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
           <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600 rounded-full blur-[120px]"></div>
           <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-600 rounded-full blur-[120px]"></div>
        </div>
        
        <div className="relative z-10 space-y-6 max-w-xl">
          <div>
            <span className="px-3 py-1 bg-blue-600 text-[10px] font-black uppercase rounded-full shadow-lg shadow-blue-900/40">Audit Ready</span>
            <h3 className="text-3xl font-black mt-3">Principal's Command Portal</h3>
            <p className="text-slate-400 text-sm leading-relaxed mt-2">Generate and distribute official status reports via WhatsApp or Email. Every export is recorded for institutional accountability.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Recipient (Name)</label>
              <input value={recipientName} onChange={e => setRecipientName(e.target.value)} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm outline-none focus:bg-white/10" placeholder="e.g. Principal Patil" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Contact (Mobile/Email)</label>
              <input value={recipientContact} onChange={e => setRecipientContact(e.target.value)} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm outline-none focus:bg-white/10" placeholder="Number or Email" />
            </div>
          </div>
          
          <div className="flex bg-white/5 p-1 rounded-2xl w-fit border border-white/10">
            <button onClick={() => setReportType('WhatsApp')} className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${reportType === 'WhatsApp' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400'}`}>WhatsApp</button>
            <button onClick={() => setReportType('Email')} className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${reportType === 'Email' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400'}`}>Email Report</button>
          </div>
        </div>

        <div className="flex flex-col gap-4 relative z-10 w-full lg:w-72">
          <button onClick={initiateBroadcast} className="w-full py-5 bg-white text-slate-900 rounded-[28px] font-black text-sm flex items-center justify-center gap-3 hover:scale-[1.02] transition-all active:scale-95 shadow-xl shadow-black/40">
            <i className="fa-solid fa-paper-plane text-blue-600"></i> Dispatch Report
          </button>
          <button onClick={handleDownloadExcel} className="w-full py-5 bg-white/5 border border-white/10 text-white rounded-[28px] font-bold text-sm flex items-center justify-center gap-3 hover:bg-white/10 transition-all">
            <i className="fa-solid fa-file-excel text-emerald-400"></i> Download Full Backup
          </button>
          <button onClick={generateAiInsight} disabled={isAnalyzing} className="w-full py-5 bg-blue-600/20 border border-blue-600/30 text-blue-400 rounded-[28px] font-bold text-sm flex items-center justify-center gap-3 hover:bg-blue-600/30 transition-all">
            {isAnalyzing ? <i className="fa-solid fa-sync fa-spin"></i> : <i className="fa-solid fa-robot"></i>}
            AI Executive Insight
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Trainees', val: stats.total, col: 'text-blue-600' },
          { label: 'Verified', val: stats.verified, col: 'text-emerald-600' },
          { label: 'Job Placed', val: stats.employment, col: 'text-orange-600' },
          { label: 'Staff Count', val: instructors.length, col: 'text-indigo-600' }
        ].map((s, i) => (
          <div key={i} className="bg-white p-8 rounded-[35px] border border-slate-100 text-center shadow-sm">
             <div className={`text-4xl font-black mb-1 ${s.col}`}>{s.val}</div>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{s.label}</p>
          </div>
        ))}
      </div>

      {aiInsight && (
        <div className="bg-white border-2 border-blue-500/10 p-10 rounded-[40px] shadow-xl animate-in slide-in-from-bottom-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg"><i className="fa-solid fa-robot"></i></div>
            <h4 className="font-black text-slate-800 text-lg uppercase tracking-tight">AI Executive Summary</h4>
          </div>
          <div className="prose prose-slate max-w-none text-slate-600 leading-loose italic font-medium whitespace-pre-wrap">
            "{aiInsight}"
          </div>
        </div>
      )}

      {previewReport && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 modal-backdrop animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in duration-300 border-4 border-slate-900">
            <div className="p-8 bg-slate-900 text-white flex justify-between items-center font-bold">
              <span className="flex items-center gap-3"><i className="fa-solid fa-file-invoice text-blue-400"></i> Review Report</span>
              <button onClick={() => setPreviewReport(null)} className="hover:rotate-90 transition-transform"><i className="fa-solid fa-xmark text-xl"></i></button>
            </div>
            <div className="p-10">
              <div className="mb-6 text-xs font-black text-slate-500 bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-3">
                <i className={`fa-solid ${reportType === 'WhatsApp' ? 'fa-phone' : 'fa-envelope'} text-slate-900`}></i> 
                <span>Recipient: {recipientName} ({recipientContact})</span>
              </div>
              <div className="bg-slate-50 p-8 rounded-3xl border font-mono text-sm leading-relaxed whitespace-pre-wrap shadow-inner max-h-[40vh] overflow-y-auto text-slate-700">
                {previewReport.text}
              </div>
              <div className="mt-8 grid grid-cols-2 gap-4">
                <button onClick={() => setPreviewReport(null)} className="py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200">Cancel</button>
                <button onClick={confirmBroadcast} className={`py-4 ${reportType === 'WhatsApp' ? 'bg-emerald-600' : 'bg-blue-600'} text-white rounded-2xl font-black shadow-lg shadow-emerald-900/10 flex items-center justify-center gap-2 hover:opacity-90 transition-all active:scale-95`}>
                   Send Now <i className="fa-solid fa-chevron-right text-xs"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPanel;
