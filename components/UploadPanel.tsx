
import React, { useState } from 'react';
import { Trainee, Instructor } from '../types';
import { TRAINEE_HEADERS, INSTRUCTOR_HEADERS } from '../constants';
import { MasterRegistry } from '../data/maharashtraData';
import * as XLSX from 'xlsx';

interface UploadPanelProps {
  trainees: Trainee[];
  instructors: Instructor[];
  setTrainees: React.Dispatch<React.SetStateAction<Trainee[]>>;
  setInstructors: React.Dispatch<React.SetStateAction<Instructor[]>>;
  addNotification: (message: string, type?: 'success' | 'info') => void;
}

const UploadPanel: React.FC<UploadPanelProps> = ({ trainees, instructors, setTrainees, setInstructors, addNotification }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadType, setUploadType] = useState<'trainee' | 'instructor' | 'restore'>('trainee');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadSummary, setUploadSummary] = useState<{ total: number, added: number, skipped: number } | null>(null);

  const cleanMobile = (val: any) => {
    const s = String(val || '').replace(/\D/g, '');
    return s.length >= 10 ? s.slice(-10) : (s || 'NA');
  };

  const toNA = (val: any) => {
    const s = String(val || '').trim();
    return s === '' || s.toLowerCase() === 'undefined' || s.toLowerCase() === 'null' ? 'NA' : s;
  };

  const processFile = (file: File) => {
    setLoading(true);
    setStatus('Repairing Records with DGET Master...');
    setUploadSummary(null);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const bstr = e.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const data: any[] = XLSX.utils.sheet_to_json(ws);

        if (data.length === 0) throw new Error('File is empty');

        let addedCount = 0;
        let skippedCount = 0;
        
        if (uploadType === 'trainee') {
          const existingRolls = new Set(trainees.map(t => t.rollNo));
          const newTrainees: Trainee[] = [];

          data.forEach((item, idx) => {
            const rollNo = toNA(item['Roll No']);
            if (rollNo !== 'NA' && existingRolls.has(rollNo)) {
              skippedCount++;
              return;
            }

            const itiMatch = MasterRegistry.matchITI(toNA(item['ITI Name'] || item['ITI Code']));
            const tradeMatch = MasterRegistry.matchTrade(toNA(item['Trade Name'] || item['Trade Code']));
            
            newTrainees.push({
              id: `up-${Date.now()}-${idx}`,
              srNo: toNA(item['Sr.No']),
              itiName: itiMatch?.name || toNA(item['ITI Name']),
              itiCode: itiMatch?.code || toNA(item['ITI Code']),
              district: itiMatch?.district || toNA(item['District']),
              rollNo: rollNo,
              traineeName: toNA(item['Trainee Name']),
              tradeName: tradeMatch?.name || toNA(item['Trade Name']),
              tradeCode: tradeMatch?.code || toNA(item['Trade Code']),
              courseDuration: tradeMatch?.duration || toNA(item['Course Duration']),
              sessionYear: toNA(item['sessionYear'] || '2024'),
              mobileNo: cleanMobile(item['Mobile No']),
              email: toNA(item['email']),
              result: (item['Result'] || 'NA') as any,
              apprenticeship: (item['Apprenticeship'] || 'No') as any,
              employment: (item['Employment'] || 'No') as any,
              selfEmployment: (item['Self Employment'] || 'No') as any,
              higherEducation: (item['Higher Education'] || 'No') as any,
              eligibleForApprenticeship: (item['Eligible'] || 'Yes') as any,
              verificationStatus: 'PENDING'
            });
            addedCount++;
            if(rollNo !== 'NA') existingRolls.add(rollNo);
          });
          
          setTrainees(prev => [...newTrainees, ...prev]);
        } else if (uploadType === 'instructor') {
          const existingIDs = new Set(instructors.map(i => i.employeeId));
          const existingPhones = new Set(instructors.map(i => i.contactNumber));
          const newInstructors: Instructor[] = [];

          data.forEach((item, idx) => {
            const empId = toNA(item['Employee ID']);
            const phone = cleanMobile(item['Contact']);
            
            if ((empId !== 'NA' && existingIDs.has(empId)) || (phone !== 'NA' && existingPhones.has(phone))) {
              skippedCount++;
              return;
            }

            // CRITICAL: Perform healing on Instructor data too
            const itiMatch = MasterRegistry.matchITI(toNA(item['ITI Name'] || item['ITI Code']));
            const tradeMatch = MasterRegistry.matchTrade(toNA(item['Trade Name'] || item['Trade Code']));

            newInstructors.push({
              id: `inst-${Date.now()}-${idx}`,
              srNo: toNA(item['Sr.No']),
              // Ensure Instructor ITI/Trade codes match Trainee registry exactly
              itiName: itiMatch?.name || toNA(item['ITI Name']),
              itiCode: itiMatch?.code || toNA(item['ITI Code']),
              tradeName: tradeMatch?.name || toNA(item['Trade Name']),
              tradeCode: tradeMatch?.code || toNA(item['Trade Code']),
              employeeName: toNA(item['Employee Name']),
              employeeId: empId,
              contactNumber: phone,
              emailId: toNA(item['Email']),
              joiningDate: toNA(item['Joining Date'] || new Date().toISOString().split('T')[0]),
              relievingDate: toNA(item['Exit Date']),
              status: 'ACTIVE'
            });
            addedCount++;
            if(empId !== 'NA') existingIDs.add(empId);
            if(phone !== 'NA') existingPhones.add(phone);
          });
          
          setInstructors(prev => [...newInstructors, ...prev]);
        } else if (uploadType === 'restore') {
          const tSheet = wb.Sheets["Trainee_Sync_Master"] || wb.Sheets[wb.SheetNames[0]];
          const iSheet = wb.Sheets["Instructor_Sync_Master"] || wb.Sheets[wb.SheetNames[1]];
          if (tSheet) setTrainees(XLSX.utils.sheet_to_json(tSheet));
          if (iSheet) setInstructors(XLSX.utils.sheet_to_json(iSheet));
          setStatus('Full Restore Complete');
        }

        setUploadSummary({ total: data.length, added: addedCount, skipped: skippedCount });
        setStatus('Sync Complete');
        addNotification(`Healed ${addedCount} records. Ignored ${skippedCount} duplicates.`, 'success');
      } catch (err: any) {
        setStatus('Error: ' + err.message);
        addNotification(err.message, 'info');
      } finally {
        setLoading(false);
      }
    };
    reader.readAsBinaryString(file);
  };

  const downloadTemplate = () => {
    const headers = uploadType === 'trainee' ? TRAINEE_HEADERS : INSTRUCTOR_HEADERS;
    const ws = XLSX.utils.aoa_to_sheet([headers]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, `ITI_${uploadType}_template.xlsx`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div className="bg-white p-10 rounded-[40px] shadow-sm border border-slate-100 flex flex-col items-center justify-center min-h-[600px] relative">
        <h3 className="text-2xl font-black text-slate-800 mb-2">Master DGET Synchronization</h3>
        <p className="text-slate-500 text-center max-w-sm mb-8 text-sm">
          Bulk data is automatically aligned. Incomplete ITI Names or Trade Codes are repaired using the Master Registry.
        </p>

        <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8">
          <button onClick={() => { setUploadType('trainee'); setStatus(''); setUploadSummary(null); }} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${uploadType === 'trainee' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-500'}`}>Trainees</button>
          <button onClick={() => { setUploadType('instructor'); setStatus(''); setUploadSummary(null); }} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${uploadType === 'instructor' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-500'}`}>Instructors</button>
          <button onClick={() => { setUploadType('restore'); setStatus(''); setUploadSummary(null); }} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${uploadType === 'restore' ? 'bg-orange-500 text-white shadow-md' : 'text-slate-500'}`}>Recovery</button>
        </div>

        <div className="mb-6 flex items-center gap-3 px-6 py-3 bg-blue-600 text-white rounded-2xl shadow-xl shadow-blue-900/20">
           <i className="fa-solid fa-sync fa-spin"></i>
           <span className="text-[10px] font-black uppercase tracking-widest">Master Identity Snap: ACTIVE</span>
        </div>

        <label 
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer.files[0]) processFile(e.dataTransfer.files[0]); }}
          className={`w-full max-w-md border-4 border-dashed rounded-[35px] p-12 flex flex-col items-center gap-4 cursor-pointer transition-all ${
            isDragging ? 'border-blue-500 bg-blue-50/50 scale-[1.02]' : 'border-slate-100 bg-slate-50'
          }`}
        >
          <input type="file" className="hidden" accept=".xlsx, .xls" onChange={(e) => e.target.files && processFile(e.target.files[0])} />
          <div className={`h-20 w-20 rounded-3xl flex items-center justify-center text-white shadow-2xl ${uploadType === 'restore' ? 'bg-orange-500' : 'bg-slate-900'}`}>
            {loading ? <i className="fa-solid fa-sync fa-spin text-3xl"></i> : <i className={`fa-solid ${uploadType === 'restore' ? 'fa-rotate-left' : 'fa-upload'} text-3xl`}></i>}
          </div>
          <p className="font-black text-slate-800 text-sm">{loading ? 'Processing Registry...' : `Drop ${uploadType} Excel`}</p>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Ensures perfect Trade Matching</p>
        </label>

        {uploadSummary && (
          <div className="mt-8 grid grid-cols-3 gap-4 w-full max-w-md animate-in fade-in">
            <div className="p-4 bg-slate-50 rounded-2xl text-center border border-slate-100">
               <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Found</p>
               <p className="text-lg font-black text-slate-700">{uploadSummary.total}</p>
            </div>
            <div className="p-4 bg-emerald-50 rounded-2xl text-center border border-emerald-100">
               <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest mb-1">Healed</p>
               <p className="text-lg font-black text-emerald-700">{uploadSummary.added}</p>
            </div>
            <div className="p-4 bg-orange-50 rounded-2xl text-center border border-orange-100">
               <p className="text-[9px] font-black text-orange-600 uppercase tracking-widest mb-1">Duplicates</p>
               <p className="text-lg font-black text-orange-700">{uploadSummary.skipped}</p>
            </div>
          </div>
        )}

        <button onClick={downloadTemplate} className="mt-8 px-6 py-2 border border-slate-200 rounded-xl text-[10px] font-black uppercase text-slate-400 hover:bg-slate-50">
          Get Bulk Template
        </button>
      </div>

      <div className="bg-slate-950 p-10 rounded-[40px] text-white space-y-8 flex flex-col shadow-2xl relative overflow-hidden border border-white/5">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 blur-[100px]"></div>
        <h4 className="text-xs font-black uppercase tracking-[0.2em] text-blue-400">Registry Alignment Engine</h4>
        
        <div className="space-y-6 flex-1 relative z-10">
          <div className="p-6 bg-white/5 border border-white/10 rounded-3xl">
            <h5 className="font-black text-sm mb-1 flex items-center gap-2 text-emerald-400"><i className="fa-solid fa-user-shield"></i> Same ITI name? Same ITI code.</h5>
            <p className="text-xs text-slate-400">Variations like "Dist: Gondia" are automatically mapped to GU27000028 for both Trainees and Instructors.</p>
          </div>
          <div className="p-6 bg-white/5 border border-white/10 rounded-3xl">
            <h5 className="font-black text-sm mb-1 flex items-center gap-2 text-blue-400"><i className="fa-solid fa-code-compare"></i> Trade Code Snapping</h5>
            <p className="text-xs text-slate-400">Entries like "fitter", "FEETER", or code "446" are snapped to official Master Codes to enable auto-verification.</p>
          </div>
          <div className="p-6 bg-white/5 border border-white/10 rounded-3xl">
            <h5 className="font-black text-sm mb-1 flex items-center gap-2 text-orange-400"><i className="fa-solid fa-shield-halved"></i> Duplicate Guard</h5>
            <p className="text-xs text-slate-400">System checks Roll Numbers (Trainees) and IDs (Instructors) to ensure your master database remains clean.</p>
          </div>
        </div>

        <div className="p-6 bg-white rounded-3xl text-slate-900 shadow-xl">
           <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Verification Rule</p>
           <p className="text-xs font-bold leading-relaxed italic">"Instructor names will automatically appear during verification only if their Trade Code and ITI Code matches the Trainee exactly."</p>
        </div>
      </div>
    </div>
  );
};

export default UploadPanel;
