
import React, { useState, useMemo } from 'react';
import { Trainee, Trade } from '../types';
import { MAHARASHTRA_DISTRICTS, ITI_RECORDS, ITI_TRADES, MasterRegistry } from '../data/maharashtraData';

interface TraineeListProps {
  trainees: Trainee[];
  setTrainees: React.Dispatch<React.SetStateAction<Trainee[]>>;
  addNotification: (message: string, type?: 'success' | 'info') => void;
}

const TraineeList: React.FC<TraineeListProps> = ({ trainees, setTrainees, addNotification }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [tradeNameFilter, setTradeNameFilter] = useState('');
  const [tradeCodeFilter, setTradeCodeFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tradeMatches, setTradeMatches] = useState<Trade[]>([]);

  const [form, setForm] = useState<Partial<Trainee>>({
    srNo: '', itiCode: '', itiName: '', district: '', rollNo: '', traineeName: '',
    tradeName: '', tradeCode: '', courseDuration: '', sessionYear: '2024',
    mobileNo: '', email: '', result: 'Pass', apprenticeship: 'No',
    employment: 'No', selfEmployment: 'No', higherEducation: 'No', eligibleForApprenticeship: 'Yes'
  });

  const availableITIs = useMemo(() => {
    const found = ITI_RECORDS[form.district || ''] || [];
    if (found.length > 0) return found;
    const dKey = Object.keys(ITI_RECORDS).find(k => k.toLowerCase() === (form.district || '').toLowerCase());
    return dKey ? ITI_RECORDS[dKey] : [];
  }, [form.district]);

  const currentITI = useMemo(() => availableITIs.find(i => i.code === form.itiCode), [availableITIs, form.itiCode]);
  
  const availableTrades = useMemo(() => {
    if (!currentITI) return ITI_TRADES;
    return ITI_TRADES.filter(t => currentITI.trades.includes(t.code));
  }, [currentITI]);
  
  const handleTradeNameChange = (val: string) => {
    setForm(prev => ({ ...prev, tradeName: val }));

    if (val.length < 2) {
      setTradeMatches([]);
      setForm(prev => ({ ...prev, tradeCode: '', courseDuration: '' }));
      return;
    }

    const cleanInput = MasterRegistry.normalize(val);
    const matches = availableTrades.filter(t => 
      MasterRegistry.normalize(t.name).includes(cleanInput) ||
      t.code.includes(val)
    );

    setTradeMatches(matches);

    if (matches.length === 1) {
      setForm(prev => ({ 
        ...prev, 
        tradeCode: matches[0].code, 
        courseDuration: matches[0].duration 
      }));
    } else {
      setForm(prev => ({ ...prev, tradeCode: '', courseDuration: '' }));
    }
  };

  const selectTrade = (trade: Trade) => {
    setForm(prev => ({
      ...prev,
      tradeName: trade.name,
      tradeCode: trade.code,
      courseDuration: trade.duration
    }));
    setTradeMatches([]);
  };

  const handleStatusChange = (field: keyof Trainee, value: string) => {
    if (value === 'Yes') {
      setForm(prev => ({
        ...prev,
        apprenticeship: 'No', employment: 'No', selfEmployment: 'No', higherEducation: 'No',
        [field]: 'Yes'
      }));
    } else {
      setForm(prev => ({ ...prev, [field]: value }));
    }
  };

  const filtered = trainees.filter(t => {
    const term = searchTerm.toLowerCase();
    const tradeTerm = tradeNameFilter.toLowerCase();
    
    const matchesSearch = 
      t.traineeName.toLowerCase().includes(term) ||
      t.rollNo.includes(term) ||
      t.itiName.toLowerCase().includes(term);
    
    const matchesTradeName = tradeNameFilter === '' || t.tradeName.toLowerCase().includes(tradeTerm);
    const matchesTradeCode = tradeCodeFilter === '' || t.tradeCode.includes(tradeCodeFilter);
    
    return matchesSearch && matchesTradeName && matchesTradeCode;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      setTrainees(prev => prev.map(t => t.id === editingId ? { ...t, ...form } as Trainee : t));
      addNotification('Record Synchronized');
    } else {
      setTrainees(prev => [{ ...form, id: `t-${Date.now()}`, verificationStatus: 'PENDING', srNo: String(trainees.length + 1) } as Trainee, ...prev]);
      addNotification('Entry Created');
    }
    setIsModalOpen(false);
  };

  const startEdit = (t: Trainee) => {
    setEditingId(t.id);
    setForm({ ...t });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b flex flex-col gap-6 bg-slate-50/30">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h3 className="text-lg font-black text-slate-800">Trainee Database</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Master Student Records</p>
            </div>
            <button onClick={() => { setEditingId(null); setForm({ ...form, rollNo: '', traineeName: '', mobileNo: '', email: '', tradeName: '', tradeCode: '' }); setIsModalOpen(true); }} className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 shrink-0 hover:bg-black transition-all">
              <i className="fa-solid fa-plus"></i> New Trainee
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Unified Search Bar */}
            <div className="relative">
              <i className="fa-solid fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
              <input 
                type="text" 
                placeholder="Search Name, Roll or ITI..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl outline-none text-sm focus:border-blue-500 transition-all shadow-inner bg-white font-medium"
              />
            </div>

            {/* Trade Name Filter */}
            <div className="relative">
              <i className="fa-solid fa-gears absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
              <input 
                type="text" 
                placeholder="Filter by Trade Name..." 
                value={tradeNameFilter}
                onChange={(e) => setTradeNameFilter(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl outline-none text-sm focus:border-blue-500 transition-all shadow-inner bg-white font-medium"
              />
            </div>

            {/* Trade Code Filter */}
            <div className="relative">
              <i className="fa-solid fa-barcode absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
              <input 
                type="text" 
                placeholder="Filter by Trade Code..." 
                value={tradeCodeFilter}
                onChange={(e) => setTradeCodeFilter(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-slate-200 rounded-xl outline-none text-sm focus:border-blue-500 transition-all shadow-inner bg-white font-mono font-bold"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Trainee Profile</th>
                <th className="px-6 py-4">Contact Gateway</th>
                <th className="px-6 py-4">Current Status</th>
                <th className="px-6 py-4 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50 transition-all group">
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-800">{t.traineeName}</p>
                    <p className="text-[10px] text-slate-400 font-mono">ROLL: {t.rollNo} | {t.itiCode}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[8px] font-bold text-blue-500 uppercase bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">{t.tradeName} ({t.tradeCode})</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs font-bold text-slate-700">{t.mobileNo}</p>
                    <p className="text-[10px] text-slate-400">{t.email}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1 items-center">
                      {t.verificationStatus === 'VERIFIED' ? <i className="fa-solid fa-circle-check text-emerald-500"></i> : <i className="fa-solid fa-clock text-slate-300"></i>}
                      <span className={`text-[9px] font-black uppercase ml-1 ${t.verificationStatus === 'VERIFIED' ? 'text-emerald-600' : 'text-slate-400'}`}>{t.verificationStatus}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => startEdit(t)} className="text-slate-300 hover:text-blue-600 p-2 transition-colors"><i className="fa-solid fa-pen-to-square"></i></button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-24 text-center opacity-30">
                    <i className="fa-solid fa-magnifying-glass text-6xl mb-4 block"></i>
                    <p className="text-xs font-black uppercase tracking-widest">No matching records found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-5xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 bg-slate-900 text-white flex justify-between items-center">
              <h3 className="text-xl font-bold">{editingId ? 'Edit Trainee Profile' : 'Register New Trainee'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="hover:rotate-90 transition-transform"><i className="fa-solid fa-xmark text-xl"></i></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-10 grid grid-cols-1 md:grid-cols-3 gap-8 max-h-[75vh] overflow-y-auto custom-scrollbar">
               <div className="space-y-6">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-2">Institutional Mapping</h4>
                  <div className="space-y-4">
                    <select required value={form.district} onChange={e => setForm({...form, district: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm font-bold shadow-inner">
                      <option value="">Select District</option>
                      {MAHARASHTRA_DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <select required value={form.itiCode} onChange={e => {
                      const iti = availableITIs.find(i => i.code === e.target.value);
                      setForm({...form, itiCode: e.target.value, itiName: iti?.name || ''});
                    }} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm font-bold shadow-inner" disabled={!form.district}>
                      <option value="">Select ITI</option>
                      {availableITIs.map(i => <option key={i.code} value={i.code}>{i.name}</option>)}
                    </select>
                    <div className="space-y-1 relative">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Trade Name</label>
                        <input 
                          required
                          value={form.tradeName}
                          onChange={e => handleTradeNameChange(e.target.value)}
                          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm font-bold shadow-inner"
                          placeholder="Search Trade (e.g. Electrician)"
                          disabled={!form.itiCode}
                        />
                        {tradeMatches.length > 1 && (
                          <div className="absolute z-50 left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-2xl shadow-2xl max-h-48 overflow-y-auto animate-in slide-in-from-top-2">
                            <p className="px-4 py-2 bg-slate-50 text-[9px] font-black text-orange-600 border-b uppercase">Ambiguity Check: Select Specific Trade</p>
                            {tradeMatches.map(t => (
                              <div key={t.code} onClick={() => selectTrade(t)} className="px-4 py-3 hover:bg-blue-50 cursor-pointer flex justify-between items-center transition-colors">
                                  <span className="text-xs font-bold text-slate-700">{t.name}</span>
                                  <span className="text-[10px] font-mono font-bold text-blue-600">{t.code}</span>
                              </div>
                            ))}
                          </div>
                        )}
                        <div className={`mt-2 flex items-center gap-2 p-2 rounded-lg font-mono text-[10px] shadow-inner transition-colors ${form.tradeCode ? 'bg-blue-50 text-blue-700' : 'bg-slate-50 text-slate-300'}`}>
                           <i className="fa-solid fa-fingerprint"></i> Trade Code: {form.tradeCode || 'Auto-Fetched'}
                        </div>
                    </div>
                  </div>
               </div>

               <div className="space-y-6">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-2">Student Identity</h4>
                  <div className="space-y-4">
                    <input required placeholder="Full Trainee Name" value={form.traineeName} onChange={e => setForm({...form, traineeName: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm font-bold shadow-inner" />
                    <input required placeholder="Roll No (12-14 Digits)" value={form.rollNo} onChange={e => setForm({...form, rollNo: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm font-bold shadow-inner" />
                    <input required placeholder="WhatsApp Mobile No" value={form.mobileNo} onChange={e => setForm({...form, mobileNo: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm font-bold shadow-inner" />
                    <input type="email" placeholder="Email Address (Optional)" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm font-bold shadow-inner" />
                  </div>
               </div>
               
               <div className="space-y-6">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-2">Placement Verification</h4>
                  <div className="grid grid-cols-1 gap-3">
                    {['apprenticeship', 'employment', 'selfEmployment', 'higherEducation'].map((field) => (
                      <div key={field} className="flex justify-between items-center p-3 bg-slate-50 rounded-2xl border border-slate-100">
                        <span className="text-xs font-bold text-slate-700 capitalize">{field.replace(/([A-Z])/g, ' $1')}</span>
                        <select 
                          value={form[field as keyof Trainee] as string} 
                          onChange={e => handleStatusChange(field as keyof Trainee, e.target.value)} 
                          className="bg-transparent font-black text-blue-600 outline-none text-xs"
                        >
                          <option value="No">No</option>
                          <option value="Yes">Yes</option>
                        </select>
                      </div>
                    ))}
                  </div>
               </div>

               <div className="md:col-span-3 pt-6">
                 <button type="submit" className="w-full py-5 bg-slate-900 text-white rounded-[28px] font-black shadow-2xl uppercase tracking-widest active:scale-[0.98] transition-all hover:bg-black">
                   {editingId ? 'Update Master Profile' : 'Authorize & Create Master Record'}
                 </button>
               </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TraineeList;
